const STORAGE_KEY = 'startup_tracker_v1';
const THEME_KEY = 'startup_tracker_theme';
const SECTORS = ['AI', 'SpaceTech', 'Sustainability', 'SaaS', 'FinTech'];

const DEFAULT_STARTUPS = [
  {
    id: 'st-1',
    name: 'Deccan Orbit Systems',
    sector: 'SpaceTech',
    stage: 'Seed',
    cohort: 'Active',
    funding: 'Seed — ₹4.2 Cr (Angel Syndicate)',
    problem: 'Small satellite operators in India lack affordable, rapid-turnaround orbital propulsion testing facilities.',
    product: 'Modular green-propulsion thrusters paired with a ground telemetry simulation toolkit for CubeSats.',
    targetMarket: 'Private CubeSat makers, university labs, and defence R&D units across South Asia.',
    competitors: 'Bellatrix Aerospace, Dhruva Space (subsystem overlap)',
    website: 'https://example.com/deccan-orbit'
  },
  {
    id: 'st-2',
    name: 'VedaScribe AI',
    sector: 'AI',
    stage: 'Seed',
    cohort: 'Active',
    funding: 'Pre-Seed — ₹1.8 Cr (Incubator Grant)',
    problem: 'Regional-language hospitals in Telangana spend excessive time manually transcribing patient intake notes.',
    product: 'Voice-to-structured-EMR assistant supporting Telugu, Hindi, and English clinical conversations.',
    targetMarket: 'Mid-sized clinics, diagnostic chains, and nursing homes in Tier 2/3 India.',
    competitors: 'Augmedix, local hospital ERP dictation plugins',
    website: 'https://example.com/vedascribe'
  },
  {
    id: 'st-3',
    name: 'Charminar CleanGrid',
    sector: 'Sustainability',
    stage: 'Growth',
    cohort: 'Alumni',
    funding: 'Series A — ₹14 Cr',
    problem: 'Commercial rooftops in Hyderabad underutilize solar capacity due to poor battery dispatch scheduling.',
    product: 'IoT-assisted energy monitoring and automated peak-shaving software for industrial rooftops.',
    targetMarket: 'Warehouses, cold storage units, and IT parks across Telangana and Andhra Pradesh.',
    competitors: 'Fourth Partner Energy, SmartJoules',
    website: 'https://example.com/cleangrid'
  },
  {
    id: 'st-4',
    name: 'CohortFlow SaaS',
    sector: 'SaaS',
    stage: 'Idea',
    cohort: 'Watchlist',
    funding: 'Bootstrapped',
    problem: 'Startup incubators juggle spreadsheets, forms, and WhatsApp groups to track mentorship and milestones.',
    product: 'Lightweight CRM built specifically for accelerators to manage applications, mentors, and demo days.',
    targetMarket: 'University incubators, corporate innovation labs, and state innovation hubs.',
    competitors: 'AcceleratorApp, Gust, Airtable templates',
    website: 'https://example.com/cohortflow'
  },
  {
    id: 'st-5',
    name: 'KisanLedger Pay',
    sector: 'FinTech',
    stage: 'Seed',
    cohort: 'Active',
    funding: 'Seed — ₹3.0 Cr',
    problem: 'Small agri-input retailers lack digital credit histories to access affordable working capital.',
    product: 'Invoice-linked digital ledger that turns recurring supplier purchases into instant credit scores.',
    targetMarket: 'Agri-input dealers and Farmer Producer Organizations (FPOs) in rural India.',
    competitors: 'Khatabook, OkCredit, BharatPe credit lines',
    website: 'https://example.com/kisanledger'
  },
  {
    id: 'st-6',
    name: 'HyderSynth Robotics',
    sector: 'AI',
    stage: 'Idea',
    cohort: 'Watchlist',
    funding: 'Grant Stage — ₹45L',
    problem: 'Warehouse pickers face high error rates on mixed-SKU pallets during peak e-commerce dispatches.',
    product: 'Vision-guided sorting camera module that flags SKU mismatches before shrink-wrap.',
    targetMarket: '3PL fulfillment centers and dark stores in Hyderabad and Bengaluru.',
    competitors: 'GreyOrange, Addverb',
    website: 'https://example.com/hydersynth'
  }
];

let startups = [];
let activeBriefId = null;
let toastTimer = null;

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
}

function loadStartups() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STARTUPS.map((s) => ({ ...s }));
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length ? parsed : DEFAULT_STARTUPS.map((s) => ({ ...s }));
  } catch {
    return DEFAULT_STARTUPS.map((s) => ({ ...s }));
  }
}

function saveStartups() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(startups));
  } catch {
    showToast('Could not save to browser storage');
  }
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {}
}

