---
name: tapshopugc-pr-check
description: Pre-commit / pre-PR checklist for the TapShopUGC repo. Use before every commit or pull request, and whenever a change touches prisma/schema.prisma or prisma/migrations, Stripe or Stripe Connect code (checkout, webhooks, payouts, affiliates), the Gemini API routes (src/lib/gemini.ts, /api/generate-script, /api/edit-script, /api/story-parts), or any Next.js App Router route, layout, page, server action or route handler under src/app.
---

# TapShopUGC PR check

Run through every section that applies to the change. Report each item as ✅ pass, ⚠️ not checked (say why), or ❌ fail (say what and fix it before opening the PR). Read `AGENTS.md` first if you haven't this session; it wins over this file where they differ.

## 1. Prisma schema and migrations are in sync

- [ ] If `prisma/schema.prisma` changed, there is a **new** folder in `prisma/migrations/` made with `npx prisma migrate dev --name <short_snake_name>`.
- [ ] No existing migration file was edited. Fixes go in a new migration.
- [ ] New columns have a default (or are optional) so existing rows keep working.
- [ ] With a database reachable, `npx prisma migrate diff --from-migrations prisma/migrations --to-schema-datamodel prisma/schema.prisma --shadow-database-url "$SHADOW_DATABASE_URL"` prints no changes. Without one, compare the schema diff against the new migration's SQL by eye and say so.
- [ ] `npx prisma generate` runs cleanly.

## 2. Build, lint and TypeScript strict

- [ ] `npx tsc --noEmit` passes (tsconfig has `"strict": true`; don't loosen it, and no new `any` or `@ts-ignore` without a reason in a comment).
- [ ] `npm run lint` passes.
- [ ] `npm run build` passes. Note: it runs `prisma migrate deploy` through `scripts/migrate.sh`, so it needs a reachable database. If none is available, run `npx prisma generate && npx next build` instead, or mark this ⚠️ and rely on the Vercel preview build.

## 3. Next.js 15 App Router server/client boundaries

- [ ] Files using hooks (`useState`, `useEffect`, …), browser APIs (`window`, `localStorage`) or event handlers start with `"use client"`.
- [ ] Client components never import server-only code: `@/lib/db`, `@/lib/auth`, `@/lib/env`, `@/lib/stripe`, `@/lib/storage`, `@/lib/gemini`, Prisma, or secrets.
- [ ] Props passed from server to client components are serialisable (no functions, class instances, Prisma `Decimal`/`Date` surprises) and don't leak whole records (e.g. pass only the Creator fields needed).
- [ ] Server actions in `src/app/actions/` start with `"use server"`, call `requireCreator()` / `requireAdmin()`, validate `FormData` with zod, filter by `creatorId: creator.id`, and end with `revalidatePath` / `redirect`.
- [ ] Next 15 async APIs are awaited: `params`, `searchParams`, `cookies()`, `headers()`.
- [ ] Env vars are read through `env` from `src/lib/env.ts`; new ones are also in `.env.example`.

## 4. Stripe Connect webhooks keep the raw body

- [ ] `src/app/api/stripe/webhook/route.ts` still reads the body with `await req.text()` **before** anything else touches it, and passes that exact string to `stripe().webhooks.constructEvent(payload, signature, secret)`. Never `req.json()`, never re-stringify.
- [ ] Signature check still loops over every secret in the comma-separated `STRIPE_WEBHOOK_SECRET` and returns 400 when none match.
- [ ] No middleware or wrapper was added that reads or changes the request body on that route.
- [ ] Marking orders paid stays idempotent (thank-you page and webhook can both run) and the delivery email still goes out exactly once.
- [ ] Charges stay direct charges on the connected account; commissions use `application_fee_amount`; payouts keep their per-order idempotency key.
- [ ] Paid files are still served only through `/api/download/<token>`; no public URL for a paid file.

## 5. Gemini API routes (if touched)

- [ ] The API key is read only on the server through `env`; nothing Gemini-related is imported into a client component.
- [ ] Routes keep using `src/lib/gemini.ts` helpers (`GEMINI_MODELS` fallback, `explainGeminiError`, `streamGeminiJson`) and still stream NDJSON the editor expects.
- [ ] AI output is validated (order/range checks, zod) before use, and a failure falls back instead of crashing.

## 6. Mobile-first tap targets and layout

- [ ] Check every changed screen at phone width (about 375 px) first, then tablet and desktop.
- [ ] Buttons, links and toggles are at least 44×44 px to tap, with space between neighbours.
- [ ] No sideways page scroll, nothing cut off, nothing hidden behind the on-screen keyboard or a bottom bar.
- [ ] Studio editors (`vendor/tapshop-studio/`): settings panels never sit over the design, script order in `video.html` / `index.html` / `photo.html` is unchanged, and no file moved into `public/`.

## 7. Before pushing

- [ ] No `.env*` (except `.env.example`), `/storage`, or secrets in the diff.
- [ ] Work is on a branch, the PR targets `main`, and the commit message is short plain English about what the user gets.
