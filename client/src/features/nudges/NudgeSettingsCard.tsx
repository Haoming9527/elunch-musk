import { useEffect, useState } from "react";
import { ReminderSchedule } from "@elunch/shared";
import { downloadReminder } from "../../lib/ics";

const prefsKey = "elunch_v1_push_reminder";
const deviceKey = "elunch_v1_nudge_device";
function deviceId() {
  let id = localStorage.getItem(deviceKey);
  if (!id) { id = crypto.randomUUID(); localStorage.setItem(deviceKey,id); }
  return id;
}
async function post(path: string, body: unknown) {
  const result = await fetch("/api/nudges/"+path, {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(body)});
  if (!result.ok) throw new Error("Could not save this reminder. Please retry.");
}
type Props = { shopDay:number; shopTime:string; timezone:string };
export function NudgeSettingsCard({shopDay,shopTime,timezone}: Props) {
  const [saved,setSaved] = useState(() => {
    try {return ReminderSchedule.safeParse(JSON.parse(localStorage.getItem(prefsKey) || "null")).data;}
    catch {return undefined;}
  });
  const [lead,setLead] = useState(saved?.nudgeLeadHours ?? 16);
  const [publicKey,setPublicKey] = useState("");
  const [working,busy] = useState(false);
  const [notice,say] = useState("");
  const supported = "Notification" in window && "PushManager" in window && "serviceWorker" in navigator;
  const schedule = {shopDay,shopTime,timezone,nudgeLeadHours:lead};
  useEffect(() => {
    const cancel = new AbortController();
    fetch("/api/nudges/config",{signal:cancel.signal}).then(r=>r.json()).then(data=>setPublicKey(data.publicKey || "")).catch(()=>{});
    return () => cancel.abort();
  },[]);
  async function save() {
    busy(true); say("");
    try {
      const parsed = ReminderSchedule.parse(schedule);
      if (await Notification.requestPermission() !== "granted") throw new Error("Notifications are off. Use the calendar reminder or enable notifications in browser settings.");
      const registration = await navigator.serviceWorker.register("/sw.js");
      await navigator.serviceWorker.ready;
      const key = Uint8Array.from(atob(publicKey.replace(/-/g,"+").replace(/_/g,"/")), c=>c.charCodeAt(0));
      const sub = await registration.pushManager.getSubscription() || await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key});
      await post("subscribe",{deviceId:deviceId(),schedule:parsed,pushSubscription:sub.toJSON()});
      localStorage.setItem(prefsKey,JSON.stringify(parsed)); setSaved(parsed); say("Weekly push reminder saved.");
    } catch(error) {say(error instanceof Error ? error.message : "Could not enable notifications.");}
    finally {busy(false);}
  }
  async function disable() {
    busy(true);
    try {
      await post("unsubscribe",{deviceId:deviceId()});
      localStorage.removeItem(prefsKey); setSaved(undefined);
      const registration = await navigator.serviceWorker?.getRegistration();
      await (await registration?.pushManager.getSubscription())?.unsubscribe();
      say("Push reminder turned off.");
    } catch {say("Could not finish turning off notifications. Please retry.");}
    finally {busy(false);}
  }
  return <section className="card-surface space-y-3 rounded-2xl border border-slate-800 bg-slate-900 p-4">
    <h2 className="font-semibold">Pre-shop reminder</h2>
    <label className="flex items-center justify-between gap-3">Remind me before shopping
      <select value={lead} onChange={e=>setLead(Number(e.target.value))} className="rounded-xl bg-slate-800 p-2">
        {[0,1,4,8,16,24,48].map(h=><option key={h} value={h}>{h ? h+" hours before" : "At shopping time"}</option>)}
      </select>
    </label>
    <p className="text-sm text-slate-400">Shopping {["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][shopDay]} at {shopTime} ({timezone}). Push reminders are checked hourly.</p>
    <div className="flex flex-wrap gap-2">
      <button type="button" className="rounded-xl bg-slate-800 px-4 py-2" disabled={!ReminderSchedule.safeParse(schedule).success} onClick={()=>downloadReminder(schedule)}>Download weekly calendar reminder</button>
      {supported && publicKey && <button type="button" className="rounded-xl bg-emerald-600 px-4 py-2" disabled={working} onClick={save}>{saved?"Update push reminder":"Enable push reminder"}</button>}
      {saved && <button type="button" className="rounded-xl border px-4 py-2" disabled={working} onClick={disable}>Turn off push</button>}
    </div>
    {!supported && <p className="text-sm text-slate-400">For notifications on iPhone, open the installed Home Screen app. The calendar download also works in Safari.</p>}
    {supported && !publicKey && <p className="text-sm text-slate-400">Push is unavailable on this server. Calendar reminders are available.</p>}
    <p role="status" className="text-sm text-emerald-200">{notice}</p>
  </section>;
}
