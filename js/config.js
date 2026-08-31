/* ============================================================
   PHISH OR LEGIT — configuration
   Backend: the /api/* serverless functions in this project,
   backed by the "Phishorlegit" Neon Postgres database. The
   browser never holds a database credential.
   ============================================================ */
window.POL = window.POL || {};

POL.CONFIG = {
  /* Game tuning */
  TOTAL_SECONDS: 300,          /* 5:00 on the clock */

  /* Leaderboard refresh cadence (ms) — the board re-pulls this often */
  BOARD_POLL_MS: 5000,

  /* Branding */
  ORG: "The NetSys Group",
  ORG_SUB: "security awareness",
  ORG_ADDR: "1 Prospect Park SW, Suite 6E, Brooklyn, NY 11215",
};
