# PRD — Share Your Scam Story (#SSS)

**Site:** shareyourscamstory.com
**Campaign for:** the *Sathuranga Vettai* sequel (working name "Sathuranga Vettai 2"), Aspire Ubuntu Films × H. Vinoth
**Related sites:** aspireubuntufilms.com · hvinoth.com
**Hosting:** Vercel
**Version:** v1 draft · 10 Dec 2026
**Owner:** Cubbing Solutions (build) · Aspire Ubuntu Films (client)

---

## 1. Summary

A single-purpose campaign website where people share a real scam they faced: how it happened, why they trusted it, when they realised, and how they got out of it or fixed it. They can **write** it or **record it in their voice**, in **Tamil or English**. Every submission lands in a **Google Sheet** (no database). Voice notes are stored in Google Drive and **transcribed automatically for free**.

The site exists to collect as many good stories as possible. Every design, layout and copy decision is judged by one number: **completed submissions**.

The hook is the film. *Sathuranga Vettai* (2014) is a con film about people falling for clever scams. The sequel invites the public to tell their own. The most interesting stories win a **special prize**: an invitation to a special screening or event with the team.

---

## 2. What the client asked for (from the call, translated)

1. Take dialogues from the first film (*Sathuranga Vettai*, 2014) and make social posts from them. These posts drive people to the site.
2. Theme: **"Tell us how you were scammed."** Branded as *Scam Story*.
3. **Special prize** for interesting stories.
4. Prize idea A: winners are **personally invited to a special show** of the production house's first release. The client mentioned a **March** release.
5. Prize idea B: winners are invited to a **Sathuranga Vettai event on the 28th**.
6. Next step from the client: they have pulled the dialogues and will make the posts.

**Open decisions for the client** (see §13): which prize (A, B or both), the exact dates, and whether the sequel's title can be used publicly yet. The Aspire Ubuntu Films site currently lists it as *"Untitled (title to be announced)"*.

---

## 3. Goals and success metrics

| Goal | Metric | v1 target (set with client) |
|---|---|---|
| Collect stories | Completed submissions | e.g. 1,000 in campaign period |
| Make the form easy | Start → submit conversion | ≥ 35% |
| Get voice stories (more emotional, better for reels) | Share of voice submissions | ≥ 30% |
| Get contactable winners | Submissions with phone number | ≥ 60% |
| Spread the word | WhatsApp/X shares from the thank-you screen | ≥ 15% of submitters |
| Usable content | Stories marked "shortlist" by the team | ≥ 10% |

**Funnel events to track:** `page_view` → `cta_click` (write / record) → `story_started` → `story_completed` (text ≥ 80 chars or audio ≥ 15 s) → `details_viewed` → `submit_clicked` → `submit_success` / `submit_error` → `share_clicked`.

---

## 4. Audience

- **Primary:** Tamil-speaking adults across Tamil Nadu and the diaspora, mostly on **mobile**, many on mid-range Android phones and patchy 4G. Comfortable with WhatsApp voice notes, less comfortable typing long Tamil text.
- **Secondary:** English-speaking urban users and film fans of H. Vinoth.
- **Mindset:** a scam story is embarrassing. People share it when they feel **safe, not judged, and in control** of what is shown, and when there is a reason: a prize, a chance to warn others, or being heard.

**Design consequence:** voice-first on mobile, Tamil-first copy, anonymity by default, and a tone that says *"it happens to the smartest people"*. That is literally the film's premise.

---

## 5. Scope

### In scope (v1)
- One landing page with a 3-step submission flow
- Text **or** voice submission (record in browser, max 3 minutes; or upload an existing voice note)
- Tamil / English language switch (Tamil default)
- Anonymous or named submission (name, mobile, place optional)
- Automatic free transcription of voice notes (Tamil + English), plus an English translation column
- Google Sheet as the only data store, with audio files in a Google Drive folder
- Spam protection, consent capture, thank-you screen with share buttons
- Prize, terms and privacy pages (short)
- "Report a scam now" safety strip pointing to India's official helpline
- Analytics (Vercel Analytics + funnel events)

