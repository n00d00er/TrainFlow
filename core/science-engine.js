/**
 * TrainFlow – Personalisierte, evidenzbasierte Planungs- & Analyse-Engine (v3.0)
 * Verbindet data/science-rules.js, data/exercises.js und das lokale Nutzerprofil für:
 *  - Personalisierten Plan-Assistenten (Alter, Geschlecht/Profil, Gewicht, Größe, Fokus, Gelenke, Erholung, Sport)
 *  - Effektive Lastberechnung (inkl. Körpergewichtsanteil bei BW-Übungen & Relativkraft × BW)
 *  - Fraktionale Volumen- & Balance-Analyse mit nutzerangepassten MEV/MAV/MRV-Zonen
 *  - Personalisierte, evidenzmarkierte Verbesserungsvorschläge inkl. Gelenk-Konflikt-Scanner
 */

import {
  SCIENCE_RULES,
  computePersonalProfileModifiers,
  classifyVolumeZone,
  getRestRecommendation,
  evaluateFractionalBalance,
  scoreExerciseOrder,
  getRecoveryAndNutritionGuidance,
  buildWarmupRamp
} from '../data/science-rules.js';

export { getRecoveryAndNutritionGuidance, buildWarmupRamp };

import {
  EXERCISES,
  findExerciseById,
  matchExerciseByName,
  filterExercises,
  getAlternatives,
  calculatePlanFractionalVolume,
  getBodyweightFactor
} from '../data/exercises.js';

function makeUid(prefix = 'id') {
  return prefix + '_' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
}

function round1(n) { return Math.round(n * 10) / 10; }
function round2(n) { return Math.round(n * 100) / 100; }

/**
 * Ordnet einer gespeicherten Plan-Übung (per dbId oder Name) den Eintrag aus der DB zu.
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
 * Berechnet die effektiv bewegte Last (in kg) pro Wiederholung – inkl. Körpergewichtsanteil
 * bei Bodyweight-Übungen (z. B. Klimmzüge, Dips, Liegestütze) und ×2 bei pro Seite/Hantel.
 */
export function computeEffectiveSetLoad(exercise, enteredWeight, userProfile = null) {
  const wType = exercise?.weightType || '';
  if (wType === 'time') return 0;
  const rawW = Number(enteredWeight) || 0;

  if (wType === 'per_side') {
    return rawW * 2;
  }
  if (wType === 'bodyweight_plus') {
    const bw = Number(userProfile?.weightKg);
    if (bw > 25) {
      const dbEx = resolveDbExercise(exercise);
      const factor = getBodyweightFactor(dbEx);
      return round1(bw * factor + rawW);
    }
    return rawW;
  }
  return rawW;
}

/**
 * Empfiehlt eine nutzer- & übungsspezifische Satzpause in Sekunden.
 */
export function getSmartRestSec(goalId, item, fallbackSec = 90, userProfile = null) {
  const dbEx = resolveDbExercise(item);
  if (!dbEx) {
    const mods = computePersonalProfileModifiers(userProfile);
    return Math.max(45, Math.round((fallbackSec * mods.restFactor) / 5) * 5);
  }
  return getRestRecommendation(goalId || 'hypertrophie', dbEx, userProfile);
}

/**
 * Wählt die bestpassende Übung für ein Bewegungsmuster anhand von Profil, Ziel,
 * Equipment, Gelenkschonung, Fokus und Körpergröße.
 */
