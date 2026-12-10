/**
 * Share Your Scam Story (#SSS) — Google Apps Script backend
 * Stores each submission as a row in a Google Sheet and voice notes in a private Drive folder.
 * Called only by the website's server (/api/submit on Vercel), protected by a shared secret.
 *
 * Script Properties required (Project Settings → Script Properties):
 *   SECRET        long random string, same value as APPS_SCRIPT_SECRET in Vercel
 *   SHEET_ID      ID of the "SSS — Submissions" spreadsheet
 *   FOLDER_ID     ID of the private "SSS Voice Notes" Drive folder
 *   GROQ_API_KEY  Groq API key (used by retryPending for failed/pending transcriptions)
 *
 * After pasting a new version: Deploy → Manage deployments → edit → Version: New version → Deploy.
 */

var SHEET_NAME = 'Submissions';
var COLS = [
  'submitted_at', 'id', 'mode', 'ui_lang', 'anonymous', 'name', 'mobile', 'place', 'age_range',
  'scam_type', 'story_text', 'audio_url', 'audio_seconds', 'transcript', 'transcript_en',
  'detected_lang', 'transcription_status', 'consent_contact', 'consent_promo', 'source',
  'user_agent', 'review_status', 'team_notes', 'retries', 'audio_file_id'
];
var ID_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no 0/O/1/I/L
var RATE_LIMIT_PER_HOUR = 5; // stories per visitor per hour, shared by every Vercel instance
var PENDING_GRACE_MS = 5 * 60 * 1000; // the website transcribes new voice notes itself; retry only after this
var AUDIO_EXT = { 'audio/webm': 'webm', 'audio/ogg': 'ogg', 'audio/opus': 'opus', 'audio/mp4': 'm4a',
  'audio/x-m4a': 'm4a', 'audio/aac': 'aac', 'audio/mpeg': 'mp3', 'audio/mp3': 'mp3', 'audio/wav': 'wav', 'audio/x-wav': 'wav' };

function props_() { return PropertiesService.getScriptProperties(); }
function sheet_() { return SpreadsheetApp.openById(props_().getProperty('SHEET_ID')).getSheetByName(SHEET_NAME); }
function json_(obj) { return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON); }
function col_(name) { return COLS.indexOf(name) + 1; }

/** Stop spreadsheet formula injection: text starting with = + - @ is stored as plain text. */
function safe_(v) {
  if (v === null || v === undefined) return '';
  if (typeof v === 'boolean' || typeof v === 'number') return v;
  var s = String(v).slice(0, 50000);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function doPost(e) {
  try {
    var body = JSON.parse(e.postData.contents || '{}');
    if (!body.secret || body.secret !== props_().getProperty('SECRET')) return json_({ ok: false });
    if (body.action === 'create') return json_(create_(body));
    if (body.action === 'update') return json_(update_(body));
    if (body.action === 'count') return json_(count_());
    return json_({ ok: false, error: 'unknown action' });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'server error' });
  }
}

function newId_(existing) {
  for (var tries = 0; tries < 50; tries++) {
    var id = 'SSS-';
    for (var i = 0; i < 4; i++) id += ID_ALPHABET.charAt(Math.floor(Math.random() * ID_ALPHABET.length));
    if (!existing[id]) return id;
  }
  throw new Error('could not create unique id');
}

function create_(body) {
  var f = body.fields || {};
  // FIX 1: per-visitor limit across all Vercel instances. ip_hash is a salted hash, never the raw IP.
  if (body.ip_hash && rateLimited_(String(body.ip_hash))) return { ok: false, error: 'rate_limited' };
  var sh = sheet_();
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var existing = {};
    var last = sh.getLastRow();
    if (last > 1) sh.getRange(2, col_('id'), last - 1, 1).getValues().forEach(function (r) { existing[r[0]] = true; });
    var id = newId_(existing);

    var audioUrl = '', audioFileId = '';
    if (body.audio && body.audio.base64) {
      var mime = String(body.audio.mimeType || 'audio/webm').split(';')[0];
      var ext = AUDIO_EXT[mime] || (body.audio.filename || '').split('.').pop() || 'webm';
      var stamp = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyyMMdd-HHmmss');
      var blob = Utilities.newBlob(Utilities.base64Decode(body.audio.base64), mime, id + '_' + stamp + '.' + ext);
      var file = DriveApp.getFolderById(props_().getProperty('FOLDER_ID')).createFile(blob);
      audioUrl = file.getUrl();
      audioFileId = file.getId();
    }

    var row = {
      submitted_at: Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyy-MM-dd HH:mm:ss'),
      id: id,
      mode: f.mode, ui_lang: f.ui_lang,
      anonymous: f.anonymous === true,
      name: f.anonymous === true ? '' : f.name,
      mobile: f.mobile, place: f.place, age_range: f.age_range, scam_type: f.scam_type,
      story_text: f.story_text,
      audio_url: audioUrl,
      audio_seconds: f.audio_seconds || '',
      transcript: '', transcript_en: '',
      detected_lang: f.detected_lang || '',
      transcription_status: audioFileId ? 'pending' : 'n/a',
      consent_contact: f.consent_contact === true,
      consent_promo: f.consent_promo === true,
      source: f.source, user_agent: f.user_agent,
      review_status: 'new', team_notes: '', retries: 0, audio_file_id: audioFileId
    };
    sh.appendRow(COLS.map(function (c) { return safe_(row[c]); }));
    CacheService.getScriptCache().remove('count');
    return { ok: true, id: id, row: sh.getLastRow(), audioUrl: audioUrl };
  } finally {
    lock.releaseLock();
  }
}

