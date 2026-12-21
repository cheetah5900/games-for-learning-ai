import {
  STAGES,
  CARDS,
  createState,
  playCard,
  endTurn,
  pickReward,
  getCurrentIntent,
  observe,
} from './sim.mjs';
import { LOCALES, fmt } from './i18n.mjs';
import { playSfx, toggleMute, isMuted } from './audio.mjs';
import { INCIDENTS, INCIDENT_UI, DEPLOY_STEPS } from './incidents.mjs';
import {
  LAB_GPUS,
  LAB_MODELS,
  LAB_PRECISIONS,
  computeLabMetrics,
  generateCommands,
  LAB_COPY,
} from './lab.mjs';

const BOSS_SVGS = [
  // Stage 1: OOM Titan
  `<svg viewBox="0 0 80 80" width="84" height="84">
    <rect x="10" y="18" width="60" height="52" fill="#842950" stroke="#241f3a" stroke-width="3"/>
    <rect x="16" y="8" width="12" height="12" fill="#ffe174" stroke="#241f3a" stroke-width="3"/>
    <rect x="52" y="8" width="12" height="12" fill="#ffe174" stroke="#241f3a" stroke-width="3"/>
    <rect x="20" y="28" width="40" height="14" fill="#241f3a"/>
    <circle cx="30" cy="35" r="4" fill="#ff6b6b"/>
    <circle cx="50" cy="35" r="4" fill="#ff6b6b"/>
    <text x="40" y="61" text-anchor="middle" font-size="14" font-weight="900" fill="#ffe174">FP32</text>
  </svg>`,
  // Stage 2: Latency Hydra
  `<svg viewBox="0 0 80 80" width="84" height="84">
    <circle cx="24" cy="34" r="14" fill="#20584d" stroke="#241f3a" stroke-width="3"/>
    <circle cx="56" cy="34" r="14" fill="#20584d" stroke="#241f3a" stroke-width="3"/>
    <circle cx="40" cy="26" r="16" fill="#a7353a" stroke="#241f3a" stroke-width="3"/>
    <circle cx="35" cy="24" r="3.5" fill="#ffe174"/>
    <circle cx="45" cy="24" r="3.5" fill="#ffe174"/>
    <rect x="20" y="46" width="40" height="22" fill="#553061" stroke="#241f3a" stroke-width="3"/>
    <text x="40" y="61" text-anchor="middle" font-size="11" font-weight="900" fill="#ffffff">999ms</text>
  </svg>`,
  // Stage 3: Drift Phantom
  `<svg viewBox="0 0 80 80" width="84" height="84">
    <path d="M16 68 L16 26 Q40 4 64 26 L64 68 L52 58 L40 68 L28 58 Z" fill="#553061" stroke="#241f3a" stroke-width="3"/>
    <polygon points="24,34 36,30 34,42" fill="#ffe174"/>
    <polygon points="56,34 44,30 46,42" fill="#ff6b6b"/>
    <rect x="28" y="48" width="24" height="6" fill="#241f3a"/>
  </svg>`,
  // Stage 4: Black Friday Overlord
  `<svg viewBox="0 0 80 80" width="84" height="84">
    <polygon points="16,22 26,6 40,18 54,6 64,22" fill="#ffe174" stroke="#241f3a" stroke-width="3"/>
    <rect x="14" y="22" width="52" height="48" fill="#a7353a" stroke="#241f3a" stroke-width="3"/>
    <rect x="22" y="32" width="36" height="12" fill="#241f3a"/>
    <circle cx="31" cy="38" r="4" fill="#ffe174"/>
    <circle cx="49" cy="38" r="4" fill="#ffe174"/>
    <text x="40" y="61" text-anchor="middle" font-size="11" font-weight="900" fill="#ffffff">BOSS</text>
  </svg>`,
];

function detectLocale() {
  const q = new URLSearchParams(window.location.search).get('lang');
  return q && LOCALES[q] ? q : 'th';
}

function detectStage() {
  const st = Number(new URLSearchParams(window.location.search).get('stage'));
  return Number.isInteger(st) && st >= 1 && st <= STAGES.length ? st - 1 : 0;
}

function detectSeed() {
  const s = Number(new URLSearchParams(window.location.search).get('seed'));
  return Number.isInteger(s) && s > 0 ? s : 17;
}

let locale = detectLocale();
let state = createState(detectStage(), detectSeed());
let clearedStages = new Set();
let persistentDeck = null;
let behindLog = '';
let slideIndex = 0;
let busy = false;
let mode = 'battle'; // 'battle' | 'incident' | 'lab'
let incidentIdx = 0;
let incidentPicked = null;
let incidentSubView = 'roadmap'; // 'roadmap' | 'cases' | 'summary'
let incidentBestSet = new Set();

const labState = {
  step: 1,
  gpuId: 'l4',
  modelId: 'qwen7b',
  precisionId: 'fp32',
  maxLen: 4096,
  batchSize: 16,
  users: 30,
  replicas: 1,
  cacheOn: false,
  cachedPrompts: [],
  lastCacheTrace: '',
  lastCacheHit: false,
  canaryPct: 10,
  v2Buggy: false,
  simulatedCrash: false,
  stdout: '',
  stdoutErr: false,
  insight: '',
};

const elArena = document.getElementById('arena');
const elDeckBar = document.querySelector('.deck-bar');
const elIncidentView = document.getElementById('incident-view');
const elLabView = document.getElementById('lab-view');
const elBtnIncident = document.getElementById('btn-incident-mode');
const elBtnLab = document.getElementById('btn-lab-mode');
const elFx = document.getElementById('fx-layer');
const elStageTabs = document.getElementById('stage-tabs');
const elBriefModal = document.getElementById('briefing-modal');
const elGlossaryModal = document.getElementById('glossary-modal');
const elEndModal = document.getElementById('end-modal');
const elHeroSprite = document.getElementById('hero-sprite');
const elBossSprite = document.getElementById('boss-sprite');

function t() {
  return LOCALES[locale] || LOCALES.th;
}

function renderBriefSlide() {
  const dict = t();
  const brief = dict.stageBriefings[state.stageIndex];
  const slides = brief.slides;
  slideIndex = Math.max(0, Math.min(slides.length - 1, slideIndex));
  const slide = slides[slideIndex];

  document.getElementById('brief-kicker').textContent = fmt(dict.briefingHeader, { stage: state.stageIndex + 1 });
  document.getElementById('brief-title').textContent = slide.title;
  document.getElementById('brief-step-pill').textContent = fmt(dict.stepLabel, { cur: slideIndex + 1, total: slides.length });
  document.getElementById('btn-skip-brief').textContent = dict.skipBtn;
  document.getElementById('slide-body').textContent = slide.body;

  const visEl = document.getElementById('slide-visual');
  if (slide.visual) {
    visEl.hidden = false;
    visEl.textContent = slide.visual;
  } else {
    visEl.hidden = true;
    visEl.textContent = '';
  }

  const bitChart = document.getElementById('bit-chart');
  if (slide.showBitChart) {
    bitChart.hidden = false;
    bitChart.innerHTML = `<div class="bit-title">${dict.bitChartTitle}</div>` +
      dict.bitRows.map((row) => `
        <div class="bit-row">
          <div><strong>${row.label}</strong><br><span style="font-size:11px;color:#553061">${row.sub}</span></div>
          <div class="bit-bar-wrap"><div class="bit-bar-fill" style="width:${row.barPct}%; background:${row.color};"></div></div>
          <div style="font-weight:800;">${row.note}</div>
        </div>
      `).join('');
  } else {
    bitChart.hidden = true;
    bitChart.innerHTML = '';
  }

  const tipEl = document.getElementById('slide-tip');
  if (slide.tip) {
    tipEl.hidden = false;
    tipEl.textContent = `💡 ${slide.tip}`;
  } else {
    tipEl.hidden = true;
  }

  const prevBtn = document.getElementById('btn-prev-slide');
  const nextBtn = document.getElementById('btn-next-slide');
  const startBtn = document.getElementById('btn-start-stage');
  prevBtn.hidden = slideIndex === 0;
  prevBtn.textContent = dict.prevBtn;

  const isLast = slideIndex === slides.length - 1;
  nextBtn.hidden = isLast;
  nextBtn.textContent = dict.nextBtn;
  startBtn.hidden = !isLast;
  startBtn.textContent = dict.briefingStartBtn;
}

function openBriefing(resetSlide = true) {
  if (resetSlide) slideIndex = 0;
  renderBriefSlide();
  elBriefModal.hidden = false;
}