function pickExerciseForPattern(pattern, {
  equipmentProfile = 'studio',
  avoidJoints = [],
  goal = 'hypertrophie',
  sportType = '',
  focusMuscles = [],
  heightCm = null,
  usedInDay = new Set(),
  usedInPlan = new Set()
}) {
  let pool = filterExercises({ pattern, equipmentProfile, avoidJoints });
  if (!pool.length && equipmentProfile === 'home') {
    pool = filterExercises({ pattern, equipmentProfile: 'hanteln', avoidJoints });
  }
  if (!pool.length) {
    pool = filterExercises({ pattern, equipmentProfile });
  }
  if (!pool.length) {
    pool = EXERCISES.filter((e) => e.pattern === pattern);
  }
  if (!pool.length) return null;

  const notInDay = pool.filter((e) => !usedInDay.has(e.id));
  const candidates = notInDay.length ? notInDay : pool;

  const tallCm = SCIENCE_RULES.userPersonalization?.heightBiomechanics?.tallThresholdCm || 188;

  const scored = candidates.map((ex) => {
    let score = 0;
    if (!usedInPlan.has(ex.id)) score += 3;

    // Equipment-Passung
    if (equipmentProfile === 'studio' && goal === 'kraft' && ex.category === 'compound') {
      if (ex.equipment === 'Freihantel') score += 3.5;
    } else if (equipmentProfile === 'maschinen') {
      if (ex.equipment === 'Maschine' || ex.equipment === 'Kabel') score += 2.5;
    }

    // Zielspezifische Gewichtung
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

    // Schwerpunkt-Muskeln belohnen
    if (focusMuscles.length && ex.primary.some((m) => focusMuscles.includes(m))) {
      score += 1.4;
    }

    // Biomechanische Anpassung bei großer Körpergröße (≥188 cm):
    // Bei Kniebeugen / Rudern rückenfreundliche/stabile Varianten leicht priorisieren
    if (heightCm && heightCm >= tallCm) {
      if (ex.pattern === 'knee_dominant' && ex.jointFriendly?.lowerBack) score += 1.1;
      if (ex.pattern === 'pull_horizontal' && ex.jointFriendly?.lowerBack) score += 0.9;
    }

    if (ex.jointFriendly?.shoulder && ex.jointFriendly?.knee && ex.jointFriendly?.lowerBack) {
      score += 0.4;
    }
    return { ex, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored[0].ex;
}

function minDaysUntilNext(dayA, targetDays) {
  if (!targetDays || !targetDays.length) return 7;
  let best = 7;
  for (const t of targetDays) {
    const diff = (t - dayA + 7) % 7;
    if (diff < best) best = diff;
  }
  return best;
}

function buildSmartSchedule(days, sportDays = [], sportType = '') {
  const schedule = {};
  const allWeekdays = [1, 2, 3, 4, 5, 6, 0];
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

  const usedSlots = new Set();
  const isLowerLike = (d) => ['legs', 'lower', 'fullbody'].includes(d.role);

  const orderedDays = [
    ...days.filter((d) => d.role === 'legs' || d.role === 'lower'),
    ...days.filter((d) => d.role === 'fullbody'),
    ...days.filter((d) => !isLowerLike(d))
  ];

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

      if (usedSlots.has(prevSlot)) score -= (isLowerLike(day) ? 6 : 2);
      if (usedSlots.has(nextSlot)) score -= (isLowerLike(day) ? 6 : 2);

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
 * Erstellt einen wissenschaftlich fundierten, nutzerpersonalisierten Trainingsplan.
 */
/**
 * Gibt alle verfügbaren Split-Optionen für eine gewählte Anzahl Trainingstage/Woche zurück.
 */
export function getSplitOptionsForDays(daysPerWeek = 3) {
  const dKey = String(Math.max(1, Math.min(5, Number(daysPerWeek) || 3)));
  const list = SCIENCE_RULES.splitCatalog?.[dKey];
  if (Array.isArray(list) && list.length) return list;
  const fallback = SCIENCE_RULES.splitTemplates[dKey];
  return [{
    id: `default_${dKey}`,
    name: fallback.name,
    shortName: fallback.name,
    frequencyLabel: '',
    tagline: '',
    pros: '',
    cons: '',
    missedDayResilience: 'medium',
    style: 'frequency',
    reason: `Ausgewählter Split für ${dKey} Trainingstage/Woche.`,
    days: fallback.days
  }];
}

/**
 * Empfiehlt den passendsten Split für die gewählte Tagesanzahl basierend auf Ziel,
 * Erfahrung, Alltags-Flexibilität, Zusatzsport und optionaler Entscheidungshilfe.
 */
export function recommendSplit({
  daysPerWeek = 3,
  goal = 'hypertrophie',
  level = 'fortgeschritten',
  consistency = 'steady', // 'steady' | 'flexible'
  splitPref = 'auto',     // 'auto' | 'frequency' | 'focus' | 'no_legday'
  sportType = ''
} = {}) {
  const dKey = String(Math.max(1, Math.min(5, Number(daysPerWeek) || 3)));
  const options = getSplitOptionsForDays(dKey);
  const byId = (id) => options.find((o) => o.id === id) || options[0];

  if (dKey === '1') {
    return { splitId: 'gk1', reason: 'Bei 1 Tag/Woche trifft ein Ganzkörperplan alle großen Muskelgruppen in einer Einheit.' };
  }
  if (dKey === '2') {
    if (splitPref === 'focus' && consistency === 'steady') {
      return { splitId: 'ul2', reason: 'Du bevorzugst fokussierte Einheiten pro Körperregion – Oberkörper/Unterkörper trennt beide Hälften klar.' };
    }
    return {
      splitId: 'gk2',
      reason: consistency === 'flexible'
        ? '2× Ganzkörper verzeiht ausgefallene Tage perfekt und hält den ganzen Körper im Rhythmus.'
        : '2× Ganzkörper trifft jeden Muskel 2× pro Woche – das bringt bei 2 Tagen die besten Fortschritte.'
    };
  }
  if (dKey === '3') {
    if (splitPref === 'focus') {
      if (sportType) {
        return { splitId: 'ppl3', reason: 'Push/Pull/Beine gibt dir klare Fokus-Tage und lässt sich beim Beintag sauber um deinen Zusatzsport herumlegen.' };
      }
      return { splitId: 'ppl3', reason: 'Push/Pull/Beine trennt Drücken, Ziehen und Beine klar – starker Muskel-Fokus pro Einheit.' };
    }
    if (consistency === 'flexible' || level === 'einsteiger' || goal === 'kraft' || goal === 'zeiteffizient') {
      return {
        splitId: 'gk3',
        reason: consistency === 'flexible'
          ? 'Weil mal ein Tag ausfallen kann, ist 3× Ganzkörper ideal: Selbst mit 2 Einheiten bleibt dein ganzer Körper ausgeglichen trainiert.'
          : (goal === 'kraft'
              ? 'Für Maximalkraft bringt 3× Ganzkörper die höchste Frequenz auf den Grundübungen.'
              : '3× Ganzkörper bietet eine hohe Reiz-Frequenz pro Muskel und schnelles Lernen der Technik.')
      };
    }
    if (splitPref === 'frequency' || goal === 'hypertrophie' || goal === 'athletik') {
      if (sportType === 'volleyball_ballsport' && splitPref === 'auto') {
        return { splitId: 'ppl3', reason: 'Neben Ballsport trennt Push/Pull/Beine den Beintag sauber vom Hallentraining, damit die Beine frisch bleiben.' };
      }
      return {
        splitId: 'ul_fb3',
        reason: 'OK / UK / Ganzkörper trifft jeden Muskel 2× pro Woche – ohne dass sich jeder Tag wie ein kompletter Ganzkörper-Tag anfühlt.'
      };
    }
    return { splitId: byId('ul_fb3').id, reason: byId('ul_fb3').reason };
  }
  if (dKey === '4') {
    if (splitPref === 'no_legday' || consistency === 'flexible') {
      return {
        splitId: 'pp4',
        reason: splitPref === 'no_legday'
          ? 'Push/Pull mit integrierten Beinen erspart dir harte reine Beintage und trifft dennoch alles 2×/Woche.'
          : 'Push/Pull (Beine integriert) bleibt auch dann ausgewogen, wenn spontan mal eine Einheit ausfällt.'
      };
    }
    if (splitPref === 'focus') {
      return { splitId: 'ppl_fb4', reason: 'PPL + Ganzkörper verbindet das klassische Push/Pull/Beine-Gefühl mit 2×-Frequenz auf allen Hauptmuskeln.' };
    }
    return { splitId: 'ul4', reason: 'Oberkörper/Unterkörper verteilt hohes Volumen optimal auf 2× pro Muskelgruppe bei guter Erholung.' };
  }
  // dKey === '5'
  if (splitPref === 'frequency' && level === 'erfahren' && consistency === 'steady') {
    return { splitId: 'ppl_ul5', reason: 'PPL + OK/UK liefert hohes, sauber strukturiertes Volumen mit 2× Frequenz für den ganzen Körper.' };
  }
  if (splitPref === 'frequency') {
    return { splitId: 'ppl_ul5', reason: 'PPL + OK/UK trifft alle großen Muskelgruppen 2×/Woche mit viel Abwechslung.' };
  }
  return {
    splitId: 'ul_focus5',
    reason: 'OK/UK + Fokus-Tag sichert 2×/Wo. auf den Hauptmuskeln und bleibt selbst dann komplett, wenn Tag 5 in einer stressigen Woche mal ausfällt.'
  };
}

export function generateSciencePlan({
  goal = 'hypertrophie',
  daysPerWeek = 3,
  splitId = null,
  splitStyle = 'auto',
  consistency = 'steady',
  splitPref = 'auto',
  timeBudget = '60',
  equipmentProfile = 'studio',
  level = 'fortgeschritten',
  avoidJoints = [],
  sportType = '',
  sportDays = [],
  focus = 'balanced'
} = {}, userProfile = null) {
  const effectiveProfile = {
    ...(userProfile || {}),
    avoidJoints: avoidJoints.length ? avoidJoints : (userProfile?.avoidJoints || []),
    focus: focus || userProfile?.focus || 'balanced'
  };
  const mods = computePersonalProfileModifiers(effectiveProfile);
  const goalCfg = SCIENCE_RULES.goals[goal] || SCIENCE_RULES.goals.hypertrophie;
  const budgetCfg = SCIENCE_RULES.timeBudgets[String(timeBudget)] || SCIENCE_RULES.timeBudgets['60'];
  const sportCfg = sportType ? SCIENCE_RULES.sportIntegration[sportType] : null;
  const dKey = String(Math.max(1, Math.min(5, Number(daysPerWeek) || 3)));
  const splitOptions = getSplitOptionsForDays(dKey);

  // Resolve chosen splitId (explicit splitId > legacy splitStyle > smart recommendation)
  let resolvedId = splitId;
  if (!resolvedId && dKey === '3' && splitStyle && splitStyle !== 'auto') {
    if (splitStyle === 'gk') resolvedId = 'gk3';
    else if (splitStyle === 'ppl') resolvedId = 'ppl3';
  }
  if (!resolvedId) {
    resolvedId = recommendSplit({ daysPerWeek: dKey, goal, level, consistency, splitPref, sportType }).splitId;
  }

  const chosenSplit = splitOptions.find((s) => s.id === resolvedId) || splitOptions[0];
  const chosenSplitName = chosenSplit.name;
  const daySpecs = chosenSplit.days;
  const splitReason = chosenSplit.reason || `Ausgewählter Split für ${dKey} Trainingstage/Woche.`;

  const levelBase = level === 'einsteiger' ? 3 : (level === 'erfahren' ? 4 : 3.5);
  const focusMuscles = mods.focusProfile.boostMuscles || [];
  const usedInPlan = new Set();

  const builtDays = daySpecs.map((spec) => {
    const patterns = [...spec.patterns];

    if (sportCfg && sportType === 'volleyball_ballsport') {
      if ((spec.role === 'pull' || spec.role === 'upper') && !patterns.includes('pull_rear_delt')) {
        patterns.push('pull_rear_delt');
      }
      if ((spec.role === 'legs' || spec.role === 'lower') && !patterns.includes('calves_bent')) {
        patterns.push('calves_bent');
      }
    }

    const trimmedPatterns = String(timeBudget) === '40' ? patterns.slice(0, 5) : patterns;
    const usedInDay = new Set();
    const rawItems = [];

    trimmedPatterns.forEach((pat, idx) => {
      const dbEx = pickExerciseForPattern(pat, {
        equipmentProfile,
        avoidJoints: effectiveProfile.avoidJoints,
        goal,
        sportType,
        focusMuscles,
        heightCm: mods.heightCm,
        usedInDay,
        usedInPlan
      });
      if (!dbEx) return;
      usedInDay.add(dbEx.id);
      usedInPlan.add(dbEx.id);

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

      // Personalisierte Satzanzahl: Level × Ziel × persönlicher Volumen-Faktor (Alter & Erholung)
      let sets = dbEx.category === 'compound'
        ? Math.round(levelBase * goalCfg.volumeMultiplier * mods.volumeFactor)
        : Math.round((levelBase - 0.5) * goalCfg.volumeMultiplier * mods.volumeFactor);

      // Fokus-Bonus (+1 Satz für Hauptübung der Schwerpunkt-Muskelgruppe)
      if (focusMuscles.length && dbEx.primary.some((m) => focusMuscles.includes(m)) && idx < 4) {
        sets += 1;
      }

      if (sportCfg && sportCfg.volumeAdjustment) {
        const prim = dbEx.primary[0];
        if (sportCfg.volumeAdjustment[prim]) {
          sets = Math.round(sets * sportCfg.volumeAdjustment[prim]);
        }
      }
      sets = Math.max(2, Math.min(5, sets));

      // RIR-Untergrenze nach Alter & Erholungsstatus anheben
      const baseRir = dbEx.category === 'compound' ? goalCfg.rirTargets.compound : goalCfg.rirTargets.isolation;
      const rirLow = Math.max(baseRir[0], mods.minRirFloor);
      const rirHigh = Math.max(baseRir[1], rirLow + 1);
      const restSec = getRestRecommendation(goal, dbEx, effectiveProfile);
      const rirNote = `Ziel: ${repTuple[0]}–${repTuple[1]} Wdh. (${rirLow}–${rirHigh} RIR) · Pause ~${restSec}s`;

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
        _orderScore: scoreExerciseOrder(dbEx)
      });
    });

    // Zeitbudget-Cap einhalten
    const effectiveMaxSets = Math.max(10, Math.round(budgetCfg.maxSetsPerDay * Math.min(1.05, mods.volumeFactor)));
    let sumSets = rawItems.reduce((a, b) => a + b.sets, 0);
    while (sumSets > effectiveMaxSets) {
      const reducible = [...rawItems].reverse().find((x) => x.sets > 2);
      if (!reducible) break;
      reducible.sets -= 1;
      sumSets -= 1;
    }

    if (spec.role !== 'push') {
      rawItems.sort((a, b) => a._orderScore - b._orderScore);
    }

    return {
      id: makeUid('day'),
      name: spec.name,
      role: spec.role,
      exercises: rawItems.map(({ _orderScore, ...rest }) => rest)
    };
  });

  const schedule = buildSmartSchedule(builtDays, sportDays, sportType);
  const plan = {
    id: makeUid('plan'),
    name: `${chosenSplitName} – ${goalCfg.label.split(' ')[0]}`,
    meta: {
      generatedBy: 'science-engine-v3.8',
      splitId: chosenSplit.id,
      goal,
      level,
      timeBudget,
      equipmentProfile,
      focus: effectiveProfile.focus,
      sportType,
      splitReason,
      goalRationale: goalCfg.rationale,
      sportRationale: sportCfg ? sportCfg.rationale : '',
      personalizationSummary: mods.activeAdjustments.map((a) => `${a.tag}: ${a.detail}`)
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
      modifiers: mods,
      fractionalVolume: vol.fractional,
      balance: bal
    }
  };
}

/**
 * Berechnet Relativkraft (geschätztes 1RM / Körpergewicht) sofern Körpergewicht im Profil hinterlegt ist.
 */

function getMondayDate(dateLike) {
  const d = new Date(dateLike);
  if (Number.isNaN(d.getTime())) return null;
  const diffToMon = (d.getDay() + 6) % 7;
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() - diffToMon);
}

function formatDateKey(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function addDaysLocal(d, days) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + days);
}

