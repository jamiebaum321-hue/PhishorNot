/* ============================================================
   PHISH OR LEGIT — live leaderboard.
   Immutable scores from the /api/board endpoint (Neon Postgres).
   Re-pulls every few seconds; brand-new rows flash in and run
   the ticker, so it reads as live. Add ?tv=1 for the booth TV.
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

  const LABELS = { "24h": "players in 24 hours", "72h": "players in 3 days", "7d": "players in 7 days", all: "players all-time" };
  let win = params.get("window") || "24h";
  if (!LABELS.hasOwnProperty(win)) win = "24h";

  let rows = [];
  let known = new Set();      /* ids we've already shown — new ones flash */
  let flashIds = new Set();

  /* ---------- data ---------- */
  async function fetchBoard() {
    const r = await fetch("/api/board?window=" + encodeURIComponent(win), { cache: "no-store" });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.ok) throw new Error((j && j.error) || "HTTP " + r.status);
    rows = j.rows || [];
    /* rows that are both unseen and genuinely recent get the fanfare */
    const fresh = rows.filter((x) => !known.has(x.id) && Date.now() - new Date(x.created_at).getTime() < 120000);
    if (known.size > 0 && fresh.length) {
      fresh.forEach((x) => flashIds.add(x.id));
      const f = fresh[0];
      ticker(`<b>${esc(f.display_name)}</b> just scored ${f.score}/${f.total || 12} in ${fmt(f.time_ms)} ${f.score >= 10 ? "🔥" : f.score >= 7 ? "👏" : "🎣"}`);
    }
    rows.forEach((x) => known.add(x.id));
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

  /* ---------- ticker + status ---------- */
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

  /* ---------- refresh loop ---------- */
  function tick() {
    fetchBoard()
      .then(() => setLive(true, "LIVE"))
      .catch((e) => {
        console.warn("[board] fetch failed:", e && e.message);
        setLive(false, "RECONNECTING");
        if (!rows.length) $("#rows").innerHTML = `<div class="bd-empty">Couldn't reach the leaderboard.<br>Check the connection &mdash; retrying automatically.</div>`;
      });
  }

  /* ---------- filters ---------- */
  document.querySelectorAll(".fbtn").forEach((b) => {
    b.addEventListener("click", () => {
      win = b.dataset.win;
      const p = new URLSearchParams(location.search);
      p.set("window", win);
      if (TV) p.set("tv", "1");
      history.replaceState(null, "", "board.html?" + p.toString());
      tick();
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
  tick();
  setInterval(tick, C.BOARD_POLL_MS || 5000);
})();
