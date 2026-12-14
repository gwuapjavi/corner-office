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

## Not in v1
Accounts, leaderboards, multiplayer, payments. Don't build these.

## Next.js note
This project uses a recent Next.js version. See `AGENTS.md` and check
`node_modules/next/dist/docs/` before writing Next.js code.