/**
 * Bestimmt das sinnvolle Wochenziel (Krafteinheiten/Woche) für den Streak.
 */
export function resolveWeeklyStreakTarget(plan, settings = {}) {
  const manual = Number(settings?.streakWeeklyTarget);
  if (manual >= 1 && manual <= 7) return Math.round(manual);

  const schedDays = Object.values(plan?.schedule || {}).filter((v) => v?.type === 'day').length;
  if (schedDays >= 1) return Math.min(6, schedDays);

  const planDays = Array.isArray(plan?.days) ? plan.days.length : 0;
  if (planDays >= 1) return Math.min(5, planDays);
  return 2;
}

/**
 * Berechnet Wochen-Streak, Bestwert, aktuellen Wochenfortschritt, Erholungs-Joker
 * sowie freigeschaltete Streak-Stufen & Meilenstein-Badges (Lally et al. 2010; Mazeas et al. 2022).
 */
export function computeStreakStatus(plan, logs = [], settings = {}, nowInput = new Date()) {
  const cfg = SCIENCE_RULES.streakSystem || {};
  const tiers = cfg.tiers || [];
  const milestonesCfg = cfg.milestones || [];
  const jokerMinPrior = cfg.jokerMinPriorStreakWeeks ?? 3;
  const jokerCooldown = cfg.jokerCooldownWeeks ?? 4;

  const weeklyTarget = resolveWeeklyStreakTarget(plan, settings);
  const thisMon = getMondayDate(nowInput) || getMondayDate(new Date());
  const thisMonKey = formatDateKey(thisMon);
  const prevMonKey = formatDateKey(addDaysLocal(thisMon, -7));

  const weekCounts = {};
  let earliestMon = null;
  let totalTonnage = 0;

  for (const log of (logs || [])) {
    totalTonnage += Number(log.totalVolume) || 0;
    const m = getMondayDate(log.date);
    if (!m) continue;
    const k = formatDateKey(m);
    weekCounts[k] = (weekCounts[k] || 0) + 1;
    if (!earliestMon || m < earliestMon) earliestMon = m;
  }

  const thisWeekCount = weekCounts[thisMonKey] || 0;
  const thisWeekHit = thisWeekCount >= weeklyTarget;

  let run = 0;
  let bestStreak = 0;
  let weeksSinceJoker = 99;
  let lastJokerWeek = null;
  let totalHitWeeks = 0;

  if (earliestMon && earliestMon <= thisMon) {
    let cursor = new Date(earliestMon.getFullYear(), earliestMon.getMonth(), earliestMon.getDate());
    let guard = 0;
    while (cursor < thisMon && guard < 260) {
      const k = formatDateKey(cursor);
      const cnt = weekCounts[k] || 0;
      if (cnt >= weeklyTarget) {
        run += 1;
        totalHitWeeks += 1;
        weeksSinceJoker += 1;
        if (run > bestStreak) bestStreak = run;
      } else if (run >= jokerMinPrior && weeksSinceJoker >= jokerCooldown) {
        // Erholungs-Joker schützt 1 Pause-/Urlaubswoche ohne den Streak zu erhöhen
        weeksSinceJoker = 0;
        lastJokerWeek = k;
      } else {
        run = 0;
        weeksSinceJoker = 99;
      }
      cursor = addDaysLocal(cursor, 7);
      guard += 1;
    }
  }

  if (thisWeekHit) {
    run += 1;
    totalHitWeeks += 1;
    if (run > bestStreak) bestStreak = run;
  }

  const currentStreak = run;
  const jokerAvailable = currentStreak >= jokerMinPrior && weeksSinceJoker >= jokerCooldown;
  const jokerSavedLastWeek = lastJokerWeek === prevMonKey;

  let currentTier = tiers[0] || { minWeeks: 0, id: 'starter', icon: '🌱', label: 'Startbereit', desc: '' };
  let nextTier = null;
  for (let i = 0; i < tiers.length; i++) {
    if (currentStreak >= tiers[i].minWeeks) {
      currentTier = tiers[i];
      nextTier = tiers[i + 1] || null;
    }
  }

  const totalLogs = (logs || []).length;
  const milestones = milestonesCfg.map((ms) => {
    const val = ms.type === 'tonnage' ? totalTonnage : totalLogs;
    return { ...ms, unlocked: val >= ms.target, progress: Math.min(100, Math.round((val / ms.target) * 100)) };
  });

  // Letzte 6 Wochen für kompakte Wochen-Historie
  const recentWeeks = [];
  for (let offset = 5; offset >= 0; offset--) {
    const d = addDaysLocal(thisMon, -offset * 7);
    const k = formatDateKey(d);
    const cnt = weekCounts[k] || 0;
    recentWeeks.push({
      key: k,
      isCurrent: offset === 0,
      count: cnt,
      hit: cnt >= weeklyTarget,
      jokerUsed: lastJokerWeek === k
    });
  }

  return {
    currentStreak,
    bestStreak,
    weeklyTarget,
    thisWeekCount,
    thisWeekHit,
    remainingThisWeek: Math.max(0, weeklyTarget - thisWeekCount),
    totalLogs,
    totalTonnage: Math.round(totalTonnage),
    totalHitWeeks,
    jokerAvailable,
    jokerSavedLastWeek,
    currentTier,
    nextTier,
    weeksToNextTier: nextTier ? Math.max(0, nextTier.minWeeks - currentStreak) : 0,
    tiers: tiers.map((t) => ({ ...t, unlocked: bestStreak >= t.minWeeks, active: currentTier.id === t.id })),
    milestones,
    recentWeeks
  };
}

