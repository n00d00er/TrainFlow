/**
 * TrainFlow – Evidenzbasierte Planungs- & Analyse-Engine (v2.0)
 * Verbindet data/science-rules.js und data/exercises.js für:
 *  - Wissenschaftlichen Plan-Assistenten (inkl. Gelenkfilter, Zeitbudget & Sport-Puffer)
 *  - Fraktionale Volumen- & Balance-Analyse (1,0 direkt / 0,5 synergistisch)
 *  - Regelbasierte, evidenzmarkierte Verbesserungsvorschläge
 */

import {
  SCIENCE_RULES,
  classifyVolumeZone,
  getRestRecommendation,
  evaluateFractionalBalance,
  scoreExerciseOrder
} from '../data/science-rules.js';

import {
  EXERCISES,
  findExerciseById,
  matchExerciseByName,
  filterExercises,
  calculatePlanFractionalVolume
} from '../data/exercises.js';

function makeUid(prefix = 'id') {
  return prefix + '_' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
}

function round1(n) { return Math.round(n * 10) / 10; }
function round2(n) { return Math.round(n * 100) / 100; }

/**
 * Hilfsfunktion: ordnet einer gespeicherten Plan-Übung (per dbId oder Name)
 * den passenden Eintrag aus der wissenschaftlichen Übungsdatenbank zu.
 */
export function resolveDbExercise(item) {
  if (!item) return null;
  if (item.dbId) {
    const byId = findExerciseById(item.dbId);
    if (byId) return byId;
  }
  const matched = matchExerciseByName(item.name);
  return matched ? matched.exercise : null;
}

/**
 * Empfiehlt eine sinnvolle Satzpause in Sekunden für die jeweilige Übung & das Nutzerziel.
 */
export function getSmartRestSec(goalId, item, fallbackSec = 90) {
  const dbEx = resolveDbExercise(item);
  if (!dbEx) return fallbackSec;
  return getRestRecommendation(goalId || 'hypertrophie', dbEx);
}

/**
 * Wählt die bestpassende Übung für ein Bewegungsmuster anhand von Ziel, Equipment,
 * Gelenk-Einschränkungen, Sportbezug und bereits verwendeten Übungen.
 */
