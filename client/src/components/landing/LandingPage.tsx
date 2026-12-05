import { Link } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { type FrameTelemetry, LandingCanvas } from "./LandingCanvas";
import "./cinema.css";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const rampOpacity = (p: number, start: number, end: number) => {
  const t = clamp01((p - start) / Math.max(end - start, 0.0001));
  return t * t * (3 - 2 * t);
};
const bandOpacity = (p: number, a: number, b: number, c: number, d: number) =>
  rampOpacity(p, a, b) * (1 - rampOpacity(p, c, d));

const BEATS = [
  { id: "groceries", index: "01", label: "Groceries", title: "Start with the good stuff.", anchorProgress: 0.17 },
  { id: "cooking", index: "02", label: "Cooking", title: "A little kitchen alchemy.", anchorProgress: 0.59 },
  { id: "seasoning", index: "03", label: "Seasoning", title: "A little flair. A lot of flavour.", anchorProgress: 0.79 },
  { id: "reveal", index: "04", label: "Reveal", title: "Your week. Already handled.", anchorProgress: 1 },
] as const;

// Hold each key moment long enough to read; the final five seconds leave the CTA usable.
const AUTOPLAY_STOPS = [
  { time: 0, progress: 0 }, { time: 3, progress: 0 },
  { time: 7, progress: 0.17 }, { time: 10, progress: 0.17 },
  { time: 19, progress: 0.59 }, { time: 22, progress: 0.59 },
  { time: 29, progress: 0.79 }, { time: 33, progress: 0.79 },
  { time: 42, progress: 1 }, { time: 47, progress: 1 },
] as const;

function autoplayTimeForProgress(progress: number) {
  if (progress <= 0.001) return 0;
  for (let i = 1; i < AUTOPLAY_STOPS.length; i++) {
    const previous = AUTOPLAY_STOPS[i - 1]!;
    const next = AUTOPLAY_STOPS[i]!;
    if (next.progress > previous.progress && progress <= next.progress) {
      return previous.time + (next.time - previous.time) * clamp01((progress - previous.progress) / (next.progress - previous.progress));
    }
  }
  return 42;
}

function Arrow({ down = false }: { down?: boolean }) {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={down ? { transform: "rotate(90deg)" } : undefined}><path d="M4 12h15m-6-6 6 6-6 6" /></svg>;
}

function setOverlay(element: HTMLElement | null, opacity: number, shift = 16) {
  if (!element) return;
  element.style.opacity = opacity.toFixed(3);
  element.style.transform = `translate3d(0, ${((1 - opacity) * shift).toFixed(1)}px, 0)`;
  const hidden = opacity < 0.05;
  if (element.inert !== hidden) element.inert = hidden;
  element.style.pointerEvents = hidden ? "none" : "auto";
}