export function computeRelativeStrength(e1rmKg, userProfile = null) {
  const bw = Number(userProfile?.weightKg);
  if (!bw || bw < 25 || !e1rmKg || e1rmKg <= 0) return null;
  return round2(e1rmKg / bw);
}

/**
 * Vollständige, nutzerpersonalisierte Plan- & Log-Analyse für Grafiken und Tipps-Reiter.
 */
export function analyzePlanScience(plan, logs = [], settings = {}, userProfile = null) {
  const up = userProfile || {};
  const level = up.level || settings.level || plan?.meta?.level || 'fortgeschritten';
  const goal = up.goal || settings.goal || plan?.meta?.goal || 'hypertrophie';
  const sportType = up.sportType ?? settings.sportType ?? plan?.meta?.sportType ?? '';
  const mods = computePersonalProfileModifiers(up);
  const tips = [];

  if (!plan || !plan.days || !plan.days.length) {
    return {
      volume: { fractional: {}, direct: {}, patternSets: {}, unmatched: [], zones: {}, matchedCount: 0, totalExercises: 0 },
      balance: null,
      modifiers: mods,
      guidance: getRecoveryAndNutritionGuidance(up, goal),
      streak: computeStreakStatus(plan, logs, settings),
      tips: []
    };
  }

  // 1. Fraktionale Volumenberechnung + personalisierte MEV/MAV/MRV-Zonen
  const vol = calculatePlanFractionalVolume(plan);
  const totalExercises = plan.days.reduce((sum, d) => sum + (d.exercises?.length || 0), 0);
  const matchedCount = totalExercises - vol.unmatched.length;

  const zones = {};
  for (const [mId, fVal] of Object.entries(vol.fractional)) {
    zones[mId] = classifyVolumeZone(mId, fVal, level, up);
  }

  // 2. Balance-Quoten
  const baseBal = evaluateFractionalBalance(vol.fractional);
  const horizPull = vol.patternSets.pull_horizontal || 0;
  const vertPull = vol.patternSets.pull_vertical || 0;
  const balance = {
    ...baseBal,
    horizontalToVerticalPull: {
      a: horizPull,
      b: vertPull,
      ratio: vertPull > 0 ? round2(horizPull / vertPull) : null,
      status: vertPull > 0 && (horizPull / vertPull) < SCIENCE_RULES.balanceRatios.horizontalToVerticalPull.minRecommended ? 'warn' : 'ok'
    }
  };

  // 3. Plan-Struktur, Gelenk-Konflikt-Scanner, fehlende Gewichte, Reihenfolge & Session-Caps
  const missingWeights = [];
  const maxedOutList = [];
  const jointMap = { shoulder: 'Schulter', knee: 'Knie', lowerBack: 'unterer Rücken' };
  const tallCm = SCIENCE_RULES.userPersonalization?.heightBiomechanics?.tallThresholdCm || 188;
  let hasTallLeverSensitiveLift = false;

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
        maxedOutList.push({ name: item.name, dayName: day.name, customTip: dbEx?.maxedOutTip || '' });
      }

      if (dbEx) {
        for (const m of dbEx.primary) dayMuscleSets[m] = (dayMuscleSets[m] || 0) + sets;
        for (const m of dbEx.secondary) dayMuscleSets[m] = (dayMuscleSets[m] || 0) + sets * 0.5;

        if (['barbell_back_squat', 'conventional_deadlift', 'barbell_row'].includes(dbEx.id)) {
          hasTallLeverSensitiveLift = true;
        }

        // Aktiver Gelenk-Konflikt-Scanner für das persönliche Nutzerprofil!
        if (mods.avoidJoints.length && dbEx.jointFriendly) {
          const conflicts = mods.avoidJoints.filter((j) => dbEx.jointFriendly[j] === false);
          if (conflicts.length) {
            const safeAlts = getAlternatives(dbEx.id, { avoidJoints: mods.avoidJoints }).slice(0, 2);
            const altText = safeAlts.length
              ? `Gelenkschonende Alternativen: ${safeAlts.map((a) => a.name).join(' oder ')}.`
              : 'Nutze im Training den ⇄-Button für eine schonendere Variante.';
            tips.push({
              level: 'warn',
              category: 'Profil-Gelenkschutz',
              evidence: 'coaching-heuristic',
              title: `${item.name} (${day.name}) belastet ${conflicts.map((c) => jointMap[c] || c).join(' & ')}`,
              text: `Laut deinem Profil möchtest du ${conflicts.map((c) => jointMap[c] || c).join('/')} schonen. ${altText}`
            });
          }
        }

        if (dbEx.pattern === 'biceps' && bicepsIdx < 0) bicepsIdx = idx;
        if ((dbEx.pattern === 'pull_horizontal' || dbEx.pattern === 'pull_vertical') && bicepsIdx >= 0 && idx > bicepsIdx) {
          sawBicepsBeforeBack = true;
        }
        const isIsolation = dbEx.category === 'isolation' && dbEx.pattern !== 'pull_rear_delt';
        if (isIsolation && firstEarlyIsoIdx < 0) firstEarlyIsoIdx = idx;
        if (dbEx.category === 'compound' && dbEx.fatigue >= 2 && firstEarlyIsoIdx >= 0 && idx > firstEarlyIsoIdx) {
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

    for (const [mId, mSets] of Object.entries(dayMuscleSets)) {
      const tax = SCIENCE_RULES.muscleTaxonomy[mId];
      const cap = tax ? Math.max(6, Math.round(tax.perSessionCap * mods.volumeFactor)) : 10;
      if (tax && mSets > cap + 2) {
        tips.push({
          level: 'info', category: 'Volumen-Verteilung', evidence: 'meta-analysis',
          title: `Hohes Tagesvolumen für ${tax.label} in „${day.name}“ (${round1(mSets)} frakt. Sätze)`,
          text: `Über ~${cap} Sätze pro Muskel in einer Einheit nehmen Grenzerträge ab. Falls möglich auf 2 Tage aufteilen oder 1–2 Sätze straffen.`
        });
      }
    }

    const dayWarnLimit = mods.volumeFactor < 0.92 ? 22 : 26;
    if (dayTotalSets >= dayWarnLimit) {
      tips.push({
        level: 'info', category: 'Zeitbudget & Erholung', evidence: 'coaching-heuristic',
        title: `Hoher Umfang an „${day.name}“ (${dayTotalSets} Sätze)`,
        text: `Mit Satzpausen und Aufwärmen dauert diese Einheit oft ~${Math.round(dayTotalSets * 2.5)}–${Math.round(dayTotalSets * 3) + 10} Min.${mods.volumeFactor < 0.92 ? ' Angesichts deines Alters-/Erholungsprofils aufmerksam auf Ermüdung achten.' : ''}`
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

  // 4. Personalisierte Profil-Hinweise (Alter, Erholung, Körpergröße)
  if (mods.ageBracket && (mods.ageBracket.id === '55_plus' || mods.ageBracket.id === '40_54')) {
    tips.push({
      level: 'info', category: 'Alters-Anpassung', evidence: mods.ageBracket.evidenceLevel,
      title: `Profil ${up.age} Jahre: Volumen & Aufwärmen angepasst (×${mods.ageBracket.volumeFactor.toFixed(2).replace('.', ',')})`,
      text: `${mods.ageBracket.warmupNote} ${mods.ageBracket.rationale}`
    });
  } else if (mods.ageBracket && mods.ageBracket.id === 'under_20') {
    tips.push({
      level: 'info', category: 'Alters-Anpassung', evidence: mods.ageBracket.evidenceLevel,
      title: `Profil ${up.age} Jahre: Technik- & RIR-Fokus`,
      text: mods.ageBracket.rationale
    });
  }

  if (mods.recoveryKey === 'limited') {
    tips.push({
      level: 'warn', category: 'Schlaf & Stress', evidence: mods.recoveryProfile.evidenceLevel,
      title: 'Eingeschränkte Erholung im Profil aktiv (Volumen ×0,85)',
      text: mods.recoveryProfile.rationale
    });
  }

  if (mods.heightCm && mods.heightCm >= tallCm && hasTallLeverSensitiveLift) {
    tips.push({
      level: 'info', category: 'Biomechanik', evidence: 'coaching-heuristic',
      title: `Hebel-Tipp für ${mods.heightCm} cm Körpergröße`,
      text: SCIENCE_RULES.userPersonalization.heightBiomechanics.tallNote
    });
  }

  // 5. Personalisierte Volumen-Zonen Checks (MEV / MRV)
  const underMev = [];
  const overMrv = [];
  for (const [mId, z] of Object.entries(zones)) {
    const val = vol.fractional[mId] || 0;
    const tax = SCIENCE_RULES.muscleTaxonomy[mId];
    if (!tax) continue;
    if (val > 0 && (z.zone === 'below_mv' || z.zone === 'mv_to_mev')) {
      underMev.push(`${tax.label} (${round1(val)} / MEV ${z.landmarks.mev}${z.isFocus ? ' ★Fokus' : ''})`);
    } else if (z.zone === 'above_mrv') {
      overMrv.push(`${tax.label} (${round1(val)} / MRV ${z.landmarks.mrv})`);
    }
  }

  if (underMev.length) {
    tips.push({
      level: 'info', category: 'Volumen (MEV)', evidence: 'meta-analysis',
      title: `Unter deinem persönlichen MEV bei ${underMev.length} Muskelgruppe(n)`,
      text: `Für dein Profil (${level}${mods.volumeFactor !== 1 ? `, Faktor ×${mods.volumeFactor.toFixed(2).replace('.', ',')}` : ''}): ${underMev.join(', ')}. 1–2 zusätzliche Sätze können hier spürbar mehr Reiz setzen (Pelland et al. 2024).`
    });
  }
  if (overMrv.length) {
    tips.push({
      level: 'warn', category: 'Regeneration (MRV)', evidence: 'meta-analysis',
      title: 'Über deinem persönlichen MRV',
      text: `Prüfe Erholung und Schlaf bei: ${overMrv.join(', ')}. Bei Leistungsabfall Volumen leicht reduzieren.`
    });
  }

  // 6. Balance-Checks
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

  // 7. Sport-Abstand im Wochenplan prüfen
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
            text: `${sportRule.rationale} Schiebe den Bein-/Unterkörper-Tag möglichst auf mindestens ${sportRule.minHoursLowerBeforeSport} h Abstand (Schumann et al. 2022: Interferenz betrifft v. a. Explosivkraft).`
          });
        }
      }
    }
  }

  // 8. Gerät am Limit
  maxedOutList.forEach((m) => {
    tips.push({
      level: 'info', category: 'Gerät am Limit', evidence: 'coaching-heuristic',
      title: `${m.name} (${m.dayName}) ausgemaxt`,
      text: m.customTip || SCIENCE_RULES.progressionRules.maxedOutMachine.strategies.join(' · ')
    });
  });

  // 9. Log-basierte Progressions-Checks mit personalisierten Gewichtsschritten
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
        const curLoad = Number(ex.weight) || last2[last2.length - 1].maxW;
        let bump = mods.upperIncrementKg;
        if (ex.weightType === 'per_side') bump = curLoad < 14 ? 1.0 : dpRule.incrementsKg.dumbbellPerSide;
        else if (dbEx && dbEx.category === 'isolation') bump = dpRule.incrementsKg.isolation;
        else if (dbEx && (dbEx.pattern === 'knee_dominant' || dbEx.pattern === 'hip_hinge')) bump = mods.lowerIncrementKg;
        else if (curLoad < 25) bump = 1.25;

        tips.push({
          level: 'ok', category: 'Steigerungsreif', evidence: 'meta-analysis',
          title: `${ex.name}: Bereit für +${bump} kg`,
          text: `In den letzten ${dpRule.consecutiveSessionsToIncrease} Einheiten hast du alle Ziel-Wdh. (${ex.reps}) sauber getroffen. Steigere beim nächsten Mal auf ca. ${round1(curLoad + bump)} kg.`
        });
      } else if (recent3.length === stagRule.stagnationSessions && recent3.every((e) => e.maxW === recent3[0].maxW) && recent3[recent3.length - 1].minR <= recent3[0].minR) {
        const recRest = getSmartRestSec(goal, ex, 120, up);
        tips.push({
          level: 'warn', category: 'Stagnation', evidence: 'rct-and-review',
          title: `${ex.name}: ${stagRule.stagnationSessions} Einheiten ohne Fortschritt`,
          text: `Prüfe Satzpause (Empfehlung für dein Profil ~${recRest} Sek., Schoenfeld et al. 2016), RIR/Erholung oder wechsle auf 1 Top-Satz + Back-off-Sätze.`
        });
      }
    }

    const dayLogs = (logs || []).filter((l) => l.dayId === day.id);
    if (dayLogs.length) {
      const diffDays = Math.floor((Date.now() - new Date(dayLogs[dayLogs.length - 1].date).getTime()) / 86400000);
      if (diffDays >= stagRule.detrainingWarnDays) {
        tips.push({
          level: 'warn', category: 'Wiedereinstieg', evidence: 'coaching-heuristic',
          title: `„${day.name}“ zuletzt vor ${diffDays} Tagen trainiert`,
          text: `Starte nach ≥${stagRule.detrainingWarnDays} Tagen Pause im ersten Durchgang mit ca. −${stagRule.reentryLoadReductionPct} % Last oder +${stagRule.reentryExtraRir} RIR Reserve.`
        });
      }
    }
  }

  // 9b. Stretch-Mediated Hypertrophy & Biomechanik-Checks (Maeo 2021/2023; Kassiano 2023)
  const allDbIds = new Set();
  const compoundRepSet = new Set();
  let longestDaySets = 0;
  for (const day of plan.days) {
    let ds = 0;
    for (const item of (day.exercises || [])) {
      ds += Number(item.sets) || 0;
      const dbEx = resolveDbExercise(item);
      if (dbEx) {
        allDbIds.add(dbEx.id);
        if (dbEx.category === 'compound' && Number(item.reps) > 0) compoundRepSet.add(Number(item.reps));
      }
    }
    if (ds > longestDaySets) longestDaySets = ds;
  }

  const smChecks = SCIENCE_RULES.stretchMediatedChecks || {};
  const hasPushdown = allDbIds.has('triceps_pushdown_ez') || allDbIds.has('triceps_pushdown_rope');
  const hasOverheadTri = allDbIds.has('triceps_overhead_cable') || allDbIds.has('db_overhead_triceps') || allDbIds.has('skullcrushers');
  if (hasPushdown && !hasOverheadTri && smChecks.tricepsOverhead) {
    tips.push({
      level: 'info', category: 'Biomechanik', evidence: smChecks.tricepsOverhead.evidenceLevel,
      title: smChecks.tricepsOverhead.title,
      text: smChecks.tricepsOverhead.text
    });
  }
  if (allDbIds.has('lying_leg_curl') && !allDbIds.has('seated_leg_curl') && smChecks.seatedLegCurl) {
    tips.push({
      level: 'info', category: 'Biomechanik', evidence: smChecks.seatedLegCurl.evidenceLevel,
      title: smChecks.seatedLegCurl.title,
      text: smChecks.seatedLegCurl.text
    });
  }
  const hasStraightCalf = allDbIds.has('standing_calf_raise') || allDbIds.has('leg_press_calf_raise') || allDbIds.has('single_leg_calf_raise_bw');
  if ((allDbIds.has('seated_calf_raise') || allDbIds.has('seated_db_calf_raise')) && !hasStraightCalf && smChecks.standingCalfStretch) {
    tips.push({
      level: 'info', category: 'Biomechanik', evidence: smChecks.standingCalfStretch.evidenceLevel,
      title: smChecks.standingCalfStretch.title,
      text: smChecks.standingCalfStretch.text
    });
  }

  // 9c. Periodisierung bei Kraft-Fokus (Moesgaard et al. 2022)
  if (goal === 'kraft' && compoundRepSet.size === 1 && totalExercises >= 6) {
    const dp = SCIENCE_RULES.deloadAndPeriodization;
    tips.push({
      level: 'info', category: 'Periodisierung', evidence: dp.periodizationEvidenceLevel,
      title: 'Wellenförmige Wiederholungen für Maximalkraft nutzen',
      text: dp.periodizationRationale
    });
  }

  // 9d. Zeiteffizienz-Tipp & Energieversorgung bei langen Einheiten (Iversen 2021; Sødal 2023; Henselmans 2022)
  if (longestDaySets >= 24 || goal === 'zeiteffizient') {
    const ts = SCIENCE_RULES.timeSavingMethods;
    tips.push({
      level: 'info', category: 'Zeiteffizienz', evidence: ts.evidenceLevel,
      title: 'Zeit sparen mit Antagonisten-Supersätzen oder Drop-Sets',
      text: ts.rationale
    });
  }

  // 9e. Verletzungsprävention bei Sprint-/Sprung-/Laufsport (van Dyk 2019; Schumann 2022)
  if ((sportType === 'volleyball_ballsport' || sportType === 'laufen_ausdauer') && !allDbIds.has('nordic_hamstring') && !allDbIds.has('romanian_deadlift_bb') && !allDbIds.has('romanian_deadlift_db')) {
    const ip = SCIENCE_RULES.nutritionAndRecovery?.injuryPrevention;
    if (ip) {
      tips.push({
        level: 'info', category: 'Prävention', evidence: 'meta-analysis',
        title: 'Exzentrischer Hamstring-Schutz für deinen Zusatzsport',
        text: ip.rationale
      });
    }
  }

  // 9f. Deload-Erkennung aus Trainingslogs (Bell et al. 2023)
  const dpCfg = SCIENCE_RULES.deloadAndPeriodization;
  const stagTipsCount = tips.filter((t) => t.category === 'Stagnation').length;
  const recentWeeks = new Set();
  const nowMs = Date.now();
  (logs || []).forEach((l) => {
    const dMs = new Date(l.date).getTime();
    const weeksAgo = Math.floor((nowMs - dMs) / (7 * 86400000));
    if (weeksAgo >= 0 && weeksAgo < dpCfg.deloadTriggerWeeks) {
      recentWeeks.add(weeksAgo);
    }
  });
  if (stagTipsCount >= dpCfg.deloadTriggerStagnatingExercises || recentWeeks.size >= dpCfg.deloadTriggerWeeks) {
    tips.push({
      level: 'warn', category: 'Deload', evidence: dpCfg.deloadEvidenceLevel,
      title: stagTipsCount >= dpCfg.deloadTriggerStagnatingExercises
        ? `Deload-Woche prüfen (${stagTipsCount} Übungen stagnieren)`
        : `${recentWeeks.size} Trainingswochen am Stück – Deload erwägen`,
      text: dpCfg.deloadRationale
    });
  }

  // 10. Backup-Erinnerung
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
    modifiers: mods,
    guidance: getRecoveryAndNutritionGuidance(up, goal),
    streak: computeStreakStatus(plan, logs, settings),
    tips
  };
}

