# Claude Code — design handoff for shareyourscamstory.com

## 1. Put these files in your project folder first

```
shareyourscamstory/
├─ PRD-Share-Your-Scam-Story.md
├─ Claude-Code-Prompt-Share-Your-Scam-Story.md
├─ Claude-in-Chrome-Prompt-Connect-Google-Sheet.md   (has the final Code.gs)
└─ design/
   └─ reference.html        ← rename Share-Your-Scam-Story-Design-v2.html to this
```

Open the folder in your terminal, run `claude`, and paste the prompt below.

---

## 2. Prompt to paste

Build **shareyourscamstory.com** as described in `Claude-Code-Prompt-Share-Your-Scam-Story.md` and `PRD-Share-Your-Scam-Story.md`.

**The approved visual design is `design/reference.html`.** It is a working single-file prototype that the client has signed off. Treat it as the source of truth for **look, layout, copy and motion**. Where it differs from the PRD's §12 design section or the build prompt's "Design system" section (colours, fonts, the board illustration, the "NOT A SCAM" stamp), **the reference wins**. The PRD still decides data, backend, validation and security.

Open `design/reference.html` in a browser first, and read its source before writing any components.

### What to carry over exactly
1. **Design tokens** from its `:root`, into `src/styles/tokens.css`. That means `--concrete --concrete-2 --ink --suit --parch --parch-2 --paper --muted --line --alert --ok`. Don't use the PRD's ivory/rupee-green palette.
2. **Fonts:** Noto Sans Tamil (400/700/900) and Manrope (400/700/800) via `next/font/google`. Drop Fraunces and Noto Serif Tamil.
3. **Every UI string** from the `T` object in its script (`ta` and `en`), copied into `src/lib/i18n.ts` **word for word**, keys included. Do not rewrite, shorten or translate any Tamil text. The Tamil site uses **சம்பவம்** (not கதை), except the form heading, which intentionally says *"நீங்கள் ஸ்கேம் செய்யப்பட்ட கதையை எங்களிடம் சொல்லுங்கள்"*. Remove the `preview` string (the "design preview" bar) in production.
4. **Page structure and order:** header with language toggle → hero (spaced lowercase kicker, headline with the **காந்தி பாபு tile lettering**, lead, black prize box, two CTAs, trust row, the tilted *"ஏங்க... இது Scam இல்லை! 😄"* stamp, and on the right the **four notification cards**: lottery mail, parcel mail, OTP call with Decline/Accept, brick delivery) → black sequel band → form section on suit black → how it works → dialogue cards → FAQ → footer with 1930 / cybercrime.gov.in.
5. **The form:** the 3 steps (♙ சம்பவம் / ♘ நீங்கள் / ♔ அனுப்பு), with the option order **எழுத்து வடிவில் | குரல் வடிவில் | Attachmentஆக** and **Write selected by default**. The hero's Record CTA opens the form with Voice selected; its Write CTA opens with Write selected.
6. **Recorder behaviour** as in the prototype: tap to start, tap to stop, pause/resume, 10 s minimum, 180 s auto-stop, playback, a two-tap "Re-record" confirm (no browser dialogs), live 32-bar waveform in ink/parch, and rotating prompt cue every 20 s.
7. **The tile component:** split the Tamil name into grapheme clusters exactly as given in `T.ta.tiles` (`["கா","ந்","தி"],["பா","பு"]`). Never split Tamil with `.split('')`. Tiles alternate parch/ink, with a small chess glyph in every third tile. They are `aria-hidden`, with a visually hidden text copy of the name for screen readers.
8. **Concrete grain background** (`.grain` SVG noise), the hero gradient from concrete into suit black, and the parchment panel shadow.
9. **Motion** from the prototype's GSAP timeline, rebuilt in a `useGSAP` hook or `useEffect` on the client: the kicker letter-spacing settle, tiles flipping in (`rotateY`), the notifications arriving one by one with a small shake, the red "SCAM" stamps, the ringing call icon, the stamp slam, the chess-piece burst on success, magnetic buttons (mouse only), and step changes. Everything is off under `prefers-reduced-motion`. **Never put a CSS `transition` on a property GSAP animates on the same element.**

### What to replace from the prototype
- The fake submit `setTimeout` → the real `/api/submit` flow with the provided `Code.gs` contract.
- The "Cloudflare Turnstile · verified" placeholder → the real Turnstile widget (invisible/managed mode, styled to sit in the same spot).
- `track()` → Vercel Analytics custom events (same event names).
- Dialogue card placeholders → read from `src/content/dialogues.ts` (an array of `{ ta, en, image? }`) so I can add the client's Part 1 dialogues and images later without touching components. Image slots: `public/images/dialogue-1.webp` … `dialogue-3.webp`, and an optional `public/images/hero.webp`.
- Keep the draft autosave (text + details in `localStorage`), but store the language preference under the same key, `sss-lang`.

### Check your work
- Run the app and compare it side by side with `design/reference.html` at **390 px** and **1440 px** widths, in **both languages**. Fix every visible difference in spacing, sizes, colours and line breaks. Tamil text must never be clipped at the top or bottom.
- Run the test matrix from the build prompt (text ta/en, voice webm/mp4, `.opus` upload, oversize file, mic denied, Turnstile fail, Apps Script down, Groq down).
- Lighthouse mobile: performance ≥ 90, accessibility ≥ 95.

Work in the order from the build prompt. Start by showing me the landing page with tokens, fonts, tiles and notifications in place, then continue. Commit after each step.
