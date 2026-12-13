#!/usr/bin/env node
/**
 * APEX - E - SOLUTION — Daily News Auto-Update
 * ============================================
 * Purpose: add new Vacancy / Exam / Sarkari Yojana items to data/news.json
 * every day, automatically, with NO admin approval (Aadil chose auto-publish
 * on 2026-12-13). The website reads data/news.json, so new items appear
 * in the "Latest News and Updates" section on the home page.
 *
 * Run:  node js/daily-news-update.js            (adds items from --add JSON, or from sources file)
 *       node js/daily-news-update.js --dry-run  (prints what would be added, changes nothing)
 *       node js/daily-news-update.js --add '{"category":"Vacancy","title":"...","date":"2026-12-13","summary":"...","sourceName":"...","sourceUrl":"https://..."}'
 *
 * HARD RULES — do not weaken these:
 * 1. NEVER invent a vacancy, exam date, result or yojana. If no trusted
 *    source confirms it, do NOT publish it.
 * 2. NEVER copy text verbatim from another site. Summarise in your own
 *    words (apne shabdon me), short and factual.
 * 3. EVERY item MUST have a real official source link (https://).
 *    Source host must be a trusted official domain: *.gov.in, *.nic.in,
 *    or a named trusted aggregator the shop owner has approved
 *    (e.g. sarkariresult.com, employmentnews.gov.in). Anything else is rejected.
 * 4. Category must be exactly one of: Vacancy | Exam | Sarkari Yojana.
 * 5. Deduplicate by (title + sourceUrl). Keep at most 20 items, newest first.
 * 6. Demo items (isDemo: true) are NOT real news — the daily job should
 *    delete them once the first real item is added (see below).
 *
 * HOW LIVE FETCHING WORKS (to be wired per source):
 * This script does NOT scrape government sites by itself. A daily cron
 * (same pattern as Aadil's blog crons) checks the trusted sources above,
 * reads only their official announcements, writes a short summary in its
 * own words + the official link, and calls addNewsItem() / --add.
 * If a source has an RSS feed or official API, use that first.
 * If a source cannot be read reliably, skip it that day — never guess.
 */
const fs = require('fs');
const path = require('path');

const NEWS_PATH = path.join(__dirname, '..', 'data', 'news.json');
const ALLOWED_CATEGORIES = ['Vacancy', 'Exam', 'Sarkari Yojana'];
// Trusted hosts only. Add a host here only after Aadil approves it.
const TRUSTED_HOSTS = [
  'www.sarkariresult.com', 'sarkariresult.com',
  'www.employmentnews.gov.in', 'employmentnews.gov.in',
  'www.india.gov.in', 'india.gov.in',
];
function isTrustedSource(urlString) {
  try {
    const u = new URL(urlString);
    if (u.protocol !== 'https:') return false;
    if (TRUSTED_HOSTS.includes(u.hostname)) return true;
    // Any *.gov.in / *.nic.in official domain is trusted.
    return u.hostname.endsWith('.gov.in') || u.hostname.endsWith('.nic.in');
  } catch { return false; }
}
function validate(item) {
  if (!item || typeof item !== 'object') throw new Error('News item must be an object.');
  if (!ALLOWED_CATEGORIES.includes(item.category)) throw new Error('Category must be Vacancy, Exam or Sarkari Yojana.');
  if (!item.title || item.title.trim().length < 10) throw new Error('Title is too short.');
  if (!item.summary || item.summary.trim().length < 20) throw new Error('Summary is too short — write it in your own words.');
  if (!item.date || !/^\d{4}-\d{2}-\d{2}$/.test(item.date)) throw new Error('Date must be YYYY-MM-DD.');
  if (!isTrustedSource(item.sourceUrl)) throw new Error('sourceUrl must be https:// on a trusted official domain (.gov.in / .nic.in or an approved aggregator). Got: ' + item.sourceUrl);
  return {
    id: 'n' + Date.now(),
    category: item.category,
    title: item.title.trim(),
    date: item.date,
    summary: item.summary.trim(),
    sourceName: (item.sourceName || 'Official source').trim(),
    sourceUrl: item.sourceUrl.trim(),
    isDemo: false,
  };
}
function loadNews() {
  return JSON.parse(fs.readFileSync(NEWS_PATH, 'utf8'));
}
function saveNews(list) {
  fs.writeFileSync(NEWS_PATH, JSON.stringify(list, null, 2) + '\n', 'utf8');
}
function addNewsItem(list, rawItem) {
  const item = validate(rawItem);
  const dup = list.some(n => n.title.trim().toLowerCase() === item.title.toLowerCase() && n.sourceUrl === item.sourceUrl);
  if (dup) return { added: false, reason: 'duplicate', item };
  list.unshift(item);
  // Once a real item exists, remove demo examples so visitors never see fake news.
  const hasReal = list.some(n => !n.isDemo);
  let cleaned = hasReal ? list.filter(n => !n.isDemo) : list;
  cleaned = cleaned.slice(0, 20);
  return { added: true, item, cleaned };
}
function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const addIdx = args.indexOf('--add');
  if (addIdx === -1) {
    console.log('No --add item given. Nothing to publish today.');
    console.log('Usage: node js/daily-news-update.js --add \'{...}\'  [--dry-run]');
    console.log('A daily cron should pass one verified item at a time, from a trusted official source only.');
    return;
  }
  let raw;
  try { raw = JSON.parse(args[addIdx + 1]); } catch { console.error('ERROR: --add value is not valid JSON.'); process.exit(1); }
  const list = loadNews();
  let result;
  try { result = addNewsItem(list, raw); } catch (e) { console.error('REJECTED — not published:', e.message); process.exit(1); }
  if (!result.added) { console.log('Skipped (duplicate):', result.item.title); return; }
  if (dryRun) { console.log('[DRY RUN] Would publish:', result.item.title); return; }
  saveNews(result.cleaned);
  console.log('Published:', result.item.title, '|', result.item.category, '|', result.item.date, '|', result.item.sourceUrl);
}
if (require.main === module) main();
module.exports = { addNewsItem, validate, isTrustedSource, ALLOWED_CATEGORIES };
