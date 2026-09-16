# Phish or Legit? 🎣

A phishing-awareness game built for expo booths, by **The NetSys Group**.
Twelve emails, five minutes, one live leaderboard — and every player is a captured lead.

## Live URLs

| What | URL |
|---|---|
| **The game** (QR codes point here) | https://phish-or-legit-teal.vercel.app/ |
| **Live leaderboard** | https://phish-or-legit-teal.vercel.app/board.html |
| **TV display mode** (for the booth screen) | https://phish-or-legit-teal.vercel.app/board.html?tv=1 |
| **Free SEO / GEO / AEO audit** (lead-capture quiz) | https://phish-or-legit-teal.vercel.app/seo |

The two sites cross-link both ways: the game's landing and results screens carry a **Go to SEO audit**
button, and the audit page carries **Go to game** in the hero and on its confirmation screen.

The leaderboard refreshes itself every **5 seconds** on every screen — a new finisher pops onto the
board (with a flash and a ticker) moments after they tap their last verdict. Any number of people can
play at once.

## How it plays

1. **Landing** → player taps *Play now* (or scans the QR code on the landing page / leaderboard TV).
2. **Registration** → first name, last name, email, phone. This is the lead capture — it writes
   straight into the database before the game even starts.
3. **Pick an inbox** → **Gmailer** (webmail look) or **Outlooker** (desktop-client look). Same 12 emails.
4. **5:00 on the clock** → open every email, hover/tap links to see where they *really* go, and call
   each one **Phishing** or **Legit**. Actually opening a bad link = compromised, and that email is
   locked in as a miss. An **End simulation** button sits at the bottom right the whole round —
   ending early posts the score as-is, with unjudged emails counting as misses.
5. **Results** → score ring, live rank, and a teaching breakdown of every email's tell.
   The score posts to the leaderboard automatically.

**Ranking:** most correct answers first; ties broken by the faster time (stored to the millisecond).
Windows: last 24 hours / 3 days / 7 days / all time.

## Where the leads live

The **Phishorlegit** Neon Postgres database (connected to the Vercel project — see
Vercel → phish-or-legit → Storage, or console.neon.tech), two tables the API creates automatically:

- `phishorlegit_players` — the lead list: first/last name, email, phone, timestamp.
- `phishorlegit_scores` — the public leaderboard rows (display name + score + time only).

Export leads any time from the Neon console (Tables → `phishorlegit_players`, or run SQL in the
SQL Editor) — plays joined to the person:

```sql
select p.first_name, p.last_name, p.email, p.phone,
       s.score, s.total, round(s.time_ms/1000.0) as seconds, s.client, s.created_at
from phishorlegit_players p
left join phishorlegit_scores s on s.player_id = p.id
order by p.created_at desc;
```

### Security model (why the leaderboard is immutable)

The browser never holds a database credential — it only talks to three serverless endpoints
(`/api/player`, `/api/score`, `/api/board`), and the Neon connection string lives in a Vercel env var:
- players can only be **inserted** — no endpoint reads them back, so nobody can scrape your lead list;
- scores can only be **inserted and listed** — there is no update or delete endpoint. Once a score
  is on the board, it's on the board.

## The SEO audit quiz (`/seo`)

A separate lead magnet on the same site: **"Free SEO, GEO & AEO audit, complimentary of The NetSys
Group — results within five days."** It shares the Neon database and deploys with everything else.

**The flow**

1. **Contact** — full name, work email, phone, company name, and a required tick-box consenting to
   text messages. All five must be filled before the quiz continues.
2. **Company size** — Just me / 2–5 / 6–15 / 16–25 / 26–50 / 51+.
3. **The branch:**
   - **5 or fewer employees** → a *Send my audit request* button appears right there. Done in 2 steps.
   - **6 or more** → two extra qualifying questions, because bigger teams are better-fit clients:
     - *What matters most right now?* (multi-select: ranking, traffic, leads, AI answers, beating a
       competitor, not sure)
     - *When was the site last optimized?* (in the last 6 months / over a year ago / nobody's touched
       it / someone in-house / an agency handles it / no idea)
4. **Done** — confirmation naming their company and email, what happens next, a link across to the
   phishing game, and a **"Next person — start a new submission"** button that wipes the form and
   returns to step 1, so the same tablet can take walk-up after walk-up without a reload.

**Where those leads live:** the `seo_audit_leads` table, same Neon database. Insert-only, like
everything else — nothing reads it back over the web.

```sql
select created_at, full_name, work_email, phone, sms_consent,
       company_name, company_size,
       coalesce(array_to_string(array(select jsonb_array_elements_text(priorities)), '; '), '') as priorities,
       last_optimized
from seo_audit_leads
order by created_at desc;
```

Two things worth knowing:

- The page is set to **`noindex`** — it's on a `vercel.app` URL, and an SEO firm doesn't want a
  staging page competing in search. Delete the `robots` meta tag in `seo/index.html` once it moves
  to a real domain.
- The SMS consent box is **required**. To make it optional instead, drop the `if (!consent)` check in
  `api/seo-lead.js` and the consent branch in `js/seo.js`.

To change the questions or answer options, edit the arrays at the top of `js/seo.js` — then make the
matching lists in `api/seo-lead.js` identical, since the server ignores values it doesn't recognise.

## Booth-day checklist

- Put `board.html?tv=1` full-screen (press `F11`) on the TV — it carries a big QR code, the live
  player count, and pops a ticker whenever someone finishes.
- Default TV window is *last 24 hours*; pin a different one with `?tv=1&window=72h|7d|all`.
- Tablets/phones for walk-ups: just load the game URL. After each player, tap **New player**.
- Running the audit form on a tablet too? After each submission tap **Next person** on the
  confirmation screen — it clears every field and selection for the next walk-up.
- The QR codes are generated from the page's own URL — they keep working if the domain ever changes.

## Tuning it

| Change | Where |
|---|---|
| Round length | `TOTAL_SECONDS` in `js/config.js` |
| The 12 emails + their teaching notes | `js/emails.js` |
| SEO quiz questions and answer options | `js/seo.js` **and** `api/seo-lead.js` (keep the label lists identical) |
| Branding / company line | `index.html`, `board.html`, `js/config.js` |
| Board refresh cadence | `BOARD_POLL_MS` in `js/config.js` |
| Database connection | `DATABASE_URL` env var on the Vercel project (injected by the Neon integration) |
| Backgrounds | `assets/bg-landing.jpg`, `assets/bg-board.jpg` |

Deploys are automatic: **push to this branch and Vercel redeploys** (project `phish-or-legit` on the
"Jamie's projects" team). No build step — it's all static files.

To wipe the board before the show, run in the Neon SQL Editor:

```sql
truncate phishorlegit_scores;          -- clears the leaderboard
-- truncate phishorlegit_players;      -- only if you also want the lead list cleared
```

## Local development

The pages are static, but the `/api/*` functions need the Vercel runtime, so either test against the
live URL or run:

```bash
npx vercel dev        # serves the site *and* the /api functions locally
```

A plain static server (`python3 -m http.server 8080`) still works for pure UI work — score
submission and the board just won't have a backend to talk to.

---
*All companies, products and logos inside the game emails are fictional by design; the tactics are
real. This is a training simulation — no real email is sent or received.*
