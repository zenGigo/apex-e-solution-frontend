// Home page renderer: Services + News, from APEX_DATA.
document.addEventListener('DOMContentLoaded', async function(){
  APEX.initNav(); APEX.renderContact();
  var data = await APEX.loadData();
  var esc = APEX.esc;
  // Services
  var sList = document.getElementById('services-list');
  if(sList){
    sList.innerHTML = data.services.map(function(s){
      var hl = s.highlight ? ' service-highlight' : '';
      var badge = s.highlight ? '<span class="highlight-badge">⭐ Popular Service</span><br>' : '';
      return '<article class="card service-card' + hl + '"><div class="service-icon" aria-hidden="true">' + esc(s.icon || '✅') + '</div>' + badge + '<h3>' + esc(s.name) + '</h3><p>' + esc(s.desc) + '</p></article>';
    }).join('');
  }
  // News
  var nList = document.getElementById('news-list');
  if(nList){
    nList.innerHTML = data.news.map(function(n){
      var demo = n.isDemo ? '<span class="news-demo">⚠️ DEMO EXAMPLE — asli khabar nahi hai</span>' : '';
      var src = n.sourceUrl ? '<a href="' + esc(n.sourceUrl) + '" target="_blank" rel="noopener">Source: ' + esc(n.sourceName || 'Official source') + ' ↗</a>' : '';
      return '<article class="card news-card"><div><span class="badge-new">NEW</span><span class="news-cat">' + esc(n.category) + '</span></div><h3>' + esc(n.title) + '</h3><div class="news-date">' + esc(n.date || '') + '</div><p>' + esc(n.summary) + '</p>' + demo + '<div>' + src + '</div><a class="btn btn-outline btn-small" href="' + esc(n.sourceUrl || '#') + '" target="_blank" rel="noopener">Read More →</a></article>';
    }).join('');
  }
});
