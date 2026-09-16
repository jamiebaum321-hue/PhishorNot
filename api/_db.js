/* ============================================================
   NEON POSTGRES — connection + schema bootstrap.
   Serves both the Phish or Legit game and the SEO audit form.
   The Vercel↔Neon integration injects the connection string as
   an env var; we accept the common names it uses.
   ============================================================ */
import { neon } from "@neondatabase/serverless";

export const DB_ENV_NAMES = [
  "DATABASE_URL",
  "POSTGRES_URL",
  "DATABASE_URL_UNPOOLED",
  "POSTGRES_URL_NON_POOLING",
  "POSTGRES_PRISMA_URL",
  "NEON_DATABASE_URL",
];

const url = DB_ENV_NAMES.map((n) => process.env[n]).find(Boolean) || "";

export const hasDb = !!url;
export const sql = hasDb ? neon(url) : null;

let ready;
/* Idempotent: first request on a cold lambda creates the tables if
   they don't exist yet, so the database needs no manual setup. */
export function ensureSchema() {
  if (!ready) {
    ready = (async () => {
      await sql`create table if not exists phishorlegit_players (
        id uuid primary key,
        first_name text not null,
        last_name text not null,
        email text not null,
        phone text,
        source text not null default 'expo-game',
        created_at timestamptz not null default now()
      )`;
      await sql`create table if not exists phishorlegit_scores (
        id uuid primary key default gen_random_uuid(),
        player_id uuid references phishorlegit_players(id) on delete set null,
        display_name text not null,
        score int not null check (score between 0 and 12),
        total int not null default 12 check (total > 0),
        time_ms int not null check (time_ms between 1 and 600000),
        compromised int not null default 0 check (compromised between 0 and 12),
        client text,
        created_at timestamptz not null default now()
      )`;
      await sql`create index if not exists phishorlegit_scores_rank_idx
        on phishorlegit_scores (created_at desc, score desc, time_ms asc)`;
      await sql`create table if not exists seo_audit_leads (
        id uuid primary key default gen_random_uuid(),
        full_name text not null,
        work_email text not null,
        phone text not null,
        sms_consent boolean not null default false,
        company_name text not null,
        company_size text not null,
        priorities jsonb,
        last_optimized text,
        source text not null default 'seo-audit',
        created_at timestamptz not null default now()
      )`;
      await sql`create index if not exists seo_audit_leads_created_idx
        on seo_audit_leads (created_at desc)`;
    })().catch((e) => { ready = undefined; throw e; });
  }
  return ready;
}

export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
