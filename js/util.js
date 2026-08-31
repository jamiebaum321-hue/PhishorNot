/* ============================================================
   PHISH OR LEGIT — tiny shared utilities
   ============================================================ */
(function () {
  "use strict";

  const esc = (s) => String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  const fmt = (secs) => Math.floor(secs / 60) + ":" + String(Math.floor(secs % 60)).padStart(2, "0");

  const initials = (a, b) => ((a || " ")[0] + (b || " ")[0]).replace(/\s/g, "").toUpperCase() || "?";

  const senderInitial = (name) => (name || "?").trim().replace(/^[^A-Za-z0-9]+/, "")[0]?.toUpperCase() || "?";

  const registrable = (host) => host.split(".").slice(-2).join(".");

  const shuffle = (a) => {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  const uuid = () =>
    (crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
    }));

  POL.util = { esc, fmt, initials, senderInitial, registrable, shuffle, uuid };
})();