/**
 * Erstellt eine verständliche, evidenzbasierte Erklärung für eine konkrete Übung
 * an ihrer exakten Position innerhalb eines Trainingstags (für den ausführlichen Plan-Assistenten).
 */
export function explainPlannedExercise(plan, dayIndex, exIndex, options = {}, userProfile = null) {
  const day = plan?.days?.[dayIndex];
  const item = day?.exercises?.[exIndex];
  if (!day || !item) return null;

  const totalInDay = day.exercises.length;
  const dbEx = resolveDbExercise(item);
  const goal = options.goal || plan?.meta?.goal || userProfile?.goal || 'hypertrophie';
  const goalCfg = SCIENCE_RULES.goals[goal] || SCIENCE_RULES.goals.hypertrophie;
  const mods = computePersonalProfileModifiers(userProfile);
  const avoidJoints = (options.avoidJoints && options.avoidJoints.length)
    ? options.avoidJoints
    : (mods.avoidJoints || []);
  const focusMuscles = mods.focusProfile?.boostMuscles || [];
  const sportType = options.sportType ?? plan?.meta?.sportType ?? userProfile?.sportType ?? '';
  const tempo = SCIENCE_RULES.tempoGuidelines?.[goal] || SCIENCE_RULES.tempoGuidelines?.hypertrophie;
  const restSec = getSmartRestSec(goal, item, 90, userProfile);
  const patInfo = dbEx ? SCIENCE_RULES.movementPatterns?.[dbEx.pattern] : null;

  // 1. Reihenfolge-Begründung (Grgic et al. 2018; orderingRules)
  let orderTitle = `Position ${exIndex + 1} von ${totalInDay}`;
  let orderReason = '';

  const remainingEx = day.exercises.slice(exIndex + 1).map((e) => resolveDbExercise(e)).filter(Boolean);
  const hasLaterPushIso = remainingEx.some((e) => e.pattern === 'push_isolation' || e.pattern === 'side_delt');

  if (exIndex === 0) {
    orderTitle = `1. Übung (Start & höchste Priorität)`;
    orderReason = 'Übungen am Beginn der Einheit erzielen laut Meta-Analyse (Grgic et al. 2018) die größten Kraftzuwächse, weil Nervensystem und Stützmuskulatur noch komplett frisch sind.';
  } else if (dbEx && dbEx.pattern === 'triceps' && hasLaterPushIso) {
    orderTitle = `Position ${exIndex + 1} (Bewusster Pausen-Puffer)`;
    orderReason = 'Die großen Drückübungen sind abgeschlossen. Indem Trizeps vor den abschließenden Brust-/Schulter-Isolationen trainiert wird, bekommen Brust und Schultern ~10 Min. aktive Erholung ohne Leistungsverlust.';
  } else if (dbEx && dbEx.category === 'compound' && exIndex <= 2) {
    orderTitle = `Position ${exIndex + 1} (Zentrale Mehrgelenksübung)`;
    orderReason = 'Schwere Mehrgelenksübungen stehen im ersten Drittel der Einheit, damit hohe Technikqualität und maximale Kraftentwicklung vor einsetzender Ermüdung genutzt werden.';
  } else if (dbEx && dbEx.category === 'compound') {
    orderTitle = `Position ${exIndex + 1} (Ergänzende Grundübung)`;
    orderReason = 'Ergänzt die vorangegangenen Hauptübungen aus einem anderen Winkel oder einbeinig/einarmig, solange noch ausreichend Energie für saubere Ausführung da ist.';
  } else if (dbEx && (dbEx.category === 'core' || dbEx.category === 'prehab' || dbEx.pattern === 'calves_straight' || dbEx.pattern === 'calves_bent')) {
    orderTitle = `Position ${exIndex + 1} (Abschluss / Finisher)`;
    orderReason = 'Core, Waden und Prehab gehören ans Ende der Einheit – so bleiben Rumpfstabilität, Fußgewölbe und Griffkraft bei den schweren Grundübungen davor vollständig frisch.';
  } else if (dbEx && dbEx.pattern === 'biceps') {
    orderTitle = `Position ${exIndex + 1} (Arm-Isolation nach dem Rücken)`;
    orderReason = 'Bizeps kommt bewusst nach den Rückenübungen: Würde er vorher ermüdet, würde er deine Zugleistung beim Rudern und Latzug frühzeitig ausbremsen.';
  } else {
    orderTitle = `Position ${exIndex + 1} (Gezielte Isolation)`;
    orderReason = 'Nach den großen Mehrgelenksübungen kannst du diesen Zielmuskel gezielt und sicher nahe ans Muskelversagen ausbelasten, ohne vorherige Grundübungen zu schwächen.';
  }

  // 2. Auswahl-Begründungen (Warum genau diese Übung?)
  const selectionReasons = [];
  if (patInfo) {
    selectionReasons.push(`Deckt das Bewegungsmuster „${patInfo.label}“ ab.`);
  }
  if (dbEx?.lengthenedBias) {
    selectionReasons.push('Starker Reiz in der gedehnten Muskelposition – laut Studien (Wolf et al. 2023) besonders effektiv für Muskelwachstum.');
  }
  if (dbEx && avoidJoints.length) {
    const jMap = { shoulder: 'Schulter', knee: 'Knie', lowerBack: 'unteren Rücken' };
    const protectedJoints = avoidJoints.filter((j) => dbEx.jointFriendly?.[j] !== false);
    if (protectedJoints.length) {
      selectionReasons.push(`Gelenkschonend gewählt für: ${protectedJoints.map((j) => jMap[j] || j).join(', ')}.`);
    }
  }
  if (dbEx && focusMuscles.length && dbEx.primary.some((m) => focusMuscles.includes(m))) {
    selectionReasons.push(`Trifft deinen gewählten Schwerpunkt (${mods.focusProfile.label}) direkt.`);
  }
  if (dbEx && (goal === 'athletik' || sportType) && (dbEx.athleticValue || 1) >= 3) {
    selectionReasons.push('Hoher athletischer Übertrag auf Sprung-, Sprint- oder Ballsport und Gelenkstabilität.');
  }
  const tallCm = SCIENCE_RULES.userPersonalization?.heightBiomechanics?.tallThresholdCm || 188;
  if (dbEx && mods.heightCm && mods.heightCm >= tallCm && ['knee_dominant', 'pull_horizontal'].includes(dbEx.pattern) && dbEx.jointFriendly?.lowerBack) {
    selectionReasons.push(`Besonders günstiger, rückenfreundlicher Hebel für ${mods.heightCm} cm Körpergröße.`);
  }
  if (!selectionReasons.length) {
    selectionReasons.push('Solide, bewährte Übung mit gutem Verhältnis aus Trainingsreiz und Ermüdung.');
  }

  // 3. Dosierung (Sätze, Wdh., RIR, Pause, Tempo)
  const baseRir = dbEx && dbEx.category === 'isolation'
    ? goalCfg.rirTargets.isolation
    : goalCfg.rirTargets.compound;
  const rirLow = Math.max(baseRir[0], mods.minRirFloor);
  const rirHigh = Math.max(baseRir[1], rirLow + 1);

  // 4. Wochentag-Zuordnung des aktuellen Tages ermitteln
  const wdNames = { 1: 'Montag', 2: 'Dienstag', 3: 'Mittwoch', 4: 'Donnerstag', 5: 'Freitag', 6: 'Samstag', 0: 'Sonntag' };
  const assignedWeekdays = Object.entries(plan?.schedule || {})
    .filter(([, v]) => v?.type === 'day' && v.dayId === day.id)
    .map(([k]) => wdNames[Number(k)])
    .filter(Boolean);

  return {
    orderTitle,
    orderReason,
    selectionReasons,
    dosage: {
      sets: Number(item.sets) || 3,
      reps: Number(item.reps) || 10,
      rirText: `${rirLow}–${rirHigh} Wdh. Reserve (RIR)`,
      restSec,
      tempoText: tempo ? tempo.summary : '2–3 Sek. kontrolliert absenken, zügig heben'
    },
    assignedWeekdays,
    goalLabel: goalCfg.label
  };
}

