/* YSchool sync — shared by every subject app.
   Sends a short summary of each finished game to the family log (Google Sheet via Apps Script).
   Works offline: events wait in localStorage and are sent when the phone is back online.
   Usage in a subject app:
     <script src="../ys-sync.js"></script>
     YSync.app = {app:"element-quest", subject:"Periodic Table"};
     YSync.log("game", {mode:"quiz", stage:1, title:"...", score:8, total:10, secs:95, xp:120, done:true, extra:{...}});
*/
(function () {
  // Apps Script web app URL (the /exec link). Empty = keep events queued until it is set.
  const ENDPOINT = "https://script.google.com/macros/s/AKfycbwvMwh0k9FUjVqZOpxyPrOmHKUm0FiK7I16ZhTxq_6xwJUY9KryamdlhCXiKqHkglvU/exec";

  const QK = "ys-sync-q", DK = "ys-device", OK = "ys-sync-open";
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  function device() {
    let d = ls.get(DK, null);
    if (!d) { d = Math.random().toString(36).slice(2, 10); ls.set(DK, d); }
    return d;
  }
  const pad = n => String(n).padStart(2, "0");
  function localStamp(t) {
    return `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())} ${pad(t.getHours())}:${pad(t.getMinutes())}`;
  }

  let busy = false;
  async function flush() {
    if (!ENDPOINT || busy || navigator.onLine === false) return;
    const q = ls.get(QK, []);
    if (!q.length) return;
    busy = true;
    const batch = q.slice(0, 50);
    try {
      await fetch(ENDPOINT, {
        method: "POST", mode: "no-cors", keepalive: true,
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ events: batch })
      });
      // The server ignores ids it already has, so a resend is harmless.
      const sent = new Set(batch.map(e => e.id));
      ls.set(QK, ls.get(QK, []).filter(e => !sent.has(e.id)));
    } catch (e) { busy = false; return; }
    busy = false;
    if (ls.get(QK, []).length) flush();
  }

  function log(type, data) {
    const t = new Date();
    const ev = Object.assign({
      id: t.getTime().toString(36) + Math.random().toString(36).slice(2, 7),
      ts: t.toISOString(), local: localStamp(t), tz: -t.getTimezoneOffset(),
      device: device(), type
    }, YSync.app, data || {});
    const q = ls.get(QK, []);
    q.push(ev);
    ls.set(QK, q.slice(-500));
    flush();
  }

  // "Opened the app" marker, at most once every 20 minutes.
  function opened() {
    const last = ls.get(OK, 0);
    if (Date.now() - last < 20 * 60e3) return;
    ls.set(OK, Date.now());
    log("open", {});
  }

  window.YSync = { app: {}, log, flush, opened };
  addEventListener("online", flush);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") flush(); });
  setTimeout(flush, 1500);
})();
