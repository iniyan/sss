# Share Your Scam Story (#SSS)

Campaign site for the *Sathuranga Vettai* sequel (Aspire Ubuntu Films × H. Vinoth):
**shareyourscamstory.com**. People share a real scam they faced, written or as a
voice note, in Tamil or English. Every story goes to a Google Sheet; voice notes go
to a private Google Drive folder and are transcribed for free with Groq Whisper.

`PRD-Share-Your-Scam-Story.md` is the source of truth for scope, copy and design.

**Stack:** Next.js 16 (App Router, TypeScript) on Vercel · Tailwind CSS 4 · GSAP ·
Cloudflare Turnstile · Groq Speech-to-Text · Google Apps Script (Sheet + Drive) ·
Vercel Analytics · Vitest.

---

## Run it locally

Needs Node 20.9+.

```bash
npm install
cp .env.example .env.local
# For a first run you don't need any keys: use the mock backend.
echo "MOCK_BACKEND=1" >> .env.local
echo "MOCK_GROQ=1" >> .env.local
npm run dev          # http://localhost:3000
```

With `MOCK_BACKEND=1`, submissions are logged to the terminal and get a fake
`SSS-XXXX` id. Without Turnstile keys in development, the security check is skipped.

To test the voice recorder on a phone on your Wi-Fi, the page must be served over
HTTPS (browsers only allow the microphone on `localhost` or HTTPS). Use
`npx next dev --experimental-https` or a tunnel, or test on a Vercel preview.

| Command | What it does |
|---|---|
| `npm run dev` | Dev server |
| `npm run build && npm start` | Production build, locally |
| `npm test` | Unit tests (Vitest): masking, validation, id generator |
| `npm run typecheck` / `npm run lint` | Types / ESLint |
| `node scripts/placeholders.mjs` | Recreate any missing placeholder images |

## Environment variables

| Variable | Where | Notes |
|---|---|---|
| `GROQ_API_KEY` | server | <https://console.groq.com/keys>. Free tier, no card. Check the Limits page before launch. |
| `APPS_SCRIPT_URL` | server | The Apps Script web app `/exec` URL |
| `APPS_SCRIPT_SECRET` | server | Long random string (`openssl rand -hex 32`); same value as `SECRET` in Apps Script |
| `TURNSTILE_SECRET_KEY` | server | Cloudflare Turnstile secret. **Required in production**: without it every submit is rejected. |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | browser | Turnstile site key |
| `NEXT_PUBLIC_SITE_URL` | browser | `https://shareyourscamstory.com` (used in share links and metadata) |
| `NEXT_PUBLIC_PRIZE_LINE_TA` / `_EN` | browser | Prize line in the hero. Falls back to the dictionary copy. |
| `NEXT_PUBLIC_DEADLINE` | browser | Optional ISO date, e.g. `2027-01-31`; shows "Last date" in the hero |
| `MOCK_BACKEND` | local only | `1` = fake Apps Script; `down` = simulate an Apps Script outage |
| `MOCK_GROQ` | local only | `1` = fake transcript; `down` = simulate a Groq outage |

Secrets never reach the browser: only `NEXT_PUBLIC_*` values are bundled.
`NEXT_PUBLIC_*` values are baked in at build time, so redeploy after changing them.

## Deploy to Vercel

1. Push this repo to GitHub.
2. <https://vercel.com/new> → import the repo. Framework: Next.js (auto-detected). No build settings to change.
3. **Settings → Environment Variables**: add everything from the table above
   (not the `MOCK_*` ones) for Production, and Preview if you want previews to save real data.
4. Deploy.
5. **Analytics → Enable** for Vercel Web Analytics. Page views work on every plan;
   the funnel's **custom events need a Pro or Enterprise plan** (on Hobby they're silently dropped).

### Connect the domain

1. Vercel → project → **Settings → Domains** → add `shareyourscamstory.com` and `www.shareyourscamstory.com`.
2. At your domain registrar, add the DNS records Vercel shows (usually an `A` record
   for the apex and a `CNAME` for `www` → `cname.vercel-dns.com`).
3. Wait for the green tick; Vercel issues HTTPS automatically. Set the apex as primary
   and redirect `www` to it.

### Cloudflare Turnstile

