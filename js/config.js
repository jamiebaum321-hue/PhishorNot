/* ============================================================
   PHISH OR LEGIT — configuration
   ============================================================ */
window.POL = window.POL || {};

POL.CONFIG = {
  /* Supabase (public keys — safe to ship in the client).
     Writes are insert-only and reads are scores-only, enforced by
     row-level security on the server. Lead PII is never readable
     with these keys. */
  SUPABASE_URL: "https://dlxkrbieolmgxhbfttjm.supabase.co",
  SUPABASE_KEY: "sb_publishable_u6GDzWkr7WLxdxl4aBoO4Q_siotqpXO",
  T_PLAYERS: "phishorlegit_players",
  T_SCORES: "phishorlegit_scores",

  /* Game tuning */
  TOTAL_SECONDS: 300,          /* 5:00 on the clock */

  /* Branding */
  ORG: "The NetSys Group",
  ORG_SUB: "security awareness",
  ORG_ADDR: "1 Prospect Park SW, Suite 6E, Brooklyn, NY 11215",
};
