# APEX - E - SOLUTION — Website

Cyber Cafe & Common Service Centre, Imambada, Prasadi English, Near Masjid, Arwal, Bihar - 804401
Phone / WhatsApp: **7016131768** • CSC ID: **455234340011**

> **Not deployed.** No GitHub / Cloudflare deploy was done in this build, and no email or domain was invented. This is the local working site, ready to preview and then deploy.

## How to preview (local)

```bash
cd ~/workspace/apex-e-solution/website
python3 -m http.server 8000
```

Then open in your browser:

- Home: http://localhost:8000/index.html
- Store: http://localhost:8000/store.html
- Admin: http://localhost:8000/admin.html

You can also double-click `index.html` directly — the site falls back to the embedded data in `js/data.js` if the `data/*.json` files cannot be fetched over `file://`. For the full experience (JSON data files), use the `python3 -m http.server` method above.

## Homepage order (final, as approved)

1. Hero — APEX - E - SOLUTION, Cyber Cafe & Common Service Centre, address, phone
2. **Services** — Aadhaar, PAN Card, Passport, Railway Ticket, Typing (Hindi & English), Printing, Online Forms, Lamination, Passport Photo
3. **Latest News and Updates** — Vacancy / Exam / Sarkari Yojana cards, NEW badge, Read More + source link
4. **Contact Us From Anywhere for Premium Service • 100% Genuine Work** — Call 7016131768 + WhatsApp button
5. **Visit Our Store** — SMALL compact green card BELOW the Contact banner, with a small 👉 on its left that gently moves right-left (CSS animation). Never a big orange banner, never above the Contact banner.
6. Footer — address, phone, CSC ID, Admin link

Logo (top-left) clicks through to Home on every page.

## Responsive — phone AND laptop

Mobile-first CSS (`css/style.css`):

- **Phone (~360px):** single-column layout, hamburger menu, big touch-friendly buttons (min 48–52px), Services / News / Store cards stack vertically, text readable without zooming, WhatsApp button easy to tap.
- **Tablet (≥600px):** 2-column Services / News / Products.
- **Laptop (≥900px):** full multi-column grid — Services / News 3 columns, Store products 3 columns; full nav bar (no hamburger).
- **Wide laptop (≥1100px):** Store products 4 columns.

Tested with an automated DOM + CSS test suite (`/tmp/apex-test/test.js`, not shipped) — all checks passed: homepage order, 9 services, 3 demo news, 19 products, stock badges, WhatsApp links, search, Admin login (wrong password locked, demo password unlocks). Headless-Chrome screenshots at 360px / 1280px could **not** be taken in this build VM — Chrome there is blocked by a Hatch WebGL domain-policy error at startup — so do a quick visual check in a real browser at phone and laptop width before calling the layout perfect. See `TESTING.md`.

## Store page (`store.html`)

Categories: Stationery, Dry Fruits, Books, Ittar, Clothing.
Products (19): Ball Pen, Gel Pen, Pencil, Eraser, Sharpener, Scale, Geometry Box, Notebook, Register, Colour Pencils, Glue, Stapler, Kaju 500g, Badam 500g, Khajur 500g, Urdu Books, Ittar Rose, Topi, Hijab.
Each product shows **Available (green)** or **Out of Stock (red)**. WhatsApp Order is disabled when Out of Stock. Search box, category chips and stock filter included.

**Prices are NOT final.** Every product shows **“Price on WhatsApp”** — no price was invented. Aadil must give the real price for each product in Admin; only then will a ₹ price show.

## Admin Panel (`admin.html`)

Password-protected (demo password **`apex123`** — change it in `js/admin.js`, `ADMIN_PASSWORD`, before going live; do not share it in chat).

Admin can:
- Edit product price, toggle Available / Out of Stock, delete a product, add a new product
- Add / delete News items (category, title, date, summary, official source link — `https://` required)
- Edit Services name / description

Edits save in the browser (localStorage) immediately. To make them permanent for everyone, click **Export JSON** in Admin and replace `data/products.json`, `data/news.json` and `data/site.json` with the downloaded files, then re-deploy.

Note: this client-side password is a small-shop demo lock only, not server security. For the live version, replace it with a real server-side login.

## Daily auto-update — News

Aadil chose **roz automatic publish, no admin approval**.

- News data lives in `data/news.json` (canonical) + `js/data.js` (fallback).
- Daily job: `js/daily-news-update.js` — run with Node:
  ```bash
  node js/daily-news-update.js --add '{"category":"Vacancy","title":"...","date":"2026-12-13","summary":"...","sourceName":"...","sourceUrl":"https://..."}'
  node js/daily-news-update.js --dry-run --add '{...}'   # check only, no change
  ```
- Rules enforced by the script (see its header comments): never invent a vacancy/exam/yojana, never copy text verbatim (summarise in own words), every item must have a real official `https://` source link on a trusted domain (`.gov.in` / `.nic.in` or an approved aggregator), category must be Vacancy / Exam / Sarkari Yojana, duplicates rejected, max 20 items.
- Once the first real item is added, demo items are automatically removed so visitors never see fake news.
- Live fetching is per-source (RSS / official page) and must be wired by the daily cron that calls this script — the script itself never guesses or scrapes blindly. If a source cannot be read reliably that day, skip it.

## Files

```
website/
├── index.html            Home (Hero → Services → News → Contact banner → small Store card → Footer)
├── store.html            Store page (search, categories, stock filter, WhatsApp Order)
├── admin.html            Admin Panel (login + products / news / services editing)
├── css/style.css         Mobile-first responsive styles
├── js/data.js            Embedded fallback data (used if data/*.json cannot be fetched)
├── js/common.js          Data loading, WhatsApp links, hamburger menu
├── js/home.js            Renders Services + News on Home
├── js/store.js           Renders Store products, search/filter
├── js/admin.js           Admin login + editing (localStorage + Export JSON)
├── js/daily-news-update.js  Daily auto-update job for News (Node, auto-publish)
├── data/site.json        Site details + Services
├── data/products.json    19 products, prices null = "Price on WhatsApp"
├── data/news.json        3 demo news items, clearly marked isDemo: true
├── README.md             This file
└── TESTING.md            Responsive test commands + results (360px / 1280px)
```

## Still needed from Aadil (do NOT invent)

1. **Real prices** for all 19 products (or confirm “Price on WhatsApp” is fine to keep).
2. **Real news** — the 3 demo news items must be replaced by real Vacancy / Exam / Sarkari Yojana items with official source links, via Admin or the daily job.
3. **Admin password change** — replace demo `apex123` before going live.
4. **Deploy decision** — GitHub repo + Cloudflare Pages project name (not done in this build, as instructed).
5. Shop timings / opening hours were not given — no timings are shown on the site except where a demo photo had them; do not add timings until Aadil confirms them.
