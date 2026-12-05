import { Link } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { type FrameTelemetry, LandingCanvas } from "./LandingCanvas";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const bandOpacity = (p: number, fadeIn0: number, fadeIn1: number, fadeOut0: number, fadeOut1: number) => {
  const enter = clamp01((p - fadeIn0) / Math.max(fadeIn1 - fadeIn0, 0.0001));
  const exit = 1 - clamp01((p - fadeOut0) / Math.max(fadeOut1 - fadeOut0, 0.0001));
  return enter * enter * (3 - 2 * enter) * (exit * exit * (3 - 2 * exit));
};
const rampOpacity = (p: number, fadeIn0: number, fadeIn1: number) => {
  const t = clamp01((p - fadeIn0) / Math.max(fadeIn1 - fadeIn0, 0.0001));
  return t * t * (3 - 2 * t);
};

const BEATS = [
  { id: "groceries", index: "01", label: "Groceries", anchorProgress: 0.14 },
  { id: "cooking", index: "02", label: "Cooking", anchorProgress: 0.56 },
  { id: "reveal", index: "03", label: "Reveal", anchorProgress: 0.94 },
] as const;

export function LandingPage() {
  const scrollTrackRef = useRef<HTMLDivElement | null>(null);
  const targetProgressRef = useRef(0);
  const [assetsReady, setAssetsReady] = useState(false);

  // Direct DOM refs updated inside rAF so scroll runs at 60-120fps with zero React re-renders
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const introBlockRef = useRef<HTMLDivElement | null>(null);
  const scrollCueRef = useRef<HTMLDivElement | null>(null);
  const dealCardDesktopRef = useRef<HTMLDivElement | null>(null);
  const pantryCardDesktopRef = useRef<HTMLDivElement | null>(null);
  const mobileBeat1HudRef = useRef<HTMLDivElement | null>(null);
  const helixCaptionRef = useRef<HTMLDivElement | null>(null);
  const searCaptionRef = useRef<HTMLDivElement | null>(null);
  const revealHudRef = useRef<HTMLDivElement | null>(null);
  const mobileStickyCtaRef = useRef<HTMLDivElement | null>(null);
  const beatDotRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const beatLabelRefs = useRef<Array<HTMLSpanElement | null>>([]);

  useEffect(() => {
    // Fallback in case cached images fire before listener or slow network
    const timer = window.setTimeout(() => setAssetsReady(true), 1200);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const updateScrollTarget = () => {
      const track = scrollTrackRef.current;
      if (!track) return;
      const maxScroll = Math.max(track.scrollHeight - window.innerHeight, 1);
      targetProgressRef.current = clamp01(window.scrollY / maxScroll);
    };

    updateScrollTarget();
    window.addEventListener("scroll", updateScrollTarget, { passive: true });
    window.addEventListener("resize", updateScrollTarget, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateScrollTarget);
      window.removeEventListener("resize", updateScrollTarget);
    };
  }, []);

  const jumpToProgress = useCallback((p: number) => {
    const track = scrollTrackRef.current;
    if (!track) return;
    const maxScroll = Math.max(track.scrollHeight - window.innerHeight, 1);
    window.scrollTo({
      top: maxScroll * clamp01(p),
      behavior: "smooth",
    });
  }, []);

  const handleFrame = useCallback((t: FrameTelemetry) => {
    const p = t.progress;

    if (progressBarRef.current) {
      progressBarRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
    }

    // Active beat highlight (0, 1, 2)
    const activeBeat = p < 0.31 ? 0 : p < 0.73 ? 1 : 2;
    for (let i = 0; i < 3; i++) {
      const dot = beatDotRefs.current[i];
      const lbl = beatLabelRefs.current[i];
      const isActive = i === activeBeat;
      if (dot) {
        dot.style.transform = isActive ? "scale(1.35)" : "scale(1)";
        dot.style.backgroundColor = isActive ? "#14f1d9" : "rgba(148,163,184,0.38)";
        dot.style.boxShadow = isActive ? "0 0 12px rgba(20,241,217,0.8)" : "none";
      }
      if (lbl) {
        lbl.style.opacity = isActive ? "1" : "0.45";
        lbl.style.color = isActive ? "#f8fafc" : "#94a3b8";
      }
    }

    // Opening title whisper (0.00 -> 0.14)
    if (introBlockRef.current) {
      const op = 1 - rampOpacity(p, 0.08, 0.16);
      introBlockRef.current.style.opacity = op.toFixed(3);
      introBlockRef.current.style.transform = `translate3d(0, ${((1 - op) * -18).toFixed(1)}px, 0)`;
      introBlockRef.current.style.pointerEvents = op > 0.2 ? "auto" : "none";
    }

    if (scrollCueRef.current) {
      const op = 1 - rampOpacity(p, 0.03, 0.09);
      scrollCueRef.current.style.opacity = op.toFixed(3);
    }

    // Scene 1: Grocery Deal beside chicken + Rice in pantry (0.05 -> 0.25)
    const s1Op = bandOpacity(p, 0.05, 0.11, 0.22, 0.265);
    if (dealCardDesktopRef.current && !t.isMobile) {
      const cx = Math.min(Math.max(t.dealScreen.x - 250, 24), window.innerWidth - 280);
      const cy = Math.min(Math.max(t.dealScreen.y - 44, 96), window.innerHeight - 130);
      dealCardDesktopRef.current.style.opacity = t.dealScreen.visible ? s1Op.toFixed(3) : "0";
      dealCardDesktopRef.current.style.transform = `translate3d(${cx.toFixed(1)}px, ${(cy + (1 - s1Op) * 14).toFixed(1)}px, 0)`;
    }

    if (pantryCardDesktopRef.current && !t.isMobile) {
      const px = Math.min(Math.max(t.pantryScreen.x - 190, 24), window.innerWidth - 240);
      const py = Math.min(Math.max(t.pantryScreen.y - 54, 88), window.innerHeight - 160);
      pantryCardDesktopRef.current.style.opacity = t.pantryScreen.visible ? s1Op.toFixed(3) : "0";
      pantryCardDesktopRef.current.style.transform = `translate3d(${px.toFixed(1)}px, ${(py + (1 - s1Op) * 12).toFixed(1)}px, 0)`;
    }

    if (mobileBeat1HudRef.current) {
      mobileBeat1HudRef.current.style.opacity = s1Op.toFixed(3);
      mobileBeat1HudRef.current.style.transform = `translate3d(0, ${((1 - s1Op) * 14).toFixed(1)}px, 0)`;
    }

    // Scene 2A: DNA Double Helix caption (0.31 -> 0.48)
    if (helixCaptionRef.current) {
      const hOp = bandOpacity(p, 0.31, 0.36, 0.45, 0.50);
      helixCaptionRef.current.style.opacity = hOp.toFixed(3);
      helixCaptionRef.current.style.transform = `translate3d(0, ${((1 - hOp) * 16).toFixed(1)}px, 0)`;
    }

    // Scene 2B: Sizzling Skillet Close-Up caption (0.54 -> 0.66)
    if (searCaptionRef.current) {
      const searOp = bandOpacity(p, 0.54, 0.58, 0.64, 0.68);
      searCaptionRef.current.style.opacity = searOp.toFixed(3);
      searCaptionRef.current.style.transform = `translate3d(0, ${((1 - searOp) * 14).toFixed(1)}px, 0)`;
    }

    // Scene 3: Final Reveal — Prep Time + Cost/Serving + Plan my lunches CTA (0.81 -> 1.00)
    const revOp = rampOpacity(p, 0.81, 0.90);
    if (revealHudRef.current) {
      revealHudRef.current.style.opacity = revOp.toFixed(3);
      revealHudRef.current.style.transform = `translate3d(0, ${((1 - revOp) * 20).toFixed(1)}px, 0)`;
      revealHudRef.current.style.pointerEvents = revOp > 0.35 ? "auto" : "none";
    }

    // Mobile thumb-zone CTA stays subtly reachable until Scene 3 full CTA takes over (or stays docked cleanly)
    if (mobileStickyCtaRef.current) {
      const hideForFinalCard = rampOpacity(p, 0.80, 0.87);
      const mobBarOp = 1 - hideForFinalCard;
      mobileStickyCtaRef.current.style.opacity = mobBarOp.toFixed(3);
      mobileStickyCtaRef.current.style.pointerEvents = mobBarOp > 0.25 ? "auto" : "none";
    }
  }, []);

  return (
    <div className="relative w-full bg-[#05080f] text-slate-100 selection:bg-teal-400/30 selection:text-teal-100">
      {/* Pinned Full-Viewport Three.js WebGL Stage */}
      <LandingCanvas
        targetProgressRef={targetProgressRef}
        onFrame={handleFrame}
        onReady={() => setAssetsReady(true)}
      />

      {/* Subtle Loading Veil */}
      <div
        className={`pointer-events-none fixed inset-0 z-40 flex items-center justify-center bg-[#05080f] transition-opacity duration-700 ${
          assetsReady ? "opacity-0" : "opacity-100"
        }`}
      >
        <div className="flex items-center gap-3 font-mono-tech text-xs uppercase tracking-[0.24em] text-teal-300/90">
          <span className="h-2 w-2 animate-ping rounded-full bg-teal-400" />
          Prepping Kitchen Stage
        </div>
      </div>

      {/* Top Minimal Chrome + Scroll Progress Hairline */}
      <header className="fixed left-0 right-0 top-0 z-30">
        <div className="h-[2px] w-full bg-slate-900/80">
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left scale-x-0 bg-gradient-to-r from-[#14f1d9] via-teal-300 to-[#f59e0b]"
          />
        </div>
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 md:px-10">
          <div className="flex items-center gap-2.5">
            <img
              src="/icons/elunchmusk.jpeg"
              alt="Chef Elon"
              className="h-8 w-8 rounded-full border border-teal-400/40 object-cover shadow-[0_0_16px_rgba(20,241,217,0.25)]"
            />
            <span className="text-sm font-semibold tracking-tight text-white md:text-base">
              E-Lunch Musk
            </span>
          </div>

          {/* Scene Beat Rail (Desktop & Tablet) */}
          <nav
            aria-label="Story scenes"
            className="hidden items-center gap-6 rounded-full border border-white/10 bg-slate-950/60 px-4 py-1.5 backdrop-blur-md md:flex"
          >
            {BEATS.map((beat, idx) => (
              <button
                key={beat.id}
                type="button"
                onClick={() => jumpToProgress(beat.anchorProgress)}
                className="group flex cursor-pointer items-center gap-2 text-xs transition"
              >
                <span
                  ref={(el) => {
                    beatDotRefs.current[idx] = el;
                  }}
                  className="h-1.5 w-1.5 rounded-full bg-slate-500 transition-transform duration-300"
                />
                <span
                  ref={(el) => {
                    beatLabelRefs.current[idx] = el;
                  }}
                  className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-slate-400 transition-opacity"
                >
                  {beat.index} {beat.label}
                </span>
              </button>
            ))}
          </nav>

          {/* Desktop subtle quick jump to final CTA or /plan */}
          <Link
            to="/plan"
            className="hidden rounded-full border border-teal-400/35 bg-teal-400/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-teal-200 backdrop-blur-md transition hover:border-teal-300 hover:bg-teal-400/20 md:inline-flex"
          >
            Plan my lunches
          </Link>
        </div>
      </header>

      {/* Fixed Story HUD Layer */}
      <div className="pointer-events-none fixed inset-0 z-20 overflow-hidden">
        {/* Opening Whisper (fades out as camera moves in on counter) */}
        <div
          ref={introBlockRef}
          className="absolute left-5 top-20 max-w-md md:left-12 md:top-24"
        >
          <p className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#14f1d9]">
            Singapore Grocery Deals → Meal Prep
          </p>
          <h1 className="mt-2 font-display text-4xl leading-[1.02] tracking-tight text-white drop-shadow-[0_6px_28px_rgba(0,0,0,0.85)] md:text-6xl">
            Deals in the bag.{" "}
            <span className="italic text-amber-300">Lunch for the week.</span>
          </h1>
        </div>

        {/* Scroll Cue */}
        <div
          ref={scrollCueRef}
          className="absolute bottom-24 left-1/2 flex -translate-x-1/2 flex-col items-center gap-1.5 md:bottom-8"
        >
          <span className="font-mono-tech text-[10px] uppercase tracking-[0.26em] text-slate-300/80">
            Scroll to cook
          </span>
          <span className="h-7 w-[1px] bg-gradient-to-b from-[#14f1d9] to-transparent" />
        </div>

        {/* SCENE 1 (Desktop): 3D-Projected Grocery Deal beside Chicken */}
        <div
          ref={dealCardDesktopRef}
          style={{ opacity: 0 }}
          className="hidden w-64 rounded-2xl border border-teal-400/45 bg-slate-950/80 p-3.5 shadow-[0_0_32px_rgba(20,241,217,0.18)] backdrop-blur-md md:block"
        >
          <div className="flex items-center justify-between">
            <span className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.18em] text-[#14f1d9]">
              FairPrice Deal
            </span>
            <span className="rounded-full bg-amber-400/20 px-2 py-0.5 font-mono-tech text-[10px] font-semibold text-amber-300">
              -20%
            </span>
          </div>
          <p className="mt-1 text-sm font-semibold text-white">
            Boneless Chicken Breast
          </p>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-mono-tech text-lg font-semibold text-[#14f1d9]">
              S$3.00
            </span>
            <span className="font-mono-tech text-xs text-slate-400 line-through">
              S$3.75
            </span>
            <span className="text-[11px] text-slate-400">/ 200g</span>
          </div>
        </div>

        {/* SCENE 1 (Desktop): 3D-Projected Pantry Rice Badge */}
        <div
          ref={pantryCardDesktopRef}
          style={{ opacity: 0 }}
          className="hidden rounded-xl border border-amber-400/35 bg-slate-950/75 px-3.5 py-2.5 shadow-[0_0_24px_rgba(245,158,11,0.14)] backdrop-blur-md md:block"
        >
          <span className="block font-mono-tech text-[10px] uppercase tracking-[0.18em] text-amber-300">
            In Pantry ✓
          </span>
          <span className="text-xs font-medium text-slate-100">
            Jasmine Rice · S$0 extra
          </span>
        </div>

        {/* SCENE 1 (Mobile): Compact Deal + Pantry Pair */}
        <div
          ref={mobileBeat1HudRef}
          style={{ opacity: 0 }}
          className="absolute bottom-24 left-4 right-4 flex items-stretch gap-2.5 md:hidden"
        >
          <div className="flex-1 rounded-xl border border-teal-400/45 bg-slate-950/85 p-3 backdrop-blur-md">
            <div className="flex items-center justify-between">
              <span className="font-mono-tech text-[10px] uppercase tracking-wider text-[#14f1d9]">
                FairPrice Deal
              </span>
              <span className="font-mono-tech text-[10px] font-semibold text-amber-300">
                -20%
              </span>
            </div>
            <p className="mt-0.5 text-xs font-semibold text-white">
              Chicken Breast · <span className="text-[#14f1d9]">S$3.00</span>{" "}
              <span className="text-[10px] text-slate-400 line-through">S$3.75</span>
            </p>
          </div>
          <div className="flex flex-col justify-center rounded-xl border border-amber-400/35 bg-slate-950/85 px-3 py-2.5 backdrop-blur-md">
            <span className="font-mono-tech text-[10px] uppercase tracking-wider text-amber-300">
              Pantry ✓
            </span>
            <span className="mt-0.5 text-xs font-medium text-slate-100">
              Rice ready
            </span>
          </div>
        </div>

        {/* SCENE 2A: DNA Helix Whisper */}
        <div
          ref={helixCaptionRef}
          style={{ opacity: 0 }}
          className="absolute bottom-28 left-5 max-w-xs md:bottom-14 md:left-12"
        >
          <span className="font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#14f1d9]">
            02 · Fuse
          </span>
          <p className="mt-1 font-display text-3xl leading-tight text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.9)] md:text-4xl">
            Fresh deals meet pantry staples.
          </p>
        </div>

        {/* SCENE 2B: Sizzling Skillet Close-Up Whisper */}
        <div
          ref={searCaptionRef}
          style={{ opacity: 0 }}
          className="absolute bottom-28 right-5 max-w-xs text-right md:bottom-14 md:right-12"
        >
          <span className="font-mono-tech text-[10px] uppercase tracking-[0.22em] text-amber-300">
            High-Heat Sear
          </span>
          <p className="mt-1 font-display text-3xl leading-tight text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.9)] md:text-4xl">
            One pan. Four lunches.
          </p>
        </div>

        {/* SCENE 3: The Reveal — Stats Beside the Food + Single CTA Button */}
        <div
          ref={revealHudRef}
          style={{ opacity: 0 }}
          className="absolute inset-x-4 bottom-6 mx-auto flex max-w-6xl flex-col items-center justify-end md:inset-x-10 md:bottom-12 md:flex-row md:items-end md:justify-between"
        >
          {/* Left / Beside Food: Prep Time & Cost Per Serving */}
          <div className="w-full max-w-md rounded-2xl border border-white/12 bg-slate-950/80 p-4 shadow-[0_12px_48px_rgba(0,0,0,0.65)] backdrop-blur-xl md:p-5">
            <p className="font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#14f1d9]">
              4 Portions Ready · Chicken, Rice &amp; Broccoli
            </p>
            <div className="mt-3 grid grid-cols-2 gap-3 border-t border-white/10 pt-3">
              <div>
                <span className="block text-[11px] text-slate-400">Prep time</span>
                <span className="font-mono-tech text-2xl font-semibold tracking-tight text-white md:text-3xl">
                  20 <span className="text-sm font-normal text-teal-300">min</span>
                </span>
              </div>
              <div className="border-l border-white/10 pl-3">
                <span className="block text-[11px] text-slate-400">
                  Cost per serving
                </span>
                <span className="font-mono-tech text-2xl font-semibold tracking-tight text-amber-300 md:text-3xl">
                  S$2.45
                </span>
              </div>
            </div>

            {/* Single Primary Button inside card on mobile & desktop */}
            <div className="mt-4">
              <Link
                to="/plan"
                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#14f1d9] to-teal-300 px-6 py-3.5 text-sm font-bold tracking-tight text-slate-950 shadow-[0_0_28px_rgba(20,241,217,0.4)] transition hover:brightness-110 active:scale-[0.99]"
              >
                <span>Plan my lunches</span>
                <span
                  aria-hidden="true"
                  className="transition-transform group-hover:translate-x-1"
                >
                  →
                </span>
              </Link>
            </div>
          </div>

          {/* Subtle Chef Signature Caption on Desktop Right */}
          <div className="hidden max-w-xs text-right md:block">
            <p className="font-display text-3xl italic text-slate-100 drop-shadow-[0_4px_20px_rgba(0,0,0,0.9)]">
              “Cook once. Eat clean till Thursday.”
            </p>
          </div>
        </div>
      </div>

      {/* Mobile Easy-to-Reach Thumb CTA (visible during Beats 1 & 2, hands off cleanly to Final Reveal card in Beat 3) */}
      <div
        ref={mobileStickyCtaRef}
        className="fixed bottom-0 left-0 right-0 z-30 border-t border-white/10 bg-[#05080f]/90 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2.5 backdrop-blur-lg md:hidden"
      >
        <Link
          to="/plan"
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#14f1d9] to-teal-300 py-3 text-sm font-bold text-slate-950 shadow-[0_0_20px_rgba(20,241,217,0.35)]"
        >
          <span>Plan my lunches</span>
          <span aria-hidden="true">→</span>
        </Link>
      </div>

      {/* Scroll Driver Track: 540vh on desktop for leisurely scroll-scrubbing, 310vh on mobile for snappier transitions */}
      <div
        ref={scrollTrackRef}
        className="relative z-10 h-[310dvh] w-full pointer-events-none md:h-[540dvh]"
        aria-hidden="true"
      />
    </div>
  );
}