function openGlossary() {
  const dict = t();
  document.getElementById('glossary-title').textContent = dict.glossaryTitle;
  document.getElementById('btn-close-glossary').textContent = dict.glossaryClose;
  document.getElementById('glossary-grid').innerHTML = dict.glossary.map((g) => `
    <div class="gloss-item">
      <div class="gloss-term">${g.term}</div>
      <div class="gloss-desc">${g.desc}</div>
    </div>
  `).join('');
  elGlossaryModal.hidden = false;
}

function startStage(idx, keepDeck = false) {
  mode = 'battle';
  state = createState(idx, state.seed, keepDeck ? persistentDeck : null);
  behindLog = '';
  elEndModal.hidden = true;
  syncUI();
  openBriefing();
}

function enterLabMode() {
  mode = 'lab';
  elBriefModal.hidden = true;
  elEndModal.hidden = true;
  syncUI();
}

function renderLab() {
  const copy = LAB_COPY[locale] || LAB_COPY.th;
  const m = computeLabMetrics(labState);
  const cmds = generateCommands(labState, m);

  document.getElementById('lab-title').textContent = copy.title;
  document.getElementById('lab-subtitle').textContent = copy.subtitle;
  document.getElementById('btn-lab-to-cases').textContent = copy.goCasesBtn;
  document.getElementById('btn-exit-lab').textContent = copy.backBtn;
  document.getElementById('lab-term-title').textContent = copy.terminalTitle;
  document.getElementById('btn-lab-prev').textContent = copy.prevStep;
  document.getElementById('btn-lab-prev').hidden = labState.step === 1;
  document.getElementById('btn-lab-next').textContent = labState.step === 7 ? copy.goCasesBtn : copy.nextStep;

  // Stepper pills
  const stepsBar = document.getElementById('lab-steps-bar');
  stepsBar.innerHTML = '';
  copy.steps.forEach((st) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `lab-step-pill ${labState.step === st.id ? 'active' : ''}`;
    b.textContent = st.label;
    b.addEventListener('click', () => {
      labState.step = st.id;
      labState.stdout = '';
      renderLab();
    });
    stepsBar.appendChild(b);
  });

  // Left panel info
  const sInfo = copy.stepInfo[labState.step];
  document.getElementById('lab-step-head').textContent = sInfo.head;
  document.getElementById('lab-step-why').textContent = sInfo.why;

  // Telemetry strip
  const telEl = document.getElementById('lab-telemetry');
  const vramCls = m.oom ? 'danger' : m.totalVramGb > m.gpu.vram * 0.85 ? '' : 'ok';
  const latCls = m.oom ? 'danger' : m.p99Ms > 180 ? 'danger' : m.p99Ms > 120 ? '' : 'ok';
  const errCls = m.errorRate > 0 ? 'danger' : 'ok';
  telEl.innerHTML = `
    <div class="lab-stat ${vramCls}">
      <span class="lab-stat-k">${copy.mVram}</span>
      <span class="lab-stat-v">${m.totalVramGb} / ${m.gpu.vram} GB ${m.oom ? '💥 OOM' : ''}</span>
    </div>
    <div class="lab-stat ${latCls}">
      <span class="lab-stat-k">${copy.mLat}</span>
      <span class="lab-stat-v">${m.oom ? 'CRASH' : `${m.p99Ms} ms`}</span>
    </div>
    <div class="lab-stat">
      <span class="lab-stat-k">${copy.mSpeed}</span>
      <span class="lab-stat-v">${m.tokensPerSec} tok/s</span>
    </div>
    <div class="lab-stat ${errCls}">
      <span class="lab-stat-k">${copy.mErr}</span>
      <span class="lab-stat-v">${m.errorRate}%</span>
    </div>
    <div class="lab-stat">
      <span class="lab-stat-k">${copy.mCost}</span>
      <span class="lab-stat-v">$${m.hourlyCost}/hr</span>
    </div>
  `;

  // Terminal commands & optional stdout
  document.getElementById('lab-term-code').textContent = cmds[labState.step];
  const outEl = document.getElementById('lab-term-stdout');
  if (labState.stdout) {
    outEl.hidden = false;
    outEl.className = `lab-term-stdout ${labState.stdoutErr ? 'err' : ''}`;
    outEl.textContent = labState.stdout;
  } else {
    outEl.hidden = true;
  }

  // Dynamic Cause-and-Effect Insight
  let defaultInsight = '';
  if (m.oom) {
    defaultInsight = `⚠️ โมเดล ${m.model.label} แบบ ${m.prec.label} กิน ${m.totalVramGb} GB ซึ่งใหญ่กว่า ${m.gpu.name} (${m.gpu.vram} GB)! ลองลดเป็น INT8/INT4 หรือขยับการ์ดจอใหญ่ขึ้น`;
  } else if (m.v2Buggy && m.canaryPct > 0) {
    defaultInsight = `🐛 v2 มีบั๊ก Error 50%! ตอนนี้เปิด Canary ${m.canaryPct}% (${m.v2Users} คน) → กระทบลูกค้าทั้งหมด ${m.errorRate}% (อีก ${m.v1Pct}% บน v1 ปลอดภัย!)`;
  } else if (m.errorRate > 0) {
    defaultInsight = `⚠️ Error พุ่ง ${m.errorRate}%! ผู้ใช้เกินกำลังเครื่อง — ลองเปิด Cache หรือเพิ่ม Replicas!`;
  } else {
    const splitNote = m.canaryPct > 0 && m.canaryPct < 100
      ? ` · รัน v1 (${m.v1Pct}%) + v2 (${m.canaryPct}%) คู่กัน ${m.totalReplicas} เครื่อง`
      : '';
    defaultInsight = `✅ พร้อมทำงาน! Weights ${m.weightsGb} GB + KV Cache ${m.kvCacheGb} GB + Overhead ${m.overheadGb} GB = ${m.totalVramGb}/${m.gpu.vram} GB${splitNote} (~$${m.monthlyCost}/เดือน)`;
  }
  document.getElementById('lab-insight').textContent = labState.insight || defaultInsight;

  // Controls per step
  const ctrl = document.getElementById('lab-controls');
  ctrl.innerHTML = '';

  const addGroup = (labelText, innerEl, helpText = '') => {
    const wrap = document.createElement('div');
    const lbl = document.createElement('div');
    lbl.className = 'lab-group-label';
    lbl.textContent = labelText;
    wrap.append(lbl);
    if (helpText) {
      const h = document.createElement('div');
      h.className = 'lab-group-help';
      h.textContent = helpText;
      wrap.append(h);
    }
    wrap.append(innerEl);
    ctrl.appendChild(wrap);
  };

  if (labState.step === 1) {
    const row = document.createElement('div');
    row.className = 'lab-opt-row';
    Object.values(LAB_GPUS).forEach((g) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `lab-opt-btn ${labState.gpuId === g.id ? 'active' : ''}`;
      b.innerHTML = `<strong>${g.name} (${g.vram} GB)</strong><br><span style="font-size:11px;color:var(--mid);">${g.badge} · $${g.cost}/hr</span>`;
      b.addEventListener('click', () => {
        labState.gpuId = g.id;
        labState.insight = `เลือกการ์ดจอ ${g.name} (${g.vram} GB VRAM, $${g.cost}/ชม.) — สังเกตคำสั่ง nvidia-smi ในหน้าจอดำด้านขวา!`;
        playSfx('play-card');
        renderLab();
      });
      row.appendChild(b);
    });
    addGroup(copy.lblGpu, row, copy.helpGpu);

    const ul = document.createElement('ul');
    ul.className = 'lab-checklist';
    ul.innerHTML = sInfo.checklist.map((item) => `<li>✔ ${item}</li>`).join('');
    ctrl.appendChild(ul);
  } else if (labState.step === 2) {
    const mRow = document.createElement('div');
    mRow.className = 'lab-opt-row';
    Object.values(LAB_MODELS).forEach((mod) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `lab-opt-btn ${labState.modelId === mod.id ? 'active' : ''}`;
      b.innerHTML = `<strong>${mod.label}</strong><br><span style="font-size:11px;color:var(--mid);">${mod.desc}</span>`;
      b.addEventListener('click', () => {
        labState.modelId = mod.id;
        labState.insight = `เปลี่ยนเป็น ${mod.label} (${mod.paramsB} พันล้านตัวแปร) — ดูคำสั่ง huggingface-cli download และ VRAM ด้านขวา!`;
        playSfx('play-card');
        renderLab();
      });
      mRow.appendChild(b);
    });
    addGroup(copy.lblModel, mRow, copy.helpModel);

    const pRow = document.createElement('div');
    pRow.className = 'lab-opt-row';
    Object.values(LAB_PRECISIONS).forEach((pr) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `lab-opt-btn ${labState.precisionId === pr.id ? 'active' : ''}`;
      b.innerHTML = `<strong>${pr.label}</strong><br><span style="font-size:11px;color:var(--mid);">แม่น ${pr.acc} · เร็ว ${pr.speed}×</span>`;
      b.addEventListener('click', () => {
        labState.precisionId = pr.id;
        const nm = computeLabMetrics(labState);
        labState.insight = nm.oom
          ? `💥 เปลี่ยนเป็น ${pr.label} แล้วโมเดลใช้ ${nm.totalVramGb} GB ยังเกิน ${nm.gpu.vram} GB! ลองลดเป็น INT8/INT4`
          : `✅ เปลี่ยนเป็น ${pr.label} → ไฟล์โมเดลเหลือ ${nm.weightsGb} GB ใส่การ์ด ${nm.gpu.name} ได้สบาย (ความเร็ว ${nm.tokensPerSec} tok/s)!`;
        playSfx(nm.oom ? 'lost' : 'won');
        renderLab();
      });
      pRow.appendChild(b);
    });
    addGroup(copy.lblPrec, pRow, copy.helpPrec);
  } else if (labState.step === 3) {
    const lenRow = document.createElement('div');
    lenRow.className = 'lab-opt-row';
    [2048, 4096, 8192].forEach((len) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `lab-opt-btn ${labState.maxLen === len ? 'active' : ''}`;
      b.textContent = `${len} tokens`;
      b.addEventListener('click', () => {
        labState.maxLen = len;
        labState.insight = `ตั้งความจำแชทสูงสุด ${len} tokens → KV Cache ใช้ VRAM เพิ่มเป็น ${computeLabMetrics(labState).kvCacheGb} GB`;
        renderLab();
      });
      lenRow.appendChild(b);
    });
    addGroup(copy.lblMaxLen, lenRow, copy.helpMaxLen);

    const bRow = document.createElement('div');
    bRow.className = 'lab-opt-row';
    [1, 8, 16, 32].forEach((bs) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `lab-opt-btn ${labState.batchSize === bs ? 'active' : ''}`;
      b.textContent = `Batch ${bs}`;
      b.addEventListener('click', () => {
        labState.batchSize = bs;
        const nm = computeLabMetrics(labState);
        labState.insight = `ปรับ Batch = ${bs} → ความเร็วรวม ${nm.tokensPerSec} tok/s แต่ Latency พื้นฐานขยับเป็น ${nm.p99Ms} ms`;
        renderLab();
      });
      bRow.appendChild(b);
    });
    addGroup(copy.lblBatch, bRow, copy.helpBatch);

    const curlBtn = document.createElement('button');
    curlBtn.type = 'button';
    curlBtn.className = 'comic-btn primary';
    curlBtn.textContent = copy.btnCurl;
    curlBtn.addEventListener('click', () => {
      const nm = computeLabMetrics(labState);
      if (nm.oom) {
        labState.stdoutErr = true;
        labState.stdout = `curl: (7) Failed to connect to port 8000 — Server crashed with CUDA OutOfMemoryError (${nm.totalVramGb} GB > ${nm.gpu.vram} GB)!`;
        playSfx('lost');
      } else {
        labState.stdoutErr = false;
        labState.stdout = `HTTP/1.1 200 OK (${nm.p99Ms} ms · ${nm.tokensPerSec} tok/s)\n{"id":"chatcmpl-91a","model":"${nm.model.repo}","choices":[{"message":{"role":"assistant","content":"สวัสดีครับ! พร้อมช่วยงานบน ${nm.gpu.name} (${nm.prec.label}) แล้วครับ"}}]}`;
        playSfx('won');
      }
      renderLab();
    });
    ctrl.appendChild(curlBtn);
  } else if (labState.step === 4) {
    // Users slider
    const uRow = document.createElement('div');
    uRow.className = 'lab-slider-row';
    uRow.innerHTML = `<input type="range" id="lab-users-range" min="5" max="200" step="5" value="${labState.users}" /><span>${labState.users} คน</span>`;
    uRow.querySelector('input').addEventListener('input', (ev) => {
      labState.users = Number(ev.target.value);
      const nm = computeLabMetrics(labState);
      labState.insight = `มีคนใช้ ${labState.users} คน → หารให้ ${labState.replicas} เครื่อง = เครื่องละ ~${nm.usersPerReplica} คน (p99 ${nm.p99Ms} ms)`;
      renderLab();
    });
    addGroup(copy.lblUsers, uRow, copy.helpUsers);

    // Replicas
    const rRow = document.createElement('div');
    rRow.className = 'lab-opt-row';
    [1, 2, 3, 4].forEach((rep) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `lab-opt-btn ${labState.replicas === rep ? 'active' : ''}`;
      b.textContent = `${rep} เครื่อง ($${(m.gpu.cost * rep).toFixed(2)}/hr)`;
      b.addEventListener('click', () => {
        labState.replicas = rep;
        const nm = computeLabMetrics(labState);
        labState.insight = `เปิด ${rep} เครื่อง (Replicas) → แบ่งเหลือเครื่องละ ~${nm.usersPerReplica} คน, p99 เหลือ ${nm.p99Ms} ms (ค่าเช่า $${nm.hourlyCost}/ชม.)`;
        playSfx('play-card');
        renderLab();
      });
      rRow.appendChild(b);
    });
    addGroup(copy.lblReplicas, rRow, copy.helpReplicas);

    // Live Replica Load Visualizer (GPU #1..#4)
    const rviz = document.createElement('div');
    rviz.className = 'lab-replica-viz';
    const repCards = [1, 2, 3, 4].map((idx) => {
      const isActive = idx <= labState.replicas;
      if (!isActive) {
        return `
          <div class="replica-card off">
            <div class="replica-card-title">GPU #${idx}</div>
            <div class="replica-card-sub">${copy.replicaIdleTag}</div>
            <div class="canary-bar-track"><div class="replica-load-fill" style="width:0%"></div></div>
          </div>
        `;
      }
      const cls = m.perReplicaLoadPct > 100 ? 'overload' : m.perReplicaLoadPct > 75 ? 'warn' : '';
      const statusTxt = m.perReplicaLoadPct > 100
        ? fmt(copy.replicaOverloadTag, { pct: m.perReplicaLoadPct })
        : m.perReplicaLoadPct > 75
        ? fmt(copy.replicaBusyTag, { pct: m.perReplicaLoadPct })
        : fmt(copy.replicaOkTag, { pct: m.perReplicaLoadPct });
      return `
        <div class="replica-card active ${cls}">
          <div class="replica-card-title">GPU #${idx} (~${m.usersPerReplica} คน)</div>
          <div class="replica-card-sub">${statusTxt}</div>
          <div class="canary-bar-track"><div class="replica-load-fill" style="width:${Math.min(100, m.perReplicaLoadPct)}%"></div></div>
        </div>
      `;
    }).join('');
    rviz.innerHTML = `
      <div class="canary-flow-head">${fmt(copy.replicaVizHead, { gpuUsers: m.gpuUsers, replicas: labState.replicas, perRep: m.usersPerReplica })}</div>
      <div class="replica-grid">${repCards}</div>
    `;
    ctrl.appendChild(rviz);

    const k6Btn = document.createElement('button');
    k6Btn.type = 'button';
    k6Btn.className = 'comic-btn primary';
    k6Btn.textContent = copy.btnLoadTest;
    k6Btn.addEventListener('click', () => {
      const nm = computeLabMetrics(labState);
      labState.stdoutErr = nm.oom || nm.errorRate > 0 || nm.p99Ms > 180;
      labState.stdout = nm.oom
        ? `k6 FAIL: Server crashed (OOM)! 100% failed requests.`
        : `k6 summary (${labState.users} VUs ÷ ${labState.replicas} Replicas = ~${nm.usersPerReplica} VUs/GPU):\n  http_req_duration p(99)=${nm.p99Ms}ms | http_req_failed=${nm.errorRate}% | throughput=${nm.tokensPerSec * labState.replicas} tok/s`;
      playSfx(labState.stdoutErr ? 'lost' : 'won');
      renderLab();
    });
    ctrl.appendChild(k6Btn);
  } else if (labState.step === 5) {
    // Cache toggle + interactive HIT/MISS visualizer
    const cRow = document.createElement('div');
    cRow.className = 'lab-opt-row';
    const cacheBtn = document.createElement('button');
    cacheBtn.type = 'button';
    cacheBtn.className = `lab-opt-btn ${labState.cacheOn ? 'active' : ''}`;
    cacheBtn.textContent = `Response Cache: ${labState.cacheOn ? 'ON ✅' : 'OFF'}`;
    cacheBtn.addEventListener('click', () => {
      labState.cacheOn = !labState.cacheOn;
      if (!labState.cacheOn) {
        labState.cachedPrompts = [];
        labState.lastCacheTrace = '';
        labState.lastCacheHit = false;
      }
      labState.insight = labState.cacheOn
        ? 'เปิด Response Cache! คำถามซ้ำตอบจาก RAM ใน ~5 ms ลดภาระ GPU ลงมากกว่าครึ่ง ลองกดปุ่มคำถามซ้ำ 2 รอบด้านล่างดูเลย!'
        : 'ปิด Cache — ทุกคำขอถูกส่งไปคำนวณบน GPU ใหม่หมด';
      playSfx('play-card');
      renderLab();
    });
    cRow.appendChild(cacheBtn);
    addGroup(copy.lblCache, cRow, copy.helpCacheOnly);

    const cviz = document.createElement('div');
    cviz.className = 'lab-cache-viz';
    cviz.innerHTML = `
      <div class="canary-flow-head">${fmt(copy.cacheVizHead, { users: labState.users })}</div>
      <div class="cache-lanes">
        <div class="cache-lane hit ${labState.cacheOn ? '' : 'off'}">
          <div class="canary-srv-title">${copy.cacheHitTitle}</div>
          <div class="canary-srv-stats">${labState.cacheOn ? `${m.cacheHitPct}% → ${m.cacheHitUsers} คน (ไม่ต้องใช้ GPU)` : 'ปิดอยู่ (0% HIT)'}</div>
          <div class="canary-bar-track"><div class="canary-bar-fill" style="width:${m.cacheHitPct}%"></div></div>
        </div>
        <div class="cache-lane miss">
          <div class="canary-srv-title">${copy.cacheMissTitle}</div>
          <div class="canary-srv-stats">${m.gpuPct}% → ${m.gpuUsers} คน (GPU รับงาน ${m.gpuUsers} คน)</div>
          <div class="canary-bar-track"><div class="canary-bar-fill" style="width:${m.gpuPct}%"></div></div>
        </div>
      </div>
      <div class="cache-try-label">${copy.cacheTryLabel}</div>
      <div class="cache-try-row" id="cache-try-row"></div>
      ${labState.lastCacheTrace ? `<div class="cache-last-result ${labState.lastCacheHit ? 'hit' : 'miss'}">${labState.lastCacheTrace}</div>` : ''}
      <div class="cache-mem-bar">
        <span>${copy.cacheMemTitle}</span>
        ${labState.cachedPrompts.length > 0
          ? labState.cachedPrompts.map((pid) => {
              const pObj = copy.cachePrompts.find((cp) => cp.id === pid);
              return `<span class="cache-chip">💾 ${pObj ? pObj.text.replace('💬 ', '') : pid}</span>`;
            }).join('')
          : `<span style="color:var(--mid);">${copy.cacheMemEmpty}</span>`}
      </div>
    `;
    const tryRow = cviz.querySelector('#cache-try-row');
    copy.cachePrompts.forEach((p) => {
      const pb = document.createElement('button');
      pb.type = 'button';
      pb.className = 'cache-try-btn';
      pb.textContent = p.text;
      pb.addEventListener('click', () => {
        const nm = computeLabMetrics(labState);
        if (!labState.cacheOn) {
          labState.lastCacheHit = false;
          labState.lastCacheTrace = `🐢 Cache ปิดอยู่! คำถามนี้ต้องวิ่งไปคำนวณบน GPU ใหม่ทุกรอบ (${nm.p99Ms} ms)`;
          labState.stdoutErr = false;
          labState.stdout = `POST /v1/chat -> [Cache OFF] -> GPU infer (${nm.p99Ms} ms, 100% GPU load)`;
          playSfx('play-card');
        } else if (labState.cachedPrompts.includes(p.id)) {
          labState.lastCacheHit = true;
          labState.lastCacheTrace = '⚡ CACHE HIT! เจอคำตอบเดิมใน Redis RAM → ตอบลูกค้าใน 5 ms ทันที (ไม่ต้องแตะ GPU เลย!)';
          labState.stdoutErr = false;
          labState.stdout = `GET redis:cache:${p.id} -> ⚡ CACHE HIT! (5 ms · GPU Load 0% · ประหยัดเวลาไป ${Math.max(10, nm.p99Ms - 5)} ms!)`;
          playSfx('won');
        } else {
          labState.cachedPrompts.push(p.id);
          labState.lastCacheHit = false;
          labState.lastCacheTrace = `❌ CACHE MISS (ถามครั้งแรก) → ส่งให้ GPU คิด (${nm.p99Ms} ms) → 💾 จดคำตอบลง Redis แล้ว! ลองกดคำถามเดิมอีกรอบสิ!`;
          labState.stdoutErr = false;
          labState.stdout = `GET redis:cache:${p.id} -> ❌ CACHE MISS -> GPU infer (${nm.p99Ms} ms) -> SETEX redis:cache:${p.id} 3600 (บันทึกแล้ว)`;
          playSfx('play-card');
        }
        renderLab();
      });
      tryRow.appendChild(pb);
    });
    ctrl.appendChild(cviz);
  } else if (labState.step === 6) {
    // Live Nginx Traffic Split Visualizer
    const viz = document.createElement('div');
    viz.className = 'lab-canary-viz';
    const v2StateCls = m.canaryPct === 0 ? 'off' : m.v2Buggy ? 'buggy' : '';
    const v2HealthTag = m.canaryPct === 0
      ? '⏸ ปิดรับผู้ใช้'
      : m.v2Buggy
      ? `🐛 พ่น Error ${m.canaryErrorPct}% ของระบบ`
      : '✅ ปกติ (-12% Latency)';
    viz.innerHTML = `
      <div class="canary-flow-head">${fmt(copy.vizFlowHead, { users: labState.users })}</div>
      <div class="canary-servers">
        <div class="canary-srv v1">
          <div class="canary-srv-title">${copy.vizV1Title} (10.0.1.10)</div>
          <div class="canary-srv-stats">${m.v1Pct}% → ${m.v1Users} คน · ✅ Error 0%</div>
          <div class="canary-bar-track"><div class="canary-bar-fill" style="width:${m.v1Pct}%"></div></div>
        </div>
        <div class="canary-srv v2 ${v2StateCls}">
          <div class="canary-srv-title">${copy.vizV2Title} (10.0.1.20)</div>
          <div class="canary-srv-stats">${m.canaryPct}% → ${m.v2Users} คน · ${v2HealthTag}</div>
          <div class="canary-bar-track"><div class="canary-bar-fill" style="width:${m.canaryPct}%"></div></div>
        </div>
      </div>
    `;
    ctrl.appendChild(viz);

    // Canary % split selector
    const pctRow = document.createElement('div');
    pctRow.className = 'lab-opt-row';
    [0, 10, 50, 100].forEach((pct) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `lab-opt-btn ${labState.canaryPct === pct ? 'active' : ''}`;
      b.textContent = `Canary ${pct}% (v1 ${100 - pct}% / v2 ${pct}%)`;
      b.addEventListener('click', () => {
        labState.canaryPct = pct;
        if (pct === 0) labState.simulatedCrash = false;
        const nm = computeLabMetrics(labState);
        if (nm.v2Buggy && pct > 0) {
          labState.insight = `🐛 v2 มีบั๊ก! แบ่ง Canary ${pct}% (${nm.v2Users}/${labState.users} คน) → Error รวม ${nm.errorRate}% (อีก ${nm.v1Users} คนบน v1 รอด 100%!)`;
        } else if (pct > 0 && pct < 100) {
          labState.insight = `⚖️ แบ่ง ${100 - pct}% ไป v1 (${nm.v1Users} คน) และ ${pct}% ไป v2 (${nm.v2Users} คน) — ใช้ ${nm.totalReplicas} เครื่อง ($${nm.hourlyCost}/hr), p99 = ${nm.p99Ms} ms`;
        } else if (pct === 100) {
          labState.insight = `🚀 ปล่อย v2 เต็ม 100% (${nm.v2Users} คน) และปิดเครื่อง v1 แล้ว — p99 ลดเหลือ ${nm.p99Ms} ms ($${nm.hourlyCost}/hr)`;
        } else {
          labState.insight = `🛡️ Canary 0%: ลูกค้าทั้งหมด ${nm.v1Users} คนอยู่บน v1 ตัวเสถียร ปลอดภัย Error 0%`;
        }
        playSfx(nm.v2Buggy && pct >= 50 ? 'lost' : 'play-card');
        renderLab();
      });
      pctRow.appendChild(b);
    });
    addGroup(copy.lblCanaryPct, pctRow, copy.helpCanaryPct);

    // v2 Healthy vs Buggy simulation
    const v2Row = document.createElement('div');
    v2Row.className = 'lab-opt-row';
    [
      { buggy: false, label: copy.v2HealthyOpt },
      { buggy: true, label: copy.v2BuggyOpt },
    ].forEach((opt) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `lab-opt-btn ${Boolean(labState.v2Buggy) === opt.buggy ? 'active' : ''}`;
      b.textContent = opt.label;
      b.addEventListener('click', () => {
        labState.v2Buggy = opt.buggy;
        labState.simulatedCrash = opt.buggy;
        const nm = computeLabMetrics(labState);
        labState.insight = opt.buggy
          ? nm.canaryPct === 0
            ? '🐛 เปิดโหมด v2 มีบั๊กแล้ว — ตอนนี้ Canary = 0% เลยยังไม่โดนใคร! ลองกด Canary 10% เทียบกับ 100% ดูสิ!'
            : `🚨 v2 พ่น Error 50%! ตอนนี้ Canary ${nm.canaryPct}% → กระทบผู้ใช้ ${nm.errorRate}% (p99 พุ่งเป็น ${nm.p99Ms} ms)!`
          : '✅ โมเดล v2 ทำงานปกติ — ยิ่งเพิ่ม Canary % ค่า p99 ยิ่งเร็วขึ้น 12%!';
        playSfx(opt.buggy && nm.canaryPct > 0 ? 'lost' : 'won');
        renderLab();
      });
      v2Row.appendChild(b);
    });
    addGroup(copy.lblV2Health, v2Row, copy.helpV2Health);

    const splitBtn = document.createElement('button');
    splitBtn.type = 'button';
    splitBtn.className = 'comic-btn primary';
    splitBtn.textContent = copy.btnTestCanary;
    splitBtn.addEventListener('click', () => {
      const nm = computeLabMetrics(labState);
      const reqV2 = nm.canaryPct;
      const reqV1 = 100 - reqV2;
      const errV2 = nm.v2Buggy ? Math.round(reqV2 * 0.5) : 0;
      const okV2 = reqV2 - errV2;
      labState.stdoutErr = errV2 > 0 || nm.oom;
      labState.stdout = nm.oom
        ? `Nginx 502 Bad Gateway: vLLM crashed with OOM!`
        : [
            `Nginx access summary (100 requests split ${reqV1}% v1 / ${reqV2}% v2):`,
            `  → 10.0.1.10 (v1): ${reqV1} req → ${reqV1} HTTP 200 OK (0 errors)`,
            `  → 10.0.1.20 (v2): ${reqV2} req → ${okV2} HTTP 200 OK | ${errV2} HTTP 500 ERR`,
            errV2 > 0
              ? (reqV2 <= 10 ? `🛡️ Canary จับบั๊กทัน! กระทบแค่ ${errV2}/100 คำขอ — อีก ${reqV1}% ไม่รู้เรื่องเลย` : `💥 บั๊กกระจายหนัก! กระทบ ${errV2}/100 คำขอ (${nm.p99Ms} ms)!`)
              : `✅ ผ่านฉลุย 100/100 (p99=${nm.p99Ms}ms) — พร้อมขยับ Canary ขึ้นขั้นต่อไปได้`,
          ].join('\n');
      playSfx(labState.stdoutErr ? 'lost' : 'won');
      renderLab();
    });
    ctrl.appendChild(splitBtn);
  } else if (labState.step === 7) {
    const actRow = document.createElement('div');
    actRow.className = 'lab-opt-row';
    const crashBtn = document.createElement('button');
    crashBtn.type = 'button';
    crashBtn.className = 'comic-btn danger-btn';
    crashBtn.textContent = copy.btnCrash;
    crashBtn.addEventListener('click', () => {
      if (labState.canaryPct === 0) labState.canaryPct = 20;
      labState.v2Buggy = true;
      labState.simulatedCrash = true;
      const nm = computeLabMetrics(labState);
      labState.stdoutErr = true;
      labState.stdout = `ALERT: v2 Error Rate spiked! Overall Error Rate = ${nm.errorRate}% (only ${nm.canaryPct}% Canary users hit v2 — ${nm.v1Pct}% on v1 are safe!)`;
      labState.insight = '🚨 เกิด Error 500 บนเวอร์ชัน v2! รีบกด "รันคำสั่ง Rollback กลับ v1" เพื่อกู้ระบบใน 1 วิ!';
      playSfx('lost');
      renderLab();
    });

    const rbBtn = document.createElement('button');
    rbBtn.type = 'button';
    rbBtn.className = 'comic-btn primary';
    rbBtn.textContent = copy.btnRollback;
    rbBtn.addEventListener('click', () => {
      labState.simulatedCrash = false;
      labState.v2Buggy = false;
      labState.canaryPct = 0;
      labState.stdoutErr = false;
      labState.stdout = `$ nginx -s reload  ->  weight=0 applied in 0.4s\n✅ 100% traffic restored to stable v1! Error Rate dropped back to 0%.`;
      labState.insight = '✅ Rollback สำเร็จในเสี้ยววินาที! ลูกค้า 100% กลับมาใช้งาน v1 ปกติแล้ว ค่อยไปแก้บั๊ก v2 ต่อได้สบาย';
      playSfx('won');
      renderLab();
    });
    actRow.append(crashBtn, rbBtn);
    ctrl.appendChild(actRow);
  }
}