### Out of scope (v1)
- Public wall of stories (a moderated v2 option, see §14)
- User accounts, logins, editing after submission
- Admin dashboard (the Google Sheet *is* the admin)
- Payments, voting

---

## 6. User flow

```
Social post (film dialogue) / WhatsApp forward / reel
        ↓
Landing (hero: hook + prize + two big buttons)
        ↓
Step 1 — Your story      [🎙 Record]  or  [✍ Write]
        ↓                 guided prompts visible while recording/typing
Step 2 — About you       Anonymous toggle (ON by default)
        ↓                 Name · Mobile · Place (optional; mobile needed for prize)
Step 3 — Send            Scam type chip · 2 consents · Submit
        ↓
Thank you                Story ID · "Share #SSS on WhatsApp" · Report-a-scam info
```

**Rules that protect conversion:**
- The story comes **first**, personal details **after**. People commit to the story before being asked who they are.
- Never more than **one screen of fields** per step on a phone.
- The draft (text, chosen chips, details) is **kept in the browser** if they leave and come back. Audio is kept until the tab closes.
- **Back** never loses data.
- Every error has a fix in plain words: *"Your recording didn't upload. Tap to try again — your story is still here."*

---

## 7. Functional requirements

### 7.1 Landing / hero
- Headline (Tamil default), e.g. **"ஏமாந்த கதை இருக்கா? சொல்லுங்க."** / *"Ever been conned? Tell us."*
- One supporting line: the smartest people get scammed; your story could warn thousands.
- **Prize line** visible above the fold: *"Best stories get a personal invite to [special show / event]."*
- Two equal primary buttons: **🎙 Record your story** and **✍ Write your story**. On mobile, Record comes first.
- Trust row under the buttons: *Anonymous by default · Takes 3 minutes · Tamil or English*.
- Live counter (optional): *"1,284 stories shared"*, cached and refreshed every 5 minutes.

### 7.2 Step 1 — Story

**Guided prompts** (shown as a small card, so the person knows what to say):
1. What happened? (என்ன நடந்தது?)
2. How did they approach you? (எப்படி அணுகினாங்க?)
3. Why did you trust them? (ஏன் நம்பினீங்க?)
4. When did you realise? (எப்போ புரிஞ்சது?)
5. What did you do, and how did you fix it? (என்ன செஞ்சீங்க, எப்படி சரி பண்ணீங்க?)

**Write mode**
- One large text area, Tamil and English both fine, no character limit up to 5,000.
- Soft guidance: a gentle "Add a bit more?" below 80 characters, and a progress hint. Never block.

**Record mode**
- Tap to record → live timer + waveform → pause / resume → stop → play back → re-record or keep.
- Max **3:00**. Auto-stop at the limit with a friendly message. Minimum 10 s.
- **Upload instead:** accept an existing voice note (`.opus .ogg .m4a .mp3 .wav .webm`, ≤ 4 MB). WhatsApp voice notes are `.opus`, which is very common.
- If microphone permission is denied, show a short how-to for Android Chrome and iOS Safari, and offer Write or Upload.
- Encoding: `audio/webm;codecs=opus` on Chrome/Android, `audio/mp4` on iOS Safari. Pick at runtime with `MediaRecorder.isTypeSupported`. Bitrate around 32 kbps, so 3 minutes ≈ 0.7–1.5 MB.

**Scam type** (single-select chips, optional, shown in Step 3 to keep Step 1 clean):
UPI / payment · Bank or OTP call · "Digital arrest" / fake police · Job offer · Investment / trading app · Loan app · Online shopping · Lottery / prize · MLM / chit / scheme · Romance / friendship · Fake product / service · Other.

### 7.3 Step 2 — About you
- **Anonymous toggle**, ON by default. When ON, the name field is hidden, with the line *"We won't show your name anywhere."*
- **Mobile number** (required when Anonymous is OFF, optional when ON; Indian 10-digit plus +91 or international): *"Add your number if you want a chance at the prize — we'll only call winners."*
- **Name** (optional, shown when Anonymous is OFF)
- **Place**: town/city (optional, free text with a Tamil Nadu district suggestion list)
- **Age range** (optional chips): under 25 · 25–40 · 40–60 · 60+. Useful for content angles. Can be dropped if it hurts conversion.

