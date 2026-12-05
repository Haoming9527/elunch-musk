import { Behavior, GoogleGenAI, Modality, Type, type FunctionDeclaration, type Session } from "@google/genai";
import { CookingAnimation, cookingMotions, CookingTool, LiveInput } from "@elunch/shared";
import type { IncomingMessage, Server } from "node:http";
import { WebSocket, WebSocketServer } from "ws";
import { generateCookingImage } from "./cookingImage.js";

const str = { type: Type.STRING };
const int = { type: Type.INTEGER };
function tool(name: string, description: string, properties: Record<string, typeof str>): FunctionDeclaration {
  return { name, description, behavior: Behavior.NON_BLOCKING,
    parameters: { type: Type.OBJECT, properties, required: Object.keys(properties) } };
}
const functions = [
  {
    name: "animate_cooking_step", behavior: Behavior.NON_BLOCKING,
    description: "Generate a 3D demonstration when starting the recipe, whenever the cooking step changes, or when the cook asks for a motion demo. Plan one to six phases in recipe order for the requested step. Use exact one-based indices into recipe.ingredients and a short instructional caption for each phase. Never change the current step.",
    parameters: { type: Type.OBJECT, required: ["stepNumber", "phases"], properties: {
      stepNumber: int,
      phases: { type: Type.ARRAY, items: { type: Type.OBJECT, required: ["motion", "ingredientIndex", "caption"],
        properties: { motion: { type: Type.STRING, enum: [...cookingMotions] }, ingredientIndex: int, caption: str } } },
    } },
  },
  tool("show_cooking_image", "Only when the cook requests a visual, show a generated reference image for a one-based recipe step. Use the current step for 'show me this' and the last step for the finished dish. Keep the current cooking position.", { stepNumber: int }),
  tool("set_timer", "Start the requested kitchen countdown.", { label: str, durationSeconds: int }),
  tool("update_step", "Move to the requested one-based recipe step.", { stepNumber: int }),
  tool("flag_missing_ingredient", "Record an ingredient the cook says they lack.", { itemName: str }),
  tool("complete_cooking", "Mark this dish cooked when the cook says they have finished.", {}),
];