export function LandingPage() {
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    try { return localStorage.getItem("elunch-landing-theme") === "dark" ? "dark" : "light"; }
    catch { return "light"; }
  });
  const scrollTrackRef = useRef<HTMLDivElement | null>(null);
  const targetProgressRef = useRef(0);
  const resetProgressRef = useRef(0);
  const loopInProgressRef = useRef(false);
  const loopTimersRef = useRef<number[]>([]);
  const [loopPhase, setLoopPhase] = useState<"idle" | "cover" | "reveal">("idle");
  const [isAutoplaying, setIsAutoplaying] = useState(false);
  const [assetsReady, setAssetsReady] = useState(false);
  const [staticMode, setStaticMode] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [fallbackScene, setFallbackScene] = useState(0);
  const fallbackRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const introBlockRef = useRef<HTMLDivElement | null>(null);
  const scrollCueRef = useRef<HTMLButtonElement | null>(null);
  const introScrimRef = useRef<HTMLDivElement | null>(null);
  const dealCardDesktopRef = useRef<HTMLDivElement | null>(null);
  const pantryCardDesktopRef = useRef<HTMLDivElement | null>(null);
  const broccoliCardDesktopRef = useRef<HTMLDivElement | null>(null);
  const mobileBeat1HudRef = useRef<HTMLDivElement | null>(null);
  const helixCaptionRef = useRef<HTMLDivElement | null>(null);
  const searCaptionRef = useRef<HTMLDivElement | null>(null);
  const seasoningCaptionRef = useRef<HTMLDivElement | null>(null);
  const revealHudRef = useRef<HTMLDivElement | null>(null);
  const mobileStickyCtaRef = useRef<HTMLDivElement | null>(null);
  const chapterNumberRef = useRef<HTMLSpanElement | null>(null);
  const chapterTitleRef = useRef<HTMLSpanElement | null>(null);
  const beatRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const lastBeatRef = useRef(-1);

  useEffect(() => {
    try { localStorage.setItem("elunch-landing-theme", theme); } catch { /* The theme still works without storage. */ }
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    const previousMeta = themeMeta?.getAttribute("content") ?? "#f1f4ef";
    const previousScheme = document.documentElement.style.colorScheme;
    const previousBackground = document.body.style.backgroundColor;
    const background = theme === "light" ? "#ede6d8" : "#0a1118";
    themeMeta?.setAttribute("content", background);
    document.documentElement.style.colorScheme = theme;
    document.body.style.backgroundColor = background;
    return () => {
      themeMeta?.setAttribute("content", previousMeta);
      document.documentElement.style.colorScheme = previousScheme;
      document.body.style.backgroundColor = previousBackground;
    };
  }, [theme]);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setStaticMode(preference.matches);
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => setAssetsReady(true), 1800);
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
    setIsAutoplaying(false);
    const track = scrollTrackRef.current;
    if (!track) return;
    window.scrollTo({
      top: Math.max(track.scrollHeight - window.innerHeight, 1) * clamp01(p),
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }, []);

  const handleFrame = useCallback((t: FrameTelemetry) => {
    const p = t.progress;
    if (progressBarRef.current) progressBarRef.current.style.transform = `scaleX(${p.toFixed(4)})`;

    const activeBeat = p < 0.31 ? 0 : p < 0.70 ? 1 : p < 0.86 ? 2 : 3;
    if (lastBeatRef.current !== activeBeat) {
      lastBeatRef.current = activeBeat;
      beatRefs.current.forEach((button, i) => {
        button?.setAttribute("aria-current", i === activeBeat ? "step" : "false");
      });
      if (chapterNumberRef.current) chapterNumberRef.current.textContent = BEATS[activeBeat].index;
      if (chapterTitleRef.current) chapterTitleRef.current.textContent = BEATS[activeBeat].title;
    }

    const introOpacity = 1 - rampOpacity(p, 0.035, 0.115);
    setOverlay(introBlockRef.current, introOpacity, -22);
    if (introScrimRef.current) introScrimRef.current.style.opacity = introOpacity.toFixed(3);
    setOverlay(scrollCueRef.current, 1 - rampOpacity(p, 0.02, 0.075), 0);

    const s1Op = bandOpacity(p, 0.10, 0.145, 0.23, 0.27);
    if (dealCardDesktopRef.current && !t.isMobile) {
      const x = Math.min(Math.max(t.dealScreen.x - 290, 36), window.innerWidth - 310);
      const y = Math.min(Math.max(t.dealScreen.y - 60, 120), window.innerHeight - 240);
      dealCardDesktopRef.current.style.opacity = t.dealScreen.visible ? s1Op.toFixed(3) : "0";
      dealCardDesktopRef.current.style.transform = `translate3d(${x.toFixed(1)}px, ${(y + (1 - s1Op) * 14).toFixed(1)}px, 0)`;
    }
    if (pantryCardDesktopRef.current && !t.isMobile) {
      const x = Math.min(Math.max(t.pantryScreen.x - 205, 36), window.innerWidth - 260);
      const y = Math.min(Math.max(t.pantryScreen.y - 70, 115), window.innerHeight - 340);
      pantryCardDesktopRef.current.style.opacity = t.pantryScreen.visible ? s1Op.toFixed(3) : "0";
      pantryCardDesktopRef.current.style.transform = `translate3d(${x.toFixed(1)}px, ${(y + (1 - s1Op) * 12).toFixed(1)}px, 0)`;
    }
    if (broccoliCardDesktopRef.current && !t.isMobile) {
      const x = Math.min(Math.max(t.broccoliScreen.x + 38, 36), window.innerWidth - 270);
      const y = Math.min(Math.max(t.broccoliScreen.y - 45, 130), window.innerHeight - 240);
      broccoliCardDesktopRef.current.style.opacity = t.broccoliScreen.visible ? s1Op.toFixed(3) : "0";
      broccoliCardDesktopRef.current.style.transform = `translate3d(${x.toFixed(1)}px, ${(y + (1 - s1Op) * 14).toFixed(1)}px, 0)`;
    }
    setOverlay(mobileBeat1HudRef.current, s1Op);
    setOverlay(helixCaptionRef.current, bandOpacity(p, 0.30, 0.35, 0.46, 0.51));
    setOverlay(searCaptionRef.current, bandOpacity(p, 0.53, 0.57, 0.64, 0.69));
    setOverlay(seasoningCaptionRef.current, bandOpacity(p, 0.735, 0.765, 0.825, 0.865));
    setOverlay(revealHudRef.current, rampOpacity(p, 0.93, 0.99), 24);
    setOverlay(mobileStickyCtaRef.current, 1 - rampOpacity(p, 0.925, 0.965), 0);
  }, []);

  const loopToStart = useCallback(() => {
    if (loopInProgressRef.current) return;
    const resetStory = () => {
      targetProgressRef.current = 0;
      resetProgressRef.current += 1;
      window.scrollTo({ top: 0, behavior: "instant" });
      if (document.activeElement?.closest(".cinema-reveal")) {
        document.querySelector<HTMLButtonElement>(".cinema-brand")?.focus({ preventScroll: true });
      }
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      resetStory();
      return;
    }
    loopInProgressRef.current = true;
    setLoopPhase("cover");
    loopTimersRef.current = [
      window.setTimeout(() => {
        resetStory();
        setLoopPhase("reveal");
      }, 580),
      window.setTimeout(() => {
        setLoopPhase("idle");
        loopInProgressRef.current = false;
        loopTimersRef.current = [];
      }, 1380),
    ];
  }, []);

  useEffect(() => {
    if (!isAutoplaying || !assetsReady) return;
    let frame = 0;
    let previousTime = performance.now();
    let playhead = autoplayTimeForProgress(targetProgressRef.current);
    const tick = (now: number) => {
      const delta = Math.min((now - previousTime) / 1000, 0.08);
      previousTime = now;
      if (loopInProgressRef.current) playhead = 0;
      else if (!document.hidden) {
        playhead += delta;
        if (playhead >= AUTOPLAY_STOPS[AUTOPLAY_STOPS.length - 1]!.time) {
          loopToStart();
          playhead = 0;
        } else {
          const index = AUTOPLAY_STOPS.findIndex(stop => stop.time > playhead);
          const before = AUTOPLAY_STOPS[Math.max(index - 1, 0)]!;
          const after = AUTOPLAY_STOPS[Math.max(index, 1)]!;
          const blend = clamp01((playhead - before.time) / (after.time - before.time));
          const progress = before.progress + (after.progress - before.progress) * blend;
          const track = scrollTrackRef.current;
          if (track) window.scrollTo({ top: Math.max(track.scrollHeight - window.innerHeight, 1) * progress, behavior: "instant" });
        }
      }
      frame = window.requestAnimationFrame(tick);
    };
    const pause = () => setIsAutoplaying(false);
    const pauseOnTouch = (event: TouchEvent) => {
      if (!(event.target instanceof Element && event.target.closest("button, a"))) pause();
    };
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End"].includes(event.key)) pause();
      if (event.key === " " && !(event.target as HTMLElement).closest("button, a, input, textarea, select")) pause();
    };
    frame = window.requestAnimationFrame(tick);
    window.addEventListener("wheel", pause, { passive: true });
    window.addEventListener("touchstart", pauseOnTouch, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("wheel", pause);
      window.removeEventListener("touchstart", pauseOnTouch);
      window.removeEventListener("keydown", onKey);
    };
  }, [isAutoplaying, assetsReady, loopToStart]);

  useEffect(() => {
    let reachedEndAt = 0;
    let wheelDistance = 0;
    let touchStartY: number | null = null;
    let touchStartedAtEnd = false;
    const atEnd = () => window.scrollY >= document.documentElement.scrollHeight - window.innerHeight - 3;
    const trackEnd = () => {
      if (atEnd()) reachedEndAt ||= performance.now();
      else { reachedEndAt = 0; wheelDistance = 0; }
    };
    const readyToLoop = () => atEnd() && reachedEndAt > 0 && performance.now() - reachedEndAt > 800;
    const onWheel = (event: WheelEvent) => {
      if (loopInProgressRef.current) { event.preventDefault(); return; }
      if (event.deltaY <= 0) { wheelDistance = 0; return; }
      if (!readyToLoop() || loopInProgressRef.current) return;
      wheelDistance += event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1);
      if (wheelDistance > 80) { event.preventDefault(); wheelDistance = 0; loopToStart(); }
    };
    const onTouchStart = (event: TouchEvent) => {
      touchStartY = event.touches[0]?.clientY ?? null;
      touchStartedAtEnd = readyToLoop();
    };
    const onTouchEnd = (event: TouchEvent) => {
      const endY = event.changedTouches[0]?.clientY;
      if (touchStartedAtEnd && touchStartY !== null && endY !== undefined && touchStartY - endY > 55) loopToStart();
      touchStartY = null;
    };
    const onTouchMove = (event: TouchEvent) => {
      if (loopInProgressRef.current) event.preventDefault();
    };
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (loopInProgressRef.current && ["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(event.key)) { event.preventDefault(); return; }
      if ((event.target as HTMLElement).closest("a, button, input, textarea, select, [contenteditable]")) return;
      if (readyToLoop() && ["ArrowDown", "PageDown", " "].includes(event.key)) {
        event.preventDefault();
        loopToStart();
      }
    };
    trackEnd();
    window.addEventListener("scroll", trackEnd, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("scroll", trackEnd);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("keydown", onKeyDown);
      loopTimersRef.current.forEach(window.clearTimeout);
    };
  }, [loopToStart]);

  // A readable, scroll-driven photographic version for reduced motion or unavailable WebGL.
  useEffect(() => {
    if (!staticMode) return;
    setAssetsReady(true);
    const update = () => {
      const p = targetProgressRef.current;
      setFallbackScene(p < 0.31 ? 0 : p < 0.70 ? 1 : p < 0.86 ? 2 : 3);
      if (fallbackRef.current) fallbackRef.current.dataset.phase = p < 0.115 ? "intro" : p >= 0.86 ? "reveal" : "story";
      handleFrame({ progress: p, isMobile: window.innerWidth < 768, dealScreen: { x: window.innerWidth * 0.4, y: window.innerHeight * 0.7, visible: true }, pantryScreen: { x: window.innerWidth * 0.24, y: window.innerHeight * 0.4, visible: true }, broccoliScreen: { x: window.innerWidth * 0.6, y: window.innerHeight * 0.55, visible: true } });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [staticMode, handleFrame]);

  return (
    <main className="cinema-page" data-theme={theme} aria-label="E-Lunch Musk: from grocery deals to lunch for the week">
      {staticMode ? (
        <div ref={fallbackRef} className="cinema-fallback" aria-hidden="true" style={{ backgroundImage: `url(/landing/${["scene1-groceries", "scene2-sear", "scene-season", "scene3-reveal"][fallbackScene]}${theme === "light" ? "-light" : ""}.png)` }} />
      ) : (
        <LandingCanvas theme={theme} targetProgressRef={targetProgressRef} resetProgressRef={resetProgressRef} onFrame={handleFrame} onReady={() => setAssetsReady(true)} onUnavailable={() => setStaticMode(true)} />
      )}

      <div className="cinema-grade" aria-hidden="true" />
      <div ref={introScrimRef} className="cinema-intro-scrim" aria-hidden="true" />
      <div className={`cinema-loading ${assetsReady ? "is-ready" : ""}`} aria-hidden="true"><span className="cinema-loader-ring" /><span>Something good is cooking.</span></div>

      <header className="cinema-header">
        <div className="cinema-progress"><div ref={progressBarRef} /></div>
        <div className="cinema-header-inner">
          <button type="button" className="cinema-brand" onClick={() => jumpToProgress(0)} aria-label="E-Lunch Musk, back to the start">
            <span className="cinema-avatar"><img src="/icons/elunchmusk.jpeg" alt="" width="48" height="48" /></span>
            <span className="cinema-wordmark">e-lunch musk<span className="cinema-brand-dot">.</span><span className="cinema-tagline">Meal prep like a Millionaire</span></span>
          </button>
          <div className="cinema-header-actions">
          <nav className="cinema-beats" aria-label="Story scenes">
            {BEATS.map((beat, index) => (
              <button key={beat.id} type="button" ref={(el) => { beatRefs.current[index] = el; }} aria-label={`${beat.index} ${beat.label}`} aria-current={index === 0 ? "step" : "false"} onClick={() => jumpToProgress(beat.anchorProgress)}>
                <span className="cinema-beat-number">{beat.index}</span><span>{beat.label}</span><span className="cinema-beat-dot" />
              </button>
            ))}
          </nav>
          <button type="button" className="cinema-autoplay" onClick={() => setIsAutoplaying(value => !value)} aria-pressed={isAutoplaying} aria-label={isAutoplaying ? "Pause autoplay" : "Autoplay the lunch story"} title={isAutoplaying ? "Pause autoplay" : "Autoplay the lunch story"}>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{isAutoplaying ? <><path d="M8 5v14M16 5v14" /></> : <path d="m8 4 12 8-12 8V4Z" />}</svg>
            <span>{isAutoplaying ? "Pause" : "Autoplay"}</span>
          </button>
          <button type="button" className="cinema-theme-toggle" onClick={() => setTheme(theme === "light" ? "dark" : "light")} aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`} title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {theme === "light" ? <path d="M20.8 13.1A9 9 0 0 1 10.9 3.2 9 9 0 1 0 20.8 13.1Z" /> : <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>}
            </svg>
          </button>
          </div>
        </div>
      </header>

      <div className="cinema-hud">
        <div ref={introBlockRef} className="cinema-intro">
          <div className="cinema-eyebrow"><span className="cinema-live-dot" /> SINGAPORE GROCERY DEALS. REIMAGINED.</div>
          <h1>Deals in the bag.<br /><em>Lunch for<br className="cinema-title-break" /> the week.</em></h1>
          <p className="cinema-intro-description">The best of your grocery haul. The staples in your pantry. A little kitchen magic to bring it all together.</p>
          <div className="cinema-intro-actions"><Link to="/plan" className="cinema-primary">Plan my lunches <Arrow /></Link><button type="button" className="cinema-watch" onClick={() => jumpToProgress(0.17)}><span className="cinema-play" aria-hidden="true">▷</span> See it come together</button></div>
          <div className="cinema-intro-note"><span /> Less food waste. More lunch to look forward to.</div>
        </div>

        <button ref={scrollCueRef} type="button" className="cinema-scroll-cue" onClick={() => jumpToProgress(0.17)} aria-label="Scroll to the grocery scene"><span className="cinema-scroll-line" /><span>SCROLL TO COOK</span><Arrow down /></button>

        <div ref={dealCardDesktopRef} className="cinema-deal cinema-projected" style={{ opacity: 0 }}>
          <div className="cinema-card-top"><span className="cinema-eyebrow">FAIRPRICE FIND</span><span className="cinema-discount">−20%</span></div>
          <h2>Boneless chicken breast</h2>
          <div className="cinema-price"><strong>S$3.00</strong><del>S$3.75</del><span>/ 200g</span></div>
          <div className="cinema-card-foot"><span className="cinema-live-dot" /> A good deal. An even better lunch.</div>
        </div>
        <div ref={pantryCardDesktopRef} className="cinema-pantry cinema-projected" style={{ opacity: 0 }}><span className="cinema-pantry-check">✓</span><div><span className="cinema-eyebrow">ALREADY IN YOUR PANTRY</span><p>Jasmine rice <span>· S$0 extra</span></p></div></div>
        <div ref={broccoliCardDesktopRef} className="cinema-broccoli cinema-projected" style={{ opacity: 0 }}><span className="cinema-eyebrow"><span className="cinema-live-dot" /> FRESH IN THE BAG</span><h2>Broccoli</h2><p>A little green. A great lunch.</p><span className="cinema-broccoli-note">Ready for the one-pan treatment.</span></div>

        <div ref={mobileBeat1HudRef} className="cinema-mobile-deals" style={{ opacity: 0 }} inert>
          <div><span className="cinema-eyebrow">FAIRPRICE FIND · −20%</span><p>Chicken breast <strong>S$3.00</strong></p></div><div><span className="cinema-eyebrow">FRESH IN THE BAG</span><p>Broccoli · One-pan greens</p></div><div><span className="cinema-eyebrow">PANTRY ✓</span><p>Jasmine rice · S$0 extra</p></div>
        </div>

        <div ref={helixCaptionRef} className="cinema-caption cinema-caption-left" style={{ opacity: 0 }} inert><div className="cinema-eyebrow"><span className="cinema-caption-rule" /> 02 / A LITTLE KITCHEN ALCHEMY</div><h2>Fresh deals.<br /><em>Meet pantry staples.</em></h2><p>A perfect pairing, hiding in plain sight.</p></div>
        <div ref={searCaptionRef} className="cinema-caption cinema-caption-right" style={{ opacity: 0 }} inert><div className="cinema-eyebrow">TURN UP THE HEAT <span className="cinema-caption-rule" /></div><h2>One pan.<br /><em>Four great lunches.</em></h2><p>That golden moment when it all comes together.</p></div>
        <div ref={seasoningCaptionRef} className="cinema-caption cinema-caption-left cinema-seasoning-caption" style={{ opacity: 0 }} inert><div className="cinema-eyebrow"><span className="cinema-caption-rule" /> 03 / THE FINISHING TOUCH</div><h2>A little flair.<br /><em>A lot of flavour.</em></h2><p>One final flourish. Make it yours.</p></div>

        <div ref={revealHudRef} className="cinema-reveal" style={{ opacity: 0 }} inert>
          <div className="cinema-reveal-card">
            <div className="cinema-eyebrow"><span className="cinema-live-dot" /> YOUR LUNCH BREAK, UPGRADED.</div>
            <h2>Your week.<br />{" "}<em>Already handled.</em></h2>
            <p>Chicken, rice & broccoli. Four portions of sorted.</p>
            <div className="cinema-reveal-stats"><div><span>PREP TIME</span><strong>20 <small>min</small></strong></div><div><span>COST / SERVING</span><strong className="cinema-cost">S$2.45</strong></div></div>
            <Link to="/plan" className="cinema-primary">Plan my lunches <Arrow /></Link>
            <span className="cinema-example-note">An illustrative meal. Actual prices may vary.</span>
            <button type="button" className="cinema-loop-hint" onClick={loopToStart} aria-label="Replay the lunch story"><span>Keep scrolling for another round</span><span aria-hidden="true">↻</span></button>
          </div>
          <div className="cinema-signature"><span className="cinema-eyebrow">THE E-LUNCH PHILOSOPHY</span><p>“Cook once.<br /><em>Thank yourself all week.</em>”</p><button type="button" onClick={loopToStart}>Experience it again <span aria-hidden="true">↺</span></button></div>
        </div>
      </div>

      <div className="cinema-bottom-chrome" aria-hidden="true"><div><span className="cinema-bottom-dot" /> FROM GROCERY BAG TO LUNCHBOX</div><div className="cinema-chapter"><span ref={chapterNumberRef}>01</span><span className="cinema-chapter-divider" /><span ref={chapterTitleRef}>Start with the good stuff.</span><span className="cinema-chapter-total">/ 04</span></div></div>

      <div ref={mobileStickyCtaRef} className="cinema-mobile-cta"><Link to="/plan" className="cinema-primary">Plan my lunches <Arrow /></Link></div>
      <div className="cinema-loop-transition" data-phase={loopPhase} aria-hidden="true"><div className="cinema-loop-message"><span>↻</span><p>Back for seconds.</p><span>A FRESH START. SAME GOOD TASTE.</span></div></div>
      <div ref={scrollTrackRef} className="cinema-scroll-track" aria-hidden="true" />
    </main>
  );
}