1. Cloudflare dashboard → **Turnstile → Add widget**.
2. Hostnames: `shareyourscamstory.com` (and your `*.vercel.app` preview host if you test there).
3. Widget mode: **Invisible** (PRD §10) or Managed.
4. Copy the site key → `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, the secret → `TURNSTILE_SECRET_KEY`.

### Apps Script (Sheet + Drive)

Follow **[`apps-script/README.md`](apps-script/README.md)**: create the Sheet and folder,
paste `Code.gs`, set Script Properties, run `setup()`, deploy as a web app, copy the
`/exec` URL into Vercel, run `installTriggers()`.

## How a submission flows

```
Browser ──multipart (fields JSON + audio ≤ 4 MB)──▶ /api/submit (Node, maxDuration 60)
  1 size ≤ 4.4 MB · honeypot empty · ≥ 8 s on page · 5/hour per hashed IP · Turnstile
  2 zod validation · audio type + magic bytes · mask card/account numbers + OTPs
  3 Apps Script "create" → Drive file + Sheet row → { id }     (fails → user sees "Try again", data kept)
  4 respond { ok, id }  ── the user sees the thank-you screen now
  5 after(): Groq transcription + English translation → Apps Script "update"
             (fails → status "failed"; Apps Script retries every 15 min, max 3)
```

Transcription runs **after** the response (Next.js `after()`), so nobody waits up
to 50 s for Groq: the story is already safe in the Sheet at that point.

## Where things live

```
src/app/            layout (fonts, <html lang>, analytics), page, privacy, terms, api/submit, api/count
src/components/     Campaign (flow state), Hero, StepIndicator, StoryStep, Recorder, Uploader,
                    DetailsStep, SendStep, ThankYou, LangToggle, SafetyStrip, Chips, Toggle, MagneticButton
src/lib/            i18n (all UI strings, ta + en), validation (shared zod), mask, id, groq,
                    appsScript, turnstile, rateLimit, analytics, draft, motion, legal
src/styles/tokens.css   design tokens (PRD §12)
apps-script/        Code.gs + setup guide
```

- **Copy:** every UI string is in `src/lib/i18n.ts`. Prize/terms facts waiting on the client are in `src/lib/legal.ts` (shown as "to be confirmed").
- **Images:** replace the placeholders, keep the names: `public/images/hero.webp` (4:5, ~1200×1500) and `public/images/dialogue-1.webp` … `dialogue-3.webp` (4:5, ~1080×1350).

## Test matrix

Run with `MOCK_BACKEND=1` unless noted. Last run: all passing (headless Chrome with a fake microphone; see the commit history).

| Case | How | Expected |
|---|---|---|
| Text, Tamil | Write mode, Tamil UI | Thank-you with id; `detected_lang` ta/mixed; draft cleared |
| Text, English | Switch to EN | Same, `ui_lang = en` |
| Voice (webm) | Record in Chrome/Android | `audio/webm`, transcript update logged |
| Voice (mp4) | Record in iOS Safari | `audio/mp4`, `story.m4a` |
| Upload `.opus` | WhatsApp voice note | Accepted, duration read where the browser can decode it |
| Upload too large | > 4 MB file | Clear message, nothing sent |
| Upload not audio | Renamed PDF | "We can't take this file type" |
| Mic denied | Block the mic | Android/iOS how-to + Write / Upload buttons |
| Turnstile failure | `TURNSTILE_SECRET_KEY=2x0000000000000000000000000000000AA` | 403, "security check" message, Try again |
| Apps Script down | `MOCK_BACKEND=down` | "We couldn't save your story… still here", draft survives reload |
| Groq down | `MOCK_GROQ=down` | User still sees success; row updated to `failed` |
| Too fast / honeypot / rate limit | POST directly | 400 `too_fast` / 400 / 429 on the 6th within an hour |

Turnstile's [test keys](https://developers.cloudflare.com/turnstile/troubleshooting/testing/)
let you force pass/fail without a real widget.

**Lighthouse (mobile, production build, local):** Performance 100, Accessibility 100.

## Before launch (PRD §13, §15)

- Client answers: prize (show / event / both, dates), whether the title "Sathuranga Vettai 2"
  can be used (the site currently says "the Sathuranga Vettai sequel"), campaign dates, number
  of winners, deletion contact → `src/lib/legal.ts` and the env prize lines.
- Privacy page and prize terms reviewed by a lawyer.
- Real images in `public/images/`.
- 20 real test submissions (text/voice/upload × ta/en) checked in the Sheet, Drive and transcripts.
- Test on Android Chrome, iOS Safari 16+, desktop Chrome/Safari/Firefox, and on slow 3G.
