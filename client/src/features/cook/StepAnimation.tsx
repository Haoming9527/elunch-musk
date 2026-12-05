import { useState, type CSSProperties } from "react";
import type { CookingAnimation, Recipe } from "@elunch/shared";
import "./stepAnimation.css";

function Solid({ width, depth, height, color }: { width: number; depth: number; height: number; color: string }) {
  // Six planes share a centre. Z is height above the work surface.
  const faces = [
    [width, depth, "translateZ("+height/2+"px)", 1],
    [width, depth, "rotateY(180deg) translateZ("+height/2+"px)", .55],
    ...[90,-90].map(angle => [width,height,"rotateX("+angle+"deg) translateZ("+depth/2+"px)",.78]),
    ...[90,-90].map(angle => [height,depth,"rotateY("+angle+"deg) translateZ("+width/2+"px)",.66]),
  ] as const;
  return <>{faces.map(([w,h,transform,shade],i)=><i key={i} className="cook-face" style={{
    width:Number(w),height:Number(h),marginLeft:-Number(w)/2,marginTop:-Number(h)/2,
    transform:String(transform),background:color,filter:"brightness("+shade+")",
  }}/>)}</>;
}

export function StepAnimation({plan,recipe}:{plan:CookingAnimation;recipe:Recipe}) {
  const [phase,setPhase] = useState(0);
  const [playing,setPlaying] = useState(()=>!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [run,setRun] = useState(0);
  const [ended,setEnded] = useState(false);
  const beat = plan.phases[phase];
  if (!beat) return null;
  const ingredient = recipe.ingredients[beat.ingredientIndex-1]?.name ?? "Ingredient";
  const board = beat.motion === "cut";
  const color = /egg|corn|butter/i.test(ingredient) ? "#ffd161" : /rice|garlic|flour/i.test(ingredient) ? "#fff0ce" :
    /onion|tomato|meat/i.test(ingredient) ? "#ec9277" : "#89ce86";
  function advance() {
    if (phase+1 < plan.phases.length) setPhase(phase+1);
    else {setPlaying(false);setEnded(true);}
  }
  return <figure className="rounded-xl border border-slate-600 p-3">
    <div key={run+"-"+phase} className={"cook-stage motion-"+beat.motion} data-paused={!playing} aria-hidden="true">
      <div className="cook-world">
        <div className="cook-base">{board ? <Solid width={184} depth={115} height={9} color="#bc8556"/> :
          <><div className="cook-pan"/><div className="cook-handle"><Solid width={65} depth={12} height={8} color="#5d6772"/></div></>}</div>
        {Array.from({length:8},(_,i)=><div className="cook-piece-anchor" key={i} style={{transform:
          "translate3d("+((i%4-1.5)*17)+"px,"+((Math.floor(i/4)-.5)*20)+"px,11px)", "--delay":(-i*.067)+"s"} as CSSProperties}>
          <div className="cook-piece"><Solid width={12} depth={10} height={8} color={color}/></div></div>)}
        {beat.motion !== "heat" && beat.motion !== "toss" && <div className="cook-tool">
          {beat.motion==="pour" ? <Solid width={28} depth={28} height={32} color="#8dbbda"/> :
          <><Solid width={board?45:25} depth={board?4:17} height={board?16:5} color={board?"#dce9f0":"#cc9668"}/>
          <div className="cook-grip"><Solid width={46} depth={8} height={8} color="#805236"/></div></>}
        </div>}
      </div>
      <span className="cook-phase-clock" onAnimationEnd={advance}/>
    </div>
    <figcaption><strong>Step {plan.stepNumber} · {ingredient}</strong><p>{beat.caption}</p>
      <small>Motion {phase+1} of {plan.phases.length}</small></figcaption>
    <div className="mt-2 flex gap-4"><button onClick={()=>setPlaying(!playing)} disabled={ended}>{playing?"Pause":"Play"}</button>
    <button onClick={()=>{setEnded(false);setPhase(0);setRun(run+1);setPlaying(true);}}>Replay</button></div>
  </figure>;
}
