/**
 * TrainFlow PWA v2.0 – Hauptanwendung (ES-Modul)
 * 100 % offline, ohne Login, ohne externe Bibliotheken.
 */

import { SCIENCE_RULES } from './data/science-rules.js';
import {
  EXERCISES,
  findExerciseById,
  matchExerciseByName,
  getAlternatives
} from './data/exercises.js';
import {
  resolveDbExercise,
  getSmartRestSec,
  generateSciencePlan,
  analyzePlanScience
} from './core/science-engine.js';

const STORAGE_KEY = 'trainflow_state_v1';
const SCHEMA_VERSION = 2;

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

function defaultState() {
  return {
    schemaVersion: SCHEMA_VERSION,
    plan: null,
    logs: [],
    activeSession: null,
    settings: {
      theme: 'auto',
      autoBackup: true,
      restSec: 90,
      smartRest: true,
      weightStep: 2.5,
      soundEnabled: true,
      lastBackupAt: null,
      level: 'fortgeschritten',
      goal: 'hypertrophie',
      sportType: ''
    }
  };
}

let state = loadState();
let currentTab = 'workout';
let statsMetric = 'maxWeight';
let statsVolMode = 'fractional'; // 'fractional' | 'direct'
let selectedStatsEx = '';
let stopwatchInterval = null;
let restInterval = null;
let restRemaining = 0;
let pendingImport = null;
let deferredInstallPrompt = null;
let waitingSw = null;
let sharedPlanCandidate = null;
let pendingFinishDiffs = [];

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    return migrateState(JSON.parse(raw));
  } catch (e) {
    console.warn('Load failed:', e);
    return defaultState();
  }
}

function migrateState(data) {
  const base = defaultState();
  const merged = {
    ...base,
    ...data,
    schemaVersion: SCHEMA_VERSION,
    settings: { ...base.settings, ...(data?.settings || {}) },
    logs: Array.isArray(data?.logs) ? data.logs : []
  };
  // Bestehende v1-Pläne sanft mit dbId / cue anreichern, ohne Werte zu überschreiben
  if (merged.plan && Array.isArray(merged.plan.days)) {
    merged.plan.days.forEach((d) => {
      (d.exercises || []).forEach((ex) => {
        if (!ex.dbId) {
          const m = matchExerciseByName(ex.name);
          if (m && m.exercise) {
            ex.dbId = m.exercise.id;
            if (!ex.cue && m.exercise.cue) ex.cue = m.exercise.cue;
          }
        }
      });
    });
  }
  return merged;
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    showToast('Speicher voll – bitte Backup exportieren!');
  }
}

/* ============================================================================
   PWA SERVICE WORKER, INSTALL & THEME
   ============================================================================ */
function applyTheme() {
  const t = state.settings.theme || 'auto';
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
    if (refreshing) return;
    refreshing = true;
    window.location.reload();
  });
}

function applySwUpdate() {
  if (waitingSw) waitingSw.postMessage({ type: 'SKIP_WAITING' });
  else window.location.reload();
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
  if (!state.settings.soundEnabled) return;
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
  restRemaining = seconds || state.settings.restSec || 90;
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
    const el = document.getElementById('liveStopwatch');
    if (el && state.activeSession) {
      el.textContent = formatDuration(getSessionElapsedSec());
    }
  }, 1000);
}

function getSessionElapsedSec() {
  const s = state.activeSession;
  if (!s) return 0;
  let total = s.accumulatedSec || 0;
  if (s.running && s.startedAt) total += Math.floor((Date.now() - s.startedAt) / 1000);
  return total;
}