function enterIncidentMode(reset = false) {
  mode = 'incident';
  elBriefModal.hidden = true;
  elEndModal.hidden = true;
  if (reset) {
    incidentIdx = 0;
    incidentPicked = null;
    incidentSubView = 'roadmap';
    incidentBestSet = new Set();
  }
  syncUI();
}

function renderIncident() {
  const ui = INCIDENT_UI[locale] || INCIDENT_UI.th;
  const steps = DEPLOY_STEPS[locale] || DEPLOY_STEPS.th;
  const dict = t();
  document.getElementById('btn-exit-incident').textContent = ui.backBtn;
  document.getElementById('btn-show-roadmap').textContent = ui.viewRoadmapBtn;
  document.getElementById('btn-show-roadmap').hidden = incidentSubView === 'roadmap';
  document.getElementById('inc-score-pill').textContent = fmt(ui.scoreLabel, {
    score: incidentBestSet.size,
    total: INCIDENTS.length,
  });

  const elRoadmap = document.getElementById('inc-roadmap');
  const elMain = document.getElementById('inc-main');
  const elSummary = document.getElementById('inc-summary');

  if (incidentSubView === 'roadmap') {
    document.getElementById('inc-case-pill').textContent = ui.viewRoadmapBtn;
    elRoadmap.hidden = false;
    elMain.hidden = true;
    elSummary.hidden = true;
    document.getElementById('roadmap-title').textContent = ui.roadmapTitle;
    document.getElementById('roadmap-sub').textContent = ui.roadmapSub;
    document.getElementById('roadmap-grid').innerHTML = steps.map((s) => `
      <div class="roadmap-card">
        <div class="roadmap-top">
          <span class="roadmap-step-num">#${s.step}</span>
          <span class="roadmap-tools">${s.tools}</span>
        </div>
        <div class="roadmap-title">${s.title}</div>
        <div class="roadmap-analogy">${s.analogy || ''}</div>
        <div class="roadmap-desc">${s.desc}</div>
      </div>
    `).join('');
    document.getElementById('btn-start-incidents').textContent = ui.startCasesBtn;
    return;
  }

  if (incidentSubView === 'summary') {
    document.getElementById('inc-case-pill').textContent = ui.finishTitle;
    elRoadmap.hidden = true;
    elMain.hidden = true;
    elSummary.hidden = false;
    document.getElementById('inc-finish-title').textContent = ui.finishTitle;
    document.getElementById('inc-finish-score').textContent = fmt(ui.finishScore, {
      score: incidentBestSet.size,
      total: INCIDENTS.length,
    });
    document.getElementById('inc-cheat-title').textContent = ui.cheatTitle;
    document.getElementById('inc-cheat-grid').innerHTML = ui.cheatSheet.map((row) => `
      <div class="cheat-row">
        <strong style="color:var(--danger);">${row.symptom}</strong>
        <span style="color:var(--success); font-weight:800;">→ ${row.tool}</span>
      </div>
    `).join('');
    document.getElementById('btn-inc-replay').textContent = ui.replayIncidents;
    document.getElementById('btn-inc-back-cards').textContent = ui.backBtn;
    return;
  }

  elRoadmap.hidden = true;
  elMain.hidden = false;
  elSummary.hidden = true;

  // 20-case quick jump pills
  const dotsEl = document.getElementById('inc-dots');
  dotsEl.innerHTML = '';
  INCIDENTS.forEach((item, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'inc-dot';
    if (incidentBestSet.has(item.id)) dot.classList.add('solved');
    if (i === incidentIdx) dot.classList.add('current');
    dot.textContent = String(i + 1);
    dot.addEventListener('click', () => {
      incidentIdx = i;
      incidentPicked = null;
      renderIncident();
    });
    dotsEl.appendChild(dot);
  });

  const inc = INCIDENTS[incidentIdx];
  const copy = inc[locale] || inc.th;

  document.getElementById('inc-case-pill').textContent = fmt(ui.caseLabel, {
    cur: incidentIdx + 1,
    total: INCIDENTS.length,
  });
  document.getElementById('inc-title').textContent = copy.title;
  document.getElementById('inc-symptom').textContent = copy.symptom;
  document.getElementById('inc-before-label').textContent = ui.beforeLabel;
  document.getElementById('inc-before-vals').innerHTML = `
    <span>${ui.vramKey}: ${copy.beforeMetrics.vram}</span>
    <span>${ui.latKey}: ${copy.beforeMetrics.latency}</span>
    <span>${ui.statusKey}: ${copy.beforeMetrics.status}</span>
  `;
  document.getElementById('inc-pick-prompt').textContent = ui.pickPrompt;

  const choicesEl = document.getElementById('inc-choices');
  choicesEl.innerHTML = '';
  copy.choices.forEach((ch, idx) => {
    const cardMeta = dict.cards[ch.cardId];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'inc-choice-btn';
    if (incidentPicked === idx) btn.classList.add('picked', ch.verdict);
    btn.disabled = incidentPicked !== null;
    btn.innerHTML = `
      <div class="card-top">
        <span class="card-tag">${cardMeta.tag}</span>
      </div>
      <div class="card-name">${cardMeta.name}</div>
      <div class="card-analogy">${cardMeta.analogy}</div>
    `;
    btn.addEventListener('click', () => {
      incidentPicked = idx;
      if (ch.verdict === 'best') {
        incidentBestSet.add(inc.id);
        playSfx('won');
      } else if (ch.verdict === 'ok') {
        playSfx('play-card');
      } else {
        playSfx('lost');
      }
      renderIncident();
    });
    choicesEl.appendChild(btn);
  });

  const afterBox = document.getElementById('inc-after-box');
  const resEl = document.getElementById('inc-result');
  if (incidentPicked !== null) {
    const picked = copy.choices[incidentPicked];
    afterBox.hidden = false;
    afterBox.className = `inc-metric-box after ${picked.verdict}`;
    document.getElementById('inc-after-label').textContent = ui.afterLabel;
    document.getElementById('inc-after-vals').innerHTML = `
      <span>${ui.vramKey}: ${picked.afterMetrics.vram}</span>
      <span>${ui.latKey}: ${picked.afterMetrics.latency}</span>
      <span>${ui.statusKey}: ${picked.afterMetrics.status}</span>
    `;

    resEl.hidden = false;
    resEl.className = `inc-result ${picked.verdict}`;
    document.getElementById('inc-verdict').textContent =
      picked.verdict === 'best' ? ui.verdictBest
      : picked.verdict === 'ok' ? ui.verdictOk
      : ui.verdictWrong;
    const stepInfo = steps.find((s) => s.step === inc.stepNum) || steps[0];
    document.getElementById('inc-step-tag').textContent = fmt(ui.stepTagPrefix, {
      step: stepInfo.step,
      title: stepInfo.title,
    });
    document.getElementById('inc-feedback').textContent = picked.feedback;

    const retryBtn = document.getElementById('btn-inc-retry');
    retryBtn.hidden = picked.verdict === 'best';
    retryBtn.textContent = ui.tryAgain;

    const nextBtn = document.getElementById('btn-inc-next');
    nextBtn.textContent = incidentIdx === INCIDENTS.length - 1 ? ui.finishBtn : ui.nextCase;
  } else {
    afterBox.hidden = true;
    resEl.hidden = true;
  }
}