### 7.4 Step 3 — Send
- Scam type chips (from 7.2)
- **Consent 1 (required):** *I agree that Aspire Ubuntu Films can read my story and contact me if I give my number.*
- **Consent 2 (optional):** *You may use my story (without my name) in the film's promotions.*
- Links: Prize terms · Privacy
- **Submit** button with a clear loading state ("Sending your story…"). Voice uploads show progress.

### 7.5 Thank you
- *"Thank you. Your story is with us."* plus a short story ID (e.g. `SSS-7K2Q`)
- **Share** buttons: WhatsApp (pre-filled Tamil/English text with #SSS and the link), X, copy link
- *"Know someone with a story? Send them this."*
- **Safety strip:** *"Lost money just now? Call 1930 or report at cybercrime.gov.in."*

### 7.6 Safety strip (site-wide footer, small)
- National Cyber Crime Helpline **1930** and **cybercrime.gov.in**.
- Copy rule: never ask for OTPs, PINs, card or bank numbers. The form shows the hint *"Don't include OTPs, passwords or account numbers in your story."*
- If a text story contains digit runs that look like card/account numbers (12–19 digits), mask them before saving.

### 7.7 Language
- Tamil default, with a toggle (தமிழ் / EN) in the header. Remembered in `localStorage`.
- All UI strings come from one dictionary file (`ta`, `en`).
- The story language is auto-detected after transcription (`ta`, `en`, mixed).

---

## 8. Transcription (free, Tamil + English)

**Primary: Groq Speech-to-Text (Whisper Large v3).**
- Groq has a no-card free plan for Whisper Large V3 and V3 Turbo, limited by rate limits.
- Free tier file size limit is 25 MB, far above our 1–2 MB clips.
- Groq also has a **translations** endpoint that turns audio into English text. Use it to fill a `transcript_en` column so the English-speaking team can read Tamil stories.
- Use `whisper-large-v3` (better for Tamil) rather than turbo. Send `language` only if the user picked one; otherwise let Whisper detect it.
- Free-tier rate limits change. Check the Limits page in the Groq console before launch and size the campaign against it.

**Fallback: Gemini API.** Gemini's API transcribes audio files with its *gemini-3.5-transcribe* model. Use it only if Groq fails repeatedly or limits are hit. Check its current free-tier terms before relying on it, because paid usage costs about $0.005 per minute.

**Resilience (important):** transcription must **never block a submission**.
1. The story is saved to the Sheet and Drive first, with `transcription_status = pending`.
2. Transcription runs right after. On success the row is updated to `done`.
3. A time-driven Apps Script job retries `pending`/`failed` rows every 15 minutes, up to 3 times.

**Known quality limits:** Whisper handles Tamil reasonably, but Tanglish (mixed speech), heavy dialects and noisy audio will have errors. The original audio is always kept, so the transcript is only a reading aid and the team listens to shortlisted stories.

---

## 9. Data: Google Sheet + Drive (no database)

### Architecture

```
Browser ──(multipart: fields + audio ≤ 4 MB)──▶ Vercel route /api/submit
   │                                               │ 1 verify Turnstile + honeypot + rate limit
   │                                               │ 2 validate + sanitise + mask numbers
   │                                               │ 3 POST to Apps Script web app (shared secret)
   │                                               ▼
   │                                  Google Apps Script (runs as owner account)
   │                                     • save audio → Drive folder "SSS Voice Notes"
   │                                     • append row → Sheet "Submissions"
   │                                     • return submission_id
   │                                               │
   │                          /api/submit then calls Groq → transcript + English
   │                                               │ 4 POST update to Apps Script (row by id)
   ◀──────────── { ok, id } ───────────────────────┘
```

**Why Apps Script instead of a Google service account:** a service account has no Drive storage of its own, so it can't save audio to a normal Drive without a Workspace Shared Drive. An Apps Script web app deployed *"Execute as: me"* writes into the owner's own Drive and Sheet for free, with no keys in the browser.

**Body size:** Vercel Functions cap request bodies at 4.5 MB by default. With a 3-minute cap at ~32 kbps, recordings stay around 1–1.5 MB. Uploaded files are capped at 4 MB on the client and on the server.

### Sheet: `Submissions` (one row per story)

| Column | Notes |
|---|---|
| `submitted_at` | IST timestamp |
| `id` | `SSS-XXXX` short ID |
| `mode` | `text` / `voice` / `upload` |
| `ui_lang` | `ta` / `en` (site language) |
| `anonymous` | TRUE/FALSE |
| `name` | blank if anonymous |
| `mobile` | normalised E.164; required unless anonymous |
| `place` | free text |
| `age_range` | optional |
| `scam_type` | chip value |
| `story_text` | written story (masked) |
| `audio_url` | Drive file link (restricted to owner) |
| `audio_seconds` | duration |
| `transcript` | original-language transcript |
| `transcript_en` | English translation |
| `detected_lang` | `ta` / `en` / `mixed` |
| `transcription_status` | `n/a` / `pending` / `done` / `failed` |
| `consent_contact` | TRUE (required) |
| `consent_promo` | TRUE/FALSE |
| `source` | utm_source / referrer |
| `user_agent` | short |
| `review_status` | team-managed: `new` / `read` / `shortlist` / `winner` / `reject` |
| `team_notes` | team-managed |

Second tab **`Stats`**: total count, by mode, by scam type (formulas), plus the cached public counter.

**Access:** the Sheet and Drive folder are shared only with named team members. The Drive folder is **never** "anyone with the link".

---

## 10. Spam, abuse and safety

- **Cloudflare Turnstile** (free, invisible mode) on submit, verified server-side.
- Hidden honeypot field plus a minimum time-on-form (≥ 8 s).
- Per-IP rate limit: 5 submissions per hour (in-memory plus a hash check in Apps Script; Upstash free tier is optional).
- Server-side limits: text ≤ 5,000 chars, audio ≤ 4 MB and ≤ 200 s, allowed MIME types only.
- Mask card/account-number-like digit runs before saving.
- **Moderation:** nothing is published automatically. Stories may name real people or businesses, so the team reviews everything before any public use, and published versions remove names of third parties.

---

## 11. Legal and privacy (needs client/legal sign-off)

- Collecting names, phone numbers and voice recordings is personal data under India's Digital Personal Data Protection Act, 2023. Keep a short **Privacy** page covering what is collected, why, who sees it, how long it is kept, and how to ask for deletion (email/WhatsApp contact).
- **Prize terms** page: eligibility, how winners are chosen (editorial selection by the team, not random, so it isn't a lottery), dates, what the prize is, no cash value, travel not included (if true), the organiser's right to change the event.
- Consent text as in 7.4. Store consents with the row.
- Retention: delete audio and personal fields a set time after the campaign (e.g. 6 months) unless the person gave promo consent.
- I am not a lawyer. Please have the privacy page and prize terms reviewed before launch.

---

## 12. Design direction

### Concept: "The Con"
*Sathuranga Vettai* means "chess hunt": the con artist plays people like pieces. The site turns that around: **you tell how the game was played on you**, and that warning is your move.

- **Minimal and elegant**, not noisy. Most of the screen is calm so the form feels safe.
- **Chess as the system:** an ivory and ink chequer used very sparingly (one strip, the progress indicator, the loader). The three steps are three chess moves: ♙ → ♘ → ♔.
- **The "con" tell:** small, deliberate details that feel slightly *off*, like a fake ₹ note watermark or a "too good to be true" stamp on the prize line. They are playful nods, never distracting from the form.
- Use the client's images (film stills, posters, dialogue cards) in the hero and in one dialogue strip.

### Design system

| Token | Value | Use |
|---|---|---|
| `--ink` | `#111111` | text, dark sections |
| `--ivory` | `#F5F0E6` | page background |
| `--board` | `#E6DCC8` | chequer, cards |
| `--rupee` | `#1F6F5C` | primary buttons, success (money-green, the con's bait) |
| `--alert` | `#C8372D` | recording dot, errors, "scam" stamp |
| `--muted` | `#6B655B` | helper text |

**Type:**
- Tamil: **Noto Serif Tamil** (headlines) + **Noto Sans Tamil** (UI/body)
- English: **Playfair Display** or **Fraunces** (headlines) + **Inter Tight** or **Manrope** (UI/body)
- Sizes: H1 40/56 px (mobile/desktop), body 17 px, minimum 15 px. Tamil line-height 1.6+ so glyphs never clip.

**Components:** big-tap buttons (≥ 52 px high), segmented Write/Record switch, record button with live waveform, chip selector, toggle, step indicator (♙♘♔), toast, share sheet.

### Copy hierarchy (conversion first)
1. **Hook** (emotion): *Ever been conned?*
2. **Permission** (safety): *Anonymous. No judgement. It happens to everyone.*
3. **Reward** (prize): *Best stories get a personal invite.*
4. **Action** (2 buttons)
5. **Proof** (counter, film association)
6. Everything else (how it works, FAQ, terms) lives **below** the fold.

### Motion
- One orchestrated page-load sequence: headline words rise, the chess pawn slides into place, buttons fade up.
- Micro-interactions: record button pulse while recording, live waveform bars, chip "snap", step transition as a chess move, confetti of chess pieces on success (subtle), magnetic primary buttons on desktop.
- Use **GSAP** for the site's motion. **HyperFrames** is an HTML-to-video framework, so it fits the **social posts**: rendering the film-dialogue cards into short vertical videos that drive traffic to the site, rather than the site itself.
- Respect `prefers-reduced-motion`. Keep total JS small. The form must work before animations load.

### Performance and accessibility
- Lighthouse mobile: Performance ≥ 90, Accessibility ≥ 95.
- LCP < 2.5 s on 4G. Images in AVIF/WebP via `next/image`.
- Every control is labelled, focus is visible, and recording state is announced to screen readers.

---

## 13. Open questions for the client

1. **Prize:** special show of the March release, the event on the 28th, or both? Which month and year is "the 28th"?
2. **Title:** can the site say "Sathuranga Vettai 2", or must it stay "the Sathuranga Vettai sequel" until the title is announced?
3. **Campaign dates:** start, last date for entries, winner announcement date.
4. **How many winners**, and who picks them?
5. **Dialogue posts:** which dialogues, and do we have rights to use film stills on the site? Please send the images.
6. **Contact for deletion requests** (email/WhatsApp) for the privacy page.
7. **Google account** that will own the Sheet, Drive folder and Apps Script (ideally a campaign/company account, not a personal one).
8. Should stories also be accepted by **WhatsApp** (forward a voice note to a number)? This could double voice submissions, but needs the WhatsApp Business API, which is not free.

---

## 14. Later (v2 ideas)
- Moderated **public story wall** (anonymised quotes on chessboard cards), which builds social proof.
- Auto-generated **story cards** for Instagram from shortlisted stories (with promo consent).
- Weekly "Scam of the week" reels rendered with HyperFrames from shortlisted stories.
- WhatsApp intake.

---

## 15. Launch checklist
- [ ] Client decisions in §13 answered
- [ ] Google Sheet, Drive folder and Apps Script created under the campaign account; script deployed as web app
- [ ] Groq API key created; free-tier limits checked
- [ ] Turnstile site created for shareyourscamstory.com
- [ ] Env vars set in Vercel; domain connected
- [ ] Privacy + prize terms reviewed
- [ ] Tested on: Android Chrome, iOS Safari, desktop Chrome/Safari/Firefox; mic allowed and denied; WhatsApp `.opus` upload; slow 3G
- [ ] 20 test submissions (text/voice/upload × ta/en) verified in Sheet, Drive and transcripts
- [ ] Analytics events firing
