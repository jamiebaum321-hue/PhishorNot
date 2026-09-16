/* Health + one-shot bootstrap: reports which database env vars are
   present (names only, never values), which database/host the API is
   actually writing to, and the row counts in every table. */
import { sql, hasDb, ensureSchema, DB_ENV_NAMES } from "./_db.js";

export default async function handler(req, res) {
  const env = Object.fromEntries(DB_ENV_NAMES.map((n) => [n, !!process.env[n]]));
  /* which env var won, and its host — no user, no password */
  const chosen = DB_ENV_NAMES.find((n) => process.env[n]) || null;
  let host = null;
  try { host = new URL(process.env[chosen]).host; } catch (e) {}

  if (!hasDb) return res.status(200).json({ ok: false, db: "no connection string in env", env });
  try {
    await ensureSchema();
    const r = await sql`select
      current_database() as database,
      current_schema()   as schema,
      (select count(*) from phishorlegit_players) as players,
      (select count(*) from phishorlegit_scores)  as scores,
      (select count(*) from seo_audit_leads)      as seo_leads`;
    res.status(200).json({
      ok: true,
      db: "connected, schema ready",
      using_env_var: chosen,
      host,
      database: r[0].database,
      schema: r[0].schema,
      counts: {
        players: Number(r[0].players),
        scores: Number(r[0].scores),
        seo_leads: Number(r[0].seo_leads),
      },
      env,
    });
  } catch (e) {
    res.status(200).json({ ok: false, db: String(e.message || e), using_env_var: chosen, host, env });
  }
}