function pickExerciseForPattern(pattern, {
  equipmentProfile = 'studio',
  avoidJoints = [],
  goal = 'hypertrophie',
  sportType = '',
  usedInDay = new Set(),
  usedInPlan = new Set()
}) {
  let pool = filterExercises({ pattern, equipmentProfile, avoidJoints });
  // Fallback 1: Falls Gelenkfilter zu streng für Home/Hanteln, entspanne nur Equipment auf studio/home-kompatibel
  if (!pool.length && equipmentProfile === 'home') {
    pool = filterExercises({ pattern, equipmentProfile: 'hanteln', avoidJoints });
  }
  // Fallback 2: Falls immer noch leer, ignoriere avoidJoints und nimm sanfteste Alternative im Equipment
  if (!pool.length) {
    pool = filterExercises({ pattern, equipmentProfile });
  }
  // Fallback 3: Beliebige Übung dieses Bewegungsmusters
  if (!pool.length) {
    pool = EXERCISES.filter((e) => e.pattern === pattern);
  }
  if (!pool.length) return null;

  // Bevorzuge Übungen, die heute noch nicht vorkommen
  const notInDay = pool.filter((e) => !usedInDay.has(e.id));
  const candidates = notInDay.length ? notInDay : pool;

  const scored = candidates.map((ex) => {
    let score = 0;
    // Variation über verschiedene Tage bevorzugen
    if (!usedInPlan.has(ex.id)) score += 3;

    // Equipment-Passung: Im vollen Studio für Kraft echte Freihantel-Verbundübungen bevorzugen,
    // bei Maschinen-Profil Maschinen/Kabel bevorzugen.
    if (equipmentProfile === 'studio' && goal === 'kraft' && ex.category === 'compound') {
      if (ex.equipment === 'Freihantel') score += 3.5;
    } else if (equipmentProfile === 'maschinen') {
      if (ex.equipment === 'Maschine' || ex.equipment === 'Kabel') score += 2.5;
    }

    // Zielspezifische Kriterien
    if (goal === 'hypertrophie') {
      if (ex.lengthenedBias) score += 2.2;
      if (ex.fatigue <= 2) score += 0.6;
    } else if (goal === 'kraft') {
      score += (ex.fatigue || 1) * 0.9;
      if (ex.category === 'compound') score += 1.5;
    } else if (goal === 'athletik' || sportType) {
      score += (ex.athleticValue || 1) * 1.6;
      if (ex.fatigue <= 2 && ex.category === 'compound') score += 0.5;
    } else if (goal === 'zeiteffizient') {
      if (ex.category === 'compound') score += 2.0;
      if (ex.skill <= 2) score += 0.8;
    }

    // Gelenkschonung leicht belohnen
    if (ex.jointFriendly?.shoulder && ex.jointFriendly?.knee && ex.jointFriendly?.lowerBack) {
      score += 0.4;
    }
    return { ex, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored[0].ex;
}

/**
 * Berechnet den minimalen vorwärtsgerichteten Tagesabstand (1..7) von dayA zum nächsten Tag in targetDays.
 */
function minDaysUntilNext(dayA, targetDays) {
  if (!targetDays || !targetDays.length) return 7;
  let best = 7;
  for (const t of targetDays) {
    const diff = (t - dayA + 7) % 7;
    if (diff < best) best = diff;
  }
  return best;
}

/**
 * Verteilt Krafttage intelligent auf die 7 Wochentage unter Berücksichtigung von Sporttagen
 * (Bein-/Unterkörper-/GK-Tage halten möglichst ≥48–72 h Abstand vor Sporttagen).
 */
function buildSmartSchedule(days, sportDays = [], sportType = '') {
  const schedule = {};
  const allWeekdays = [1, 2, 3, 4, 5, 6, 0]; // Mo..So
  allWeekdays.forEach((w) => { schedule[w] = { type: 'rest' }; });

  const sportLabel = sportType === 'volleyball_ballsport'
    ? 'Volleyball / Ballsport'
    : (sportType === 'laufen_ausdauer' ? 'Laufen / Ausdauer' : 'Zusatzsport');

  const cleanSportDays = Array.from(new Set((sportDays || []).map(Number).filter((n) => n >= 0 && n <= 6)));
  cleanSportDays.forEach((wIdx) => {
    schedule[wIdx] = { type: 'sport', label: sportLabel };
  });

  const freeSlots = allWeekdays.filter((w) => schedule[w].type === 'rest');
  if (!freeSlots.length || !days.length) return schedule;

  // 1. Zuerst Bein-/Unterkörper-Tage so platzieren, dass maximaler Abstand zum NÄCHSTEN Sporttag bleibt
  const usedSlots = new Set();
  const isLowerLike = (d) => ['legs', 'lower', 'fullbody'].includes(d.role);

  const orderedDays = [
    ...days.filter((d) => d.role === 'legs' || d.role === 'lower'),
    ...days.filter((d) => d.role === 'fullbody'),
    ...days.filter((d) => !isLowerLike(d))
  ];

  // Bevorzugte Wochentagsmuster je nach Anzahl Krafttage (wenn kein Sport blockiert)
  const preferredByCount = {
    1: [1, 3, 5, 6, 2, 4, 0],
    2: [1, 4, 2, 5, 3, 6, 0],
    3: [1, 5, 6, 3, 2, 4, 0],
    4: [1, 2, 4, 5, 6, 3, 0],
    5: [1, 2, 3, 5, 6, 4, 0]
  };
  const prefOrder = preferredByCount[Math.min(5, days.length)] || allWeekdays;

  for (const day of orderedDays) {
    const avail = freeSlots.filter((s) => !usedSlots.has(s));
    if (!avail.length) break;

    let bestSlot = avail[0];
    let bestScore = -999;

    for (const slot of avail) {
      let score = 0;
      const daysBeforeSport = minDaysUntilNext(slot, cleanSportDays);
      const prevSlot = (slot + 6) % 7;
      const nextSlot = (slot + 1) % 7;

      // Sport-Abstand: Beine/UK nicht direkt 1 Tag vor Sport!
      if (cleanSportDays.length) {
        if (isLowerLike(day)) {
          if (daysBeforeSport >= 3) score += 20;
          else if (daysBeforeSport === 2) score += 12;
          else if (daysBeforeSport === 1) score -= 25;
        } else if (day.role === 'push' && sportType === 'volleyball_ballsport') {
          if (daysBeforeSport >= 2) score += 8;
          else if (daysBeforeSport === 1) score -= 5;
        }
      }

      // Vermeide direkt aufeinanderfolgende Tage gleicher Muskelgruppen / zu viele Tage am Stück
      if (usedSlots.has(prevSlot)) score -= (isLowerLike(day) ? 6 : 2);
      if (usedSlots.has(nextSlot)) score -= (isLowerLike(day) ? 6 : 2);

      // Leichte Bevorzugung der Standard-Tagesverteilung
      const pIdx = prefOrder.indexOf(slot);
      score += (7 - (pIdx >= 0 ? pIdx : 7)) * 0.4;

      if (score > bestScore) {
        bestScore = score;
        bestSlot = slot;
      }
    }

    usedSlots.add(bestSlot);
    schedule[bestSlot] = { type: 'day', dayId: day.id };
  }

  return schedule;
}

/**
 * Erstellt einen wissenschaftlich fundierten Trainingsplan anhand der Nutzerangaben.
 */
export function generateSciencePlan({
  goal = 'hypertrophie',
  daysPerWeek = 3,
  splitStyle = 'auto', // 'auto' | 'ppl' | 'gk'
  timeBudget = '60',   // '40' | '60' | '80'
  equipmentProfile = 'studio', // 'studio' | 'maschinen' | 'hanteln' | 'home'
  level = 'fortgeschritten',   // 'einsteiger' | 'fortgeschritten' | 'erfahren'
  avoidJoints = [],            // ['shoulder', 'knee', 'lowerBack']
  sportType = '',              // '' | 'volleyball_ballsport' | 'laufen_ausdauer' | 'allgemein'
  sportDays = []
} = {}) {
  const goalCfg = SCIENCE_RULES.goals[goal] || SCIENCE_RULES.goals.hypertrophie;
  const budgetCfg = SCIENCE_RULES.timeBudgets[String(timeBudget)] || SCIENCE_RULES.timeBudgets['60'];
  const sportCfg = sportType ? SCIENCE_RULES.sportIntegration[sportType] : null;
  const dKey = String(Math.max(1, Math.min(5, Number(daysPerWeek) || 3)));
  let template = SCIENCE_RULES.splitTemplates[dKey];

  let chosenSplitName = template.name;
  let daySpecs = template.days;
  let splitReason = `Ausgewählter Split für ${dKey} Trainingstage/Woche.`;

  // Bei 3 Tagen: für Maximalkraft oder auf Wunsch Ganzkörper 3×/Wo. (höhere Frequenz pro Muster)
  if (dKey === '3' && template.strengthAlternative && (splitStyle === 'gk' || (splitStyle === 'auto' && (goal === 'kraft' || level === 'einsteiger')))) {
    chosenSplitName = template.strengthAlternative.name;
    daySpecs = template.strengthAlternative.days;
    splitReason = 'Bei 3 Tagen mit Fokus Kraft/Einstieg ermöglicht Ganzkörper 3×/Wo. eine höhere wöchentliche Frequenz pro Bewegungsmuster (Pelland et al. 2024).';
  } else if (dKey === '3') {
    splitReason = 'Push/Pull/Beine trennt Muskelgruppen sauber pro Einheit und erlaubt fokussiertes Volumen pro Tag – besonders praktisch neben Zusatzsport.';
  } else if (dKey === '4') {
    splitReason = 'Oberkörper/Unterkörper (2×/Wo. pro Muskelgruppe) verteilt hohes Wochenvolumen mit hoher Satzqualität.';
  }

  // Basis-Satzanzahl nach Level, Ziel & Zeitbudget
  const levelBase = level === 'einsteiger' ? 3 : (level === 'erfahren' ? 4 : 3.5);
  const usedInPlan = new Set();

  const builtDays = daySpecs.map((spec) => {
    const patterns = [...spec.patterns];

    // Sport-spezifische Anpassung (z. B. bei Ballsport sicherstellen, dass Prehab/Soleus abgedeckt ist)
    if (sportCfg && sportType === 'volleyball_ballsport') {
      if ((spec.role === 'pull' || spec.role === 'upper') && !patterns.includes('pull_rear_delt')) {
        patterns.push('pull_rear_delt');
      }
      if ((spec.role === 'legs' || spec.role === 'lower') && !patterns.includes('calves_bent')) {
        patterns.push('calves_bent');
      }
    }

    // Bei kurzem Zeitbudget (~40 Min.) auf max. 5 Kernmuster je Tag straffen
    const trimmedPatterns = String(timeBudget) === '40' ? patterns.slice(0, 5) : patterns;
    const usedInDay = new Set();
    const rawItems = [];

    trimmedPatterns.forEach((pat, idx) => {
      const dbEx = pickExerciseForPattern(pat, {
        equipmentProfile,
        avoidJoints,
        goal,
        sportType,
        usedInDay,
        usedInPlan
      });
      if (!dbEx) return;
      usedInDay.add(dbEx.id);
      usedInPlan.add(dbEx.id);

      // Ziel-Wiederholungszahl aus Ziel-Profil bestimmen
      const isMainCompound = dbEx.category === 'compound' && idx < 2;
      let repTuple = dbEx.defaultRepRange || [8, 12];
      if (dbEx.defaultWeightType === 'time') {
        repTuple = [30, 60];
      } else if (dbEx.category === 'core' || dbEx.category === 'prehab') {
        repTuple = goalCfg.repRanges.core || [12, 18];
      } else if (dbEx.category === 'isolation') {
        repTuple = goalCfg.repRanges.isolation || [10, 15];
      } else if (isMainCompound) {
        repTuple = goalCfg.repRanges.compound || [6, 10];
      } else {
        repTuple = goalCfg.repRanges.secondaryCompound || [8, 12];
      }
      const targetReps = Math.round((repTuple[0] + repTuple[1]) / 2);

      // Satzanzahl nach Kategorie, Level, Ziel & Sport-Anpassung
      let sets = dbEx.category === 'compound'
        ? Math.round(levelBase * goalCfg.volumeMultiplier)
        : Math.round((levelBase - 0.5) * goalCfg.volumeMultiplier);

      if (sportCfg && sportCfg.volumeAdjustment) {
        const prim = dbEx.primary[0];
        if (sportCfg.volumeAdjustment[prim]) {
          sets = Math.round(sets * sportCfg.volumeAdjustment[prim]);
        }
      }
      sets = Math.max(2, Math.min(5, sets));

      const rirRange = dbEx.category === 'compound' ? goalCfg.rirTargets.compound : goalCfg.rirTargets.isolation;
      const restSec = getRestRecommendation(goal, dbEx);
      const rirNote = `Ziel: ${repTuple[0]}–${repTuple[1]} Wdh. (${rirRange[0]}–${rirRange[1]} RIR) · Pause ~${restSec}s`;

      rawItems.push({
        id: makeUid('ex'),
        dbId: dbEx.id,
        name: dbEx.name,
        muscle: dbEx.uiGroup,
        weight: null,
        weightType: dbEx.defaultWeightType || 'total',
        equipment: dbEx.equipment || '',
        sets,
        reps: targetReps,
        topSetNote: '',
        note: `${rirNote}${dbEx.cue ? ' | ' + dbEx.cue : ''}`,
        cue: dbEx.cue || '',
        maxedOut: false,
        _orderScore: scoreExerciseOrder(dbEx),
        _pattern: pat
      });
    });

    // Zeitbudget-Cap sauber einhalten (Sätze proportional drosseln, falls über maxSetsPerDay)
    let sumSets = rawItems.reduce((a, b) => a + b.sets, 0);
    while (sumSets > budgetCfg.maxSetsPerDay) {
      // Zuerst bei Isolationen/späteren Übungen mit >2 Sätzen kürzen
      const reducible = [...rawItems].reverse().find((x) => x.sets > 2);
      if (!reducible) break;
      reducible.sets -= 1;
      sumSets -= 1;
    }

    // Bei Push-Tagen bewusste Pausenlogik (Trizeps nach Drückübungen, vor Butterfly/Seitheben) erhalten;
    // sonst streng nach wissenschaftlichem Reihenfolge-Score sortieren.
    if (spec.role !== 'push') {
      rawItems.sort((a, b) => a._orderScore - b._orderScore);
    }

    const cleanExercises = rawItems.map(({ _orderScore, _pattern, ...rest }) => rest);
    return {
      id: makeUid('day'),
      name: spec.name,
      role: spec.role,
      exercises: cleanExercises
    };
  });

  const schedule = buildSmartSchedule(builtDays, sportDays, sportType);
  const plan = {
    id: makeUid('plan'),
    name: `${chosenSplitName} – ${goalCfg.label.split(' ')[0]}`,
    meta: {
      generatedBy: 'science-engine-v2',
      goal,
      level,
      timeBudget,
      equipmentProfile,
      avoidJoints,
      sportType,
      splitReason,
      goalRationale: goalCfg.rationale,
      sportRationale: sportCfg ? sportCfg.rationale : ''
    },
    days: builtDays.map(({ role, ...d }) => d),
    schedule
  };

  const vol = calculatePlanFractionalVolume(plan);
  const bal = evaluateFractionalBalance(vol.fractional);
  return {
    plan,
    summary: {
      splitName: chosenSplitName,
      splitReason,
      goalRationale: goalCfg.rationale,
      sportRationale: sportCfg ? sportCfg.rationale : '',
      fractionalVolume: vol.fractional,
      balance: bal
    }
  };
}

/**
 * Vollständige wissenschaftliche Plan- & Log-Analyse für Grafiken und Tipps-Reiter.
 */
export function analyzePlanScience(plan, logs = [], settings = {}) {
  const level = settings.level || plan?.meta?.level || 'fortgeschritten';
  const goal = settings.goal || plan?.meta?.goal || 'hypertrophie';
  const sportType = settings.sportType || plan?.meta?.sportType || '';
  const tips = [];

  if (!plan || !plan.days || !plan.days.length) {
    return {
      volume: { fractional: {}, direct: {}, patternSets: {}, unmatched: [], zones: {}, matchedCount: 0, totalExercises: 0 },
      balance: null,
      tips: []
    };
  }

  // 1. Fraktionale Volumenberechnung über die Datenbank (1,0 direkt / 0,5 sekundär)
  const vol = calculatePlanFractionalVolume(plan);
  const totalExercises = plan.days.reduce((sum, d) => sum + (d.exercises?.length || 0), 0);
  const matchedCount = totalExercises - vol.unmatched.length;

  const zones = {};
  for (const [mId, fVal] of Object.entries(vol.fractional)) {
    zones[mId] = classifyVolumeZone(mId, fVal, level);
  }

  // 2. Balance-Quoten inkl. Horizontal:Vertikal Pull
  const baseBal = evaluateFractionalBalance(vol.fractional);
  const horizPull = vol.patternSets.pull_horizontal || 0;
  const vertPull = vol.patternSets.pull_vertical || 0;
  const h2vRatio = vertPull > 0 ? round2(horizPull / vertPull) : null;
  const balance = {
    ...baseBal,
    horizontalToVerticalPull: {
      a: horizPull,
      b: vertPull,
      ratio: h2vRatio,
      status: vertPull > 0 && (horizPull / vertPull) < SCIENCE_RULES.balanceRatios.horizontalToVerticalPull.minRecommended ? 'warn' : 'ok'
    }
  };

  // 3. Plan-Struktur, fehlende Gewichte, Reihenfolge, Session-Caps & Gerät am Limit prüfen
  const missingWeights = [];
  const maxedOutList = [];

  for (const day of plan.days) {
    const dayMuscleSets = {};
    let bicepsIdx = -1;
    let sawBicepsBeforeBack = false;
    let firstEarlyIsoIdx = -1;
    let sawHeavyAfterIso = false;
    let dayTotalSets = 0;

    (day.exercises || []).forEach((item, idx) => {
      const sets = Number(item.sets) || 0;
      dayTotalSets += sets;
      const dbEx = resolveDbExercise(item);

      if (item.weight === null || item.weight === '' || item.weight === undefined) {
        missingWeights.push(`${item.name} (${day.name})`);
      }
      if (item.maxedOut) {
        maxedOutList.push({
          name: item.name,
          dayName: day.name,
          customTip: dbEx?.maxedOutTip || ''
        });
      }

      if (dbEx) {
        for (const m of dbEx.primary) dayMuscleSets[m] = (dayMuscleSets[m] || 0) + sets;
        for (const m of dbEx.secondary) dayMuscleSets[m] = (dayMuscleSets[m] || 0) + sets * 0.5;

        if (dbEx.pattern === 'biceps' && bicepsIdx < 0) bicepsIdx = idx;
        if ((dbEx.pattern === 'pull_horizontal' || dbEx.pattern === 'pull_vertical') && bicepsIdx >= 0 && idx > bicepsIdx) {
          sawBicepsBeforeBack = true;
        }
        // Bewusster Trizeps-Puffer nach Drückübungen (vor Butterfly/Seitheben) ist KEIN Fehler!
        const isIsolation = dbEx.category === 'isolation' && dbEx.pattern !== 'pull_rear_delt';
        if (isIsolation && firstEarlyIsoIdx < 0) firstEarlyIsoIdx = idx;
        if (dbEx.category === 'compound' && dbEx.fatigue >= 2 && firstEarlyIsoIdx >= 0 && idx > firstEarlyIsoIdx) {
          // Prüfe, ob die frühe Isolation Trizeps war vor einer Drückübung (schlecht!) oder z. B. Butterfly vor Bankdrücken (schlecht!)
          sawHeavyAfterIso = true;
        }
      } else {
        const lower = (item.name || '').toLowerCase();
        if (item.muscle === 'Bizeps' && bicepsIdx < 0) bicepsIdx = idx;
        if (item.muscle === 'Rücken / Lat' && bicepsIdx >= 0 && idx > bicepsIdx) sawBicepsBeforeBack = true;
        if (/butterfly(?!.*rev)|seitheben|wade|bauch/.test(lower) && firstEarlyIsoIdx < 0) firstEarlyIsoIdx = idx;
        if (/squat|kniebeug|beinpresse|bankdrück|brustpresse|schrägbank|schulterdrück|ruder|latzug/.test(lower) && firstEarlyIsoIdx >= 0 && idx > firstEarlyIsoIdx) {
          sawHeavyAfterIso = true;
        }
      }
    });

    if (sawBicepsBeforeBack) {
      tips.push({
        level: 'warn', category: 'Reihenfolge', evidence: 'systematic-review',
        title: `Bizeps vor Rücken in „${day.name}“`,
        text: 'Ein vorermüdeter Bizeps limitiert die Zugleistung bei Rudern/Latzug. Ziehe Bizeps-Übungen ans Ende der Einheit (Grgic et al. 2018).'
      });
    } else if (sawHeavyAfterIso) {
      tips.push({
        level: 'info', category: 'Reihenfolge', evidence: 'systematic-review',
        title: `Isolation vor Mehrgelenksübung in „${day.name}“`,
        text: 'Übungen am Beginn einer Einheit zeigen signifikant größere Kraftzuwächse (Grgic et al. 2018). Setze schwere Grundübungen möglichst vor Isolationen.'
      });
    }

    // Session-Cap Check (> perSessionCap produktive Sätze pro Muskel in 1 Einheit)
    for (const [mId, mSets] of Object.entries(dayMuscleSets)) {
      const tax = SCIENCE_RULES.muscleTaxonomy[mId];
      if (tax && mSets > tax.perSessionCap + 2) {
        tips.push({
          level: 'info', category: 'Volumen-Verteilung', evidence: 'meta-analysis',
          title: `Sehr hohes Tagesvolumen für ${tax.label} in „${day.name}“ (${round1(mSets)} frakt. Sätze)`,
          text: `Über ~${tax.perSessionCap} Sätze pro Muskel in einer einzigen Einheit nehmen Grenzerträge stark ab. Falls möglich, auf 2 Tage aufteilen oder 1–2 Sätze straffen.`
        });
      }
    }

    if (dayTotalSets >= 26) {
      tips.push({
        level: 'info', category: 'Zeitbudget', evidence: 'coaching-heuristic',
        title: `Langer Trainingstag „${day.name}“ (${dayTotalSets} Sätze)`,
        text: `Mit Satzpausen und Aufwärmen dauert diese Einheit oft ~${Math.round(dayTotalSets * 2.5)}–${Math.round(dayTotalSets * 3) + 10} Min.`
      });
    }
  }

  if (missingWeights.length) {
    tips.push({
      level: 'err', category: 'Datenqualität', evidence: 'coaching-heuristic',
      title: `${missingWeights.length} Übung(en) noch ohne Startgewicht`,
      text: `Beim nächsten Training nachtragen: ${missingWeights.slice(0, 4).join(', ')}${missingWeights.length > 4 ? ' …' : ''}.`
    });
  }

  // 4. Fraktionale Volumen-Zonen Checks (MEV / MRV)
  const underMev = [];
  const overMrv = [];
  for (const [mId, z] of Object.entries(zones)) {
    const val = vol.fractional[mId] || 0;
    const tax = SCIENCE_RULES.muscleTaxonomy[mId];
    if (!tax) continue;
    // Nur Muskeln melden, die im Plan überhaupt trainiert werden (oder Kernmuskeln bei >=2 Tagen)
    if (val > 0 && (z.zone === 'below_mv' || z.zone === 'mv_to_mev')) {
      underMev.push(`${tax.label} (${round1(val)} / MEV ${z.landmarks.mev})`);
    } else if (z.zone === 'above_mrv') {
      overMrv.push(`${tax.label} (${round1(val)} / MRV ${z.landmarks.mrv})`);
    }
  }

  if (underMev.length) {
    tips.push({
      level: 'info', category: 'Volumen (MEV)', evidence: 'meta-analysis',
      title: `Knappes Wochenvolumen (fraktional) bei ${underMev.length} Muskelgruppe(n)`,
      text: `Für Level „${level}“ noch unter dem minimal effektiven Volumen (MEV): ${underMev.join(', ')}. 1–2 zusätzliche Sätze können hier spürbar mehr Reiz setzen (Pelland et al. 2024).`
    });
  }
  if (overMrv.length) {
    tips.push({
      level: 'warn', category: 'Regeneration (MRV)', evidence: 'meta-analysis',
      title: `Sehr hohes Wochenvolumen über MRV`,
      text: `Prüfe Erholung und Schlaf bei: ${overMrv.join(', ')}. Bei Leistungsabfall Volumen leicht reduzieren.`
    });
  }

  // 5. Fraktionale Balance-Checks
  if (balance.pullToPushUpper.status === 'warn') {
    tips.push({
      level: 'warn', category: 'Balance (OK)', evidence: 'coaching-heuristic',
      title: `Push-lastiger Oberkörper (${balance.pullToPushUpper.a} Pull : ${balance.pullToPushUpper.b} Push frakt.)`,
      text: SCIENCE_RULES.balanceRatios.pullToPushUpper.rationale
    });
  }
  if (balance.horizontalToVerticalPull.status === 'warn') {
    tips.push({
      level: 'info', category: 'Rücken-Balance', evidence: 'coaching-heuristic',
      title: `Viel vertikales vs. wenig horizontales Ziehen (${balance.horizontalToVerticalPull.a} : ${balance.horizontalToVerticalPull.b} Sätze)`,
      text: SCIENCE_RULES.balanceRatios.horizontalToVerticalPull.rationale
    });
  }
  if (balance.quadsToHamstrings.status === 'warn') {
    tips.push({
      level: 'warn', category: 'Bein-Balance', evidence: 'systematic-review',
      title: `Quadrizeps-lastig (${balance.quadsToHamstrings.a} : ${balance.quadsToHamstrings.b} Beinbeuger frakt.)`,
      text: SCIENCE_RULES.balanceRatios.quadsToHamstrings.rationale
    });
  }

  // 6. Sport-Abstand im Wochenplan prüfen (realer 7-Tage-Zyklus!)
  const sched = plan.schedule || {};
  const sportDayIndices = Object.entries(sched).filter(([, v]) => v?.type === 'sport').map(([k]) => Number(k));
  const assignedKraftDays = Object.entries(sched).filter(([, v]) => v?.type === 'day');

  if (assignedKraftDays.length === 0) {
    tips.push({
      level: 'warn', category: 'Wochenplan', evidence: 'coaching-heuristic',
      title: 'Noch keine Wochentage zugeordnet',
      text: 'Ordne unter „Plan → Wochenplan“ deine Trainingstage den Wochentagen zu, damit TrainFlow dir automatisch den passenden Tag vorschlägt.'
    });
  } else if (sportDayIndices.length > 0) {
    const sportRule = SCIENCE_RULES.sportIntegration[sportType || 'volleyball_ballsport'] || SCIENCE_RULES.sportIntegration.allgemein;
    for (const [wStr, entry] of assignedKraftDays) {
      const wIdx = Number(wStr);
      const day = plan.days.find((d) => d.id === entry.dayId);
      if (!day) continue;
      // Erkenne Bein-/Unterkörper-Tag anhand der enthaltenen Muskeln
      let legSets = 0;
      (day.exercises || []).forEach((it) => {
        const dbEx = resolveDbExercise(it);
        if (dbEx && (dbEx.primary.includes('quadrizeps') || dbEx.primary.includes('beinbeuger') || dbEx.primary.includes('glutes'))) {
          legSets += Number(it.sets) || 0;
        } else if (/beine|unterkörper|legs|lower/i.test(day.name)) {
          legSets += Number(it.sets) || 0;
        }
      });
      if (legSets >= 6) {
        const gapDays = minDaysUntilNext(wIdx, sportDayIndices);
        if (gapDays * 24 < sportRule.minHoursLowerBeforeSport) {
          tips.push({
            level: 'warn', category: 'Sport-Regeneration', evidence: 'systematic-review',
            title: `Knapper Abstand: „${day.name}“ nur ${gapDays * 24} h vor Zusatzsport`,
            text: `${sportRule.rationale} Schiebe den Bein-/Unterkörper-Tag möglichst so, dass mindestens ${sportRule.minHoursLowerBeforeSport} h Erholung vor dem Sport liegen.`
          });
        }
      }
    }
  }

  // 7. Gerät-am-Limit Tipps
  maxedOutList.forEach((m) => {
    tips.push({
      level: 'info', category: 'Gerät am Limit', evidence: 'coaching-heuristic',
      title: `${m.name} (${m.dayName}) ausgemaxt`,
      text: m.customTip || SCIENCE_RULES.progressionRules.maxedOutMachine.strategies.join(' · ')
    });
  });

  // 8. Log-basierte Progressions-Checks (Doppelte Progression, Top-Satz/Back-off, Stagnation, Pause)
  const exHistory = {};
  (logs || []).forEach((l) => {
    (l.exercises || []).forEach((ex) => {
      const done = (ex.sets || []).filter((s) => s.done);
      if (!done.length) return;
      const key = ex.exId || ex.name;
      if (!exHistory[key]) exHistory[key] = { name: ex.name, entries: [] };
      const maxW = Math.max(...done.map((s) => Number(s.weight) || 0));
      const minR = Math.min(...done.map((s) => Number(s.reps) || 0));
      exHistory[key].entries.push({ date: l.date, maxW, minR, sets: done });
    });
  });

  const dpRule = SCIENCE_RULES.progressionRules.doubleProgression;
  const tbRule = SCIENCE_RULES.progressionRules.topSetBackOff;
  const stagRule = SCIENCE_RULES.progressionRules.stagnationAndDetraining;

  for (const day of plan.days) {
    for (const ex of (day.exercises || [])) {
      const hist = exHistory[ex.id];
      if (!hist || !hist.entries.length) continue;

      // Top-Satz / Back-off Check aus letzter Einheit (≥25 % Wdh.-Abfall bei gleichem Gewicht S1 -> S2)
      const latest = hist.entries[hist.entries.length - 1];
      if (latest.sets.length >= 2) {
        const s1 = latest.sets[0];
        const s2 = latest.sets[1];
        if (s1.weight > 0 && s1.weight === s2.weight && s1.reps >= 4 && s2.reps > 0) {
          const dropPct = ((s1.reps - s2.reps) / s1.reps) * 100;
          if (dropPct >= tbRule.repDropThresholdPct) {
            const backOffW = Math.round((s1.weight * 0.85) * 2) / 2;
            tips.push({
              level: 'info', category: 'Top-Satz / Back-off', evidence: 'coaching-heuristic',
              title: `${ex.name}: Starker Wdh.-Abfall (${s1.reps} → ${s2.reps} bei ${s1.weight} kg)`,
              text: `${tbRule.rationale} Beispiel: 1× Top-Satz mit ${s1.weight} kg, danach Back-off-Sätze mit ca. ${backOffW} kg.`
            });
          }
        }
      }

      if (hist.entries.length < 2) continue;
      const last2 = hist.entries.slice(-dpRule.consecutiveSessionsToIncrease);
      const recent3 = hist.entries.slice(-stagRule.stagnationSessions);
      const dbEx = resolveDbExercise(ex);

      if (ex.weightType !== 'time' && !ex.maxedOut && last2.every((e) => e.minR >= (Number(ex.reps) || 10) && e.maxW >= (Number(ex.weight) || 0) && e.maxW > 0)) {
        let bump = settings.weightStep || 2.5;
        if (ex.weightType === 'per_side') bump = dpRule.incrementsKg.dumbbellPerSide;
        else if (dbEx && dbEx.category === 'isolation') bump = dpRule.incrementsKg.isolation;
        else if (dbEx && (dbEx.pattern === 'knee_dominant' || dbEx.pattern === 'hip_hinge')) bump = dpRule.incrementsKg.lowerCompound;

        tips.push({
          level: 'ok', category: 'Steigerungsreif', evidence: 'meta-analysis',
          title: `${ex.name}: Bereit für +${bump} kg`,
          text: `In den letzten ${dpRule.consecutiveSessionsToIncrease} Einheiten hast du alle Ziel-Wdh. (${ex.reps}) sauber getroffen. Steigere beim nächsten Mal auf ca. ${round1((Number(ex.weight) || last2[last2.length - 1].maxW) + bump)} kg.`
        });
      } else if (recent3.length === stagRule.stagnationSessions && recent3.every((e) => e.maxW === recent3[0].maxW) && recent3[recent3.length - 1].minR <= recent3[0].minR) {
        const recRest = getSmartRestSec(goal, ex, 120);
        tips.push({
          level: 'warn', category: 'Stagnation', evidence: 'rct-and-review',
          title: `${ex.name}: ${stagRule.stagnationSessions} Einheiten ohne Fortschritt`,
          text: `Prüfe Satzpause (Empfehlung hier ~${recRest} Sek., Schoenfeld et al. 2016), RIR/Erholung oder wechsle auf 1 Top-Satz + Back-off-Sätze.`
        });
      }
    }

    // Lange Trainingspause (>14 Tage)
    const dayLogs = (logs || []).filter((l) => l.dayId === day.id);
    if (dayLogs.length) {
      const diffDays = Math.floor((Date.now() - new Date(dayLogs[dayLogs.length - 1].date).getTime()) / 86400000);
      if (diffDays >= stagRule.detrainingWarnDays) {
        tips.push({
          level: 'warn', category: 'Wiedereinstieg', evidence: 'coaching-heuristic',
          title: `„${day.name}“ zuletzt vor ${diffDays} Tagen trainiert`,
          text: `Starte nach ≥${stagRule.detrainingWarnDays} Tagen Pause im ersten Durchgang mit ca. −${stagRule.reentryLoadReductionPct} % Last oder +${stagRule.reentryExtraRir} RIR Reserve, um starken Muskelkater zu vermeiden.`
        });
      }
    }
  }

  // 9. Backup-Erinnerung
  if ((logs || []).length >= 3) {
    const lastB = settings.lastBackupAt ? new Date(settings.lastBackupAt) : null;
    const daysSinceB = lastB ? Math.floor((Date.now() - lastB.getTime()) / 86400000) : 999;
    if (daysSinceB >= 14) {
      tips.push({
        level: 'warn', category: 'Datensicherung', evidence: 'coaching-heuristic',
        title: 'Datei-Backup auffrischen empfohlen',
        text: 'Gerade auf iOS kann Safari lokalen Speicher nach längerer Inaktivität bereinigen. Exportiere unter „Mehr“ kurz dein JSON-Backup.'
      });
    }
  }

  return {
    volume: { ...vol, zones, matchedCount, totalExercises },
    balance,
    tips
  };
}
