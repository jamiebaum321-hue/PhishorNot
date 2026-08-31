/* Health + one-shot bootstrap: reports which database env vars are
   present (names only, never values) and whether the DB answers. */
import { sql, hasDb, ensureSchema, DB_ENV_NAMES } from "./_db.js";

export default async function handler(req, res) {
  const env = Object.fromEntries(DB_ENV_NAMES.map((n) => [n, !!process.env[n]]));
  if (!hasDb) return res.status(200).json({ ok: false, db: "no connection string in env", env });
  try {
    await ensureSchema();
    const r = await sql`select
      (select count(*) from phishorlegit_players) as players,
      (select count(*) from phishorlegit_scores) as scores`;
    res.status(200).json({ ok: true, db: "connected, schema ready", env, counts: { players: Number(r[0].players), scores: Number(r[0].scores) } });
  } catch (e) {
    res.status(200).json({ ok: false, db: String(e.message || e), env });
  }
}