function toggleStopwatch() {
  const s = state.activeSession;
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

        // Plausibilitätschecks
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

        // Automatisches Matching mit der wissenschaftlichen Übungsdatenbank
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
   SHARE LINK (#plan=...) & EXPORT / IMPORT
   ============================================================================ */
async function encodePlanShareString(planObj) {
  const payload = { schemaVersion: SCHEMA_VERSION, kind: 'plan-template', plan: planObj };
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
  const today = new Date().toISOString().slice(0, 10);
  const payload = {
    schemaVersion: SCHEMA_VERSION,
    kind: 'full-backup',
    exportedAt: new Date().toISOString(),
    data: { plan: state.plan, logs: state.logs, settings: state.settings }
  };
  state.settings.lastBackupAt = new Date().toISOString();
  saveState();
  downloadFile(`trainflow_backup_${today}.json`, JSON.stringify(payload, null, 2), 'application/json');
  showToast(isAuto ? 'Auto-Backup gespeichert (.json)' : 'Voll-Backup exportiert (.json)');
}

function exportPlanTemplateJson() {
  if (!state.plan) return;
  const payload = { schemaVersion: SCHEMA_VERSION, kind: 'plan-template', plan: state.plan };
  const slug = (state.plan.name || 'plan').toLowerCase().replace(/[^a-z0-9]+/g, '_');
  downloadFile(`trainflow_plan_${slug}.json`, JSON.stringify(payload, null, 2), 'application/json');
  showToast('Plan-Vorlage exportiert (ohne Logs)');
}

async function copyShareLink() {
  if (!state.plan) return;
  try {
    const encoded = await encodePlanShareString(state.plan);
    const link = `${location.href.split('#')[0]}#plan=${encoded}`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(link);
      showToast('Plan-Link kopiert! (ohne deine privaten Logs)');
    } else {
      openModal(`
        <h3 style="margin-top:0;">Plan teilen</h3>
        <p class="small muted">Kopiere diesen Link (enthält nur den Plan, keine Logs):</p>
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
  if (!state.logs.length) { showToast('Noch keine Trainings-Logs vorhanden.'); return; }
  const rows = ['Datum;Trainingstag;Dauer_Min;Übung;Muskelgruppe;Satz;Gewicht;Gewichtsart;Wdh;Erledigt'];
  state.logs.forEach((l) => {
    const mins = Math.round((l.durationSec || 0) / 60);
    (l.exercises || []).forEach((ex) => {
      (ex.sets || []).forEach((s, i) => {
        rows.push([
          l.date.slice(0, 10), l.dayName, mins, ex.name, ex.muscle || '',
          i + 1, s.weight ?? '', weightUnitShort(ex.weightType), s.reps ?? '', s.done ? 'Ja' : 'Nein'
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
      sharedPlanCandidate = decoded.plan;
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
  state.plan = sharedPlanCandidate;
  state.activeSession = null;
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
  if (!state.plan) return null;
  const todayIdx = new Date().getDay();
  const entry = (state.plan.schedule && state.plan.schedule[todayIdx]) || { type: 'rest' };
  const wd = WEEKDAYS.find((w) => w.idx === todayIdx) || { name: 'Heute' };
  return { weekdayName: wd.name, weekdayIdx: todayIdx, entry };
}

function getLastPerformance(exId, exName) {
  for (let i = state.logs.length - 1; i >= 0; i--) {
    const log = state.logs[i];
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
  if (!state.plan) return;
  const day = state.plan.days.find((d) => d.id === dayId);
  if (!day) return;

  state.activeSession = {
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
  const s = state.activeSession?.exercises?.[exIdx]?.sets?.[setIdx];
  if (!s) return;
  const cur = Number(s[field]) || 0;
  s[field] = Math.max(0, Math.round((cur + delta) * 10) / 10);
  saveState();
  render();
}

function setDirectVal(exIdx, setIdx, field, raw) {
  const s = state.activeSession?.exercises?.[exIdx]?.sets?.[setIdx];
  if (!s) return;
  const cleaned = String(raw).replace(',', '.').trim();
  s[field] = cleaned === '' ? '' : Number(cleaned);
  saveState();
}

function toggleSetDone(exIdx, setIdx) {
  const ex = state.activeSession?.exercises?.[exIdx];
  const s = ex?.sets?.[setIdx];
  if (!s) return;
  s.done = !s.done;
  saveState();
  if (s.done) {
    const rest = state.settings.smartRest
      ? getSmartRestSec(state.settings.goal || state.plan?.meta?.goal, ex, state.settings.restSec || 90)
      : (state.settings.restSec || 90);
    startRestTimer(rest);
  }
  render();
}

function toggleSessionCue(exIdx) {
  const ex = state.activeSession?.exercises?.[exIdx];
  if (!ex) return;
  ex.showCue = !ex.showCue;
  render();
}

function addSetToSessionEx(exIdx) {
  const ex = state.activeSession?.exercises?.[exIdx];
  if (!ex) return;
  const last = ex.sets[ex.sets.length - 1] || { weight: '', reps: 10 };
  ex.sets.push({ weight: last.weight, reps: last.reps, done: false, isTopSet: false });
  state.activeSession.structureChanged = true;
  saveState();
  render();
}

function removeSetFromSessionEx(exIdx) {
  const ex = state.activeSession?.exercises?.[exIdx];
  if (!ex || ex.sets.length <= 1) return;
  ex.sets.pop();
  state.activeSession.structureChanged = true;
  saveState();
  render();
}

function moveSessionEx(exIdx, dir) {
  const arr = state.activeSession?.exercises;
  if (!arr) return;
  const to = exIdx + dir;
  if (to < 0 || to >= arr.length) return;
  [arr[exIdx], arr[to]] = [arr[to], arr[exIdx]];
  state.activeSession.structureChanged = true;
  saveState();
  render();
}

function openSwapSessionExModal(exIdx) {
  const ex = state.activeSession?.exercises?.[exIdx];
  if (!ex) return;
  const dbEx = resolveDbExercise(ex);
  const alts = dbEx ? getAlternatives(dbEx.id) : [];
  const samePattern = dbEx ? EXERCISES.filter((e) => e.pattern === dbEx.pattern && e.id !== dbEx.id && !alts.some((a) => a.id === e.id)) : [];
  const list = [...alts, ...samePattern].slice(0, 8);

  openModal(`
    <h3 style="margin:0 0 6px;">Alternative für „${esc(ex.name)}“</h3>
    <p class="small muted" style="margin-top:0;">Maschine besetzt oder Gelenk zwickt? Wähle eine gleichwertige Alternative aus der Datenbank (beim Abschließen fragt die App, ob der Tausch dauerhaft gilt).</p>
    ${list.length ? `
      <div style="display:flex;flex-direction:column;gap:7px;">
        ${list.map((a) => `
          <button class="option-card" style="padding:10px 12px;" onclick="applySessionExSwap(${exIdx}, '${a.id}')">
            <div style="flex:1;">
              <div style="font-weight:750;font-size:0.9rem;">${esc(a.name)}</div>
              <div class="small muted">${esc(a.equipment)} · ${weightUnitShort(a.defaultWeightType)} ${a.lengthenedBias ? '· Dehnungsreiz' : ''}</div>
              <div class="small muted" style="margin-top:2px;font-style:italic;">${esc(a.cue)}</div>
            </div>
          </button>
        `).join('')}
      </div>
    ` : `<div class="alert alert-info">Für diese freie Übung sind noch keine direkten Alternativen verknüpft.</div>`}
    <div class="row" style="justify-content:flex-end;margin-top:12px;">
      <button class="btn" onclick="closeModal()">Abbrechen</button>
    </div>
  `);
}

function applySessionExSwap(exIdx, newDbId) {
  const ex = state.activeSession?.exercises?.[exIdx];
  const alt = findExerciseById(newDbId);
  if (!ex || !alt) return;
  ex.dbId = alt.id;
  ex.name = alt.name;
  ex.muscle = alt.uiGroup;
  ex.equipment = alt.equipment;
  ex.weightType = alt.defaultWeightType;
  ex.cue = alt.cue;
  ex.sets.forEach((s) => { if (!s.done) s.weight = ''; });
  state.activeSession.structureChanged = true;
  saveState();
  closeModal();
  render();
  showToast(`Getauscht auf: ${alt.name}`);
}

function openFinishWorkoutModal() {
  const sess = state.activeSession;
  if (!sess) return;
  const planDay = state.plan?.days.find((d) => d.id === sess.dayId);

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
      ${state.settings.autoBackup ? 'Auto-Sicherung ist aktiv: Nach dem Speichern wird automatisch dein aktuelles JSON-Backup heruntergeladen.' : 'Auto-Sicherung als Datei ist aus (lokal im Browser wird immer gespeichert).'}
    </div>
    <div class="row" style="justify-content:flex-end;margin-top:14px;">
      <button class="btn" onclick="closeModal()">Zurück</button>
      <button class="btn btn-ok" onclick="confirmFinishWorkout()">Speichern & abschließen</button>
    </div>
  `);
}

function confirmFinishWorkout() {
  const sess = state.activeSession;
  if (!sess) return;
  const planDay = state.plan?.days.find((d) => d.id === sess.dayId);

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
    const mult = ex.weightType === 'per_side' ? 2 : 1;
    ex.sets.forEach((s) => {
      if (s.done && ex.weightType !== 'time') {
        totalVolume += (Number(s.weight) || 0) * (Number(s.reps) || 0) * mult;
      }
    });
  });

  state.logs.push({
    id: uid('log'),
    date: new Date().toISOString(),
    dayId: sess.dayId,
    dayName: sess.dayName,
    durationSec: getSessionElapsedSec(),
    totalVolume: Math.round(totalVolume),
    exercises: sess.exercises.map((ex) => ({
      exId: ex.exId, dbId: ex.dbId, name: ex.name, muscle: ex.muscle, weightType: ex.weightType,
      sets: ex.sets.map((s) => ({ weight: s.weight === '' ? null : Number(s.weight), reps: Number(s.reps) || 0, done: Boolean(s.done) }))
    }))
  });

  state.activeSession = null;
  stopRestTimer();
  saveState();
  closeModal();
  render();
  showToast('Training gespeichert!');

  if (state.settings.autoBackup) {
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

  const headerName = document.getElementById('headerPlanName');
  if (headerName) headerName.textContent = state.plan ? state.plan.name : 'Noch kein Plan aktiv';

  const analysis = analyzePlanScience(state.plan, state.logs, state.settings);
  const warnCount = analysis.tips.filter((t) => t.level === 'err' || t.level === 'warn' || t.level === 'ok').length;
  const badge = document.getElementById('tipsBadge');
  if (badge) {
    badge.textContent = warnCount;
    badge.classList.toggle('hidden', warnCount === 0);
  }

  const main = document.getElementById('appMain');
  if (!state.plan && currentTab !== 'settings') {
    main.innerHTML = renderOnboarding();
    return;
  }

  if (currentTab === 'workout') main.innerHTML = renderWorkoutTab();
  else if (currentTab === 'plan') main.innerHTML = renderPlanTab();
  else if (currentTab === 'stats') main.innerHTML = renderStatsTab(analysis);
  else if (currentTab === 'tips') main.innerHTML = renderTipsTab(analysis);
  else if (currentTab === 'settings') main.innerHTML = renderSettingsTab();
}

function renderOnboarding() {
  return `
    <div class="card" style="text-align:center;padding:22px 16px;">
      <div style="width:58px;height:58px;margin:0 auto 10px;border-radius:16px;overflow:hidden;">
        <img src="./icon-192.png" alt="TrainFlow" style="width:100%;height:100%;display:block;" onerror="this.style.display='none'">
      </div>
      <h2 style="margin:0 0 6px;font-size:1.3rem;">Willkommen bei TrainFlow v2</h2>
      <p class="small muted" style="margin:0 auto;max-width:440px;">
        100 % offline, ohne Login – jetzt mit evidenzbasierter Trainingsdatenbank (${EXERCISES.length} Übungen, fraktionale Volumen-Analyse & Sport-Integration).
      </p>
    </div>

    <div style="display:flex;flex-direction:column;gap:10px;">
      <button class="option-card" onclick="document.getElementById('hiddenExcelInput').click()">
        <div class="option-icon">📊</div>
        <div>
          <div style="font-weight:750;font-size:0.96rem;">Excel- oder CSV-Tabelle importieren</div>
          <div class="small muted">Jedes Tabellenblatt wird als Trainingstag erkannt – inkl. automatischer Übungserkennung & Plausibilitätscheck.</div>
        </div>
      </button>

      <button class="option-card" onclick="openAssistantModal()">
        <div class="option-icon">🧬</div>
        <div>
          <div style="font-weight:750;font-size:0.96rem;">Wissenschaftlicher Plan-Assistent</div>
          <div class="small muted">Ziel, Tage, Zeitbudget, Equipment, Gelenk-Schonung & Zusatzsport angeben – TrainFlow erstellt einen evidenzbasierten Plan.</div>
        </div>
      </button>

      <button class="option-card" onclick="startBlankPlan()">
        <div class="option-icon">✏️</div>
        <div>
          <div style="font-weight:750;font-size:0.96rem;">Eigenen Plan selbst anlegen</div>
          <div class="small muted">Starte leer und wähle aus ${EXERCISES.length} hinterlegten Übungen oder eigenen Einträgen.</div>
        </div>
      </button>

      <button class="option-card" onclick="document.getElementById('hiddenJsonInput').click()">
        <div class="option-icon">📥</div>
        <div>
          <div style="font-weight:750;font-size:0.96rem;">Backup oder Plan-Vorlage (.json) laden</div>
          <div class="small muted">Vorhandenes TrainFlow-Backup wiederherstellen oder geteilte Plan-Datei öffnen.</div>
        </div>
      </button>
    </div>

    <div class="card" style="margin-top:12px;">
      <div class="row-between">
        <div>
          <div style="font-weight:700;font-size:0.88rem;">Du willst deinen Plan am PC vorbereiten?</div>
          <div class="small muted">Lade dir die fertige Vorlage herunter und importiere sie danach hier.</div>
        </div>
        <button class="btn btn-sm" onclick="downloadCsvTemplate()">Vorlage (.csv)</button>
      </div>
    </div>
  `;
}

function renderWorkoutTab() {
  const info = getTodayScheduleInfo();
  const days = state.plan.days || [];
  const activeGoal = state.settings.goal || state.plan?.meta?.goal || 'hypertrophie';

  if (state.activeSession) {
    const sess = state.activeSession;
    const totalSets = sess.exercises.reduce((a, e) => a + e.sets.length, 0);
    const doneSets = sess.exercises.reduce((a, e) => a + e.sets.filter((s) => s.done).length, 0);
    const pct = totalSets ? Math.round((doneSets / totalSets) * 100) : 0;
    const step = state.settings.weightStep || 2.5;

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
            ${[1, 2.5, 5].map((st) => `<button class="step-chip ${step === st ? 'active' : ''}" onclick="setWeightStep(${st})">±${fmtNum(st)}</button>`).join('')}
          </div>
          <div class="row" style="gap:4px;">
            <span class="small muted" style="font-weight:700;">Pause:</span>
            <button class="step-chip ${state.settings.smartRest ? 'active' : ''}" onclick="toggleSmartRest()">Auto</button>
            ${[60, 90, 120, 180].map((sec) => `<button class="step-chip ${!state.settings.smartRest && (state.settings.restSec || 90) === sec ? 'active' : ''}" onclick="setRestPreset(${sec})">${sec}s</button>`).join('')}
          </div>
        </div>
      </div>

      ${sess.exercises.map((ex, exIdx) => {
        const allDone = ex.sets.length > 0 && ex.sets.every((s) => s.done);
        const missingW = ex.sets.every((s) => s.weight === '' || s.weight === null);
        const lastPerf = getLastPerformance(ex.exId, ex.name);
        const uLabel = weightUnitShort(ex.weightType);
        const smartRest = getSmartRestSec(activeGoal, ex, state.settings.restSec || 90);
        const dbEx = resolveDbExercise(ex);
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
                </div>
              </div>
              <div class="row" style="gap:2px;">
                ${dbEx ? `<button class="btn btn-xs btn-ghost" title="Alternative tauschen" onclick="openSwapSessionExModal(${exIdx})">⇄</button>` : ''}
                <button class="btn btn-xs btn-ghost" title="Nach oben" onclick="moveSessionEx(${exIdx}, -1)">↑</button>
                <button class="btn btn-xs btn-ghost" title="Nach unten" onclick="moveSessionEx(${exIdx}, 1)">↓</button>
              </div>
            </div>

            ${ex.topSetNote ? `<div class="small" style="margin-top:6px;color:var(--sky-text);font-weight:650;">Top-/Alt-Wert: ${esc(ex.topSetNote)}</div>` : ''}
            ${lastPerf ? `<div class="small muted" style="margin-top:3px;">Letztes Mal (${lastPerf.date}): ${esc(lastPerf.summary)} ${uLabel}</div>` : ''}
            ${ex.note ? `<div class="small muted" style="margin-top:3px;font-style:italic;">${esc(ex.note)}</div>` : ''}
            ${ex.cue ? `
              <div style="margin-top:5px;">
                <button class="btn btn-xs btn-ghost" style="padding:2px 6px;min-height:24px;color:var(--accent-text);" onclick="toggleSessionCue(${exIdx})">
                  ${ex.showCue ? '▾ Technik-Hinweis ausblenden' : '▸ Technik-Hinweis anzeigen'}
                </button>
                ${ex.showCue ? `<div class="alert alert-info" style="margin:4px 0 0;padding:7px 10px;font-size:0.8rem;">${esc(ex.cue)}</div>` : ''}
              </div>
            ` : ''}

            <div style="display:grid;grid-template-columns:28px 1.35fr 0.95fr 44px;gap:6px;font-size:0.7rem;font-weight:700;color:var(--muted);margin-top:8px;padding-bottom:3px;">
              <div style="text-align:center;">Satz</div>
              <div style="text-align:center;">${ex.weightType === 'time' ? 'Dauer (Sek.)' : `Gewicht (${uLabel})`}</div>
              <div style="text-align:center;">${ex.weightType === 'time' ? 'Runden' : 'Wdh.'}</div>
              <div style="text-align:center;">OK</div>
            </div>

            ${ex.sets.map((s, setIdx) => `
              <div class="set-row ${s.done ? 'set-done' : ''}">
                <div class="set-num ${s.isTopSet ? 'top-set' : ''}">${s.isTopSet ? 'T1' : (setIdx + 1)}</div>
                <div class="stepper">
                  <button onclick="adjustSetVal(${exIdx},${setIdx},'weight',${-step})">−</button>
                  <input type="number" step="0.5" inputmode="decimal" placeholder="?" value="${s.weight === '' || s.weight === null ? '' : s.weight}" onchange="setDirectVal(${exIdx},${setIdx},'weight',this.value)" />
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
        <span class="badge badge-accent">${esc(info.weekdayName)}</span>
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
        <div>
          <h3 class="card-title">Anderen Tag wählen</h3>
          <p class="card-sub">Tippe einen beliebigen Trainingstag an, um ihn heute zu absolvieren.</p>
        </div>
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

function renderPlanTab() {
  const days = state.plan.days || [];
  const sched = state.plan.schedule || {};

  return `
    <div class="card">
      <div class="row-between">
        <div>
          <h2 class="card-title">${esc(state.plan.name)}</h2>
          <p class="card-sub">${days.length} Trainingstage • ${days.reduce((a, d) => a + d.exercises.length, 0)} Übungen • ${days.reduce((a, d) => a + d.exercises.reduce((x, y) => x + (Number(y.sets) || 0), 0), 0)} Sätze/Woche</p>
        </div>
        <button class="btn btn-sm" onclick="renamePlanPrompt()">Umbenennen</button>
      </div>
      <div class="row" style="margin-top:10px;">
        <button class="btn btn-sm btn-primary" onclick="addNewDayPrompt()">+ Trainingstag</button>
        <button class="btn btn-sm" onclick="document.getElementById('hiddenExcelInput').click()">📊 Excel/CSV importieren</button>
        <button class="btn btn-sm" onclick="openAssistantModal()">🧬 Assistent</button>
      </div>
      ${state.plan.meta?.splitReason ? `
        <div class="alert alert-info" style="margin:10px 0 0;font-size:0.8rem;">
          <strong>Plan-Logik:</strong> ${esc(state.plan.meta.splitReason)}
          ${state.plan.meta.sportRationale ? `<br/><strong>Sport-Puffer:</strong> ${esc(state.plan.meta.sportRationale)}` : ''}
        </div>
      ` : ''}
    </div>

    <div class="card">
      <div class="card-header">
        <div>
          <h3 class="card-title">Wochenplan (feste Wochentage)</h3>
          <p class="card-sub">Bestimmt den automatischen Tagesvorschlag – im Studio jederzeit tauschbar.</p>
        </div>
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
            <div class="row" style="gap:2px;flex-shrink:0;">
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

function renderStatsTab(analysis) {
  const days = state.plan.days || [];
  const weeklySets = days.reduce((sum, d) => sum + d.exercises.reduce((a, e) => a + (Number(e.sets) || 0), 0), 0);
  const level = state.settings.level || state.plan?.meta?.level || 'fortgeschritten';

  // Volume visualization (Fractional 14 muscles with MEV/MAV/MRV vs Direct compact)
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
        Fraktionale Zählung (1,0 direkt / 0,5 synergistisch) für Level <strong>${esc(level)}</strong> • ${analysis.volume.matchedCount}/${analysis.volume.totalExercises} Übungen mit DB verknüpft.
      </div>
      <svg viewBox="0 0 ${chartW} ${svgH}" style="width:100%;height:auto;display:block;">
        ${entries.map(([mId, val], idx) => {
          const tax = SCIENCE_RULES.muscleTaxonomy[mId];
          const zone = analysis.volume.zones[mId];
          const y = idx * (barH + gap) + 6;
          const barMaxW = chartW - leftW - 92;
          const w = Math.max(8, (val / maxVal) * barMaxW);
          const color = zone?.severity === 'warn' ? 'var(--warn)' : (zone?.zone === 'mav' || zone?.zone === 'mev_to_mav' ? 'var(--ok)' : 'var(--accent)');
          const labelShort = (tax?.label || mId).replace(/\s*\([^)]*\)/, '');
          return `
            <text x="${leftW - 8}" y="${y + 17}" text-anchor="end" fill="var(--text)" font-size="11" font-weight="600">${esc(labelShort.length > 21 ? labelShort.slice(0, 20) + '…' : labelShort)}</text>
            <rect x="${leftW}" y="${y + 2}" width="${w}" height="${barH - 4}" rx="6" fill="${color}"></rect>
            <text x="${leftW + w + 6}" y="${y + 17}" fill="var(--muted)" font-size="10.5" font-weight="700">${fmtNum(val)} (${zone?.zone === 'mav' ? 'MAV' : (zone?.zone === 'mev_to_mav' ? 'MEV+' : (zone?.zone === 'above_mrv' ? '>MRV' : (zone?.zone === 'mv_to_mev' || zone?.zone === 'below_mv' ? '<MEV' : 'Hoch')))})</text>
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

  // Exercise progression SVG chart
  const allExNames = [];
  days.forEach((d) => d.exercises.forEach((e) => { if (!allExNames.includes(e.name)) allExNames.push(e.name); }));
  state.logs.forEach((l) => (l.exercises || []).forEach((e) => { if (!allExNames.includes(e.name)) allExNames.push(e.name); }));
  if (!selectedStatsEx && allExNames.length) selectedStatsEx = allExNames[0];

  const points = [];
  state.logs.forEach((l) => {
    const ex = (l.exercises || []).find((e) => e.name === selectedStatsEx);
    if (!ex) return;
    const done = (ex.sets || []).filter((s) => s.done && Number(s.weight) > 0);
    if (!done.length) return;
    const maxW = Math.max(...done.map((s) => Number(s.weight)));
    const e1rm = Math.max(...done.map((s) => Number(s.weight) * (1 + (Number(s.reps) || 0) / 30)));
    const vol = done.reduce((sum, s) => sum + (Number(s.weight) * (Number(s.reps) || 0) * (ex.weightType === 'per_side' ? 2 : 1)), 0);
    points.push({ date: l.date.slice(5, 10), maxWeight: maxW, e1rm: Math.round(e1rm * 10) / 10, volume: Math.round(vol) });
  });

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

  const totalLoggedVol = state.logs.reduce((a, l) => a + (Number(l.totalVolume) || 0), 0);
  const b = analysis.balance;

  return `
    <div class="grid-4" style="margin-bottom:12px;">
      <div class="kpi-card"><div class="kpi-label">Einheiten</div><div class="kpi-val">${state.logs.length}</div></div>
      <div class="kpi-card"><div class="kpi-label">Sätze / Plan</div><div class="kpi-val">${weeklySets}</div></div>
      <div class="kpi-card"><div class="kpi-label">Gesamt-Tonnage</div><div class="kpi-val">${totalLoggedVol >= 1000 ? (totalLoggedVol / 1000).toFixed(1).replace('.', ',') + ' t' : totalLoggedVol + ' kg'}</div></div>
      <div class="kpi-card"><div class="kpi-label">Letztes Training</div><div class="kpi-val" style="font-size:1rem;">${state.logs.length ? state.logs[state.logs.length - 1].date.slice(0, 10) : '–'}</div></div>
    </div>

    <div class="card">
      <div class="card-header">
        <div>
          <h3 class="card-title">Fortschritt pro Übung</h3>
          <p class="card-sub">Entwicklung aus deinen abgeschlossenen Trainings-Logs.</p>
        </div>
      </div>
      <select onchange="setStatsEx(this.value)" style="margin-bottom:8px;">
        ${allExNames.map((n) => `<option value="${esc(n)}" ${n === selectedStatsEx ? 'selected' : ''}>${esc(n)}</option>`).join('')}
      </select>
      <div class="row" style="gap:6px;margin-bottom:10px;">
        <button class="btn btn-xs ${statsMetric === 'maxWeight' ? 'btn-primary' : ''}" onclick="setStatsMetric('maxWeight')">Max-Gewicht</button>
        <button class="btn btn-xs ${statsMetric === 'e1rm' ? 'btn-primary' : ''}" onclick="setStatsMetric('e1rm')">e1RM (Epley)</button>
        <button class="btn btn-xs ${statsMetric === 'volume' ? 'btn-primary' : ''}" onclick="setStatsMetric('volume')">Volumen (kg)</button>
      </div>
      <div class="chart-box">${progSvg}</div>
    </div>

    <div class="card">
      <div class="row-between" style="margin-bottom:8px;">
        <div>
          <h3 class="card-title">Wochenvolumen</h3>
          <p class="card-sub">Fraktionale Zonen (MEV / MAV / MRV) oder direkte Sätze.</p>
        </div>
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
        <h3 class="card-title">Trainingsverlauf (${state.logs.length})</h3>
        ${state.logs.length ? `<button class="btn btn-xs" onclick="exportLogsCsv()">CSV-Export</button>` : ''}
      </div>
      ${state.logs.length ? state.logs.slice().reverse().map((l) => `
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

function renderTipsTab(analysis) {
  const tips = analysis.tips || [];
  const refs = SCIENCE_RULES.evidenceReferences || [];
  return `
    <div class="card">
      <div class="row-between">
        <div>
          <h2 class="card-title">Evidenzbasierte Verbesserungsvorschläge</h2>
          <p class="card-sub">100 % lokale Auswertung auf Basis von fraktionaler Satzzählung (1,0 / 0,5), Volumen-Zonen und deinen Logs.</p>
        </div>
      </div>
      <div class="row" style="gap:6px;margin-top:8px;">
        <span class="badge badge-accent">Level: ${esc(state.settings.level || 'fortgeschritten')}</span>
        <span class="badge badge-sky">Ziel: ${esc((SCIENCE_RULES.goals[state.settings.goal]?.label || 'Hypertrophie').split(' ')[0])}</span>
        <span class="badge">DB-Match: ${analysis.volume.matchedCount}/${analysis.volume.totalExercises}</span>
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
        <strong>Alles rund!</strong> Aktuell liegen Volumen, Balance und Reihenfolge im grünen Bereich.
      </div>
    `}

    <div class="card">
      <details>
        <summary style="font-weight:750;cursor:pointer;font-size:0.94rem;">📚 Wissenschaftliche Grundlagen & Quellen (${refs.length})</summary>
        <div style="margin-top:10px;display:flex;flex-direction:column;gap:8px;">
          ${refs.map((r) => `
            <div style="padding:8px 10px;border-radius:9px;background:var(--surface-2);border:1px solid var(--border-soft);font-size:0.82rem;">
              <div class="row-between" style="margin-bottom:2px;">
                <strong>${esc(r.topic)}</strong>
                <span class="badge">${esc(r.year)}</span>
              </div>
              <div class="muted" style="font-size:0.75rem;margin-bottom:3px;">${esc(r.authors)}</div>
              <div>${esc(r.takeaway)}</div>
            </div>
          `).join('')}
        </div>
      </details>
    </div>
  `;
}

function renderSettingsTab() {
  const t = state.settings.theme || 'auto';
  return `
    <div class="card">
      <h2 class="card-title" style="margin-bottom:10px;">Trainingsprofil (für Analyse & Pausen)</h2>
      <div class="grid-2" style="margin-bottom:10px;">
        <div>
          <label class="field-label">Erfahrungslevel (MEV/MAV/MRV)</label>
          <select onchange="updateProfileSetting('level', this.value)">
            <option value="einsteiger" ${state.settings.level === 'einsteiger' ? 'selected' : ''}>Einsteiger</option>
            <option value="fortgeschritten" ${state.settings.level === 'fortgeschritten' ? 'selected' : ''}>Fortgeschritten</option>
            <option value="erfahren" ${state.settings.level === 'erfahren' ? 'selected' : ''}>Erfahren</option>
          </select>
        </div>
        <div>
          <label class="field-label">Hauptziel</label>
          <select onchange="updateProfileSetting('goal', this.value)">
            ${Object.entries(SCIENCE_RULES.goals).map(([k, g]) => `<option value="${k}" ${state.settings.goal === k ? 'selected' : ''}>${esc(g.label)}</option>`).join('')}
          </select>
        </div>
      </div>
      <label class="field-label">Zusatzsport-Profil (für Regenerations-Checks)</label>
      <select onchange="updateProfileSetting('sportType', this.value)">
        <option value="" ${!state.settings.sportType ? 'selected' : ''}>Kein regelmäßiger Zusatzsport</option>
        ${Object.entries(SCIENCE_RULES.sportIntegration).map(([k, s]) => `<option value="${k}" ${state.settings.sportType === k ? 'selected' : ''}>${esc(s.label)}</option>`).join('')}
      </select>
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
        <input type="checkbox" ${state.settings.smartRest ? 'checked' : ''} onchange="updateBoolSetting('smartRest', this.checked)" />
        <div>
          <div style="font-weight:700;font-size:0.88rem;">Intelligenter Pausentimer je Übung</div>
          <div class="small muted">Wählt automatisch längere Pausen bei schweren Grundübungen (z. B. 150s) und kürzere bei Isolationen (z. B. 75s).</div>
        </div>
      </label>

      <label class="checkbox-row">
        <input type="checkbox" ${state.settings.autoBackup ? 'checked' : ''} onchange="updateBoolSetting('autoBackup', this.checked)" />
        <div>
          <div style="font-weight:700;font-size:0.88rem;">Auto-Sicherung nach jedem Training (.json)</div>
          <div class="small muted">Stößt beim Abschließen automatisch einen Backup-Download an (zusätzlich zum lokalen App-Speicher).</div>
        </div>
      </label>

      <label class="checkbox-row" style="border-bottom:none;">
        <input type="checkbox" ${state.settings.soundEnabled ? 'checked' : ''} onchange="updateBoolSetting('soundEnabled', this.checked)" />
        <div>
          <div style="font-weight:700;font-size:0.88rem;">Ton & Vibration bei Pausentimer-Ende</div>
          <div class="small muted">Kurzes Signal, sobald die Satzpause abgelaufen ist.</div>
        </div>
      </label>
    </div>

    <div class="card">
      <h3 class="card-title" style="margin-bottom:8px;">Plan teilen & Backups</h3>
      <p class="small muted" style="margin-top:0;">Plan-Vorlagen enthalten nur deine Struktur – niemals deine privaten Trainingslogs.</p>
      <div style="display:flex;flex-direction:column;gap:8px;">
        ${state.plan ? `<button class="btn btn-primary" onclick="copyShareLink()">🔗 Plan als Link teilen (ohne Logs)</button>` : ''}
        ${state.plan ? `<button class="btn" onclick="exportPlanTemplateJson()">📄 Plan-Vorlage exportieren (.json)</button>` : ''}
        <button class="btn" onclick="exportFullBackup(false)">💾 Voll-Backup sichern (Plan + Logs .json)</button>
        <button class="btn" onclick="exportLogsCsv()">📈 Trainingsverlauf als Excel-CSV</button>
        <button class="btn" onclick="document.getElementById('hiddenJsonInput').click()">📥 Backup oder Plan (.json) laden</button>
        <button class="btn" onclick="document.getElementById('hiddenExcelInput').click()">📊 Neuen Plan aus Excel/CSV importieren</button>
        <button class="btn" onclick="downloadCsvTemplate()">📋 Leere Excel-Vorlage (.csv)</button>
      </div>
      ${state.settings.lastBackupAt ? `<div class="small muted" style="margin-top:10px;">Letztes Datei-Backup: ${state.settings.lastBackupAt.slice(0, 16).replace('T', ' ')}</div>` : ''}
    </div>

    <div class="card">
      <h3 class="card-title" style="margin-bottom:6px;">TrainFlow PWA v2.0</h3>
      <div class="small muted">
        Datenbank: ${EXERCISES.length} Übungen · ${Object.keys(SCIENCE_RULES.movementPatterns).length} Bewegungsmuster · ${Object.keys(SCIENCE_RULES.muscleTaxonomy).length} Zielmuskeln.<br/>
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

function updatePendingImportName(val) {
  if (pendingImport) pendingImport.planName = val;
}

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

function cancelSpreadsheetImport() {
  pendingImport = null;
  closeModal();
}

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
  if (!pendingImport) return;
  const chosen = pendingImport.sheets.filter((s) => s.selected && s.exercises.length > 0);
  if (!chosen.length) { showToast('Bitte mindestens ein Blatt mit Übungen wählen.'); return; }

  const schedule = {};
  WEEKDAYS.forEach((w) => { schedule[w.idx] = { type: 'rest' }; });
  const autoSlots = [1, 3, 5, 6, 2, 4, 0];
  chosen.forEach((d, i) => {
    if (autoSlots[i] !== undefined) schedule[autoSlots[i]] = { type: 'day', dayId: d.id };
  });

  state.plan = {
    id: uid('plan'),
    name: pendingImport.planName || 'Mein Trainingsplan',
    days: chosen.map((d) => ({ id: d.id, name: d.name, exercises: d.exercises.map(({ swappedHint, rawTriple, ...clean }) => clean) })),
    schedule
  };
  state.activeSession = null;
  pendingImport = null;
  saveState();
  closeModal();
  switchTab('plan');
  showToast('Plan importiert! Prüfe kurz die Wochentage.');
}

function openAssistantModal() {
  openModal(`
    <h3 style="margin:0 0 6px;">🧬 Wissenschaftlicher Plan-Assistent</h3>
    <p class="small muted" style="margin-top:0;">Erstellt deinen Plan dynamisch aus ${EXERCISES.length} Übungen, fraktionalen Volumen-Zonen und Sport-Regenerationsregeln.</p>

    <div class="grid-2" style="margin-bottom:10px;">
      <div>
        <label class="field-label">Hauptziel</label>
        <select id="astGoal">
          ${Object.entries(SCIENCE_RULES.goals).map(([k, g]) => `<option value="${k}" ${k === state.settings.goal ? 'selected' : ''}>${esc(g.label)}</option>`).join('')}
        </select>
      </div>
      <div>
        <label class="field-label">Erfahrung</label>
        <select id="astLevel">
          <option value="einsteiger" ${state.settings.level === 'einsteiger' ? 'selected' : ''}>Einsteiger</option>
          <option value="fortgeschritten" ${state.settings.level === 'fortgeschritten' ? 'selected' : ''}>Fortgeschritten</option>
          <option value="erfahren" ${state.settings.level === 'erfahren' ? 'selected' : ''}>Erfahren</option>
        </select>
      </div>
    </div>

    <div class="grid-2" style="margin-bottom:10px;">
      <div>
        <label class="field-label">Krafttage / Woche</label>
        <select id="astDays" onchange="toggleAstSplitRow()">
          <option value="1">1 Tag (Ganzkörper)</option>
          <option value="2">2 Tage (Ganzkörper A/B)</option>
          <option value="3" selected>3 Tage (PPL oder GK)</option>
          <option value="4">4 Tage (OK / UK)</option>
          <option value="5">5 Tage (OK / UK + Fokus)</option>
        </select>
      </div>
      <div>
        <label class="field-label">Zeitbudget pro Einheit</label>
        <select id="astBudget">
          <option value="40">Kurz (~40 Min.)</option>
          <option value="60" selected>Standard (~60 Min.)</option>
          <option value="80">Ausführlich (~75–90 Min.)</option>
        </select>
      </div>
    </div>

    <div id="astSplitRow" style="margin-bottom:10px;">
      <label class="field-label">Split-Stil bei 3 Tagen</label>
      <select id="astSplitStyle">
        <option value="auto" selected>Automatisch nach Ziel & Level</option>
        <option value="ppl">Push / Pull / Beine</option>
        <option value="gk">3× Ganzkörper (höhere Frequenz)</option>
      </select>
    </div>

    <label class="field-label">Verfügbares Equipment</label>
    <select id="astEquip" style="margin-bottom:10px;">
      <option value="studio">Komplettes Fitnessstudio (Freihantel + Maschinen)</option>
      <option value="maschinen">Vorwiegend Maschinen & Kabelzug</option>
      <option value="hanteln">Kurzhanteln & Bank (Homegym)</option>
      <option value="home">Nur Körpergewicht / Minimal-Equipment</option>
    </select>

    <label class="field-label">Gelenk-Schonung (optional – filtert belastende Varianten heraus)</label>
    <div class="row" style="gap:6px;margin-bottom:10px;">
      <label class="chip-check"><input type="checkbox" class="ast-joint-cb" value="shoulder" /> Schulter schonen</label>
      <label class="chip-check"><input type="checkbox" class="ast-joint-cb" value="knee" /> Knie schonen</label>
      <label class="chip-check"><input type="checkbox" class="ast-joint-cb" value="lowerBack" /> Unteren Rücken schonen</label>
    </div>

    <label class="field-label">Zusatzsport-Profil (optional)</label>
    <select id="astSportType" style="margin-bottom:8px;">
      <option value="">Kein fester Zusatzsport</option>
      ${Object.entries(SCIENCE_RULES.sportIntegration).map(([k, s]) => `<option value="${k}" ${k === state.settings.sportType ? 'selected' : ''}>${esc(s.label)}</option>`).join('')}
    </select>

    <label class="field-label">Feste Zusatzsport-Tage (Beintraining hält automatisch Puffer)</label>
    <div class="row" style="gap:6px;margin-bottom:14px;">
      ${WEEKDAYS.map((w) => `
        <label class="chip-check">
          <input type="checkbox" class="ast-sport-cb" value="${w.idx}" /> ${w.short}
        </label>
      `).join('')}
    </div>

    <div class="row" style="justify-content:flex-end;">
      <button class="btn" onclick="closeModal()">Abbrechen</button>
      <button class="btn btn-primary" onclick="applyAssistantPlan()">Wissenschaftlichen Plan erstellen</button>
    </div>
  `);
}

function toggleAstSplitRow() {
  const days = document.getElementById('astDays')?.value;
  document.getElementById('astSplitRow')?.classList.toggle('hidden', days !== '3');
}

function applyAssistantPlan() {
  const goal = document.getElementById('astGoal').value;
  const level = document.getElementById('astLevel').value;
  const daysPerWeek = Number(document.getElementById('astDays').value);
  const timeBudget = document.getElementById('astBudget').value;
  const splitStyle = document.getElementById('astSplitStyle')?.value || 'auto';
  const equipmentProfile = document.getElementById('astEquip').value;
  const avoidJoints = Array.from(document.querySelectorAll('.ast-joint-cb:checked')).map((c) => c.value);
  const sportType = document.getElementById('astSportType').value;
  const sportDays = Array.from(document.querySelectorAll('.ast-sport-cb:checked')).map((c) => Number(c.value));

  const result = generateSciencePlan({
    goal, level, daysPerWeek, splitStyle, timeBudget,
    equipmentProfile, avoidJoints, sportType, sportDays
  });

  state.plan = result.plan;
  state.settings.goal = goal;
  state.settings.level = level;
  state.settings.sportType = sportType;
  state.activeSession = null;
  saveState();
  closeModal();
  switchTab('plan');
  showToast('Wissenschaftlicher Plan erstellt!');
}

function startBlankPlan() {
  const d1 = { id: uid('day'), name: 'Tag 1', exercises: [] };
  const schedule = {};
  WEEKDAYS.forEach((w) => { schedule[w.idx] = { type: 'rest' }; });
  schedule[1] = { type: 'day', dayId: d1.id };
  state.plan = { id: uid('plan'), name: 'Mein Trainingsplan', days: [d1], schedule };
  state.activeSession = null;
  saveState();
  switchTab('plan');
  showToast('Leerer Plan angelegt – füge jetzt Übungen hinzu.');
}

async function handleJsonFile(event) {
  const file = event.target.files?.[0];
  event.target.value = '';
  if (!file) return;
  try {
    const parsed = JSON.parse(await file.text());
    if (parsed.kind === 'full-backup' && parsed.data) {
      state = migrateState({
        plan: parsed.data.plan || null,
        logs: Array.isArray(parsed.data.logs) ? parsed.data.logs : [],
        settings: { ...state.settings, ...(parsed.data.settings || {}) }
      });
      saveState();
      render();
      showToast('Voll-Backup wiederhergestellt!');
    } else if (parsed.kind === 'plan-template' && parsed.plan) {
      state.plan = parsed.plan;
      state.activeSession = null;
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

function openEditExerciseModal(dayId, exId) {
  const day = state.plan?.days.find((d) => d.id === dayId);
  if (!day) return;
  const ex = exId ? day.exercises.find((e) => e.id === exId) : {
    id: null, dbId: null, name: '', muscle: 'Brust', weight: '', weightType: '', equipment: '',
    sets: 3, reps: 10, topSetNote: '', note: '', cue: '', maxedOut: false
  };

  openModal(`
    <h3 style="margin:0 0 10px;">${exId ? 'Übung bearbeiten' : 'Neue Übung'} (${esc(day.name)})</h3>

    <label class="field-label">Schnellauswahl aus Übungsdatenbank (${EXERCISES.length} Übungen, optional)</label>
    <select id="exDbPicker" onchange="fillFromDbPicker(this.value)" style="margin-bottom:10px;">
      <option value="">– Frei eingeben oder aus Datenbank wählen –</option>
      ${EXERCISES.map((e) => `<option value="${e.id}" ${e.id === ex.dbId ? 'selected' : ''}>${esc(e.name)} (${esc(e.uiGroup)} · ${esc(e.equipment)})</option>`).join('')}
    </select>

    <label class="field-label">Übungsname</label>
    <input id="exName" value="${esc(ex.name)}" placeholder="z. B. Brustpresse-Maschine" style="margin-bottom:8px;" />

    <label class="field-label">Muskelgruppe</label>
    <select id="exMuscle" style="margin-bottom:8px;">
      ${MUSCLE_GROUPS.map((m) => `<option value="${esc(m)}" ${m === ex.muscle ? 'selected' : ''}>${esc(m)}</option>`).join('')}
    </select>

    <div class="grid-3" style="margin-bottom:8px;">
      <div>
        <label class="field-label">Gewicht</label>
        <input id="exWeight" type="number" step="0.5" placeholder="?" value="${ex.weight === null || ex.weight === undefined ? '' : ex.weight}" />
      </div>
      <div>
        <label class="field-label">Sätze</label>
        <input id="exSets" type="number" min="1" max="15" value="${ex.sets || 3}" />
      </div>
      <div>
        <label class="field-label">Wdh.</label>
        <input id="exReps" type="number" min="1" max="120" value="${ex.reps || 10}" />
      </div>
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
  const day = state.plan?.days.find((d) => d.id === dayId);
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
  const day = state.plan?.days.find((d) => d.id === dayId);
  if (!day) return;
  day.exercises = day.exercises.filter((e) => e.id !== exId);
  saveState();
  closeModal();
  render();
  showToast('Übung gelöscht');
}

function movePlanEx(dayId, idx, dir) {
  const day = state.plan?.days.find((d) => d.id === dayId);
  if (!day) return;
  const to = idx + dir;
  if (to < 0 || to >= day.exercises.length) return;
  [day.exercises[idx], day.exercises[to]] = [day.exercises[to], day.exercises[idx]];
  saveState();
  render();
}

function openAddSessionExModal() {
  openModal(`
    <h3 style="margin:0 0 8px;">Übung für heute hinzufügen</h3>
    <label class="field-label">Aus Datenbank wählen (optional)</label>
    <select onchange="fillSessionExFromDb(this.value)" style="margin-bottom:8px;">
      <option value="">– Frei eingeben –</option>
      ${EXERCISES.map((e) => `<option value="${e.id}">${esc(e.name)} (${esc(e.uiGroup)})</option>`).join('')}
    </select>
    <label class="field-label">Übungsname</label>
    <input id="sessExName" placeholder="z. B. Face Pulls" style="margin-bottom:8px;" />
    <div class="grid-3" style="margin-bottom:10px;">
      <div><label class="field-label">Gewicht</label><input id="sessExW" type="number" step="0.5" placeholder="?" /></div>
      <div><label class="field-label">Sätze</label><input id="sessExS" type="number" value="3" /></div>
      <div><label class="field-label">Wdh.</label><input id="sessExR" type="number" value="12" /></div>
    </div>
    <div class="row" style="justify-content:flex-end;">
      <button class="btn" onclick="closeModal()">Abbrechen</button>
      <button class="btn btn-primary" onclick="confirmAddSessionEx()">Hinzufügen</button>
    </div>
  `);
}

function fillSessionExFromDb(dbId) {
  const dbEx = findExerciseById(dbId);
  if (!dbEx) return;
  document.getElementById('sessExName').value = dbEx.name;
  if (dbEx.defaultRepRange) {
    document.getElementById('sessExR').value = Math.round((dbEx.defaultRepRange[0] + dbEx.defaultRepRange[1]) / 2);
  }
}

function confirmAddSessionEx() {
  const name = document.getElementById('sessExName').value.trim();
  if (!name || !state.activeSession) return;
  const wRaw = document.getElementById('sessExW').value.trim();
  const sCount = Math.max(1, Number(document.getElementById('sessExS').value) || 3);
  const reps = Math.max(1, Number(document.getElementById('sessExR').value) || 12);
  const dbEx = matchExerciseByName(name)?.exercise || null;

  state.activeSession.exercises.push({
    exId: uid('ex'),
    dbId: dbEx ? dbEx.id : null,
    name,
    muscle: dbEx ? dbEx.uiGroup : guessMuscleFallback(name),
    weightType: dbEx?.defaultWeightType || '',
    equipment: dbEx?.equipment || '',
    origWeight: null,
    origSets: sCount,
    origReps: reps,
    topSetNote: '',
    note: '',
    cue: dbEx?.cue || '',
    maxedOut: false,
    showCue: false,
    sets: Array.from({ length: sCount }, () => ({ weight: wRaw === '' ? '' : Number(wRaw), reps, done: false, isTopSet: false }))
  });
  state.activeSession.structureChanged = true;
  saveState();
  closeModal();
  render();
}

function openSwitchDayConfirm() {
  const days = state.plan?.days || [];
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
  if (!confirm('Aktuelle Trainingseinheit wirklich verwerfen?')) return;
  state.activeSession = null;
  stopRestTimer();
  saveState();
  render();
}

function viewLogDetails(logId) {
  const l = state.logs.find((x) => x.id === logId);
  if (!l) return;
  openModal(`
    <h3 style="margin:0 0 4px;">${esc(l.dayName)} • ${l.date.slice(0, 10)}</h3>
    <div class="small muted" style="margin-bottom:10px;">Dauer: ${Math.round((l.durationSec || 0) / 60)} Min. • Volumen: ${l.totalVolume} kg</div>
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
  if (!confirm('Diesen Trainingseintrag löschen?')) return;
  state.logs = state.logs.filter((l) => l.id !== logId);
  saveState();
  render();
}

function updateWeekdaySchedule(wIdx, val) {
  if (!state.plan.schedule) state.plan.schedule = {};
  if (val === 'rest') state.plan.schedule[wIdx] = { type: 'rest' };
  else if (val === 'sport') state.plan.schedule[wIdx] = { type: 'sport', label: 'Volleyball' };
  else if (val.startsWith('day:')) state.plan.schedule[wIdx] = { type: 'day', dayId: val.slice(4) };
  saveState();
  render();
}

function updateWeekdaySportLabel(wIdx, label) {
  if (state.plan?.schedule?.[wIdx]) {
    state.plan.schedule[wIdx].label = label.trim() || 'Sport';
    saveState();
  }
}

function addNewDayPrompt() {
  const name = prompt('Name des neuen Trainingstags (z. B. Push, Pull, Beine, Ganzkörper):');
  if (!name || !name.trim()) return;
  state.plan.days.push({ id: uid('day'), name: name.trim(), exercises: [] });
  saveState();
  render();
}

function renameDayPrompt(dayId) {
  const d = state.plan?.days.find((x) => x.id === dayId);
  if (!d) return;
  const name = prompt('Neuer Name für den Trainingstag:', d.name);
  if (!name || !name.trim()) return;
  d.name = name.trim();
  saveState();
  render();
}

function deleteDay(dayId) {
  if (!confirm('Diesen Trainingstag wirklich löschen?')) return;
  state.plan.days = state.plan.days.filter((d) => d.id !== dayId);
  Object.keys(state.plan.schedule || {}).forEach((k) => {
    if (state.plan.schedule[k]?.dayId === dayId) state.plan.schedule[k] = { type: 'rest' };
  });
  saveState();
  render();
}

function renamePlanPrompt() {
  const name = prompt('Name deines Trainingsplans:', state.plan?.name || '');
  if (!name || !name.trim()) return;
  state.plan.name = name.trim();
  saveState();
  render();
}

function setTheme(t) { state.settings.theme = t; saveState(); render(); }
function setWeightStep(st) { state.settings.weightStep = st; saveState(); render(); }
function setRestPreset(sec) { state.settings.smartRest = false; state.settings.restSec = sec; saveState(); render(); }
function toggleSmartRest() { state.settings.smartRest = !state.settings.smartRest; saveState(); render(); }
function setStatsEx(val) { selectedStatsEx = val; render(); }
function setStatsMetric(m) { statsMetric = m; render(); }
function setStatsVolMode(m) { statsVolMode = m; render(); }
function updateProfileSetting(key, val) { state.settings[key] = val; saveState(); render(); showToast('Profil aktualisiert'); }
function updateBoolSetting(key, val) { state.settings[key] = Boolean(val); saveState(); showToast('Einstellung gespeichert'); }

function resetAllData() {
  if (!confirm('Wirklich alle Pläne und Logs auf diesem Gerät löschen? Exportiere ggf. vorher ein Backup!')) return;
  localStorage.removeItem(STORAGE_KEY);
  state = defaultState();
  stopRestTimer();
  switchTab('workout');
  showToast('Alle lokalen Daten gelöscht');
}

/* ============================================================================
   GLOBAL WINDOW BINDINGS FOR INLINE EVENT HANDLERS
   ============================================================================ */
Object.assign(window, {
  applySwUpdate, triggerInstall, switchTab, closeModal,
  adjustRest, stopRestTimer, startRestTimer, toggleStopwatch,
  handleSpreadsheetFile, handleJsonFile, downloadCsvTemplate,
  exportFullBackup, exportPlanTemplateJson, exportLogsCsv, copyShareLink,
  confirmSharedPlanImport, startSessionForDay, adjustSetVal, setDirectVal,
  toggleSetDone, toggleSessionCue, addSetToSessionEx, removeSetFromSessionEx,
  moveSessionEx, openSwapSessionExModal, applySessionExSwap,
  openFinishWorkoutModal, confirmFinishWorkout, openAddSessionExModal,
  fillSessionExFromDb, confirmAddSessionEx, openSwitchDayConfirm, discardActiveSession,
  openAssistantModal, toggleAstSplitRow, applyAssistantPlan, startBlankPlan,
  updatePendingImportName, togglePendingSheet, autoFixSwappedCols,
  cancelSpreadsheetImport, finalizeSpreadsheetImport,
  renamePlanPrompt, addNewDayPrompt, renameDayPrompt, deleteDay,
  updateWeekdaySchedule, updateWeekdaySportLabel,
  openEditExerciseModal, fillFromDbPicker, saveExerciseModal, deleteExercise, movePlanEx,
  viewLogDetails, deleteLog,
  setTheme, setWeightStep, setRestPreset, toggleSmartRest,
  setStatsEx, setStatsMetric, setStatsVolMode,
  updateProfileSetting, updateBoolSetting, resetAllData
});

/* ============================================================================
   BOOT
   ============================================================================ */
applyTheme();
registerServiceWorker();
ensureStopwatchLoop();
render();
checkUrlHashImport();
