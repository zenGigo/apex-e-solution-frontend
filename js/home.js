// Home page renderer: Services + News, from APEX_DATA.
// Service par click karne par enquiry popup (modal) khulta hai —
// usme service ka naam, "service chahiye ya enquiry" aur WhatsApp button hota hai.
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
      return '<article class="card service-card' + hl + '" tabindex="0" role="button" data-service="' + esc(s.name) + '" aria-label="' + esc(s.name) + ' — enquiry ke liye click karo"><div class="service-icon" aria-hidden="true">' + esc(s.icon || '✅') + '</div>' + badge + '<h3>' + esc(s.name) + '</h3><p>' + esc(s.desc) + '</p></article>';
    }).join('');
    // Popup wiring: kisi bhi service card par click / Enter
    var overlay = document.getElementById('service-modal');
    var nameEl = document.getElementById('modal-service-name');
    var enquiryEl = document.getElementById('modal-enquiry');
    var waBtn = document.getElementById('modal-whatsapp');
    var currentService = '';
    function waLink(){
      var msg = 'Namaste APEX - E - SOLUTION, mujhe ' + currentService + ' service chahiye.';
      var q = enquiryEl ? enquiryEl.value.trim() : '';
      if(q) msg += '\nMeri enquiry: ' + q;
      return 'https://wa.me/917016131768?text=' + encodeURIComponent(msg);
    }
    function openModal(serviceName){
      if(!overlay) return;
      currentService = serviceName;
      if(nameEl) nameEl.textContent = serviceName;
      if(enquiryEl) enquiryEl.value = '';
      if(waBtn) waBtn.href = waLink();
      overlay.classList.add('open');
      overlay.setAttribute('aria-hidden', 'false');
      if(enquiryEl) enquiryEl.focus();
    }
    function closeModal(){
      if(!overlay) return;
      overlay.classList.remove('open');
      overlay.setAttribute('aria-hidden', 'true');
    }
    sList.addEventListener('click', function(e){
      var card = e.target.closest ? e.target.closest('.service-card') : null;
      if(card) openModal(card.getAttribute('data-service') || card.querySelector('h3').textContent);
    });
    sList.addEventListener('keydown', function(e){
      if(e.key === 'Enter' || e.key === ' '){
        var card = e.target.closest ? e.target.closest('.service-card') : null;
        if(card){ e.preventDefault(); openModal(card.getAttribute('data-service') || card.querySelector('h3').textContent); }
      }
    });
    if(enquiryEl) enquiryEl.addEventListener('input', function(){ if(waBtn) waBtn.href = waLink(); });
    var closeBtn = document.getElementById('modal-close');
    var cancelBtn = document.getElementById('modal-cancel');
    if(closeBtn) closeBtn.addEventListener('click', closeModal);
    if(cancelBtn) cancelBtn.addEventListener('click', closeModal);
    if(overlay) overlay.addEventListener('click', function(e){ if(e.target === overlay) closeModal(); });
    document.addEventListener('keydown', function(e){ if(e.key === 'Escape') closeModal(); });
  }
  // News
  var nList = document.getElementById('news-list');
  if(nList){
    if(!data.news || data.news.length === 0){
      nList.innerHTML = '<article class="card news-card"><h3>Abhi koi khabar nahi hai</h3><p>Roz subah nayi Vacancy / Exam / Sarkari Yojana ki khabar yahan aayegi — official source link ke saath.</p></article>';
    } else {
    nList.innerHTML = data.news.map(function(n){
      var src = n.sourceUrl ? '<a href="' + esc(n.sourceUrl) + '" target="_blank" rel="noopener">Source: ' + esc(n.sourceName || 'Official source') + ' ↗</a>' : '';
      return '<article class="card news-card"><div><span class="badge-new">NEW</span><span class="news-cat">' + esc(n.category) + '</span></div><h3>' + esc(n.title) + '</h3><div class="news-date">' + esc(n.date || '') + '</div><p>' + esc(n.summary) + '</p><div>' + src + '</div><a class="btn btn-outline btn-small" href="' + esc(n.sourceUrl || '#') + '" target="_blank" rel="noopener">Read More →</a></article>';
    }).join('');
    }
  }
});
