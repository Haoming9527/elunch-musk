import "../src/env.js";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import type { AddressInfo } from "node:net";
import { once } from "node:events";
import { WebSocket } from "ws";
import { CookingAnimation, CookingImage } from "@elunch/shared";
import { attachLiveProxy } from "../src/live/liveProxy.js";
import { sampleRecipe } from "../../client/src/features/cook/sampleRecipe.js";

const server = createServer();
const sockets = attachLiveProxy(server);
server.listen(0, "127.0.0.1");
await once(server, "listening");
const socket = new WebSocket("ws://127.0.0.1:" + (server.address() as AddressInfo).port + "/api/live-ws");
let transcript = "";
let audioBytes = 0;
const actions: Array<{name: string; args: Record<string, unknown>}> = [];
let pending: { resolve: () => void; reject: (error: Error) => void; event: string } | undefined;
function waitFor(event: string, timeoutMs = 45000) {
  return new Promise<void>((resolve,reject) => {
    const timeout = setTimeout(() => reject(new Error("Timed out awaiting " + event)), timeoutMs);
    pending = { event, resolve: () => {clearTimeout(timeout); resolve();}, reject: error => {clearTimeout(timeout); reject(error);} };
  });
}
socket.on("message", (raw,binary) => {
  if (binary) {audioBytes += (raw as Buffer).length; return;}
  const msg = JSON.parse(raw.toString());
  if (msg.type === "error") pending?.reject(new Error(msg.message));
  if (msg.type === "transcript") transcript += msg.text;
  if (msg.type === "tool_call") actions.push(msg);
  if (pending?.event === "animation" && msg.type === "animation_error") pending.reject(new Error("Invalid animation plan"));
  if (pending?.event === "animation" && msg.type === "animation") {
    try {
      const plan = CookingAnimation.parse(msg.plan);
      assert.equal(plan.stepNumber,1);
      assert.ok(plan.phases.some(p=>p.motion==="cut" && [3,4].includes(p.ingredientIndex)));
      assert.ok(plan.phases.some(p=>p.motion==="mix" && p.ingredientIndex===2));
      assert.ok(!actions.some(a=>a.name==="update_step"));
      console.log(plan.phases.map(p=>p.motion+" "+sampleRecipe.ingredients[p.ingredientIndex-1].name).join(" → "));
    } catch(error) { pending.reject(error as Error); }
  }
  if (msg.type === "image" && pending?.event === "image_ready") {
    const image = CookingImage.parse(msg);
    if (image.status === "failed") pending.reject(new Error("Gemini image generation failed"));
    if (image.status === "ready") {
      const bytes = Buffer.from(image.data, "base64");
      const signature = image.mimeType === "image/png" ? bytes.subarray(1,4).toString() === "PNG"
        : image.mimeType === "image/jpeg" ? bytes.readUInt16BE(0) === 0xffd8 : bytes.subarray(8,12).toString() === "WEBP";
      if (!signature || image.step !== 1) pending.reject(new Error("Invalid reference image"));
      else { console.log("Step", image.step, image.mimeType, bytes.length, "bytes"); pending.resolve(); }
      pending = undefined;
    }
  }
  if (msg.type === pending?.event) { pending?.resolve(); pending = undefined; }
});
socket.on("close", () => pending?.reject(new Error("Session closed")));
try {
  await once(socket, "open");
  const ready = waitFor("ready");
  socket.send(JSON.stringify({ type: "start", recipe: sampleRecipe }));
  await ready;
  async function sendRequest(text: string, pcmPath?: string) {
    if (pcmPath) {
      const pcm = await readFile(pcmPath);
      for (let i=0; i<pcm.length; i+=3200) {
        socket.send(pcm.subarray(i,i+3200));
        await new Promise(resolve => setTimeout(resolve,100));
      }
      socket.send(JSON.stringify({type:"audio_end"}));
    } else socket.send(JSON.stringify({type:"text",text}));
  }
  async function turn(text: string, pcmPath?: string) {
    transcript = ""; audioBytes = 0; actions.length = 0;
    const done = waitFor("turn_complete");
    await sendRequest(text, pcmPath);
    await done;
    assert.ok(audioBytes > 0 || actions.length > 0, "Expected spoken PCM or a cooking action");
    console.log(transcript.trim(), actions.length ? JSON.stringify(actions) : "");
    return transcript;
  }
  if (process.argv[2] === "--animation") {
    const animation = waitFor("animation",60000);
    await sendRequest("Animate all the actions in step one in 3D, including beating the eggs.",process.argv[3]);
    await animation;
  } else if (process.argv[2] === "--image") {
    const image = waitFor("image_ready", 120000);
    await sendRequest("Show me this cooking step as an image.", process.argv[3]);
    await image;
  } else {
  const recipe = await turn("Tell me the recipe: name the dish, the number of eggs and garlic cloves, and briefly describe how to cook it.", process.argv[2]);
  assert.match(recipe,/rice/i); assert.match(recipe,/eggs?/i); assert.match(recipe,/garlic/i);
  const protein = await turn("How many grams of protein are in this serving?");
  assert.match(protein,/17|seventeen/i);
  for (const [request, name, key, value] of [
    ["Next step please.","update_step","stepNumber",2],
    ["I am out of scallions. Flag them and suggest a substitute.","flag_missing_ingredient","itemName","scallions"],
    ["Set a ten-second timer.","set_timer","durationSeconds",10],
    ["We are done cooking. Mark it complete.","complete_cooking","",null],
  ] as const) {
    await turn(request);
    assert.ok(actions.some(a => a.name === name && (!key || a.args[key] === value)), "Expected " + name);
  }
  }
} finally { socket.terminate(); for (const peer of sockets.clients) peer.terminate(); sockets.close(); server.close(); }