function setLocale(nextLang) {
  if (!LOCALES[nextLang]) return;
  locale = nextLang;
  document.documentElement.lang = nextLang;
  const url = new URL(window.location.href);
  url.searchParams.set('lang', nextLang);
  window.history.replaceState({}, '', url);
  syncUI();
  if (!elBriefModal.hidden) renderBriefSlide();
  if (!elGlossaryModal.hidden) openGlossary();
}

function pulseHit(el) {
  el.classList.remove('hit');
  void el.offsetWidth;
  el.classList.add('hit');
  setTimeout(() => el.classList.remove('hit'), 160);
}

function spawnPopup(targetEl, text, variant = 'warn', offsetY = -12) {
  if (!elFx || !targetEl) return;
  const aRect = elArena.getBoundingClientRect();
  const tRect = targetEl.getBoundingClientRect();
  if (tRect.width === 0 && tRect.height === 0) return;
  const pop = document.createElement('div');
  pop.className = `fx-pop ${variant}`;
  pop.textContent = text;
  pop.style.left = `${Math.round(tRect.left - aRect.left + tRect.width / 2)}px`;
  pop.style.top = `${Math.round(Math.max(8, tRect.top - aRect.top + offsetY))}px`;
  elFx.appendChild(pop);
  setTimeout(() => pop.remove(), 1100);
}

