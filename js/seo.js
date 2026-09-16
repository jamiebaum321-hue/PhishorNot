/* ============================================================
   SEO / GEO / AEO AUDIT — lead-capture quiz.

   Flow: contact details → company size → (6+ employees only)
   priorities → last optimized → submit. Teams of 5 or fewer
   submit straight from the size step.

   The option labels below must stay byte-identical to the lists
   in api/seo-lead.js — the server drops anything it can't match.
   ============================================================ */
(function () {
  "use strict";
  const $ = (s) => document.querySelector(s);

  const SIZES = [
    { v: "1",     b: "Just me",  s: "solo" },
    { v: "2-5",   b: "2 – 5",    s: "employees" },
    { v: "6-15",  b: "6 – 15",   s: "employees" },
    { v: "16-25", b: "16 – 25",  s: "employees" },
    { v: "26-50", b: "26 – 50",  s: "employees" },
    { v: "51+",   b: "51+",      s: "employees" },
  ];
  /* 6+ employees unlocks the two qualifying questions */
  const BIG = new Set(["6-15", "16-25", "26-50", "51+"]);

  const PRIORITIES = [
    { l: "Ranking higher on Google", h: "Outranking whoever is above you today" },
    { l: "More traffic to the site", h: "More of the right people landing on your pages" },
    { l: "More leads and phone calls", h: "Traffic that actually turns into business" },
    { l: "Showing up in AI answers (ChatGPT, Gemini, Perplexity)", h: "Where a growing share of buyers now start" },
    { l: "Beating a specific competitor", h: "Tell us who on the call" },
    { l: "Not sure yet — show me what's broken", h: "We'll prioritise it for you" },
  ];

  const OPTIMIZED = [
    "Within the last 6 months",
    "Over a year ago",
    "Someone built it and nobody has touched it since",
    "We have someone in-house on it",
    "An agency handles it",
    "Honestly, no idea",
  ];

  const TICK = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#07110F" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg>';

  const S = { size: null, prios: new Set(), lastOpt: null, step: 1, sending: false, done: false };

  /* ---------- steps ---------- */
  const total = () => (S.size && BIG.has(S.size) ? 4 : 2);

  function labels() {
    const t = total();
    for (let i = 1; i <= 4; i++) {
      const el = $("#lab" + i);
      if (el) el.textContent = "Step " + i + " of " + t;
    }
  }

  function go(n) {
    S.step = n;
    document.querySelectorAll(".step").forEach((x) => x.classList.remove("on"));
    $(n === "done" ? "#step-done" : "#step-" + n).classList.add("on");
    labels();
    $("#bar").style.width = n === "done" ? "100%" : ((n - 1) / total()) * 100 + "%";
    /* keep the card in view when steps change height on mobile */
    if (window.innerWidth <= 1000) window.scrollTo({ top: 0, behavior: "smooth" });
  }

  document.querySelectorAll("[data-back]").forEach((b) => {
    b.addEventListener("click", () => go(+b.dataset.back));
  });

  /* ---------- step 1: contact ---------- */
  const bad = (id, isBad) => $("#" + id).closest(".field").classList.toggle("bad", isBad);
  const val = (id) => $("#" + id).value.trim();
  const digits = (s) => (s.match(/\d/g) || []).length;

  ["f-name", "f-email", "f-phone", "f-company"].forEach((id) => {
    const el = $("#" + id);
    el.addEventListener("input", () => bad(id, false));
    el.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); $("#btn-1").click(); } });
  });
  $("#f-consent").addEventListener("change", () => {
    $("#consentBox").classList.remove("bad");
    $("#consentErr").style.display = "none";
  });

  $("#btn-1").addEventListener("click", () => {
    let ok = true, first = null;
    const check = (id, good) => { bad(id, !good); if (!good) { ok = false; first = first || id; } };
    check("f-name", !!val("f-name"));
    check("f-email", /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val("f-email")));
    check("f-phone", digits(val("f-phone")) >= 7);
    check("f-company", !!val("f-company"));
    if (!$("#f-consent").checked) {
      ok = false;
      $("#consentBox").classList.add("bad");
      $("#consentErr").style.display = "block";
      if (!first) $("#consentBox").scrollIntoView({ block: "center", behavior: "smooth" });
    }
    if (first) $("#" + first).focus();
    if (ok) go(2);
  });

  /* ---------- step 2: company size ---------- */
  $("#sizes").innerHTML = SIZES.map((x) =>
    `<button class="size" data-size="${x.v}"><b>${x.b}</b><span>${x.s}</span></button>`).join("");

  $("#sizes").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-size]");
    if (!btn) return;
    S.size = btn.dataset.size;
    document.querySelectorAll("#sizes .size").forEach((x) => x.classList.toggle("sel", x === btn));
    hideErr();
    labels();
    if (BIG.has(S.size)) {
      /* bigger team → ask the two qualifying questions */
      $("#row2").style.display = "none";
      setTimeout(() => go(3), 220);
    } else {
      /* 5 or fewer → straight to submit */
      $("#row2").style.display = "flex";
      $("#bar").style.width = "50%";
    }
  });

  $("#btn-2").addEventListener("click", () => submit($("#btn-2"), $("#formerr2")));

  /* ---------- step 3: priorities (multi-select) ---------- */
  $("#prios").innerHTML = PRIORITIES.map((p, i) =>
    `<button class="opt multi" data-prio="${i}">
       <span class="tick">${TICK}</span>
       <span class="lbl">${p.l}<span class="hint">${p.h}</span></span>
     </button>`).join("");

  $("#prios").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-prio]");
    if (!btn) return;
    const label = PRIORITIES[+btn.dataset.prio].l;
    S.prios.has(label) ? S.prios.delete(label) : S.prios.add(label);
    btn.classList.toggle("sel", S.prios.has(label));
  });

  $("#btn-3").addEventListener("click", () => go(4));

  /* ---------- step 4: last optimized (single select) ---------- */
  $("#opti").innerHTML = OPTIMIZED.map((o, i) =>
    `<button class="opt" data-opt="${i}"><span class="tick">${TICK}</span><span class="lbl">${o}</span></button>`).join("");

  $("#opti").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-opt]");
    if (!btn) return;
    S.lastOpt = OPTIMIZED[+btn.dataset.opt];
    document.querySelectorAll("#opti .opt").forEach((x) => x.classList.toggle("sel", x === btn));
    hideErr();
  });

  $("#btn-4").addEventListener("click", () => submit($("#btn-4"), $("#formerr")));

  /* ---------- submit ---------- */
  function hideErr() {
    $("#formerr").classList.remove("on");
    $("#formerr2").classList.remove("on");
  }

  async function submit(btn, errBox) {
    if (S.sending || S.done) return;
    S.sending = true;
    const label = btn.textContent;
    btn.disabled = true;
    btn.textContent = "Sending…";
    errBox.classList.remove("on");
    /* Expo wi-fi drops connections; without this the button hangs on
       "Sending…" forever with no way back. */
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 15000);
    try {
      const r = await fetch("/api/seo-lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: ctl.signal,
        body: JSON.stringify({
          full_name: val("f-name"),
          work_email: val("f-email"),
          phone: val("f-phone"),
          company_name: val("f-company"),
          sms_consent: $("#f-consent").checked,
          company_size: S.size,
          priorities: [...S.prios],
          last_optimized: S.lastOpt,
        }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.ok) throw new Error(j.error || "HTTP " + r.status);
      S.done = true;
      $("#doneCompany").textContent = val("f-company");
      $("#doneEmail").textContent = val("f-email");
      go("done");
    } catch (e) {
      const why = e.name === "AbortError"
        ? "the connection timed out"
        : (e.message || "network error");
      errBox.textContent = "We couldn't send that — " + why + ". Tap the button to try again.";
      errBox.classList.add("on");
      btn.disabled = false;
      btn.textContent = label;
    } finally {
      clearTimeout(timer);
      S.sending = false;
    }
  }

  /* ---------- reset for the next person at the booth ---------- */
  const SEND_LABEL = "Send my audit request";

  $("#btn-reset").addEventListener("click", () => {
    ["f-name", "f-email", "f-phone", "f-company"].forEach((id) => { $("#" + id).value = ""; bad(id, false); });
    $("#f-consent").checked = false;
    $("#consentBox").classList.remove("bad");
    $("#consentErr").style.display = "none";

    S.size = null; S.prios.clear(); S.lastOpt = null; S.done = false; S.sending = false;
    document.querySelectorAll("#sizes .size, #prios .opt, #opti .opt").forEach((x) => x.classList.remove("sel"));
    $("#row2").style.display = "none";
    hideErr();

    /* a finished submit leaves both send buttons disabled and mid-flight */
    [["#btn-2", SEND_LABEL], ["#btn-4", SEND_LABEL]].forEach(([sel, label]) => {
      $(sel).disabled = false;
      $(sel).textContent = label;
    });

    go(1);
    window.scrollTo({ top: 0, behavior: "smooth" });
    $("#f-name").focus();
  });

  labels();
  $("#bar").style.width = "0%";
})();
