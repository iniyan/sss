/**
 * Share Your Scam Story (#SSS): Google Apps Script backend.
 *
 * The Vercel route /api/submit is the only caller. It POSTs JSON with a shared
 * secret; this script writes one row per story to the "Submissions" sheet and
 * saves voice notes to a private Drive folder. It runs as the owner account
 * ("Execute as: Me"), so files land in the owner's Drive, never public.
 *
 * Script Properties (Project Settings → Script Properties):
 *   SECRET        same long random string as APPS_SCRIPT_SECRET in Vercel
 *   SHEET_ID      the spreadsheet id (from its URL: /d/<SHEET_ID>/edit)
 *   FOLDER_ID     the Drive folder id for voice notes (from its URL: /folders/<FOLDER_ID>)
 *   GROQ_API_KEY  used by retryPending() to re-transcribe failed voice notes
 *
 * Run once from the editor: setup(), then installTriggers(). See README.md.
 */

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

var SHEET_NAME = 'Submissions';
var STATS_NAME = 'Stats';
var TZ = 'Asia/Kolkata';

/** PRD §9 columns, in this exact order. `retries` is an extra hidden column. */
var COLUMNS = [
  'submitted_at', 'id', 'mode', 'ui_lang', 'anonymous', 'name', 'mobile', 'place',
  'age_range', 'scam_type', 'story_text', 'audio_url', 'audio_seconds', 'transcript',
  'transcript_en', 'detected_lang', 'transcription_status', 'consent_contact',
  'consent_promo', 'source', 'user_agent', 'review_status', 'team_notes', 'retries'
];
var COL = {};
COLUMNS.forEach(function (name, i) { COL[name] = i + 1; });

var REVIEW_STATUSES = ['new', 'read', 'shortlist', 'winner', 'reject'];
var MODES = ['text', 'voice', 'upload'];
var SCAM_TYPES = ['upi', 'bank_otp', 'digital_arrest', 'job', 'investment', 'loan_app',
  'shopping', 'lottery', 'parcel_customs', 'mlm', 'romance', 'other'];

/** Same alphabet as src/lib/id.ts (no 0/O, 1/I/L, 5/S, 8/B, Z). Keep in sync. */
var ID_ALPHABET = '234679ACDEFGHJKMNPQRTUVWXY';

var RATE_LIMIT_PER_HOUR = 5;
var MAX_RETRIES = 3;
var CELL_LIMIT = 49000; // Sheets allows 50,000 characters per cell
var GROQ_BASE = 'https://api.groq.com/openai/v1/audio/';
var GROQ_MODEL = 'whisper-large-v3';

function props_() {
  return PropertiesService.getScriptProperties();
}

function sheet_() {
  var ss = SpreadsheetApp.openById(props_().getProperty('SHEET_ID'));
  var sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) throw new Error('Run setup() first: sheet "' + SHEET_NAME + '" not found');
  return sh;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// ---------------------------------------------------------------------------
// Web app entry points
// ---------------------------------------------------------------------------

function doGet() {
  return json_({ ok: false });
}

function doPost(e) {
  var body;
  try {
    body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  } catch (err) {
    return json_({ ok: false });
  }

  // Reject anything without the shared secret, with no details.
  var secret = props_().getProperty('SECRET');
  if (!secret || typeof body.secret !== 'string' || !safeEquals_(body.secret, secret)) {
    return json_({ ok: false });
  }

  try {
    switch (body.action) {
      case 'create': return json_(create_(body));
      case 'update': return json_(update_(body));
      case 'count': return json_({ ok: true, count: count_() });
      default: return json_({ ok: false });
    }
  } catch (err) {
    console.error(body.action + ' failed: ' + (err && err.stack || err));
    return json_({ ok: false, error: 'server' });
  }
}

