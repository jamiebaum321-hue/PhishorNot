/* ============================================================
   PHISH OR LEGIT — game engine.
   Flow: landing → register → pick inbox → countdown → play →
   results (score auto-submitted to the live leaderboard).
   ============================================================ */
(function () {
  "use strict";
  const C = POL.CONFIG;
  const { esc, fmt, shuffle, uuid, registrable } = POL.util;
  const $ = (s) => document.querySelector(s);

  async function api(path, opts) {
    /* Same reason as the audit form: a dropped connection must fail
       loudly so the player can retry, not hang silently. */
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 15000);
    try {
      const r = await fetch(path, { headers: { "Content-Type": "application/json" }, signal: ctl.signal, ...opts });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error((j && j.error) || "HTTP " + r.status);
      return j;
    } catch (e) {
      throw new Error(e.name === "AbortError" ? "connection timed out" : (e.message || "network error"));
    } finally {
      clearTimeout(timer);
    }
  }

  const game = {
    state: null,
    skin: null,
    byId: (id) => POL.EMAILS.find((e) => e.id === id),
  };
  POL.game = game;

  /* ---------------- screens ---------------- */
  function show(id) {
    document.querySelectorAll(".screen").forEach((x) => x.classList.remove("on"));
    $(id).classList.add("on");
    $(id).scrollTop = 0;
  }

  /* ---------------- toast ---------------- */
  let toastTick = null;
  game.toast = (msg) => {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("on");
    clearTimeout(toastTick);
    toastTick = setTimeout(() => t.classList.remove("on"), 2400);
  };

  /* ---------------- modal ---------------- */
  function modal(html, cls) {
    $("#modalbox").className = "modal" + (cls ? " " + cls : "");
    $("#modalbox").innerHTML = html;
    $("#veil").classList.add("on");
  }
  function closeModal() { $("#veil").classList.remove("on"); }

  /* ---------------- registration ---------------- */
  const player = { id: null, first: "", last: "", email: "", phone: "", saved: false, saving: null };

  function validate() {
    let ok = true;
    const get = (id) => $("#" + id).value.trim();
    const mark = (id, bad) => { $("#" + id).closest(".field").classList.toggle("bad", bad); if (bad) ok = false; };
    mark("f-first", !get("f-first"));
    mark("f-last", !get("f-last"));
    mark("f-email", !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(get("f-email")));
    return ok;
  }

  async function savePlayer() {
    /* Lead capture. Insert-only key; if the network hiccups we retry
       again at score time so no lead is lost while the game still runs. */
    if (player.saved) return;
    try {
      await api("/api/player", {
        method: "POST",
        body: JSON.stringify({
          id: player.id,
          first_name: player.first.slice(0, 60),
          last_name: player.last.slice(0, 60),
          email: player.email.slice(0, 200),
          phone: player.phone ? player.phone.slice(0, 40) : null,
        }),
      });
      player.saved = true;
    } catch (e) {
      /* swallowed — retried before score submit */
    }
  }

  /* ---------------- game state ---------------- */
  function newGame(skinKey) {
    game.skin = POL.skins[skinKey];
    game.skinKey = skinKey;
    game.state = {
      player,
      order: shuffle(POL.EMAILS.map((e) => e.id)),
      verdicts: {},
      pwned: new Set(),
      opened: new Set(),
      current: null,
      over: false,
      startTs: 0,
      endMs: 0,
      tick: null,
      submitted: false,
    };
  }

  /* ---------------- countdown + start ---------------- */
  function startCountdown() {
    show("#s-count");
    const el = $("#countNum");
    const seq = ["3", "2", "1", "GO"];
    let i = 0;
    const step = () => {
      el.textContent = seq[i];
      el.classList.toggle("go", seq[i] === "GO");
      el.classList.remove("tick");
      void el.offsetWidth; /* restart animation */
      el.classList.add("tick");
      i++;
      if (i < seq.length) setTimeout(step, 780);
      else setTimeout(startPlay, 500);
    };
    /* Pre-mount the inbox behind the countdown so GO is instant. */
    game.skin.mount($("#stage"));
    updateHud();
    step();
  }

  function startPlay() {
    const S = game.state;
    show("#s-play");
    document.body.classList.add("locked");
    S.startTs = performance.now();
    $("#timer").textContent = fmt(C.TOTAL_SECONDS);
    $("#timer").classList.remove("warn");
    clearInterval(S.tick);
    S.tick = setInterval(() => {
      const left = C.TOTAL_SECONDS - (performance.now() - S.startTs) / 1000;
      $("#timer").textContent = fmt(Math.max(0, Math.ceil(left)));
      $("#timer").classList.toggle("warn", left <= 45);
      if (left <= 0) finish("timeout");
    }, 200);
    window.onbeforeunload = () => "Your round is still running.";
  }

  /* ---------------- HUD ---------------- */
  function updateHud() {
    const S = game.state;
    if (!S) return;
    const judged = Object.keys(S.verdicts).length;
    $("#hjudged").textContent = judged + "/" + POL.EMAILS.length;
    $("#pips").innerHTML = S.order.map((id) => {
      if (S.pwned.has(id)) return '<span class="pip pwned"></span>';
      if (S.verdicts[id] !== undefined) return '<span class="pip done"></span>';
      return '<span class="pip"></span>';
    }).join("");
  }

  /* ---------------- open / close / verdict ---------------- */
  game.open = (id) => {
    const S = game.state;
    if (!S || S.over) return;
    S.current = id;
    S.opened.add(id);
    game.skin.openEmail(id);
    game.setActive(id);
    updateHud();
  };

  game.setActive = (id) => {
    const S = game.state;
    if (S) S.current = id;
    const dock = $("#vdock");
    const es = $("#endsim");
    if (es) es.classList.toggle("dockon", id != null);
    if (id == null) { dock.classList.remove("on"); hideBar(); return; }
    const v = S.verdicts[id];
    $("#vq").textContent = v === undefined ? "Your call" : "Marked " + (v === "phish" ? "phishing" : "legit") + " — change it?";
    dock.classList.add("on");
  };

  game.closeEmail = () => {
    game.setActive(null);
    game.skin.closeEmail();
    updateHud();
  };

  function verdict(v) {
    const S = game.state;
    if (!S || S.over || S.current == null) return;
    if (S.pwned.has(S.current)) { game.closeEmail(); return; } /* locked by the bad click */
    S.verdicts[S.current] = v;
    game.toast(v === "phish" ? "Marked as phishing 🎣" : "Marked as legit ✓");
    game.closeEmail();
    if (Object.keys(S.verdicts).length === POL.EMAILS.length) finish(false);
  }

  document.querySelectorAll(".vbtn").forEach((b) => b.addEventListener("click", () => verdict(b.dataset.v)));
  document.addEventListener("keydown", (e) => {
    if ($("#s-play").classList.contains("on") && game.state && game.state.current != null && !$("#veil").classList.contains("on")) {
      if (e.key === "p" || e.key === "P") verdict("phish");
      if (e.key === "l" || e.key === "L") verdict("legit");
    }
    if (e.key === "Escape") {
      if ($("#veil").classList.contains("on")) return closeModal();
      if (game.state && game.state.current != null) return game.closeEmail();
    }
  });

  /* ---------------- links: hover + click ---------------- */
  const bar = () => $("#linkbar");
  function showBar(href) {
    try {
      const u = new URL(href);
      bar().innerHTML = `${esc(u.protocol)}//<b style="color:${u.protocol === "http:" ? "#FF8A6B" : "#6FD3C7"}">${esc(u.host)}</b>${esc(u.pathname + u.search)}`;
    } catch (err) { bar().textContent = href; }
    bar().classList.add("on");
  }
  function hideBar() { bar().classList.remove("on"); }

  document.addEventListener("mouseover", (ev) => {
    const t = ev.target.closest("[data-href]");
    if (t && game.state && game.state.current != null) showBar(t.dataset.href);
  });
  document.addEventListener("mouseout", (ev) => { if (ev.target.closest("[data-href]")) hideBar(); });
  document.addEventListener("click", (ev) => {
    const t = ev.target.closest("[data-href]");
    if (t && game.state && !game.state.over && game.state.current != null) {
      ev.preventDefault();
      confirmLink(t);
    }
  });

  function confirmLink(el) {
    const href = el.dataset.href, bad = el.dataset.bad === "1";
    let host = "", reg = "", proto = "https:";
    try { const u = new URL(href); host = u.host; reg = registrable(u.host); proto = u.protocol; } catch (e) {}
    modal(`
      <h3>Open this link?</h3>
      <p>This is what your browser would actually load:</p>
      <div class="urlbox">${esc(proto)}//<span class="${bad ? "host" : "goodhost"}">${esc(host)}</span>${esc(href.slice(href.indexOf(host) + host.length))}</div>
      <p style="font-size:13.5px">Real destination: <b class="mono" style="color:${bad ? "#FF8A6B" : "#6FD3C7"}">${esc(reg)}</b></p>
      <div class="mrow">
        <button class="mbtn go" id="m-go">Open the link</button>
        <button class="mbtn cancel" id="m-no">Never mind</button>
      </div>`);
    $("#m-no").onclick = closeModal;
    $("#m-go").onclick = () => { bad ? pwned(href) : safeClick(reg); };
  }

  function safeClick(reg) {
    modal(`
      <div class="pwnmark good">SAFE LINK</div>
      <h3 style="color:#6FD3C7">That one was fine</h3>
      <p>This link really does go to <b class="mono">${esc(reg)}</b>. Nothing bad happens, and it costs you nothing.</p>
      <p style="font-size:13.5px;color:#7B8496">You still have to judge the email itself &mdash; a real link doesn't guarantee a real email.</p>
      <div class="mrow"><button class="mbtn go" id="m-ok">Back to the email</button></div>`);
    $("#m-ok").onclick = closeModal;
  }

  function pwned(href) {
    const S = game.state;
    const id = S.current;
    S.pwned.add(id);
    S.verdicts[id] = "legit"; /* they trusted it — locked in as a miss */
    let reg = ""; try { reg = registrable(new URL(href).host); } catch (e) {}
    modal(`
      <div class="pwnmark">COMPROMISED</div>
      <h3>You've been phished</h3>
      <p>You just landed on <b class="mono" style="color:#FF8A6B">${esc(reg)}</b> &mdash; a page built to look like the real sign-in screen. Anything typed there goes straight to the attacker.</p>
      <p style="font-size:13.5px;color:#7B8496">In a real inbox this is the moment it's over. This email is locked in as a miss.</p>
      <div class="mrow"><button class="mbtn go" id="m-ok">Keep going</button></div>`, "bad");
    $("#m-ok").onclick = () => {
      closeModal();
      game.closeEmail();
      if (Object.keys(S.verdicts).length === POL.EMAILS.length) finish(false);
    };
    updateHud();
  }

  $("#veil").addEventListener("click", (e) => { if (e.target.id === "veil") closeModal(); });

  /* ---------------- scoring ---------------- */
  function tally() {
    const S = game.state;
    let correct = 0, caught = 0, cleared = 0, falseAlarms = 0, missed = 0, unopened = 0;
    const rows = POL.EMAILS.map((e) => {
      const v = S.verdicts[e.id];
      const clicked = S.pwned.has(e.id);
      const right = v !== undefined && ((v === "phish") === e.phish);
      if (right) { correct++; e.phish ? caught++ : cleared++; }
      else {
        if (v === undefined) unopened++;
        if (e.phish) missed++; else falseAlarms++;
      }
      return { e, v, clicked, right };
    });
    return { correct, caught, cleared, falseAlarms, missed, unopened, rows };
  }

  function grade(t) {
    const c = t.correct, p = game.state.pwned.size;
    if (c === 12 && p === 0) return { g: "HUMAN FIREWALL", col: "#6FD3C7" };
    if (c >= 10 && p === 0) return { g: "SHARP EYE", col: "#6FD3C7" };
    if (c >= 10) return { g: "GOOD EYE, FAST FINGER", col: "#E8C15E" };
    if (c >= 8) return { g: "ABOUT AVERAGE", col: "#E8C15E" };
    if (c >= 6) return { g: "SHAKY", col: "#FF9E85" };
    return { g: "CLICK HAPPY", col: "#FF6B52" };
  }

  /* ---------------- submit + rank ---------------- */
  async function submitScore(t) {
    const S = game.state;
    if (S.submitted) return { ok: true, already: true };
    try {
      if (!player.saved) await savePlayer();
      const j = await api("/api/score", {
        method: "POST",
        body: JSON.stringify({
          player_id: player.saved ? player.id : null,
          display_name: (player.first + " " + player.last).trim().slice(0, 80),
          score: t.correct,
          total: POL.EMAILS.length,
          time_ms: S.endMs,
          compromised: S.pwned.size,
          client: game.skinKey,
        }),
      });
      S.submitted = true;
      S.scoreId = j.id;
      return { ok: true, rank: j.rank, of: j.of };
    } catch (e) {
      return { ok: false, err: e && e.message };
    }
  }

  /* ---------------- finish + results ---------------- */
  function finish(reason) {
    const S = game.state;
    if (!S || S.over) return;
    S.over = true;
    clearInterval(S.tick);
    window.onbeforeunload = null;
    S.endMs = Math.min(Math.round(performance.now() - S.startTs), C.TOTAL_SECONDS * 1000);
    closeModal();
    game.setActive(null);
    document.body.classList.remove("locked");

    const t = tally(), g = grade(t);
    const phishTotal = POL.EMAILS.filter((e) => e.phish).length;
    const safeTotal = POL.EMAILS.length - phishTotal;
    const secs = S.endMs / 1000;

    let line = `You caught <b>${t.caught} of ${phishTotal}</b> phishing emails and correctly cleared <b>${t.cleared} of ${safeTotal}</b> real ones.`;
    if (S.pwned.size > 0) line += ` <span class="hitline">You also clicked ${S.pwned.size} phishing link${S.pwned.size > 1 ? "s" : ""} &mdash; in a real inbox, one is all it takes.</span>`;
    if (reason === "timeout" && t.unopened > 0) line += ` <span style="color:#E8C15E">The clock ran out with ${t.unopened} email${t.unopened > 1 ? "s" : ""} unjudged &mdash; those count as misses, the same way ignoring them would in real life.</span>`;
    if (reason === "early" && t.unopened > 0) line += ` <span style="color:#E8C15E">You ended the simulation with ${t.unopened} email${t.unopened > 1 ? "s" : ""} unjudged &mdash; those count as misses.</span>`;

    const breakdown = S.order.map((id) => {
      const r = t.rows.find((x) => x.e.id === id);
      const e = r.e;
      const label = e.phish ? "PHISHING" : "LEGITIMATE";
      let what;
      if (r.clicked) what = "you clicked the link";
      else if (r.v === undefined) what = "no verdict";
      else what = "you said " + (r.v === "phish" ? "phishing" : "legit");
      return `<div class="br ${r.right ? "ok" : "no"}">
        <div class="mark">${r.right ? "&#10003;" : "&#10007;"}</div>
        <div>
          <div class="br-s">${esc(e.subject)}<span class="br-tag">${label} &middot; ${what}</span></div>
          <div class="br-t">${e.tell}</div>
        </div></div>`;
    }).join("");

    const circ = 2 * Math.PI * 62;
    $("#donepad").innerHTML = `
      <p class="brandline"><span class="dot"></span> ${esc(C.ORG)} &middot; result</p>
      <div class="score-hero">
        <div class="ring">
          <svg width="148" height="148" viewBox="0 0 148 148">
            <circle class="track" cx="74" cy="74" r="62" fill="none" stroke-width="10"/>
            <circle class="arc" id="scoreArc" cx="74" cy="74" r="62" fill="none" stroke-width="10"
              stroke-dasharray="${circ}" stroke-dashoffset="${circ}"/>
          </svg>
          <div class="rnum"><b>${t.correct}<span style="font-size:22px;color:#5E6878">/12</span></b><span>${fmt(secs)} used</span></div>
        </div>
        <div class="scoremeta">
          <div class="grade" style="color:${g.col}">${g.g}</div>
          <div class="rankline" id="rankline">Sending your score to the board&hellip;</div>
          <div class="statrow">
            <div class="stat"><b>${t.caught}/${phishTotal}</b>phish caught</div>
            <div class="stat"><b>${t.cleared}/${safeTotal}</b>legit cleared</div>
            <div class="stat ${S.pwned.size ? "bad" : ""}"><b>${S.pwned.size}</b>links clicked</div>
            <div class="stat"><b>${fmt(secs)}</b>time used</div>
          </div>
        </div>
      </div>
      <p class="verdictline">${line}</p>
      <div class="btnrow">
        <a class="primary" id="btn-board" href="board.html">See the live leaderboard</a>
        <a class="ghost xlink" href="/seo"><svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg>Go to SEO audit<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/></svg></a>
        <button class="ghost" id="btn-again">Play again</button>
        <button class="ghost" id="btn-new">New player</button>
      </div>
      <p class="boardnote" id="boardnote"></p>
      <h2 class="subhead">Every email, and what gave it away</h2>
      <div class="breakdown">${breakdown}</div>
      <div class="btnrow"><button class="ghost" id="btn-top">Back to top</button></div>`;

    $("#btn-again").onclick = () => { show("#s-pick"); };
    $("#btn-new").onclick = () => { resetForNewPlayer(); };
    $("#btn-top").onclick = () => { $("#s-done").scrollTop = 0; };
    show("#s-done");
    requestAnimationFrame(() => requestAnimationFrame(() => {
      $("#scoreArc").style.strokeDashoffset = String(circ * (1 - t.correct / 12));
    }));
    if (t.correct >= 9) confetti();

    submitScore(t).then((r) => {
      const rl = $("#rankline"), bn = $("#boardnote");
      if (r.ok && r.rank) {
        rl.innerHTML = `You're <b>#${r.rank}</b> of ${r.of} player${r.of === 1 ? "" : "s"} in the last 24 hours.`;
        bn.textContent = "On the board ✓ — every leaderboard just updated live.";
        $("#btn-board").href = "board.html" + (S.scoreId ? "?hl=" + S.scoreId : "");
      } else if (r.ok) {
        rl.textContent = "Score recorded.";
      } else {
        rl.textContent = "Scored " + t.correct + "/12 in " + fmt(secs) + ".";
        bn.innerHTML = `Couldn't reach the leaderboard (${esc(r.err || "network")}). <a href="#" id="btn-retry">Retry</a>`;
        bn.classList.add("err");
        $("#btn-retry").onclick = (e) => {
          e.preventDefault();
          bn.classList.remove("err");
          bn.textContent = "Retrying…";
          submitScore(t).then((r2) => {
            if (r2.ok) { bn.textContent = "On the board ✓"; if (r2.rank) $("#rankline").innerHTML = `You're <b>#${r2.rank}</b> of ${r2.of} in the last 24 hours.`; }
            else { bn.textContent = "Still no luck — the score is safe on this screen."; bn.classList.add("err"); }
          });
        };
      }
    });
  }

  /* ---------------- confetti ---------------- */
  function confetti() {
    const cv = $("#confetti");
    const ctx = cv.getContext("2d");
    cv.width = innerWidth; cv.height = innerHeight;
    const cols = ["#6FD3C7", "#E8C15E", "#FF6B52", "#8AB4F8", "#fff"];
    const ps = Array.from({ length: 140 }, () => ({
      x: Math.random() * cv.width, y: -20 - Math.random() * cv.height * 0.5,
      w: 6 + Math.random() * 6, h: 8 + Math.random() * 8,
      vy: 2 + Math.random() * 3.2, vx: -1 + Math.random() * 2,
      rot: Math.random() * Math.PI, vr: -0.1 + Math.random() * 0.2,
      c: cols[(Math.random() * cols.length) | 0],
    }));
    let frames = 0;
    (function loop() {
      ctx.clearRect(0, 0, cv.width, cv.height);
      ps.forEach((p) => {
        p.x += p.vx; p.y += p.vy; p.rot += p.vr;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore();
      });
      if (++frames < 260) requestAnimationFrame(loop);
      else ctx.clearRect(0, 0, cv.width, cv.height);
    })();
  }

  /* ---------------- flow wiring ---------------- */
  function resetForNewPlayer() {
    player.id = null; player.first = player.last = player.email = player.phone = ""; player.saved = false;
    ["f-first", "f-last", "f-email", "f-phone"].forEach((id) => { $("#" + id).value = ""; });
    game.state = null;
    $("#stage").innerHTML = "";
    show("#s-landing");
  }

  $("#endsim").addEventListener("click", () => {
    const S = game.state;
    if (!S || S.over) return;
    const left = POL.EMAILS.length - Object.keys(S.verdicts).length;
    modal(`
      <h3>End the simulation?</h3>
      <p>${left > 0
        ? `<b style="color:#E8C15E">${left}</b> email${left > 1 ? "s are" : " is"} still unjudged &mdash; ${left > 1 ? "they" : "it"} will count as ${left > 1 ? "misses" : "a miss"}.`
        : "You've judged everything."} Your score posts to the leaderboard as-is.</p>
      <div class="mrow">
        <button class="mbtn go" id="m-end">End now</button>
        <button class="mbtn cancel" id="m-keep">Keep playing</button>
      </div>`);
    $("#m-keep").onclick = closeModal;
    $("#m-end").onclick = () => { closeModal(); finish("early"); };
  });

  $("#btn-play").addEventListener("click", () => show("#s-register"));
  $("#btn-continue").addEventListener("click", () => {
    if (!validate()) return;
    player.first = $("#f-first").value.trim();
    player.last = $("#f-last").value.trim();
    player.email = $("#f-email").value.trim();
    player.phone = $("#f-phone").value.trim();
    if (!player.id) player.id = uuid();
    player.saved = false;
    savePlayer(); /* fire and forget; retried at submit if needed */
    show("#s-pick");
  });
  ["f-first", "f-last", "f-email", "f-phone"].forEach((id) => {
    $("#" + id).addEventListener("keydown", (e) => { if (e.key === "Enter") $("#btn-continue").click(); });
    $("#" + id).addEventListener("input", () => $("#" + id).closest(".field").classList.remove("bad"));
  });
  $("#btn-regback").addEventListener("click", () => show("#s-landing"));
  $("#btn-pickback").addEventListener("click", () => show("#s-register"));

  document.querySelectorAll(".pickbtn").forEach((b) => {
    b.addEventListener("click", () => { newGame(b.dataset.skin); startCountdown(); });
  });

  /* ---------------- landing QR ---------------- */
  try {
    const gameUrl = location.origin + location.pathname.replace(/board(\.html)?$/, "").replace(/index\.html$/, "");
    const qrEl = document.getElementById("qrLanding");
    if (qrEl && window.QRCode) {
      new QRCode(qrEl, { text: gameUrl, width: 116, height: 116, colorDark: "#0B0E15", colorLight: "#ffffff", correctLevel: QRCode.CorrectLevel.M });
    }
  } catch (e) { /* decorative */ }
})();
