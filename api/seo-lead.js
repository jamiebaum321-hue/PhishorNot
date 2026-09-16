/* ============================================================
   SEO / GEO / AEO audit request — lead capture.
   Insert-only, exactly like the game's player endpoint: nothing
   reads these rows back, so the lead list is never exposed.
   ============================================================ */
import { sql, hasDb, ensureSchema } from "./_db.js";

const SIZES = ["1", "2-5", "6-15", "16-25", "26-50", "51+"];

const PRIORITIES = [
  "Ranking higher on Google",
  "More traffic to the site",
  "More leads and phone calls",
  "Showing up in AI answers (ChatGPT, Gemini, Perplexity)",
  "Beating a specific competitor",
  "Not sure yet — show me what's broken",
];

const OPTIMIZED = [
  "Within the last 6 months",
  "Over a year ago",
  "Someone built it and nobody has touched it since",
  "We have someone in-house on it",
  "An agency handles it",
  "Honestly, no idea",
];

/* 6+ employees is where the extra qualifying questions kick in */
const BIG = new Set(["6-15", "16-25", "26-50", "51+"]);

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  if (!hasDb) return res.status(503).json({ error: "database not connected" });
  try {
    await ensureSchema();
    const b = req.body || {};

    const name = String(b.full_name || "").trim().slice(0, 120);
    const email = String(b.work_email || "").trim().slice(0, 200);
    const phone = String(b.phone || "").trim().slice(0, 40);
    const company = String(b.company_name || "").trim().slice(0, 160);
    const size = String(b.company_size || "").trim();
    const consent = b.sms_consent === true;

    if (!name) return res.status(400).json({ error: "full name is required" });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return res.status(400).json({ error: "a valid work email is required" });
    /* 7+ digits keeps out obvious junk without rejecting international formats */
    if ((phone.match(/\d/g) || []).length < 7) return res.status(400).json({ error: "a valid phone number is required" });
    if (!company) return res.status(400).json({ error: "company name is required" });
    if (!SIZES.includes(size)) return res.status(400).json({ error: "company size is required" });
    if (!consent) return res.status(400).json({ error: "text-message consent is required" });

    /* Branch answers: only kept when they belong to this size bucket. */
    const prio = BIG.has(size) && Array.isArray(b.priorities)
      ? b.priorities.filter((p) => PRIORITIES.includes(p)).slice(0, PRIORITIES.length)
      : [];
    const last = BIG.has(size) && OPTIMIZED.includes(b.last_optimized) ? b.last_optimized : null;

    const rows = await sql`insert into seo_audit_leads
        (full_name, work_email, phone, sms_consent, company_name, company_size, priorities, last_optimized, source)
      values (${name}, ${email}, ${phone}, ${consent}, ${company}, ${size},
              ${prio.length ? JSON.stringify(prio) : null}, ${last}, 'seo-audit')
      returning id`;

    res.status(201).json({ ok: true, id: rows[0].id });
  } catch (e) {
    res.status(500).json({ error: String(e.message || e) });
  }
}
