import { createHash, randomUUID, timingSafeEqual } from "node:crypto";
import { Router } from "express";
import { sendNotification } from "web-push";
import { z } from "zod";
import { nextReminder, ReminderSchedule } from "@elunch/shared";
import { dueReminders, editReminder, type Reminder } from "../store/nudgeStore.js";

const device = z.string().uuid();
const endpoint = z.string().url().max(4096).refine(value => {
  if (!URL.canParse(value)) return false;
  const url = new URL(value);
  return url.protocol === "https:" && !url.port && !url.username && !url.password &&
    /^(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|(?:[a-z0-9-]+\.)*push\.apple\.com|(?:[a-z0-9-]+\.)*notify\.windows\.com)$/.test(url.hostname);
});
const subscription = z.object({ endpoint, keys: z.object({
  auth: z.string().regex(/^[\w-]{22}={0,2}$/), p256dh: z.string().regex(/^[\w-]{87}=?$/),
}) });
const body = z.object({deviceId: device, schedule: ReminderSchedule, pushSubscription: subscription});
const hash = (s: string) => createHash("sha256").update(s).digest();
function vapid() {
  const { VAPID_PUBLIC_KEY: publicKey, VAPID_PRIVATE_KEY: privateKey, VAPID_SUBJECT: subject } = process.env;
  return publicKey && privateKey && subject ? {publicKey, privateKey, subject} : undefined;
}

export const nudgesRouter = Router();
nudgesRouter.get("/api/nudges/config", (_req,res) => {
  res.json({ publicKey: vapid()?.publicKey ?? null });
});
nudgesRouter.post("/api/nudges/subscribe", async (req,res) => {
  const input = body.safeParse(req.body);
  if (!input.success) { res.status(400).json({error:"Invalid schedule or push subscription."}); return; }
  if (!vapid()) { res.status(503).json({error:"Web Push is not configured."}); return; }
  const {deviceId, schedule, pushSubscription} = input.data;
  await editReminder(deviceId, old => {
    if (old && old.schedule.shopDay === schedule.shopDay && old.schedule.shopTime === schedule.shopTime &&
        old.schedule.timezone === schedule.timezone && old.schedule.nudgeLeadHours === schedule.nudgeLeadHours &&
        old.subscription.endpoint === pushSubscription.endpoint &&
        old.subscription.keys.auth === pushSubscription.keys.auth && old.subscription.keys.p256dh === pushSubscription.keys.p256dh) return old;
    return {schedule, subscription:pushSubscription, due:nextReminder(schedule, Date.now()).toMillis(), leaseUntil:0, token:""};
  });
  res.json({ok:true});
});
nudgesRouter.post("/api/nudges/unsubscribe", async (req,res) => {
  const id = device.safeParse(req.body?.deviceId);
  if (!id.success) {res.sendStatus(400); return;}
  await editReminder(id.data, () => undefined);
  res.json({ok:true});
});

type Deliver = (reminder: Reminder, topic: string) => Promise<unknown>;
export async function dispatch(now: number, deliver: Deliver) {
  let sentPush = 0, failed = 0;
  for (const id of await dueReminders(now)) {
    const token = randomUUID();
    const reminder = await editReminder(id, old => {
      if (!old || old.due > now || old.leaseUntil > now) return old;
      if (old.due <= now - 3600000) return {...old, due:nextReminder(old.schedule, now).toMillis(), leaseUntil:0, token:""};
      return {...old, token, leaseUntil:Date.now()+120000};
    });
    if (reminder?.token !== token) continue;
    try {
      await deliver(reminder, hash(id + "/" + reminder.due).toString("base64url").slice(0,32));
      sentPush++;
      await editReminder(id, old => old?.token === token ? {...old, token:"", leaseUntil:0, due:nextReminder(old.schedule, now).toMillis()} : old);
    } catch (error) {
      const expired = [404,410].includes((error as {statusCode?:number}).statusCode ?? 0);
      if (!expired) failed++;
      await editReminder(id, old => old?.token !== token ? old : expired ? undefined : {...old, token:"", leaseUntil:0});
    }
  }
  return {sentPush, failed};
}
nudgesRouter.post("/api/nudges/dispatch", async (req,res) => {
  const secret = process.env.CRON_SECRET;
  if (!secret || !timingSafeEqual(hash(req.get("X-Cron-Secret") ?? ""), hash(secret))) {res.sendStatus(403);return;}
  const vapidDetails = vapid();
  if (!vapidDetails) {res.sendStatus(503);return;}
  const result = await dispatch(Date.now(), (reminder,topic) => sendNotification(reminder.subscription,
    JSON.stringify({title:"Shopping reminder",body:"Review your weekly lunch plan and groceries.",url:"/plan",tag:topic}),
    {vapidDetails,topic,TTL:3600,timeout:10000}));
  res.status(result.failed ? 503 : 200).json(result);
});
