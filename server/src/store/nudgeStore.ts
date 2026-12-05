import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import type { ReminderSchedule } from "@elunch/shared";
import type { PushSubscription } from "web-push";
import { firestore } from "../firestore.js";

export interface Reminder {
  schedule: ReminderSchedule;
  subscription: PushSubscription;
  due: number;
  leaseUntil: number;
  token: string;
}
type Edit = (old?: Reminder) => Reminder | undefined;
type Records = Record<string, Reminder>;
const localFile = process.env.NUDGE_STORE_FILE || resolve(import.meta.dirname, "../../../.data/nudges.json");
const cloud = Boolean(process.env.K_SERVICE);
const collection = firestore.collection("nudge_schedules");
let writes = Promise.resolve();

async function localRead(): Promise<Records> {
  try { return JSON.parse(await readFile(localFile, "utf8")); }
  catch (error) { if ((error as NodeJS.ErrnoException).code === "ENOENT") return {}; throw error; }
}

export async function editReminder(id: string, edit: Edit) {
  if (cloud) {
    const ref = collection.doc(id);
    return firestore.runTransaction(async tx => {
      const old = (await tx.get(ref)).data() as Reminder | undefined;
      const next = edit(old);
      if (next !== old) { if (next) tx.set(ref, next); else tx.delete(ref); }
      return next;
    });
  }
  let next: Reminder | undefined;
  const write = writes.then(async () => {
    const records = await localRead();
    const old = records[id];
    next = edit(old);
    if (old === next) return;
    if (next) records[id] = next; else delete records[id];
    await mkdir(dirname(localFile), { recursive: true });
    await writeFile(localFile + ".tmp", JSON.stringify(records), { mode: 0o600 });
    await rename(localFile + ".tmp", localFile);
  });
  writes = write.catch(() => {});
  await write;
  return next;
}

export async function dueReminders(now: number) {
  if (cloud) return (await collection.where("due", "<=", now).get()).docs.map(doc => doc.id);
  await writes;
  return Object.entries(await localRead()).filter(([,r]) => r.due <= now).map(([id]) => id);
}