function getFilteredStartups() {
  const query = document.getElementById('search-input').value.trim().toLowerCase();
  const sector = document.getElementById('sector-filter').value;
  const stage = document.getElementById('stage-filter').value;

  return startups.filter((s) => {
    const matchesSector = sector === 'All' || s.sector === sector;
    const matchesStage = stage === 'All' || s.stage === stage;
    const haystack = `${s.name} ${s.sector} ${s.stage} ${s.problem} ${s.product} ${s.targetMarket} ${s.funding}`.toLowerCase();
    const matchesQuery = !query || haystack.includes(query);
    return matchesSector && matchesStage && matchesQuery;
  });
}

function renderKPIs() {
  document.getElementById('kpi-total').textContent = String(startups.length);
  document.getElementById('kpi-seed').textContent = String(startups.filter((s) => s.stage === 'Seed').length);

  const counts = {};
  for (const s of startups) counts[s.sector] = (counts[s.sector] || 0) + 1;
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  document.getElementById('kpi-top-sector').textContent = top ? top[0] : '—';
  document.getElementById('kpi-top-sector-meta').textContent = top ? `${top[1]} startup${top[1] === 1 ? '' : 's'}` : 'Highest startup count';

  const activeWatch = startups.filter((s) => s.cohort === 'Active' || s.cohort === 'Watchlist').length;
  document.getElementById('kpi-active').textContent = String(activeWatch);
}

function renderSectorChart() {
  const chart = document.getElementById('sector-chart');
  const counts = Object.fromEntries(SECTORS.map((sec) => [sec, 0]));
  for (const s of startups) counts[s.sector] = (counts[s.sector] || 0) + 1;

  const max = Math.max(1, ...Object.values(counts));
  document.getElementById('chart-total-label').textContent = `${startups.length} total`;

  chart.innerHTML = SECTORS.map((sec) => {
    const count = counts[sec] || 0;
    const pct = Math.round((count / max) * 100);
    return `
      <div class="chart-row">
        <span class="chart-label">${escapeHtml(sec)}</span>
        <div class="chart-track">
          <div class="chart-fill bar-${escapeHtml(sec)}" style="width:${pct}%"></div>
        </div>
        <span class="chart-count">${count}</span>
      </div>
    `;
  }).join('');
}

