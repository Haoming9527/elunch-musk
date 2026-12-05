export function keepScreenAwake() {
  let released = false;
  let lock: WakeLockSentinel | undefined;
  async function acquire() {
    if (document.visibilityState !== "visible" || !navigator.wakeLock) return;
    try {
      const next = await navigator.wakeLock.request("screen");
      if (released) await next.release(); else lock = next;
    } catch { /* Unavailable in power saving mode. Cooking can continue. */ }
  }
  document.addEventListener("visibilitychange",acquire);
  void acquire();
  return () => {released = true; document.removeEventListener("visibilitychange",acquire); void lock?.release();};
}
