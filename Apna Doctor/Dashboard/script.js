
// Basic frontend interactions and localStorage placeholder for records
document.addEventListener('DOMContentLoaded', () => {
  // Elements
  const navItems = document.querySelectorAll('.nav-item');
  const views = {
    dashboard: document.getElementById('dashboardView'),
    login: document.getElementById('loginView'),
    symptom: document.getElementById('symptomView'),
    records: document.getElementById('recordsView'),
    locator: document.getElementById('locatorView'),
    profile: document.getElementById('profileView'),
    medicine: document.getElementById('medicineView')
  };

  // Helper: show view
  function showView(name){
    Object.values(views).forEach(v => v.classList.add('hidden'));
    if(views[name]) views[name].classList.remove('hidden');

    // highlight nav
    navItems.forEach(it => it.classList.toggle('active', it.dataset.view === name));
  }

  // Init show dashboard
  showView('dashboard');

  // Nav click
  navItems.forEach(item => {
    item.addEventListener('click', () => {
      const view = item.dataset.view;
      showView(view);
    });
  });

  // Card action buttons
  document.querySelectorAll('[data-action="open"]').forEach(btn => {
    btn.addEventListener('click', e => {
      const target = e.currentTarget.dataset.target;
      showView(target);
      window.scrollTo({top:0,behavior:'smooth'});
    });
  });

  // Start symptom button -> open modal then go to symptom
  // const startSymptomBtn = document.getElementById('startSymptomBtn');
  // const modal = document.getElementById('modalOverlay');
  // const modalClose = document.getElementById('modalClose');
  // const modalGo = document.getElementById('modalGo');
  // if(startSymptomBtn){
  //   startSymptomBtn.addEventListener('click', () => {
  //     modal.classList.remove('hidden');
  //   });
  // }
  // if(modalClose) modalClose.addEventListener('click', () => modal.classList.add('hidden'));
  // if(modalGo) modalGo.addEventListener('click', () => { modal.classList.add('hidden'); showView('symptom'); });

  // Shortcuts: topbar search button
  document.getElementById('searchBtn').addEventListener('click', () => {
    const q = document.getElementById('search').value.trim();
    if(!q) { alert('Please type to search.'); return; }
    alert(`Search for: ${q} (placeholder)`);
  });

  // Symptom form logic (simple rule-based detection)
  const symptomForm = document.getElementById('symptomForm');
  const resultBox = document.getElementById('symptomResult');
  const resultList = document.getElementById('resultList');

  function simpleDetect(symptoms){
    // Very naive mapping for demo — replace with ML/backend in future
    const mapping = [
      {tags: ['fever','cough'], cond: 'Common Cold / Flu'},
      {tags: ['fever','headache','vomiting'], cond: 'Viral Infection'},
      {tags: ['sore_throat','cough'], cond: 'Throat Infection'},
      {tags: ['fatigue','headache'], cond: 'Dehydration / Fatigue'},
      {tags: ['vomiting','fever'], cond: 'Food Poisoning'}
    ];
    const found = new Set();
    mapping.forEach(m => {
      if(m.tags.every(t => symptoms.includes(t))) found.add(m.cond);
    });
    // fallback: if any symptom
    if(found.size === 0 && symptoms.length>0){
      found.add('General Checkup recommended — minor condition possible');
    }
    if(symptoms.length === 0) found.add('No symptoms selected');
    return Array.from(found);
  }

  if(symptomForm){
    symptomForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('name').value.trim();
      const age = document.getElementById('age').value;
      const checked = Array.from(symptomForm.querySelectorAll('input[name="symptom"]:checked')).map(i => i.value);

      const results = simpleDetect(checked);
      resultList.innerHTML = results.map(r => `<li>${r}</li>`).join('');
      resultBox.classList.remove('hidden');

      // Save record locally (for demo / backend-ready)
      const records = JSON.parse(localStorage.getItem('apna_records') || '[]');
      records.unshift({
        id: Date.now(),
        name, age, symptoms: checked,
        results, createdAt: new Date().toISOString()
      });
      localStorage.setItem('apna_records', JSON.stringify(records));
      renderRecords();
    });
  }

  // Render records
  function renderRecords(){
    const container = document.getElementById('recordsList');
    const records = JSON.parse(localStorage.getItem('apna_records') || '[]');
    if(!records.length){
      container.innerHTML = '<p>No records yet.</p>';
      return;
    }
    container.innerHTML = records.map(r => {
      return `<div class="record-item" style="padding:10px;border-radius:10px;margin-bottom:8px;background:#fff;box-shadow:0 6px 14px rgba(10,30,30,0.04)">
        <strong>${r.name || 'Unknown'}</strong> • Age: ${r.age || '-'} <br/>
        <small>${new Date(r.createdAt).toLocaleString()}</small>
        <div style="margin-top:6px">Symptoms: ${r.symptoms.join(', ') || 'None'}</div>
        <div style="margin-top:6px;color:#0f3b43;font-weight:600">Results: ${r.results.join(' · ')}</div>
      </div>`;
    }).join('');
  }
  renderRecords();

  // Open maps action
  document.getElementById('openMaps').addEventListener('click', () => {
    // This opens Google Maps searching for nearby hospitals — user location permission handled by browser/maps
    window.open('https://www.google.com/maps/search/hospitals+near+me', '_blank');
  });

  // Simple login (demo)
  document.getElementById('loginForm')?.addEventListener('submit', function(e){
    e.preventDefault();
    const email = document.getElementById('email').value;
    // For demo: no real auth. In future connect to backend auth API
    alert(`Logged in as ${email} (demo)`);
    showView('dashboard');
  });

  // On load highlight active nav item
  navItems.forEach(it => {
    it.classList.toggle('active', it.dataset.view === 'dashboard');
  });

  // Start Symptom Check button → open the other page
const startSymptomBtn = document.getElementById('startSymptomBtn');
if (startSymptomBtn) {
  startSymptomBtn.addEventListener('click', () => {
    // navigate to symptoms checker folder index.html
    window.location.href = '../Symptoms-Check/index.html';
     
  });
}



// Sidebar symptom check click → open Symptoms-Check page
const sidebarSymptomBtn = document.querySelector('.nav-item[data-view="symptom"]');
if (sidebarSymptomBtn) {
  sidebarSymptomBtn.addEventListener('click', (e) => {
    e.preventDefault(); // default hide-show prevent karne ke liye
    window.location.href = '../Symptoms-Check/index.html';
  });
}

});
