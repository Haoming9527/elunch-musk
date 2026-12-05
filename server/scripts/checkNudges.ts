import assert from "node:assert/strict";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import type { AddressInfo } from "node:net";
import { once } from "node:events";
import express from "express";
import { generateVAPIDKeys } from "web-push";
import { nextReminder } from "@elunch/shared";
import { reminderCalendar } from "../../client/src/lib/ics.js";

const folder = await mkdtemp(join(tmpdir(), "elunch-nudges-"));
process.env.NUDGE_STORE_FILE = join(folder, "nudges.json");
delete process.env.K_SERVICE;
const keys = generateVAPIDKeys();
Object.assign(process.env,{CRON_SECRET:randomUUID(),VAPID_PUBLIC_KEY:keys.publicKey,VAPID_PRIVATE_KEY:keys.privateKey,VAPID_SUBJECT:"https://example.org"});
const {nudgesRouter,dispatch} = await import("../src/routes/nudges.js");
const {editReminder} = await import("../src/store/nudgeStore.js");
const app = express(); app.use(express.json(),nudgesRouter);
const server = app.listen(0,"127.0.0.1");
await once(server,"listening");
const base = "http://127.0.0.1:"+(server.address() as AddressInfo).port;
const schedule = {shopDay:0, shopTime:"08:30", timezone:"Asia/Singapore", nudgeLeadHours:16};
const deviceId = randomUUID();
async function post(path:string,body:unknown,headers:Record<string,string>={}) {
  return fetch(base+"/api/nudges/"+path,{method:"POST",headers:{"Content-Type":"application/json",...headers},body:JSON.stringify(body)});
}
try {
  const after = Date.parse("2026-12-04T00:00:00Z");
  assert.equal(nextReminder(schedule,after).toUTC().toISO(),"2026-12-05T08:30:00.000Z");
  const weekly = {...schedule,shopDay:1,shopTime:"12:30",nudgeLeadHours:0,timezone:"America/New_York"};
  assert.equal(nextReminder(weekly,Date.parse("2026-10-26T17:00:00Z")).toUTC().toISO(),"2026-11-02T17:30:00.000Z");
  const ics = reminderCalendar(schedule,"https://example.org",after);
  for (const field of ["RRULE:FREQ=WEEKLY","DTSTART;TZID=Asia/Singapore:20261205T163000","URL:https://example.org/plan","BEGIN:VALARM"]) assert.ok(ics.includes(field));
  const body = {deviceId,schedule,pushSubscription:{endpoint:"https://fcm.googleapis.com/fcm/send/test",keys:{p256dh:keys.publicKey,auth:Buffer.alloc(16).toString("base64url")}}};
  assert.equal((await post("subscribe",body)).status,200);
  assert.equal((await post("subscribe",{...body,schedule:{...schedule,timezone:"invalid"}})).status,400);
  assert.equal((await post("dispatch",{})).status,403);
  assert.deepEqual(await (await post("dispatch",{},{ "X-Cron-Secret":process.env.CRON_SECRET! })).json(),{sentPush:0,failed:0});
  const now = Date.now();
  await editReminder(deviceId,old=>({...old!,due:now}));
  let count = 0;
  const deliver = async () => { count++; await new Promise(r=>setTimeout(r,10)); };
  await Promise.all([dispatch(now,deliver),dispatch(now,deliver)]);
  assert.equal(count,1);
  await editReminder(deviceId,old=>({...old!,due:now}));
  assert.equal((await dispatch(now,async()=>{throw new Error("temporary");})).failed,1);
  assert.equal((await dispatch(now,deliver)).sentPush,1);
  await editReminder(deviceId,old=>({...old!,due:now}));
  await dispatch(now,async()=>{throw Object.assign(new Error("gone"),{statusCode:410});});
  assert.equal(await editReminder(deviceId,old=>old),undefined);
  await post("subscribe",body);
  assert.equal((await post("unsubscribe",{deviceId})).status,200);
  assert.equal(await editReminder(deviceId,old=>old),undefined);
  console.log("Passed calendar timing, timezone rollover, registration, dispatch authentication, concurrent delivery, retry, expired subscription and opt-out.");
} finally {server.closeAllConnections(); server.close();}
