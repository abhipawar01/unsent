# unsent

the message you never sent. one stranger reads it, once, and sends back one kind line.

live: https://unsent.click · deploys from `main` on push

## how it works

- `/` landing → `/read` claims one message atomically (`update … where id = (select … for update skip locked)`), so each message is read by exactly one stranger
- reader leaves one kind line (≤140) → `/write` your own (≤240, optional "to:") → `/sent`
- `/mine` shows your messages and replies. history lives in localStorage with an anonymous device token (only its salted hash is stored server-side)
- `/s/[replyId]` shareable page + OG image for a kind reply (never shows the message itself)

## rules (server-side)

- `src/lib/moderation.ts`: blocks links, @handles, emails, phone numbers; "to:" rejects full names
- report on every message and reply → hidden immediately
- only the writer's country is stored (`x-vercel-ip-country`)
- per-IP fixed-window rate limits in Postgres (`src/lib/server.ts`)

## stack

Next.js App Router, TypeScript, Tailwind v4, Neon Postgres (Vercel Marketplace) + Drizzle.
tables: `messages`, `replies`, `reports`, `rate_limits`.

## dev

```sh
vercel env pull .env.local --yes
npx drizzle-kit push           # sync schema
npm run dev
node scripts/moderation-check.ts                      # filter sanity
node scripts/e2e.mjs http://localhost:3000 --test-db-only [--rate-limit]   # throwaway db only!
node --env-file=.env.local scripts/e2e.mjs <preview-url> --test-db-only
```

note: e2e claims and hides every open message. never run it against the live database.

## the airmail map

`/map` (and a preview on the landing) draws where letters were written and where strangers read them,
country-level only. the world outlines are precomputed so no geo library ships at runtime:

```sh
node scripts/build-geo.mjs   # regenerates src/data/world.json from world-atlas
```
