/* ============================================================
   PHISH OR LEGIT — live leaderboard.
   Immutable scores, four time windows, realtime updates with a
   polling safety net. Add ?tv=1 for the booth TV display.
   ============================================================ */
(function () {
  "use strict";
  const C = POL.CONFIG;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const fmt = (ms) => { const t = Math.round(ms / 1000); return Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0"); };

  const params = new URLSearchParams(location.search);
  const TV = params.get("tv") === "1";
  const HL = params.get("hl");
  if (TV) document.body.classList.add("tv");

  const WINDOWS = { "24h": 24 * 3600e3, "72h": 72 * 3600e3, "7d": 7 * 24 * 3600e3, all: 0 };
  const LABELS = { "24h": "players in 24 hours", "72h": "players in 3 days", "7d": "players in 7 days", all: "players all-time" };
  let win = params.get("window") || "24h";
  if (!WINDOWS.hasOwnProperty(win)) win = "24h";

  const sb = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_KEY);
  let rows = [];
  let flashIds = new Set();

  /* ---------- data ---------- */
  function cutoffIso() {
    return WINDOWS[win] ? new Date(Date.now() - WINDOWS[win]).toISOString() : null;
  }

  async function fetchBoard() {
    let q = sb.from(C.T_SCORES)
      .select("id,display_name,score,total,time_ms,compromised,client,created_at")
      .order("score", { ascending: false })
      .order("time_ms", { ascending: true })
      .order("created_at", { ascending: true })
      .limit(200);
    const cut = cutoffIso();
    if (cut) q = q.gte("created_at", cut);
    const { data, error } = await q;
    if (error) throw error;
    rows = data || [];
    render();
  }

  function resort() {
    rows.sort((a, b) => b.score - a.score || a.time_ms - b.time_ms || (a.created_at < b.created_at ? -1 : 1));
  }

  /* ---------- render ---------- */
  function rel(iso) {
    const s = (Date.now() - new Date(iso).getTime()) / 1000;
    if (s < 60) return "just now";
    if (s < 3600) return Math.floor(s / 60) + "m ago";
    if (s < 86400) return Math.floor(s / 3600) + "h ago";
    return Math.floor(s / 86400) + "d ago";
  }

  function render() {
    resort();
    const shown = rows.slice(0, TV ? 10 : 50);
    const medals = ["🥇", "🥈", "🥉"];
    $("#rows").innerHTML = shown.length ? shown.map((r, i) => `
      <div class="bd-row ${i < 3 ? "top" + (i + 1) : ""} ${HL && r.id === HL ? "me" : ""} ${flashIds.has(r.id) ? "flash" : ""}" data-id="${r.id}">
        <span class="rk">${i < 3 ? `<span class="medal">${medals[i]}</span>` : String(i + 1).padStart(2, "0")}</span>
        <span class="nm">${esc(r.display_name)}${r.compromised > 0 ? `<span class="pw" title="clicked a phishing link">●${r.compromised}</span>` : ""}</span>
        <span class="sc">${r.score}<span>/${r.total || 12}</span></span>
        <span class="tm">${fmt(r.time_ms)}</span>
        <span class="wh">${rel(r.created_at)}</span>
      </div>`).join("")
      : `<div class="bd-empty">Nobody on the board ${win === "all" ? "yet" : "in this window"}.<br><b>Scan the code and be first.</b></div>`;
    if (!TV && rows.length > shown.length) {
      $("#rows").insertAdjacentHTML("beforeend", `<div class="bd-more">+ ${rows.length - shown.length} more player${rows.length - shown.length === 1 ? "" : "s"} below the fold</div>`);
    }
    flashIds = new Set();
    $("#fcount").textContent = rows.length ? rows.length + " player" + (rows.length === 1 ? "" : "s") : "";
    $("#statPlayers").textContent = rows.length;
    $("#statLabel").textContent = LABELS[win];
    document.querySelectorAll(".fbtn").forEach((b) => b.classList.toggle("act", b.dataset.win === win));
    if (HL) {
      const mine = $(".bd-row.me");
      if (mine) mine.scrollIntoView({ block: "center", behavior: "smooth" });
    }
  }

  /* ---------- realtime + polling ---------- */
  let tickerTick = null;
  function ticker(msg) {
    const t = $("#ticker");
    t.innerHTML = msg;
    t.classList.add("on");
    clearTimeout(tickerTick);
    tickerTick = setTimeout(() => t.classList.remove("on"), 5200);
  }

  function setLive(on, label) {
    $("#liveBadge").classList.toggle("live", on);
    $("#liveText").textContent = label;
  }

  function subscribe() {
    sb.channel("pol-scores")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: C.T_SCORES }, (payload) => {
        const r = payload.new;
        const cut = cutoffIso();
        if (cut && r.created_at < cut) return;
        if (!rows.some((x) => x.id === r.id)) {
          rows.push(r);
          flashIds.add(r.id);
          render();
          ticker(`<b>${esc(r.display_name)}</b> just scored ${r.score}/${r.total || 12} in ${fmt(r.time_ms)} ${r.score >= 10 ? "🔥" : r.score >= 7 ? "👏" : "🎣"}`);
        }
      })
      .subscribe((status) => {
        if (status === "SUBSCRIBED") setLive(true, "LIVE");
        else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT" || status === "CLOSED") setLive(false, "POLLING");
      });
  }

  /* Poll as a safety net (and to age entries out of the window). */
  setInterval(() => { fetchBoard().catch(() => {}); }, 30000);
  /* Keep "when" labels fresh */
  setInterval(() => { if (rows.length) render(); }, 60000);

  /* ---------- filters ---------- */
  document.querySelectorAll(".fbtn").forEach((b) => {
    b.addEventListener("click", () => {
      win = b.dataset.win;
      const p = new URLSearchParams(location.search);
      p.set("window", win);
      if (TV) p.set("tv", "1");
      history.replaceState(null, "", "board.html?" + p.toString());
      fetchBoard().catch(() => {});
    });
  });

  /* ---------- QR codes ---------- */
  const gameUrl = location.origin + location.pathname.replace(/board(\.html)?$/, "").replace(/index\.html$/, "");
  try {
    if (window.QRCode) {
      if ($("#qrBoard")) new QRCode($("#qrBoard"), { text: gameUrl, width: 108, height: 108, colorDark: "#0B0E15", colorLight: "#ffffff", correctLevel: QRCode.CorrectLevel.M });
      if (TV && $("#qrTv")) new QRCode($("#qrTv"), { text: gameUrl, width: 210, height: 210, colorDark: "#0B0E15", colorLight: "#ffffff", correctLevel: QRCode.CorrectLevel.M });
    }
  } catch (e) {}
  $("#urlText").textContent = gameUrl.replace(/^https?:\/\//, "");

  /* ---------- boot ---------- */
  $("#rows").innerHTML = `<div class="bd-empty">Loading the board&hellip;</div>`;
  fetchBoard().catch((e) => {
    console.warn("[board] initial fetch failed:", e && e.message);
    $("#rows").innerHTML = `<div class="bd-empty">Couldn't reach the leaderboard.<br>Check the connection &mdash; retrying automatically.</div>`;
  }).finally(() => { setLive(false, "POLLING"); subscribe(); });
})();
