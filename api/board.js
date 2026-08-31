/* Public leaderboard rows for a time window. Read-only. */
import { sql, hasDb, ensureSchema } from "./_db.js";

const WINDOWS = { "24h": "24 hours", "72h": "72 hours", "7d": "7 days", all: null };

export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({ error: "GET only" });
  if (!hasDb) return res.status(503).json({ error: "database not connected" });
  try {
    await ensureSchema();
    const key = Object.prototype.hasOwnProperty.call(WINDOWS, req.query.window) ? req.query.window : "24h";
    const iv = WINDOWS[key];
    const rows = iv
      ? await sql`select id, display_name, score, total, time_ms, compromised, client, created_at
                  from phishorlegit_scores
                  where created_at >= now() - (${iv})::interval
                  order by score desc, time_ms asc, created_at asc limit 200`
      : await sql`select id, display_name, score, total, time_ms, compromised, client, created_at
                  from phishorlegit_scores
                  order by score desc, time_ms asc, created_at asc limit 200`;
    res.setHeader("Cache-Control", "no-store");
    res.status(200).json({ ok: true, window: key, rows });
  } catch (e) {
    res.status(500).json({ error: String(e.message || e) });
  }
}