/** Compare without returning early, so timing doesn't reveal the secret. */
function safeEquals_(a, b) {
  if (a.length !== b.length) return false;
  var diff = 0;
  for (var i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

// ---------------------------------------------------------------------------
// create
// ---------------------------------------------------------------------------

function create_(body) {
  var f = body.fields || {};

  // Second rate-limit check, shared across all Vercel instances (salted IP hash only).
  if (body.ip_hash && rateLimited_(String(body.ip_hash))) {
    return { ok: false, error: 'rate_limited' };
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    var sh = sheet_();
    var id = uniqueId_(sh);
    var now = new Date();

    // Save the voice note first, so the row never points at a missing file.
    var audioUrl = '';
    if (body.audio && body.audio.base64) {
      audioUrl = saveAudio_(id, now, body.audio);
    }

    var hasAudio = !!audioUrl;
    var row = {
      submitted_at: now,
      id: id,
      mode: pick_(f.mode, MODES, 'text'),
      ui_lang: f.ui_lang === 'en' ? 'en' : 'ta',
      anonymous: f.anonymous === true,
      name: f.anonymous === true ? '' : text_(f.name, 80),
      mobile: text_(f.mobile, 20),
      place: text_(f.place, 80),
      age_range: text_(f.age_range, 20),
      scam_type: f.scam_type ? pick_(f.scam_type, SCAM_TYPES, 'other') : '',
      story_text: text_(f.story_text, 5000),
      audio_url: audioUrl,
      audio_seconds: typeof f.audio_seconds === 'number' ? f.audio_seconds : '',
      transcript: '',
      transcript_en: '',
      detected_lang: text_(f.detected_lang, 10),
      transcription_status: hasAudio ? 'pending' : 'n/a',
      consent_contact: f.consent_contact === true,
      consent_promo: f.consent_promo === true,
      source: text_(f.source, 200),
      user_agent: text_(f.user_agent, 120),
      review_status: 'new',
      team_notes: '',
      retries: 0
    };

    sh.appendRow(COLUMNS.map(function (c) { return row[c]; }));
    var rowNumber = sh.getLastRow();
    SpreadsheetApp.flush();
    CacheService.getScriptCache().remove('count');
    return { ok: true, id: id, row: rowNumber, audioUrl: audioUrl };
  } finally {
    lock.releaseLock();
  }
}

function rateLimited_(hash) {
  var cache = CacheService.getScriptCache();
  var key = 'rl_' + hash.slice(0, 40);
  var n = Number(cache.get(key) || 0);
  if (n >= RATE_LIMIT_PER_HOUR) return true;
  cache.put(key, String(n + 1), 3600);
  return false;
}

/** SSS-XXXX, unique within the sheet. */
function uniqueId_(sh) {
  var last = sh.getLastRow();
  var existing = {};
  if (last > 1) {
    sh.getRange(2, COL.id, last - 1, 1).getValues().forEach(function (r) { existing[r[0]] = true; });
  }
  for (var tries = 0; tries < 50; tries++) {
    var id = 'SSS-';
    for (var i = 0; i < 4; i++) id += ID_ALPHABET.charAt(Math.floor(Math.random() * ID_ALPHABET.length));
    if (!existing[id]) return id;
  }
  throw new Error('Could not generate a unique id');
}

/** Decode base64 → private file in FOLDER_ID named SSS-XXXX_<timestamp>.<ext>. Never shared. */
function saveAudio_(id, when, audio) {
  var ext = String(audio.filename || '').split('.').pop().toLowerCase().replace(/[^a-z0-9]/g, '') || 'webm';
  var mime = /^audio\/[a-z0-9.+-]+$/.test(audio.mimeType || '') ? audio.mimeType : 'application/octet-stream';
  var stamp = Utilities.formatDate(when, TZ, 'yyyyMMdd-HHmmss');
  var blob = Utilities.newBlob(Utilities.base64Decode(audio.base64), mime, id + '_' + stamp + '.' + ext);
  var folder = DriveApp.getFolderById(props_().getProperty('FOLDER_ID'));
  var file = folder.createFile(blob);
  return file.getUrl();
}

function pick_(v, allowed, fallback) {
  return allowed.indexOf(v) >= 0 ? v : fallback;
}

/**
 * Clean user text for a cell. Values that start with = + - @ would be read as
 * formulas (and "+91…" as a number), so they get a leading apostrophe.
 */
function text_(v, max) {
  var s = String(v == null ? '' : v).slice(0, max);
  return /^[=+\-@\t\r]/.test(s) ? "'" + s : s;
}

// ---------------------------------------------------------------------------
// update / count
// ---------------------------------------------------------------------------

function findRow_(sh, id) {
  if (!/^SSS-[A-Z0-9]{4}$/.test(String(id))) return 0;
  var hit = sh.getRange(2, COL.id, Math.max(1, sh.getLastRow() - 1), 1)
    .createTextFinder(String(id)).matchEntireCell(true).findNext();
  return hit ? hit.getRow() : 0;
}

function update_(body) {
  var sh = sheet_();
  var row = findRow_(sh, body.id);
  if (!row) return { ok: false };
  writeTranscript_(sh, row, body);
  return { ok: true };
}

function writeTranscript_(sh, row, t) {
  if (t.status === 'done') {
    sh.getRange(row, COL.transcript, 1, 4).setValues([[
      text_(t.transcript, CELL_LIMIT),
      text_(t.transcript_en, CELL_LIMIT),
      text_(t.detected_lang, 10),
      'done'
    ]]);
  } else {
    sh.getRange(row, COL.transcription_status).setValue('failed');
  }
}

function count_() {
  var cache = CacheService.getScriptCache();
  var cached = cache.get('count');
  if (cached) return Number(cached);
  var n = Math.max(0, sheet_().getLastRow() - 1);
  cache.put('count', String(n), 300);
  return n;
}

// ---------------------------------------------------------------------------
// Retry job (time-driven trigger, every 15 minutes)
// ---------------------------------------------------------------------------

/**
 * Re-transcribes rows whose status is `pending` or `failed` and `retries < 3`.
 * `pending` rows younger than 5 minutes are skipped: Vercel may still be on them.
 */
function retryPending() {
  var key = props_().getProperty('GROQ_API_KEY');
  if (!key) { console.warn('GROQ_API_KEY not set: skipping'); return; }
  var started = Date.now();
  var sh = sheet_();
  var last = sh.getLastRow();
  if (last < 2) return;
  var data = sh.getRange(2, 1, last - 1, COLUMNS.length).getValues();

  for (var i = 0; i < data.length; i++) {
    if (Date.now() - started > 4.5 * 60 * 1000) break; // stay inside the 6-minute limit
    var r = data[i];
    var status = r[COL.transcription_status - 1];
    var retries = Number(r[COL.retries - 1] || 0);
    var url = r[COL.audio_url - 1];
    if ((status !== 'pending' && status !== 'failed') || retries >= MAX_RETRIES || !url) continue;
    var submitted = r[COL.submitted_at - 1];
    if (status === 'pending' && submitted instanceof Date && Date.now() - submitted.getTime() < 5 * 60 * 1000) continue;

    // Re-find the row by id before each write: the team may sort or delete rows
    // while this loop runs, so the snapshot's row numbers can go stale.
    var id = r[COL.id - 1];
    var rowNumber = findRow_(sh, id);
    if (!rowNumber) continue;
    sh.getRange(rowNumber, COL.retries).setValue(retries + 1);
    try {
      var file = DriveApp.getFileById(fileIdFromUrl_(url));
      var blob = file.getBlob();
      var ext = file.getName().split('.').pop().toLowerCase();
      var t = groq_('transcriptions', blob, ext, key, 'verbose_json');
      var text = String(t.text || '').trim();
      var lang = langCode_(t.language, text);
      var en = lang === 'en' ? text : String(groq_('translations', blob, ext, key, 'json').text || '').trim();
      rowNumber = findRow_(sh, id);
      if (rowNumber) writeTranscript_(sh, rowNumber, { status: 'done', transcript: text, transcript_en: en, detected_lang: lang });
    } catch (err) {
      console.error('retry ' + id + ': ' + err);
      rowNumber = findRow_(sh, id);
      if (rowNumber) sh.getRange(rowNumber, COL.transcription_status).setValue('failed');
    }
  }
}

function fileIdFromUrl_(url) {
  var m = String(url).match(/\/d\/([A-Za-z0-9_-]+)/) || String(url).match(/[?&]id=([A-Za-z0-9_-]+)/);
  if (!m) throw new Error('Bad Drive URL: ' + url);
  return m[1];
}

function groq_(endpoint, blob, ext, key, format) {
  var name = 'audio.' + (ext === 'oga' ? 'ogg' : ext);
  var res = UrlFetchApp.fetch(GROQ_BASE + endpoint, {
    method: 'post',
    headers: { Authorization: 'Bearer ' + key },
    payload: {
      file: blob.copyBlob().setName(name),
      model: GROQ_MODEL,
      response_format: format,
      temperature: '0'
    },
    muteHttpExceptions: true
  });
  if (res.getResponseCode() !== 200) {
    throw new Error('Groq ' + endpoint + ' HTTP ' + res.getResponseCode() + ': ' + res.getContentText().slice(0, 200));
  }
  return JSON.parse(res.getContentText());
}

/** Same mapping as src/lib/groq.ts langCode(). */
function langCode_(language, text) {
  var l = String(language || '').toLowerCase();
  var latin = (text.match(/[A-Za-z]/g) || []).length;
  var tamil = (text.match(/[஀-௿]/g) || []).length;
  if (l === 'english' || l === 'en') return tamil > latin * 0.15 ? 'mixed' : 'en';
  if (l === 'tamil' || l === 'ta') return latin > (tamil + latin) * 0.2 ? 'mixed' : 'ta';
  return l ? 'mixed' : '';
}

// ---------------------------------------------------------------------------
// One-time setup (run from the editor)
// ---------------------------------------------------------------------------

function setup() {
  var p = props_();
  ['SECRET', 'SHEET_ID', 'FOLDER_ID'].forEach(function (k) {
    if (!p.getProperty(k)) throw new Error('Set the Script Property ' + k + ' first');
  });
  var ss = SpreadsheetApp.openById(p.getProperty('SHEET_ID'));
  ss.setSpreadsheetTimeZone(TZ);

  // Submissions
  var sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME, 0);
  sh.getRange(1, 1, 1, COLUMNS.length).setValues([COLUMNS])
    .setFontWeight('bold').setBackground('#111111').setFontColor('#F5F0E6');
  sh.setFrozenRows(1);
  sh.setFrozenColumns(2);
  if (sh.getMaxColumns() > COLUMNS.length) sh.deleteColumns(COLUMNS.length + 1, sh.getMaxColumns() - COLUMNS.length);
  sh.hideColumns(COL.retries);

  var body = function (col) { return sh.getRange(2, col, sh.getMaxRows() - 1, 1); };
  body(COL.submitted_at).setNumberFormat('yyyy-mm-dd hh:mm:ss');
  body(COL.mobile).setNumberFormat('@'); // keep +91… as text
  [COL.story_text, COL.transcript, COL.transcript_en].forEach(function (c) {
    sh.setColumnWidth(c, 360);
    body(c).setWrap(true).setVerticalAlignment('top');
  });
  sh.setColumnWidth(COL.submitted_at, 150);
  sh.setColumnWidth(COL.team_notes, 240);

  // review_status: dropdown
  body(COL.review_status).setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(REVIEW_STATUSES, true).setAllowInvalid(false).build()
  );

  // Whole-row colours by review_status: shortlist = green, winner = gold, reject = grey.
  var rowsRange = sh.getRange(2, 1, sh.getMaxRows() - 1, COLUMNS.length);
  var v = columnLetter_(COL.review_status);
  var rule = function (value, bg, fg) {
    return SpreadsheetApp.newConditionalFormatRule()
      .whenFormulaSatisfied('=$' + v + '2="' + value + '"')
      .setBackground(bg).setFontColor(fg).setRanges([rowsRange]).build();
  };
  sh.setConditionalFormatRules([
    rule('winner', '#F4D35E', '#111111'),
    rule('shortlist', '#CDE8DD', '#0F3D32'),
    rule('reject', '#E4E2DE', '#8A857C')
  ]);

  buildStats_(ss);
  console.log('Setup done.');
}