/** Counts creates per ip_hash in a 1-hour cache window. Only allowed requests are counted. */
function rateLimited_(hash) {
  var cache = CacheService.getScriptCache();
  var key = 'rl_' + hash.slice(0, 64);
  var n = Number(cache.get(key) || 0);
  if (n >= RATE_LIMIT_PER_HOUR) return true;
  cache.put(key, String(n + 1), 3600);
  return false;
}

function findRow_(sh, id) {
  if (!id) return -1;
  var hit = sh.getRange(1, col_('id'), sh.getLastRow(), 1).createTextFinder(String(id)).matchEntireCell(true).findNext();
  return hit ? hit.getRow() : -1;
}

function update_(body) {
  var sh = sheet_();
  var r = findRow_(sh, body.id);
  if (r < 2) return { ok: false, error: 'not found' };
  if (body.transcript !== undefined) sh.getRange(r, col_('transcript')).setValue(safe_(body.transcript));
  if (body.transcript_en !== undefined) sh.getRange(r, col_('transcript_en')).setValue(safe_(body.transcript_en));
  if (body.detected_lang !== undefined) sh.getRange(r, col_('detected_lang')).setValue(safe_(body.detected_lang));
  if (body.status) sh.getRange(r, col_('transcription_status')).setValue(safe_(body.status));
  return { ok: true };
}

function count_() {
  var cache = CacheService.getScriptCache();
  var c = cache.get('count');
  if (c === null) { c = String(Math.max(0, sheet_().getLastRow() - 1)); cache.put('count', c, 300); }
  return { ok: true, count: Number(c) };
}

/* ---------------- Transcription retry (time-driven, every 15 min) ---------------- */

function groq_(endpoint, blob) {
  var res = UrlFetchApp.fetch('https://api.groq.com/openai/v1/audio/' + endpoint, {
    method: 'post',
    headers: { Authorization: 'Bearer ' + props_().getProperty('GROQ_API_KEY') },
    payload: { file: blob, model: 'whisper-large-v3', response_format: 'verbose_json' },
    muteHttpExceptions: true
  });
  if (res.getResponseCode() !== 200) throw new Error('Groq ' + endpoint + ' ' + res.getResponseCode() + ': ' + res.getContentText().slice(0, 200));
  return JSON.parse(res.getContentText());
}

function langCode_(name) {
  var n = String(name || '').toLowerCase();
  if (n === 'tamil' || n === 'ta') return 'ta';
  if (n === 'english' || n === 'en') return 'en';
  return n || 'unknown';
}

/** submitted_at comes back as a Date (Sheets parses it) or as the 'yyyy-MM-dd HH:mm:ss' IST string. */
function submittedMs_(v) {
  if (v instanceof Date) return v.getTime();
  var m = String(v || '').match(/^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2}):(\d{2})$/);
  return m ? Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]) - 330 * 60 * 1000 : 0;
}

