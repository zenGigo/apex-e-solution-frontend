// Shared helpers: load data (JSON files > embedded fallback > localStorage Admin edits),
// WhatsApp links, hamburger menu, footer/contact rendering.
// No email or domain is invented here. Phone is 7016131768, from Aadil.
(function(){
  var KEY = 'apex_data_v1';
  function clone(o){ return JSON.parse(JSON.stringify(o)); }
  function deepMerge(base, over){
    if(!over) return clone(base);
    var out = clone(base);
    if(over.site) out.site = Object.assign({}, out.site, over.site);
    if(Array.isArray(over.services)) out.services = over.services;
    if(Array.isArray(over.products)) out.products = over.products;
    if(Array.isArray(over.news)) out.news = over.news;
    return out;
  }
  async function fetchJson(path){
    try{
      var r = await fetch(path);
      if(!r.ok) return null;
      return await r.json();
    }catch(e){ return null; }
  }
  async function loadData(){
    var base = window.APEX_DEFAULT_DATA || {site:{},services:[],products:[],news:[]};
    // Try the live backend API first (when config.js + js/api.js are loaded).
    // The API is the source of truth for products/news; the local
    // data/site.json still carries the frontend-only "highlight" flags
    // (orange border + Popular badge), which the backend does not store —
    // so merge those flags back in by service id.
    if(window.APEX_API && window.APEX_API.loadContent){
      try{
        var api = await window.APEX_API.loadContent();
        var data = clone(base);
        if(api.site) data.site = api.site;
        if(Array.isArray(api.services)) data.services = api.services;
        if(Array.isArray(api.products)) data.products = api.products;
        if(Array.isArray(api.news)) data.news = api.news;
        var localSite = await fetchJson('data/site.json');
        if(localSite && Array.isArray(localSite.services)){
          var hl = {};
          localSite.services.forEach(function(s){ if(s.highlight) hl[s.id] = true; });
          data.services.forEach(function(s){ if(hl[s.id]) s.highlight = true; });
        }
        window.APEX_DATA = data;
        return data;
      }catch(e){ /* fall through to local files */ }
    }
    // Try canonical JSON files first (works over http://localhost).
    var site = await fetchJson('data/site.json');
    var products = await fetchJson('data/products.json');
    var news = await fetchJson('data/news.json');
    var data = clone(base);
    if(site) { data.site = site.site || site; if(site.services) data.services = site.services; }
    if(Array.isArray(products)) data.products = products;
    if(Array.isArray(news)) data.news = news;
    // Admin edits in this browser override everything.
    try{
      var saved = localStorage.getItem(KEY);
      if(saved) data = deepMerge(data, JSON.parse(saved));
    }catch(e){}
    window.APEX_DATA = data;
    return data;
  }
  function saveData(data){
    try{ localStorage.setItem(KEY, JSON.stringify(data)); }catch(e){}
    window.APEX_DATA = data;
  }
  function waLink(message){
    var phone = (window.APEX_DATA && window.APEX_DATA.site && window.APEX_DATA.site.phone) || '7016131768';
    return 'https://wa.me/91' + phone + '?text=' + encodeURIComponent(message);
  }
  function esc(s){
    return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  }
  function initNav(){
    var btn = document.querySelector('.nav-toggle');
    var nav = document.querySelector('.main-nav');
    if(btn && nav){
      btn.addEventListener('click', function(){
        var open = nav.classList.toggle('open');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      nav.addEventListener('click', function(e){
        if(e.target.tagName === 'A') nav.classList.remove('open');
      });
    }
  }
  function renderContact(){
    document.querySelectorAll('[data-phone]').forEach(function(el){
      el.textContent = '7016131768';
    });
    document.querySelectorAll('[data-address]').forEach(function(el){
      el.textContent = 'Imambada Chauk, Prasadi English, Near Masjid, Arwal, Bihar - 804401';
    });
  }
  window.APEX = { loadData: loadData, saveData: saveData, waLink: waLink, esc: esc, initNav: initNav, renderContact: renderContact, KEY: KEY };
})();