function spawnBolt(color) {
  if (!elFx) return;
  const bolt = document.createElement('div');
  bolt.className = 'fx-bolt';
  bolt.style.background = color;
  elFx.appendChild(bolt);
  setTimeout(() => bolt.remove(), 380);
}

function showShout(text) {
  if (!elFx) return;
  const old = elFx.querySelector('.fx-shout');
  if (old) old.remove();
  const shout = document.createElement('div');
  shout.className = 'fx-shout';
  shout.textContent = text;
  elFx.appendChild(shout);
  setTimeout(() => shout.remove(), 950);
}

function flashMeter(el, cls) {
  if (!el) return;
  el.classList.remove('flash-warn', 'flash-good');
  void el.offsetWidth;
  el.classList.add(cls);
  setTimeout(() => el.classList.remove(cls), 550);
}

function syncUI() {
  const dict = t();
  document.getElementById('hud-title').textContent = dict.title;
  document.getElementById('hud-subtitle').textContent = dict.subtitle;
  document.getElementById('btn-briefing').textContent = dict.briefingBtn;
  document.getElementById('btn-glossary').textContent = dict.glossaryBtn;
  document.getElementById('btn-sound').textContent = isMuted() ? '🔇' : '🔊';
  document.getElementById('btn-end-turn').textContent = dict.endTurnBtn;

  document.querySelectorAll('.lang-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.lang === locale);
  });

  const incUi = INCIDENT_UI[locale] || INCIDENT_UI.th;
  const labCopy = LAB_COPY[locale] || LAB_COPY.th;
  elBtnIncident.textContent = incUi.tabBtn;
  elBtnIncident.classList.toggle('active', mode === 'incident');
  elBtnLab.textContent = labCopy.tabBtn;
  elBtnLab.classList.toggle('active', mode === 'lab');

  const inIncident = mode === 'incident';
  const inLab = mode === 'lab';
  elArena.hidden = inIncident || inLab;
  elDeckBar.hidden = inIncident || inLab;
  elIncidentView.hidden = !inIncident;
  elLabView.hidden = !inLab;
  document.getElementById('btn-briefing').hidden = inIncident || inLab;

  elStageTabs.innerHTML = '';
  STAGES.forEach((st, idx) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'stage-tab';
    if (!inIncident && !inLab && state.stageIndex === idx) b.classList.add('active');
    if (clearedStages.has(idx)) b.classList.add('cleared');
    b.textContent = dict.stageTabs[idx];
    b.title = dict.stageNames[idx];
    b.addEventListener('click', () => startStage(idx, false));
    elStageTabs.appendChild(b);
  });

  if (inIncident) {
    renderIncident();
    return;
  }
  if (inLab) {
    renderLab();
    return;
  }

  // Hero status
  document.getElementById('hero-title').textContent = dict.heroTitle;
  document.getElementById('hud-turn').textContent = fmt(dict.turnLabel, { n: state.turn });
  document.getElementById('sla-label').textContent = dict.slaLabel;
  document.getElementById('sla-val').textContent = `${state.sla} / ${state.maxSla}`;
  document.getElementById('sla-bar').style.width = `${Math.round((state.sla / state.maxSla) * 100)}%`;

  // VRAM
  document.getElementById('vram-label').textContent = dict.vramLabel;
  document.getElementById('vram-val').textContent = `${state.vram} / ${state.vramLimit} GB`;
  const vramBar = document.getElementById('vram-bar');
  vramBar.style.width = `${Math.min(100, Math.round((state.vram / state.vramLimit) * 100))}%`;
  const vramOver = state.vram > state.vramLimit;
  vramBar.className = `meter-fill ${vramOver ? 'danger' : state.vram >= 20 ? 'warn' : ''}`;
  const vramSub = document.getElementById('vram-sub');
  vramSub.textContent = vramOver ? dict.vramDanger : dict.vramSafe;
  vramSub.className = `meter-sub ${vramOver ? 'danger' : ''}`;

  // Latency (hidden in Stage 1 until introduced in Stage 2)
  const stageCfg = STAGES[state.stageIndex];
  const latMeter = document.getElementById('lat-meter');
  latMeter.hidden = stageCfg.showLatency === false;
  document.getElementById('lat-label').textContent = dict.latLabel;
  document.getElementById('lat-val').textContent = `${state.latency} / ${state.latencyLimit} ms`;
  const latBar = document.getElementById('lat-bar');
  latBar.style.width = `${Math.min(100, Math.round((state.latency / state.latencyLimit) * 100))}%`;
  const latOver = state.latency > state.latencyLimit;
  latBar.className = `meter-fill ${latOver ? 'danger' : state.latency >= 100 ? 'warn' : ''}`;
  const latSub = document.getElementById('lat-sub');
  latSub.textContent = latOver ? dict.latDanger : dict.latSafe;
  latSub.className = `meter-sub ${latOver ? 'danger' : ''}`;

  // Badges
  const badges = [];
  badges.push(`<span class="status-badge">${fmt(dict.shieldLabel, { n: state.shield })}</span>`);
  if (state.canaryActive) badges.push(`<span class="status-badge canary">${dict.canaryOnBadge}</span>`);
  if (state.circuitBreaker) badges.push(`<span class="status-badge breaker">${dict.breakerOnBadge}</span>`);
  document.getElementById('hero-badges').innerHTML = badges.join('');

  // Boss & Intent
  document.getElementById('boss-name').textContent = dict.bossNames[state.stageIndex];
  document.getElementById('stage-name-pill').textContent = dict.stageTabs[state.stageIndex];
  elBossSprite.innerHTML = BOSS_SVGS[state.stageIndex];
  document.getElementById('boss-hp-label').textContent = dict.bossHpLabel;
  document.getElementById('boss-hp-val').textContent = `${state.bossHp} / ${state.bossMaxHp}`;
  document.getElementById('boss-hp-bar').style.width = `${Math.round((state.bossHp / state.bossMaxHp) * 100)}%`;
  document.getElementById('boss-sub').textContent = dict.bossSubs[state.stageIndex];

  const intent = getCurrentIntent(state);
  document.getElementById('intent-prefix').textContent = dict.intentPrefix;
  document.getElementById('intent-text').textContent = fmt(dict.intentTexts[intent.kind], intent);

  document.getElementById('behind-text').textContent = behindLog || dict.startLogHint;

  // Energy, Turn Guide & Hand
  document.getElementById('energy-label').textContent = dict.energyLabel;
  document.getElementById('energy-val').textContent = `${state.energy}/${state.maxEnergy}`;
  document.getElementById('draw-count').textContent = fmt(dict.drawLabel, { n: state.drawPile.length });
  document.getElementById('discard-count').textContent = fmt(dict.discardLabel, { n: state.discardPile.length });

  const elGuide = document.getElementById('turn-guide');
  const outOfEnergy = state.energy === 0 || state.hand.length === 0;
  elGuide.textContent = outOfEnergy
    ? dict.turnPromptEnd
    : fmt(dict.turnPromptPlay, { energy: state.energy, max: state.maxEnergy });
  elGuide.className = `turn-guide ${outOfEnergy ? 'done' : ''}`;
  document.getElementById('btn-end-turn').classList.toggle('pulse-ready', outOfEnergy && state.status === 'playing');

  const handGrid = document.getElementById('hand-grid');
  handGrid.innerHTML = '';
  state.hand.forEach((cardId, idx) => {
    const cdef = CARDS[cardId];
    const ccopy = dict.cards[cardId];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'card-btn';
    btn.disabled = state.status !== 'playing' || state.energy < cdef.cost;
    btn.innerHTML = `
      <div class="card-top">
        <span class="card-cost">${cdef.cost}⚡</span>
        <span class="card-tag">${ccopy.tag}</span>
      </div>
      <div class="card-name">${ccopy.name}</div>
      <div class="card-effect">${ccopy.effect}</div>
      <div class="card-analogy">${ccopy.analogy}</div>
    `;
    btn.addEventListener('click', () => {
      if (busy) return;
      if (playCard(state, idx)) {
        behindLog = ccopy.behind;
        playSfx('play-card');
        pulseHit(elBossSprite);
        spawnPopup(elBossSprite, `-${cdef.progress} HP`, 'good', -8);
        if (cdef.vramDelta < 0) {
          spawnPopup(document.getElementById('vram-val'), `${cdef.vramDelta} GB VRAM!`, 'good', -14);
          flashMeter(document.getElementById('vram-bar').closest('.meter'), 'flash-good');
        } else if (cdef.vramDelta > 0) {
          spawnPopup(document.getElementById('vram-val'), `+${cdef.vramDelta} GB VRAM`, 'warn', -14);
          flashMeter(document.getElementById('vram-bar').closest('.meter'), 'flash-warn');
        }
        if (STAGES[state.stageIndex].showLatency !== false && cdef.latencyDelta) {
          const lcls = cdef.latencyDelta < 0 ? 'good' : 'warn';
          spawnPopup(document.getElementById('lat-val'), `${cdef.latencyDelta > 0 ? '+' : ''}${cdef.latencyDelta} ms`, lcls, -10);
        }
        if (state.status === 'won') playSfx('won');
        syncUI();
      }
    });
    handGrid.appendChild(btn);
  });

  document.getElementById('btn-end-turn').disabled = busy || state.status !== 'playing';

  // End modal
  if (state.status === 'won' || state.status === 'lost') {
    elEndModal.hidden = false;
    const rewardSection = document.getElementById('reward-section');
    const allClearBox = document.getElementById('all-clear-box');
    const nextBtn = document.getElementById('btn-next-stage');
    const retryBtn = document.getElementById('btn-retry');
    retryBtn.textContent = dict.retryBtn;

    if (state.status === 'won') {
      clearedStages.add(state.stageIndex);
      persistentDeck = [...state.deck];
      document.getElementById('end-title').textContent = dict.wonTitle;
      document.getElementById('end-sub').textContent = fmt(dict.wonSub, {
        boss: dict.bossNames[state.stageIndex],
        turns: state.turn,
        sla: state.sla,
        max: state.maxSla,
      });

      const hasNext = state.stageIndex < STAGES.length - 1;
      if (hasNext) {
        allClearBox.hidden = true;
        rewardSection.hidden = false;
        const rPrompt = document.getElementById('reward-prompt');
        const rGrid = document.getElementById('reward-grid');
        if (!state.rewardPicked) {
          rPrompt.textContent = dict.rewardPrompt;
          rGrid.innerHTML = '';
          STAGES[state.stageIndex].rewards.forEach((cid) => {
            const cdef = CARDS[cid];
            const ccopy = dict.cards[cid];
            const rb = document.createElement('button');
            rb.type = 'button';
            rb.className = 'card-btn';
            rb.innerHTML = `
              <div class="card-top">
                <span class="card-cost">${cdef.cost}⚡</span>
                <span class="card-tag">${ccopy.tag}</span>
              </div>
              <div class="card-name">${ccopy.name}</div>
              <div class="card-effect">${ccopy.effect}</div>
              <div class="card-analogy">${ccopy.analogy}</div>
            `;
            rb.addEventListener('click', () => {
              if (pickReward(state, cid)) {
                persistentDeck = [...state.deck];
                playSfx('play-card');
                syncUI();
              }
            });
            rGrid.appendChild(rb);
          });
        } else {
          const added = dict.cards[state.deck[state.deck.length - 1]]?.name || '';
          rPrompt.textContent = fmt(dict.rewardPickedText, { name: added });
          rGrid.innerHTML = '';
        }
        nextBtn.hidden = false;
        nextBtn.textContent = dict.nextStageBtn;
      } else {
        rewardSection.hidden = true;
        nextBtn.hidden = true;
        allClearBox.hidden = false;
        allClearBox.textContent = dict.allClearText;
      }
    } else {
      document.getElementById('end-title').textContent = dict.lostTitle;
      document.getElementById('end-sub').textContent = fmt(dict.lostSub, { reason: dict.lossReasonSla });
      rewardSection.hidden = true;
      allClearBox.hidden = true;
      nextBtn.hidden = true;
    }
  } else {
    elEndModal.hidden = true;
  }
}

