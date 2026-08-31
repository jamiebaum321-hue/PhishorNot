/* Score submission. Insert-only — no update or delete endpoint
   exists, so the leaderboard is immutable once a row lands.
   Returns the player's live rank in the last-24h window. */
import { sql, hasDb, ensureSchema, UUID_RE } from "./_db.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  if (!hasDb) return res.status(503).json({ error: "database not connected" });
  try {
    await ensureSchema();
    const b = req.body || {};
    const name = String(b.display_name || "").trim().slice(0, 80);
    const score = Math.round(Number(b.score));
    const total = Math.round(Number(b.total)) || 12;
    const time = Math.round(Number(b.time_ms));
    const comp = Math.min(12, Math.max(0, Math.round(Number(b.compromised)) || 0));
    const client = b.client === "outlooker" ? "outlooker" : b.client === "gmailer" ? "gmailer" : null;
    const pid = UUID_RE.test(String(b.player_id || "")) ? b.player_id : null;
    if (!name || !Number.isFinite(score) || score < 0 || score > 12 ||
        !Number.isFinite(time) || time < 1 || time > 600000 || total < 1 || total > 50) {
      return res.status(400).json({ error: "invalid score payload" });
    }
    /* The player_id subselect degrades to NULL if the lead insert
       never landed, so a score is never lost to a foreign key. */
    const rows = await sql`insert into phishorlegit_scores
        (player_id, display_name, score, total, time_ms, compromised, client)
      values ((select id from phishorlegit_players where id = ${pid}),
              ${name}, ${score}, ${total}, ${time}, ${comp}, ${client})
      returning id, created_at`;
    const r = await sql`select
      (select count(*) from phishorlegit_scores
         where created_at >= now() - interval '24 hours'
           and (score > ${score} or (score = ${score} and time_ms < ${time}))) as better,
      (select count(*) from phishorlegit_scores
         where created_at >= now() - interval '24 hours') as total`;
    res.status(201).json({ ok: true, id: rows[0].id, rank: Number(r[0].better) + 1, of: Number(r[0].total) });
  } catch (e) {
    res.status(500).json({ error: String(e.message || e) });
  }
}
