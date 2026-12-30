/**
 * TrainFlow PWA v3.8 – Hauptanwendung (ES-Modul)
 * 100 % offline, optionales lokales Profil-System, evidenzbasierte Personalisierung.
 */

import {
  SCIENCE_RULES,
  computePersonalProfileModifiers
} from './data/science-rules.js';
import {
  EXERCISES,
  getAllExercises,
  setCustomExercises,
  buildCustomExerciseRecord,
  findExerciseById,
  matchExerciseByName,
  getAlternatives
} from './data/exercises.js';
import {
  resolveDbExercise,
  computeEffectiveSetLoad,
  computeRelativeStrength,
  getSmartRestSec,
  getSplitOptionsForDays,
  recommendSplit,
  generateSciencePlan,
  analyzePlanScience,
  buildWarmupRamp,
  computeStreakStatus,
  explainPlannedExercise,
  getWalkthroughAlternatives,
  swapExerciseInDraftPlan
} from './core/science-engine.js';
import { getExerciseGuide } from './data/exercise-guides.js';

const STORAGE_KEY = 'trainflow_state_v1';
const SCHEMA_VERSION = 3;

const WEEKDAYS = [
  { idx: 1, short: 'Mo', name: 'Montag' },
  { idx: 2, short: 'Di', name: 'Dienstag' },
  { idx: 3, short: 'Mi', name: 'Mittwoch' },
  { idx: 4, short: 'Do', name: 'Donnerstag' },
  { idx: 5, short: 'Fr', name: 'Freitag' },
  { idx: 6, short: 'Sa', name: 'Samstag' },
  { idx: 0, short: 'So', name: 'Sonntag' }
];

const MUSCLE_GROUPS = [
  'Brust', 'Rücken / Lat', 'Vordere / Seitl. Schulter', 'Hintere Schulter',
  'Bizeps', 'Trizeps', 'Oberschenkel / Glutes', 'Beinbeuger',
  'Waden', 'Unterer Rücken', 'Bauch', 'Ganzkörper / Sonstiges'
];

const WEIGHT_TYPES = [
  { id: '', label: 'Standard (nicht festgelegt)' },
  { id: 'total', label: 'Gesamtgewicht (kg)' },
  { id: 'per_side', label: 'Pro Seite / Hantel (kg)' },
  { id: 'bodyweight_plus', label: 'Körpergewicht + Zusatz (kg)' },
  { id: 'time', label: 'Zeit / Halten (Sek.)' }
];

const EQUIP_TYPES = [
  { id: '', label: 'Optional / Keine Angabe' },
  { id: 'Maschine', label: 'Maschine' },
  { id: 'Kabel', label: 'Kabelzug' },
  { id: 'Freihantel', label: 'Freihantel (LH / KH)' },
  { id: 'Körpergewicht', label: 'Körpergewicht' }
];

function uid(prefix = 'id') {
  return prefix + '_' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
}

function defaultSettings() {
  return {
    theme: 'auto',
    autoBackup: true,
    restSec: 90,
    smartRest: true,
    weightStep: 2.5,
    soundEnabled: true,
    streakWeeklyTarget: null,
    lastBackupAt: null
  };
}

function defaultUserProfile(overrides = {}) {
  return {
    name: '',
    age: null,
    sex: 'neutral',           // 'female' | 'male' | 'neutral'
    weightKg: null,
    heightCm: null,
    level: 'fortgeschritten', // 'einsteiger' | 'fortgeschritten' | 'erfahren'
    goal: 'hypertrophie',     // 'hypertrophie' | 'kraft' | 'athletik' | 'zeiteffizient'
    focus: 'balanced',        // 'balanced' | 'upper_back' | 'chest_arms' | 'legs_glutes' | 'shoulders'
    recovery: 'normal',       // 'high' | 'normal' | 'limited'
    avoidJoints: [],          // ['shoulder', 'knee', 'lowerBack']
    sportType: '',
    sportDays: [],
    createdAt: new Date().toISOString(),
    ...overrides
  };
}

function createUserRecord(profileOverrides = {}, isCustomProfile = false) {
  const id = uid('user');
  return {
    id,
    isCustomProfile: Boolean(isCustomProfile),
    profile: defaultUserProfile(profileOverrides),
    plan: null,
    logs: [],
    customExercises: [],
    activeSession: null,
    settings: defaultSettings()
  };
}

function defaultRootState() {
  const guest = createUserRecord({}, false);
  return {
    schemaVersion: SCHEMA_VERSION,
    activeProfileId: guest.id,
    profiles: { [guest.id]: guest }
  };
}

function hasCustomProfileValues(p) {
  if (!p) return false;
  return Boolean(
    (p.name && p.name !== 'Mein Profil') ||
    p.age || p.weightKg || p.heightCm ||
    (p.sex && p.sex !== 'neutral') ||
    (p.focus && p.focus !== 'balanced') ||
    (p.recovery && p.recovery !== 'normal') ||
    (Array.isArray(p.avoidJoints) && p.avoidJoints.length > 0)
  );
}

let rootState = loadRootState();
let currentTab = 'workout';
let statsMetric = 'maxWeight';
let statsVolMode = 'fractional';
let selectedStatsEx = '';
let studyFilter = 'all';
let studySearch = '';
let stopwatchInterval = null;
let restInterval = null;
let restRemaining = 0;
let pendingImport = null;
let deferredInstallPrompt = null;
let waitingSw = null;
let swRegistration = null;
let manualReloadRequested = false;
let sharedPlanCandidate = null;
let pendingFinishDiffs = [];
let planWalkthrough = null;
let activeDialog = null;
let exPickerState = null;
let postCreateDraft = null;
let guideBackAction = null;
let assistantWizard = null;

function enrichPlanExercises(plan) {
  if (!plan || !Array.isArray(plan.days)) return plan;
  plan.days.forEach((d) => {
    (d.exercises || []).forEach((ex) => {
      if (!ex.dbId) {
        const m = matchExerciseByName(ex.name);
        if (m?.exercise) {
          ex.dbId = m.exercise.id;
          if (!ex.cue && m.exercise.cue) ex.cue = m.exercise.cue;
        }
      }
    });
  });
  return plan;
}

function loadRootState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultRootState();
    return migrateRootState(JSON.parse(raw));
  } catch (e) {
    console.warn('Load failed:', e);
    return defaultRootState();
  }
}

function migrateRootState(data) {
  if (!data || typeof data !== 'object') return defaultRootState();

  // v3 / v3.1 Multi-Profil-Struktur
  if (data.profiles && typeof data.profiles === 'object') {
    const cleanProfiles = {};
    for (const [pid, rec] of Object.entries(data.profiles)) {
      if (!rec || typeof rec !== 'object') continue;
      const prof = defaultUserProfile(rec.profile || {});
      const isCustom = typeof rec.isCustomProfile === 'boolean'
        ? rec.isCustomProfile
        : hasCustomProfileValues(prof);
      cleanProfiles[pid] = {
        id: rec.id || pid,
        isCustomProfile: isCustom,
        profile: prof,
        plan: enrichPlanExercises(rec.plan || null),
        logs: Array.isArray(rec.logs) ? rec.logs : [],
        customExercises: Array.isArray(rec.customExercises) ? rec.customExercises : [],
        activeSession: rec.activeSession || null,
        settings: { ...defaultSettings(), ...(rec.settings || {}) }
      };
    }
    const ids = Object.keys(cleanProfiles);
    if (!ids.length) return defaultRootState();
    const activeId = (data.activeProfileId && cleanProfiles[data.activeProfileId])
      ? data.activeProfileId
      : ids[0];
    return { schemaVersion: SCHEMA_VERSION, activeProfileId: activeId, profiles: cleanProfiles };
  }

  // Nahtlose Migration aus v1/v2 (ohne Profilzwang!)
  if (data.plan || (Array.isArray(data.logs) && data.logs.length) || data.settings) {
    const oldSet = data.settings || {};
    const rec = createUserRecord({
      name: '',
      level: oldSet.level || data.plan?.meta?.level || 'fortgeschritten',
      goal: oldSet.goal || data.plan?.meta?.goal || 'hypertrophie',
      sportType: oldSet.sportType || data.plan?.meta?.sportType || '',
      avoidJoints: Array.isArray(data.plan?.meta?.avoidJoints) ? data.plan.meta.avoidJoints : []
    }, false);
    rec.plan = enrichPlanExercises(data.plan || null);
    rec.logs = Array.isArray(data.logs) ? data.logs : [];
    rec.activeSession = data.activeSession || null;
    rec.settings = { ...defaultSettings(), ...oldSet };
    return {
      schemaVersion: SCHEMA_VERSION,
      activeProfileId: rec.id,
      profiles: { [rec.id]: rec }
    };
  }

  return defaultRootState();
}

function getActiveUser() {
  if (!rootState.activeProfileId || !rootState.profiles[rootState.activeProfileId]) {
    const ids = Object.keys(rootState.profiles || {});
    if (ids.length) {
      rootState.activeProfileId = ids[0];
    } else {
      const guest = createUserRecord({}, false);
      rootState.profiles = { [guest.id]: guest };
      rootState.activeProfileId = guest.id;
    }
  }
  const active = rootState.profiles[rootState.activeProfileId];
  if (!Array.isArray(active.customExercises)) active.customExercises = [];
  return active;
}

function syncActiveCustomExercises() {
  const u = getActiveUser();
  setCustomExercises(u?.customExercises || []);
}

function displayProfileName(u) {
  if (!u || !u.isCustomProfile) return 'Standard (ohne Profil)';
  return u.profile?.name || 'Mein Profil';
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(rootState));
  } catch (e) {
    showToast('Speicher voll – bitte Backup exportieren!');
  }
}

/* ============================================================================
   PWA SERVICE WORKER, INSTALL & THEME
   ============================================================================ */
function applyTheme() {
  const u = getActiveUser();
  const t = u?.settings?.theme || 'auto';
  if (t === 'auto') document.documentElement.removeAttribute('data-theme');
  else document.documentElement.setAttribute('data-theme', t);
}

function updateOnlineBadge() {
  const el = document.getElementById('onlineBadge');
  if (!el) return;
  if (navigator.onLine) {
    el.textContent = 'Offline bereit';
    el.classList.remove('offline');
  } else {
    el.textContent = 'Offline-Modus';
    el.classList.add('offline');
  }
}

window.addEventListener('online', updateOnlineBadge);
window.addEventListener('offline', updateOnlineBadge);

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  document.getElementById('installAppBtn')?.classList.remove('hidden');
});

async function triggerInstall() {
  if (!deferredInstallPrompt) {
    showToast('Im Browser-Menü „Zum Home-Bildschirm“ wählen.');
    return;
  }
  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
  document.getElementById('installAppBtn')?.classList.add('hidden');
}

function registerServiceWorker() {
  if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
  navigator.serviceWorker.register('./sw.js', { scope: './' }).then((reg) => {
    swRegistration = reg;
    if (reg.waiting) {
      waitingSw = reg.waiting;
      document.getElementById('updateBanner')?.classList.add('visible');
    }
    reg.addEventListener('updatefound', () => {
      const nw = reg.installing;
      if (!nw) return;
      nw.addEventListener('statechange', () => {
        if (nw.state === 'installed' && navigator.serviceWorker.controller) {
          waitingSw = nw;
          document.getElementById('updateBanner')?.classList.add('visible');
        }
      });
    });
  }).catch(() => {});

  let refreshing = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!manualReloadRequested || refreshing) return;
    refreshing = true;
    window.location.reload();
  });
}

function applySwUpdate() {
  manualReloadRequested = true;
  if (waitingSw) waitingSw.postMessage({ type: 'SKIP_WAITING' });
  else window.location.reload();
}

async function checkForAppUpdate() {
  if (!navigator.onLine) {
    showToast('Offline – für Updates kurz online gehen.');
    return;
  }
  if (!('serviceWorker' in navigator) || location.protocol === 'file:') {
    window.location.reload();
    return;
  }
  showToast('Suche nach Updates …');
  try {
    const reg = swRegistration || await navigator.serviceWorker.getRegistration();
    if (!reg) {
      window.location.reload();
      return;
    }
    await reg.update();
    if (reg.waiting) {
      manualReloadRequested = true;
      waitingSw = reg.waiting;
      document.getElementById('updateBanner')?.classList.add('visible');
      waitingSw.postMessage({ type: 'SKIP_WAITING' });
      return;
    }
    if (reg.installing) {
      manualReloadRequested = true;
      showToast('Update wird geladen – App startet gleich neu …');
      reg.installing.addEventListener('statechange', () => {
        if (reg.waiting) {
          waitingSw = reg.waiting;
          waitingSw.postMessage({ type: 'SKIP_WAITING' });
        }
      });
      return;
    }
    showToast('Du bist bereits auf der neuesten Version (v3.8).');
  } catch (e) {
    showToast('Update-Prüfung fehlgeschlagen – kurz später erneut versuchen.');
  }
}

/* ============================================================================
   UI HELPERS
   ============================================================================ */
let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2900);
}

function openModal(html) {
  document.getElementById('modalContent').innerHTML = html;
  document.getElementById('modalBackdrop').classList.add('open');
}

function closeModal() {
  document.getElementById('modalBackdrop').classList.remove('open');
  activeDialog = null;
  guideBackAction = null;
}

function openInputDialog({ title, label = '', value = '', placeholder = '', confirmText = 'Speichern', onConfirm }) {
  activeDialog = { type: 'input', onConfirm };
  openModal(`
    <h3 style="margin:0 0 10px;">${esc(title)}</h3>
    ${label ? `<label class="field-label">${esc(label)}</label>` : ''}
    <input id="dialogTextInput" value="${esc(value)}" placeholder="${esc(placeholder)}" onkeydown="if(event.key==='Enter'){event.preventDefault();submitActiveDialog();}" style="margin-bottom:14px;" />
    <div class="row" style="justify-content:flex-end;">
      <button class="btn" onclick="closeModal()">Abbrechen</button>
      <button class="btn btn-primary" onclick="submitActiveDialog()">${esc(confirmText)}</button>
    </div>
  `);
  setTimeout(() => {
    const inp = document.getElementById('dialogTextInput');
    if (inp) { inp.focus(); inp.select(); }
  }, 30);
}

function openConfirmDialog({ title, message, confirmText = 'Bestätigen', danger = false, onConfirm }) {
  activeDialog = { type: 'confirm', onConfirm };
  openModal(`
    <h3 style="margin:0 0 6px;">${esc(title)}</h3>
    <p class="small muted" style="margin:0 0 14px;">${esc(message)}</p>
    <div class="row" style="justify-content:flex-end;">
      <button class="btn" onclick="closeModal()">Abbrechen</button>
      <button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" onclick="submitActiveDialog()">${esc(confirmText)}</button>
    </div>
  `);
}

function submitActiveDialog() {
  if (!activeDialog) return;
  const dlg = activeDialog;
  if (dlg.type === 'input') {
    const val = (document.getElementById('dialogTextInput')?.value || '').trim();
    if (!val) { showToast('Bitte einen Namen eingeben.'); return; }
    activeDialog = null;
    closeModal();
    dlg.onConfirm?.(val);
  } else {
    activeDialog = null;
    closeModal();
    dlg.onConfirm?.();
  }
}

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function fmtNum(n) {
  if (n === null || n === undefined || n === '' || Number.isNaN(Number(n))) return '?';
  const v = Number(n);
  return Number.isInteger(v) ? String(v) : v.toFixed(1).replace('.', ',');
}

function weightUnitShort(type) {
  if (type === 'per_side') return 'kg/S.';
  if (type === 'bodyweight_plus') return 'BW+kg';
  if (type === 'time') return 'Sek.';
  return 'kg';
}

function formatDuration(sec) {
  const s = Math.max(0, Math.floor(sec || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
}

function evidenceLabel(level) {
  if (level === 'meta-analysis') return 'Meta-Analyse';
  if (level === 'systematic-review' || level === 'rct-and-review') return 'Review / Studien';
  if (level === 'expert-consensus') return 'Delphi-Konsens';
  return 'Praxis-Regel';
}

function guessMuscleFallback(name) {
  const m = matchExerciseByName(name);
  if (m?.exercise?.uiGroup) return m.exercise.uiGroup;
  const n = (name || '').toLowerCase();
  if (/bank|brust|butterfly(?!.*rev)|pec|dip|liegestütz|fly(?!.*rev)/.test(n)) return 'Brust';
  if (/reverse|hintere schulter|face\s?pull/.test(n)) return 'Hintere Schulter';
  if (/ruder|lat|pull(?!.*face)|klimmzug|klimmz|überzug|overhead pull|row/.test(n)) return 'Rücken / Lat';
  if (/schulter|seitheben|frontheben|military|overhead press/.test(n)) return 'Vordere / Seitl. Schulter';
  if (/bizeps|curl(?!.*bein|.*leg)|hammer/.test(n)) return 'Bizeps';
  if (/trizeps|pushdown|french|skull|kickback/.test(n)) return 'Trizeps';
  if (/beinbeuger|leg\s?curl|hamstring|rdl|rumänisch/.test(n)) return 'Beinbeuger';
  if (/wade|calf/.test(n)) return 'Waden';
  if (/rückenstrecker|hyperext|kreuzheben|deadlift|unterer rücken/.test(n)) return 'Unterer Rücken';
  if (/bauch|crunch|plank|ab\s|core|sit.?up|beinheben/.test(n)) return 'Bauch';
  if (/squat|kniebeug|beinpresse|beinstreck|stepp|ausfall|lunge|glute|hip\s?thrust|leg\s?press|quad/.test(n)) return 'Oberschenkel / Glutes';
  return 'Ganzkörper / Sonstiges';
}

/* ============================================================================
   REST TIMER & STOPWATCH & WEB AUDIO
   ============================================================================ */
function playBeep() {
  const u = getActiveUser();
  if (u && !u.settings.soundEnabled) return;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [0, 0.18].forEach((delay) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 880;
      gain.gain.value = 0.12;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + delay);
      osc.stop(ctx.currentTime + delay + 0.12);
    });
  } catch (e) {}
  if (navigator.vibrate) navigator.vibrate([120, 80, 120]);
}

function startRestTimer(seconds) {
  const u = getActiveUser();
  restRemaining = seconds || u?.settings?.restSec || 90;
  document.getElementById('restBar').classList.add('visible');
  document.getElementById('restDisplay').textContent = formatDuration(restRemaining);
  clearInterval(restInterval);
  restInterval = setInterval(() => {
    restRemaining--;
    if (restRemaining <= 0) {
      stopRestTimer();
      playBeep();
      showToast('Pause vorbei – nächster Satz!');
    } else {
      document.getElementById('restDisplay').textContent = formatDuration(restRemaining);
    }
  }, 1000);
}

function adjustRest(delta) {
  restRemaining = Math.max(5, restRemaining + delta);
  document.getElementById('restDisplay').textContent = formatDuration(restRemaining);
}

function stopRestTimer() {
  clearInterval(restInterval);
  restInterval = null;
  document.getElementById('restBar').classList.remove('visible');
}

function ensureStopwatchLoop() {
  clearInterval(stopwatchInterval);
  stopwatchInterval = setInterval(() => {
    const u = getActiveUser();
    const el = document.getElementById('liveStopwatch');
    if (el && u?.activeSession) {
      el.textContent = formatDuration(getSessionElapsedSec());
    }
  }, 1000);
}

function getSessionElapsedSec() {
  const s = getActiveUser()?.activeSession;
  if (!s) return 0;
  let total = s.accumulatedSec || 0;
  if (s.running && s.startedAt) total += Math.floor((Date.now() - s.startedAt) / 1000);
  return total;
}

function toggleStopwatch() {
  const s = getActiveUser()?.activeSession;
  if (!s) return;
  if (s.running) {
    s.accumulatedSec = getSessionElapsedSec();
    s.running = false;
    s.startedAt = null;
  } else {
    s.running = true;
    s.startedAt = Date.now();
  }
  saveState();
  render();
}

/* ============================================================================
   OPTIONAL USER PROFILE FORMS & MANAGEMENT (100 % LOCAL)
   ============================================================================ */
function renderProfileFormFields(p, prefix = 'ep') {
  const joints = Array.isArray(p.avoidJoints) ? p.avoidJoints : [];
  const sDays = Array.isArray(p.sportDays) ? p.sportDays : [];
  return `
    <label class="field-label">Name / Spitzname</label>
    <input id="${prefix}Name" value="${esc(p.name || '')}" placeholder="z. B. Alex" style="margin-bottom:10px;" />

    <div class="grid-3" style="margin-bottom:10px;">
      <div>
        <label class="field-label">Alter</label>
        <input id="${prefix}Age" type="number" min="12" max="100" placeholder="z. B. 28" value="${p.age ?? ''}" />
      </div>
      <div>
        <label class="field-label">Gewicht (kg)</label>
        <input id="${prefix}Weight" type="number" step="0.5" min="30" max="250" placeholder="z. B. 75" value="${p.weightKg ?? ''}" />
      </div>
      <div>
        <label class="field-label">Größe (cm)</label>
        <input id="${prefix}Height" type="number" min="120" max="230" placeholder="z. B. 178" value="${p.heightCm ?? ''}" />
      </div>
    </div>

    <div class="grid-2" style="margin-bottom:10px;">
      <div>
        <label class="field-label">Geschlecht / Profil</label>
        <select id="${prefix}Sex">
          <option value="neutral" ${p.sex === 'neutral' ? 'selected' : ''}>Neutral / Keine Angabe</option>
          <option value="female" ${p.sex === 'female' ? 'selected' : ''}>Weiblich</option>
          <option value="male" ${p.sex === 'male' ? 'selected' : ''}>Männlich</option>
        </select>
      </div>
      <div>
        <label class="field-label">Erfahrungslevel</label>
        <select id="${prefix}Level">
          <option value="einsteiger" ${p.level === 'einsteiger' ? 'selected' : ''}>Einsteiger (&lt;1 J.)</option>
          <option value="fortgeschritten" ${p.level === 'fortgeschritten' ? 'selected' : ''}>Fortgeschritten (1–3 J.)</option>
          <option value="erfahren" ${p.level === 'erfahren' ? 'selected' : ''}>Erfahren (3+ J.)</option>
        </select>
      </div>
    </div>

    <div class="grid-2" style="margin-bottom:10px;">
      <div>
        <label class="field-label">Hauptziel</label>
        <select id="${prefix}Goal">
          ${Object.entries(SCIENCE_RULES.goals).map(([k, g]) => `<option value="${k}" ${p.goal === k ? 'selected' : ''}>${esc(g.label)}</option>`).join('')}
        </select>
      </div>
      <div>
        <label class="field-label">Schwerpunkt (Fokus)</label>
        <select id="${prefix}Focus">
          ${Object.entries(SCIENCE_RULES.userPersonalization.focusPresets).map(([k, f]) => `<option value="${k}" ${(p.focus || 'balanced') === k ? 'selected' : ''}>${esc(f.label)}</option>`).join('')}
        </select>
      </div>
    </div>

    <label class="field-label">Schlaf & Alltagsstress</label>
    <select id="${prefix}Recovery" style="margin-bottom:10px;">
      ${Object.entries(SCIENCE_RULES.userPersonalization.recoveryProfiles).map(([k, r]) => `<option value="${k}" ${(p.recovery || 'normal') === k ? 'selected' : ''}>${esc(r.label)}</option>`).join('')}
    </select>

    <label class="field-label">Gelenk-Schonung</label>
    <div class="row" style="gap:6px;margin-bottom:10px;">
      <label class="chip-check"><input type="checkbox" class="${prefix}-joint-cb" value="shoulder" ${joints.includes('shoulder') ? 'checked' : ''} /> Schulter schonen</label>
      <label class="chip-check"><input type="checkbox" class="${prefix}-joint-cb" value="knee" ${joints.includes('knee') ? 'checked' : ''} /> Knie schonen</label>
      <label class="chip-check"><input type="checkbox" class="${prefix}-joint-cb" value="lowerBack" ${joints.includes('lowerBack') ? 'checked' : ''} /> Unteren Rücken schonen</label>
    </div>

    <label class="field-label">Zusatzsport</label>
    <select id="${prefix}SportType" style="margin-bottom:8px;">
      <option value="" ${!p.sportType ? 'selected' : ''}>Kein regelmäßiger Zusatzsport</option>
      ${Object.entries(SCIENCE_RULES.sportIntegration).map(([k, s]) => `<option value="${k}" ${p.sportType === k ? 'selected' : ''}>${esc(s.label)}</option>`).join('')}
    </select>

    <label class="field-label">Sporttage</label>
    <div class="row" style="gap:6px;margin-bottom:8px;">
      ${WEEKDAYS.map((w) => `
        <label class="chip-check">
          <input type="checkbox" class="${prefix}-sport-cb" value="${w.idx}" ${sDays.includes(w.idx) ? 'checked' : ''} /> ${w.short}
        </label>
      `).join('')}
    </div>
  `;
}

function readProfileFormValues(prefix = 'ep') {
  const name = (document.getElementById(`${prefix}Name`)?.value || '').trim();
  const ageRaw = (document.getElementById(`${prefix}Age`)?.value || '').trim();
  const wRaw = (document.getElementById(`${prefix}Weight`)?.value || '').trim();
  const hRaw = (document.getElementById(`${prefix}Height`)?.value || '').trim();
  return {
    name,
    age: ageRaw === '' ? null : Math.max(12, Math.min(100, Math.round(Number(ageRaw)))),
    weightKg: wRaw === '' ? null : Math.max(30, Math.min(250, Number(wRaw))),
    heightCm: hRaw === '' ? null : Math.max(120, Math.min(230, Math.round(Number(hRaw)))),
    sex: document.getElementById(`${prefix}Sex`)?.value || 'neutral',
    level: document.getElementById(`${prefix}Level`)?.value || 'fortgeschritten',
    goal: document.getElementById(`${prefix}Goal`)?.value || 'hypertrophie',
    focus: document.getElementById(`${prefix}Focus`)?.value || 'balanced',
    recovery: document.getElementById(`${prefix}Recovery`)?.value || 'normal',
    avoidJoints: Array.from(document.querySelectorAll(`.${prefix}-joint-cb:checked`)).map((c) => c.value),
    sportType: document.getElementById(`${prefix}SportType`)?.value || '',
    sportDays: Array.from(document.querySelectorAll(`.${prefix}-sport-cb:checked`)).map((c) => Number(c.value))
  };
}

function openProfileEntry() {
  const u = getActiveUser();
  const allUsers = Object.values(rootState.profiles);
  // Wenn nur der anonyme Standard-Bereich existiert -> direkt ins optionale Profil-Formular springen
  if (allUsers.length === 1 && !u.isCustomProfile) {
    openEditProfileModal(u.id);
  } else {
    openProfileManagerModal();
  }
}

function openProfileManagerModal() {
  const u = getActiveUser();
  const allUsers = Object.values(rootState.profiles);
  const mods = computePersonalProfileModifiers(u.profile);

  openModal(`
    <h3 style="margin:0 0 10px;">👤 Nutzer-Profile</h3>

    <div style="display:flex;flex-direction:column;gap:7px;margin-bottom:12px;">
      ${allUsers.map((usr) => {
        const isAct = usr.id === rootState.activeProfileId;
        const metaParts = usr.isCustomProfile ? [
          usr.profile.age ? `${usr.profile.age} J.` : null,
          usr.profile.weightKg ? `${fmtNum(usr.profile.weightKg)} kg` : null,
          usr.profile.heightCm ? `${usr.profile.heightCm} cm` : null,
          usr.profile.level
        ].filter(Boolean) : ['Neutrale Standardwerte'];
        return `
          <div class="row-between" style="padding:9px 11px;border:1px solid ${isAct ? 'var(--accent)' : 'var(--border-soft)'};border-radius:11px;background:${isAct ? 'var(--accent-soft)' : 'var(--surface-2)'};">
            <div>
              <div style="font-weight:750;font-size:0.92rem;">${esc(displayProfileName(usr))} ${isAct ? '<span class="badge badge-accent">Aktiv</span>' : ''}</div>
              <div class="small muted">${esc(metaParts.join(' · '))} • ${usr.logs.length} Logs</div>
            </div>
            <div class="row" style="gap:5px;">
              ${!isAct ? `<button class="btn btn-xs btn-primary" onclick="switchUserProfile('${usr.id}')">Wechseln</button>` : ''}
              <button class="btn btn-xs" onclick="openEditProfileModal('${usr.id}')">${usr.isCustomProfile ? 'Bearbeiten' : 'Einrichten'}</button>
            </div>
          </div>
        `;
      }).join('')}
    </div>

    ${u.isCustomProfile ? `
      <div class="alert alert-info" style="margin-bottom:12px;">
        <strong>Aktive Anpassungen für ${esc(displayProfileName(u))}:</strong><br/>
        Volumen-Faktor: <strong>×${mods.volumeFactor.toFixed(2).replace('.', ',')}</strong> · Pausen-Faktor: <strong>×${mods.restFactor.toFixed(2).replace('.', ',')}</strong> · Mind.-RIR: <strong>${mods.minRirFloor}</strong>
        ${mods.activeAdjustments.length ? `<ul style="margin:6px 0 0;padding-left:18px;">${mods.activeAdjustments.map((a) => `<li><strong>${esc(a.tag)}:</strong> ${esc(a.detail)}</li>`).join('')}</ul>` : '<div class="small" style="margin-top:4px;">Standard-Referenzwerte aktiv.</div>'}
      </div>
    ` : `
      <div class="alert alert-info" style="margin-bottom:12px;">
        Aktuell sind <strong>neutrale Standardwerte</strong> aktiv (Volumen ×1,00 · Pause ×1,00).
      </div>
    `}

    <div class="row-between">
      <button class="btn btn-sm btn-primary" onclick="openEditProfileModal(null)">+ Weiteres Profil anlegen</button>
      <button class="btn btn-sm" onclick="closeModal()">Schließen</button>
    </div>
  `);
}

