// Admin Panel — logs in against the live backend (Cloudflare Worker).
// No password lives in this file: the password is checked server-side
// (ADMIN_PASSWORD secret on the Worker). If the backend cannot be
// reached, login shows an error instead of falling back to a demo
// password — a client-side password would be visible to anyone who
// reads this file. Token lives in sessionStorage (12 hours).
var LOGGED_IN_KEY = 'apex_admin_logged_in';
var apiMode = false; // true once logged in through the backend API

document.addEventListener('DOMContentLoaded', async function(){
  APEX.initNav();
  var data = await APEX.loadData();
  var esc = APEX.esc;
  var loggedIn = false;
  try{ loggedIn = sessionStorage.getItem(LOGGED_IN_KEY) === '1'; }catch(e){}

  var loginView = document.getElementById('login-view');
  var adminView = document.getElementById('admin-view');
  var notice = document.getElementById('save-notice');

  function showNotice(msg){
    notice.textContent = msg || 'Saved ✓';
    notice.hidden = false;
    setTimeout(function(){ notice.hidden = true; }, 2500);
  }
  function save(){
    APEX.saveData(data);
    showNotice('Saved ✓ — Export JSON to make it permanent for everyone.');
  }
  function showAdmin(){
    idleStart();
    loginView.hidden = true; adminView.hidden = false;
    renderProducts(); renderNews(); renderServices();
  }
  function showLogin(){
    idleStop();
    loginView.hidden = false; adminView.hidden = true;
  }
  function doLogout(){
    loggedIn = false;
    try{ sessionStorage.removeItem(LOGGED_IN_KEY); }catch(e){}
    if(window.APEX_API) window.APEX_API.logout();
    apiMode = false;
    showLogin();
  }
  // ---- Auto-logout: 2 minute inactivity / away = logout (suraksha) ----
  var IDLE_LIMIT = 120000;
  var LAST_ACTIVE_KEY = 'apex_admin_last_active';
  var idleTimer = null, idleActive = false, lastActivityAt = 0, lastWriteAt = 0;
  function idlePersist() {
    lastWriteAt = Date.now();
    try { localStorage.setItem(LAST_ACTIVE_KEY, String(lastActivityAt)); } catch (e) {}
  }
  function idleStoredAt() {
    try { return parseInt(localStorage.getItem(LAST_ACTIVE_KEY), 10) || 0; } catch (e) { return 0; }
  }
  function idleIsStale() { var t = idleStoredAt(); return !t || (Date.now() - t > IDLE_LIMIT); }
  function idleSchedule(ms) { clearTimeout(idleTimer); idleTimer = setTimeout(idleExpire, ms); }
  function idleExpire() {
    if (!idleActive) return;
    var left = IDLE_LIMIT - (Date.now() - lastActivityAt);
    if (left > 0) { idleSchedule(left); return; }
    idleLogout();
  }
  function idleStart() { idleActive = true; lastActivityAt = Date.now(); idlePersist(); idleSchedule(IDLE_LIMIT); }
  function idleStop() {
    idleActive = false; clearTimeout(idleTimer);
    try { localStorage.removeItem(LAST_ACTIVE_KEY); } catch (e) {}
  }
  function idleLogout() {
    idleStop();
    doLogout();
    var errEl = document.getElementById('login-error');
    errEl.textContent = '2 minute kuch nahi kiya — suraksha ke liye logout ho gaya. Dobara login karo.';
    errEl.hidden = false;
  }
  function idleCheckReturn() {
    if (!idleActive) return;
    var base = Math.max(lastActivityAt, idleStoredAt());
    var left = IDLE_LIMIT - (Date.now() - base);
    if (left <= 0) idleLogout();
    else { lastActivityAt = base; idleSchedule(left); }
  }
  ['pointerdown', 'touchstart', 'keydown', 'input', 'click'].forEach(function (ev) {
    document.addEventListener(ev, function () {
      if (!idleActive) return;
      lastActivityAt = Date.now();
      idleSchedule(IDLE_LIMIT);
      if (Date.now() - lastWriteAt >= 5000) idlePersist();
    }, { passive: true });
  });
  document.addEventListener('visibilitychange', function () {
    if (!idleActive) return;
    if (document.visibilityState === 'hidden') idlePersist();
    else idleCheckReturn();
  });
  window.addEventListener('pagehide', function () { if (idleActive) idlePersist(); });
  window.addEventListener('pageshow', function () {
    if (idleActive) idleCheckReturn();
    else if ((loggedIn || (window.APEX_API && window.APEX_API.isLoggedIn())) && idleIsStale()) idleLogout();
  });

  if(loggedIn && idleIsStale()) idleLogout();
  if(loggedIn && window.APEX_API && window.APEX_API.isLoggedIn()) apiMode = true;
  if(loggedIn) showAdmin(); else showLogin();

  // Save one change to the live backend when logged in through the API.
  // Returns true if the API handled it (local save not needed).
  async function apiSave(kind, item){
    if(!apiMode || !window.APEX_API) return false;
    try{
      if(kind === 'product') await window.APEX_API.saveProduct(item);
      else if(kind === 'stock') await window.APEX_API.setStock(item.id, item.available);
      else if(kind === 'delProduct') await window.APEX_API.deleteProduct(item.id);
      else if(kind === 'news') await window.APEX_API.saveNews(item);
      else if(kind === 'delNews') await window.APEX_API.deleteNews(item.id);
      else if(kind === 'service') await window.APEX_API.saveService(item);
      else if(kind === 'delService') await window.APEX_API.deleteService(item.id);
      return true;
    }catch(err){
      showNotice('Save nahi hua — ' + (err.message || 'backend error'));
      return true; // API attempted; do not also write a stale local copy
    }
  }
  async function refreshAfterApi(){
    data = await APEX.loadData();
  }

  document.getElementById('login-form').addEventListener('submit', async function(e){
    e.preventDefault();
    var pw = document.getElementById('password').value;
    var errEl = document.getElementById('login-error');
    if(!window.APEX_API){
      errEl.textContent = 'Backend se connect nahi ho raha — page reload karke phir try karo.';
      errEl.hidden = false;
      return;
    }
    try{
      await window.APEX_API.login(pw);
      apiMode = true;
      loggedIn = true;
      try{ sessionStorage.setItem(LOGGED_IN_KEY, '1'); }catch(err){}
      errEl.hidden = true;
      data = await APEX.loadData();
      showAdmin();
    } catch(err){
      errEl.textContent = 'Wrong password. Try again.';
      errEl.hidden = false;
    }
  });
  document.getElementById('logout-btn').addEventListener('click', doLogout);
  document.getElementById('reset-btn').addEventListener('click', async function(){
    if(!confirm('Reset all Admin edits and go back to the default data?')) return;
    try{ localStorage.removeItem(APEX.KEY); }catch(e){}
    data = await APEX.loadData();
    renderProducts(); renderNews(); renderServices();
    showNotice('Reset to defaults ✓');
  });
  document.getElementById('export-btn').addEventListener('click', function(){
    download('products.json', JSON.stringify(data.products, null, 2));
    download('news.json', JSON.stringify(data.news, null, 2));
    download('site.json', JSON.stringify({site: data.site, services: data.services}, null, 2));
    showNotice('Exported 3 JSON files — replace the files in data/ with them.');
  });
  function download(name, text){
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], {type: 'application/json'}));
    a.download = name; a.click();
    setTimeout(function(){ URL.revokeObjectURL(a.href); }, 1000);
  }

  // ---- Products ----
  function renderProducts(){
    var tbody = document.querySelector('#products-table tbody');
    tbody.innerHTML = data.products.map(function(p, i){
      return '<tr><td><strong>' + esc(p.name) + '</strong><br><span class="small muted">' + esc(p.detail || '') + '</span></td>' +
        '<td>' + esc(p.category) + '</td>' +
        '<td><input type="number" min="0" step="1" data-i="' + i + '" data-f="price" value="' + (p.price == null ? '' : esc(p.price)) + '" placeholder="Blank"></td>' +
        '<td><select data-i="' + i + '" data-f="available"><option value="1"' + (p.available ? ' selected' : '') + '>Available</option><option value="0"' + (!p.available ? ' selected' : '') + '>Out of Stock</option></select></td>' +
        '<td><button type="button" class="btn btn-outline btn-small" data-del="' + i + '">Delete</button></td></tr>';
    }).join('');
    tbody.querySelectorAll('input,select').forEach(function(el){
      el.addEventListener('change', async function(){
        var i = +el.dataset.i, f = el.dataset.f;
        if(f === 'price'){ var v = el.value.trim(); data.products[i].price = v === '' ? null : Number(v); }
        if(f === 'available'){ data.products[i].available = el.value === '1'; }
        if(apiMode){
          var p = data.products[i];
          await apiSave(f === 'available' ? 'stock' : 'product', p);
          await refreshAfterApi();
          renderProducts();
          showNotice('Saved ✓ — live site par update ho gaya.');
        } else save();
      });
    });
    tbody.querySelectorAll('[data-del]').forEach(function(b){
      b.addEventListener('click', async function(){
        var i = +b.dataset.del;
        if(!confirm('Delete ' + data.products[i].name + '?')) return;
        if(apiMode){
          await apiSave('delProduct', data.products[i]);
          await refreshAfterApi();
          renderProducts();
          showNotice('Deleted ✓ — live site se hata diya.');
        } else { data.products.splice(i, 1); save(); renderProducts(); }
      });
    });
  }
  document.getElementById('add-product-form').addEventListener('submit', async function(e){
    e.preventDefault();
    var price = document.getElementById('np-price').value.trim();
    var np = {
      id: 'p' + Date.now(),
      name: document.getElementById('np-name').value.trim(),
      category: document.getElementById('np-cat').value,
      detail: document.getElementById('np-detail').value.trim(),
      price: price === '' ? null : Number(price),
      priceNote: 'Price on WhatsApp',
      available: document.getElementById('np-stock').value === '1'
    };
    if(apiMode){
      await apiSave('product', np);
      await refreshAfterApi();
      e.target.reset(); renderProducts();
      showNotice('Added ✓ — live site par aa gaya.');
    } else { data.products.push(np); e.target.reset(); save(); renderProducts(); }
  });

  // ---- News ----
  function renderNews(){
    var el = document.getElementById('news-list');
    el.innerHTML = data.news.map(function(n, i){
      return '<div class="card" style="margin-bottom:10px"><strong>' + esc(n.title) + '</strong> <span class="small muted">(' + esc(n.category) + ' • ' + esc(n.date || '') + (n.isDemo ? ' • DEMO' : '') + ')</span><p class="small">' + esc(n.summary) + '</p><p class="small"><a href="' + esc(n.sourceUrl || '#') + '" target="_blank" rel="noopener">' + esc(n.sourceName || n.sourceUrl || '') + '</a></p><button type="button" class="btn btn-outline btn-small" data-news-del="' + i + '">Delete</button></div>';
    }).join('') || '<p>No news items.</p>';
    el.querySelectorAll('[data-news-del]').forEach(function(b){
      b.addEventListener('click', async function(){
        var i = +b.dataset.newsDel;
        if(!confirm('Delete this news item?')) return;
        if(apiMode){
          await apiSave('delNews', data.news[i]);
          await refreshAfterApi();
          renderNews();
          showNotice('Deleted ✓ — live site se hata diya.');
        } else { data.news.splice(i, 1); save(); renderNews(); }
      });
    });
  }
  document.getElementById('add-news-form').addEventListener('submit', async function(e){
    e.preventDefault();
    var src = document.getElementById('nn-source').value.trim();
    if(!/^https:\/\//.test(src)){ alert('Source link must start with https:// and be an official site.'); return; }
    var nn = {
      id: 'n' + Date.now(),
      category: document.getElementById('nn-cat').value,
      title: document.getElementById('nn-title').value.trim(),
      date: document.getElementById('nn-date').value,
      summary: document.getElementById('nn-summary').value.trim(),
      sourceName: document.getElementById('nn-sourcename').value.trim() || 'Official source',
      sourceUrl: src,
      isDemo: false
    };
    if(apiMode){
      await apiSave('news', nn);
      await refreshAfterApi();
      e.target.reset(); renderNews();
      showNotice('Added ✓ — live site par aa gaya.');
    } else { data.news.unshift(nn); e.target.reset(); save(); renderNews(); }
  });

  // ---- Services ----
  function renderServices(){
    var el = document.getElementById('services-list');
    el.innerHTML = data.services.map(function(s, i){
      return '<div style="margin-bottom:12px"><label>Name</label><input data-i="' + i + '" data-f="name" value="' + esc(s.name) + '"><label>Description</label><input data-i="' + i + '" data-f="desc" value="' + esc(s.desc) + '"><button type="button" class="btn btn-outline btn-small" data-service-del="' + i + '">Delete</button></div>';
    }).join('') || '<p>No services.</p>';
    el.querySelectorAll('input').forEach(function(inp){
      inp.addEventListener('change', async function(){
        data.services[+inp.dataset.i][inp.dataset.f] = inp.value.trim();
        if(apiMode){
          await apiSave('service', data.services[+inp.dataset.i]);
          await refreshAfterApi();
          renderServices();
          showNotice('Saved ✓ — live site par update ho gaya.');
        } else save();
      });
    });
    el.querySelectorAll('[data-service-del]').forEach(function(b){
      b.addEventListener('click', async function(){
        var i = +b.dataset.serviceDel;
        if(!confirm('Delete ' + data.services[i].name + '?')) return;
        if(apiMode){
          await apiSave('delService', data.services[i]);
          await refreshAfterApi();
          renderServices();
          showNotice('Deleted ✓ — live site se hata diya.');
        } else { data.services.splice(i, 1); save(); renderServices(); }
      });
    });
  }

  document.getElementById('add-service-form').addEventListener('submit', async function(e){
    e.preventDefault();
    var name = document.getElementById('ns-name').value.trim();
    var desc = document.getElementById('ns-desc').value.trim();
    var icon = document.getElementById('ns-icon').value.trim() || '📋';
    if(!name){ alert('Service ka naam likho.'); return; }
    var slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    if(!slug || data.services.some(function(s){ return s.id === slug; })) slug = (slug || 'service') + '-' + Date.now().toString(36);
    var ns = { id: slug, name: name, desc: desc, icon: icon };
    if(apiMode){
      await apiSave('service', ns);
      await refreshAfterApi();
      e.target.reset(); renderServices();
      showNotice('Added ✓ — live site par aa gaya.');
    } else { data.services.push(ns); e.target.reset(); save(); renderServices(); }
  });

  // ---- Change password (backend only) ----
  var cpForm = document.getElementById('change-password-form');
  if(cpForm){
    cpForm.addEventListener('submit', async function(e){
      e.preventDefault();
      var cur = document.getElementById('cp-current').value;
      var nxt = document.getElementById('cp-new').value;
      var msg = document.getElementById('cp-msg');
      if(!apiMode || !window.APEX_API){ msg.textContent = 'Password tabhi badlega jab backend se login ho.'; msg.hidden = false; return; }
      if(nxt.length < 8){ msg.textContent = 'Naya password kam se kam 8 characters ka hona chahiye.'; msg.hidden = false; return; }
      try{
        await window.APEX_API.changePassword(cur, nxt);
        msg.textContent = 'Password badal gaya ✓ — aage se naya password use karo.';
        msg.hidden = false;
        e.target.reset();
      }catch(err){
        msg.textContent = 'Nahi badla — ' + (err.message || 'current password galat ho sakta hai.');
        msg.hidden = false;
      }
    });
  }
});