function renderCards() {
  const filtered = getFilteredStartups();
  const grid = document.getElementById('cards-grid');
  document.getElementById('results-meta').textContent = `Showing ${filtered.length} of ${startups.length} startups`;

  if (!filtered.length) {
    grid.innerHTML = `<div class="empty-state">No startups match your current search or filters.</div>`;
    return;
  }

  grid.innerHTML = filtered.map((s) => {
    const safeUrl = s.website && /^https?:\/\//i.test(s.website) ? s.website : '';
    return `
      <article class="startup-card">
        <div class="card-top">
          <h3 class="startup-name">${escapeHtml(s.name)}</h3>
          <span class="cohort-pill cohort-${escapeHtml(s.cohort)}">${escapeHtml(s.cohort)}</span>
        </div>
        <div class="badges-row">
          <span class="badge sector-${escapeHtml(s.sector)}">${escapeHtml(s.sector)}</span>
          <span class="badge badge-stage">${escapeHtml(s.stage)}</span>
        </div>
        <p class="startup-summary">${escapeHtml(s.product || s.problem)}</p>
        <div class="card-footer">
          ${safeUrl
            ? `<a class="website-link" href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer">Website ↗</a>`
            : `<span class="panel-subtitle">${escapeHtml(s.funding || 'Stage TBD')}</span>`}
          <div class="card-actions">
            <button class="btn btn-secondary btn-ghost" type="button" data-action="brief" data-id="${escapeHtml(s.id)}">View Brief</button>
            <button class="btn btn-danger-ghost" type="button" data-action="delete" data-id="${escapeHtml(s.id)}">Delete</button>
          </div>
        </div>
      </article>
    `;
  }).join('');
}

function buildBriefText(s) {
  return [
    'STARTUP INTELLIGENCE BRIEF',
    `Startup: ${s.name}`,
    `Sector: ${s.sector} | Stage: ${s.stage} | Cohort: ${s.cohort}`,
    `Funding / Notes: ${s.funding || 'N/A'}`,
    `Website: ${s.website || 'N/A'}`,
    '',
    `Problem: ${s.problem}`,
    `Product / Solution: ${s.product}`,
    `Target Market: ${s.targetMarket || 'N/A'}`,
    `Key Competitors: ${s.competitors || 'N/A'}`
  ].join('\n');
}

function openBriefModal(id) {
  const s = startups.find((item) => item.id === id);
  if (!s) return;
  activeBriefId = id;

  document.getElementById('brief-modal-title').textContent = `${s.name} — 1-Page Brief`;
  document.getElementById('brief-print-area').innerHTML = `
    <div class="brief-header-card">
      <div class="badges-row" style="margin-bottom:8px;">
        <span class="badge sector-${escapeHtml(s.sector)}">${escapeHtml(s.sector)}</span>
        <span class="badge badge-stage">${escapeHtml(s.stage)}</span>
        <span class="cohort-pill cohort-${escapeHtml(s.cohort)}">${escapeHtml(s.cohort)}</span>
      </div>
      <p class="brief-text"><strong>Funding / Notes:</strong> ${escapeHtml(s.funding || 'N/A')}</p>
    </div>
    <div class="brief-section"><div class="brief-label">Problem Statement</div><p class="brief-text">${escapeHtml(s.problem)}</p></div>
    <div class="brief-section"><div class="brief-label">Product / Solution</div><p class="brief-text">${escapeHtml(s.product)}</p></div>
    <div class="brief-section"><div class="brief-label">Target Market</div><p class="brief-text">${escapeHtml(s.targetMarket || 'N/A')}</p></div>
    <div class="brief-section"><div class="brief-label">Key Competitors</div><p class="brief-text">${escapeHtml(s.competitors || 'N/A')}</p></div>
  `;
  document.getElementById('brief-modal').classList.add('open');
}

function exportCsv() {
  const headers = ['Name', 'Sector', 'Stage', 'Cohort', 'Funding', 'Website', 'Problem', 'Product', 'Target Market', 'Competitors'];
  const rows = startups.map((s) =>
    [s.name, s.sector, s.stage, s.cohort, s.funding, s.website, s.problem, s.product, s.targetMarket, s.competitors]
      .map((val) => `"${String(val || '').replaceAll('"', '""')}"`)
      .join(',')
  );
  const blob = new Blob([[headers.join(','), ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'startup-intelligence.csv';
  link.click();
  URL.revokeObjectURL(url);
  showToast('Exported CSV');
}

function renderAll() {
  renderKPIs();
  renderSectorChart();
  renderCards();
}

document.addEventListener('DOMContentLoaded', () => {
  startups = loadStartups();

  const savedTheme = localStorage.getItem(THEME_KEY);
  if (savedTheme === 'dark' || savedTheme === 'light') applyTheme(savedTheme);

  renderAll();

  document.getElementById('theme-toggle').addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    showToast(`${next === 'dark' ? 'Dark' : 'Light'} mode enabled`);
  });

  ['search-input', 'sector-filter', 'stage-filter'].forEach((id) => {
    const el = document.getElementById(id);
    el.addEventListener('input', renderCards);
    el.addEventListener('change', renderCards);
  });

  document.getElementById('reset-filters-btn').addEventListener('click', () => {
    document.getElementById('search-input').value = '';
    document.getElementById('sector-filter').value = 'All';
    document.getElementById('stage-filter').value = 'All';
    renderCards();
  });

  document.getElementById('open-add-btn').addEventListener('click', () => {
    document.getElementById('add-modal').classList.add('open');
    document.getElementById('f-name').focus();
  });

  document.querySelectorAll('[data-close]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.getElementById(btn.dataset.close).classList.remove('open');
    });
  });

  document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) backdrop.classList.remove('open');
    });
  });

  document.getElementById('startup-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const entry = {
      id: `st-${Date.now()}`,
      name: document.getElementById('f-name').value.trim(),
      sector: document.getElementById('f-sector').value,
      stage: document.getElementById('f-stage').value,
      cohort: document.getElementById('f-cohort').value,
      funding: document.getElementById('f-funding').value.trim(),
      website: document.getElementById('f-website').value.trim(),
      problem: document.getElementById('f-problem').value.trim(),
      product: document.getElementById('f-product').value.trim(),
      targetMarket: document.getElementById('f-market').value.trim(),
      competitors: document.getElementById('f-competitors').value.trim()
    };
    if (!entry.name || !entry.problem || !entry.product) return;

    startups.unshift(entry);
    saveStartups();
    renderAll();
    e.target.reset();
    document.getElementById('add-modal').classList.remove('open');
    showToast(`Added ${entry.name}`);
  });

  document.getElementById('cards-grid').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const { action, id } = btn.dataset;

    if (action === 'brief') {
      openBriefModal(id);
    } else if (action === 'delete') {
      startups = startups.filter((s) => s.id !== id);
      saveStartups();
      renderAll();
      showToast('Removed startup');
    }
  });

  document.getElementById('copy-brief-btn').addEventListener('click', async () => {
    const s = startups.find((item) => item.id === activeBriefId);
    if (!s) return;
    try {
      await navigator.clipboard.writeText(buildBriefText(s));
      showToast('Brief copied to clipboard');
    } catch {
      showToast('Copy failed — use Print Brief');
    }
  });

  document.getElementById('print-brief-btn').addEventListener('click', () => window.print());
  document.getElementById('export-csv-btn').addEventListener('click', exportCsv);
});