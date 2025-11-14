// Offline Symptom Checker - script.js
let diseases = [];

// Elements
const analyzeBtn = document.getElementById('analyzeBtn');
const symptomInput = document.getElementById('symptomInput');
const quickSymptomsDiv = document.getElementById('quickSymptoms');
const resultsContainer = document.getElementById('resultsContainer');
const remediesContainer = document.getElementById('remediesContainer');
const remedyGrid = document.getElementById('remedyGrid');

// Load JSON dataset
fetch('diseases.json')
  .then(r => r.json())
  .then(data => {
    diseases = data;
    buildQuickButtons();
  })
  .catch(err => {
    console.error('Failed to load diseases.json', err);
    resultsContainer.innerHTML = `<div class="card">Unable to load disease data. Make sure diseases.json is in the same folder and you are using a local server.</div>`;
  });

// Build quick symptom buttons from common symptoms across dataset
function buildQuickButtons() {
  const symptomSet = new Set();
  diseases.forEach(d => d.symptoms.forEach(s => { symptomSet.add(normalizeSymptom(s)); }));
  const arr = Array.from(symptomSet).slice(0, 16); // first 16 quick buttons
  arr.forEach(sym => {
    const btn = document.createElement('button');
    btn.className = 'sym-btn';
    btn.type = 'button';
    btn.textContent = capitalize(sym);
    btn.addEventListener('click', () => {
      const current = symptomInput.value;
      const parts = current.split(',').map(p => p.trim()).filter(Boolean);
      if (!parts.includes(sym)) {
        parts.push(sym);
        symptomInput.value = parts.join(', ');
      }
    });
    quickSymptomsDiv.appendChild(btn);
  });
}

// Utilities
function normalizeSymptom(s) {
  return s.toLowerCase().replace(/\s+/g, ' ').trim();
}
function tokenizeInput(text) {
  return text
    .toLowerCase()
    .split(',')
    .map(s => s.trim())
    .filter(Boolean)
    .flatMap(s => s.split(' ').map(t => t.trim()).filter(Boolean));
}
function capitalize(s) {
  if (!s) return s;
  return s.split(' ').map(w => w[0].toUpperCase() + w.slice(1)).join(' ');
}

// Scoring function: count matches between user tokens and disease symptoms
function scoreDisease(userTokens, disease) {
  const ds = disease.symptoms.map(s => normalizeSymptom(s));
  let score = 0;
  userTokens.forEach(tok => {
    ds.forEach(sym => {
      if (sym.includes(tok) || tok.includes(sym) || sym.split(' ').some(w => tok === w)) {
        score += 1;
      }
    });
  });
  return score;
}

// Show result (single top match) and separate remedies section
function showTopResult(top, userInput) {
  // Show result section
  resultsContainer.classList.remove('hidden');
  resultsContainer.innerHTML = '';


  

  const card = document.createElement('div');
  card.className = 'result-card';

  const title = document.createElement('h3');
  title.textContent = top.name;
  card.appendChild(title);

  const meta = document.createElement('p');
  meta.className = 'result-meta';
  meta.textContent = top.description || '';
  card.appendChild(meta);

  // Matched symptoms
  const userTokens = tokenizeInput(userInput);
  const matched = top.symptoms.filter(s => {
    const ns = normalizeSymptom(s);
    return userTokens.some(tok => ns.includes(tok) || tok.includes(ns) || ns.split(' ').some(w => tok === w));
  });
  if (matched.length) {
    const ul = document.createElement('ul');
    ul.className = 'result-list';
    matched.forEach(x => {
      const li = document.createElement('li');
      li.textContent = x;
      ul.appendChild(li);
    });
    card.appendChild(ul);
  }

  resultsContainer.appendChild(card);

  // Show remedies section separately
  remediesContainer.classList.remove('hidden');
  remedyGrid.innerHTML = '';

  // Support both "remedies" and "homeRemedies" keys from JSON
  const allRemedies = top.remedies || top.homeRemedies || [];
  if (allRemedies.length > 0) {
    allRemedies.forEach(r => {
      const rcard = document.createElement('div');
      rcard.className = 'remedy-card';
      // Allow remedy as either string or object {name, tip}
      if (typeof r === 'string') {
        rcard.innerHTML = `<h4>${r}</h4><p></p>`;
      } else if (typeof r === 'object' && r.name) {
        rcard.innerHTML = `<h4>${r.name}</h4><p>${r.tip || ''}</p>`;
      }
      remedyGrid.appendChild(rcard);
    });
  } else {
    remedyGrid.innerHTML = `<p>No specific home remedies available.</p>`;
  }
}

// Analyze button click
analyzeBtn.addEventListener('click', () => {
  const input = symptomInput.value.trim();
  if (!input) {
    alert('Please enter symptoms or click quick symptoms.');
    return;
  }

  const tokens = tokenizeInput(input);
  // Compute score for each disease
  const scored = diseases.map(d => ({ ...d, score: scoreDisease(tokens, d) }));
  const filtered = scored.filter(s => s.score > 0).sort((a, b) => b.score - a.score);

  if (!filtered.length) {
    resultsContainer.classList.remove('hidden');
    resultsContainer.innerHTML = `<div class="result-card"><h3>No match found</h3><p class="result-meta">Try more specific symptoms or different words (e.g., "high fever", "sore throat").</p></div>`;
    remediesContainer.classList.add('hidden');
    return;
  }









  // Pick best match
  showTopResult(filtered[0], input);




});

