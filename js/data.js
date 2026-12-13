// Fallback data used ONLY if data/*.json cannot be fetched
// (for example when opening index.html directly with file://).
// Canonical data lives in data/site.json, data/products.json, data/news.json.
// Admin edits are stored in localStorage and override both.
window.APEX_DEFAULT_DATA = {
  "site": {"name": "APEX - E - SOLUTION", "tagline": "Cyber Cafe & Common Service Centre", "address": "Imambada, Prasadi English, Near Masjid, Arwal, Bihar - 804401", "phone": "7016131768", "cscId": "455234340011", "trustBanner": "Contact Us From Anywhere for Premium Service • 100% Genuine Work"},
  "services": [
    {"id": "aadhaar", "name": "Aadhaar", "desc": "Aadhaar Enrolment & Update", "icon": "🪪"},
    {"id": "pan", "name": "PAN Card", "desc": "New PAN & Correction Services", "icon": "📇"},
    {"id": "passport", "name": "Passport", "desc": "Passport Application & Support", "icon": "📘"},
    {"id": "railway", "name": "Railway Ticket", "desc": "IRCTC Railway Ticket Booking", "icon": "🚂"},
    {"id": "typing", "name": "Typing (Hindi & English)", "desc": "Document Typing, Hindi / English", "icon": "⌨️"},
    {"id": "printing", "name": "Printing", "desc": "Colour & B/W Printing, Photocopy", "icon": "🖨️"},
    {"id": "forms", "name": "Online Forms", "desc": "Govt Schemes & Online Applications", "icon": "📋"},
    {"id": "lamination", "name": "Lamination", "desc": "Document Lamination Service", "icon": "📄"},
    {"id": "photo", "name": "Passport Photo", "desc": "Passport Size Photo Printing", "icon": "📷"}
  ],
  "products": [
    {"id": "p01", "name": "Ball Pen", "category": "Stationery", "detail": "Blue Ink • Pack of 1", "price": null, "priceNote": "Price on WhatsApp", "available": true},
    {"id": "p02", "name": "Gel Pen", "category": "Stationery", "detail": "Black • Smooth Writing", "price": null, "priceNote": "Price on WhatsApp", "available": true},
    {"id": "p03", "name": "Pencil", "category": "Stationery", "detail": "HB • Pack of 1", "price": null, "priceNote": "Price on WhatsApp", "available": true},
    {"id": "p04", "name": "Eraser", "category": "Stationery", "detail": "Dust-Free • Rubber", "price": null, "priceNote": "Price on WhatsApp", "available": true},
    {"id": "p05", "name": "Sharpener", "category": "Stationery", "detail": "Single Hole • Plastic", "price": null, "priceNote": "Price on WhatsApp", "available": true},
    {"id": "p06", "name": "Scale", "category": "Stationery", "detail": "15cm • Plastic", "price": null, "priceNote": "Price on WhatsApp", "available": true},
    {"id": "p07", "name": "Geometry Box", "category": "Stationery", "detail": "Maths Set • 9 Pieces", "price": null, "priceNote": "Price on WhatsApp", "available": true},
    {"id": "p08", "name": "Notebook", "category": "Stationery", "detail": "100 Pages • Ruled", "price": null, "priceNote": "Price on WhatsApp", "available": true},
    {"id": "p09", "name": "Register", "category": "Stationery", "detail": "200 Pages • Hardbound", "price": null, "priceNote": "Price on WhatsApp", "available": true},
    {"id": "p10", "name": "Colour Pencils", "category": "Stationery", "detail": "12 Shades • Pack", "price": null, "priceNote": "Price on WhatsApp", "available": true},
    {"id": "p11", "name": "Glue", "category": "Stationery", "detail": "50ml • Adhesive", "price": null, "priceNote": "Price on WhatsApp", "available": true},
    {"id": "p12", "name": "Stapler", "category": "Stationery", "detail": "24/6 • Metal", "price": null, "priceNote": "Price on WhatsApp", "available": false},
    {"id": "p13", "name": "Kaju 500g", "category": "Dry Fruits", "detail": "Cashew • Premium", "price": null, "priceNote": "Price on WhatsApp", "available": true},
    {"id": "p14", "name": "Badam 500g", "category": "Dry Fruits", "detail": "Almonds • Premium", "price": null, "priceNote": "Price on WhatsApp", "available": true},
    {"id": "p15", "name": "Khajur 500g", "category": "Dry Fruits", "detail": "Dates • Premium", "price": null, "priceNote": "Price on WhatsApp", "available": false},
    {"id": "p16", "name": "Urdu Books", "category": "Books", "detail": "Assorted • Educational", "price": null, "priceNote": "Price on WhatsApp", "available": true},
    {"id": "p17", "name": "Ittar Rose", "category": "Ittar", "detail": "5ml • Natural Rose", "price": null, "priceNote": "Price on WhatsApp", "available": false},
    {"id": "p18", "name": "Topi", "category": "Clothing", "detail": "Cotton • White", "price": null, "priceNote": "Price on WhatsApp", "available": true},
    {"id": "p19", "name": "Hijab", "category": "Clothing", "detail": "Cotton • Black", "price": null, "priceNote": "Price on WhatsApp", "available": false}
  ],
  "news": [
    {"id": "n01", "category": "Vacancy", "title": "Vacancy Update — Demo Example", "date": "2026-12-13", "summary": "Ye ek DEMO EXAMPLE khabar hai, asli vacancy nahi hai. Real vacancy ki khabar yahan roz automatic aayegi — apne shabdon me, official source link ke saath. Admin / daily job is item ko delete karke real khabar se replace karega.", "sourceName": "Official source (demo)", "sourceUrl": "https://www.sarkariresult.com/", "isDemo": true},
    {"id": "n02", "category": "Exam", "title": "Exam Update — Demo Example", "date": "2026-12-13", "summary": "Ye ek DEMO EXAMPLE khabar hai, asli exam update nahi hai. Real exam date, admit card aur result ki khabar yahan roz automatic aayegi — apne shabdon me, official source link ke saath.", "sourceName": "Official exam board site (demo)", "sourceUrl": "https://www.sarkariresult.com/", "isDemo": true},
    {"id": "n03", "category": "Sarkari Yojana", "title": "Sarkari Yojana Update — Demo Example", "date": "2026-12-13", "summary": "Ye ek DEMO EXAMPLE khabar hai, asli yojana nahi hai. Real sarkari yojana ki khabar yahan roz automatic aayegi — kaun apply kar sakta hai, aur official source link ke saath.", "sourceName": "Official govt site (demo)", "sourceUrl": "https://www.india.gov.in/", "isDemo": true}
  ]
};
