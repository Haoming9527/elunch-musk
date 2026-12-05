import { useEffect, useRef, useState } from "react";
import type { CookingAction, CookingAnimation, CookingImage, Recipe } from "@elunch/shared";
import { StepAnimation } from "./StepAnimation";
import { LiveAudio } from "../../lib/liveAudio";
import { keepScreenAwake } from "./wakeLock";

type Props = {
  recipe: Recipe;
  onFlagMissingIngredient?: (itemName: string) => void;
  onCompleteCooking?: (recipe: Recipe, savedTimePulse: boolean | null) => void;
  onSavedTimePulse?: (recipe: Recipe, savedTimePulse: boolean) => void;
};
type Timer = { id: number; label: string; until: number };
const button = "min-h-12 rounded-xl border border-slate-600 px-4 py-3 font-semibold disabled:opacity-50";

export function CookSession({recipe,onFlagMissingIngredient,onCompleteCooking,onSavedTimePulse}:Props) {
  const [state,setState] = useState("Idle");
  const [step,setStep] = useState(1);
  const [image,setImage] = useState<CookingImage | null>(null);
  const [animations,setAnimations] = useState<Record<number,CookingAnimation>>({});
  const animation = animations[step];
  const [notice,setNotice] = useState("");
  const [muted,setMuted] = useState(false);
  const [timers,setTimers] = useState<Timer[]>([]);
  const [now,setNow] = useState(Date.now);
  const [pulse,setPulse] = useState<boolean | null>(null);
  const audio = useRef<LiveAudio | null>(null);
  const unlock = useRef<(() => void) | null>(null);
  const clock = useRef<Timer[]>([]);
  const completionId = useRef("");
  const active = state === "Speaking" || state === "Listening";
  useEffect(() => {
    if (!active || animation) return;
    // Give the chef's current turn time to deliver its animation tool call.
    const timer = window.setTimeout(() => {
      audio.current?.text("Call animate_cooking_step for the displayed step "+step+". Keep the current cooking position.");
    }, 6000);
    return () => window.clearTimeout(timer);
  }, [active, step, animation]);
  function stop() {
    audio.current?.close(); audio.current = null;
    unlock.current?.(); unlock.current = null;
    clock.current = [];
  }
  useEffect(() => () => stop(),[]);
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => {
      const time = Date.now();
      const expired = clock.current.filter(t => t.until <= time);
      if (expired.length) {
        audio.current?.chime(); setNotice(expired.map(t => t.label + " timer finished").join(", "));
        clock.current = clock.current.filter(t => t.until > time); setTimers(clock.current);
      }
      setNow(time);
    },250);
    return () => clearInterval(id);
  },[active]);
  function record(value: boolean | null) {
    try {
      localStorage.setItem("cook:" + completionId.current, JSON.stringify({recipeId:recipe.id,macros:recipe.macros,savedTimePulse:value}));
    } catch { /* Storage is optional for standalone cook mode. */ }
  }
  function complete() {
    if (!audio.current) return;
    stop(); setTimers([]); setState("Finished"); setNotice("");
    completionId.current = new Date().toISOString();
    record(null);
    onCompleteCooking?.(recipe,null);
  }
  function act(action: CookingAction) {
    switch (action.name) {
      case "update_step": setStep(action.args.stepNumber); break;
      case "flag_missing_ingredient":
        setNotice("Missing ingredient: " + action.args.itemName);
        onFlagMissingIngredient?.(action.args.itemName); break;
      case "set_timer":
        clock.current = [...clock.current,{ id:performance.now(),label:action.args.label,until:Date.now()+action.args.durationSeconds*1000 }];
        setNow(Date.now()); setTimers(clock.current); break;
      case "complete_cooking": complete(); break;
    }
  }
  async function start() {
    if (audio.current) return;
    setImage(null);
    setAnimations({});
    setNotice(""); setState("Connecting"); setStep(1); setMuted(false); setPulse(null);
    try {
      const live = new LiveAudio({state:setState,tool:act,image:setImage,animation:plan=>{
        if (plan) setAnimations(previous => ({...previous,[plan.stepNumber]:plan}));
      },error:message => {
        stop(); setTimers([]); setState("Idle"); setNotice(message);
      }});
      audio.current = live; unlock.current = keepScreenAwake(); await live.start(recipe);
    } catch(error) {
      stop(); setTimers([]); setState("Idle"); setNotice(error instanceof Error ? error.message : "Microphone unavailable.");
    }
  }
  return <section className="space-y-5 rounded-2xl border border-slate-700 bg-slate-900 p-5">
    <h1 className="text-3xl font-bold">{recipe.title}</h1>
    <p className="text-slate-300">Serves one · {recipe.activeMinutes} min · {recipe.macros.proteinGrams} g protein</p>
    {state === "Idle" && <><details><summary>Ingredients</summary><ul className="mt-2">{recipe.ingredients.map(i=><li key={i.name}>{i.quantity} {i.unit} {i.name}</li>)}</ul></details>
      <button className={button+" w-full bg-emerald-500 text-slate-950"} onClick={start}>Start Cooking</button></>}
    {state === "Connecting" && <p role="status">Connecting microphone and chef…</p>}
    {active && <><p className="flex items-center gap-3" role="status"><span className={"size-5 rounded-full border-4 "+(state==="Speaking"?"animate-pulse border-amber-400":"border-emerald-400")}/>{state==="Listening" && muted?"Microphone muted":state}</p>
      <h2 className="text-4xl font-bold">Step {step} / {recipe.steps.length}</h2><p className="text-xl">{recipe.steps[step-1]?.instruction}</p>
      {animation && <StepAnimation key={JSON.stringify(animation)} plan={animation} recipe={recipe}/>}
      <button className={button} disabled={image?.status==="loading" && image.step===step}
        onClick={()=>audio.current?.text("Show me a reference image of step "+step+".")}>Show me this step</button>
      {image?.status==="loading" && <p role="status">Creating an image for step {image.step}…</p>}
      {image?.status==="failed" && <p role="status">The image for step {image.step} couldn’t be generated. You can ask again.</p>}
      {image?.status==="ready" && <figure>
        <img className="w-full rounded-xl" src={"data:"+image.mimeType+";base64,"+image.data}
          alt={recipe.title+", step "+image.step+": "+recipe.steps[image.step-1]?.instruction} />
        <figcaption className="mt-2 text-sm text-slate-300">Generated reference · Step {image.step}</figcaption>
      </figure>}
      <ul>{timers.map(t=><li key={t.id}>{t.label} · {Math.max(0,Math.ceil((t.until-now)/1000))}s</li>)}</ul>
      <div className="grid grid-cols-2 gap-3"><button className={button} aria-pressed={muted} onClick={()=>{audio.current?.mute(!muted);setMuted(!muted);}}>{muted?"Unmute":"Mute"}</button>
      <button className={button} onClick={()=>audio.current?.text("Next step")}>Next step</button></div>
      {muted && <button className={button+" w-full touch-none"}
        onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);audio.current?.mute(false);}}
        onLostPointerCapture={()=>audio.current?.mute(true)}
        onKeyDown={e=>{if(e.key===" " || e.key==="Enter"){e.preventDefault();audio.current?.mute(false);}}}
        onKeyUp={()=>audio.current?.mute(true)} onBlur={()=>audio.current?.mute(true)}>Hold to talk</button>}
      <button className={button+" w-full"} onClick={complete}>End &amp; mark cooked</button></>}
    {state==="Finished" && <><h2 className="text-2xl font-bold">Meal cooked</h2><p>{recipe.macros.carbsGrams} g carbs · {recipe.macros.fatsGrams} g fat · {recipe.macros.proteinGrams} g protein</p>
      {pulse === null ? <div>Saved time? <span className="inline-flex gap-2">{[true,false].map(value=><button key={String(value)} className={button} onClick={()=>{setPulse(value);record(value);onSavedTimePulse?.(recipe,value);}}>{value?"Yes":"No"}</button>)}</span></div> : <p>Feedback saved.</p>}
      <button className={button} onClick={start}>Cook again</button></>}
    <p role="status" className="text-amber-200">{notice}</p>
  </section>;
}