/**
 * Liefert passende Alternativübungen für den ausführlichen Plan-Walkthrough,
 * falls jemand eine Übung nicht mag oder das Gerät nicht zur Verfügung hat.
 */
export function getWalkthroughAlternatives(item, {
  equipmentProfile = 'studio',
  avoidJoints = [],
  dayExerciseDbIds = []
} = {}) {
  const dbEx = resolveDbExercise(item);
  if (!dbEx) return [];

  const inDaySet = new Set(dayExerciseDbIds);
  inDaySet.add(dbEx.id);

  const seen = new Set([dbEx.id]);
  const results = [];

  const addCandidates = (list, strictEquip) => {
    for (const cand of list) {
      if (!cand || seen.has(cand.id) || inDaySet.has(cand.id)) continue;
      seen.add(cand.id);
      const isJointSafe = !avoidJoints.length || avoidJoints.every((j) => cand.jointFriendly?.[j] !== false);
      const fitsEquip = !equipmentProfile || cand.equipmentTags.includes(equipmentProfile);
      results.push({
        ...cand,
        isJointSafe,
        fitsEquip,
        strictMatch: strictEquip && isJointSafe && fitsEquip
      });
    }
  };

  // 1. Kuratierte Alternativen passend zu Equipment & Gelenk
  addCandidates(getAlternatives(dbEx.id, { equipmentProfile, avoidJoints }), true);
  // 2. Gleiches Bewegungsmuster passend zu Equipment & Gelenk
  addCandidates(filterExercises({ pattern: dbEx.pattern, equipmentProfile, avoidJoints }), true);
  // 3. Fallback: Kuratierte Alternativen (auch anderes Equipment, z. B. Studio-Wechsel)
  if (results.length < 3) {
    addCandidates(getAlternatives(dbEx.id, { avoidJoints }), false);
  }
  // 4. Fallback: Gleiches Muster ohne Equipment-Filter
  if (results.length < 4) {
    addCandidates(EXERCISES.filter((e) => e.pattern === dbEx.pattern), false);
  }

  return results.slice(0, 6);
}

