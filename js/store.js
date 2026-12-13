// Store page: search, category chips, stock filter, WhatsApp Order (disabled if Out of Stock).
document.addEventListener('DOMContentLoaded', async function(){
  APEX.initNav(); APEX.renderContact();
  var data = await APEX.loadData();
  var esc = APEX.esc;
  var products = data.products || [];
  var cats = ['All'].concat(Array.from(new Set(products.map(function(p){ return p.category; }))));
  var activeCat = 'All', query = '', stock = 'all';
  var chipsEl = document.getElementById('category-chips');
  var listEl = document.getElementById('product-list');
  var countEl = document.getElementById('count');

  function priceText(p){
    if(p.price != null && p.price !== '') return '₹' + esc(p.price);
    return esc(p.priceNote || 'Price on WhatsApp');
  }
  function renderChips(){
    chipsEl.innerHTML = cats.map(function(c){
      return '<button type="button" class="chip' + (c === activeCat ? ' active' : '') + '" data-cat="' + esc(c) + '">' + esc(c) + '</button>';
    }).join('');
    chipsEl.querySelectorAll('.chip').forEach(function(b){
      b.addEventListener('click', function(){ activeCat = b.dataset.cat; renderChips(); render(); });
    });
  }
  function render(){
    var filtered = products.filter(function(p){
      var okCat = activeCat === 'All' || p.category === activeCat;
      var okQ = !query || (p.name + ' ' + p.detail + ' ' + p.category).toLowerCase().includes(query);
      var okStock = stock === 'all' || (stock === 'available' ? p.available : !p.available);
      return okCat && okQ && okStock;
    });
    countEl.textContent = 'Showing ' + filtered.length + ' of ' + products.length + ' products';
    if(!filtered.length){
      listEl.innerHTML = '<p class="card">No products match. Try a different search or category.</p>';
      return;
    }
    listEl.innerHTML = filtered.map(function(p){
      var badge = p.available
        ? '<span class="stock ok">● Available</span>'
        : '<span class="stock out">● Out of Stock</span>';
      var btn = p.available
        ? '<a class="btn btn-green" href="' + APEX.waLink('Namaste APEX - E - SOLUTION, mujhe ye saman chahiye: ' + p.name + ' (' + p.detail + '). Price kya hai?') + '" target="_blank" rel="noopener">WhatsApp Order</a>'
        : '<button class="btn btn-green" type="button" disabled>WhatsApp Order (Out of Stock)</button>';
      var img = p.image ? '<img class="product-img" src="' + esc(p.image) + '" alt="' + esc(p.name) + '" loading="lazy">' : '';
      return '<article class="card product-card">' + img + '<div class="product-top"><div><h3>' + esc(p.name) + '</h3><p class="muted">' + esc(p.detail) + ' • ' + esc(p.category) + '</p></div>' + badge + '</div><div class="price">' + priceText(p) + '</div>' + btn + '</article>';
    }).join('');
  }
  document.getElementById('search').addEventListener('input', function(e){ query = e.target.value.trim().toLowerCase(); render(); });
  document.getElementById('stock-filter').addEventListener('change', function(e){ stock = e.target.value; render(); });
  renderChips(); render();
});