function openEditProfileModal(profileId) {
  const existing = profileId ? rootState.profiles[profileId] : null;
  const p = existing ? existing.profile : defaultUserProfile();
  const isNewSeparate = !existing;
  const isUpgradingGuest = Boolean(existing && !existing.isCustomProfile);
  const canDeleteSeparate = Boolean(existing && Object.keys(rootState.profiles).length > 1);

  openModal(`
    <h3 style="margin:0 0 4px;">${isNewSeparate ? 'Neues Profil' : (isUpgradingGuest ? 'Persönliches Profil' : `Profil: ${esc(displayProfileName(existing))}`)}</h3>
    <p class="small muted" style="margin:0 0 10px;">Alle Angaben sind freiwillig und bleiben lokal.</p>
    ${renderProfileFormFields(p, 'ep')}
    <div class="row-between" style="margin-top:12px;">
      <div class="row" style="gap:6px;">
        ${existing && existing.isCustomProfile ? `<button class="btn btn-sm" onclick="clearProfileToNeutral('${existing.id}')">Ohne Profil nutzen</button>` : ''}
        ${canDeleteSeparate ? `<button class="btn btn-danger btn-sm" onclick="deleteUserProfile('${profileId}')">Löschen</button>` : ''}
      </div>
      <div class="row" style="gap:6px;">
        <button class="btn" onclick="closeModal()">Abbrechen</button>
        <button class="btn btn-primary" onclick="saveProfileModal('${profileId || ''}')">Speichern</button>
      </div>
    </div>
  `);
}

function saveProfileModal(profileId) {
  const vals = readProfileFormValues('ep');
  const existingCount = Object.values(rootState.profiles).filter((x) => x.isCustomProfile).length;
  if (!vals.name) {
    vals.name = existingCount === 0 ? 'Mein Profil' : `Profil ${existingCount + 1}`;
  }

  if (profileId && rootState.profiles[profileId]) {
    rootState.profiles[profileId].profile = {
      ...rootState.profiles[profileId].profile,
      ...vals
    };
    rootState.profiles[profileId].isCustomProfile = true;
    saveState();
    closeModal();
    render();
    showToast(`Profil „${vals.name}“ aktiv – Empfehlungen aktualisiert!`);
  } else {
    const rec = createUserRecord(vals, true);
    rootState.profiles[rec.id] = rec;
    rootState.activeProfileId = rec.id;
    syncActiveCustomExercises();
    stopRestTimer();
    saveState();
    closeModal();
    switchTab('workout');
    showToast(`Neues Profil „${vals.name}“ angelegt!`);
  }
}

function clearProfileToNeutral(profileId) {
  const rec = rootState.profiles[profileId];
  if (!rec) return;
  rec.profile = defaultUserProfile({
    level: rec.profile.level || 'fortgeschritten',
    goal: rec.profile.goal || 'hypertrophie',
    sportType: rec.profile.sportType || '',
    sportDays: rec.profile.sportDays || []
  });
  rec.isCustomProfile = false;
  saveState();
  closeModal();
  render();
  showToast('Profil entfernt – neutrale Standardwerte aktiv (Plan & Logs behalten).');
}

function switchUserProfile(profileId) {
  if (!rootState.profiles[profileId]) return;
  rootState.activeProfileId = profileId;
  syncActiveCustomExercises();
  selectedStatsEx = '';
  stopRestTimer();
  saveState();
  closeModal();
  render();
  showToast(`Gewechselt zu: ${displayProfileName(rootState.profiles[profileId])}`);
}

function deleteUserProfile(profileId) {
  if (Object.keys(rootState.profiles).length <= 1) {
    clearProfileToNeutral(profileId);
    return;
  }
  const name = displayProfileName(rootState.profiles[profileId]);
  openConfirmDialog({
    title: 'Profil löschen?',
    message: `Profil „${name}“ inklusive eigenem Plan, eigenen Übungen und Logs wirklich löschen?`,
    confirmText: 'Endgültig löschen',
    danger: true,
    onConfirm: () => {
      delete rootState.profiles[profileId];
      if (rootState.activeProfileId === profileId) {
        rootState.activeProfileId = Object.keys(rootState.profiles)[0] || null;
      }
      syncActiveCustomExercises();
      saveState();
      render();
      showToast(`Profil „${name}“ gelöscht.`);
    }
  });
}

/* ============================================================================
   OFFLINE XLSX & CSV PARSER + SCIENCE DB MATCHING & PLAUSIBILITY CHECK
   ============================================================================ */
async function readZipEntries(arrayBuffer) {
  const bytes = new Uint8Array(arrayBuffer);
  const view = new DataView(arrayBuffer);

  let eocdOffset = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65557); i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset < 0) throw new Error('Keine gültige .xlsx-Datei (ZIP-Struktur nicht gefunden).');

  const cdEntries = view.getUint16(eocdOffset + 10, true);
  let offset = view.getUint32(eocdOffset + 16, true);
  const files = {};

  for (let i = 0; i < cdEntries; i++) {
    if (view.getUint32(offset, true) !== 0x02014b50) break;
    const method = view.getUint16(offset + 10, true);
    const compSize = view.getUint32(offset + 20, true);
    const nameLen = view.getUint16(offset + 28, true);
    const extraLen = view.getUint16(offset + 30, true);
    const commentLen = view.getUint16(offset + 32, true);
    const localHeaderOffset = view.getUint32(offset + 42, true);
    const name = new TextDecoder('utf-8').decode(bytes.slice(offset + 46, offset + 46 + nameLen));
    offset += 46 + nameLen + extraLen + commentLen;

    if (!name.endsWith('.xml') && !name.endsWith('.rels')) continue;
    const lhNameLen = view.getUint16(localHeaderOffset + 26, true);
    const lhExtraLen = view.getUint16(localHeaderOffset + 28, true);
    const dataStart = localHeaderOffset + 30 + lhNameLen + lhExtraLen;
    const compData = bytes.slice(dataStart, dataStart + compSize);

    let text = '';
    if (method === 0) {
      text = new TextDecoder('utf-8').decode(compData);
    } else if (method === 8) {
      if (typeof DecompressionStream === 'undefined') {
        throw new Error('Dieser Browser unterstützt kein DecompressionStream – bitte CSV nutzen.');
      }
      const ds = new DecompressionStream('deflate-raw');
      const writer = ds.writable.getWriter();
      writer.write(compData);
      writer.close();
      const buf = await new Response(ds.readable).arrayBuffer();
      text = new TextDecoder('utf-8').decode(buf);
    }
    files[name.replace(/^\/+/, '')] = text;
  }
  return files;
}

function colRefToIndex(ref) {
  const m = /^([A-Z]+)/i.exec(ref || '');
  if (!m) return 0;
  let idx = 0;
  for (const ch of m[1].toUpperCase()) idx = idx * 26 + (ch.charCodeAt(0) - 64);
  return idx - 1;
}

async function parseXlsxFile(file) {
  const buf = await file.arrayBuffer();
  const files = await readZipEntries(buf);
  const parser = new DOMParser();

  const sharedStrings = [];
  if (files['xl/sharedStrings.xml']) {
    const ssDoc = parser.parseFromString(files['xl/sharedStrings.xml'], 'application/xml');
    ssDoc.querySelectorAll('si').forEach((si) => {
      sharedStrings.push(Array.from(si.querySelectorAll('t')).map((t) => t.textContent || '').join(''));
    });
  }

  const relMap = {};
  if (files['xl/_rels/workbook.xml.rels']) {
    const relDoc = parser.parseFromString(files['xl/_rels/workbook.xml.rels'], 'application/xml');
    relDoc.querySelectorAll('Relationship').forEach((r) => {
      const id = r.getAttribute('Id');
      let target = (r.getAttribute('Target') || '').replace(/^\/+/, '');
      if (!target.startsWith('xl/')) target = 'xl/' + target;
      relMap[id] = target;
    });
  }

  const wbXml = files['xl/workbook.xml'];
  if (!wbXml) throw new Error('workbook.xml fehlt in der Excel-Datei.');
  const wbDoc = parser.parseFromString(wbXml, 'application/xml');
  const rawSheets = [];

  for (const sn of Array.from(wbDoc.querySelectorAll('sheet'))) {
    const name = sn.getAttribute('name') || 'Blatt';
    const rid = sn.getAttribute('r:id') || sn.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id');
    const target = relMap[rid];
    if (!target || !files[target]) continue;

    const sDoc = parser.parseFromString(files[target], 'application/xml');
    const rows = [];
    sDoc.querySelectorAll('sheetData > row').forEach((rNode) => {
      const rowArr = [];
      rNode.querySelectorAll('c').forEach((cNode) => {
        const colIdx = colRefToIndex(cNode.getAttribute('r'));
        const type = cNode.getAttribute('t');
        let val = '';
        if (type === 's') {
          const idx = parseInt(cNode.querySelector('v')?.textContent || '-1', 10);
          val = sharedStrings[idx] ?? '';
        } else if (type === 'inlineStr') {
          val = Array.from(cNode.querySelectorAll('is t')).map((t) => t.textContent || '').join('');
        } else {
          val = cNode.querySelector('v')?.textContent ?? '';
        }
        rowArr[colIdx] = String(val).trim();
      });
      if (rowArr.some((x) => x !== undefined && x !== '')) rows.push(rowArr);
    });
    rawSheets.push({ name, rows });
  }
  return buildImportPreview(rawSheets, file.name.replace(/\.(xlsx|csv)$/i, ''));
}

async function parseCsvFile(file) {
  const text = await file.text();
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/).filter((l) => l.trim() !== '');
  const sep = (lines[0] || '').includes(';') ? ';' : ',';
  const rows = lines.map((line) => {
    const out = [];
    let cur = '', inQ = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQ && line[i + 1] === '"') { cur += '"'; i++; }
        else inQ = !inQ;
      } else if (ch === sep && !inQ) {
        out.push(cur.trim()); cur = '';
      } else cur += ch;
    }
    out.push(cur.trim());
    return out;
  });

  const header = (rows[0] || []).map((h) => h.toLowerCase());
  const dayCol = header.findIndex((h) => /^(tag|trainingstag|day|split)$/.test(h));
  if (dayCol >= 0 && rows.length > 1) {
    const groups = {};
    for (let r = 1; r < rows.length; r++) {
      const dName = rows[r][dayCol] || 'Tag 1';
      if (!groups[dName]) groups[dName] = [rows[0]];
      groups[dName].push(rows[r]);
    }
    return buildImportPreview(Object.entries(groups).map(([name, rws]) => ({ name, rows: rws })), file.name.replace(/\.csv$/i, ''));
  }
  return buildImportPreview([{ name: file.name.replace(/\.csv$/i, '') || 'Trainingstag 1', rows }], file.name.replace(/\.csv$/i, ''));
}

function parseCellNumberWithBrackets(raw) {
  const s = String(raw ?? '').trim();
  if (!s || s === '?' || s === '-' || s === '–') return { value: null, bracket: '', raw: s, missing: true };
  let weightType = '';
  if (/pro\s*seite|je\s*seite|\/\s*seite|pro\s*hantel|\/\s*hantel/i.test(s)) weightType = 'per_side';
  else if (/sek|sec/i.test(s)) weightType = 'time';
  else if (/bw|körper/i.test(s)) weightType = 'bodyweight_plus';

  const bMatch = s.match(/\(([^)]+)\)/);
  const bracket = bMatch ? bMatch[1].trim() : '';
  const mainPart = s.replace(/\([^)]*\)/g, '').replace(',', '.');
  const numMatch = mainPart.match(/-?\d+(\.\d+)?/);
  const val = numMatch ? parseFloat(numMatch[0]) : null;
  return { value: val, bracket, raw: s, weightType, missing: val === null };
}

function buildImportPreview(rawSheets, planName) {
  const sheets = [];
  for (const sh of rawSheets) {
    const issues = [];
    const lowerName = sh.name.toLowerCase();
    const isMetaSheet = /(übersicht|uebersicht|wochenplan|dashboard|analyse|zusammenfassung|summary)/.test(lowerName);

    let headerIdx = -1;
    const cols = { name: -1, muscle: -1, weight: -1, unit: -1, sets: -1, reps: -1, top: -1, note: -1, equip: -1 };

    for (let r = 0; r < Math.min(8, sh.rows.length); r++) {
      const row = sh.rows[r].map((c) => String(c || '').toLowerCase().replace(/\s+/g, ' ').trim());
      const nameCol = row.findIndex((c) => /übung|uebung|exercise|name/.test(c));
      const setsCol = row.findIndex((c) => /^sätz|^satz|^sets/.test(c));
      const repsCol = row.findIndex((c) => /wiederhol|wdh|reps/.test(c));
      const weightCol = row.findIndex((c) => /gewicht|weight|last/.test(c));
      if (nameCol >= 0 && (setsCol >= 0 || repsCol >= 0 || weightCol >= 0)) {
        headerIdx = r;
        cols.name = nameCol;
        cols.weight = weightCol;
        cols.sets = setsCol;
        cols.reps = repsCol;
        cols.muscle = row.findIndex((c) => /muskel|gruppe|muscle/.test(c));
        cols.unit = row.findIndex((c) => /einheit|art|unit|modus/.test(c));
        cols.top = row.findIndex((c) => /top|max|klammer|alt/.test(c));
        cols.note = row.findIndex((c) => /notiz|hinweis|kommentar|note|optim/.test(c));
        cols.equip = row.findIndex((c) => /gerät|geraet|equip/.test(c));
        break;
      }
    }

    const exercises = [];
    let dbMatchedCount = 0;

    if (headerIdx < 0) {
      if (!isMetaSheet) {
        issues.push({ level: 'err', msg: 'Keine eindeutige Kopfzeile (Übung / Gewicht / Sätze / Wdh.) erkannt.' });
      }
    } else {
      const seenNames = new Set();
      for (let r = headerIdx + 1; r < sh.rows.length; r++) {
        const row = sh.rows[r];
        const exName = String(row[cols.name] || '').trim();
        if (!exName) continue;
        if (/^(gesamt|summe|total|hinweis|progressionsplan|baustein)/i.test(exName)) break;

        const wParsed = cols.weight >= 0 ? parseCellNumberWithBrackets(row[cols.weight]) : { value: null, bracket: '', raw: '', missing: true };
        const sParsed = cols.sets >= 0 ? parseCellNumberWithBrackets(row[cols.sets]) : { value: 3, bracket: '', raw: '' };
        const rParsed = cols.reps >= 0 ? parseCellNumberWithBrackets(row[cols.reps]) : { value: 10, bracket: '', raw: '' };

        let weight = wParsed.value;
        let sets = sParsed.value;
        let reps = rParsed.value;
        let weightType = wParsed.weightType || '';
        const unitRaw = cols.unit >= 0 ? String(row[cols.unit] || '').trim() : '';
        if (!weightType && unitRaw) {
          if (/seite|hantel/i.test(unitRaw)) weightType = 'per_side';
          else if (/bw|körper/i.test(unitRaw)) weightType = 'bodyweight_plus';
          else if (/sek|sec/i.test(unitRaw)) weightType = 'time';
          else if (/^kg$/i.test(unitRaw)) weightType = 'total';
        }

        const topParts = [];
        if (cols.top >= 0 && row[cols.top]) topParts.push(String(row[cols.top]).trim());
        if (wParsed.bracket) topParts.push('Klammer Gewicht: ' + wParsed.bracket);
        if (sParsed.bracket) topParts.push('Klammer Sätze: ' + sParsed.bracket);
        if (rParsed.bracket) topParts.push('Klammer Wdh.: ' + rParsed.bracket);
        const topSetNote = topParts.join(' · ');

        let swappedHint = false;
        if (sets !== null && reps !== null && sets >= 10 && reps >= 35 && weight !== null && weight <= 8) {
          issues.push({
            level: 'err',
            msg: `„${exName}“: Vermutlich Spaltendreher (${weight} kg | ${sets} Sätze | ${reps} Wdh.) – z. B. ${reps} kg | ${weight} Sätze | ${sets} Wdh.?`
          });
          swappedHint = true;
        } else {
          if (weight === null) {
            issues.push({ level: 'warn', msg: `„${exName}“: Gewicht fehlt oder ist unklar („${wParsed.raw || 'leer'}“).` });
          } else if (weight < 0 || weight > 600) {
            issues.push({ level: 'warn', msg: `„${exName}“: Ungewöhnliches Gewicht (${weight}).` });
          }
          if (sets === null || sets < 1 || sets > 10) {
            issues.push({ level: 'err', msg: `„${exName}“: Ungewöhnliche Satzanzahl (${sets ?? 'fehlt'}).` });
          }
          if (reps === null || reps < 1 || reps > 40) {
            issues.push({ level: 'warn', msg: `„${exName}“: Ungewöhnliche Wdh.-Zahl (${reps ?? 'fehlt'}).` });
          }
        }
        if (wParsed.bracket || sParsed.bracket || rParsed.bracket) {
          issues.push({ level: 'info', msg: `„${exName}“: Klammerwert automatisch ins Top-Satz-/Notizfeld übernommen (${topSetNote}).` });
        }
        const keyLower = exName.toLowerCase();
        if (seenNames.has(keyLower)) {
          issues.push({ level: 'warn', msg: `„${exName}“ kommt in „${sh.name}“ doppelt vor.` });
        }
        seenNames.add(keyLower);

        const dbMatch = matchExerciseByName(exName);
        const dbEx = dbMatch ? dbMatch.exercise : null;
        if (dbEx) dbMatchedCount++;

        const rawMuscle = cols.muscle >= 0 ? String(row[cols.muscle] || '').trim() : '';
        const muscle = MUSCLE_GROUPS.includes(rawMuscle) ? rawMuscle : (dbEx?.uiGroup || guessMuscleFallback(exName));
        const equip = (cols.equip >= 0 && row[cols.equip]) ? String(row[cols.equip]).trim() : (dbEx?.equipment || '');
        if (!weightType && dbEx?.defaultWeightType) weightType = dbEx.defaultWeightType;
        const note = cols.note >= 0 ? String(row[cols.note] || '').trim() : '';
        const maxedOut = /ausgemaxt|max-gewicht/i.test(note + ' ' + topSetNote);

        exercises.push({
          id: uid('ex'),
          dbId: dbEx ? dbEx.id : null,
          name: exName,
          muscle,
          weight,
          weightType,
          equipment: equip,
          sets: sets && sets >= 1 && sets <= 12 ? Math.round(sets) : 3,
          reps: reps && reps >= 1 && reps <= 60 ? Math.round(reps) : 10,
          topSetNote,
          note,
          cue: dbEx?.cue || '',
          maxedOut,
          swappedHint,
          rawTriple: swappedHint ? { weight, sets, reps } : null
        });
      }
    }

    if (!isMetaSheet && exercises.length === 0) {
      issues.push({ level: 'err', msg: `Blatt „${sh.name}“ enthält keine erkannten Übungen.` });
    }

    sheets.push({
      id: uid('day'),
      name: sh.name,
      selected: !isMetaSheet && exercises.length > 0,
      isMetaSheet,
      dbMatchedCount,
      exercises,
      issues
    });
  }
  return { planName: planName || 'Importierter Plan', sheets };
}

/* ============================================================================
   PRIVACY-STRICT SHARE LINK (#plan=...) & EXPORT / IMPORT
   ============================================================================ */
function sanitizePlanForSharing(planObj) {
  if (!planObj) return null;
  return {
    id: planObj.id,
    name: planObj.name,
    days: (planObj.days || []).map((d) => ({
      id: d.id,
      name: d.name,
      exercises: (d.exercises || []).map((ex) => ({
        id: ex.id, dbId: ex.dbId || null, name: ex.name, muscle: ex.muscle,
        weight: ex.weight, weightType: ex.weightType || '', equipment: ex.equipment || '',
        sets: ex.sets, reps: ex.reps, topSetNote: ex.topSetNote || '',
        note: ex.note || '', cue: ex.cue || '', maxedOut: Boolean(ex.maxedOut)
      }))
    })),
    schedule: planObj.schedule || {}
  };
}

async function encodePlanShareString(planObj) {
  const payload = { schemaVersion: SCHEMA_VERSION, kind: 'plan-template', plan: sanitizePlanForSharing(planObj) };
  const raw = new TextEncoder().encode(JSON.stringify(payload));
  if (typeof CompressionStream !== 'undefined') {
    const cs = new CompressionStream('deflate-raw');
    const w = cs.writable.getWriter();
    w.write(raw);
    w.close();
    const comp = new Uint8Array(await new Response(cs.readable).arrayBuffer());
    return 'z1.' + bytesToB64Url(comp);
  }
  return 'r1.' + bytesToB64Url(raw);
}

async function decodePlanShareString(str) {
  if (str.startsWith('z1.') && typeof DecompressionStream !== 'undefined') {
    const bytes = b64UrlToBytes(str.slice(3));
    const ds = new DecompressionStream('deflate-raw');
    const w = ds.writable.getWriter();
    w.write(bytes);
    w.close();
    const out = await new Response(ds.readable).arrayBuffer();
    return JSON.parse(new TextDecoder().decode(out));
  }
  if (str.startsWith('r1.')) {
    return JSON.parse(new TextDecoder().decode(b64UrlToBytes(str.slice(3))));
  }
  throw new Error('Unbekanntes Share-Format');
}

function bytesToB64Url(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64UrlToBytes(str) {
  const pad = '='.repeat((4 - (str.length % 4)) % 4);
  const bin = atob(str.replace(/-/g, '+').replace(/_/g, '/') + pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function downloadFile(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(url); }, 250);
}

function exportFullBackup(isAuto = false) {
  const u = getActiveUser();
  const today = new Date().toISOString().slice(0, 10);
  const slug = u.isCustomProfile && u.profile.name
    ? '_' + u.profile.name.toLowerCase().replace(/[^a-z0-9]+/g, '_')
    : '';
  const payload = {
    schemaVersion: SCHEMA_VERSION,
    kind: 'full-backup',
    exportedAt: new Date().toISOString(),
    data: {
      isCustomProfile: u.isCustomProfile,
      profile: u.profile,
      plan: u.plan,
      logs: u.logs,
      customExercises: u.customExercises || [],
      settings: u.settings
    }
  };
  u.settings.lastBackupAt = new Date().toISOString();
  saveState();
  downloadFile(`trainflow${slug}_backup_${today}.json`, JSON.stringify(payload, null, 2), 'application/json');
  showToast(isAuto ? 'Auto-Backup gespeichert (.json)' : 'Voll-Backup exportiert (.json)');
}

function exportPlanTemplateJson() {
  const u = getActiveUser();
  if (!u?.plan) return;
  const payload = { schemaVersion: SCHEMA_VERSION, kind: 'plan-template', plan: sanitizePlanForSharing(u.plan) };
  const slug = (u.plan.name || 'plan').toLowerCase().replace(/[^a-z0-9]+/g, '_');
  downloadFile(`trainflow_plan_${slug}.json`, JSON.stringify(payload, null, 2), 'application/json');
  showToast('Plan-Vorlage exportiert (ohne Profil & Logs)');
}

async function copyShareLink() {
  const u = getActiveUser();
  if (!u?.plan) return;
  try {
    const encoded = await encodePlanShareString(u.plan);
    const link = `${location.href.split('#')[0]}#plan=${encoded}`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(link);
      showToast('Plan-Link kopiert! (ohne Profildaten & Logs)');
    } else {
      openModal(`
        <h3 style="margin-top:0;">Plan teilen</h3>
        <p class="small muted">Kopiere diesen Link (enthält nur den Plan – keine Profildaten oder Logs):</p>
        <textarea rows="4" readonly onclick="this.select()">${esc(link)}</textarea>
        <div class="row" style="justify-content:flex-end;margin-top:10px;">
          <button class="btn btn-primary" onclick="closeModal()">Fertig</button>
        </div>
      `);
    }
  } catch (e) {
    showToast('Link konnte nicht erstellt werden – bitte JSON nutzen.');
  }
}

function downloadCsvTemplate() {
  const csv = [
    'Tag;Übung;Muskelgruppe;Gewicht;Einheit;Sätze;Wdh.;Gerät;Notiz',
    'Push;Brustpresse-Maschine;Brust;50;kg;4;10;Maschine;Top-Satz 60 kg',
    'Push;Schulterdrücken Kurzhantel;Vordere / Seitl. Schulter;14;kg/Seite;3;8;Freihantel;',
    'Pull;Rudermaschine (schulterbreit);Rücken / Lat;60;kg;4;8;Maschine;',
    'Beine;Hack Squat;Oberschenkel / Glutes;75;kg;4;10;Maschine;'
  ].join('\r\n');
  downloadFile('TrainFlow_Vorlage.csv', '\uFEFF' + csv, 'text/csv;charset=utf-8');
  showToast('CSV-Vorlage heruntergeladen (für Excel)');
}

function exportLogsCsv() {
  const u = getActiveUser();
  if (!u?.logs?.length) { showToast('Noch keine Trainings-Logs vorhanden.'); return; }
  const rows = ['Datum;Trainingstag;Dauer_Min;Übung;Muskelgruppe;Satz;Gewicht;Gewichtsart;Effektiv_kg;Wdh;Erledigt'];
  u.logs.forEach((l) => {
    const mins = Math.round((l.durationSec || 0) / 60);
    (l.exercises || []).forEach((ex) => {
      (ex.sets || []).forEach((s, i) => {
        const eff = computeEffectiveSetLoad(ex, s.weight, u.profile);
        rows.push([
          l.date.slice(0, 10), l.dayName, mins, ex.name, ex.muscle || '',
          i + 1, s.weight ?? '', weightUnitShort(ex.weightType), eff, s.reps ?? '', s.done ? 'Ja' : 'Nein'
        ].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(';'));
      });
    });
  });
  downloadFile(`trainflow_logs_${new Date().toISOString().slice(0, 10)}.csv`, '\uFEFF' + rows.join('\r\n'), 'text/csv;charset=utf-8');
  showToast('Trainingsverlauf als CSV exportiert');
}

async function checkUrlHashImport() {
  const hash = location.hash || '';
  if (!hash.startsWith('#plan=')) return;
  try {
    const decoded = await decodePlanShareString(hash.slice(6));
    if (decoded?.plan && Array.isArray(decoded.plan.days)) {
      history.replaceState(null, '', location.pathname + location.search);
      sharedPlanCandidate = enrichPlanExercises(decoded.plan);
      openModal(`
        <h3 style="margin-top:0;">Geteilten Plan importieren?</h3>
        <p class="small">Plan: <strong>${esc(decoded.plan.name)}</strong> (${decoded.plan.days.length} Trainingstage)</p>
        <p class="small muted">Deine bisherigen Trainingslogs bleiben erhalten. Der aktuelle aktive Plan wird ersetzt.</p>
        <div class="row" style="justify-content:flex-end;margin-top:14px;">
          <button class="btn" onclick="closeModal()">Abbrechen</button>
          <button class="btn btn-primary" onclick="confirmSharedPlanImport()">Plan übernehmen</button>
        </div>
      `);
    }
  } catch (e) {
    showToast('Geteilter Plan-Link war ungültig.');
  }
}

function confirmSharedPlanImport() {
  if (!sharedPlanCandidate) return;
  const u = getActiveUser();
  u.plan = sharedPlanCandidate;
  u.activeSession = null;
  sharedPlanCandidate = null;
  saveState();
  closeModal();
  switchTab('workout');
  showToast('Geteilter Plan übernommen!');
}

/* ============================================================================
   WORKOUT SESSION LOGIC
   ============================================================================ */
function getTodayScheduleInfo() {
  const u = getActiveUser();
  if (!u?.plan) return null;
  const todayIdx = new Date().getDay();
  const entry = (u.plan.schedule && u.plan.schedule[todayIdx]) || { type: 'rest' };
  const wd = WEEKDAYS.find((w) => w.idx === todayIdx) || { name: 'Heute' };
  return { weekdayName: wd.name, weekdayIdx: todayIdx, entry };
}

function getLastPerformance(exId, exName) {
  const u = getActiveUser();
  for (let i = u.logs.length - 1; i >= 0; i--) {
    const log = u.logs[i];
    const match = (log.exercises || []).find((e) => e.exId === exId || e.name.toLowerCase() === exName.toLowerCase());
    if (match?.sets?.some((s) => s.done)) {
      const doneSets = match.sets.filter((s) => s.done);
      return {
        date: log.date.slice(0, 10),
        summary: doneSets.map((s) => `${fmtNum(s.weight)}×${s.reps}`).join(', ')
      };
    }
  }
  return null;
}