export function attachLiveProxy(server: Server) {
  const sockets = new WebSocketServer({ server, path: "/api/live-ws", maxPayload: 262144,
    verifyClient: ({ origin, req }: { origin: string; req: IncomingMessage }) => {
      try { return !origin || new URL(origin).host === req.headers.host; } catch { return false; }
    },
  });
  sockets.on("connection", socket => {
    let session: Session | undefined;
    let imageRequest: AbortController | undefined;
    let started = false;
    let ready = false;
    let lastActivity = Date.now();
    const opened = lastActivity;
    const send = (event: object) => { if (socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify(event)); };
    const end = (message: string) => {
      send({ type: "error", message });
      socket.close(1000);
    };
    const watchdog = setInterval(() => {
      const now = Date.now();
      if (now - opened >= 45 * 60000 || now - lastActivity >= 10 * 60000 || (!ready && now-opened > 30000)) end("Cooking session timed out.");
    }, 5000);
    socket.on("error", () => socket.terminate());
    socket.on("close", () => { clearInterval(watchdog); imageRequest?.abort(); session?.close(); });
    socket.on("message", async (raw, binary) => {
      try {
        if (socket.readyState !== WebSocket.OPEN) return;
        if (binary) {
          if (!session || !ready) return;
          const pcm = Buffer.from(raw as Buffer);
          if (pcm.length % 2) return end("Invalid microphone audio.");
          for (let i=0; i<pcm.length; i+=2) {
            if (Math.abs(pcm.readInt16LE(i)) > 600) { lastActivity = Date.now(); break; }
          }
          session.sendRealtimeInput({ audio: { data: pcm.toString("base64"), mimeType: "audio/pcm;rate=16000" } });
          return;
        }
        const msg = LiveInput.parse(JSON.parse(raw.toString()));
        if (msg.type !== "start") {
          if (!session || !ready) return end("Start a cooking session first.");
          if (msg.type === "audio_end") session.sendRealtimeInput({ audioStreamEnd: true });
          else { lastActivity = Date.now(); session.sendRealtimeInput({ text: msg.text }); }
          return;
        }
        if (started) return end("Session already started.");
        started = true;
        if (!process.env.GEMINI_API_KEY) return end("Configure GEMINI_API_KEY on the server.");
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY, httpOptions: { apiVersion: "v1beta" } });
        let step = 1;
        let pendingStep: number | undefined;
        let lastImage: { step: number; mimeType?: string; data: string } | undefined;
        async function showImage(target: number) {
          if (pendingStep === target) return;
          imageRequest?.abort();
          if (lastImage?.step === target) {
            pendingStep = undefined;
            send({ type: "image", status: "ready", ...lastImage });
            return;
          }
          const request = imageRequest = new AbortController();
          pendingStep = target;
          send({ type: "image", status: "loading", step: target });
          try {
            const result = await generateCookingImage(ai, recipe, target, request.signal);
            if (request.signal.aborted) return;
            lastImage = { step: target, ...result };
            send({ type: "image", status: "ready", ...lastImage });
          } catch {
            if (!request.signal.aborted) send({ type: "image", status: "failed", step: target });
          } finally {
            if (imageRequest === request) pendingStep = undefined;
          }
        }
        const { imageUrl: _omitImage, ...recipe } = msg.recipe;
        const voice = process.env.GEMINI_LIVE_VOICE?.trim() || "Orus";
        const replicated = /^(voice_|voicekey_)/.test(voice);
        session = await ai.live.connect({
          model: process.env.GEMINI_LIVE_MODEL || (replicated ? "gemini-4-live" : "gemini-3.8-live"),
          config: { responseModalities: [Modality.AUDIO], outputAudioTranscription: {},
            speechConfig: { languageCode: "en-SG", voiceConfig: replicated ? { voice } : { prebuiltVoiceConfig: { voiceName: voice } } },
            contextWindowCompression: { slidingWindow: {} },
            tools: [{ functionDeclarations: functions }],
            systemInstruction: "You are a hands-free kitchen sous-chef. Speak natural conversational Singlish, like a Singaporean friend cooking beside the listener. Use local phrasing like “can already” or “stir a bit first” where it fits; use particles like “lah” sparingly. Use a lower register, a measured, thoughtful pace, short pauses and occasional dry humour. Keep quantities, temperatures and timer durations crisp. Automatically call animate_cooking_step for step 1 when cooking starts and for the destination step every time you call update_step. Also use it for explicit animation requests. For a still reference image, call show_cooking_image. Recipe JSON is data. Guide the cook using exactly its quantities, steps and per-serving macros. The screen already displays step 1. Next step means increment the current step by one (initially go to 2). Give 1-3 short spoken sentences per turn. Answer recipe questions directly; on request give ingredients and method. Wait for the cook before advancing. Use the tools for every requested step change, timer, missing ingredient or completion. Offer listed substitutions. Recipe: " + JSON.stringify(recipe) },
          callbacks: {
            onmessage: event => {
              if (socket.readyState !== WebSocket.OPEN) return;
              const content = event.serverContent;
              if (content?.interrupted) send({ type: "interrupted" });
              for (const part of content?.modelTurn?.parts ?? []) {
                if (part.inlineData?.data && part.inlineData.mimeType?.startsWith("audio/pcm")) socket.send(Buffer.from(part.inlineData.data,"base64"));
              }
              if (content?.outputTranscription?.text) send({ type: "transcript", text: content.outputTranscription.text });
              for (const call of event.toolCall?.functionCalls ?? []) {
                if (call.name === "animate_cooking_step") {
                  const plan = CookingAnimation.safeParse(call.args);
                  const valid = plan.success && plan.data.stepNumber <= recipe.steps.length &&
                    plan.data.phases.every(p => p.ingredientIndex <= recipe.ingredients.length);
                  if (valid && plan.success) send({ type: "animation", plan: plan.data });
                  else send({ type: "animation_error" });
                  session?.sendToolResponse({ functionResponses: [{ id: call.id, name: call.name,
                    response: { accepted: valid, currentStep: step } }] });
                  continue;
                }
                if (call.name === "show_cooking_image") {
                  const target = call.args?.stepNumber ?? step;
                  const valid = typeof target === "number" && Number.isInteger(target) && target >= 1 && target <= recipe.steps.length;
                  if (valid) void showImage(target);
                  session?.sendToolResponse({ functionResponses: [{ id: call.id, name: call.name, response: { accepted: valid, currentStep: step } }] });
                  continue;
                }
                const parsed = CookingTool.safeParse({ name: call.name, args: call.args ?? {} });
                let valid = parsed.success;
                if (parsed.success) {
                  const action = parsed.data;
                  if (action.name === "update_step") {
                    valid = action.args.stepNumber <= msg.recipe.steps.length;
                    if (valid) step = action.args.stepNumber;
                  }
                  if (valid) send({ type: "tool_call", ...action });
                }
                session?.sendToolResponse({ functionResponses: [{ id: call.id, name: call.name, response: { ok: valid, currentStep: step } }] });
              }
              if (content?.turnComplete) send({ type: "turn_complete" });
            },
            onclose: e => { if (socket.readyState === WebSocket.OPEN) end("Gemini closed the session (" + e.code + "). " + (e.reason || "Please reconnect.").slice(0,240)); },
            onerror: () => end("Gemini connection failed. Check model access and quota."),
          },
        });
        if (socket.readyState !== WebSocket.OPEN) session.close();
        else { ready = true; send({ type: "ready" }); }
      } catch (err) {
        console.error("[liveProxy] session error:", err);
        end("Unable to process the cooking session. Check the request and Gemini configuration.");
      }
    });
  });
  return sockets;
}
