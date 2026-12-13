// Admin Panel — local, client-side only.
// CHANGE THIS before going live. Do not share it in chat.
// This is a small-shop demo lock, not server security: anyone who can read
// this file can see the password, so never rely on it alone for a live site
// that holds private data. For the live Cloudflare/Workers version, replace
// this with a real server-side login.
var ADMIN_PASSWORD = 'apex123';
var LOGGED_IN_KEY = 'apex_admin_logged_in';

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
    loginView.hidden = true; adminView.hidden = false;
    renderProducts(); renderNews(); renderServices();
  }
  function showLogin(){
    loginView.hidden = false; adminView.hidden = true;
  }
  if(loggedIn) showAdmin(); else showLogin();

  document.getElementById('login-form').addEventListener('submit', function(e){
    e.preventDefault();
    var pw = document.getElementById('password').value;
    if(pw === ADMIN_PASSWORD){
      try{ sessionStorage.setItem(LOGGED_IN_KEY, '1'); }catch(err){}
      document.getElementById('login-error').hidden = true;
      showAdmin();
    } else {
      document.getElementById('login-error').hidden = false;
    }
  });
  document.getElementById('logout-btn').addEventListener('click', function(){
    try{ sessionStorage.removeItem(LOGGED_IN_KEY); }catch(e){}
    showLogin();
  });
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
      el.addEventListener('change', function(){
        var i = +el.dataset.i, f = el.dataset.f;
        if(f === 'price'){ var v = el.value.trim(); data.products[i].price = v === '' ? null : Number(v); }
        if(f === 'available'){ data.products[i].available = el.value === '1'; }
        save();
      });
    });
    tbody.querySelectorAll('[data-del]').forEach(function(b){
      b.addEventListener('click', function(){
        var i = +b.dataset.del;
        if(!confirm('Delete ' + data.products[i].name + '?')) return;
        data.products.splice(i, 1); save(); renderProducts();
      });
    });
  }
  document.getElementById('add-product-form').addEventListener('submit', function(e){
    e.preventDefault();
    var price = document.getElementById('np-price').value.trim();
    data.products.push({
      id: 'p' + Date.now(),
      name: document.getElementById('np-name').value.trim(),
      category: document.getElementById('np-cat').value,
      detail: document.getElementById('np-detail').value.trim(),
      price: price === '' ? null : Number(price),
      priceNote: 'Price on WhatsApp',
      available: document.getElementById('np-stock').value === '1'
    });
    e.target.reset(); save(); renderProducts();
  });

  // ---- News ----
  function renderNews(){
    var el = document.getElementById('news-list');
    el.innerHTML = data.news.map(function(n, i){
      return '<div class="card" style="margin-bottom:10px"><strong>' + esc(n.title) + '</strong> <span class="small muted">(' + esc(n.category) + ' • ' + esc(n.date || '') + (n.isDemo ? ' • DEMO' : '') + ')</span><p class="small">' + esc(n.summary) + '</p><p class="small"><a href="' + esc(n.sourceUrl || '#') + '" target="_blank" rel="noopener">' + esc(n.sourceName || n.sourceUrl || '') + '</a></p><button type="button" class="btn btn-outline btn-small" data-news-del="' + i + '">Delete</button></div>';
    }).join('') || '<p>No news items.</p>';
    el.querySelectorAll('[data-news-del]').forEach(function(b){
      b.addEventListener('click', function(){
        var i = +b.dataset.newsDel;
        if(!confirm('Delete this news item?')) return;
        data.news.splice(i, 1); save(); renderNews();
      });
    });
  }
  document.getElementById('add-news-form').addEventListener('submit', function(e){
    e.preventDefault();
    var src = document.getElementById('nn-source').value.trim();
    if(!/^https:\/\//.test(src)){ alert('Source link must start with https:// and be an official site.'); return; }
    data.news.unshift({
      id: 'n' + Date.now(),
      category: document.getElementById('nn-cat').value,
      title: document.getElementById('nn-title').value.trim(),
      date: document.getElementById('nn-date').value,
      summary: document.getElementById('nn-summary').value.trim(),
      sourceName: document.getElementById('nn-sourcename').value.trim() || 'Official source',
      sourceUrl: src,
      isDemo: false
    });
    e.target.reset(); save(); renderNews();
  });

  // ---- Services ----
  function renderServices(){
    var el = document.getElementById('services-list');
    el.innerHTML = data.services.map(function(s, i){
      return '<div style="margin-bottom:12px"><label>Name</label><input data-i="' + i + '" data-f="name" value="' + esc(s.name) + '"><label>Description</label><input data-i="' + i + '" data-f="desc" value="' + esc(s.desc) + '"></div>';
    }).join('');
    el.querySelectorAll('input').forEach(function(inp){
      inp.addEventListener('change', function(){
        data.services[+inp.dataset.i][inp.dataset.f] = inp.value.trim();
        save();
      });
    });
  }
});
