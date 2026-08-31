/* Lead capture. Insert-only: there is no endpoint that reads
   players back, so the lead list is never exposed to the client. */
import { sql, hasDb, ensureSchema, UUID_RE } from "./_db.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  if (!hasDb) return res.status(503).json({ error: "database not connected" });
  try {
    await ensureSchema();
    const b = req.body || {};
    const id = UUID_RE.test(String(b.id || "")) ? b.id : crypto.randomUUID();
    const first = String(b.first_name || "").trim().slice(0, 60);
    const last = String(b.last_name || "").trim().slice(0, 60);
    const email = String(b.email || "").trim().slice(0, 200);
    const phone = b.phone ? String(b.phone).trim().slice(0, 40) : null;
    if (!first || !last || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      return res.status(400).json({ error: "first_name, last_name and a valid email are required" });
    }
    await sql`insert into phishorlegit_players (id, first_name, last_name, email, phone, source)
              values (${id}, ${first}, ${last}, ${email}, ${phone}, 'expo-game')
              on conflict (id) do nothing`;
    res.status(201).json({ ok: true, id });
  } catch (e) {
    res.status(500).json({ error: String(e.message || e) });
  }
}