/**
 * Tauscht eine Übung im Plan-Entwurf gegen eine gewählte Alternative aus und aktualisiert
 * Ziel-Wiederholungen, Pause, Technik-Hinweis und Gewichtsart automatisch.
 */
export function swapExerciseInDraftPlan(plan, dayIndex, exIndex, newDbId, options = {}, userProfile = null) {
  const day = plan?.days?.[dayIndex];
  const oldEx = day?.exercises?.[exIndex];
  const alt = findExerciseById(newDbId);
  if (!day || !oldEx || !alt) return null;

  const goal = options.goal || plan?.meta?.goal || userProfile?.goal || 'hypertrophie';
  const goalCfg = SCIENCE_RULES.goals[goal] || SCIENCE_RULES.goals.hypertrophie;
  const mods = computePersonalProfileModifiers(userProfile);

  let repTuple = alt.defaultRepRange || [8, 12];
  if (alt.defaultWeightType === 'time') repTuple = [30, 60];
  else if (alt.category === 'core' || alt.category === 'prehab') repTuple = goalCfg.repRanges.core || [12, 18];
  else if (alt.category === 'isolation') repTuple = goalCfg.repRanges.isolation || [10, 15];
  else if (exIndex < 2) repTuple = goalCfg.repRanges.compound || [6, 10];
  else repTuple = goalCfg.repRanges.secondaryCompound || [8, 12];

  const targetReps = Math.round((repTuple[0] + repTuple[1]) / 2);
  const baseRir = alt.category === 'compound' ? goalCfg.rirTargets.compound : goalCfg.rirTargets.isolation;
  const rirLow = Math.max(baseRir[0], mods.minRirFloor);
  const rirHigh = Math.max(baseRir[1], rirLow + 1);
  const restSec = getRestRecommendation(goal, alt, userProfile);
  const rirNote = `Ziel: ${repTuple[0]}–${repTuple[1]} Wdh. (${rirLow}–${rirHigh} RIR) · Pause ~${restSec}s`;

  const updated = {
    ...oldEx,
    dbId: alt.id,
    name: alt.name,
    muscle: alt.uiGroup,
    weight: null,
    weightType: alt.defaultWeightType || 'total',
    equipment: alt.equipment || '',
    reps: targetReps,
    note: `${rirNote}${alt.cue ? ' | ' + alt.cue : ''}`,
    cue: alt.cue || ''
  };
  day.exercises[exIndex] = updated;
  return updated;
}
