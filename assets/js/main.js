// TrailMatrix Shared JS
// Renders featured, lists, detail, and booking totals from data/mountains.json
(function(){
  // Theme toggle
  const themeToggle = document.getElementById('theme-toggle');
  const themeIcon = document.getElementById('theme-icon');
  const currentTheme = localStorage.getItem('theme') || 'dark';
  
  document.documentElement.setAttribute('data-theme', currentTheme);
  if(themeIcon) themeIcon.textContent = currentTheme === 'dark' ? '☀️' : '🌙';

  themeToggle?.addEventListener('click', () => {
    const theme = document.documentElement.getAttribute('data-theme');
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    if(themeIcon) themeIcon.textContent = newTheme === 'dark' ? '☀️' : '🌙';
  });

  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.nav-links');
  navToggle?.addEventListener('click',()=>{
    const open = navLinks.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', open? 'true':'false');
  });

  const $ = (sel, root=document) => root.querySelector(sel);
  const $$ = (sel, root=document) => Array.from(root.querySelectorAll(sel));

  const fmtPHP = v => `₱${Number(v).toLocaleString('en-PH')}`;

  // Static mountain data - no server required!
  const MOUNTAINS_DATA = [
    {
      "id": "twotrees",
      "name": "Two Trees Peak",
      "imageFile": "Two Trees Peak.jpg",
      "difficulty": "Easy",
      "time": "30–45 minutes",
      "distanceKm": 1.5,
      "entryFee": 20,
      "environmentalFee": 50,
      "guideFees": { "standard": 150, "premium": 500 },
      "ratio": "1:10",
      "summary": "Gentle ascent with city-and-valley views; ideal for first-timers.",
      "features": ["City Overlook", "Beginner Friendly", "Short Hike"]
    },
    {
      "id": "aniningpan",
      "name": "Aniningpan Ridge",
      "imageFile": "Aniningpan Ridge.jpg",
      "difficulty": "Moderate",
      "time": "2–3 hours",
      "distanceKm": 6,
      "entryFee": 50,
      "environmentalFee": 50,
      "guideFees": { "standard": 150, "premium": 500 },
      "ratio": "1:7",
      "summary": "Long ridgeline walk with rolling terrain and windy viewpoints.",
      "features": ["Ridge Walk", "Breezy Vistas", "Rolling Terrain"]
    },
    {
      "id": "tralala",
      "name": "Mt. Tralala",
      "imageFile": "Mt. Tralala.jpg",
      "difficulty": "Hard",
      "time": "4–6 hours",
      "distanceKm": 10,
      "entryFee": 100,
      "environmentalFee": 50,
      "guideFees": { "standard": 150, "premium": 500 },
      "ratio": "1:5",
      "summary": "Steeper pitches and forested segments for experienced hikers.",
      "features": ["Steep Ascent", "Forest Shade", "Challenging"]
    },
    {
      "id": "capistrano",
      "name": "Mt. Capistrano",
      "imageFile": "Mt. Capistrano.jpg",
      "difficulty": "Moderate",
      "time": "1–2 hours",
      "distanceKm": 5,
      "entryFee": 100,
      "environmentalFee": 50,
      "guideFees": { "standard": 150, "premium": 500 },
      "ratio": "1:5",
      "summary": "Scenic peak with limestone outcrops and iconic summit views.",
      "features": ["Panoramic Views", "Limestone Outcrops", "Popular"]
    },
    {
      "id": "pamolao",
      "name": "Pamolao Ridge",
      "imageFile": "Pamolao Ridge.jpg",
      "difficulty": "Moderate",
      "time": "2–3 hours",
      "distanceKm": 7,
      "entryFee": 50,
      "environmentalFee": 50,
      "guideFees": { "standard": 150, "premium": 500 },
      "ratio": "1:7",
      "summary": "Open ridge with grassland segments and long valley panoramas.",
      "features": ["Grasslands", "Long Vistas", "Sunset Spots"]
    },
    {
      "id": "kiamo",
      "name": "Mt. Kiamo",
      "imageFile": "Mt. Kiamo.jpg",
      "difficulty": "Hard",
      "time": "4–6 hours",
      "distanceKm": 11,
      "entryFee": 100,
      "environmentalFee": 50,
      "guideFees": { "standard": 150, "premium": 500 },
      "ratio": "1:5",
      "summary": "Longer approach with endurance-demanding sections and forest cover.",
      "features": ["Endurance", "Forest Cover", "Challenging"]
    }
  ];

  function getMountains(){
    // Return static data directly - no fetch needed!
    return Promise.resolve(MOUNTAINS_DATA);
  }

  function mountCard(m){
    const imgSrc = m.imageFile ? `assets/img/${encodeURIComponent(m.imageFile)}` : `assets/img/${m.id}.jpg`;
    return `<article class="card">
      <div class="media ${m.id}"><img loading="lazy" src="${imgSrc}" alt="${m.name} mountain trail" onerror="this.parentElement.style.background='linear-gradient(135deg,#2b8a3e,#82c91e)'" /></div>
      <div class="body">
        <h3>${m.name}</h3>
        <p class="mb-1">Difficulty: <strong>${m.difficulty}</strong> • Time: <strong>${m.time}</strong></p>
        <p class="mb-1">Entrance: <strong>${fmtPHP(m.entryFee)}</strong> • Env: <strong>${fmtPHP(m.environmentalFee)}</strong></p>
        <p class="mb-1">Guide (optional): <strong>${fmtPHP(m.guideFees.standard)}</strong> standard / <strong>${fmtPHP(m.guideFees.premium)}</strong> premium</p>
        <div class="badges">
          ${m.features.map(f=>`<span class="badge">${f}</span>`).join('')}
        </div>
        <div class="mt-2">
          <a class="btn sm" href="mountain.html?id=${m.id}">View Details</a>
          <a class="btn sm secondary" href="booking.html?mountain=${m.id}">Book Now</a>
        </div>
      </div>
    </article>`;
  }

  function q(key){
    const u = new URL(location.href);
    return u.searchParams.get(key);
  }

  // Home: Featured carousel & How it Works is static in HTML; we fill featured
  (async function onHome(){
    const track = $('#featured-mountains');
    if(!track) return;
    try{
      const data = await getMountains();
      track.innerHTML = data.slice(0,6).map(m=>`<div class="carousel-item">${mountCard(m)}</div>`).join('');
      const prev = $('#feature-prev');
      const next = $('#feature-next');
      prev?.addEventListener('click',()=> track.scrollBy({left:-300,behavior:'smooth'}));
      next?.addEventListener('click',()=> track.scrollBy({left: 300,behavior:'smooth'}));
    } catch(e){ console.warn(e); }
  })();

  // Explore: grid
  (async function onExplore(){
    const list = $('#mountain-list');
    if(!list) return;
    try{
      const data = await getMountains();
      list.innerHTML = data.map(m=>mountCard(m)).join('');
    } catch(e){ list.innerHTML = '<p>Failed to load trails.</p>'; }
  })();

  // Mountain detail
  (async function onDetail(){
    const wrap = $('#mountain-detail');
    if(!wrap) return;
    try{
      const id = q('id');
      const data = await getMountains();
      const m = data.find(x=>x.id===id) || data[0];
      const imgSrc = m.imageFile ? `assets/img/${encodeURIComponent(m.imageFile)}` : `assets/img/${m.id}.jpg`;
      wrap.innerHTML = `
        <div class="card">
          <div class="media ${m.id}" style="height:220px"><img loading="lazy" src="${imgSrc}" alt="${m.name} mountain trail" onerror="this.parentElement.style.background='linear-gradient(135deg,#2b8a3e,#82c91e)'" /></div>
          <div class="body">
            <h2 class="m-0">${m.name} Trail Details</h2>
            <p class="mt-1">${m.summary}</p>
            <ul class="list mt-2">
              <li>Difficulty: <strong>${m.difficulty}</strong></li>
              <li>Estimated time: <strong>${m.time}</strong></li>
              <li>Distance: <strong>${m.distanceKm} km</strong></li>
              <li>Guide requirement: <strong>Optional</strong></li>
            </ul>
            <div class="mt-2">
              <a class="btn" href="booking.html?mountain=${m.id}">Reserve Your Slot</a>
            </div>
          </div>
        </div>

        <div class="section mt-2">
          <h3 class="m-0">Safety Guidelines</h3>
          <ul class="list mt-1">
            <li>Check weather before your hike and avoid storms.</li>
            <li>Follow Leave No Trace principles.</li>
            <li>Bring adequate water, sun protection, and a first aid kit.</li>
            <li>Save local emergency numbers.</li>
          </ul>
        </div>
      `;
    } catch(e){ wrap.innerHTML = '<p>Failed to load trail details.</p>'; }
  })();

  // Booking page
  (async function onBooking(){
    const form = $('#booking-form');
    if(!form) return;
    const mountainSelect = $('#mountain');
    const dateInput = $('#date');
    const guideSelect = $('#guide');
    const visitorsInput = $('#visitors');
    const breakdown = $('#breakdown');
    const totalEl = $('#total');
    const confirmWrap = $('#confirm-wrap');

    let data = [];

    try{
      data = await getMountains();
      mountainSelect.innerHTML = data.map(m=>`<option value="${m.id}">${m.name} — ${m.difficulty}</option>`).join('');
      const pre = q('mountain');
      if(pre){ mountainSelect.value = pre; }
    } catch(e){ breakdown.textContent = 'Failed loading pricing'; }

    function calc(){
      const m = data.find(x=>x.id===mountainSelect.value);
      if(!m) return { total:0, lines:[] };
      const n = Math.max(1, parseInt(visitorsInput.value||'1',10));
      const entry = (m.entryFee + m.environmentalFee) * n;
      let guide = 0;
      if(guideSelect.value === 'standard') guide = m.guideFees.standard;
      if(guideSelect.value === 'premium') guide = m.guideFees.premium;
      const total = entry + guide;
      return { total, lines: [
        `Trail Fee: ${fmtPHP(m.entryFee)} x ${n} = ${fmtPHP(m.entryFee*n)}`,
        `Environmental Fee: ${fmtPHP(m.environmentalFee)} x ${n} = ${fmtPHP(m.environmentalFee*n)}`,
        `Guide Fee: ${guide? fmtPHP(guide): '₱0'} (per group)`
      ] };
    }

    function render(){
      const r = calc();
      breakdown.innerHTML = r.lines.map(l=>`<div>${l}</div>`).join('');
      totalEl.textContent = fmtPHP(r.total);
    }

    ['change','input'].forEach(evt=>{
      form.addEventListener(evt, render);
    });

    render();

    form.addEventListener('submit', (e)=>{
      e.preventDefault();
      const r = calc();
      const id = Math.random().toString(36).slice(2,8).toUpperCase();
      // persist booking to localStorage for admin page
      const booking = {
        ref: id,
        mountain: mountainSelect.value,
        date: dateInput.value,
        time: $('#time').value,
        guide: guideSelect.value,
        visitors: visitorsInput.value,
        total: r.total,
        createdAt: new Date().toISOString()
      };
      const existing = JSON.parse(localStorage.getItem('tm_bookings')||'[]');
      existing.push(booking);
      localStorage.setItem('tm_bookings', JSON.stringify(existing));
      confirmWrap.innerHTML = `
        <div class="card mt-2">
          <div class="body">
            <h3 class="m-0">Thank you! Your booking is confirmed.</h3>
            <p class="mt-1">Reference: <strong>${id}</strong></p>
            <p class="m-0">Total Paid on Site: <strong>${fmtPHP(r.total)}</strong></p>
            <p class="mt-1">You'll receive a confirmation email with a QR code for entry.</p>
          </div>
        </div>
      `;
      confirmWrap.classList.remove('hidden');
      form.reset();
      render();
      window.scrollTo({top:confirmWrap.offsetTop - 80, behavior:'smooth'});
    });
  })();
})();
