// TrailMatrix Admin Dashboard - Enhanced Booking Management
(function(){
  const loginView = document.getElementById('login-view');
  const dash = document.getElementById('dashboard');
  const loginForm = document.getElementById('admin-login-form');
  const mtBody = document.getElementById('mountain-tbody');
  const bkBody = document.getElementById('booking-tbody');
  const bkEmpty = document.getElementById('booking-empty');
  const exportBtn = document.getElementById('export-bookings');
  const exportCsvBtn = document.getElementById('export-csv');
  const clearBtn = document.getElementById('clear-bookings');
  const logoutBtn = document.getElementById('logout');
  
  const searchInput = document.getElementById('search-booking');
  const filterStatus = document.getElementById('filter-status');
  const filterMountain = document.getElementById('filter-mountain');
  const filterDate = document.getElementById('filter-date');
  const resetFilters = document.getElementById('reset-filters');

  const AUTH_KEY = 'tm_admin';
  const CLOSED_PREFIX = 'tm_closed_';
  const BOOKINGS_KEY = 'tm_bookings';

  let allMountains = [];
  let allBookings = [];

  // Initialize sample booking data if none exists
  function initSampleData(){
    const existing = localStorage.getItem(BOOKINGS_KEY);
    if(!existing || existing==='[]'){
      const sample = [
        {ref:'ABC123',mountain:'capistrano',date:'2025-11-28',time:'05:00',visitors:'4',guide:'premium',total:600,status:'confirmed',createdAt:'2025-11-20T08:30:00Z'},
        {ref:'XYZ789',mountain:'twotrees',date:'2025-11-26',time:'06:00',visitors:'2',guide:'standard',total:290,status:'confirmed',createdAt:'2025-11-21T10:15:00Z'},
        {ref:'DEF456',mountain:'kiamo',date:'2025-11-30',time:'04:30',visitors:'5',guide:'premium',total:850,status:'pending',createdAt:'2025-11-22T14:20:00Z'},
        {ref:'GHI012',mountain:'aniningpan',date:'2025-11-27',time:'05:30',visitors:'3',guide:'none',total:300,status:'confirmed',createdAt:'2025-11-23T09:45:00Z'},
        {ref:'JKL345',mountain:'tralala',date:'2025-12-01',time:'05:00',visitors:'6',guide:'standard',total:1050,status:'cancelled',createdAt:'2025-11-24T11:00:00Z'}
      ];
      localStorage.setItem(BOOKINGS_KEY, JSON.stringify(sample));
    }
  }

  function isAuthed(){ return localStorage.getItem(AUTH_KEY)==='1'; }
  function auth(){ localStorage.setItem(AUTH_KEY,'1'); }
  function deauth(){ localStorage.removeItem(AUTH_KEY); }

  function showDashboard(){ loginView.classList.add('hidden'); dash.classList.remove('hidden'); renderAll(); }
  function showLogin(){ dash.classList.add('hidden'); loginView.classList.remove('hidden'); }

  loginForm?.addEventListener('submit', e => {
    e.preventDefault();
    const user = document.getElementById('admin-user').value.trim();
    const pass = document.getElementById('admin-pass').value.trim();
    if(user==='admin' && pass==='matrix123') { auth(); showDashboard(); }
    else { alert('Invalid credentials. Use admin / matrix123'); }
  });

  logoutBtn?.addEventListener('click', ()=> { deauth(); showLogin(); });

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

  function loadMountains(){
    // Return static data directly - no fetch needed!
    return Promise.resolve(MOUNTAINS_DATA);
  }

  function getBookings(){
    return JSON.parse(localStorage.getItem(BOOKINGS_KEY)||'[]');
  }

  function saveBookings(bookings){
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
  }

  function renderMountains(list){
    allMountains = list;
    mtBody.innerHTML = list.map(m => {
      const closed = localStorage.getItem(CLOSED_PREFIX + m.id)==='1';
      const bookingCount = allBookings.filter(b=>b.mountain===m.id).length;
      return `<tr data-id="${m.id}">
        <td><strong>${m.name}</strong><br><small style="color:#868e96">${bookingCount} bookings</small></td>
        <td>${m.difficulty}</td>
        <td>₱${m.entryFee}</td>
        <td>₱${m.environmentalFee}</td>
        <td>₱${m.guideFees.standard}</td>
        <td>₱${m.guideFees.premium}</td>
        <td class="${closed? 'status-closed':'status-open'}">${closed? '🔒 Closed':'✅ Open'}</td>
        <td><button class="inline-btn small toggle" type="button">${closed? 'Open':'Close'}</button></td>
      </tr>`;
    }).join('');

    mtBody.querySelectorAll('button.toggle').forEach(btn => {
      btn.addEventListener('click', () => {
        const tr = btn.closest('tr');
        const id = tr.dataset.id;
        const key = CLOSED_PREFIX + id;
        const closed = localStorage.getItem(key)==='1';
        if(closed) localStorage.removeItem(key); else localStorage.setItem(key,'1');
        renderAll();
      });
    });

    // populate mountain filter
    filterMountain.innerHTML = '<option value="">All</option>' + 
      list.map(m=>`<option value="${m.id}">${m.name}</option>`).join('');
  }

  function renderStats(){
    const pending = allBookings.filter(b=>b.status==='pending').length;
    const confirmed = allBookings.filter(b=>b.status==='confirmed').length;
    const total = allBookings.length;
    const revenue = allBookings.filter(b=>b.status!=='cancelled').reduce((sum,b)=>sum+(b.total||0),0);
    
    document.getElementById('stat-total').textContent = total;
    document.getElementById('stat-pending').textContent = pending;
    document.getElementById('stat-confirmed').textContent = confirmed;
    document.getElementById('stat-revenue').textContent = `₱${revenue.toLocaleString('en-PH')}`;
  }

  function getFilteredBookings(){
    let filtered = [...allBookings];
    const search = searchInput.value.toLowerCase();
    const status = filterStatus.value;
    const mountain = filterMountain.value;
    const date = filterDate.value;

    if(search){
      filtered = filtered.filter(b => 
        b.ref.toLowerCase().includes(search) ||
        b.mountain.toLowerCase().includes(search) ||
        (b.date||'').includes(search)
      );
    }
    if(status) filtered = filtered.filter(b=> b.status === status);
    if(mountain) filtered = filtered.filter(b=> b.mountain === mountain);
    if(date) filtered = filtered.filter(b=> b.date === date);

    return filtered;
  }

  function renderBookings(){
    allBookings = getBookings();
    
    // ensure all bookings have a status (default to pending)
    allBookings = allBookings.map(b => ({...b, status: b.status || 'pending'}));
    saveBookings(allBookings);

    const filtered = getFilteredBookings();
    renderStats();

    if(!filtered.length){
      bkBody.innerHTML='';
      bkEmpty.classList.remove('hidden');
      return;
    }
    bkEmpty.classList.add('hidden');

    bkBody.innerHTML = filtered.map((b,idx) => {
      const mountain = allMountains.find(m=>m.id===b.mountain);
      const mName = mountain ? mountain.name : b.mountain;
      const statusClass = `status-${b.status||'pending'}`;
      const statusText = (b.status||'pending').toUpperCase();
      
      return `<tr data-idx="${allBookings.indexOf(b)}">
        <td><strong>${b.ref}</strong></td>
        <td>${mName}</td>
        <td>${b.date||'—'}</td>
        <td>${b.time||'—'}</td>
        <td>${b.visitors}</td>
        <td>${b.guide}</td>
        <td><strong>₱${b.total}</strong></td>
        <td class="${statusClass}">${statusText}</td>
        <td>
          ${b.status !== 'confirmed' ? `<button class="inline-btn small secondary confirm-btn">✓ Confirm</button> ` : ''}
          ${b.status !== 'cancelled' ? `<button class="inline-btn small danger cancel-btn">✗ Cancel</button>` : ''}
        </td>
      </tr>`;
    }).join('');

    // attach event handlers
    bkBody.querySelectorAll('.confirm-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.closest('tr').dataset.idx);
        allBookings[idx].status = 'confirmed';
        saveBookings(allBookings);
        renderBookings();
      });
    });

    bkBody.querySelectorAll('.cancel-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if(!confirm('Cancel this booking?')) return;
        const idx = parseInt(btn.closest('tr').dataset.idx);
        allBookings[idx].status = 'cancelled';
        saveBookings(allBookings);
        renderBookings();
      });
    });
  }

  function exportBookings(){
    const data = JSON.stringify(allBookings, null, 2);
    const blob = new Blob([data], {type:'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `trailmatrix-bookings-${new Date().toISOString().slice(0,10)}.json`;
    a.click();
    setTimeout(()=> URL.revokeObjectURL(url), 2000);
  }

  function exportCSV(){
    const headers = ['Ref','Mountain','Date','Time','Visitors','Guide','Total','Status','Created'];
    const rows = allBookings.map(b => {
      const mountain = allMountains.find(m=>m.id===b.mountain);
      return [
        b.ref,
        mountain ? mountain.name : b.mountain,
        b.date||'',
        b.time||'',
        b.visitors,
        b.guide,
        b.total,
        b.status||'pending',
        b.createdAt||''
      ].map(v => `"${v}"`).join(',');
    });
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], {type:'text/csv'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `trailmatrix-bookings-${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
    setTimeout(()=> URL.revokeObjectURL(url), 2000);
  }

  function clearBookings(){
    if(!confirm('⚠️ Clear all bookings? This cannot be undone.')) return;
    localStorage.removeItem(BOOKINGS_KEY);
    allBookings = [];
    renderBookings();
  }

  exportBtn?.addEventListener('click', exportBookings);
  exportCsvBtn?.addEventListener('click', exportCSV);
  clearBtn?.addEventListener('click', clearBookings);

  // filter listeners
  searchInput?.addEventListener('input', renderBookings);
  filterStatus?.addEventListener('change', renderBookings);
  filterMountain?.addEventListener('change', renderBookings);
  filterDate?.addEventListener('change', renderBookings);
  resetFilters?.addEventListener('click', ()=>{
    searchInput.value='';
    filterStatus.value='';
    filterMountain.value='';
    filterDate.value='';
    renderBookings();
  });

  async function renderAll(){
    try {
      const mts = await loadMountains();
      renderMountains(mts);
      renderBookings();
    } catch(e){ console.error(e); alert('Failed to load data'); }
  }

  // Mobile nav toggle
  const navToggle = document.querySelector('.nav-toggle');
  const navMenu = document.getElementById('nav-menu');
  navToggle?.addEventListener('click',()=>{
    const open = navMenu.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', open? 'true':'false');
  });

  // auto init
  initSampleData();
  if(isAuthed()) showDashboard(); else showLogin();
})();