document.getElementById('btn-start-stage').addEventListener('click', () => {
  elBriefModal.hidden = true;
});
document.getElementById('btn-skip-brief').addEventListener('click', () => {
  elBriefModal.hidden = true;
});
document.getElementById('btn-prev-slide').addEventListener('click', () => {
  if (slideIndex > 0) {
    slideIndex -= 1;
    renderBriefSlide();
  }
});
document.getElementById('btn-next-slide').addEventListener('click', () => {
  const maxIdx = t().stageBriefings[state.stageIndex].slides.length - 1;
  if (slideIndex < maxIdx) {
    slideIndex += 1;
    renderBriefSlide();
  }
});
document.getElementById('btn-briefing').addEventListener('click', () => openBriefing(true));
document.getElementById('btn-glossary').addEventListener('click', openGlossary);
document.getElementById('btn-close-glossary').addEventListener('click', () => {
  elGlossaryModal.hidden = true;
});
document.getElementById('btn-sound').addEventListener('click', () => {
  toggleMute();
  syncUI();
});
document.getElementById('btn-end-turn').addEventListener('click', () => {
  if (busy || state.status !== 'playing') return;
  const dict = t();
  const intent = getCurrentIntent(state);
  const stageCfg = STAGES[state.stageIndex];
  busy = true;
  document.getElementById('btn-end-turn').disabled = true;

  // Stage 1 of Boss Turn: Lunge + Comic Shout + Flying Attack Bolt
  elBossSprite.classList.add('lunge');
  showShout(`${dict.bossNames[state.stageIndex]}: ${fmt(dict.intentTexts[intent.kind], intent)}`);
  const boltColor = intent.kind === 'vram-spike' ? '#ffe174'
    : intent.kind === 'drift-attack' ? '#c7709f'
    : intent.kind === 'latency-flood' ? '#e3a94b'
    : '#a7353a';
  spawnBolt(boltColor);

  setTimeout(() => {
    elBossSprite.classList.remove('lunge');
    if (endTurn(state)) {
      const ev = [...state.events].reverse().find((e) => e.name === 'end-turn') || {};
      playSfx(state.status === 'lost' ? 'lost' : state.status === 'won' ? 'won' : 'end-turn', ev);

      if (ev.totalSlaLoss > 0) {
        elHeroSprite.classList.remove('shake');
        void elHeroSprite.offsetWidth;
        elHeroSprite.classList.add('shake');
        spawnPopup(elHeroSprite, `-${ev.totalSlaLoss} SLA!`, 'danger', -10);
        flashMeter(document.getElementById('sla-bar').closest('.meter'), 'flash-warn');
      } else {
        spawnPopup(elHeroSprite, dict.popBlocked, 'good', -10);
      }

      if (ev.driftBlocked) {
        spawnPopup(elBossSprite, dict.popDriftCounter, 'good', -26);
        pulseHit(elBossSprite);
      }
      if (intent.vram > 0) {
        spawnPopup(document.getElementById('vram-val'), `+${intent.vram} GB VRAM!`, 'warn', -18);
        flashMeter(document.getElementById('vram-bar').closest('.meter'), 'flash-warn');
      }
      if (stageCfg.showLatency !== false && intent.latency > 0) {
        spawnPopup(document.getElementById('lat-val'), `+${intent.latency} ms!`, 'warn', -12);
        flashMeter(document.getElementById('lat-bar').closest('.meter'), 'flash-warn');
      }
      if (ev.oomTriggered) spawnPopup(elHeroSprite, dict.popOom, 'danger', -34);
      if (ev.timeoutTriggered) spawnPopup(elHeroSprite, dict.popTimeout, 'danger', -34);

      // Build persistent "What the Boss Just Did" recap
      const parts = [];
      if (intent.traffic > 0) parts.push(fmt(dict.recapTraffic, { traffic: intent.traffic, absorbed: ev.absorbed || 0 }));
      if (intent.vram > 0) parts.push(fmt(dict.recapVram, { vram: intent.vram }));
      if (stageCfg.showLatency !== false && intent.latency > 0) parts.push(fmt(dict.recapLat, { latency: intent.latency }));
      if (ev.driftBlocked) parts.push(dict.recapDriftBlocked);
      if (ev.oomTriggered) parts.push(dict.recapOom);
      if (ev.timeoutTriggered) parts.push(dict.recapTimeout);
      parts.push(ev.totalSlaLoss > 0 ? fmt(dict.recapSlaLoss, { loss: ev.totalSlaLoss }) : dict.recapSlaSafe);
      behindLog = `${dict.bossTurnPrefix} ${parts.join(' · ')}`;
    }
    busy = false;
    syncUI();
  }, 360);
});
document.getElementById('btn-retry').addEventListener('click', () => startStage(state.stageIndex, false));
document.getElementById('btn-next-stage').addEventListener('click', () => {
  if (state.stageIndex < STAGES.length - 1) startStage(state.stageIndex + 1, true);
});
document.getElementById('btn-lab-mode').addEventListener('click', enterLabMode);
document.getElementById('btn-roadmap-to-lab').addEventListener('click', enterLabMode);
document.getElementById('btn-exit-lab').addEventListener('click', () => {
  mode = 'battle';
  syncUI();
});
document.getElementById('btn-lab-to-cases').addEventListener('click', () => {
  incidentSubView = 'cases';
  enterIncidentMode(false);
});
document.getElementById('btn-lab-prev').addEventListener('click', () => {
  if (labState.step > 1) {
    labState.step -= 1;
    labState.stdout = '';
    renderLab();
  }
});
document.getElementById('btn-lab-next').addEventListener('click', () => {
  if (labState.step < 7) {
    labState.step += 1;
    labState.stdout = '';
    renderLab();
  } else {
    incidentSubView = 'cases';
    enterIncidentMode(false);
  }
});
document.getElementById('btn-incident-mode').addEventListener('click', () => enterIncidentMode(false));
document.getElementById('btn-start-incidents').addEventListener('click', () => {
  incidentSubView = 'cases';
  renderIncident();
});
document.getElementById('btn-show-roadmap').addEventListener('click', () => {
  incidentSubView = 'roadmap';
  renderIncident();
});
document.getElementById('btn-exit-incident').addEventListener('click', () => {
  mode = 'battle';
  syncUI();
});
document.getElementById('btn-inc-retry').addEventListener('click', () => {
  incidentPicked = null;
  renderIncident();
});
document.getElementById('btn-inc-next').addEventListener('click', () => {
  if (incidentIdx < INCIDENTS.length - 1) {
    incidentIdx += 1;
    incidentPicked = null;
  } else {
    incidentSubView = 'summary';
  }
  renderIncident();
});
document.getElementById('btn-inc-replay').addEventListener('click', () => enterIncidentMode(true));
document.getElementById('btn-inc-back-cards').addEventListener('click', () => {
  mode = 'battle';
  syncUI();
});
document.querySelectorAll('.lang-btn').forEach((btn) => {
  btn.addEventListener('click', () => setLocale(btn.dataset.lang));
});

window.__GA__ = {
  version: 1,
  state: () => JSON.parse(JSON.stringify(state)),
  observe: () => observe(state),
  status: () => state.status,
  playCard: (i) => { const ok = playCard(state, i); syncUI(); return ok; },
  endTurn: () => { const ok = endTurn(state); syncUI(); return ok; },
  reset: (seed = 17, stageIndex = 0) => {
    state = createState(stageIndex, seed);
    elBriefModal.hidden = true;
    syncUI();
    return observe(state);
  },
  setLocale,
  getLocale: () => locale,
};

document.documentElement.lang = locale;
syncUI();
openBriefing();