function buildStats_(ss) {
  var st = ss.getSheetByName(STATS_NAME) || ss.insertSheet(STATS_NAME);
  st.clear();
  var S = "'" + SHEET_NAME + "'!";
  var c = function (name) { var l = columnLetter_(COL[name]); return S + l + '2:' + l; };
  var rows = [['Metric', 'Value'], ['Total stories', '=COUNTA(' + c('id') + ')'], ['', '']];
  rows.push(['By mode', '']);
  MODES.forEach(function (m) { rows.push(['  ' + m, '=COUNTIF(' + c('mode') + ',"' + m + '")']); });
  rows.push(['', ''], ['By scam type', '']);
  SCAM_TYPES.forEach(function (t) { rows.push(['  ' + t, '=COUNTIF(' + c('scam_type') + ',"' + t + '")']); });
  rows.push(['  (not given)', '=COUNTA(' + c('id') + ')-SUM(B' + (rows.length - SCAM_TYPES.length + 1) + ':B' + rows.length + ')']);
  rows.push(['', ''], ['By UI language', '']);
  ['ta', 'en'].forEach(function (l) { rows.push(['  ' + l, '=COUNTIF(' + c('ui_lang') + ',"' + l + '")']); });
  rows.push(['', ''], ['Transcription', '']);
  ['n/a', 'pending', 'done', 'failed'].forEach(function (s) { rows.push(['  ' + s, '=COUNTIF(' + c('transcription_status') + ',"' + s + '")']); });
  rows.push(['', ''], ['Review', '']);
  REVIEW_STATUSES.forEach(function (s) { rows.push(['  ' + s, '=COUNTIF(' + c('review_status') + ',"' + s + '")']); });
  rows.push(['', '']);
  rows.push(['With a mobile number', '=COUNTIF(' + c('mobile') + ',"?*")']);
  rows.push(['Promo consent given', '=COUNTIF(' + c('consent_promo') + ',TRUE)']);
  rows.push(['Public counter (cached 5 min on the site)', '=B2']);
  st.getRange(1, 1, rows.length, 2).setValues(rows);
  st.getRange(1, 1, 1, 2).setFontWeight('bold');
  st.setColumnWidth(1, 300);
  st.setFrozenRows(1);
}

function columnLetter_(n) {
  var s = '';
  while (n > 0) { var m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); }
  return s;
}

/** Creates (or recreates) the 15-minute retryPending trigger. */
function installTriggers() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'retryPending') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('retryPending').timeBased().everyMinutes(15).create();
  console.log('retryPending will run every 15 minutes.');
}
