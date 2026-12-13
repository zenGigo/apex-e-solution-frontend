// APEX - E - SOLUTION — Frontend connection config
// -------------------------------------------------------
// Backend (Cloudflare Worker + D1) — LIVE:
// https://apexesolutionbackend.aadilzehen7549.workers.dev
// Loaded BEFORE the other <script> tags in index.html, store.html
// and admin.html, together with js/api.js (loaded right after this).
// When the API cannot be reached, the site falls back to the local
// data/*.json files + localStorage, exactly as it worked before —
// so the site never goes blank. No password is written here.
window.APEX_API_BASE = 'https://apexesolutionbackend.aadilzehen7549.workers.dev';
