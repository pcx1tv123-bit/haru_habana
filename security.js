/* Figura Hub shared client-side abuse friction.
   Client-side checks are deterrents only; enforce limits and permissions on the server. */
(() => {
  "use strict";
  const KEY = "figuraHub.security.events.v1";
  const WINDOW_MS = 10_000;
  const MAX_ACTIONS = 18;
  const now = () => Date.now();
  function read() {
    try { const v = JSON.parse(sessionStorage.getItem(KEY) || "[]"); return Array.isArray(v) ? v : []; }
    catch (_) { return []; }
  }
  function record() {
    const t = now();
    const events = read().filter(x => t - x < WINDOW_MS);
    events.push(t);
    try { sessionStorage.setItem(KEY, JSON.stringify(events)); } catch (_) {}
    if (events.length > MAX_ACTIONS) {
      window.dispatchEvent(new CustomEvent("figurahub:rate-limit", {detail:{retryAfterMs:WINDOW_MS}}));
      return false;
    }
    return true;
  }
  // Apply a conservative friction check to repeated form submissions.
  document.addEventListener("submit", e => {
    if (!record()) { e.preventDefault(); e.stopImmediatePropagation(); alert("ดำเนินการเร็วเกินไป กรุณารอสักครู่แล้วลองใหม่"); }
  }, true);

  // Warn on common developer-tools shortcuts. Browsers do not expose a reliable,
  // cross-platform DevTools-open event, and this does not prevent inspection.
  document.addEventListener("keydown", e => {
    const k = String(e.key || "").toLowerCase();
    if (k === "f12" || (e.ctrlKey && e.shiftKey && ["i","j","c"].includes(k)) ||
        (e.metaKey && e.altKey && ["i","j","c"].includes(k))) {
      const t = now();
      if (!window.__fhDevtoolsWarnAt || t - window.__fhDevtoolsWarnAt > 5000) {
        window.__fhDevtoolsWarnAt = t;
        console.warn("[Figura Hub] Developer tools shortcut detected. Client-side code is public; never store secrets here.");
      }
    }
  }, true);
  window.addEventListener("error", e => console.error("[Figura Hub] Runtime error:", e.message));
})();
