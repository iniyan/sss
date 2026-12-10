# Apps Script backend: setup

The site stores every story in a Google Sheet and every voice note in a private
Google Drive folder, through a small Apps Script web app (`Code.gs`). No database.

Do this with the **campaign Google account** that should own the data (ideally a
company account, not a personal one: PRD §13.7). It takes about 15 minutes.

---

## 1. Create the Sheet

1. Go to <https://sheets.new>.
2. Rename it **SSS Submissions** (top-left).
3. Copy the id from the address bar: `https://docs.google.com/spreadsheets/d/`**`THIS_PART`**`/edit`.
   This is your `SHEET_ID`.

You don't need to add any columns. `setup()` does that.

## 2. Create the Drive folder

1. Go to <https://drive.google.com> → **New → New folder** → name it **SSS Voice Notes**.
2. Open the folder and copy the id from the address bar:
   `https://drive.google.com/drive/folders/`**`THIS_PART`**. This is your `FOLDER_ID`.
3. Leave sharing as **Restricted**. Never set it to "Anyone with the link".
   Share it (and the Sheet) only with named team members.

## 3. Create the script

1. In the Sheet: **Extensions → Apps Script**. A new tab opens.
2. Rename the project (top-left) to **SSS backend**.
3. Delete everything in `Code.gs` and paste the whole of `apps-script/Code.gs` from this repo.
4. Click **💾 Save** (or Ctrl/Cmd + S).

## 4. Set Script Properties

1. In the Apps Script editor: **⚙ Project Settings** (left sidebar).
2. Scroll to **Script Properties** → **Add script property**, and add these four:

| Property | Value |
|---|---|
| `SECRET` | A long random string. Generate one with `openssl rand -hex 32`. The **same value** goes into Vercel as `APPS_SCRIPT_SECRET`. |
| `SHEET_ID` | From step 1 |
| `FOLDER_ID` | From step 2 |
| `GROQ_API_KEY` | Your Groq key (same as in Vercel). Used by the 15-minute retry job. |

3. Click **Save script properties**.

## 5. Run `setup()`

1. Back in **< > Editor**, pick **`setup`** in the function dropdown next to ▶ Run.
2. Click **▶ Run**.
3. The first time, Google asks for permission:
   **Review permissions** → choose the campaign account → **Advanced** →
   **Go to SSS backend (unsafe)** → **Allow**. ("Unsafe" only means Google hasn't
   reviewed your own script.)
4. The run should finish with no error. In the Sheet you'll now see:
   - **Submissions**: the header row (bold, frozen), a `review_status` dropdown,
     and row colours: shortlist = green, winner = gold, reject = grey text.
     The last two columns, `retries` and `audio_file_id`, are hidden.
   - **Stats**: totals by mode, with a mobile number, shortlisted and failed
     transcriptions, plus a count by scam type.
5. Optional: run **`testCreate`**. It adds one test row; delete it afterwards.

## 6. Deploy as a web app

1. **Deploy → New deployment**.
2. ⚙ next to "Select type" → **Web app**.
3. Description: `SSS v1`.
4. **Execute as: Me** (the campaign account).
5. **Who has access: Anyone**. This is needed because Vercel calls it without a
   Google login. The `SECRET` protects it: any request without the right secret
   gets `{ "ok": false }` and nothing else. (On a Google Workspace account, an
   admin may have disabled "Anyone" access; if the option is missing, ask them
   to allow it for this script.)
6. **Deploy**, then copy the **Web app URL** (ends in `/exec`).

## 7. Connect Vercel

In Vercel → your project → **Settings → Environment Variables**, set:

| Variable | Value |
|---|---|
| `APPS_SCRIPT_URL` | The `/exec` URL from step 6 |
| `APPS_SCRIPT_SECRET` | The same `SECRET` as step 4 |

Redeploy the site so it picks them up.

## 8. Run `installTriggers()`

1. In the editor, pick **`installTriggers`** and click **▶ Run**.
2. Check **⏰ Triggers** (left sidebar): `retryPending` should run every 15 minutes.

`retryPending()` re-transcribes voice notes whose status is `pending` (older than
5 minutes, so it doesn't race the site) or `failed`, up to 10 rows per run and at
most 3 times each. It finds each row by its `id` before writing, so sorting the
sheet while it runs is safe. The count is in the hidden `retries` column.

The script also limits each visitor to 5 stories an hour across all Vercel
instances, using the salted `ip_hash` the site sends (never the raw IP).

## 9. Test

1. Submit a written story and a voice note on the site.
2. Check: a new row each, the voice note in **SSS Voice Notes** named
   `SSS-XXXX_<date>-<time>.<ext>`, and within a minute `transcription_status = done`
   with `transcript` and `transcript_en` filled.

---

## Updating the script later

Edit `Code.gs`, save, then **Deploy → Manage deployments → ✏ (edit) → Version: New version → Deploy**.
The `/exec` URL stays the same. (Saving alone does **not** update the live web app.)

## Working in the Sheet

- `review_status`: `new` → `read` → `shortlist` / `winner` / `reject`. Use the dropdown.
- `team_notes`: free text for the team.
- Don't rename, reorder or delete columns: the script writes by position.
  Add your own columns **after** the hidden `audio_file_id` column if you need more.
- Sorting and filtering rows is fine.
- Don't edit `id`: it's how the site updates transcripts.

## Troubleshooting

| Symptom | Fix |
|---|---|
| Site says "We couldn't save your story" | Check `APPS_SCRIPT_URL` / `APPS_SCRIPT_SECRET` in Vercel match, and that the deployment is **Anyone** access. Open **Executions** in Apps Script for errors. |
| `Cannot read properties of null` in Executions | The sheet tab isn't named **Submissions**: run `setup()` once from the editor. |
| Rows stay `pending` | Check `GROQ_API_KEY` in Script Properties and Vercel; check Groq's rate limits. The original audio is always saved. |
| `.aac` uploads stay `failed` | Raw AAC isn't on Groq's list of formats. The audio is saved; the team can listen to it in Drive. |
| You changed the code but nothing happened | Deploy a **new version** (see above). |

## Data retention

PRD §11: delete audio and personal fields a set time after the campaign (e.g. 6
months) unless the person gave promo consent. Do this by filtering on
`consent_promo = FALSE`, clearing `name`, `mobile`, `place`, and deleting the
matching files in the Drive folder.
