# Corner Office

A free daily web game for college students recruiting for investment banking.
**Launch: January 11, 2027.**

## About the owner

Javi is a finance student with little coding experience. When working with him:
- Explain things simply, one step at a time.
- Tell him exactly what to click (GitHub, Vercel, etc.).
- Keep explanations short and casual. No em dashes.

## Game rules

### Modes
Two modes. Each has **7 prompts a day**, the same for every player, resetting at **midnight Eastern** (America/New_York).

1. **Daily Climb** (IB technicals)
   - "Name a..." style prompts with a **30 second timer**.
   - Each prompt has a list of accepted answers **ranked by depth** (deeper answer = higher tier).
   - If a player's answer isn't on the list, AI (Claude Haiku) grades whether it's correct and how deep it is.
2. **Daily Count** (mental math)
   - Problems are **generated from the date** (deterministic seed, so everyone gets the same ones).
   - **15 second timer**, on-screen number pad.
   - **Speed decides the tier.**

### Tiers (per prompt)
| Tier          | Floors (points) |
|---------------|-----------------|
| Wrong         | 0               |
| Mailroom      | 10              |
| Intern        | 30              |
| Analyst       | 60              |
| VP            | 85              |
| Corner Office | 100             |

- **10 points = 1 floor.** A perfect day (7 x 100 = 700 points) reaches **floor 70**.

### Results screen
- Shows the player's floor and a row of their 7 tiers.
- Share button copies a text result card to the clipboard.

### Theme
An office tower you climb. Mechanics are inspired by Krillion, but the look, colors, and names are entirely our own. Don't copy Krillion's art, branding, or wording.

## Stack
- **Next.js** (App Router, TypeScript, Tailwind CSS)
- **GitHub** for code
- **Vercel** for hosting (auto-deploys on every push to `main`)
- **Claude Haiku API** for grading answers not on the accepted list

## Secrets
- The Anthropic API key lives **only** in Vercel environment variables (name: `ANTHROPIC_API_KEY`).
- **Never** put the key in code, commit it, or expose it to the browser.
- AI grading must run server-side (an API route / server action), never in client code.
- For local dev, use `.env.local` (already gitignored).

## AI grading safety (app/api/grade/route.ts + lib/climb/guard.ts)
- Only grades prompts in today's (or yesterday's) puzzle; any prompt before launch so the TEST bar works.
- Order: list match (free) → injection filter (rejects without AI) → per-day cache → circuit breaker → rate limits → Haiku.
- Limits in `LIMITS` in guard.ts: 20/min and 150/day per IP (IPs are hashed), 20k/day site-wide.
- Haiku call: thinking off, max 300 output tokens, 4.5s timeout, no retries. AI can never award Corner Office.
- Answers capped at 80 chars. Any failure → browser treats the guess as "grader offline" and only the list counts.
- Upstash Redis (Vercel Storage, env KV_REST_API_URL/KV_REST_API_TOKEN) makes limits shared across servers and saves every AI grade to `ai-grades:YYYY-MM-DD` for 60 days. Without it, falls back to memory + Vercel logs (`ai-grade` events).
- GET /api/grade reports whether the key and Redis are set up.

## Not in v1
Accounts, leaderboards, multiplayer, payments. Don't build these.

## Next.js note
This project uses a recent Next.js version. See `AGENTS.md` and check
`node_modules/next/dist/docs/` before writing Next.js code.

## Visual identity (pixel-art tower)
- Retro 2D pixel art, all drawn in code on a low-res canvas (~200px wide) and scaled up by a whole number (`image-rendering: pixelated`). No image files.
- Art engine lives in `lib/scene/`: `core.ts` (helpers, tiny 3x5 font, constants), `rooms.ts` (office interiors), `tower.ts` (facades, ledges, spire, elevator, street), `sky.ts` (sky bands, Earth, stars, clouds, planes, skyline), `render.ts` (draw order). `components/TowerScene.tsx` runs the camera.
- The tower has 7 zones of 10 floors (see `lib/zones.ts`). These are only for looks and labels; scoring tiers in `lib/tiers.ts` are separate.
  - 0 = B1 basement mailroom (everyone starts here), 1-9 Intern, 10-19 Analyst, 20-29 Associate, 30-39 VP (above the skyline), 40-49 Director (in the clouds), 50-59 MD (above the atmosphere, Earth below), 60-70 Top Floor Boss (space). Floor 70 is "The Corner Office".
- Only the player's current floor is drawn cut open (the office interior); it dissolves in when the elevator stops. Other floors show the facade.
- The home page pans only up to the clouds on purpose: the upper floors are a reward, don't reveal them there.
- Fonts: Press Start 2P (`font-pixel`) for labels/buttons/numbers, VT323 (`font-term`) for readable text. UI pieces are CSS classes in `app/globals.css` (`px-panel`, `px-btn`, `px-lcd`, `px-led`, `px-outline`).
- Avoid: rounded cards, smooth gradients, SaaS dashboard look, stock imagery.
- Dev-only preview of any floor: `/dev/tower?floor=42` (404s in production).

## Questions (from Javi's sheet)
- Source of truth is Javi's Google Sheet. He exports two CSVs into `data/sheet/` (any name containing "technical" or "quick" works; keep only one of each, the script warns if there are two).
- `scripts/import-questions.mjs` turns them into `data/technicals.json` and `data/quick-numbers.json`. Run with `npm run import-questions`; it also runs on every build (`prebuild`), so Vercel always uses the CSVs in the repo. Bad rows are skipped and listed, never fatal.
- Don't hand-edit the generated JSON. Aliases (abbreviations people type) live in `data/aliases.json`, keyed by answer text; aliases that collide with another answer on the same question are dropped automatically.
- Status: only `checked` questions go in the daily rotation. If fewer than 7 technicals are checked, drafts fill in (needs-fix never used). Question ids come from the sheet's `#` column: never renumber after launch.
- Sheet notes are passed to the AI grader as author notes.
- Quick numbers are imported but not used by any mode yet.

## Test tools
- Before launch (and in local dev) both games show a TEST bar: ◀ ▶ to play other days (`?day=YYYY-MM-DD`), ↺ REPLAY to clear that day's saved result. Logic in `lib/testMode.ts`; it turns off automatically at midnight ET on 2027-01-11.
- After launch, test with a private/incognito window, or locally with `npm run dev`.

## Sound
- 8-bit sound effects synthesized with the Web Audio API in `lib/sound.ts` (no audio files). Mute button (♪) in the HUD, saved in localStorage.
- Hooks: START jingle, number pad clicks, wrong-guess buzz, tick in the last 5 seconds, tier fanfare from `TierStamp` (deeper tier = longer), floor blips and arrival ding from `Hud`, end-of-day tune.