function startSessionForDay(dayId) {
  const u = getActiveUser();
  if (!u?.plan) return;
  const day = u.plan.days.find((d) => d.id === dayId);
  if (!day) return;

  u.activeSession = {
    dayId: day.id,
    dayName: day.name,
    startedAt: Date.now(),
    accumulatedSec: 0,
    running: true,
    structureChanged: false,
    exercises: day.exercises.map((ex) => {
      const dbEx = resolveDbExercise(ex);
      const numSets = Math.max(1, Number(ex.sets) || 3);
      return {
        exId: ex.id,
        dbId: ex.dbId || dbEx?.id || null,
        name: ex.name,
        muscle: ex.muscle,
        weightType: ex.weightType || '',
        equipment: ex.equipment || '',
        origWeight: ex.weight,
        origSets: numSets,
        origReps: ex.reps || 10,
        topSetNote: ex.topSetNote || '',
        note: ex.note || '',
        cue: ex.cue || dbEx?.cue || '',
        maxedOut: Boolean(ex.maxedOut),
        showCue: false,
        sets: Array.from({ length: numSets }, (_, i) => ({
          weight: ex.weight === null || ex.weight === undefined ? '' : ex.weight,
          reps: ex.reps || 10,
          done: false,
          isTopSet: i === 0 && Boolean(ex.topSetNote && /top|max/i.test(ex.topSetNote))
        }))
      };
    })
  };
  saveState();
  ensureStopwatchLoop();
  render();
}

function adjustSetVal(exIdx, setIdx, field, delta) {
  const s = getActiveUser()?.activeSession?.exercises?.[exIdx]?.sets?.[setIdx];
  if (!s) return;
  const cur = Number(s[field]) || 0;
  s[field] = Math.max(0, Math.round((cur + delta) * 10) / 10);
  saveState();
  render();
}

function setDirectVal(exIdx, setIdx, field, raw) {
  const s = getActiveUser()?.activeSession?.exercises?.[exIdx]?.sets?.[setIdx];
  if (!s) return;
  const cleaned = String(raw).replace(',', '.').trim();
  s[field] = cleaned === '' ? '' : Number(cleaned);
  saveState();
}

function toggleSetDone(exIdx, setIdx) {
  const u = getActiveUser();
  const ex = u?.activeSession?.exercises?.[exIdx];
  const s = ex?.sets?.[setIdx];
  if (!s) return;
  s.done = !s.done;
  saveState();
  if (s.done) {
    const rest = u.settings.smartRest
      ? getSmartRestSec(u.profile.goal || u.plan?.meta?.goal, ex, u.settings.restSec || 90, u.profile)
      : (u.settings.restSec || 90);
    startRestTimer(rest);
  }
  render();
}

function toggleSessionCue(exIdx) {
  const ex = getActiveUser()?.activeSession?.exercises?.[exIdx];
  if (!ex) return;
  ex.showCue = !ex.showCue;
  render();
}

function addSetToSessionEx(exIdx) {
  const sess = getActiveUser()?.activeSession;
  const ex = sess?.exercises?.[exIdx];
  if (!ex) return;
  const last = ex.sets[ex.sets.length - 1] || { weight: '', reps: 10 };
  ex.sets.push({ weight: last.weight, reps: last.reps, done: false, isTopSet: false });
  sess.structureChanged = true;
  saveState();
  render();
}

function removeSetFromSessionEx(exIdx) {
  const sess = getActiveUser()?.activeSession;
  const ex = sess?.exercises?.[exIdx];
  if (!ex || ex.sets.length <= 1) return;
  ex.sets.pop();
  sess.structureChanged = true;
  saveState();
  render();
}

function moveSessionEx(exIdx, dir) {
  const sess = getActiveUser()?.activeSession;
  const arr = sess?.exercises;
  if (!arr) return;
  const to = exIdx + dir;
  if (to < 0 || to >= arr.length) return;
  [arr[exIdx], arr[to]] = [arr[to], arr[exIdx]];
  sess.structureChanged = true;
  saveState();
  render();
}