function retryPending() {
  var sh = sheet_();
  var last = sh.getLastRow();
  if (last < 2) return;
  var data = sh.getRange(2, 1, last - 1, COLS.length).getValues();
  var done = 0;
  for (var i = 0; i < data.length && done < 10; i++) {
    var r = data[i];
    var status = r[col_('transcription_status') - 1];
    var retries = Number(r[col_('retries') - 1]) || 0;
    var fileId = r[col_('audio_file_id') - 1];
    if ((status !== 'pending' && status !== 'failed') || retries >= 3 || !fileId) continue;
    // FIX 3: leave brand-new 'pending' rows to the website, which is transcribing them right now.
    if (status === 'pending' && Date.now() - submittedMs_(r[col_('submitted_at') - 1]) < PENDING_GRACE_MS) continue;

    // FIX 2: the snapshot's row numbers go stale if the team sorts, filters-and-deletes or
    // inserts rows while this runs, so find the row by its id right before every write.
    var id = r[col_('id') - 1];
    var row = findRow_(sh, id);
    if (row < 2) continue;
    sh.getRange(row, col_('retries')).setValue(retries + 1);
    try {
      var blob = DriveApp.getFileById(fileId).getBlob();
      var tr = groq_('transcriptions', blob);
      var lang = langCode_(tr.language);
      var en = '';
      if (lang !== 'en') en = groq_('translations', DriveApp.getFileById(fileId).getBlob()).text || '';
      row = findRow_(sh, id);
      if (row < 2) continue;
      sh.getRange(row, col_('transcript')).setValue(safe_(tr.text || ''));
      sh.getRange(row, col_('transcript_en')).setValue(safe_(lang === 'en' ? (tr.text || '') : en));
      sh.getRange(row, col_('detected_lang')).setValue(lang);
      sh.getRange(row, col_('transcription_status')).setValue('done');
    } catch (err) {
      console.error(id + ': ' + err);
      row = findRow_(sh, id);
      if (row >= 2) sh.getRange(row, col_('transcription_status')).setValue('failed');
    }
    done++;
  }
}

/* ---------------- One-time setup ---------------- */

function setup() {
  var ss = SpreadsheetApp.openById(props_().getProperty('SHEET_ID'));
  var sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  sh.getRange(1, 1, 1, COLS.length).setValues([COLS]).setFontWeight('bold').setBackground('#111111').setFontColor('#F5F0E6');
  sh.setFrozenRows(1);
  sh.setFrozenColumns(2);
  sh.setColumnWidth(col_('story_text'), 420);
  sh.setColumnWidth(col_('transcript'), 420);
  sh.setColumnWidth(col_('transcript_en'), 420);
  sh.getRange(2, col_('story_text'), sh.getMaxRows() - 1, 1).setWrap(true);
  sh.hideColumns(col_('retries'), 2); // retries + audio_file_id

  var review = sh.getRange(2, col_('review_status'), sh.getMaxRows() - 1, 1);
  review.setDataValidation(SpreadsheetApp.newDataValidation()
    .requireValueInList(['new', 'read', 'shortlist', 'winner', 'reject'], true).build());

  var full = sh.getRange(2, 1, sh.getMaxRows() - 1, COLS.length);
  var L = String.fromCharCode(64 + col_('review_status')); // column letter (V)
  sh.setConditionalFormatRules([
    SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=$' + L + '2="shortlist"').setBackground('#DCEFE6').setRanges([full]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=$' + L + '2="winner"').setBackground('#F8E7B0').setRanges([full]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=$' + L + '2="reject"').setFontColor('#9E9E9E').setRanges([full]).build()
  ]);

  var st = ss.getSheetByName('Stats') || ss.insertSheet('Stats');
  st.clear();
  st.getRange('A1:B1').setValues([['Metric', 'Value']]).setFontWeight('bold');
  st.getRange('A2:B8').setFormulas([
    ['="Total stories"', '=COUNTA(Submissions!B2:B)'],
    ['="Voice (recorded)"', '=COUNTIF(Submissions!C2:C,"voice")'],
    ['="Voice (uploaded)"', '=COUNTIF(Submissions!C2:C,"upload")'],
    ['="Written"', '=COUNTIF(Submissions!C2:C,"text")'],
    ['="With mobile number"', '=COUNTIF(Submissions!G2:G,"?*")'],
    ['="Shortlisted"', '=COUNTIF(Submissions!V2:V,"shortlist")'],
    ['="Transcription failed"', '=COUNTIF(Submissions!Q2:Q,"failed")']
  ]);
  st.getRange('D1').setValue('By scam type').setFontWeight('bold');
  st.getRange('D2').setFormula('=QUERY(Submissions!J2:J,"select J, count(J) where J is not null group by J order by count(J) desc label count(J) \'\'",0)');

  var def = ss.getSheetByName('Sheet1');
  if (def && def.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(def);
}

function installTriggers() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'retryPending') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('retryPending').timeBased().everyMinutes(15).create();
}

/** Run from the editor to check everything works. Adds one test row; delete it afterwards. */
function testCreate() {
  var res = doPost({ postData: { contents: JSON.stringify({
    secret: props_().getProperty('SECRET'),
    action: 'create',
    fields: { mode: 'text', ui_lang: 'ta', anonymous: true, story_text: 'TEST — setup check, please delete',
      consent_contact: true, consent_promo: false, source: 'setup-test', scam_type: 'Other' }
  }) } });
  console.log(res.getContent());
}