function openSwapSessionExModal(exIdx) {
  const u = getActiveUser();
  const ex = u?.activeSession?.exercises?.[exIdx];
  if (!ex) return;
  const avoidJoints = u.profile.avoidJoints || [];
  const dbEx = resolveDbExercise(ex);
  const safeAlts = dbEx ? getAlternatives(dbEx.id, { avoidJoints }) : [];
  const otherAlts = dbEx ? getAlternatives(dbEx.id).filter((a) => !safeAlts.some((s) => s.id === a.id)) : [];
  const samePat = dbEx ? EXERCISES.filter((e) => e.pattern === dbEx.pattern && e.id !== dbEx.id && !safeAlts.some((a) => a.id === e.id) && !otherAlts.some((a) => a.id === e.id)) : [];
  const list = [...safeAlts, ...otherAlts, ...samePat].slice(0, 8);

  openModal(`
    <h3 style="margin:0 0 6px;">Alternative für „${esc(ex.name)}“</h3>
    <p class="small muted" style="margin-top:0;">Maschine besetzt oder Gelenk zwickt? ${avoidJoints.length ? 'Gelenkschonende Varianten für dein Profil stehen ganz oben.' : 'Wähle eine gleichwertige Alternative aus der Datenbank.'}</p>
    ${list.length ? `
      <div style="display:flex;flex-direction:column;gap:7px;">
        ${list.map((a) => {
          const isJointSafe = !avoidJoints.length || avoidJoints.every((j) => a.jointFriendly?.[j] !== false);
          return `
            <div class="row-between" style="padding:9px 11px;border:1px solid var(--border);border-radius:12px;background:var(--surface-2);gap:8px;flex-wrap:nowrap;">
              <div style="flex:1;min-width:0;cursor:pointer;" onclick="applySessionExSwap(${exIdx}, '${a.id}')">
                <div style="font-weight:750;font-size:0.9rem;">
                  ${esc(a.name)}
                  ${avoidJoints.length && isJointSafe ? '<span class="badge badge-ok" style="font-size:0.65rem;padding:1px 6px;">Gelenkschonend</span>' : ''}
                </div>
                <div class="small muted">${esc(a.equipment)} · ${weightUnitShort(a.defaultWeightType)} ${a.lengthenedBias ? '· Dehnungsreiz' : ''}</div>
              </div>
              <div class="row" style="gap:4px;flex-shrink:0;">
                <button class="btn btn-xs btn-guide" title="Anleitung ansehen" onclick="openExerciseGuideById('${a.id}')">ⓘ</button>
                <button class="btn btn-xs btn-primary" onclick="applySessionExSwap(${exIdx}, '${a.id}')">Tauschen</button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    ` : `<div class="alert alert-info">Für diese freie Übung sind noch keine direkten Alternativen verknüpft.</div>`}
    <div class="row" style="justify-content:flex-end;margin-top:12px;">
      <button class="btn" onclick="closeModal()">Abbrechen</button>
    </div>
  `);
}

function applySessionExSwap(exIdx, newDbId) {
  const sess = getActiveUser()?.activeSession;
  const ex = sess?.exercises?.[exIdx];
  const alt = findExerciseById(newDbId);
  if (!ex || !alt) return;
  ex.dbId = alt.id;
  ex.name = alt.name;
  ex.muscle = alt.uiGroup;
  ex.equipment = alt.equipment;
  ex.weightType = alt.defaultWeightType;
  ex.cue = alt.cue;
  ex.sets.forEach((s) => { if (!s.done) s.weight = ''; });
  sess.structureChanged = true;
  saveState();
  closeModal();
  render();
  showToast(`Getauscht auf: ${alt.name}`);
}

function openFinishWorkoutModal() {
  const u = getActiveUser();
  const sess = u?.activeSession;
  if (!sess) return;
  const planDay = u.plan?.days.find((d) => d.id === sess.dayId);

  const diffs = [];
  sess.exercises.forEach((ex, idx) => {
    const doneSets = ex.sets.filter((s) => s.done);
    const refSets = doneSets.length ? doneSets : ex.sets;
    const numericWeights = refSets.map((s) => Number(s.weight)).filter((n) => !Number.isNaN(n) && n > 0);
    const suggestedWeight = numericWeights.length ? numericWeights[numericWeights.length - 1] : null;
    const suggestedReps = Math.round(refSets.reduce((a, b) => a + (Number(b.reps) || 0), 0) / Math.max(1, refSets.length));
    const suggestedSets = ex.sets.length;

    const wChanged = suggestedWeight !== null && suggestedWeight !== Number(ex.origWeight);
    const srChanged = suggestedSets !== ex.origSets || suggestedReps !== ex.origReps;
    if (wChanged || srChanged) {
      diffs.push({
        idx, exId: ex.exId, name: ex.name, unit: weightUnitShort(ex.weightType),
        oldW: ex.origWeight, newW: suggestedWeight, wChanged,
        oldSR: `${ex.origSets}×${ex.origReps}`, newSR: `${suggestedSets}×${suggestedReps}`,
        newSets: suggestedSets, newReps: suggestedReps, srChanged
      });
    }
  });

  const orderChanged = Boolean(sess.structureChanged && planDay);
  const doneCount = sess.exercises.reduce((sum, e) => sum + e.sets.filter((s) => s.done).length, 0);
  const totalCount = sess.exercises.reduce((sum, e) => sum + e.sets.length, 0);
  pendingFinishDiffs = diffs;

  openModal(`
    <h3 style="margin:0 0 6px;">Training abschließen</h3>
    <div class="small muted">${esc(sess.dayName)} • ${doneCount}/${totalCount} Sätze abgehakt • Dauer ${formatDuration(getSessionElapsedSec())}</div>
    ${(diffs.length || orderChanged) ? `
      <div style="margin-top:12px;">
        <div style="font-weight:750;font-size:0.9rem;margin-bottom:6px;">Änderungen dauerhaft in den Plan übernehmen?</div>
        <div class="small muted" style="margin-bottom:8px;">Hake an, was künftig als Standard in „${esc(sess.dayName)}“ gespeichert werden soll.</div>
        ${diffs.map((d, i) => `
          <label class="checkbox-row">
            <input type="checkbox" class="persist-diff-cb" data-idx="${i}" checked />
            <div style="font-size:0.85rem;">
              <strong>${esc(d.name)}</strong><br/>
              ${d.wChanged ? `<span class="badge badge-accent">Gewicht: ${fmtNum(d.oldW)} → ${fmtNum(d.newW)} ${d.unit}</span> ` : ''}
              ${d.srChanged ? `<span class="badge badge-sky">Sätze×Wdh.: ${d.oldSR} → ${d.newSR}</span>` : ''}
            </div>
          </label>
        `).join('')}
        ${orderChanged ? `
          <label class="checkbox-row">
            <input type="checkbox" id="persistOrderCb" />
            <div style="font-size:0.85rem;"><strong>Geänderte Reihenfolge / getauschte Übungen</strong> dauerhaft im Plan speichern</div>
          </label>
        ` : ''}
      </div>
    ` : `<div class="alert alert-ok" style="margin-top:10px;">Alle Werte entsprechen deinem gespeicherten Plan.</div>`}
    <div class="alert alert-info" style="margin-top:12px;margin-bottom:0;">
      ${u.settings.autoBackup ? 'Auto-Sicherung ist aktiv: Nach dem Speichern wird automatisch dein aktuelles JSON-Backup heruntergeladen.' : 'Auto-Sicherung als Datei ist aus (lokal im Browser wird immer gespeichert).'}
    </div>
    <div class="row" style="justify-content:flex-end;margin-top:14px;">
      <button class="btn" onclick="closeModal()">Zurück</button>
      <button class="btn btn-ok" onclick="confirmFinishWorkout()">Speichern & abschließen</button>
    </div>
  `);
}

function confirmFinishWorkout() {
  const u = getActiveUser();
  const sess = u?.activeSession;
  if (!sess) return;
  const planDay = u.plan?.days.find((d) => d.id === sess.dayId);

  if (planDay) {
    document.querySelectorAll('.persist-diff-cb:checked').forEach((cb) => {
      const d = pendingFinishDiffs[Number(cb.dataset.idx)];
      if (!d) return;
      const targetEx = planDay.exercises.find((e) => e.id === d.exId);
      if (targetEx) {
        if (d.wChanged && d.newW !== null) targetEx.weight = d.newW;
        if (d.srChanged) { targetEx.sets = d.newSets; targetEx.reps = d.newReps; }
      }
    });

    const orderCb = document.getElementById('persistOrderCb');
    if (orderCb && orderCb.checked) {
      planDay.exercises = sess.exercises.map((sx) => {
        const existing = planDay.exercises.find((e) => e.id === sx.exId);
        if (existing) {
          existing.name = sx.name;
          existing.dbId = sx.dbId;
          existing.muscle = sx.muscle;
          existing.equipment = sx.equipment;
          existing.weightType = sx.weightType;
          existing.cue = sx.cue;
          return existing;
        }
        return {
          id: sx.exId, dbId: sx.dbId, name: sx.name, muscle: sx.muscle,
          weight: Number(sx.sets[0]?.weight) || null, weightType: sx.weightType,
          equipment: sx.equipment, sets: sx.sets.length, reps: Number(sx.sets[0]?.reps) || 10,
          topSetNote: sx.topSetNote, note: sx.note, cue: sx.cue, maxedOut: sx.maxedOut
        };
      });
    }
  }

  let totalVolume = 0;
  sess.exercises.forEach((ex) => {
    ex.sets.forEach((s) => {
      if (s.done && ex.weightType !== 'time') {
        const effLoad = computeEffectiveSetLoad(ex, s.weight, u.profile);
        totalVolume += effLoad * (Number(s.reps) || 0);
      }
    });
  });

  u.logs.push({
    id: uid('log'),
    date: new Date().toISOString(),
    dayId: sess.dayId,
    dayName: sess.dayName,
    durationSec: getSessionElapsedSec(),
    totalVolume: Math.round(totalVolume),
    bodyweightAtLog: u.profile.weightKg || null,
    exercises: sess.exercises.map((ex) => ({
      exId: ex.exId, dbId: ex.dbId, name: ex.name, muscle: ex.muscle, weightType: ex.weightType,
      sets: ex.sets.map((s) => ({ weight: s.weight === '' ? null : Number(s.weight), reps: Number(s.reps) || 0, done: Boolean(s.done) }))
    }))
  });

  const prevStreak = computeStreakStatus(u.plan, u.logs.slice(0, -1), u.settings);
  const newStreak = computeStreakStatus(u.plan, u.logs, u.settings);

  u.activeSession = null;
  stopRestTimer();
  saveState();
  closeModal();
  render();

  if (newStreak.currentTier.id !== prevStreak.currentTier.id && newStreak.currentStreak > 0) {
    showToast(`${newStreak.currentTier.icon} Neues Badge freigeschaltet: ${newStreak.currentTier.label} (${newStreak.currentStreak} Wo. Streak)!`);
  } else if (newStreak.thisWeekHit && !prevStreak.thisWeekHit) {
    showToast(`${newStreak.currentTier.icon} Wochenziel geschafft! Streak: ${newStreak.currentStreak} Wo. in Folge!`);
  } else {
    showToast(`Training gespeichert! (${newStreak.thisWeekCount}/${newStreak.weeklyTarget} diese Woche)`);
  }

  if (u.settings.autoBackup) {
    setTimeout(() => exportFullBackup(true), 350);
  }
}

/* ============================================================================
   RENDERING VIEWS
   ============================================================================ */
function switchTab(tab) {
  currentTab = tab;
  document.querySelectorAll('.nav-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.tab === tab);
  });
  render();
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function render() {
  applyTheme();
  updateOnlineBadge();

  const u = getActiveUser();
  const headerName = document.getElementById('headerPlanName');
  if (headerName) headerName.textContent = u.plan ? u.plan.name : 'Bereit zum Start';

  const userBtn = document.getElementById('userProfileBtn');
  if (userBtn) {
    userBtn.textContent = u.isCustomProfile ? `👤 ${u.profile.name || 'Profil'}` : '👤 Profil';
    userBtn.classList.remove('hidden');
  }

  const analysis = analyzePlanScience(u.plan, u.logs, u.settings, u.profile);
  const streak = analysis.streak || computeStreakStatus(u.plan, u.logs, u.settings);

  const streakBtn = document.getElementById('streakHeaderBtn');
  if (streakBtn) {
    const showStreak = Boolean(u.plan || u.logs.length > 0);
    streakBtn.classList.toggle('hidden', !showStreak);
    if (showStreak) {
      streakBtn.textContent = streak.currentStreak > 0
        ? `${streak.currentTier.icon} ${streak.currentStreak} Wo.`
        : `${streak.currentTier.icon} ${streak.thisWeekCount}/${streak.weeklyTarget}`;
      streakBtn.classList.toggle('done', streak.thisWeekHit);
      streakBtn.classList.toggle('active', !streak.thisWeekHit && streak.currentStreak > 0);
    }
  }
  const warnCount = analysis.tips.filter((t) => t.level === 'err' || t.level === 'warn' || t.level === 'ok').length;
  const badge = document.getElementById('tipsBadge');
  if (badge) {
    badge.textContent = warnCount;
    badge.classList.toggle('hidden', warnCount === 0);
  }

  const main = document.getElementById('appMain');
  if (!u.plan && currentTab !== 'settings') {
    main.innerHTML = renderStartScreen(u);
    return;
  }

  if (currentTab === 'workout') main.innerHTML = renderWorkoutTab(u, streak);
  else if (currentTab === 'plan') main.innerHTML = renderPlanTab(u);
  else if (currentTab === 'stats') main.innerHTML = renderStatsTab(u, analysis);
  else if (currentTab === 'tips') main.innerHTML = renderTipsTab(u, analysis);
  else if (currentTab === 'settings') main.innerHTML = renderSettingsTab(u);
}

function renderStartScreen(u) {
  return `
    <div class="card" style="text-align:center;padding:18px 16px;">
      <div style="width:54px;height:54px;margin:0 auto 10px;border-radius:15px;overflow:hidden;">
        <img src="./icon-192.png" alt="TrainFlow" style="width:100%;height:100%;display:block;" onerror="this.style.display='none'">
      </div>
      <h2 style="margin:0;font-size:1.28rem;">${u.isCustomProfile ? `Willkommen, ${esc(u.profile.name)}` : 'Willkommen bei TrainFlow'}</h2>
    </div>

    <div style="display:flex;flex-direction:column;gap:9px;">
      <button class="option-card" onclick="document.getElementById('hiddenExcelInput').click()">
        <div class="option-icon">📊</div>
        <div class="option-title">Excel- oder CSV-Tabelle importieren</div>
        <span class="option-chevron">›</span>
      </button>

      <button class="option-card" onclick="openAssistantModal()">
        <div class="option-icon">🧬</div>
        <div class="option-title">Plan-Assistent</div>
        <span class="option-chevron">›</span>
      </button>

      <button class="option-card" onclick="startBlankPlan()">
        <div class="option-icon">✏️</div>
        <div class="option-title">Eigenen Plan anlegen</div>
        <span class="option-chevron">›</span>
      </button>

      <button class="option-card" onclick="document.getElementById('hiddenJsonInput').click()">
        <div class="option-icon">📥</div>
        <div class="option-title">Backup oder Plan (.json) laden</div>
        <span class="option-chevron">›</span>
      </button>
    </div>

    <div class="card" style="margin-top:12px;">
      ${u.isCustomProfile ? `
        <div class="row-between">
          <div style="font-weight:750;font-size:0.92rem;">👤 ${esc(displayProfileName(u))}</div>
          <button class="btn btn-sm" onclick="openProfileManagerModal()">Verwalten</button>
        </div>
      ` : `
        <div class="row-between">
          <div style="font-weight:750;font-size:0.92rem;">👤 Persönliches Profil</div>
          <button class="btn btn-sm" onclick="openEditProfileModal('${u.id}')">Anlegen</button>
        </div>
      `}
    </div>

    <div class="card">
      <div class="row-between">
        <div style="font-weight:750;font-size:0.92rem;">📋 Excel-Vorlage (.csv)</div>
        <button class="btn btn-sm" onclick="downloadCsvTemplate()">Herunterladen</button>
      </div>
    </div>
  `;
}

function renderWorkoutTab(u, streak) {
  const info = getTodayScheduleInfo();
  const days = u.plan.days || [];
  const activeGoal = u.profile.goal || u.plan?.meta?.goal || 'hypertrophie';

  if (u.activeSession) {
    const sess = u.activeSession;
    const totalSets = sess.exercises.reduce((a, e) => a + e.sets.length, 0);
    const doneSets = sess.exercises.reduce((a, e) => a + e.sets.filter((s) => s.done).length, 0);
    const pct = totalSets ? Math.round((doneSets / totalSets) * 100) : 0;
    const step = u.settings.weightStep || 2.5;

    return `
      <div class="card">
        <div class="row-between">
          <div>
            <div class="row" style="gap:6px;">
              <span class="badge badge-accent">Aktiv</span>
              <h2 class="card-title">${esc(sess.dayName)}</h2>
            </div>
            <div class="card-sub">${doneSets} von ${totalSets} Sätzen erledigt (${pct} %)</div>
          </div>
          <div style="text-align:right;">
            <div id="liveStopwatch" style="font-size:1.2rem;font-weight:850;font-variant-numeric:tabular-nums;">${formatDuration(getSessionElapsedSec())}</div>
            <div class="row" style="gap:4px;justify-content:flex-end;margin-top:3px;">
              <button class="btn btn-xs" onclick="toggleStopwatch()">${sess.running ? 'Pause' : 'Weiter'}</button>
              <button class="btn btn-xs btn-ghost" onclick="openSwitchDayConfirm()">Wechseln</button>
            </div>
          </div>
        </div>
        <div class="progress-wrap"><div class="progress-bar" style="width:${pct}%"></div></div>
        <div class="row-between" style="margin-top:10px;">
          <div class="row" style="gap:4px;">
            <span class="small muted" style="font-weight:700;">Schritt:</span>
            ${[1, 1.25, 2.5, 5].map((st) => `<button class="step-chip ${step === st ? 'active' : ''}" onclick="setWeightStep(${st})">±${fmtNum(st)}</button>`).join('')}
          </div>
          <div class="row" style="gap:4px;">
            <span class="small muted" style="font-weight:700;">Pause:</span>
            <button class="step-chip ${u.settings.smartRest ? 'active' : ''}" onclick="toggleSmartRest()">Auto</button>
            ${[60, 90, 120, 180].map((sec) => `<button class="step-chip ${!u.settings.smartRest && (u.settings.restSec || 90) === sec ? 'active' : ''}" onclick="setRestPreset(${sec})">${sec}s</button>`).join('')}
          </div>
        </div>
      </div>

      ${sess.exercises.map((ex, exIdx) => {
        const allDone = ex.sets.length > 0 && ex.sets.every((s) => s.done);
        const missingW = ex.sets.every((s) => s.weight === '' || s.weight === null) && ex.weightType !== 'bodyweight_plus';
        const lastPerf = getLastPerformance(ex.exId, ex.name);
        const uLabel = weightUnitShort(ex.weightType);
        const smartRest = getSmartRestSec(activeGoal, ex, u.settings.restSec || 90, u.profile);
        const dbEx = resolveDbExercise(ex);
        const hasJointConflict = Boolean(dbEx && (u.profile.avoidJoints || []).some((j) => dbEx.jointFriendly?.[j] === false));
        const bwEffectiveHint = (ex.weightType === 'bodyweight_plus' && u.profile.weightKg)
          ? `Effektiv inkl. BW: ~${fmtNum(computeEffectiveSetLoad(ex, ex.sets[0]?.weight || 0, u.profile))} kg`
          : '';
        return `
          <div class="card ex-card ${allDone ? 'done' : (missingW ? 'missing-w' : '')}">
            <div class="row-between" style="align-items:flex-start;">
              <div>
                <div style="font-weight:750;font-size:0.98rem;">${exIdx + 1}. ${esc(ex.name)}</div>
                <div class="row" style="gap:5px;margin-top:4px;">
                  <span class="badge">${esc(ex.muscle || 'Allgemein')}</span>
                  ${ex.weightType ? `<span class="badge badge-sky">${esc(uLabel)}</span>` : ''}
                  ${ex.equipment ? `<span class="badge">${esc(ex.equipment)}</span>` : ''}
                  ${ex.maxedOut ? `<span class="badge badge-warn">Limit</span>` : ''}
                  ${hasJointConflict ? `<span class="badge badge-err">Gelenk-Hinweis</span>` : ''}
                </div>
              </div>
              <div class="row" style="gap:3px;">
                <button class="btn btn-xs btn-guide" title="Übung mit Bild erklären" onclick="openSessionExGuide(${exIdx})">ⓘ</button>
                ${dbEx ? `<button class="btn btn-xs btn-ghost" title="Alternative tauschen" onclick="openSwapSessionExModal(${exIdx})">⇄</button>` : ''}
                <button class="btn btn-xs btn-ghost" title="Nach oben" onclick="moveSessionEx(${exIdx}, -1)">↑</button>
                <button class="btn btn-xs btn-ghost" title="Nach unten" onclick="moveSessionEx(${exIdx}, 1)">↓</button>
              </div>
            </div>

            ${ex.topSetNote ? `<div class="small" style="margin-top:6px;color:var(--sky-text);font-weight:650;">Top-/Alt-Wert: ${esc(ex.topSetNote)}</div>` : ''}
            ${bwEffectiveHint ? `<div class="small" style="margin-top:3px;color:var(--accent-text);">${esc(bwEffectiveHint)}</div>` : ''}
            ${lastPerf ? `<div class="small muted" style="margin-top:3px;">Letztes Mal (${lastPerf.date}): ${esc(lastPerf.summary)} ${uLabel}</div>` : ''}
            ${ex.note ? `<div class="small muted" style="margin-top:3px;font-style:italic;">${esc(ex.note)}</div>` : ''}
            ${(ex.cue || (exIdx === 0 && Number(ex.sets[0]?.weight) >= 20 && ex.weightType !== 'time')) ? (() => {
              const ramp = (exIdx === 0 && ex.weightType !== 'time') ? buildWarmupRamp(ex.sets[0]?.weight, u.profile) : [];
              const rampStr = ramp.length ? ramp.map((r) => `${fmtNum(r.weight)}×${r.reps}`).join(' → ') : '';
              return `
                <div style="margin-top:5px;">
                  <button class="btn btn-xs btn-ghost" style="padding:2px 6px;min-height:24px;color:var(--accent-text);" onclick="toggleSessionCue(${exIdx})">
                    ${ex.showCue ? '▾ Technik & Aufwärmen ausblenden' : (rampStr ? '▸ Technik & Aufwärm-Rampe' : '▸ Technik-Hinweis')}
                  </button>
                  ${ex.showCue ? `
                    <div class="alert alert-info" style="margin:4px 0 0;padding:7px 10px;font-size:0.8rem;">
                      ${ex.cue ? `<div>${esc(ex.cue)}</div>` : ''}
                      ${rampStr ? `<div style="margin-top:${ex.cue ? '4px' : '0'};"><strong>Aufwärmen:</strong> ${esc(rampStr)} ${uLabel}</div>` : ''}
                    </div>
                  ` : ''}
                </div>
              `;
            })() : ''}

            <div style="display:grid;grid-template-columns:28px 1.35fr 0.95fr 44px;gap:6px;font-size:0.7rem;font-weight:700;color:var(--muted);margin-top:8px;padding-bottom:3px;">
              <div style="text-align:center;">Satz</div>
              <div style="text-align:center;">${ex.weightType === 'time' ? 'Dauer (Sek.)' : (ex.weightType === 'bodyweight_plus' ? 'Zusatz (kg)' : `Gewicht (${uLabel})`)}</div>
              <div style="text-align:center;">${ex.weightType === 'time' ? 'Runden' : 'Wdh.'}</div>
              <div style="text-align:center;">OK</div>
            </div>

            ${ex.sets.map((s, setIdx) => `
              <div class="set-row ${s.done ? 'set-done' : ''}">
                <div class="set-num ${s.isTopSet ? 'top-set' : ''}">${s.isTopSet ? 'T1' : (setIdx + 1)}</div>
                <div class="stepper">
                  <button onclick="adjustSetVal(${exIdx},${setIdx},'weight',${-step})">−</button>
                  <input type="number" step="0.5" inputmode="decimal" placeholder="${ex.weightType === 'bodyweight_plus' ? '0' : '?'}" value="${s.weight === '' || s.weight === null ? '' : s.weight}" onchange="setDirectVal(${exIdx},${setIdx},'weight',this.value)" />
                  <button onclick="adjustSetVal(${exIdx},${setIdx},'weight',${step})">+</button>
                </div>
                <div class="stepper">
                  <button onclick="adjustSetVal(${exIdx},${setIdx},'reps',-1)">−</button>
                  <input type="number" inputmode="numeric" value="${s.reps}" onchange="setDirectVal(${exIdx},${setIdx},'reps',this.value)" />
                  <button onclick="adjustSetVal(${exIdx},${setIdx},'reps',1)">+</button>
                </div>
                <button class="check-btn ${s.done ? 'checked' : ''}" onclick="toggleSetDone(${exIdx},${setIdx})">${s.done ? '✓' : ''}</button>
              </div>
            `).join('')}

            <div class="row-between" style="margin-top:8px;">
              <div class="row" style="gap:6px;">
                <button class="btn btn-xs" onclick="addSetToSessionEx(${exIdx})">+ Satz</button>
                ${ex.sets.length > 1 ? `<button class="btn btn-xs btn-ghost" onclick="removeSetFromSessionEx(${exIdx})">− Satz</button>` : ''}
              </div>
              <button class="btn btn-xs btn-ghost" onclick="startRestTimer(${smartRest})">⏱ Pause (${smartRest}s)</button>
            </div>
          </div>
        `;
      }).join('')}

      <div class="card">
        <div class="row" style="gap:8px;">
          <button class="btn" style="flex:1;" onclick="openAddSessionExModal()">+ Übung für heute</button>
          <button class="btn btn-ok" style="flex:1.4;" onclick="openFinishWorkoutModal()">✓ Training abschließen</button>
        </div>
        <button class="btn btn-danger btn-sm btn-block" style="margin-top:8px;" onclick="discardActiveSession()">Einheit verwerfen</button>
      </div>
    `;
  }

  const entry = info.entry;
  const suggestedDay = entry.type === 'day' ? days.find((d) => d.id === entry.dayId) : null;

  return `
    <div class="card">
      <div>
        <div class="row-between" style="gap:6px;">
          <span class="badge badge-accent">${esc(info.weekdayName)}${u.isCustomProfile && u.profile.name ? ` • ${esc(u.profile.name)}` : ''}</span>
          ${streak ? `
            <button class="streak-pill ${streak.thisWeekHit ? 'done' : (streak.currentStreak > 0 ? 'active' : '')}" onclick="openStreakModal()">
              ${streak.currentTier.icon} ${streak.currentStreak > 0 ? `${streak.currentStreak} Wo. · ` : ''}${streak.thisWeekCount}/${streak.weeklyTarget} Woche
            </button>
          ` : ''}
        </div>
        <h2 style="margin:6px 0 4px;font-size:1.22rem;">
          ${suggestedDay ? `Heute vorgeschlagen: ${esc(suggestedDay.name)}` : (entry.type === 'sport' ? `Heute: ${esc(entry.label || 'Zusatzsport')}` : 'Heute: Ruhetag')}
        </h2>
        <div class="small muted">
          ${suggestedDay
            ? `${suggestedDay.exercises.length} Übungen • ${suggestedDay.exercises.reduce((a, b) => a + (Number(b.sets) || 0), 0)} Sätze`
            : 'Du kannst unten jederzeit einen anderen Trainingstag direkt starten.'}
        </div>
      </div>

      ${suggestedDay ? `
        <button class="btn btn-primary btn-block" style="margin-top:12px;" onclick="startSessionForDay('${suggestedDay.id}')">
          ▶ ${esc(suggestedDay.name)} jetzt starten
        </button>
      ` : ''}
    </div>

    <div class="card">
      <div class="card-header">
        <h3 class="card-title">Anderen Tag wählen</h3>
      </div>
      ${days.length ? `
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${days.map((d) => {
            const dSets = d.exercises.reduce((a, b) => a + (Number(b.sets) || 0), 0);
            const isSug = suggestedDay && suggestedDay.id === d.id;
            return `
              <div class="row-between" style="padding:10px 12px;border:1px solid var(--border-soft);border-radius:11px;background:var(--surface-2);">
                <div>
                  <div style="font-weight:750;">${esc(d.name)} ${isSug ? '<span class="badge badge-accent">Heute</span>' : ''}</div>
                  <div class="small muted">${d.exercises.length} Übungen • ${dSets} Sätze (~${Math.round(dSets * 2.5)}–${Math.round(dSets * 3)} Min.)</div>
                </div>
                <button class="btn btn-sm ${isSug ? 'btn-primary' : ''}" onclick="startSessionForDay('${d.id}')">Starten</button>
              </div>
            `;
          }).join('')}
        </div>
      ` : `<div class="alert alert-warn">Dein Plan hat noch keine Trainingstage. Lege unter „Plan“ deinen ersten Tag an.</div>`}
    </div>
  `;
}

function renderPlanTab(u) {
  const days = u.plan.days || [];
  const sched = u.plan.schedule || {};

  return `
    <div class="card">
      <div class="row-between">
        <div>
          <h2 class="card-title">${esc(u.plan.name)}</h2>
          <p class="card-sub">${days.length} Trainingstage • ${days.reduce((a, d) => a + d.exercises.length, 0)} Übungen • ${days.reduce((a, d) => a + d.exercises.reduce((x, y) => x + (Number(y.sets) || 0), 0), 0)} Sätze/Woche</p>
        </div>
        <button class="btn btn-sm" onclick="renamePlanPrompt()">Umbenennen</button>
      </div>
      <div class="row" style="margin-top:10px;">
        <button class="btn btn-sm btn-primary" onclick="addNewDayPrompt()">+ Trainingstag</button>
        <button class="btn btn-sm" onclick="document.getElementById('hiddenExcelInput').click()">📊 Excel/CSV importieren</button>
        <button class="btn btn-sm" onclick="openAssistantModal()">🧬 Assistent</button>
        <button class="btn btn-sm" onclick="openExerciseCatalogModal()">📚 Übungen</button>
        ${days.some((d) => d.exercises.length) ? `<button class="btn btn-sm" onclick="openExistingPlanWalkthrough()">🧭 Plan durchgehen</button>` : ''}
      </div>
      ${u.plan.meta?.splitReason ? `
        <div class="alert alert-info" style="margin:10px 0 0;font-size:0.8rem;">
          <strong>Plan-Logik:</strong> ${esc(u.plan.meta.splitReason)}
          ${u.plan.meta.personalizationSummary?.length ? `<br/><strong>Profil-Anpassung:</strong> ${esc(u.plan.meta.personalizationSummary.join(' · '))}` : ''}
          ${u.plan.meta.sportRationale ? `<br/><strong>Sport-Puffer:</strong> ${esc(u.plan.meta.sportRationale)}` : ''}
        </div>
      ` : ''}
    </div>

    <div class="card">
      <div class="card-header">
        <h3 class="card-title">Wochenplan</h3>
      </div>
      ${WEEKDAYS.map((w) => {
        const cur = sched[w.idx] || { type: 'rest' };
        const selVal = cur.type === 'day' ? 'day:' + cur.dayId : (cur.type === 'sport' ? 'sport' : 'rest');
        return `
          <div class="weekday-row">
            <div style="font-weight:750;font-size:0.9rem;">${w.name}</div>
            <div class="row" style="gap:6px;flex-wrap:nowrap;">
              <select onchange="updateWeekdaySchedule(${w.idx}, this.value)">
                <option value="rest" ${selVal === 'rest' ? 'selected' : ''}>Ruhetag / Frei</option>
                ${days.map((d) => `<option value="day:${d.id}" ${selVal === 'day:' + d.id ? 'selected' : ''}>Kraft: ${esc(d.name)}</option>`).join('')}
                <option value="sport" ${selVal === 'sport' ? 'selected' : ''}>Zusatzsport (z. B. Volleyball)</option>
              </select>
              ${cur.type === 'sport' ? `<input style="max-width:130px;" value="${esc(cur.label || 'Sport')}" placeholder="Sportart" onchange="updateWeekdaySportLabel(${w.idx}, this.value)" />` : ''}
            </div>
          </div>
        `;
      }).join('')}
    </div>

    ${days.map((d) => `
      <div class="card">
        <div class="row-between" style="margin-bottom:8px;">
          <div>
            <h3 class="card-title">${esc(d.name)}</h3>
            <div class="small muted">${d.exercises.length} Übungen • ${d.exercises.reduce((a, b) => a + (Number(b.sets) || 0), 0)} Sätze</div>
          </div>
          <div class="row" style="gap:4px;">
            <button class="btn btn-xs btn-primary" onclick="openEditExerciseModal('${d.id}', null)">+ Übung</button>
            <button class="btn btn-xs" onclick="renameDayPrompt('${d.id}')">✎</button>
            <button class="btn btn-xs btn-danger" onclick="deleteDay('${d.id}')">✕</button>
          </div>
        </div>

        ${d.exercises.length ? d.exercises.map((ex, i) => `
          <div class="row-between" style="padding:8px 0;border-top:1px solid var(--border-soft);align-items:flex-start;">
            <div style="min-width:0;flex:1;">
              <div style="font-weight:700;font-size:0.92rem;">
                ${i + 1}. ${esc(ex.name)}
                ${ex.dbId ? '<span class="badge badge-ok" style="font-size:0.65rem;padding:1px 6px;">DB</span>' : ''}
              </div>
              <div class="small muted">
                ${fmtNum(ex.weight)} ${weightUnitShort(ex.weightType)} • ${ex.sets} × ${ex.reps}
                ${ex.muscle ? ` • ${esc(ex.muscle)}` : ''}
                ${ex.equipment ? ` • ${esc(ex.equipment)}` : ''}
              </div>
              ${ex.topSetNote ? `<div class="small" style="color:var(--sky-text);">${esc(ex.topSetNote)}</div>` : ''}
            </div>
            <div class="row" style="gap:3px;flex-shrink:0;">
              <button class="btn btn-xs btn-guide" title="Übung mit Bild erklären" onclick="openPlanExGuide('${d.id}', '${ex.id}')">ⓘ</button>
              <button class="btn btn-xs btn-ghost" onclick="movePlanEx('${d.id}', ${i}, -1)">↑</button>
              <button class="btn btn-xs btn-ghost" onclick="movePlanEx('${d.id}', ${i}, 1)">↓</button>
              <button class="btn btn-xs" onclick="openEditExerciseModal('${d.id}', '${ex.id}')">✎</button>
            </div>
          </div>
        `).join('') : `<div class="small muted" style="padding:8px 0;">Noch keine Übungen in diesem Tag.</div>`}
      </div>
    `).join('')}
  `;
}

function renderStatsTab(u, analysis) {
  const days = u.plan.days || [];
  const weeklySets = days.reduce((sum, d) => sum + d.exercises.reduce((a, e) => a + (Number(e.sets) || 0), 0), 0);
  const level = u.profile.level || 'fortgeschritten';
  const mods = analysis.modifiers || computePersonalProfileModifiers(u.profile);

  let volChartHtml = '';
  if (statsVolMode === 'fractional') {
    const entries = Object.entries(analysis.volume.fractional || {})
      .filter(([, val]) => val > 0)
      .sort((a, b) => b[1] - a[1]);
    const maxVal = Math.max(16, ...entries.map(([, v]) => v));
    const barH = 26, gap = 8, leftW = 152, chartW = 480;
    const svgH = Math.max(80, entries.length * (barH + gap) + 14);
    volChartHtml = entries.length ? `
      <div class="small muted" style="margin-bottom:8px;">
        ${u.isCustomProfile
          ? `Personalisierte Zonen für <strong>${esc(displayProfileName(u))}</strong> (${esc(level)}, Volumen ×${mods.volumeFactor.toFixed(2).replace('.', ',')})`
          : `Fraktionale Zonen (Standardwerte, Level <strong>${esc(level)}</strong>)`}
        • ${analysis.volume.matchedCount}/${analysis.volume.totalExercises} DB-Match.
      </div>
      <svg viewBox="0 0 ${chartW} ${svgH}" style="width:100%;height:auto;display:block;">
        ${entries.map(([mId, val], idx) => {
          const tax = SCIENCE_RULES.muscleTaxonomy[mId];
          const zone = analysis.volume.zones[mId];
          const y = idx * (barH + gap) + 6;
          const barMaxW = chartW - leftW - 96;
          const w = Math.max(8, (val / maxVal) * barMaxW);
          const color = zone?.severity === 'warn' ? 'var(--warn)' : (zone?.zone === 'mav' || zone?.zone === 'mev_to_mav' ? 'var(--ok)' : 'var(--accent)');
          const labelShort = (tax?.label || mId).replace(/\s*\([^)]*\)/, '');
          const zTag = zone?.zone === 'mav' ? 'MAV' : (zone?.zone === 'mev_to_mav' ? 'MEV+' : (zone?.zone === 'above_mrv' ? '>MRV' : (zone?.zone === 'mv_to_mev' || zone?.zone === 'below_mv' ? '<MEV' : 'Hoch')));
          return `
            <text x="${leftW - 8}" y="${y + 17}" text-anchor="end" fill="var(--text)" font-size="11" font-weight="600">${esc(labelShort.length > 20 ? labelShort.slice(0, 19) + '…' : labelShort)}${zone?.isFocus ? ' ★' : ''}</text>
            <rect x="${leftW}" y="${y + 2}" width="${w}" height="${barH - 4}" rx="6" fill="${color}"></rect>
            <text x="${leftW + w + 6}" y="${y + 17}" fill="var(--muted)" font-size="10.5" font-weight="700">${fmtNum(val)} (${zTag})</text>
          `;
        }).join('')}
      </svg>
    ` : `<div class="small muted">Keine erkannten Übungen für die fraktionale Analyse.</div>`;
  } else {
    const mgSets = {};
    days.forEach((d) => d.exercises.forEach((ex) => {
      mgSets[ex.muscle || 'Sonstiges'] = (mgSets[ex.muscle || 'Sonstiges'] || 0) + (Number(ex.sets) || 0);
    }));
    const sortedMg = Object.entries(mgSets).sort((a, b) => b[1] - a[1]);
    const maxMgVal = Math.max(10, ...sortedMg.map((x) => x[1]));
    const barH = 26, gap = 8, leftW = 148, chartW = 460;
    const svgH = Math.max(80, sortedMg.length * (barH + gap) + 14);
    volChartHtml = sortedMg.length ? `
      <svg viewBox="0 0 ${chartW} ${svgH}" style="width:100%;height:auto;display:block;">
        ${sortedMg.map(([name, val], idx) => {
          const y = idx * (barH + gap) + 6;
          const w = Math.max(8, (val / maxMgVal) * (chartW - leftW - 58));
          const pct = weeklySets ? Math.round((val / weeklySets) * 100) : 0;
          return `
            <text x="${leftW - 8}" y="${y + 17}" text-anchor="end" fill="var(--text)" font-size="11.5" font-weight="600">${esc(name.length > 20 ? name.slice(0, 19) + '…' : name)}</text>
            <rect x="${leftW}" y="${y + 2}" width="${w}" height="${barH - 4}" rx="6" fill="var(--accent)"></rect>
            <text x="${leftW + w + 6}" y="${y + 17}" fill="var(--muted)" font-size="11" font-weight="700">${val} (${pct}%)</text>
          `;
        }).join('')}
      </svg>
    ` : `<div class="small muted">Noch keine Übungen im Plan.</div>`;
  }

  const allExNames = [];
  days.forEach((d) => d.exercises.forEach((e) => { if (!allExNames.includes(e.name)) allExNames.push(e.name); }));
  u.logs.forEach((l) => (l.exercises || []).forEach((e) => { if (!allExNames.includes(e.name)) allExNames.push(e.name); }));
  if (!selectedStatsEx && allExNames.length) selectedStatsEx = allExNames[0];

  const points = [];
  u.logs.forEach((l) => {
    const ex = (l.exercises || []).find((e) => e.name === selectedStatsEx);
    if (!ex) return;
    const done = (ex.sets || []).filter((s) => s.done && ex.weightType !== 'time');
    if (!done.length) return;
    const effLoads = done.map((s) => computeEffectiveSetLoad(ex, s.weight, u.profile));
    const maxEff = Math.max(...effLoads);
    if (maxEff <= 0) return;
    const e1rm = Math.max(...done.map((s, i) => effLoads[i] * (1 + (Number(s.reps) || 0) / 30)));
    const vol = done.reduce((sum, s, i) => sum + effLoads[i] * (Number(s.reps) || 0), 0);
    points.push({ date: l.date.slice(5, 10), maxWeight: Math.round(maxEff * 10) / 10, e1rm: Math.round(e1rm * 10) / 10, volume: Math.round(vol) });
  });

  const latestE1rm = points.length ? points[points.length - 1].e1rm : null;
  const relStrength = latestE1rm ? computeRelativeStrength(latestE1rm, u.profile) : null;

  let progSvg = `<div class="small muted" style="padding:14px 0;">Schließe mindestens 1 Training mit dieser Übung ab, um den Fortschrittsverlauf zu sehen.</div>`;
  if (points.length >= 1) {
    const vals = points.map((p) => p[statsMetric]);
    const minV = Math.min(...vals) * 0.9;
    const maxV = Math.max(...vals) * 1.08 || 10;
    const W = 440, H = 175, padL = 44, padR = 18, padT = 18, padB = 28;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const coords = points.map((p, i) => {
      const x = points.length === 1 ? padL + plotW / 2 : padL + (i / (points.length - 1)) * plotW;
      const y = padT + plotH - ((p[statsMetric] - minV) / Math.max(1, maxV - minV)) * plotH;
      return { x, y, val: p[statsMetric], date: p.date };
    });
    const pathD = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ');
    progSvg = `
      <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block;">
        <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + plotH}" stroke="var(--border)" stroke-width="1"/>
        <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="var(--border)" stroke-width="1"/>
        <text x="${padL - 6}" y="${padT + 6}" text-anchor="end" font-size="10" fill="var(--muted)">${Math.round(maxV)}</text>
        <text x="${padL - 6}" y="${padT + plotH}" text-anchor="end" font-size="10" fill="var(--muted)">${Math.round(minV)}</text>
        ${coords.length > 1 ? `<path d="${pathD}" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
        ${coords.map((c) => `
          <circle cx="${c.x}" cy="${c.y}" r="4.5" fill="var(--accent)" stroke="var(--surface)" stroke-width="2"/>
          <text x="${c.x}" y="${c.y - 9}" text-anchor="middle" font-size="10" font-weight="700" fill="var(--text)">${fmtNum(c.val)}</text>
          <text x="${c.x}" y="${H - 8}" text-anchor="middle" font-size="9.5" fill="var(--muted)">${esc(c.date)}</text>
        `).join('')}
      </svg>
    `;
  }

  const totalLoggedVol = u.logs.reduce((a, l) => a + (Number(l.totalVolume) || 0), 0);
  const b = analysis.balance;
  const st = analysis.streak || computeStreakStatus(u.plan, u.logs, u.settings);
  const weekPct = Math.min(100, Math.round((st.thisWeekCount / Math.max(1, st.weeklyTarget)) * 100));

  return `
    <div class="card" style="cursor:pointer;" onclick="openStreakModal()">
      <div class="row-between">
        <div class="row" style="gap:10px;">
          <div style="font-size:1.8rem;line-height:1;">${st.currentTier.icon}</div>
          <div>
            <div style="font-weight:800;font-size:1rem;">${st.currentStreak} Wochen-Streak · ${esc(st.currentTier.label)}</div>
            <div class="small muted">Diese Woche: ${st.thisWeekCount}/${st.weeklyTarget} • Rekord: ${st.bestStreak} Wo.${st.jokerAvailable ? ' • 🛡️ Joker bereit' : ''}</div>
          </div>
        </div>
        <span class="badge badge-accent">Badges ›</span>
      </div>
      <div class="progress-wrap"><div class="progress-bar" style="width:${weekPct}%;background:${st.thisWeekHit ? 'var(--ok)' : 'var(--accent)'};"></div></div>
    </div>

    <div class="grid-4" style="margin-bottom:12px;">
      <div class="kpi-card"><div class="kpi-label">Einheiten</div><div class="kpi-val">${u.logs.length}</div></div>
      <div class="kpi-card"><div class="kpi-label">Sätze / Plan</div><div class="kpi-val">${weeklySets}</div></div>
      <div class="kpi-card"><div class="kpi-label">Gesamt-Tonnage</div><div class="kpi-val">${totalLoggedVol >= 1000 ? (totalLoggedVol / 1000).toFixed(1).replace('.', ',') + ' t' : totalLoggedVol + ' kg'}</div></div>
      <div class="kpi-card"><div class="kpi-label">${u.profile.weightKg ? 'Körpergewicht' : 'Letztes Training'}</div><div class="kpi-val" style="font-size:1.05rem;">${u.profile.weightKg ? `${fmtNum(u.profile.weightKg)} kg` : (u.logs.length ? u.logs[u.logs.length - 1].date.slice(0, 10) : '–')}</div></div>
    </div>

    <div class="card">
      <div class="card-header">
        <h3 class="card-title">Fortschritt pro Übung</h3>
        ${relStrength ? `<span class="badge badge-accent">Relativkraft: ${relStrength.toFixed(2).replace('.', ',')} × BW</span>` : ''}
      </div>
      <select onchange="setStatsEx(this.value)" style="margin-bottom:8px;">
        ${allExNames.map((n) => `<option value="${esc(n)}" ${n === selectedStatsEx ? 'selected' : ''}>${esc(n)}</option>`).join('')}
      </select>
      <div class="row" style="gap:6px;margin-bottom:10px;">
        <button class="btn btn-xs ${statsMetric === 'maxWeight' ? 'btn-primary' : ''}" onclick="setStatsMetric('maxWeight')">Max-Last (kg)</button>
        <button class="btn btn-xs ${statsMetric === 'e1rm' ? 'btn-primary' : ''}" onclick="setStatsMetric('e1rm')">e1RM (Epley)</button>
        <button class="btn btn-xs ${statsMetric === 'volume' ? 'btn-primary' : ''}" onclick="setStatsMetric('volume')">Volumen (kg)</button>
      </div>
      <div class="chart-box">${progSvg}</div>
    </div>

    <div class="card">
      <div class="row-between" style="margin-bottom:8px;">
        <h3 class="card-title">Wochenvolumen</h3>
        <div class="row" style="gap:4px;">
          <button class="step-chip ${statsVolMode === 'fractional' ? 'active' : ''}" onclick="setStatsVolMode('fractional')">Fraktional</button>
          <button class="step-chip ${statsVolMode === 'direct' ? 'active' : ''}" onclick="setStatsVolMode('direct')">Direkt</button>
        </div>
      </div>
      <div class="chart-box">${volChartHtml}</div>
    </div>

    ${b ? `
      <div class="card">
        <h3 class="card-title" style="margin-bottom:10px;">Fraktionaler Balance-Check</h3>
        <div class="grid-2">
          <div class="kpi-card">
            <div class="kpi-label">Pull : Push (OK)</div>
            <div class="kpi-val" style="font-size:1.05rem;">${fmtNum(b.pullToPushUpper.a)} : ${fmtNum(b.pullToPushUpper.b)} ${b.pullToPushUpper.ratio ? `(${fmtNum(b.pullToPushUpper.ratio)}:1)` : ''}</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Horiz. : Vert. Zug</div>
            <div class="kpi-val" style="font-size:1.05rem;">${fmtNum(b.horizontalToVerticalPull.a)} : ${fmtNum(b.horizontalToVerticalPull.b)} ${b.horizontalToVerticalPull.ratio ? `(${fmtNum(b.horizontalToVerticalPull.ratio)}:1)` : ''}</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Quads : Beinbeuger</div>
            <div class="kpi-val" style="font-size:1.05rem;">${fmtNum(b.quadsToHamstrings.a)} : ${fmtNum(b.quadsToHamstrings.b)} ${b.quadsToHamstrings.ratio ? `(${fmtNum(b.quadsToHamstrings.ratio)}:1)` : ''}</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Bizeps : Trizeps</div>
            <div class="kpi-val" style="font-size:1.05rem;">${fmtNum(b.bicepsToTriceps.a)} : ${fmtNum(b.bicepsToTriceps.b)} ${b.bicepsToTriceps.ratio ? `(${fmtNum(b.bicepsToTriceps.ratio)}:1)` : ''}</div>
          </div>
        </div>
      </div>
    ` : ''}

    <div class="card">
      <div class="row-between" style="margin-bottom:8px;">
        <h3 class="card-title">Trainingsverlauf (${u.logs.length})</h3>
        ${u.logs.length ? `<button class="btn btn-xs" onclick="exportLogsCsv()">CSV-Export</button>` : ''}
      </div>
      ${u.logs.length ? u.logs.slice().reverse().map((l) => `
        <div class="row-between" style="padding:9px 0;border-top:1px solid var(--border-soft);">
          <div>
            <div style="font-weight:700;font-size:0.9rem;">${esc(l.dayName)} • ${l.date.slice(0, 10)}</div>
            <div class="small muted">${Math.round((l.durationSec || 0) / 60)} Min. • ${l.totalVolume} kg Volumen</div>
          </div>
          <div class="row" style="gap:4px;">
            <button class="btn btn-xs" onclick="viewLogDetails('${l.id}')">Details</button>
            <button class="btn btn-xs btn-danger" onclick="deleteLog('${l.id}')">✕</button>
          </div>
        </div>
      `).join('') : `<div class="small muted">Noch keine abgeschlossenen Einheiten.</div>`}
    </div>
  `;
}

function renderTipsTab(u, analysis) {
  const tips = analysis.tips || [];
  const mods = analysis.modifiers || computePersonalProfileModifiers(u.profile);
  const g = analysis.guidance;
  const ergo = SCIENCE_RULES.ergogenicsAndRecovery || {};
  const refs = SCIENCE_RULES.evidenceReferences || [];
  const studyCats = [
    { id: 'all', label: `Alle (${refs.length})` },
    { id: 'volumen_kraft', label: 'Volumen & Kraft' },
    { id: 'biomechanik', label: 'Biomechanik' },
    { id: 'pausen_tempo', label: 'Pausen & Tempo' },
    { id: 'erholung_sport', label: 'Erholung & Sport' },
    { id: 'ernaehrung_supps', label: 'Ernährung & Supps' },
    { id: 'profil_demografie', label: 'Profil' },
    { id: 'gewohnheit_streak', label: 'Gewohnheit & Streak' }
  ];
  const q = studySearch.trim().toLowerCase();
  const filteredRefs = refs.filter((r) => {
    if (studyFilter !== 'all' && r.category !== studyFilter) return false;
    if (!q) return true;
    const hay = `${r.topic} ${r.authors} ${r.journal || ''} ${r.region || ''} ${r.takeaway}`.toLowerCase();
    return hay.includes(q);
  });

  return `
    <div class="card">
      <div class="row-between">
        <h2 class="card-title">${u.isCustomProfile ? `Vorschläge für ${esc(displayProfileName(u))}` : 'Verbesserungsvorschläge'}</h2>
        <button class="btn btn-xs" onclick="openEditProfileModal('${u.id}')">${u.isCustomProfile ? 'Profil anpassen' : 'Profil'}</button>
      </div>
      <div class="row" style="gap:6px;margin-top:8px;">
        <span class="badge badge-accent">Level: ${esc(u.profile.level)}</span>
        <span class="badge badge-sky">Volumen: ×${mods.volumeFactor.toFixed(2).replace('.', ',')}</span>
        <span class="badge">Pause: ×${mods.restFactor.toFixed(2).replace('.', ',')}</span>
        ${u.profile.age ? `<span class="badge">${u.profile.age} J.</span>` : ''}
        ${u.profile.weightKg ? `<span class="badge">${fmtNum(u.profile.weightKg)} kg</span>` : ''}
      </div>
    </div>

    ${tips.length ? tips.map((t) => `
      <div class="alert alert-${t.level}">
        <div class="row-between" style="margin-bottom:4px;">
          <strong>${esc(t.title)}</strong>
          <div class="row" style="gap:4px;">
            <span class="badge">${esc(t.category)}</span>
            ${t.evidence ? `<span class="badge badge-sky">${esc(evidenceLabel(t.evidence))}</span>` : ''}
          </div>
        </div>
        <div>${esc(t.text)}</div>
      </div>
    `).join('') : `
      <div class="alert alert-ok">
        <strong>Alles rund!</strong> Aktuell liegen Volumen, Balance, Gelenkschutz und Reihenfolge im grünen Bereich.
      </div>
    `}

    ${g ? `
      <div class="card">
        <details>
          <summary style="font-weight:750;cursor:pointer;font-size:0.94rem;">🍽️ Richtwerte: Ernährung, Supps, Schlaf & Tempo</summary>
          <div style="margin-top:10px;display:flex;flex-direction:column;gap:8px;font-size:0.83rem;">
            <div style="padding:8px 10px;border-radius:9px;background:var(--surface-2);border:1px solid var(--border-soft);">
              <strong>Protein (Morton et al. 2018):</strong>
              ${g.proteinGramsDay
                ? `<strong>${g.proteinGramsDay[0]}–${g.proteinGramsDay[1]} g/Tag</strong> (${fmtNum(g.proteinPerKg[0])}–${fmtNum(g.proteinPerKg[1])} g/kg bei ${fmtNum(u.profile.weightKg)} kg)`
                : `<strong>${fmtNum(g.proteinPerKg[0])}–${fmtNum(g.proteinPerKg[1])} g/kg/Tag</strong>`}
              · ~${g.proteinPerMealG[0]}–${g.proteinPerMealG[1]} g je Mahlzeit.
            </div>
            ${ergo.creatine ? `<div style="padding:8px 10px;border-radius:9px;background:var(--surface-2);border:1px solid var(--border-soft);">${esc(ergo.creatine.summary)}</div>` : ''}
            ${ergo.caffeine ? `<div style="padding:8px 10px;border-radius:9px;background:var(--surface-2);border:1px solid var(--border-soft);">${esc(ergo.caffeine.summary)}</div>` : ''}
            <div style="padding:8px 10px;border-radius:9px;background:var(--surface-2);border:1px solid var(--border-soft);">
              <strong>Bewegungstempo (Wilk et al. 2021):</strong> ${esc(g.tempo.summary)}.
            </div>
            <div style="padding:8px 10px;border-radius:9px;background:var(--surface-2);border:1px solid var(--border-soft);">
              <strong>Aufwärm-Rampe (Iversen et al. 2021):</strong> ${g.warmup.map((w) => `${Math.round(w.pct * 100)} % × ${w.reps}`).join(' → ')}.
            </div>
            <div style="padding:8px 10px;border-radius:9px;background:var(--surface-2);border:1px solid var(--border-soft);">
              <strong>Schlaf (Knowles et al. 2018):</strong> Ziel <strong>${g.sleepHours[0]}–${g.sleepHours[1]} h/Nacht</strong>.
            </div>
            ${ergo.stretchingNote ? `<div style="padding:8px 10px;border-radius:9px;background:var(--surface-2);border:1px solid var(--border-soft);">${esc(ergo.stretchingNote.summary)}</div>` : ''}
            ${ergo.coldWaterWarning ? `<div style="padding:8px 10px;border-radius:9px;background:var(--surface-2);border:1px solid var(--border-soft);">${esc(ergo.coldWaterWarning.summary)}</div>` : ''}
          </div>
        </details>
      </div>
    ` : ''}

    <div class="card">
      <details ${(studyFilter !== 'all' || studySearch) ? 'open' : ''}>
        <summary style="font-weight:750;cursor:pointer;font-size:0.94rem;">📚 Internationale Studien-Datenbank (${refs.length} Quellen)</summary>
        <input id="studySearchInput" value="${esc(studySearch)}" placeholder="Suche z. B. Kreatin, Knie, Schlaf, Wade, Japan …" onchange="setStudySearch(this.value)" style="margin-top:10px;margin-bottom:8px;" />
        <div class="row" style="gap:5px;margin-bottom:10px;">
          ${studyCats.map((c) => `<button class="step-chip ${studyFilter === c.id ? 'active' : ''}" onclick="setStudyFilter('${c.id}')">${esc(c.label)}</button>`).join('')}
        </div>
        <div class="small muted" style="margin-bottom:8px;">${filteredRefs.length} von ${refs.length} Studien angezeigt</div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${filteredRefs.length ? filteredRefs.map((r) => `
            <div style="padding:9px 10px;border-radius:9px;background:var(--surface-2);border:1px solid var(--border-soft);font-size:0.82rem;">
              <div class="row-between" style="margin-bottom:3px;">
                <strong>${esc(r.topic)}</strong>
                <div class="row" style="gap:4px;">
                  <span class="badge badge-sky">${esc(evidenceLabel(r.level))}</span>
                  <span class="badge">${esc(r.year)}</span>
                </div>
              </div>
              <div class="muted" style="font-size:0.74rem;margin-bottom:4px;">
                ${esc(r.authors)} · <em>${esc(r.journal || '')}</em>${r.region ? ` · ${esc(r.region)}` : ''}${r.sampleInfo ? ` · ${esc(r.sampleInfo)}` : ''}
              </div>
              <div>${esc(r.takeaway)}</div>
              ${r.doi ? `<div class="muted" style="font-size:0.7rem;margin-top:4px;">DOI: ${esc(r.doi)}</div>` : ''}
            </div>
          `).join('') : `<div class="small muted">Keine Studien für „${esc(studySearch)}“ gefunden.</div>`}
        </div>
      </details>
    </div>
  `;
}

function renderSettingsTab(u) {
  const t = u.settings.theme || 'auto';
  const mods = computePersonalProfileModifiers(u.profile);
  const profileCount = Object.keys(rootState.profiles).length;

  return `
    <div class="card">
      ${u.isCustomProfile ? `
        <div class="row-between" style="margin-bottom:8px;">
          <div>
            <h2 class="card-title">👤 Aktives Profil: ${esc(displayProfileName(u))}</h2>
            <p class="card-sub">
              ${[
                u.profile.age ? `${u.profile.age} J.` : null,
                u.profile.weightKg ? `${fmtNum(u.profile.weightKg)} kg` : null,
                u.profile.heightCm ? `${u.profile.heightCm} cm` : null,
                u.profile.level
              ].filter(Boolean).join(' · ')}
            </p>
          </div>
          <button class="btn btn-sm btn-primary" onclick="openEditProfileModal('${u.id}')">Bearbeiten</button>
        </div>
        <div class="small muted" style="margin-bottom:10px;">
          Volumen-Faktor ×${mods.volumeFactor.toFixed(2).replace('.', ',')} · Pausen-Faktor ×${mods.restFactor.toFixed(2).replace('.', ',')} · Mind.-RIR ${mods.minRirFloor}
        </div>
        <button class="btn btn-sm btn-block" onclick="openProfileManagerModal()">Profile verwalten / wechseln (${profileCount} lokal)</button>
      ` : `
        <div class="row-between" style="margin-bottom:8px;">
          <h2 class="card-title">👤 Persönliches Profil</h2>
          <button class="btn btn-sm btn-primary" onclick="openEditProfileModal('${u.id}')">Anlegen</button>
        </div>
        <div class="grid-2" style="margin-top:8px;">
          <div>
            <label class="field-label">Level (für Analyse)</label>
            <select onchange="updateQuickProfileField('level', this.value)">
              <option value="einsteiger" ${u.profile.level === 'einsteiger' ? 'selected' : ''}>Einsteiger</option>
              <option value="fortgeschritten" ${u.profile.level === 'fortgeschritten' ? 'selected' : ''}>Fortgeschritten</option>
              <option value="erfahren" ${u.profile.level === 'erfahren' ? 'selected' : ''}>Erfahren</option>
            </select>
          </div>
          <div>
            <label class="field-label">Ziel (für Pausen & Tipps)</label>
            <select onchange="updateQuickProfileField('goal', this.value)">
              ${Object.entries(SCIENCE_RULES.goals).map(([k, g]) => `<option value="${k}" ${u.profile.goal === k ? 'selected' : ''}>${esc(g.label)}</option>`).join('')}
            </select>
          </div>
        </div>
        ${profileCount > 1 ? `<button class="btn btn-sm btn-block" style="margin-top:10px;" onclick="openProfileManagerModal()">Profile verwalten / wechseln (${profileCount} lokal)</button>` : ''}
      `}
    </div>

    <div class="card">
      <h2 class="card-title" style="margin-bottom:10px;">Darstellung & Training</h2>
      <label class="field-label">Farbschema (standardmäßig nach Handy-Einstellung)</label>
      <div class="grid-3" style="margin-bottom:12px;">
        <button class="btn btn-sm ${t === 'auto' ? 'btn-primary' : ''}" onclick="setTheme('auto')">Auto (System)</button>
        <button class="btn btn-sm ${t === 'dark' ? 'btn-primary' : ''}" onclick="setTheme('dark')">Dunkel</button>
        <button class="btn btn-sm ${t === 'light' ? 'btn-primary' : ''}" onclick="setTheme('light')">Hell</button>
      </div>

      <label class="checkbox-row" style="border-top:1px solid var(--border-soft);">
        <input type="checkbox" ${u.settings.smartRest ? 'checked' : ''} onchange="updateBoolSetting('smartRest', this.checked)" />
        <div style="font-weight:700;font-size:0.88rem;">Intelligenter Pausentimer je Übung</div>
      </label>

      <label class="checkbox-row">
        <input type="checkbox" ${u.settings.autoBackup ? 'checked' : ''} onchange="updateBoolSetting('autoBackup', this.checked)" />
        <div style="font-weight:700;font-size:0.88rem;">Auto-Sicherung nach jedem Training (.json)</div>
      </label>

      <label class="checkbox-row" style="border-bottom:none;">
        <input type="checkbox" ${u.settings.soundEnabled ? 'checked' : ''} onchange="updateBoolSetting('soundEnabled', this.checked)" />
        <div style="font-weight:700;font-size:0.88rem;">Ton & Vibration bei Pausentimer-Ende</div>
      </label>
    </div>

    <div class="card">
      <div class="row-between" style="margin-bottom:8px;">
        <div>
          <h3 class="card-title">📚 Übungskatalog & Eigene Übungen</h3>
          <p class="card-sub">${EXERCISES.length} Datenbank-Übungen · ${(u.customExercises || []).length} eigene Übung${(u.customExercises || []).length === 1 ? '' : 'en'}</p>
        </div>
      </div>
      <div class="grid-2">
        <button class="btn btn-sm" onclick="openExerciseCatalogModal()">🔍 Katalog öffnen</button>
        <button class="btn btn-sm btn-primary" onclick="openCustomExerciseModal(null, { mode: 'catalog' })">+ Eigene Übung</button>
      </div>
    </div>

    <div class="card">
      <h3 class="card-title" style="margin-bottom:10px;">Plan teilen & Backups</h3>
      <div style="display:flex;flex-direction:column;gap:8px;">
        ${u.plan ? `<button class="btn btn-primary" onclick="copyShareLink()">🔗 Plan als Link teilen</button>` : ''}
        ${u.plan ? `<button class="btn" onclick="exportPlanTemplateJson()">📄 Plan-Vorlage (.json)</button>` : ''}
        <button class="btn" onclick="exportFullBackup(false)">💾 Voll-Backup (.json)</button>
        <button class="btn" onclick="exportLogsCsv()">📈 Trainingsverlauf (.csv)</button>
        <button class="btn" onclick="document.getElementById('hiddenJsonInput').click()">📥 Backup / Plan (.json) laden</button>
        <button class="btn" onclick="document.getElementById('hiddenExcelInput').click()">📊 Excel / CSV importieren</button>
        <button class="btn" onclick="downloadCsvTemplate()">📋 Excel-Vorlage (.csv)</button>
      </div>
      ${u.settings.lastBackupAt ? `<div class="small muted" style="margin-top:10px;">Letztes Datei-Backup: ${u.settings.lastBackupAt.slice(0, 16).replace('T', ' ')}</div>` : ''}
    </div>

    <div class="card">
      <div class="row-between" style="margin-bottom:6px;">
        <h3 class="card-title">TrainFlow PWA v3.8</h3>
        <button class="btn btn-xs" onclick="checkForAppUpdate()">🔄 Nach Updates suchen</button>
      </div>
      <div class="small muted">
        Datenbank: ${EXERCISES.length} + ${(u.customExercises || []).length} eigene Übungen · ${Object.keys(SCIENCE_RULES.movementPatterns).length} Muster · ${SCIENCE_RULES.evidenceReferences.length} Studien.<br/>
        • <strong>Android (Chrome):</strong> „App installieren“ oder Menü (⋮) → <em>App installieren</em>.<br/>
        • <strong>iPhone (Safari):</strong> Teilen (⬆️) → <em>Zum Home-Bildschirm</em>.
      </div>
    </div>

    <div class="card">
      <h3 class="card-title" style="margin-bottom:8px;">Zurücksetzen</h3>
      <button class="btn btn-danger btn-block" onclick="resetAllData()">Alle lokalen Daten löschen (Erststart)</button>
    </div>
  `;
}

/* ============================================================================
   MODALS & ACTIONS (Import Preview, Science Assistant, Exercise Editor)
   ============================================================================ */
async function handleSpreadsheetFile(event) {
  const file = event.target.files?.[0];
  event.target.value = '';
  if (!file) return;
  try {
    pendingImport = file.name.toLowerCase().endsWith('.csv')
      ? await parseCsvFile(file)
      : await parseXlsxFile(file);
    renderImportPreviewModal();
  } catch (e) {
    openModal(`
      <h3 style="margin-top:0;color:var(--err-text);">Import fehlgeschlagen</h3>
      <p class="small">${esc(e.message || String(e))}</p>
      <p class="small muted">Tipp: Speichere deine Datei als normale .xlsx oder .csv (UTF-8) mit Spalten wie Übung, Gewicht, Sätze, Wdh.</p>
      <div class="row" style="justify-content:flex-end;margin-top:12px;">
        <button class="btn btn-primary" onclick="closeModal()">OK</button>
      </div>
    `);
  }
}

function updatePendingImportName(val) { if (pendingImport) pendingImport.planName = val; }
function togglePendingSheet(sIdx, checked) {
  if (!pendingImport?.sheets?.[sIdx]) return;
  pendingImport.sheets[sIdx].selected = checked;
  renderImportPreviewModal();
}

function renderImportPreviewModal() {
  if (!pendingImport) return;
  const selSheets = pendingImport.sheets.filter((s) => s.selected);
  const totalIssues = selSheets.reduce((sum, s) => sum + s.issues.length, 0);
  const errCount = selSheets.reduce((sum, s) => sum + s.issues.filter((i) => i.level === 'err').length, 0);
  const totalEx = selSheets.reduce((sum, s) => sum + s.exercises.length, 0);
  const matchedEx = selSheets.reduce((sum, s) => sum + (s.dbMatchedCount || 0), 0);

  openModal(`
    <h3 style="margin:0 0 6px;">Import-Vorschau & Plausibilitätscheck</h3>
    <label class="field-label">Plan-Name</label>
    <input value="${esc(pendingImport.planName)}" onchange="updatePendingImportName(this.value)" style="margin-bottom:10px;" />

    <div class="alert alert-info">
      <strong>Übungserkennung:</strong> ${matchedEx} von ${totalEx} Übungen automatisch mit der wissenschaftlichen Datenbank verknüpft.
    </div>

    ${errCount > 0
      ? `<div class="alert alert-err"><strong>${errCount} kritische Auffälligkeit(en)</strong> erkannt – bitte vor oder nach dem Import prüfen.</div>`
      : (totalIssues > 0
          ? `<div class="alert alert-warn"><strong>${totalIssues} Hinweis(e)</strong> beim Plausibilitätscheck gefunden (z. B. fehlendes Gewicht oder Klammern).</div>`
          : `<div class="alert alert-ok">Plausibilitätscheck ohne Auffälligkeiten bestanden!</div>`)}

    <div style="font-weight:750;font-size:0.86rem;margin-bottom:6px;">Erkannte Tabellenblätter (Trainingstage):</div>
    ${pendingImport.sheets.map((sh, sIdx) => `
      <div style="border:1px solid var(--border-soft);border-radius:11px;padding:10px;margin-bottom:8px;background:var(--surface-2);">
        <label class="row-between" style="cursor:pointer;">
          <div class="row" style="gap:8px;">
            <input type="checkbox" style="width:18px;height:18px;min-height:18px;" ${sh.selected ? 'checked' : ''} onchange="togglePendingSheet(${sIdx}, this.checked)" />
            <strong>${esc(sh.name)}</strong>
            <span class="badge">${sh.exercises.length} Übungen</span>
            ${sh.exercises.length ? `<span class="badge badge-ok">${sh.dbMatchedCount}/${sh.exercises.length} DB</span>` : ''}
            ${sh.isMetaSheet ? '<span class="badge badge-warn">Übersichtsblatt</span>' : ''}
          </div>
        </label>
        ${sh.selected && sh.issues.length ? `
          <div style="margin-top:8px;display:flex;flex-direction:column;gap:5px;">
            ${sh.issues.map((iss) => `
              <div class="small" style="padding:5px 8px;border-radius:7px;background:${iss.level === 'err' ? 'var(--err-soft)' : (iss.level === 'warn' ? 'var(--warn-soft)' : 'var(--sky-soft)')};color:${iss.level === 'err' ? 'var(--err-text)' : (iss.level === 'warn' ? 'var(--warn-text)' : 'var(--sky-text)')};">
                ${iss.level === 'err' ? '⛔ ' : (iss.level === 'warn' ? '⚠️ ' : 'ℹ️ ')}${esc(iss.msg)}
              </div>
            `).join('')}
            ${sh.exercises.some((e) => e.swappedHint) ? `
              <button class="btn btn-xs btn-primary" onclick="autoFixSwappedCols(${sIdx})">🔧 Spaltendreher automatisch korrigieren</button>
            ` : ''}
          </div>
        ` : ''}
      </div>
    `).join('')}

    <div class="row" style="justify-content:flex-end;margin-top:12px;">
      <button class="btn" onclick="cancelSpreadsheetImport()">Abbrechen</button>
      <button class="btn btn-primary" onclick="finalizeSpreadsheetImport()">Ausgewählte Tage importieren</button>
    </div>
  `);
}

function cancelSpreadsheetImport() { pendingImport = null; closeModal(); }

function autoFixSwappedCols(sIdx) {
  const sh = pendingImport?.sheets?.[sIdx];
  if (!sh) return;
  sh.exercises.forEach((ex) => {
    if (ex.swappedHint && ex.rawTriple) {
      const { weight, sets, reps } = ex.rawTriple;
      ex.weight = reps;
      ex.sets = Math.round(weight);
      ex.reps = Math.round(sets);
      ex.swappedHint = false;
    }
  });
  sh.issues = sh.issues.filter((i) => !i.msg.includes('Spaltendreher'));
  renderImportPreviewModal();
  showToast('Spaltendreher korrigiert!');
}

function finalizeSpreadsheetImport() {
  const u = getActiveUser();
  if (!pendingImport) return;
  const chosen = pendingImport.sheets.filter((s) => s.selected && s.exercises.length > 0);
  if (!chosen.length) { showToast('Bitte mindestens ein Blatt mit Übungen wählen.'); return; }

  const schedule = {};
  WEEKDAYS.forEach((w) => { schedule[w.idx] = { type: 'rest' }; });
  (u.profile.sportDays || []).forEach((wIdx) => {
    schedule[wIdx] = { type: 'sport', label: u.profile.sportType === 'volleyball_ballsport' ? 'Volleyball / Ballsport' : 'Zusatzsport' };
  });
  const autoSlots = [1, 3, 5, 6, 2, 4, 0];
  let di = 0;
  for (const sl of autoSlots) {
    if (di >= chosen.length) break;
    if (schedule[sl].type === 'rest') {
      schedule[sl] = { type: 'day', dayId: chosen[di].id };
      di++;
    }
  }

  u.plan = {
    id: uid('plan'),
    name: pendingImport.planName || 'Mein Trainingsplan',
    days: chosen.map((d) => ({ id: d.id, name: d.name, exercises: d.exercises.map(({ swappedHint, rawTriple, ...clean }) => clean) })),
    schedule
  };
  u.activeSession = null;
  pendingImport = null;
  saveState();
  closeModal();
  switchTab('plan');
  showToast('Plan importiert! Prüfe kurz Wochentage & Tipps.');
}

const AST_GOAL_CARDS = [
  {
    id: 'hypertrophie',
    icon: '💪',
    title: 'Muskelaufbau',
    desc: 'Sichtbar Muskeln aufbauen & Körper formen (8–12 Wdh., ~90–120s Pause)',
    helperText: '„Ich möchte sichtbar Muskeln aufbauen, definierter werden oder allgemein kräftiger aussehen.“',
    helperExplain: 'Wir setzen auf 8–12 Wiederholungen, kontrolliertes Tempo und ausgewogenes Wochenvolumen.'
  },
  {
    id: 'zeiteffizient',
    icon: '⚡',
    title: 'Grundfitness & Gesundheit',
    desc: 'Fitter, gesünder & belastbarer im Alltag bei kompaktem Zeitaufwand',
    helperText: '„Ich weiß es noch nicht genau – ich will einfach fitter, gesünder und im Alltag stärker werden.“',
    helperExplain: 'Kompakte, hocheffektive Einheiten mit Fokus auf die wichtigsten Grundübungen – ideal zum Dranbleiben.'
  },
  {
    id: 'kraft',
    icon: '🏋️',
    title: 'Maximalkraft',
    desc: 'Möglichst hohe Gewichte bei Grundübungen bewegen (3–6 Wdh., längere Pausen)',
    helperText: '„Mir macht es Spaß, bei Grundübungen gezielt stärker zu werden und neue Gewichtsrekorde zu knacken.“',
    helperExplain: 'Schwerere Sätze mit 3–6 Wiederholungen, etwas längere Satzpausen (2,5–3,5 Min.) und viel Technikqualität.'
  },
  {
    id: 'athletik',
    icon: '🏐',
    title: 'Athletik & Zusatzsport',
    desc: 'Sprungkraft, Stabilität & Verletzungsschutz neben Ballsport oder Laufen',
    helperText: '„Ich mache noch einen anderen Sport (z. B. Volleyball, Fußball, Laufen) und will explosiver & stabiler werden.“',
    helperExplain: 'Mehr einbeinige Kraft, hintere Kette & Schulter-Prehab – ohne dich vor deinen Sporttagen platt zu machen.'
  }
];

const AST_EQUIP_CARDS = [
  { id: 'studio', icon: '🏟️', title: 'Fitnessstudio (Komplett)', desc: 'Freihanteln, Maschinen & Kabelzüge verfügbar' },
  { id: 'maschinen', icon: '⚙️', title: 'Maschinen & Kabel', desc: 'Geführte Geräte – sicher, schnell umgesteckt & einsteigerfreundlich' },
  { id: 'hanteln', icon: '🏋️', title: 'Kurzhanteln (Homegym)', desc: 'Bank + Kurzhanteln zu Hause oder im kleinen Gym' },
  { id: 'home', icon: '🏠', title: 'Nur Körpergewicht', desc: 'Training zu Hause ohne oder mit minimalem Equipment' }
];

function openAssistantModal(preserveWizard = false) {
  const u = getActiveUser();
  const p = u.profile;
  if (!preserveWizard || !assistantWizard) {
    const defaultDays = 3;
    const initRec = recommendSplit({
      daysPerWeek: defaultDays,
      goal: p.goal || 'hypertrophie',
      level: p.level || 'fortgeschritten',
      consistency: 'steady',
      splitPref: 'auto',
      sportType: p.sportType || ''
    });
    assistantWizard = {
      step: 1,
      goal: p.goal || 'hypertrophie',
      goalHelpOpen: false,
      goalHelperPicked: false,
      daysPerWeek: defaultDays,
      timeBudget: '60',
      level: p.level || 'fortgeschritten',
      consistency: 'steady',
      splitId: initRec.splitId,
      splitManual: false,
      splitHelpOpen: false,
      splitPref: 'auto',
      equipmentProfile: u.plan?.meta?.equipmentProfile || 'studio',
      focus: p.focus || 'balanced',
      avoidJoints: Array.isArray(p.avoidJoints) ? [...p.avoidJoints] : [],
      sportType: p.sportType || '',
      sportDays: Array.isArray(p.sportDays) ? [...p.sportDays] : [],
      tuningOpen: Boolean((p.avoidJoints && p.avoidJoints.length) || p.sportType || (p.focus && p.focus !== 'balanced') || p.goal === 'athletik')
    };
  }
  renderAssistantWizardModal();
}

function syncWizardSplitRecommendation(force = false) {
  if (!assistantWizard) return;
  const opts = getSplitOptionsForDays(assistantWizard.daysPerWeek);
  const rec = recommendSplit({
    daysPerWeek: assistantWizard.daysPerWeek,
    goal: assistantWizard.goal,
    level: assistantWizard.level,
    consistency: assistantWizard.consistency,
    splitPref: assistantWizard.splitPref,
    sportType: assistantWizard.sportType
  });
  const stillValid = opts.some((o) => o.id === assistantWizard.splitId);
  if (force || !assistantWizard.splitManual || !stillValid) {
    assistantWizard.splitId = rec.splitId;
    if (!stillValid) assistantWizard.splitManual = false;
  }
  return rec;
}

function astGoStep(stepNum) {
  if (!assistantWizard) return;
  assistantWizard.step = Math.max(1, Math.min(4, Number(stepNum) || 1));
  if (assistantWizard.step === 3) syncWizardSplitRecommendation(false);
  renderAssistantWizardModal();
  const modal = document.getElementById('modalContent');
  if (modal) modal.scrollTop = 0;
}

function astSelectGoal(goalId, fromHelper = false) {
  if (!assistantWizard) return;
  assistantWizard.goal = goalId;
  assistantWizard.goalHelperPicked = Boolean(fromHelper);
  syncWizardSplitRecommendation(false);
  renderAssistantWizardModal();
}

function astToggleGoalHelper() {
  if (!assistantWizard) return;
  assistantWizard.goalHelpOpen = !assistantWizard.goalHelpOpen;
  renderAssistantWizardModal();
}

function astSetDays(days) {
  if (!assistantWizard) return;
  assistantWizard.daysPerWeek = Number(days) || 3;
  assistantWizard.splitManual = false;
  assistantWizard.splitPref = 'auto';
  syncWizardSplitRecommendation(true);
  renderAssistantWizardModal();
}

function astSetField(field, val) {
  if (!assistantWizard) return;
  assistantWizard[field] = val;
  if (['focus', 'sportType'].includes(field)) {
    assistantWizard.tuningOpen = true;
  }
  if (['level', 'consistency', 'sportType'].includes(field)) {
    syncWizardSplitRecommendation(false);
  }
  renderAssistantWizardModal();
}

function astSelectSplit(splitId) {
  if (!assistantWizard) return;
  assistantWizard.splitId = splitId;
  assistantWizard.splitManual = true;
  renderAssistantWizardModal();
}

function astToggleSplitHelper() {
  if (!assistantWizard) return;
  assistantWizard.splitHelpOpen = !assistantWizard.splitHelpOpen;
  renderAssistantWizardModal();
}

function astSetSplitHelperPref(pref) {
  if (!assistantWizard) return;
  assistantWizard.splitPref = pref;
  assistantWizard.splitManual = false;
  syncWizardSplitRecommendation(true);
  renderAssistantWizardModal();
}

function astSetSplitHelperConsistency(val) {
  if (!assistantWizard) return;
  assistantWizard.consistency = val;
  assistantWizard.splitManual = false;
  syncWizardSplitRecommendation(true);
  renderAssistantWizardModal();
}

function astToggleTuning(isOpen) {
  if (!assistantWizard) return;
  assistantWizard.tuningOpen = Boolean(isOpen);
}

function astToggleJoint(joint) {
  if (!assistantWizard) return;
  assistantWizard.tuningOpen = true;
  const idx = assistantWizard.avoidJoints.indexOf(joint);
  if (idx >= 0) assistantWizard.avoidJoints.splice(idx, 1);
  else assistantWizard.avoidJoints.push(joint);
  renderAssistantWizardModal();
}

function astToggleSportDay(dayIdx) {
  if (!assistantWizard) return;
  assistantWizard.tuningOpen = true;
  const n = Number(dayIdx);
  const idx = assistantWizard.sportDays.indexOf(n);
  if (idx >= 0) assistantWizard.sportDays.splice(idx, 1);
  else assistantWizard.sportDays.push(n);
  renderAssistantWizardModal();
}

function renderAssistantWizardModal() {
  if (!assistantWizard) return;
  const u = getActiveUser();
  const w = assistantWizard;
  const mods = computePersonalProfileModifiers(u.profile);
  const stepLabels = ['1. Ziel', '2. Woche', '3. Split', '4. Start'];
  const pct = Math.round((w.step / 4) * 100);
  const rec = syncWizardSplitRecommendation(false);
  const splitOpts = getSplitOptionsForDays(w.daysPerWeek);
  const chosenSplitObj = splitOpts.find((s) => s.id === w.splitId) || splitOpts[0];
  const chosenGoalCard = AST_GOAL_CARDS.find((g) => g.id === w.goal) || AST_GOAL_CARDS[0];

  let bodyHtml = '';

  if (w.step === 1) {
    bodyHtml = `
      <h3 style="margin:0 0 4px;">Was möchtest du erreichen?</h3>
      <p class="small muted" style="margin:0 0 10px;">Wähle dein Hauptziel – oder nutze kurz die Entscheidungshilfe, wenn du unsicher bist.</p>

      <button class="btn btn-sm btn-block" style="margin-bottom:10px;border-color:var(--sky);color:var(--sky-text);background:var(--sky-soft);" onclick="astToggleGoalHelper()">
        ${w.goalHelpOpen ? '▾ Entscheidungshilfe ausblenden' : '🤔 Unsicher? Hilf mir entscheiden'}
      </button>

      ${w.goalHelpOpen ? `
        <div class="ast-helper-box">
          <div style="font-weight:800;font-size:0.82rem;color:var(--sky-text);margin-bottom:6px;">Welche Aussage passt am ehesten zu dir?</div>
          <div style="display:flex;flex-direction:column;gap:6px;">
            ${AST_GOAL_CARDS.map((g) => `
              <button class="ast-helper-opt ${w.goal === g.id ? 'selected' : ''}" onclick="astSelectGoal('${g.id}', true)">
                ${g.icon} ${esc(g.helperText)}
              </button>
            `).join('')}
          </div>
          ${w.goalHelperPicked ? `
            <div class="small" style="margin-top:8px;color:var(--sky-text);">
              <strong>Passt zu dir: ${esc(chosenGoalCard.title)}</strong> – ${esc(chosenGoalCard.helperExplain)}
            </div>
          ` : ''}
        </div>
      ` : ''}

      <div style="display:flex;flex-direction:column;gap:7px;">
        ${AST_GOAL_CARDS.map((g) => `
          <button class="ast-choice-card ${w.goal === g.id ? 'selected' : ''}" onclick="astSelectGoal('${g.id}', false)">
            <div class="row-between" style="width:100%;">
              <span style="font-weight:800;font-size:0.93rem;">${g.icon} ${esc(g.title)}</span>
              ${w.goal === g.id ? '<span class="badge badge-accent">Gewählt ✓</span>' : ''}
            </div>
            <div class="small muted">${esc(g.desc)}</div>
          </button>
        `).join('')}
      </div>
    `;
  } else if (w.step === 2) {
    const dayHints = {
      1: '1×/Wo. – Kompakter Einstieg oder Minimalprogramm',
      2: '2×/Wo. – Effektiv neben vollem Alltag oder Zusatzsport',
      3: '3×/Wo. – Sehr vielseitig (GK, OK/UK/GK, PPL oder Klassiker)',
      4: '4×/Wo. – Stark für gezielten Muskel- & Kraftaufbau',
      5: '5×/Wo. – Hohes Volumen für ambitionierte Ziele'
    };
    bodyHtml = `
      <h3 style="margin:0 0 4px;">Wie sieht deine Woche aus?</h3>
      <p class="small muted" style="margin:0 0 12px;">Danach zeigen wir dir im nächsten Schritt alle passenden Aufteilungen.</p>

      <label class="field-label">Wie viele Krafttage pro Woche?</label>
      <div class="ast-day-pills">
        ${[1, 2, 3, 4, 5].map((n) => `
          <button class="ast-day-pill ${w.daysPerWeek === n ? 'selected' : ''}" onclick="astSetDays(${n})">${n}×</button>
        `).join('')}
      </div>
      <div class="small muted" style="margin:-6px 0 12px;">${esc(dayHints[w.daysPerWeek] || '')}</div>

      <label class="field-label">Zeit pro Trainingseinheit</label>
      <div class="grid-3" style="margin-bottom:12px;">
        <button class="ast-pill-toggle ${w.timeBudget === '40' ? 'selected' : ''}" onclick="astSetField('timeBudget', '40')">~40 Min.<br/><span class="small muted" style="font-weight:500;">Kurz</span></button>
        <button class="ast-pill-toggle ${w.timeBudget === '60' ? 'selected' : ''}" onclick="astSetField('timeBudget', '60')">~60 Min.<br/><span class="small muted" style="font-weight:500;">Standard</span></button>
        <button class="ast-pill-toggle ${w.timeBudget === '80' ? 'selected' : ''}" onclick="astSetField('timeBudget', '80')">75–90 Min.<br/><span class="small muted" style="font-weight:500;">Ausführlich</span></button>
      </div>

      <label class="field-label">Deine Erfahrung im Krafttraining</label>
      <div class="grid-3" style="margin-bottom:12px;">
        <button class="ast-pill-toggle ${w.level === 'einsteiger' ? 'selected' : ''}" onclick="astSetField('level', 'einsteiger')">Einsteiger<br/><span class="small muted" style="font-weight:500;">&lt; 1 Jahr</span></button>
        <button class="ast-pill-toggle ${w.level === 'fortgeschritten' ? 'selected' : ''}" onclick="astSetField('level', 'fortgeschritten')">Fortgeschr.<br/><span class="small muted" style="font-weight:500;">1–3 Jahre</span></button>
        <button class="ast-pill-toggle ${w.level === 'erfahren' ? 'selected' : ''}" onclick="astSetField('level', 'erfahren')">Erfahren<br/><span class="small muted" style="font-weight:500;">3+ Jahre</span></button>
      </div>

      <label class="field-label">Fallen bei dir manchmal spontan Tage aus?</label>
      <div class="grid-2">
        <button class="ast-pill-toggle ${w.consistency === 'steady' ? 'selected' : ''}" onclick="astSetField('consistency', 'steady')">📅 Feste Tage klappen meist</button>
        <button class="ast-pill-toggle ${w.consistency === 'flexible' ? 'selected' : ''}" onclick="astSetField('consistency', 'flexible')">🔀 Manchmal spontan flexibel</button>
      </div>
    `;
  } else if (w.step === 3) {
    const recObj = splitOpts.find((o) => o.id === rec.splitId) || splitOpts[0];
    bodyHtml = `
      <h3 style="margin:0 0 4px;">Welche Aufteilung passt zu dir?</h3>
      <p class="small muted" style="margin:0 0 10px;">Für <strong>${w.daysPerWeek} Tag${w.daysPerWeek > 1 ? 'e' : ''}/Woche</strong> hast du freie Wahl – du musst nicht fest auf einen Split.</p>

      ${splitOpts.length > 1 ? `
        <button class="btn btn-sm btn-block" style="margin-bottom:10px;border-color:var(--sky);color:var(--sky-text);background:var(--sky-soft);" onclick="astToggleSplitHelper()">
          ${w.splitHelpOpen ? '▾ Split-Entscheidungshilfe ausblenden' : '🧭 Unsicher? 2-Fragen-Entscheidungshilfe'}
        </button>

        ${w.splitHelpOpen ? `
          <div class="ast-helper-box">
            <div style="font-weight:800;font-size:0.8rem;color:var(--sky-text);margin-bottom:5px;">1. Was fühlt sich für dich besser an?</div>
            <div style="display:flex;flex-direction:column;gap:5px;margin-bottom:9px;">
              <button class="ast-helper-opt ${w.splitPref === 'frequency' ? 'selected' : ''}" onclick="astSetSplitHelperPref('frequency')">
                🔁 Jeden Muskel möglichst 2× pro Woche treffen (schnellerer Fortschritt)
              </button>
              <button class="ast-helper-opt ${w.splitPref === 'focus' ? 'selected' : ''}" onclick="astSetSplitHelperPref('focus')">
                🎯 Pro Trainingstag lieber 1–2 Muskelgruppen richtig intensiv fokussieren
              </button>
              ${w.daysPerWeek === 4 ? `
                <button class="ast-helper-opt ${w.splitPref === 'no_legday' ? 'selected' : ''}" onclick="astSetSplitHelperPref('no_legday')">
                  ⚖️ Beine lieber auf alle Tage verteilen statt 1 extrem harten Beintag
                </button>
              ` : ''}
            </div>

            <div style="font-weight:800;font-size:0.8rem;color:var(--sky-text);margin-bottom:5px;">2. Wie schlimm ist es, wenn ein Tag mal ausfällt?</div>
            <div class="grid-2" style="margin-bottom:8px;">
              <button class="ast-helper-opt ${w.consistency === 'flexible' ? 'selected' : ''}" onclick="astSetSplitHelperConsistency('flexible')">🔀 Sollte nichts durcheinanderbringen</button>
              <button class="ast-helper-opt ${w.consistency === 'steady' ? 'selected' : ''}" onclick="astSetSplitHelperConsistency('steady')">📅 Ich ziehe alle Tage durch</button>
            </div>

            <div class="small" style="color:var(--sky-text);background:var(--surface);padding:8px 9px;border-radius:8px;border:1px solid var(--border-soft);">
              <strong>Empfehlung: ${esc(recObj.name)}</strong><br/>
              ${esc(rec.reason)}
            </div>
          </div>
        ` : `
          <div class="alert alert-info" style="font-size:0.8rem;margin-bottom:10px;">
            <strong>Unser Vorschlag: ${esc(recObj.shortName)}</strong> – ${esc(rec.reason)}
          </div>
        `}
      ` : ''}

      <div style="display:flex;flex-direction:column;gap:8px;">
        ${splitOpts.map((opt) => {
          const isSel = opt.id === w.splitId;
          const isRec = opt.id === rec.splitId;
          const dayNames = opt.days.map((d) => d.name).join(' · ');
          return `
            <button class="ast-choice-card ${isSel ? 'selected' : ''}" onclick="astSelectSplit('${opt.id}')">
              <div class="row-between" style="width:100%;">
                <span style="font-weight:800;font-size:0.93rem;">${esc(opt.name)}</span>
                <div class="row" style="gap:4px;">
                  ${isRec ? '<span class="badge badge-ok">Empfohlen</span>' : ''}
                  ${isSel ? '<span class="badge badge-accent">✓</span>' : ''}
                </div>
              </div>
              <div class="row" style="gap:5px;margin:2px 0;">
                <span class="badge">${esc(opt.frequencyLabel)}</span>
                <span class="small muted">${esc(dayNames)}</span>
              </div>
              <div class="small" style="margin-top:2px;"><strong>+</strong> ${esc(opt.pros)}</div>
              <div class="small muted"><strong>–</strong> ${esc(opt.cons)}</div>
            </button>
          `;
        }).join('')}
      </div>
    `;
  } else {
    const hasDetails = Boolean(w.avoidJoints.length || w.sportType || (w.focus && w.focus !== 'balanced'));
    bodyHtml = `
      <h3 style="margin:0 0 6px;">Wo trainierst du?</h3>

      <div class="row" style="gap:5px;margin-bottom:11px;">
        <span class="badge badge-accent">${chosenGoalCard.icon} ${esc(chosenGoalCard.title)}</span>
        <span class="badge">${w.daysPerWeek}×/Wo.</span>
        <span class="badge badge-sky">${esc(chosenSplitObj.shortName)}</span>
        <span class="badge">~${w.timeBudget} Min.</span>
      </div>

      <div style="display:flex;flex-direction:column;gap:7px;margin-bottom:12px;">
        ${AST_EQUIP_CARDS.map((eq) => `
          <button class="ast-choice-card ${w.equipmentProfile === eq.id ? 'selected' : ''}" onclick="astSetField('equipmentProfile', '${eq.id}')">
            <div class="row-between" style="width:100%;">
              <span style="font-weight:800;font-size:0.9rem;">${eq.icon} ${esc(eq.title)}</span>
              ${w.equipmentProfile === eq.id ? '<span class="badge badge-accent">Gewählt ✓</span>' : ''}
            </div>
            <div class="small muted">${esc(eq.desc)}</div>
          </button>
        `).join('')}
      </div>

      <details class="ast-details" ${(w.tuningOpen || hasDetails) ? 'open' : ''} ontoggle="astToggleTuning(this.open)">
        <summary>
          <span>⚙️ Feintuning, Gelenke & Zusatzsport</span>
          <span class="badge">${hasDetails ? 'Aktiv' : 'Optional ▾'}</span>
        </summary>
        <div class="ast-details-body">
          <label class="field-label">Schwerpunkt (Fokus)</label>
          <select onchange="astSetField('focus', this.value)" style="margin-bottom:10px;">
            ${Object.entries(SCIENCE_RULES.userPersonalization.focusPresets).map(([k, f]) => `<option value="${k}" ${(w.focus || 'balanced') === k ? 'selected' : ''}>${esc(f.label)}</option>`).join('')}
          </select>

          <label class="field-label">Gelenk-Schonung</label>
          <div class="row" style="gap:6px;margin-bottom:10px;">
            <label class="chip-check"><input type="checkbox" ${w.avoidJoints.includes('shoulder') ? 'checked' : ''} onchange="astToggleJoint('shoulder')" /> Schulter</label>
            <label class="chip-check"><input type="checkbox" ${w.avoidJoints.includes('knee') ? 'checked' : ''} onchange="astToggleJoint('knee')" /> Knie</label>
            <label class="chip-check"><input type="checkbox" ${w.avoidJoints.includes('lowerBack') ? 'checked' : ''} onchange="astToggleJoint('lowerBack')" /> Unterer Rücken</label>
          </div>

          <label class="field-label">Zusatzsport</label>
          <select onchange="astSetField('sportType', this.value)" style="margin-bottom:8px;">
            <option value="" ${!w.sportType ? 'selected' : ''}>Kein fester Zusatzsport</option>
            ${Object.entries(SCIENCE_RULES.sportIntegration).map(([k, s]) => `<option value="${k}" ${k === w.sportType ? 'selected' : ''}>${esc(s.label)}</option>`).join('')}
          </select>

          <label class="field-label">Sporttage</label>
          <div class="row" style="gap:6px;">
            ${WEEKDAYS.map((wd) => `
              <label class="chip-check">
                <input type="checkbox" ${w.sportDays.includes(wd.idx) ? 'checked' : ''} onchange="astToggleSportDay(${wd.idx})" /> ${wd.short}
              </label>
            `).join('')}
          </div>
        </div>
      </details>

      ${u.isCustomProfile ? `
        <div class="small muted" style="margin-bottom:8px;">
          👤 Profil aktiv: <strong>${esc(displayProfileName(u))}</strong> (Volumen ×${mods.volumeFactor.toFixed(2).replace('.', ',')} · Pause ×${mods.restFactor.toFixed(2).replace('.', ',')})
        </div>
      ` : ''}
    `;
  }

  openModal(`
    <div class="row-between" style="margin-bottom:6px;">
      <span class="badge badge-accent">🧬 Plan-Assistent · Schritt ${w.step} von 4</span>
      <button class="btn btn-xs btn-ghost" onclick="closeModal()">✕</button>
    </div>

    <div class="progress-wrap" style="margin-top:0;margin-bottom:8px;">
      <div class="progress-bar" style="width:${pct}%"></div>
    </div>

    <div class="ast-step-dots">
      ${stepLabels.map((lbl, idx) => {
        const sNum = idx + 1;
        const cls = sNum === w.step ? 'active' : (sNum < w.step ? 'done' : '');
        return `<button class="ast-step-dot ${cls}" onclick="astGoStep(${sNum})">${esc(lbl)}</button>`;
      }).join('')}
    </div>

    ${bodyHtml}

    <div class="wt-footer" style="flex-direction:${w.step === 4 ? 'column' : 'row'};align-items:${w.step === 4 ? 'stretch' : 'center'};">
      ${w.step < 4 ? `
        ${w.step === 1
          ? `<button class="btn btn-sm" onclick="closeModal()">Abbrechen</button>`
          : `<button class="btn btn-sm" onclick="astGoStep(${w.step - 1})">← Zurück</button>`}
        <button class="btn btn-sm btn-primary" onclick="astGoStep(${w.step + 1})">Weiter →</button>
      ` : `
        <div class="grid-2" style="width:100%;">
          <button class="btn" onclick="applyAssistantPlan('fast')">⚡ Schnell erstellen</button>
          <button class="btn btn-primary" onclick="applyAssistantPlan('detailed')">🧭 Ausführlich durchgehen</button>
        </div>
        <div class="row-between" style="width:100%;">
          <button class="btn btn-xs btn-ghost" onclick="astGoStep(3)">← Zurück zum Split</button>
          <button class="btn btn-xs btn-ghost" onclick="closeModal()">Abbrechen</button>
        </div>
      `}
    </div>
  `);
}

function applyAssistantPlan(mode = 'fast') {
  if (!assistantWizard) return;
  const u = getActiveUser();
  const w = assistantWizard;

  u.profile.goal = w.goal;
  u.profile.level = w.level;
  u.profile.focus = w.focus;
  u.profile.avoidJoints = [...w.avoidJoints];
  u.profile.sportType = w.sportType;
  u.profile.sportDays = [...w.sportDays];

  const options = {
    goal: w.goal,
    level: w.level,
    daysPerWeek: w.daysPerWeek,
    splitId: w.splitId,
    consistency: w.consistency,
    splitPref: w.splitPref,
    timeBudget: w.timeBudget,
    equipmentProfile: w.equipmentProfile,
    focus: w.focus,
    avoidJoints: [...w.avoidJoints],
    sportType: w.sportType,
    sportDays: [...w.sportDays]
  };
  const result = generateSciencePlan(options, u.profile);

  if (mode === 'detailed') {
    startPlanWalkthrough(result.plan, options, false);
    return;
  }

  openPostCreatePlanNameModal(result.plan, options);
}

function openPostCreatePlanNameModal(planObj, options) {
  postCreateDraft = { plan: planObj, options };
  const totalEx = (planObj.days || []).reduce((sum, d) => sum + d.exercises.length, 0);
  const totalSets = (planObj.days || []).reduce((sum, d) => sum + d.exercises.reduce((a, e) => a + (Number(e.sets) || 0), 0), 0);

  openModal(`
    <div class="row-between" style="margin-bottom:6px;">
      <span class="badge badge-ok">✓ Plan bereit</span>
      <button class="btn btn-xs btn-ghost" onclick="closeModal()">✕</button>
    </div>
    <h3 style="margin:0 0 6px;">Wie soll dein Plan heißen?</h3>
    <div class="row" style="gap:5px;margin-bottom:12px;">
      <span class="badge">${planObj.days.length} Tage</span>
      <span class="badge">${totalEx} Übungen</span>
      <span class="badge">${totalSets} Sätze/Wo.</span>
    </div>

    <label class="field-label">Plan-Name (optional anpassen)</label>
    <input id="postCreatePlanName" value="${esc(planObj.name)}" placeholder="z. B. Mein Winter-Split" onkeydown="if(event.key==='Enter'){event.preventDefault();confirmPostCreatePlan();}" style="margin-bottom:14px;" />

    <div style="display:flex;flex-direction:column;gap:8px;">
      <button class="btn btn-primary btn-block" onclick="confirmPostCreatePlan()">✓ Plan speichern & öffnen</button>
      <button class="btn btn-sm btn-block" onclick="switchPostCreateToWalkthrough()">🧭 Doch ausführlich durchgehen</button>
    </div>
  `);
  setTimeout(() => {
    const inp = document.getElementById('postCreatePlanName');
    if (inp) { inp.focus(); inp.select(); }
  }, 30);
}

function confirmPostCreatePlan() {
  if (!postCreateDraft) return;
  const u = getActiveUser();
  const customName = (document.getElementById('postCreatePlanName')?.value || '').trim();
  if (customName) postCreateDraft.plan.name = customName;
  u.plan = postCreateDraft.plan;
  u.activeSession = null;
  postCreateDraft = null;
  saveState();
  closeModal();
  switchTab('plan');
  showToast(`Plan „${u.plan.name}“ gespeichert!`);
}

function switchPostCreateToWalkthrough() {
  if (!postCreateDraft) return;
  const customName = (document.getElementById('postCreatePlanName')?.value || '').trim();
  if (customName) postCreateDraft.plan.name = customName;
  const { plan, options } = postCreateDraft;
  postCreateDraft = null;
  startPlanWalkthrough(plan, options, false);
}

function openExistingPlanWalkthrough() {
  const u = getActiveUser();
  if (!u?.plan?.days?.length) return;
  const clone = JSON.parse(JSON.stringify(u.plan));
  const options = {
    goal: u.profile.goal || clone.meta?.goal || 'hypertrophie',
    level: u.profile.level || clone.meta?.level || 'fortgeschritten',
    equipmentProfile: clone.meta?.equipmentProfile || 'studio',
    avoidJoints: u.profile.avoidJoints || [],
    sportType: u.profile.sportType || clone.meta?.sportType || ''
  };
  startPlanWalkthrough(clone, options, true);
}

function startPlanWalkthrough(draftPlan, options, isExistingPlan = false) {
  const originals = {};
  (draftPlan.days || []).forEach((d, di) => {
    (d.exercises || []).forEach((ex, ei) => {
      originals[`${di}:${ei}`] = JSON.parse(JSON.stringify(ex));
    });
  });

  planWalkthrough = {
    plan: draftPlan,
    options,
    isExistingPlan,
    step: -1, // -1 = Intro/Übersicht, 0..N-1 = Übungen, N = Abschluss
    tab: 'why', // 'why' | 'howto' | 'alts'
    originals,
    swappedKeys: {},
    previewAltId: null
  };
  renderPlanWalkthroughModal();
}

function getWalkthroughFlatSteps() {
  if (!planWalkthrough?.plan?.days) return [];
  const flat = [];
  planWalkthrough.plan.days.forEach((d, di) => {
    (d.exercises || []).forEach((ex, ei) => {
      flat.push({ dayIdx: di, exIdx: ei, dayName: d.name, ex });
    });
  });
  return flat;
}

function wtGoToStep(stepIdx) {
  if (!planWalkthrough) return;
  const flat = getWalkthroughFlatSteps();
  planWalkthrough.step = Math.max(-1, Math.min(flat.length, stepIdx));
  planWalkthrough.tab = 'why';
  planWalkthrough.previewAltId = null;
  renderPlanWalkthroughModal();
  const modal = document.getElementById('modalContent');
  if (modal) modal.scrollTop = 0;
}

function wtSetTab(tab) {
  if (!planWalkthrough) return;
  planWalkthrough.tab = tab;
  planWalkthrough.previewAltId = null;
  renderPlanWalkthroughModal();
}

function wtSetPlanName(val) {
  if (!planWalkthrough?.plan) return;
  const clean = String(val || '').trim();
  if (clean) planWalkthrough.plan.name = clean;
}

function wtJumpToDay(dayIdx) {
  const flat = getWalkthroughFlatSteps();
  const target = flat.findIndex((s) => s.dayIdx === dayIdx);
  if (target >= 0) wtGoToStep(target);
}

function wtToggleAltPreview(altDbId) {
  if (!planWalkthrough) return;
  planWalkthrough.previewAltId = (planWalkthrough.previewAltId === altDbId) ? null : altDbId;
  renderPlanWalkthroughModal();
}

function wtSwapCurrentExercise(newDbId) {
  if (!planWalkthrough) return;
  const flat = getWalkthroughFlatSteps();
  const cur = flat[planWalkthrough.step];
  if (!cur) return;
  const u = getActiveUser();
  const updated = swapExerciseInDraftPlan(
    planWalkthrough.plan, cur.dayIdx, cur.exIdx, newDbId, planWalkthrough.options, u.profile
  );
  if (!updated) return;
  planWalkthrough.swappedKeys[`${cur.dayIdx}:${cur.exIdx}`] = true;
  planWalkthrough.previewAltId = null;
  renderPlanWalkthroughModal();
  showToast(`Getauscht auf: ${updated.name}`);
}

function wtRestoreOriginalExercise() {
  if (!planWalkthrough) return;
  const flat = getWalkthroughFlatSteps();
  const cur = flat[planWalkthrough.step];
  if (!cur) return;
  const key = `${cur.dayIdx}:${cur.exIdx}`;
  const orig = planWalkthrough.originals[key];
  if (!orig) return;
  planWalkthrough.plan.days[cur.dayIdx].exercises[cur.exIdx] = JSON.parse(JSON.stringify(orig));
  delete planWalkthrough.swappedKeys[key];
  planWalkthrough.previewAltId = null;
  renderPlanWalkthroughModal();
  showToast(`Original wiederhergestellt: ${orig.name}`);
}

function wtAdjustCurrentField(field, delta) {
  if (!planWalkthrough) return;
  const flat = getWalkthroughFlatSteps();
  const cur = flat[planWalkthrough.step];
  if (!cur) return;
  const ex = planWalkthrough.plan.days[cur.dayIdx].exercises[cur.exIdx];
  if (!ex) return;
  if (field === 'sets') ex.sets = Math.max(1, Math.min(8, (Number(ex.sets) || 3) + delta));
  if (field === 'reps') ex.reps = Math.max(1, Math.min(60, (Number(ex.reps) || 10) + delta));
  renderPlanWalkthroughModal();
}

function wtRemoveCurrentExercise() {
  if (!planWalkthrough) return;
  const flat = getWalkthroughFlatSteps();
  const cur = flat[planWalkthrough.step];
  if (!cur) return;
  const day = planWalkthrough.plan.days[cur.dayIdx];
  if (!day || day.exercises.length <= 1) {
    showToast('Mindestens 1 Übung sollte pro Tag bleiben – nutze lieber „Tauschen“.');
    return;
  }
  const removedName = day.exercises[cur.exIdx].name;
  day.exercises.splice(cur.exIdx, 1);
  // Rebuild original keys safely after removal
  const newFlat = getWalkthroughFlatSteps();
  if (planWalkthrough.step >= newFlat.length) planWalkthrough.step = newFlat.length;
  planWalkthrough.previewAltId = null;
  renderPlanWalkthroughModal();
  showToast(`„${removedName}“ entfernt`);
}

function wtFinishAndSave() {
  if (!planWalkthrough) return;
  const u = getActiveUser();
  u.plan = planWalkthrough.plan;
  u.activeSession = null;
  const swappedCount = Object.keys(planWalkthrough.swappedKeys).length;
  planWalkthrough = null;
  saveState();
  closeModal();
  switchTab('plan');
  showToast(swappedCount > 0
    ? `Plan übernommen (${swappedCount} Übung${swappedCount > 1 ? 'en' : ''} angepasst)!`
    : 'Plan übernommen!');
}

function renderPlanWalkthroughModal() {
  if (!planWalkthrough) return;
  const u = getActiveUser();
  const plan = planWalkthrough.plan;
  const flat = getWalkthroughFlatSteps();
  const total = flat.length;
  const step = planWalkthrough.step;

  // --- INTRO: SPLIT & WOCHENPLAN ---
  if (step < 0) {
    const totalSets = plan.days.reduce((sum, d) => sum + d.exercises.reduce((a, e) => a + (Number(e.sets) || 0), 0), 0);
    const schedHtml = WEEKDAYS.map((w) => {
      const entry = plan.schedule?.[w.idx] || { type: 'rest' };
      const dayObj = entry.type === 'day' ? plan.days.find((d) => d.id === entry.dayId) : null;
      const pill = dayObj
        ? `<span class="badge badge-accent">${w.short}: ${esc(dayObj.name)}</span>`
        : (entry.type === 'sport'
            ? `<span class="badge badge-sky">${w.short}: ${esc(entry.label || 'Sport')}</span>`
            : `<span class="badge">${w.short}: Frei</span>`);
      return pill;
    }).join('');

    openModal(`
      <div class="row-between" style="margin-bottom:6px;">
        <span class="badge badge-accent">🧭 Ausführlicher Plan-Durchgang</span>
        <button class="btn btn-xs btn-ghost" onclick="closeModal()">✕</button>
      </div>
      <h3 style="margin:0 0 8px;font-size:1.15rem;">${esc(plan.name)}</h3>

      ${plan.meta?.splitReason ? `
        <div class="guide-section">
          <div class="guide-section-title">Warum dieser Split?</div>
          <div>${esc(plan.meta.splitReason)}</div>
          ${plan.meta.sportRationale ? `<div style="margin-top:6px;"><strong>Sport-Puffer:</strong> ${esc(plan.meta.sportRationale)}</div>` : ''}
        </div>
      ` : ''}

      <div class="guide-section">
        <div class="guide-section-title">Wochenplan</div>
        <div class="row" style="gap:5px;margin-top:4px;">${schedHtml}</div>
      </div>

      <div class="guide-section">
        <div class="guide-section-title">${plan.days.length} Trainingstage · ${total} Übungen · ${totalSets} Sätze/Woche</div>
        <div style="display:flex;flex-direction:column;gap:6px;margin-top:6px;">
          ${plan.days.map((d, di) => `
            <button class="wt-alt-card" style="width:100%;cursor:pointer;text-align:left;" onclick="wtJumpToDay(${di})">
              <div>
                <div style="font-weight:750;font-size:0.9rem;">Tag ${di + 1}: ${esc(d.name)}</div>
                <div class="small muted">${d.exercises.length} Übungen · ${d.exercises.reduce((a, e) => a + (Number(e.sets) || 0), 0)} Sätze</div>
              </div>
              <span class="badge badge-accent">Ansehen ›</span>
            </button>
          `).join('')}
        </div>
      </div>

      <div class="wt-footer">
        ${planWalkthrough.isExistingPlan
          ? `<button class="btn btn-sm" onclick="closeModal()">Abbrechen</button>`
          : `<button class="btn btn-sm" onclick="openAssistantModal(true)">← Zurück</button>`}
        <div class="row" style="gap:6px;">
          <button class="btn btn-sm" onclick="wtFinishAndSave()">Direkt speichern</button>
          <button class="btn btn-sm btn-primary" onclick="wtGoToStep(0)">▶ Tag 1 starten</button>
        </div>
      </div>
    `);
    return;
  }

  // --- ABSCHLUSS-ÜBERSICHT ---
  if (step >= total) {
    const swappedCount = Object.keys(planWalkthrough.swappedKeys).length;
    const totalSets = plan.days.reduce((sum, d) => sum + d.exercises.reduce((a, e) => a + (Number(e.sets) || 0), 0), 0);

    openModal(`
      <div class="row-between" style="margin-bottom:6px;">
        <span class="badge badge-ok">✓ Durchgang abgeschlossen</span>
        <button class="btn btn-xs btn-ghost" onclick="closeModal()">✕</button>
      </div>
      <h3 style="margin:0 0 8px;">Plan fertigstellen & benennen</h3>
      <div class="row" style="gap:6px;margin-bottom:10px;">
        <span class="badge">${plan.days.length} Tage</span>
        <span class="badge">${total} Übungen</span>
        <span class="badge">${totalSets} Sätze/Woche</span>
        ${swappedCount ? `<span class="badge badge-accent">${swappedCount} getauscht</span>` : ''}
      </div>

      <label class="field-label">Plan-Name (optional anpassen)</label>
      <input id="wtPlanNameInput" value="${esc(plan.name)}" placeholder="z. B. Mein Trainingsplan" oninput="wtSetPlanName(this.value)" style="margin-bottom:12px;" />

      ${plan.days.map((d, di) => `
        <div class="guide-section">
          <div class="row-between" style="margin-bottom:5px;">
            <strong style="font-size:0.9rem;">Tag ${di + 1}: ${esc(d.name)}</strong>
            <button class="btn btn-xs btn-ghost" onclick="wtJumpToDay(${di})">Bearbeiten</button>
          </div>
          <ol class="guide-steps" style="font-size:0.82rem;">
            ${d.exercises.map((ex) => `<li><strong>${esc(ex.name)}</strong> <span class="muted">(${ex.sets} × ${ex.reps})</span></li>`).join('')}
          </ol>
        </div>
      `).join('')}

      <div class="wt-footer">
        <button class="btn btn-sm" onclick="wtGoToStep(${Math.max(0, total - 1)})">← Zurück</button>
        <button class="btn btn-ok" onclick="wtFinishAndSave()">✓ Plan jetzt übernehmen</button>
      </div>
    `);
    return;
  }

  // --- ÜBUNGS-SCHRITT (JEDER TAG, JEDE ÜBUNG) ---
  const cur = flat[step];
  const day = plan.days[cur.dayIdx];
  const ex = cur.ex;
  const pct = Math.round(((step + 1) / Math.max(1, total)) * 100);
  const guide = getExerciseGuide(ex);
  const explain = explainPlannedExercise(plan, cur.dayIdx, cur.exIdx, planWalkthrough.options, u.profile);
  const dayDbIds = day.exercises.map((e) => e.dbId || resolveDbExercise(e)?.id).filter(Boolean);
  const alts = getWalkthroughAlternatives(ex, {
    equipmentProfile: planWalkthrough.options.equipmentProfile,
    avoidJoints: planWalkthrough.options.avoidJoints,
    dayExerciseDbIds: dayDbIds
  });
  const isSwapped = Boolean(planWalkthrough.swappedKeys[`${cur.dayIdx}:${cur.exIdx}`]);
  const previewGuide = planWalkthrough.previewAltId ? getExerciseGuide(planWalkthrough.previewAltId) : null;

  openModal(`
    <div class="row-between" style="margin-bottom:4px;">
      <span class="badge badge-accent">Tag ${cur.dayIdx + 1}/${plan.days.length}: ${esc(day.name)} · Übung ${cur.exIdx + 1}/${day.exercises.length}</span>
      <div class="row" style="gap:4px;">
        <button class="btn btn-xs btn-ghost" onclick="wtFinishAndSave()">Fertig</button>
        <button class="btn btn-xs btn-ghost" onclick="closeModal()">✕</button>
      </div>
    </div>

    <div class="progress-wrap" style="margin-top:4px;margin-bottom:8px;">
      <div class="progress-bar" style="width:${pct}%"></div>
    </div>

    <div class="wt-day-tabs">
      <button class="wt-day-tab" onclick="wtGoToStep(-1)">Übersicht</button>
      ${plan.days.map((d, di) => `<button class="wt-day-tab ${di === cur.dayIdx ? 'active' : ''}" onclick="wtJumpToDay(${di})">${esc(d.name)}</button>`).join('')}
    </div>

    <div class="row-between" style="align-items:flex-start;margin-bottom:4px;">
      <div>
        <h3 style="margin:0;font-size:1.12rem;">${cur.exIdx + 1}. ${esc(ex.name)}</h3>
        <div class="row" style="gap:5px;margin-top:5px;">
          ${guide.equipment ? `<span class="badge">${esc(guide.equipment)}</span>` : ''}
          ${guide.skillLabel ? `<span class="badge ${guide.skillLabel === 'Einsteigerfreundlich' ? 'badge-ok' : ''}">${esc(guide.skillLabel)}</span>` : ''}
          ${guide.lengthenedBias ? '<span class="badge badge-accent">Dehnungsreiz</span>' : ''}
          ${isSwapped ? '<span class="badge badge-sky">Getauscht ✓</span>' : ''}
        </div>
      </div>
      ${isSwapped ? `<button class="btn btn-xs" onclick="wtRestoreOriginalExercise()">↩ Original</button>` : ''}
    </div>

    <div class="guide-visual">${guide.illustrationSvg}</div>

    <div class="wt-dosage-bar">
      <div class="wt-dosage-item">
        <div class="wt-dosage-label">Sätze</div>
        <div class="wt-mini-step">
          <button onclick="wtAdjustCurrentField('sets', -1)">−</button>
          <span class="wt-dosage-val">${ex.sets}</span>
          <button onclick="wtAdjustCurrentField('sets', 1)">+</button>
        </div>
      </div>
      <div class="wt-dosage-item">
        <div class="wt-dosage-label">Ziel-Wdh.</div>
        <div class="wt-mini-step">
          <button onclick="wtAdjustCurrentField('reps', -1)">−</button>
          <span class="wt-dosage-val">${ex.reps}</span>
          <button onclick="wtAdjustCurrentField('reps', 1)">+</button>
        </div>
      </div>
      <div class="wt-dosage-item">
        <div class="wt-dosage-label">Pause</div>
        <div class="wt-dosage-val" style="margin-top:4px;">~${explain.dosage.restSec}s</div>
      </div>
    </div>

    <div class="wt-seg-tabs">
      <button class="wt-seg-btn ${planWalkthrough.tab === 'why' ? 'active' : ''}" onclick="wtSetTab('why')">Warum & Muskeln</button>
      <button class="wt-seg-btn ${planWalkthrough.tab === 'howto' ? 'active' : ''}" onclick="wtSetTab('howto')">Ausführung</button>
      <button class="wt-seg-btn ${planWalkthrough.tab === 'alts' ? 'active' : ''}" onclick="wtSetTab('alts')">Alternativen (${alts.length})</button>
    </div>

    ${planWalkthrough.tab === 'why' ? `
      <div class="guide-section" style="border-left:3px solid var(--accent);">
        <div class="guide-section-title">Warum hier? (${esc(explain.orderTitle)})</div>
        <div>${esc(explain.orderReason)}</div>
        <ul class="wt-reason-list">
          ${explain.selectionReasons.map((r) => `<li>${esc(r)}</li>`).join('')}
        </ul>
        <div class="small muted" style="margin-top:6px;">
          <strong>RIR & Tempo:</strong> ${esc(explain.dosage.rirText)} · ${esc(explain.dosage.tempoText)}
        </div>
      </div>

      <div class="guide-muscle-box">
        <div>${guide.muscleMapSvg}</div>
        <div style="font-size:0.82rem;display:flex;flex-direction:column;gap:6px;">
          <div>
            <div style="font-weight:800;font-size:0.74rem;color:var(--muted);text-transform:uppercase;margin-bottom:2px;">
              <span class="legend-dot" style="background:var(--accent);"></span>Hauptmuskel
            </div>
            <div style="font-weight:700;">${esc(guide.primaryLabels.join(', '))}</div>
          </div>
          ${guide.secondaryLabels.length ? `
            <div>
              <div style="font-weight:800;font-size:0.74rem;color:var(--muted);text-transform:uppercase;margin-bottom:2px;">
                <span class="legend-dot" style="background:var(--sky);"></span>Mittrainiert
              </div>
              <div>${esc(guide.secondaryLabels.join(', '))}</div>
            </div>
          ` : ''}
        </div>
      </div>
    ` : ''}

    ${planWalkthrough.tab === 'howto' ? `
      <div class="guide-section">
        <div class="guide-section-title">1. Startposition (Setup)</div>
        <div>${esc(guide.setup)}</div>
      </div>
      <div class="guide-section">
        <div class="guide-section-title">2. Ausführung</div>
        <ol class="guide-steps">
          ${guide.steps.map((s) => `<li>${esc(s)}</li>`).join('')}
        </ol>
      </div>
      <div class="guide-section" style="border-left:3px solid var(--warn);">
        <div class="guide-section-title">Häufige Fehler vermeiden</div>
        <ul class="guide-mistakes">
          ${guide.mistakes.map((m) => `<li>${esc(m)}</li>`).join('')}
        </ul>
      </div>
    ` : ''}

    ${planWalkthrough.tab === 'alts' ? `
      <div class="guide-section">
        <div class="row-between" style="margin-bottom:6px;">
          <div class="guide-section-title" style="margin:0;">Magst du sie nicht? Tauschen</div>
          ${day.exercises.length > 1 ? `<button class="btn btn-xs btn-danger" onclick="wtRemoveCurrentExercise()">Übung streichen</button>` : ''}
        </div>
        ${alts.length ? alts.map((a) => `
          <div class="wt-alt-card">
            <div style="min-width:0;flex:1;">
              <div style="font-weight:750;font-size:0.86rem;">
                ${esc(a.name)}
                ${a.isJointSafe && (planWalkthrough.options.avoidJoints || []).length ? '<span class="badge badge-ok" style="font-size:0.62rem;padding:1px 5px;">Schont Gelenk</span>' : ''}
              </div>
              <div class="small muted">${esc(a.equipment)}${a.lengthenedBias ? ' · Dehnungsreiz' : ''}${!a.fitsEquip ? ' · Anderes Equipment' : ''}</div>
            </div>
            <div class="row" style="gap:4px;flex-shrink:0;">
              <button class="btn btn-xs btn-guide" onclick="wtToggleAltPreview('${a.id}')">${planWalkthrough.previewAltId === a.id ? 'Schließen' : 'ⓘ Bild'}</button>
              <button class="btn btn-xs btn-primary" onclick="wtSwapCurrentExercise('${a.id}')">Tauschen</button>
            </div>
          </div>
          ${previewGuide && planWalkthrough.previewAltId === a.id ? `
            <div class="wt-alt-preview">
              ${previewGuide.illustrationSvg}
              <div class="small" style="margin-top:6px;"><strong>Setup:</strong> ${esc(previewGuide.setup)}</div>
              <div class="row" style="justify-content:flex-end;margin-top:8px;">
                <button class="btn btn-xs btn-primary" onclick="wtSwapCurrentExercise('${a.id}')">✓ Diese Übung übernehmen</button>
              </div>
            </div>
          ` : ''}
        `).join('') : `<div class="small muted">Keine weiteren Alternativen im gleichen Bewegungsmuster verfügbar.</div>`}
      </div>
    ` : ''}

    <div class="wt-footer">
      <button class="btn btn-sm" onclick="wtGoToStep(${step - 1})">← Zurück</button>
      <span class="small muted" style="font-weight:750;">${step + 1} / ${total}</span>
      <button class="btn btn-sm btn-primary" onclick="wtGoToStep(${step + 1})">${step + 1 < total ? 'Nächste Übung →' : 'Abschließen →'}</button>
    </div>
  `);
}

function startBlankPlan() {
  openModal(`
    <h3 style="margin:0 0 10px;">Neuen Plan anlegen</h3>
    <label class="field-label">Plan-Name</label>
    <input id="blankPlanName" value="Mein Trainingsplan" placeholder="z. B. Push / Pull / Beine" style="margin-bottom:10px;" />
    <label class="field-label">Name des ersten Trainingstags</label>
    <input id="blankDayName" value="Tag 1" placeholder="z. B. Ganzkörper oder Push" onkeydown="if(event.key==='Enter'){event.preventDefault();confirmBlankPlan();}" style="margin-bottom:14px;" />
    <div class="row" style="justify-content:flex-end;">
      <button class="btn" onclick="closeModal()">Abbrechen</button>
      <button class="btn btn-primary" onclick="confirmBlankPlan()">Plan erstellen</button>
    </div>
  `);
  setTimeout(() => {
    const inp = document.getElementById('blankPlanName');
    if (inp) { inp.focus(); inp.select(); }
  }, 30);
}

function confirmBlankPlan() {
  const u = getActiveUser();
  const planName = (document.getElementById('blankPlanName')?.value || '').trim() || 'Mein Trainingsplan';
  const dayName = (document.getElementById('blankDayName')?.value || '').trim() || 'Tag 1';
  const d1 = { id: uid('day'), name: dayName, exercises: [] };
  const schedule = {};
  WEEKDAYS.forEach((w) => { schedule[w.idx] = { type: 'rest' }; });
  schedule[1] = { type: 'day', dayId: d1.id };
  u.plan = { id: uid('plan'), name: planName, days: [d1], schedule };
  u.activeSession = null;
  saveState();
  closeModal();
  switchTab('plan');
  showToast(`Plan „${planName}“ angelegt!`);
}

async function handleJsonFile(event) {
  const file = event.target.files?.[0];
  event.target.value = '';
  if (!file) return;
  try {
    const parsed = JSON.parse(await file.text());
    if (parsed.kind === 'full-backup' && parsed.data) {
      const u = getActiveUser();
      const restoredProfile = defaultUserProfile(parsed.data.profile || {
        level: parsed.data.settings?.level || 'fortgeschritten',
        goal: parsed.data.settings?.goal || 'hypertrophie',
        sportType: parsed.data.settings?.sportType || ''
      });
      u.profile = restoredProfile;
      u.isCustomProfile = typeof parsed.data.isCustomProfile === 'boolean'
        ? parsed.data.isCustomProfile
        : hasCustomProfileValues(restoredProfile);
      u.customExercises = Array.isArray(parsed.data.customExercises) ? parsed.data.customExercises : [];
      syncActiveCustomExercises();
      u.plan = enrichPlanExercises(parsed.data.plan || null);
      u.logs = Array.isArray(parsed.data.logs) ? parsed.data.logs : [];
      u.settings = { ...defaultSettings(), ...(parsed.data.settings || {}) };
      u.activeSession = null;
      saveState();
      render();
      showToast('Voll-Backup wiederhergestellt!');
    } else if (parsed.kind === 'plan-template' && parsed.plan) {
      const u = getActiveUser();
      u.plan = enrichPlanExercises(parsed.plan);
      u.activeSession = null;
      saveState();
      switchTab('plan');
      showToast('Plan-Vorlage importiert!');
    } else {
      showToast('Unbekanntes JSON-Format.');
    }
  } catch (e) {
    showToast('JSON-Datei konnte nicht gelesen werden.');
  }
}

function openEditExerciseModal(dayId, exId, prefillDbId = null) {
  const u = getActiveUser();
  const day = u?.plan?.days.find((d) => d.id === dayId);
  if (!day) return;
  let ex = exId ? day.exercises.find((e) => e.id === exId) : {
    id: null, dbId: null, name: '', muscle: 'Brust', weight: '', weightType: '', equipment: '',
    sets: 3, reps: 10, topSetNote: '', note: '', cue: '', maxedOut: false
  };
  if (prefillDbId) {
    const picked = findExerciseById(prefillDbId);
    if (picked) {
      ex = {
        ...ex,
        dbId: picked.id,
        name: picked.name,
        muscle: picked.uiGroup || ex.muscle,
        weightType: picked.defaultWeightType || ex.weightType,
        equipment: picked.equipment || ex.equipment,
        cue: picked.cue || ex.cue,
        reps: picked.defaultReps || (picked.defaultRepRange ? Math.round((picked.defaultRepRange[0] + picked.defaultRepRange[1]) / 2) : ex.reps)
      };
    }
  }

  openModal(`
    <div class="row-between" style="margin-bottom:8px;">
      <h3 style="margin:0;">${exId ? 'Übung bearbeiten' : 'Neue Übung'} (${esc(day.name)})</h3>
      <button class="btn btn-xs btn-guide" onclick="openEditorExGuide()">ⓘ Anleitung</button>
    </div>

    <input type="hidden" id="exDbPicker" value="${esc(ex.dbId || '')}" />
    <div class="grid-2" style="margin-bottom:10px;">
      <button class="btn btn-sm btn-primary" onclick="openExercisePickerModal({ mode: 'planEditor', dayId: '${dayId}', exId: '${exId || ''}' })">🔍 Übung suchen</button>
      <button class="btn btn-sm" onclick="openCustomExerciseModal(null, { mode: 'planEditor', dayId: '${dayId}', exId: '${exId || ''}' })">+ Eigene Übung</button>
    </div>

    <label class="field-label">Übungsname</label>
    <input id="exName" value="${esc(ex.name)}" placeholder="z. B. Brustpresse-Maschine" style="margin-bottom:8px;" />

    <label class="field-label">Muskelgruppe</label>
    <select id="exMuscle" style="margin-bottom:8px;">
      ${MUSCLE_GROUPS.map((m) => `<option value="${esc(m)}" ${m === ex.muscle ? 'selected' : ''}>${esc(m)}</option>`).join('')}
    </select>

    <div class="grid-3" style="margin-bottom:8px;">
      <div><label class="field-label">Gewicht</label><input id="exWeight" type="number" step="0.5" placeholder="?" value="${ex.weight === null || ex.weight === undefined ? '' : ex.weight}" /></div>
      <div><label class="field-label">Sätze</label><input id="exSets" type="number" min="1" max="15" value="${ex.sets || 3}" /></div>
      <div><label class="field-label">Wdh.</label><input id="exReps" type="number" min="1" max="120" value="${ex.reps || 10}" /></div>
    </div>

    <div class="grid-2" style="margin-bottom:8px;">
      <div>
        <label class="field-label">Gewichtsart (optional)</label>
        <select id="exWeightType">
          ${WEIGHT_TYPES.map((w) => `<option value="${w.id}" ${w.id === (ex.weightType || '') ? 'selected' : ''}>${esc(w.label)}</option>`).join('')}
        </select>
      </div>
      <div>
        <label class="field-label">Geräteart (optional)</label>
        <select id="exEquip">
          ${EQUIP_TYPES.map((eq) => `<option value="${eq.id}" ${eq.id === (ex.equipment || '') ? 'selected' : ''}>${esc(eq.label)}</option>`).join('')}
        </select>
      </div>
    </div>

    <label class="field-label">Top-Satz / Alt-Wert (optional)</label>
    <input id="exTop" value="${esc(ex.topSetNote || '')}" placeholder="z. B. 60 kg × 6–8 (Top-Satz)" style="margin-bottom:8px;" />

    <label class="field-label">Notiz (optional)</label>
    <input id="exNote" value="${esc(ex.note || '')}" placeholder="z. B. Ellbogen ~45°, langsam absenken" style="margin-bottom:8px;" />

    <label class="field-label">Technik-Cue (optional)</label>
    <input id="exCue" value="${esc(ex.cue || '')}" placeholder="Kurzer Ausführungshinweis im Training" style="margin-bottom:8px;" />

    <label class="checkbox-row" style="border:none;">
      <input type="checkbox" id="exMaxed" ${ex.maxedOut ? 'checked' : ''} />
      <span class="small"><strong>Gerät am Maximalgewicht</strong> (aktiviert spezielle Progressions-Tipps)</span>
    </label>

    <div class="row-between" style="margin-top:12px;">
      ${exId ? `<button class="btn btn-danger btn-sm" onclick="deleteExercise('${dayId}','${exId}')">Löschen</button>` : '<span></span>'}
      <div class="row" style="gap:6px;">
        <button class="btn" onclick="closeModal()">Abbrechen</button>
        <button class="btn btn-primary" onclick="saveExerciseModal('${dayId}','${exId || ''}')">Speichern</button>
      </div>
    </div>
  `);
}

function fillFromDbPicker(dbId) {
  const dbEx = findExerciseById(dbId);
  if (!dbEx) return;
  document.getElementById('exName').value = dbEx.name;
  document.getElementById('exMuscle').value = dbEx.uiGroup;
  document.getElementById('exWeightType').value = dbEx.defaultWeightType || '';
  document.getElementById('exEquip').value = dbEx.equipment || '';
  document.getElementById('exCue').value = dbEx.cue || '';
  if (dbEx.defaultRepRange) {
    document.getElementById('exReps').value = Math.round((dbEx.defaultRepRange[0] + dbEx.defaultRepRange[1]) / 2);
  }
}

function saveExerciseModal(dayId, exId) {
  const day = getActiveUser()?.plan?.days.find((d) => d.id === dayId);
  if (!day) return;
  const name = document.getElementById('exName').value.trim();
  if (!name) { showToast('Bitte einen Übungsnamen eingeben.'); return; }
  const wRaw = document.getElementById('exWeight').value.trim();
  const pickedDbId = document.getElementById('exDbPicker')?.value || matchExerciseByName(name)?.exercise?.id || null;
  const payload = {
    id: exId || uid('ex'),
    dbId: pickedDbId,
    name,
    muscle: document.getElementById('exMuscle').value,
    weight: wRaw === '' ? null : Number(wRaw),
    sets: Math.max(1, Number(document.getElementById('exSets').value) || 3),
    reps: Math.max(1, Number(document.getElementById('exReps').value) || 10),
    weightType: document.getElementById('exWeightType').value,
    equipment: document.getElementById('exEquip').value,
    topSetNote: document.getElementById('exTop').value.trim(),
    note: document.getElementById('exNote').value.trim(),
    cue: document.getElementById('exCue').value.trim(),
    maxedOut: document.getElementById('exMaxed').checked
  };
  if (exId) {
    const idx = day.exercises.findIndex((e) => e.id === exId);
    if (idx >= 0) day.exercises[idx] = payload;
  } else {
    day.exercises.push(payload);
  }
  saveState();
  closeModal();
  render();
  showToast('Übung gespeichert');
}

function deleteExercise(dayId, exId) {
  const day = getActiveUser()?.plan?.days.find((d) => d.id === dayId);
  if (!day) return;
  day.exercises = day.exercises.filter((e) => e.id !== exId);
  saveState();
  closeModal();
  render();
  showToast('Übung gelöscht');
}

function movePlanEx(dayId, idx, dir) {
  const day = getActiveUser()?.plan?.days.find((d) => d.id === dayId);
  if (!day) return;
  const to = idx + dir;
  if (to < 0 || to >= day.exercises.length) return;
  [day.exercises[idx], day.exercises[to]] = [day.exercises[to], day.exercises[idx]];
  saveState();
  render();
}

function openAddSessionExModal(prefillDbId = null) {
  const picked = prefillDbId ? findExerciseById(prefillDbId) : null;
  const defReps = picked ? (picked.defaultReps || (picked.defaultRepRange ? Math.round((picked.defaultRepRange[0] + picked.defaultRepRange[1]) / 2) : 12)) : 12;
  openModal(`
    <h3 style="margin:0 0 8px;">Übung für heute hinzufügen</h3>
    <div class="grid-2" style="margin-bottom:10px;">
      <button class="btn btn-sm btn-primary" onclick="openExercisePickerModal({ mode: 'sessionAdd' })">🔍 Übung suchen</button>
      <button class="btn btn-sm" onclick="openCustomExerciseModal(null, { mode: 'sessionAdd' })">+ Eigene Übung</button>
    </div>
    <label class="field-label">Übungsname</label>
    <input id="sessExName" value="${esc(picked?.name || '')}" placeholder="z. B. Face Pulls" style="margin-bottom:8px;" />
    <div class="grid-3" style="margin-bottom:10px;">
      <div><label class="field-label">Gewicht</label><input id="sessExW" type="number" step="0.5" placeholder="?" /></div>
      <div><label class="field-label">Sätze</label><input id="sessExS" type="number" value="3" /></div>
      <div><label class="field-label">Wdh.</label><input id="sessExR" type="number" value="${defReps}" /></div>
    </div>
    <div class="row" style="justify-content:flex-end;">
      <button class="btn" onclick="closeModal()">Abbrechen</button>
      <button class="btn btn-primary" onclick="confirmAddSessionEx()">Hinzufügen</button>
    </div>
  `);
}

function openExerciseCatalogModal() {
  openExercisePickerModal({ mode: 'catalog' });
}

function openExercisePickerModal(context = { mode: 'catalog' }) {
  exPickerState = {
    context,
    query: '',
    group: 'Alle',
    equip: 'Alle'
  };
  const titleMap = {
    catalog: '📚 Übungskatalog',
    planEditor: '🔍 Übung auswählen',
    sessionAdd: '🔍 Übung für heute wählen'
  };
  const chips = ['Alle', 'Eigene', ...MUSCLE_GROUPS.filter((m) => m !== 'Ganzkörper / Sonstiges')];

  openModal(`
    <div class="row-between" style="margin-bottom:8px;">
      <h3 style="margin:0;">${titleMap[context.mode] || '🔍 Übung suchen'}</h3>
      <div class="row" style="gap:4px;">
        <button class="btn btn-xs btn-primary" onclick="openCustomFromPicker()">+ Eigene</button>
        <button class="btn btn-xs btn-ghost" onclick="closeModal()">✕</button>
      </div>
    </div>

    <input id="exPickerSearch" type="search" placeholder="Suche nach Name, Muskel oder Gerät …" oninput="updateExPickerSearch(this.value)" style="margin-bottom:8px;" />

    <div class="ex-chip-row" id="exPickerChips">
      ${chips.map((g) => `<button class="ex-chip ${g === 'Alle' ? 'active' : ''}" onclick="setExPickerGroup('${esc(g)}')">${esc(g)}</button>`).join('')}
    </div>

    <div class="row-between" style="margin-bottom:6px;">
      <span class="small muted" id="exPickerCount"></span>
      <select id="exPickerEquip" style="width:auto;min-height:28px;padding:3px 8px;font-size:0.76rem;" onchange="setExPickerEquip(this.value)">
        <option value="Alle">Alle Geräte</option>
        <option value="Maschine">Maschine</option>
        <option value="Kabel">Kabelzug</option>
        <option value="Freihantel">Freihantel</option>
        <option value="Körpergewicht">Körpergewicht</option>
      </select>
    </div>

    <div class="ex-picker-list" id="exPickerList"></div>

    <div class="row-between" style="margin-top:10px;">
      ${context.mode === 'planEditor'
        ? `<button class="btn btn-sm" onclick="openEditExerciseModal('${context.dayId}', '${context.exId || ''}')">← Zurück</button>`
        : (context.mode === 'sessionAdd'
            ? `<button class="btn btn-sm" onclick="openAddSessionExModal()">← Zurück</button>`
            : '<span></span>')}
      <button class="btn btn-sm" onclick="closeModal()">Schließen</button>
    </div>
  `);
  renderExPickerList();
  setTimeout(() => document.getElementById('exPickerSearch')?.focus(), 40);
}

function updateExPickerSearch(val) {
  if (!exPickerState) return;
  exPickerState.query = String(val || '');
  renderExPickerList();
}

function setExPickerGroup(group) {
  if (!exPickerState) return;
  exPickerState.group = group;
  document.querySelectorAll('#exPickerChips .ex-chip').forEach((btn) => {
    btn.classList.toggle('active', btn.textContent === group);
  });
  renderExPickerList();
}

function setExPickerEquip(equip) {
  if (!exPickerState) return;
  exPickerState.equip = equip;
  renderExPickerList();
}

function renderExPickerList() {
  if (!exPickerState) return;
  const listEl = document.getElementById('exPickerList');
  const countEl = document.getElementById('exPickerCount');
  if (!listEl) return;

  const q = exPickerState.query.trim().toLowerCase();
  const grp = exPickerState.group;
  const eq = exPickerState.equip;
  const isCatalog = exPickerState.context.mode === 'catalog';

  const all = getAllExercises();
  const filtered = all.filter((ex) => {
    if (grp === 'Eigene' && !ex.isCustom) return false;
    if (grp !== 'Alle' && grp !== 'Eigene' && ex.uiGroup !== grp) return false;
    if (eq !== 'Alle' && ex.equipment !== eq) return false;
    if (!q) return true;
    const hay = `${ex.name} ${ex.uiGroup} ${ex.equipment} ${(ex.aliases || []).join(' ')} ${ex.cue || ''}`.toLowerCase();
    return hay.includes(q);
  });

  if (countEl) {
    countEl.textContent = `${filtered.length} Übung${filtered.length === 1 ? '' : 'en'} gefunden`;
  }

  if (!filtered.length) {
    listEl.innerHTML = `
      <div class="alert alert-info" style="margin-bottom:4px;">
        Keine passende Übung gefunden${q ? ` für „${esc(exPickerState.query.trim())}“` : ''}.
      </div>
      <button class="btn btn-primary btn-sm btn-block" onclick="openCustomFromPicker()">
        + ${q ? `„${esc(exPickerState.query.trim())}“ als eigene Übung anlegen` : 'Eigene Übung anlegen'}
      </button>
    `;
    return;
  }

  listEl.innerHTML = filtered.map((ex) => `
    <div class="ex-picker-item">
      <div style="min-width:0;flex:1;${isCatalog ? '' : 'cursor:pointer;'}" ${isCatalog ? '' : `onclick="selectExerciseFromPicker('${ex.id}')"`}>
        <div style="font-weight:750;font-size:0.88rem;">
          ${esc(ex.name)}
          ${ex.isCustom ? '<span class="badge badge-sky" style="font-size:0.62rem;padding:1px 5px;">Eigene</span>' : ''}
        </div>
        <div class="small muted">${esc(ex.uiGroup)} · ${esc(ex.equipment)}${ex.lengthenedBias ? ' · Dehnungsreiz' : ''}</div>
      </div>
      <div class="row" style="gap:4px;flex-shrink:0;">
        <button class="btn btn-xs btn-guide" title="Anleitung & Bild" onclick="openGuideFromPicker('${ex.id}')">ⓘ</button>
        ${isCatalog
          ? (ex.isCustom ? `<button class="btn btn-xs" onclick="openCustomExerciseModal('${ex.id}', { mode: 'catalog' })">✎</button>` : '')
          : `<button class="btn btn-xs btn-primary" onclick="selectExerciseFromPicker('${ex.id}')">Wählen</button>`}
      </div>
    </div>
  `).join('');
}

function openGuideFromPicker(dbId) {
  const savedState = exPickerState ? JSON.parse(JSON.stringify(exPickerState)) : null;
  guideBackAction = () => {
    if (!savedState) return;
    openExercisePickerModal(savedState.context);
    exPickerState.query = savedState.query;
    exPickerState.group = savedState.group;
    exPickerState.equip = savedState.equip;
    const inp = document.getElementById('exPickerSearch');
    if (inp) inp.value = savedState.query;
    const eqSel = document.getElementById('exPickerEquip');
    if (eqSel) eqSel.value = savedState.equip;
    setExPickerGroup(savedState.group);
  };
  renderExerciseGuideModal(getExerciseGuide(dbId));
}

function returnFromGuide() {
  const fn = guideBackAction;
  guideBackAction = null;
  if (fn) fn();
  else closeModal();
}

function selectExerciseFromPicker(dbId) {
  if (!exPickerState) return;
  const ctx = exPickerState.context;
  exPickerState = null;
  if (ctx.mode === 'planEditor') {
    openEditExerciseModal(ctx.dayId, ctx.exId || null, dbId);
  } else if (ctx.mode === 'sessionAdd') {
    openAddSessionExModal(dbId);
  } else {
    openExerciseGuideById(dbId);
  }
}

function openCustomFromPicker() {
  const prefillName = exPickerState?.query?.trim() || '';
  const prefillGroup = (exPickerState?.group && exPickerState.group !== 'Alle' && exPickerState.group !== 'Eigene')
    ? exPickerState.group
    : 'Brust';
  const ctx = exPickerState?.context || { mode: 'catalog' };
  openCustomExerciseModal(null, ctx, prefillName, prefillGroup);
}

function openCustomExerciseModal(customId = null, returnContext = { mode: 'catalog' }, prefillName = '', prefillGroup = 'Brust') {
  const u = getActiveUser();
  const existing = customId ? (u.customExercises || []).find((e) => e.id === customId) : null;
  const item = existing || {
    id: null,
    name: prefillName || '',
    uiGroup: prefillGroup || 'Brust',
    equipment: 'Maschine',
    defaultWeightType: 'total',
    defaultReps: 10,
    customSetup: '',
    customSteps: [],
    customMistakes: [],
    cue: ''
  };
  const ctxEncoded = encodeURIComponent(JSON.stringify(returnContext || { mode: 'catalog' }));

  openModal(`
    <div class="row-between" style="margin-bottom:8px;">
      <h3 style="margin:0;">${existing ? 'Eigene Übung bearbeiten' : 'Eigene Übung anlegen'}</h3>
      <button class="btn btn-xs btn-ghost" onclick="closeModal()">✕</button>
    </div>

    <label class="field-label">Übungsname *</label>
    <input id="ceName" value="${esc(item.name)}" placeholder="z. B. Kabel-Rudern einarmig kniend" style="margin-bottom:9px;" />

    <div class="grid-2" style="margin-bottom:9px;">
      <div>
        <label class="field-label">Haupt-Muskelgruppe</label>
        <select id="ceGroup">
          ${MUSCLE_GROUPS.map((m) => `<option value="${esc(m)}" ${m === item.uiGroup ? 'selected' : ''}>${esc(m)}</option>`).join('')}
        </select>
      </div>
      <div>
        <label class="field-label">Geräteart</label>
        <select id="ceEquip">
          ${EQUIP_TYPES.filter((e) => e.id).map((eq) => `<option value="${eq.id}" ${eq.id === (item.equipment || 'Maschine') ? 'selected' : ''}>${esc(eq.label)}</option>`).join('')}
        </select>
      </div>
    </div>

    <div class="grid-2" style="margin-bottom:9px;">
      <div>
        <label class="field-label">Gewichtsart</label>
        <select id="ceWeightType">
          ${WEIGHT_TYPES.filter((w) => w.id).map((w) => `<option value="${w.id}" ${w.id === (item.defaultWeightType || 'total') ? 'selected' : ''}>${esc(w.label)}</option>`).join('')}
        </select>
      </div>
      <div>
        <label class="field-label">Standard-Wdh.</label>
        <input id="ceReps" type="number" min="1" max="120" value="${item.defaultReps || 10}" />
      </div>
    </div>

    <label class="field-label">Setup / Ausführungshinweis (optional)</label>
    <textarea id="ceSetup" rows="2" placeholder="z. B. Sitzhöhe 4, Schulterblätter stabil, langsam absenken …" style="margin-bottom:9px;">${esc(item.customSetup || item.cue || '')}</textarea>

    <label class="field-label">Typische Fehler / Notiz (optional, je Zeile 1 Punkt)</label>
    <textarea id="ceMistakes" rows="2" placeholder="z. B. Kein Schwung aus dem Rücken" style="margin-bottom:12px;">${esc((item.customMistakes || []).join('\n'))}</textarea>

    <div class="row-between">
      ${existing ? `<button class="btn btn-danger btn-sm" onclick="deleteCustomExercise('${existing.id}')">Löschen</button>` : '<span></span>'}
      <div class="row" style="gap:6px;">
        <button class="btn" onclick="closeModal()">Abbrechen</button>
        <button class="btn btn-primary" onclick="saveCustomExerciseModal('${existing?.id || ''}', '${ctxEncoded}')">${returnContext?.mode === 'catalog' ? 'Speichern' : 'Speichern & wählen'}</button>
      </div>
    </div>
  `);
  setTimeout(() => document.getElementById('ceName')?.focus(), 30);
}

function saveCustomExerciseModal(customId, ctxEncoded) {
  const name = (document.getElementById('ceName')?.value || '').trim();
  if (!name) { showToast('Bitte einen Übungsnamen eingeben.'); return; }
  const u = getActiveUser();
  if (!Array.isArray(u.customExercises)) u.customExercises = [];

  const setup = (document.getElementById('ceSetup')?.value || '').trim();
  const mistakesRaw = (document.getElementById('ceMistakes')?.value || '').trim();
  const mistakes = mistakesRaw ? mistakesRaw.split(/\r?\n/).map((s) => s.trim()).filter(Boolean) : [];

  const rec = buildCustomExerciseRecord({
    id: customId || undefined,
    name,
    uiGroup: document.getElementById('ceGroup')?.value || 'Brust',
    equipment: document.getElementById('ceEquip')?.value || 'Maschine',
    defaultWeightType: document.getElementById('ceWeightType')?.value || 'total',
    defaultReps: Number(document.getElementById('ceReps')?.value) || 10,
    cue: setup,
    customSetup: setup,
    customMistakes: mistakes
  });

  if (customId) {
    const idx = u.customExercises.findIndex((e) => e.id === customId);
    if (idx >= 0) u.customExercises[idx] = rec;
    else u.customExercises.push(rec);
  } else {
    u.customExercises.push(rec);
  }

  syncActiveCustomExercises();
  saveState();

  let ctx = { mode: 'catalog' };
  try { ctx = JSON.parse(decodeURIComponent(ctxEncoded || '')); } catch (e) {}

  showToast(`Eigene Übung „${rec.name}“ gespeichert!`);
  if (ctx.mode === 'planEditor') {
    openEditExerciseModal(ctx.dayId, ctx.exId || null, rec.id);
  } else if (ctx.mode === 'sessionAdd') {
    openAddSessionExModal(rec.id);
  } else {
    openExerciseCatalogModal();
    render();
  }
}

function deleteCustomExercise(customId) {
  const u = getActiveUser();
  const ex = (u.customExercises || []).find((e) => e.id === customId);
  if (!ex) return;
  openConfirmDialog({
    title: 'Eigene Übung löschen?',
    message: `„${ex.name}“ wirklich aus deinen eigenen Übungen entfernen? Bereits geplante Tage behalten ihren Eintrag.`,
    confirmText: 'Löschen',
    danger: true,
    onConfirm: () => {
      u.customExercises = (u.customExercises || []).filter((e) => e.id !== customId);
      syncActiveCustomExercises();
      saveState();
      render();
      openExerciseCatalogModal();
      showToast(`„${ex.name}“ gelöscht.`);
    }
  });
}

function confirmAddSessionEx() {
  const sess = getActiveUser()?.activeSession;
  const name = document.getElementById('sessExName').value.trim();
  if (!name || !sess) return;
  const wRaw = document.getElementById('sessExW').value.trim();
  const sCount = Math.max(1, Number(document.getElementById('sessExS').value) || 3);
  const reps = Math.max(1, Number(document.getElementById('sessExR').value) || 12);
  const dbEx = matchExerciseByName(name)?.exercise || null;

  sess.exercises.push({
    exId: uid('ex'), dbId: dbEx ? dbEx.id : null, name,
    muscle: dbEx ? dbEx.uiGroup : guessMuscleFallback(name),
    weightType: dbEx?.defaultWeightType || '', equipment: dbEx?.equipment || '',
    origWeight: null, origSets: sCount, origReps: reps, topSetNote: '', note: '',
    cue: dbEx?.cue || '', maxedOut: false, showCue: false,
    sets: Array.from({ length: sCount }, () => ({ weight: wRaw === '' ? '' : Number(wRaw), reps, done: false, isTopSet: false }))
  });
  sess.structureChanged = true;
  saveState();
  closeModal();
  render();
}

function openSwitchDayConfirm() {
  const days = getActiveUser()?.plan?.days || [];
  openModal(`
    <h3 style="margin:0 0 6px;">Trainingstag wechseln</h3>
    <p class="small muted">Wähle einen anderen Tag (aktueller Fortschritt wird ersetzt):</p>
    <div style="display:flex;flex-direction:column;gap:7px;margin-top:10px;">
      ${days.map((d) => `<button class="btn btn-block" onclick="closeModal();startSessionForDay('${d.id}')">${esc(d.name)} (${d.exercises.length} Üb.)</button>`).join('')}
    </div>
    <button class="btn btn-ghost btn-block" style="margin-top:8px;" onclick="closeModal()">Abbrechen</button>
  `);
}

function discardActiveSession() {
  openConfirmDialog({
    title: 'Einheit verwerfen?',
    message: 'Aktuelle Trainingseinheit wirklich abbrechen? Nicht gespeicherte Sätze gehen verloren.',
    confirmText: 'Verwerfen',
    danger: true,
    onConfirm: () => {
      const u = getActiveUser();
      u.activeSession = null;
      stopRestTimer();
      saveState();
      render();
      showToast('Einheit verworfen');
    }
  });
}

function viewLogDetails(logId) {
  const l = getActiveUser()?.logs.find((x) => x.id === logId);
  if (!l) return;
  openModal(`
    <h3 style="margin:0 0 4px;">${esc(l.dayName)} • ${l.date.slice(0, 10)}</h3>
    <div class="small muted" style="margin-bottom:10px;">Dauer: ${Math.round((l.durationSec || 0) / 60)} Min. • Volumen: ${l.totalVolume} kg${l.bodyweightAtLog ? ` • BW: ${fmtNum(l.bodyweightAtLog)} kg` : ''}</div>
    ${(l.exercises || []).map((ex) => `
      <div style="padding:7px 0;border-top:1px solid var(--border-soft);">
        <div style="font-weight:700;font-size:0.9rem;">${esc(ex.name)}</div>
        <div class="small muted">${(ex.sets || []).map((s, i) => `S${i + 1}: ${fmtNum(s.weight)} ${weightUnitShort(ex.weightType)} × ${s.reps} ${s.done ? '✓' : '○'}`).join(' • ')}</div>
      </div>
    `).join('')}
    <div class="row" style="justify-content:flex-end;margin-top:12px;">
      <button class="btn btn-primary" onclick="closeModal()">Schließen</button>
    </div>
  `);
}

function deleteLog(logId) {
  openConfirmDialog({
    title: 'Trainingseintrag löschen?',
    message: 'Dieser gespeicherte Trainingslog wird dauerhaft entfernt.',
    confirmText: 'Löschen',
    danger: true,
    onConfirm: () => {
      const u = getActiveUser();
      u.logs = u.logs.filter((l) => l.id !== logId);
      saveState();
      render();
      showToast('Eintrag gelöscht');
    }
  });
}

function updateWeekdaySchedule(wIdx, val) {
  const u = getActiveUser();
  if (!u?.plan) return;
  if (!u.plan.schedule) u.plan.schedule = {};
  if (val === 'rest') u.plan.schedule[wIdx] = { type: 'rest' };
  else if (val === 'sport') u.plan.schedule[wIdx] = { type: 'sport', label: u.profile.sportType === 'volleyball_ballsport' ? 'Volleyball' : 'Sport' };
  else if (val.startsWith('day:')) u.plan.schedule[wIdx] = { type: 'day', dayId: val.slice(4) };
  saveState();
  render();
}

function updateWeekdaySportLabel(wIdx, label) {
  const u = getActiveUser();
  if (u?.plan?.schedule?.[wIdx]) {
    u.plan.schedule[wIdx].label = label.trim() || 'Sport';
    saveState();
  }
}

function addNewDayPrompt() {
  const u = getActiveUser();
  if (!u?.plan) return;
  openInputDialog({
    title: 'Neuer Trainingstag',
    label: 'Name des Trainingstags',
    placeholder: 'z. B. Push, Pull, Beine oder Ganzkörper',
    confirmText: 'Hinzufügen',
    onConfirm: (name) => {
      u.plan.days.push({ id: uid('day'), name, exercises: [] });
      saveState();
      render();
      showToast(`Trainingstag „${name}“ hinzugefügt`);
    }
  });
}

function renameDayPrompt(dayId) {
  const d = getActiveUser()?.plan?.days.find((x) => x.id === dayId);
  if (!d) return;
  openInputDialog({
    title: 'Trainingstag umbenennen',
    label: 'Neuer Name',
    value: d.name,
    confirmText: 'Speichern',
    onConfirm: (name) => {
      d.name = name;
      saveState();
      render();
      showToast(`Umbenannt in „${name}“`);
    }
  });
}

function deleteDay(dayId) {
  const u = getActiveUser();
  const d = u?.plan?.days.find((x) => x.id === dayId);
  if (!u?.plan || !d) return;
  openConfirmDialog({
    title: `„${d.name}“ löschen?`,
    message: 'Dieser Trainingstag und seine Übungszuordnung werden aus dem Plan entfernt.',
    confirmText: 'Löschen',
    danger: true,
    onConfirm: () => {
      u.plan.days = u.plan.days.filter((x) => x.id !== dayId);
      Object.keys(u.plan.schedule || {}).forEach((k) => {
        if (u.plan.schedule[k]?.dayId === dayId) u.plan.schedule[k] = { type: 'rest' };
      });
      saveState();
      render();
      showToast(`„${d.name}“ gelöscht`);
    }
  });
}

function renamePlanPrompt() {
  const u = getActiveUser();
  if (!u?.plan) return;
  openInputDialog({
    title: 'Trainingsplan umbenennen',
    label: 'Neuer Plan-Name',
    value: u.plan.name || '',
    placeholder: 'z. B. Push / Pull / Beine',
    confirmText: 'Speichern',
    onConfirm: (name) => {
      u.plan.name = name;
      saveState();
      render();
      showToast(`Plan heißt jetzt „${name}“`);
    }
  });
}

function setTheme(t) { const u = getActiveUser(); u.settings.theme = t; saveState(); render(); }
function setWeightStep(st) { const u = getActiveUser(); u.settings.weightStep = st; saveState(); render(); }
function setRestPreset(sec) { const u = getActiveUser(); u.settings.smartRest = false; u.settings.restSec = sec; saveState(); render(); }
function toggleSmartRest() { const u = getActiveUser(); u.settings.smartRest = !u.settings.smartRest; saveState(); render(); }
function setStatsEx(val) { selectedStatsEx = val; render(); }
function setStatsMetric(m) { statsMetric = m; render(); }
function setStatsVolMode(m) { statsVolMode = m; render(); }
function setStudyFilter(cat) { studyFilter = cat; render(); }
function setStudySearch(val) { studySearch = String(val || ''); render(); }
function updateStreakWeeklyTarget(val) {
  const u = getActiveUser();
  u.settings.streakWeeklyTarget = val === 'auto' ? null : Math.max(1, Math.min(7, Number(val)));
  saveState();
  openStreakModal();
  render();
  showToast('Streak-Wochenziel aktualisiert');
}

function renderExerciseGuideModal(guide) {
  openModal(`
    <div class="row-between" style="align-items:flex-start;margin-bottom:6px;">
      <div>
        <h3 style="margin:0;font-size:1.12rem;">${esc(guide.name)}</h3>
        <div class="row" style="gap:5px;margin-top:5px;">
          ${guide.equipment ? `<span class="badge">${esc(guide.equipment)}</span>` : ''}
          ${guide.patternLabel ? `<span class="badge badge-sky">${esc(guide.patternLabel)}</span>` : ''}
          ${guide.skillLabel ? `<span class="badge ${guide.skillLabel === 'Einsteigerfreundlich' ? 'badge-ok' : ''}">${esc(guide.skillLabel)}</span>` : ''}
          ${guide.lengthenedBias ? '<span class="badge badge-accent">Dehnungsreiz</span>' : ''}
        </div>
      </div>
      <button class="btn btn-xs btn-ghost" onclick="closeModal()">✕</button>
    </div>

    <div class="guide-visual">${guide.illustrationSvg}</div>

    <div class="guide-muscle-box">
      <div>${guide.muscleMapSvg}</div>
      <div style="font-size:0.82rem;display:flex;flex-direction:column;gap:6px;">
        <div>
          <div style="font-weight:800;font-size:0.74rem;color:var(--muted);text-transform:uppercase;margin-bottom:2px;">
            <span class="legend-dot" style="background:var(--accent);"></span>Hauptmuskel
          </div>
          <div style="font-weight:700;">${esc(guide.primaryLabels.join(', '))}</div>
        </div>
        ${guide.secondaryLabels.length ? `
          <div>
            <div style="font-weight:800;font-size:0.74rem;color:var(--muted);text-transform:uppercase;margin-bottom:2px;">
              <span class="legend-dot" style="background:var(--sky);"></span>Mittrainiert
            </div>
            <div>${esc(guide.secondaryLabels.join(', '))}</div>
          </div>
        ` : ''}
      </div>
    </div>

    <div class="guide-section">
      <div class="guide-section-title">1. Startposition (Setup)</div>
      <div>${esc(guide.setup)}</div>
    </div>

    <div class="guide-section">
      <div class="guide-section-title">2. Ausführung</div>
      <ol class="guide-steps">
        ${guide.steps.map((s) => `<li>${esc(s)}</li>`).join('')}
      </ol>
    </div>

    <div class="guide-section" style="border-left:3px solid var(--warn);">
      <div class="guide-section-title">Häufige Fehler vermeiden</div>
      <ul class="guide-mistakes">
        ${guide.mistakes.map((m) => `<li>${esc(m)}</li>`).join('')}
      </ul>
    </div>

    ${guide.alternatives?.length ? `
      <div style="margin-top:8px;margin-bottom:10px;">
        <div class="guide-section-title" style="margin-bottom:6px;">Ähnliche Übungen / Alternativen</div>
        <div class="row" style="gap:6px;">
          ${guide.alternatives.map((alt) => `<button class="btn btn-xs" onclick="openExerciseGuideById('${alt.id}')">ⓘ ${esc(alt.name)}</button>`).join('')}
        </div>
      </div>
    ` : ''}

    <div class="row-between" style="margin-top:10px;">
      ${guideBackAction ? `<button class="btn btn-sm" onclick="returnFromGuide()">← Zurück zur Suche</button>` : '<span></span>'}
      <button class="btn btn-primary" onclick="closeModal()">Verstanden</button>
    </div>
  `);
}

function openExerciseGuideById(dbId) {
  renderExerciseGuideModal(getExerciseGuide(dbId));
}

function openSessionExGuide(exIdx) {
  const ex = getActiveUser()?.activeSession?.exercises?.[exIdx];
  if (!ex) return;
  renderExerciseGuideModal(getExerciseGuide(ex));
}

function openPlanExGuide(dayId, exId) {
  const day = getActiveUser()?.plan?.days?.find((d) => d.id === dayId);
  const ex = day?.exercises?.find((e) => e.id === exId);
  if (!ex) return;
  renderExerciseGuideModal(getExerciseGuide(ex));
}

function openEditorExGuide() {
  const dbId = document.getElementById('exDbPicker')?.value || '';
  const name = document.getElementById('exName')?.value?.trim() || '';
  const muscle = document.getElementById('exMuscle')?.value || 'Brust';
  if (!dbId && !name) {
    showToast('Wähle erst eine Übung aus der Liste aus.');
    return;
  }
  renderExerciseGuideModal(getExerciseGuide({ dbId: dbId || null, name, muscle }));
}

function openStreakModal() {
  const u = getActiveUser();
  const st = computeStreakStatus(u.plan, u.logs, u.settings);
  const weekPct = Math.min(100, Math.round((st.thisWeekCount / Math.max(1, st.weeklyTarget)) * 100));
  const curTargetSel = u.settings.streakWeeklyTarget ? String(u.settings.streakWeeklyTarget) : 'auto';

  openModal(`
    <div style="text-align:center;padding:4px 0 10px;">
      <div style="font-size:2.6rem;line-height:1;">${st.currentTier.icon}</div>
      <h3 style="margin:6px 0 2px;font-size:1.25rem;">${st.currentStreak} Wochen-Streak</h3>
      <div class="row" style="justify-content:center;gap:6px;">
        <span class="badge badge-accent">${esc(st.currentTier.label)}</span>
        <span class="badge">Rekord: ${st.bestStreak} Wo.</span>
        <span class="badge">${st.totalLogs} Einheiten</span>
      </div>
    </div>

    <div class="kpi-card" style="margin-bottom:10px;">
      <div class="row-between">
        <span style="font-weight:750;font-size:0.86rem;">Aktuelle Woche (Mo–So)</span>
        <span class="badge ${st.thisWeekHit ? 'badge-ok' : 'badge-accent'}">${st.thisWeekCount} / ${st.weeklyTarget} Einheiten</span>
      </div>
      <div class="progress-wrap"><div class="progress-bar" style="width:${weekPct}%;background:${st.thisWeekHit ? 'var(--ok)' : 'var(--accent)'};"></div></div>
      <div class="small muted" style="margin-top:6px;">
        ${st.thisWeekHit
          ? 'Wochenziel erreicht – dein Streak ist für diese Woche gesichert!'
          : `Noch ${st.remainingThisWeek} Einheit(en) diese Woche für deinen Streak.`}
        ${st.nextTier ? ` · Noch ${st.weeksToNextTier} Wo. bis ${st.nextTier.icon} ${esc(st.nextTier.label)}.` : ''}
      </div>
      <div class="week-dots">
        ${st.recentWeeks.map((w, i) => `
          <div class="week-dot ${w.hit ? 'hit' : (w.jokerUsed ? 'joker' : '')} ${w.isCurrent ? 'cur' : ''}">
            <div>${w.isCurrent ? 'Jetzt' : `-${5 - i}W`}</div>
            <div>${w.hit ? '✓' : (w.jokerUsed ? '🛡️' : `${w.count}/${st.weeklyTarget}`)}</div>
          </div>
        `).join('')}
      </div>
    </div>

    <div class="alert ${st.jokerSavedLastWeek ? 'alert-ok' : 'alert-info'}" style="font-size:0.8rem;">
      <strong>🛡️ Erholungs-Joker:</strong>
      ${st.jokerSavedLastWeek
        ? 'Hat deinen Streak letzte Woche automatisch geschützt!'
        : (st.jokerAvailable
            ? 'Aktiv bereit – 1 Urlaubs- oder Erholungswoche bricht deinen Streak nicht (Lally et al. 2010).'
            : 'Wird nach 3 erfolgreichen Wochen in Folge automatisch freigeschaltet.')}
    </div>

    <div style="margin-bottom:12px;">
      <label class="field-label">Wochenziel für Streak</label>
      <select onchange="updateStreakWeeklyTarget(this.value)">
        <option value="auto" ${curTargetSel === 'auto' ? 'selected' : ''}>Automatisch aus Wochenplan (${st.weeklyTarget}×/Woche)</option>
        ${[1, 2, 3, 4, 5, 6].map((n) => `<option value="${n}" ${curTargetSel === String(n) ? 'selected' : ''}>${n} Einheit${n > 1 ? 'en' : ''} / Woche</option>`).join('')}
      </select>
    </div>

    <div style="font-weight:750;font-size:0.86rem;margin-bottom:6px;">Streak-Badges</div>
    <div class="badge-grid" style="margin-bottom:12px;">
      ${st.tiers.filter((t) => t.minWeeks > 0).map((t) => `
        <div class="trophy-card ${t.unlocked ? 'unlocked' : 'locked'}">
          <div style="font-size:1.4rem;line-height:1.1;">${t.icon}</div>
          <div style="font-weight:750;font-size:0.8rem;margin-top:3px;">${esc(t.label)}</div>
          <div class="small muted" style="font-size:0.7rem;">ab ${t.minWeeks} Wo.</div>
        </div>
      `).join('')}
    </div>

    <div style="font-weight:750;font-size:0.86rem;margin-bottom:6px;">Meilensteine</div>
    <div class="badge-grid" style="margin-bottom:12px;">
      ${st.milestones.map((ms) => `
        <div class="trophy-card ${ms.unlocked ? 'unlocked' : 'locked'}">
          <div style="font-size:1.3rem;line-height:1.1;">${ms.icon}</div>
          <div style="font-weight:750;font-size:0.78rem;margin-top:3px;">${esc(ms.label)}</div>
          <div class="small muted" style="font-size:0.68rem;">${ms.unlocked ? 'Freigeschaltet ✓' : `${ms.progress} %`}</div>
        </div>
      `).join('')}
    </div>

    <div class="row" style="justify-content:flex-end;">
      <button class="btn btn-primary" onclick="closeModal()">Schließen</button>
    </div>
  `);
}
function updateQuickProfileField(key, val) { const u = getActiveUser(); u.profile[key] = val; saveState(); render(); showToast('Einstellung aktualisiert'); }
function updateBoolSetting(key, val) { const u = getActiveUser(); u.settings[key] = Boolean(val); saveState(); showToast('Einstellung gespeichert'); }

function resetAllData() {
  openConfirmDialog({
    title: 'Alle lokalen Daten löschen?',
    message: 'Alle Pläne, Trainingslogs, eigene Übungen und Profile auf diesem Gerät werden unwiderruflich gelöscht.',
    confirmText: 'Alles löschen',
    danger: true,
    onConfirm: () => {
      localStorage.removeItem(STORAGE_KEY);
      rootState = defaultRootState();
      syncActiveCustomExercises();
      stopRestTimer();
      switchTab('workout');
      showToast('Alle lokalen Daten gelöscht');
    }
  });
}

/* ============================================================================
   GLOBAL WINDOW BINDINGS
   ============================================================================ */
Object.assign(window, {
  applySwUpdate, checkForAppUpdate, triggerInstall, switchTab, closeModal, submitActiveDialog,
  openProfileEntry, openProfileManagerModal, openEditProfileModal,
  saveProfileModal, clearProfileToNeutral, switchUserProfile, deleteUserProfile,
  adjustRest, stopRestTimer, startRestTimer, toggleStopwatch,
  handleSpreadsheetFile, handleJsonFile, downloadCsvTemplate,
  exportFullBackup, exportPlanTemplateJson, exportLogsCsv, copyShareLink,
  confirmSharedPlanImport, startSessionForDay, adjustSetVal, setDirectVal,
  toggleSetDone, toggleSessionCue, addSetToSessionEx, removeSetFromSessionEx,
  moveSessionEx, openSwapSessionExModal, applySessionExSwap,
  openFinishWorkoutModal, confirmFinishWorkout, openAddSessionExModal,
  confirmAddSessionEx, openSwitchDayConfirm, discardActiveSession,
  openExerciseCatalogModal, openExercisePickerModal, updateExPickerSearch, setExPickerGroup, setExPickerEquip,
  openGuideFromPicker, returnFromGuide, selectExerciseFromPicker, openCustomFromPicker,
  openCustomExerciseModal, saveCustomExerciseModal, deleteCustomExercise,
  openAssistantModal, astGoStep, astSelectGoal, astToggleGoalHelper, astSetDays, astSetField,
  astSelectSplit, astToggleSplitHelper, astSetSplitHelperPref, astSetSplitHelperConsistency,
  astToggleTuning, astToggleJoint, astToggleSportDay, applyAssistantPlan, confirmPostCreatePlan, switchPostCreateToWalkthrough,
  openExistingPlanWalkthrough, wtGoToStep, wtSetTab, wtSetPlanName, wtJumpToDay, wtToggleAltPreview, wtSwapCurrentExercise, wtRestoreOriginalExercise, wtAdjustCurrentField, wtRemoveCurrentExercise, wtFinishAndSave,
  startBlankPlan, confirmBlankPlan,
  updatePendingImportName, togglePendingSheet, autoFixSwappedCols,
  cancelSpreadsheetImport, finalizeSpreadsheetImport,
  renamePlanPrompt, addNewDayPrompt, renameDayPrompt, deleteDay,
  updateWeekdaySchedule, updateWeekdaySportLabel,
  openEditExerciseModal, fillFromDbPicker, saveExerciseModal, deleteExercise, movePlanEx,
  viewLogDetails, deleteLog,
  setTheme, setWeightStep, setRestPreset, toggleSmartRest,
  setStatsEx, setStatsMetric, setStatsVolMode, setStudyFilter, setStudySearch, openStreakModal, updateStreakWeeklyTarget, openExerciseGuideById, openSessionExGuide, openPlanExGuide, openEditorExGuide,
  updateQuickProfileField, updateBoolSetting, resetAllData
});

/* ============================================================================
   BOOT
   ============================================================================ */
syncActiveCustomExercises();
applyTheme();
registerServiceWorker();
ensureStopwatchLoop();
render();
checkUrlHashImport();
