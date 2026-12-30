/**
 * TrainFlow – Strukturierte Übungsdatenbank (v1.0.0)
 * 84 kuratierte Übungen über 21 Bewegungsmuster & 14 anatomische Zielmuskeln.
 */

import { SCIENCE_RULES } from './science-rules.js';

export const EXERCISES = [
  {
    "id": "chest_press_machine",
    "name": "Brustpresse-Maschine",
    "aliases": [
      "brustpresse",
      "chest press",
      "bankdrücken maschine",
      "brust maschine"
    ],
    "pattern": "push_horizontal",
    "primary": [
      "brust"
    ],
    "secondary": [
      "vordere_schulter",
      "trizeps"
    ],
    "uiGroup": "Brust",
    "equipment": "Maschine",
    "equipmentTags": [
      "studio",
      "maschinen"
    ],
    "defaultWeightType": "total",
    "category": "compound",
    "fatigue": 2,
    "skill": 1,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 2,
    "defaultRepRange": [
      6,
      10
    ],
    "alternatives": [
      "db_bench_press",
      "barbell_bench_press",
      "pushups"
    ],
    "cue": "Ellbogen ~45° anlegen, Schulterblätter stabil an der Lehne halten.",
    "maxedOutTip": "Langsames Absenken (3 Sek.) + 1 Sek. Pause in der Dehnung oder Wechsel auf Kurzhanteln."
  },
  {
    "id": "barbell_bench_press",
    "name": "Langhantel-Bankdrücken",
    "aliases": [
      "bankdrücken",
      "bench press",
      "flachbank",
      "lh bankdrücken"
    ],
    "pattern": "push_horizontal",
    "primary": [
      "brust"
    ],
    "secondary": [
      "vordere_schulter",
      "trizeps"
    ],
    "uiGroup": "Brust",
    "equipment": "Freihantel",
    "equipmentTags": [
      "studio"
    ],
    "defaultWeightType": "total",
    "category": "compound",
    "fatigue": 3,
    "skill": 3,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": false,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 2,
    "defaultRepRange": [
      4,
      8
    ],
    "alternatives": [
      "db_bench_press",
      "chest_press_machine"
    ],
    "cue": "Schulterblätter zusammenziehen, Füße fest im Boden, Stange kontrolliert zur unteren Brust.",
    "maxedOutTip": ""
  },
  {
    "id": "db_bench_press",
    "name": "Kurzhantel-Bankdrücken",
    "aliases": [
      "kh bankdrücken",
      "dumbbell bench",
      "kurzhantel flachbank"
    ],
    "pattern": "push_horizontal",
    "primary": [
      "brust"
    ],
    "secondary": [
      "vordere_schulter",
      "trizeps"
    ],
    "uiGroup": "Brust",
    "equipment": "Freihantel",
    "equipmentTags": [
      "studio",
      "hanteln"
    ],
    "defaultWeightType": "per_side",
    "category": "compound",
    "fatigue": 2,
    "skill": 2,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 2,
    "defaultRepRange": [
      6,
      10
    ],
    "alternatives": [
      "chest_press_machine",
      "barbell_bench_press",
      "pushups"
    ],
    "cue": "Volle Dehnung unten nutzen, Handgelenke neutral über den Ellbogen.",
    "maxedOutTip": ""
  },
  {
    "id": "pushups",
    "name": "Liegestütze",
    "aliases": [
      "push ups",
      "push-ups",
      "liegestütz"
    ],
    "pattern": "push_horizontal",
    "primary": [
      "brust"
    ],
    "secondary": [
      "vordere_schulter",
      "trizeps",
      "bauch"
    ],
    "uiGroup": "Brust",
    "equipment": "Körpergewicht",
    "equipmentTags": [
      "studio",
      "hanteln",
      "home"
    ],
    "defaultWeightType": "bodyweight_plus",
    "category": "compound",
    "fatigue": 1,
    "skill": 1,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 3,
    "defaultRepRange": [
      8,
      20
    ],
    "alternatives": [
      "db_bench_press",
      "chest_press_machine"
    ],
    "cue": "Körper wie ein Brett unter Spannung, Brust kontrolliert bis knapp über den Boden.",
    "maxedOutTip": ""
  },
  {
    "id": "dips_chest",
    "name": "Dips (vorgebeugt)",
    "aliases": [
      "dips",
      "barrendips",
      "chest dips"
    ],
    "pattern": "push_horizontal",
    "primary": [
      "brust",
      "trizeps"
    ],
    "secondary": [
      "vordere_schulter"
    ],
    "uiGroup": "Brust",
    "equipment": "Körpergewicht",
    "equipmentTags": [
      "studio",
      "home"
    ],
    "defaultWeightType": "bodyweight_plus",
    "category": "compound",
    "fatigue": 2,
    "skill": 2,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": false,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 2,
    "defaultRepRange": [
      6,
      12
    ],
    "alternatives": [
      "chest_press_machine",
      "cable_fly_high_low"
    ],
    "cue": "Oberkörper leicht nach vorn neigen, nur so tief gehen wie die Schulter schmerzfrei bleibt.",
    "maxedOutTip": ""
  },
  {
    "id": "incline_press_machine",
    "name": "Schrägbank-Maschine",
    "aliases": [
      "schrägbank",
      "schrägbank maschine",
      "incline press",
      "incline chest press"
    ],
    "pattern": "push_incline",
    "primary": [
      "brust"
    ],
    "secondary": [
      "vordere_schulter",
      "trizeps"
    ],
    "uiGroup": "Brust",
    "equipment": "Maschine",
    "equipmentTags": [
      "studio",
      "maschinen"
    ],
    "defaultWeightType": "per_side",
    "category": "compound",
    "fatigue": 2,
    "skill": 1,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 2,
    "defaultRepRange": [
      8,
      12
    ],
    "alternatives": [
      "db_incline_press",
      "barbell_incline_press"
    ],
    "cue": "Schultern bewusst hinten-unten fixieren, Druck aus der oberen Brust.",
    "maxedOutTip": ""
  },
  {
    "id": "db_incline_press",
    "name": "Kurzhantel-Schrägbankdrücken",
    "aliases": [
      "kh schrägbank",
      "incline dumbbell press",
      "schrägbank kurzhantel"
    ],
    "pattern": "push_incline",
    "primary": [
      "brust"
    ],
    "secondary": [
      "vordere_schulter",
      "trizeps"
    ],
    "uiGroup": "Brust",
    "equipment": "Freihantel",
    "equipmentTags": [
      "studio",
      "hanteln"
    ],
    "defaultWeightType": "per_side",
    "category": "compound",
    "fatigue": 2,
    "skill": 2,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 2,
    "defaultRepRange": [
      8,
      12
    ],
    "alternatives": [
      "incline_press_machine",
      "barbell_incline_press"
    ],
    "cue": "Bank auf ~30° stellen (nicht zu steil), Ellbogen leicht nach innen führen.",
    "maxedOutTip": ""
  },
  {
    "id": "barbell_incline_press",
    "name": "Langhantel-Schrägbankdrücken",
    "aliases": [
      "lh schrägbank",
      "incline bench press"
    ],
    "pattern": "push_incline",
    "primary": [
      "brust"
    ],
    "secondary": [
      "vordere_schulter",
      "trizeps"
    ],
    "uiGroup": "Brust",
    "equipment": "Freihantel",
    "equipmentTags": [
      "studio"
    ],
    "defaultWeightType": "total",
    "category": "compound",
    "fatigue": 3,
    "skill": 3,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": false,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 2,
    "defaultRepRange": [
      6,
      10
    ],
    "alternatives": [
      "db_incline_press",
      "incline_press_machine"
    ],
    "cue": "Kontrolliert bis knapp über das Schlüsselbein absenken, kein Abprallen.",
    "maxedOutTip": ""
  },
  {
    "id": "butterfly_machine",
    "name": "Butterfly (Pec Deck)",
    "aliases": [
      "butterfly",
      "pec deck",
      "fly maschine",
      "brust fliegende maschine"
    ],
    "pattern": "push_isolation",
    "primary": [
      "brust"
    ],
    "secondary": [
      "vordere_schulter"
    ],
    "uiGroup": "Brust",
    "equipment": "Maschine",
    "equipmentTags": [
      "studio",
      "maschinen"
    ],
    "defaultWeightType": "total",
    "category": "isolation",
    "fatigue": 1,
    "skill": 1,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 1,
    "defaultRepRange": [
      8,
      15
    ],
    "alternatives": [
      "cable_fly_mid",
      "db_fly"
    ],
    "cue": "Arme minimal gebeugt fixieren, kontrollierte Dehnung ohne Schulter nach vorn rollen zu lassen.",
    "maxedOutTip": "1–2 Sek. Pause in der gedehnten Position oder einarmig ausführen."
  },
  {
    "id": "cable_fly_mid",
    "name": "Cable Flys (Kabelzug)",
    "aliases": [
      "kabel flys",
      "cable fly",
      "fliegende kabel",
      "crossover"
    ],
    "pattern": "push_isolation",
    "primary": [
      "brust"
    ],
    "secondary": [
      "vordere_schulter"
    ],
    "uiGroup": "Brust",
    "equipment": "Kabel",
    "equipmentTags": [
      "studio",
      "maschinen"
    ],
    "defaultWeightType": "per_side",
    "category": "isolation",
    "fatigue": 1,
    "skill": 2,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 1,
    "defaultRepRange": [
      10,
      15
    ],
    "alternatives": [
      "butterfly_machine",
      "db_fly"
    ],
    "cue": "Stabiler Ausfallschritt, Hände vor der Brust zusammenführen, Spannung in der Dehnung halten.",
    "maxedOutTip": ""
  },
  {
    "id": "cable_fly_high_low",
    "name": "Cable Flys (von oben nach unten)",
    "aliases": [
      "cable crossover hoch",
      "fliegende von oben"
    ],
    "pattern": "push_isolation",
    "primary": [
      "brust"
    ],
    "secondary": [
      "vordere_schulter"
    ],
    "uiGroup": "Brust",
    "equipment": "Kabel",
    "equipmentTags": [
      "studio",
      "maschinen"
    ],
    "defaultWeightType": "per_side",
    "category": "isolation",
    "fatigue": 1,
    "skill": 2,
    "lengthenedBias": false,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 1,
    "defaultRepRange": [
      10,
      15
    ],
    "alternatives": [
      "butterfly_machine",
      "cable_fly_mid"
    ],
    "cue": "Leicht vorgebeugt, Fokus auf den unteren Faserverlauf der Brust.",
    "maxedOutTip": ""
  },
  {
    "id": "db_fly",
    "name": "Kurzhantel-Flys",
    "aliases": [
      "kh flys",
      "fliegende kurzhantel",
      "dumbbell fly"
    ],
    "pattern": "push_isolation",
    "primary": [
      "brust"
    ],
    "secondary": [
      "vordere_schulter"
    ],
    "uiGroup": "Brust",
    "equipment": "Freihantel",
    "equipmentTags": [
      "studio",
      "hanteln"
    ],
    "defaultWeightType": "per_side",
    "category": "isolation",
    "fatigue": 1,
    "skill": 2,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": false,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 1,
    "defaultRepRange": [
      10,
      15
    ],
    "alternatives": [
      "butterfly_machine",
      "cable_fly_mid"
    ],
    "cue": "Leichte Ellbogenbeuge konstant halten, tief dehnen, oben nicht komplett entspannen.",
    "maxedOutTip": ""
  },
  {
    "id": "db_shoulder_press",
    "name": "Schulterdrücken Kurzhantel",
    "aliases": [
      "schulterdrücken",
      "schulterpresse kurzhantel",
      "einzelhantel schulter",
      "kh schulterdrücken",
      "dumbbell shoulder press"
    ],
    "pattern": "push_vertical",
    "primary": [
      "vordere_schulter"
    ],
    "secondary": [
      "seitliche_schulter",
      "trizeps"
    ],
    "uiGroup": "Vordere / Seitl. Schulter",
    "equipment": "Freihantel",
    "equipmentTags": [
      "studio",
      "hanteln"
    ],
    "defaultWeightType": "per_side",
    "category": "compound",
    "fatigue": 2,
    "skill": 2,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 2,
    "defaultRepRange": [
      6,
      10
    ],
    "alternatives": [
      "shoulder_press_machine",
      "barbell_ohp",
      "landmine_press"
    ],
    "cue": "Ellbogen leicht vor dem Körper (~30° Skapula-Ebene), Rumpf fest ohne starkes Hohlkreuz.",
    "maxedOutTip": ""
  },
  {
    "id": "shoulder_press_machine",
    "name": "Schulterpresse-Maschine",
    "aliases": [
      "schulterpresse",
      "shoulder press machine",
      "nackendrücken maschine"
    ],
    "pattern": "push_vertical",
    "primary": [
      "vordere_schulter"
    ],
    "secondary": [
      "seitliche_schulter",
      "trizeps"
    ],
    "uiGroup": "Vordere / Seitl. Schulter",
    "equipment": "Maschine",
    "equipmentTags": [
      "studio",
      "maschinen"
    ],
    "defaultWeightType": "total",
    "category": "compound",
    "fatigue": 2,
    "skill": 1,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 1,
    "defaultRepRange": [
      8,
      12
    ],
    "alternatives": [
      "db_shoulder_press",
      "landmine_press"
    ],
    "cue": "Sitzhöhe so wählen, dass Griffe auf Ohr-/Schulterhöhe starten.",
    "maxedOutTip": ""
  },
  {
    "id": "barbell_ohp",
    "name": "Military Press (Langhantel stehend)",
    "aliases": [
      "ohp",
      "overhead press",
      "military press",
      "überkopfdrücken"
    ],
    "pattern": "push_vertical",
    "primary": [
      "vordere_schulter"
    ],
    "secondary": [
      "seitliche_schulter",
      "trizeps",
      "bauch"
    ],
    "uiGroup": "Vordere / Seitl. Schulter",
    "equipment": "Freihantel",
    "equipmentTags": [
      "studio"
    ],
    "defaultWeightType": "total",
    "category": "compound",
    "fatigue": 3,
    "skill": 3,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": false,
      "knee": true,
      "lowerBack": false
    },
    "athleticValue": 3,
    "defaultRepRange": [
      4,
      8
    ],
    "alternatives": [
      "db_shoulder_press",
      "landmine_press"
    ],
    "cue": "Gesäß und Bauch anspannen, Stange eng am Gesicht nach oben drücken.",
    "maxedOutTip": ""
  },
  {
    "id": "landmine_press",
    "name": "Landmine Press (einarmig)",
    "aliases": [
      "landmine press",
      "halbes schulterdrücken"
    ],
    "pattern": "push_vertical",
    "primary": [
      "vordere_schulter",
      "brust"
    ],
    "secondary": [
      "trizeps",
      "bauch"
    ],
    "uiGroup": "Vordere / Seitl. Schulter",
    "equipment": "Freihantel",
    "equipmentTags": [
      "studio"
    ],
    "defaultWeightType": "total",
    "category": "compound",
    "fatigue": 2,
    "skill": 2,
    "lengthenedBias": false,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 3,
    "defaultRepRange": [
      8,
      12
    ],
    "alternatives": [
      "db_shoulder_press",
      "shoulder_press_machine"
    ],
    "cue": "Sehr schulterfreundlicher Winkel – ideal für Überkopfsportler.",
    "maxedOutTip": ""
  },
  {
    "id": "cable_lateral_raise",
    "name": "Seitheben Kabelzug",
    "aliases": [
      "seitheben kabel",
      "cable lateral raise",
      "seitheben kabelzug"
    ],
    "pattern": "side_delt",
    "primary": [
      "seitliche_schulter"
    ],
    "secondary": [],
    "uiGroup": "Vordere / Seitl. Schulter",
    "equipment": "Kabel",
    "equipmentTags": [
      "studio",
      "maschinen"
    ],
    "defaultWeightType": "total",
    "category": "isolation",
    "fatigue": 1,
    "skill": 1,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 2,
    "defaultRepRange": [
      12,
      18
    ],
    "alternatives": [
      "db_lateral_raise",
      "lateral_raise_machine"
    ],
    "cue": "Kabel auf Hüfthöhe einstellen für Spannung in der Dehnung; kontrolliert ohne Schwung.",
    "maxedOutTip": ""
  },
  {
    "id": "db_lateral_raise",
    "name": "Kurzhantel-Seitheben",
    "aliases": [
      "seitheben",
      "kh seitheben",
      "lateral raise"
    ],
    "pattern": "side_delt",
    "primary": [
      "seitliche_schulter"
    ],
    "secondary": [],
    "uiGroup": "Vordere / Seitl. Schulter",
    "equipment": "Freihantel",
    "equipmentTags": [
      "studio",
      "hanteln"
    ],
    "defaultWeightType": "per_side",
    "category": "isolation",
    "fatigue": 1,
    "skill": 1,
    "lengthenedBias": false,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 2,
    "defaultRepRange": [
      12,
      20
    ],
    "alternatives": [
      "cable_lateral_raise",
      "lateral_raise_machine"
    ],
    "cue": "Arme leicht nach vorn (~20°) in der Schulterblattebene heben, Schultern unten lassen.",
    "maxedOutTip": ""
  },
  {
    "id": "lateral_raise_machine",
    "name": "Seitheben-Maschine",
    "aliases": [
      "seitheben maschine",
      "lateral raise machine"
    ],
    "pattern": "side_delt",
    "primary": [
      "seitliche_schulter"
    ],
    "secondary": [],
    "uiGroup": "Vordere / Seitl. Schulter",
    "equipment": "Maschine",
    "equipmentTags": [
      "studio",
      "maschinen"
    ],
    "defaultWeightType": "total",
    "category": "isolation",
    "fatigue": 1,
    "skill": 1,
    "lengthenedBias": false,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 1,
    "defaultRepRange": [
      12,
      18
    ],
    "alternatives": [
      "cable_lateral_raise",
      "db_lateral_raise"
    ],
    "cue": "Ellbogen gegen die Polster drücken, kein Hochziehen über den Nacken.",
    "maxedOutTip": ""
  },
  {
    "id": "butterfly_reverse",
    "name": "Butterfly Reverse",
    "aliases": [
      "reverse butterfly",
      "rear delt machine",
      "reverse pec deck"
    ],
    "pattern": "pull_rear_delt",
    "primary": [
      "hintere_schulter"
    ],
    "secondary": [
      "oberer_ruecken"
    ],
    "uiGroup": "Hintere Schulter",
    "equipment": "Maschine",
    "equipmentTags": [
      "studio",
      "maschinen"
    ],
    "defaultWeightType": "total",
    "category": "isolation",
    "fatigue": 1,
    "skill": 1,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 3,
    "defaultRepRange": [
      10,
      15
    ],
    "alternatives": [
      "face_pulls",
      "db_reverse_fly"
    ],
    "cue": "Brust am Polster, Arme weit nach außen ziehen statt nur die Schulterblätter zusammenzuklemmen.",
    "maxedOutTip": ""
  },
  {
    "id": "face_pulls",
    "name": "Face Pulls (Seil am Kabelzug)",
    "aliases": [
      "face pull",
      "facepulls",
      "face pulls"
    ],
    "pattern": "pull_rear_delt",
    "primary": [
      "hintere_schulter"
    ],
    "secondary": [
      "oberer_ruecken"
    ],
    "uiGroup": "Hintere Schulter",
    "equipment": "Kabel",
    "equipmentTags": [
      "studio",
      "maschinen"
    ],
    "defaultWeightType": "total",
    "category": "isolation",
    "fatigue": 1,
    "skill": 1,
    "lengthenedBias": false,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 3,
    "defaultRepRange": [
      12,
      20
    ],
    "alternatives": [
      "butterfly_reverse",
      "db_reverse_fly",
      "cable_external_rotation"
    ],
    "cue": "Seil Richtung Stirn ziehen und dabei Hände nach außen rotieren – Top-Prehab für Überkopfsport.",
    "maxedOutTip": ""
  },
  {
    "id": "db_reverse_fly",
    "name": "Vorgebeugtes Seitheben (KH)",
    "aliases": [
      "reverse flys",
      "reverse fly",
      "vorgebeugtes seitheben",
      "hintere schulter kh"
    ],
    "pattern": "pull_rear_delt",
    "primary": [
      "hintere_schulter"
    ],
    "secondary": [
      "oberer_ruecken"
    ],
    "uiGroup": "Hintere Schulter",
    "equipment": "Freihantel",
    "equipmentTags": [
      "studio",
      "hanteln"
    ],
    "defaultWeightType": "per_side",
    "category": "isolation",
    "fatigue": 1,
    "skill": 2,
    "lengthenedBias": false,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": false
    },
    "athleticValue": 2,
    "defaultRepRange": [
      12,
      18
    ],
    "alternatives": [
      "butterfly_reverse",
      "face_pulls"
    ],
    "cue": "Oberkörper stabil vorbeugen (oder brustgestützt auf Schrägbank), kein Schwung aus dem Rücken.",
    "maxedOutTip": ""
  },
  {
    "id": "cable_external_rotation",
    "name": "Außenrotation am Kabelzug",
    "aliases": [
      "außenrotation",
      "external rotation",
      "rotatorenmanschette"
    ],
    "pattern": "prehab_shoulder",
    "primary": [
      "hintere_schulter"
    ],
    "secondary": [],
    "uiGroup": "Hintere Schulter",
    "equipment": "Kabel",
    "equipmentTags": [
      "studio",
      "maschinen"
    ],
    "defaultWeightType": "total",
    "category": "prehab",
    "fatigue": 1,
    "skill": 1,
    "lengthenedBias": false,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 3,
    "defaultRepRange": [
      12,
      20
    ],
    "alternatives": [
      "face_pulls",
      "band_pull_aparts"
    ],
    "cue": "Ellbogen locker am Rippenbogen (Handtuch dazwischen), langsam und sauber rotieren.",
    "maxedOutTip": ""
  },
  {
    "id": "band_pull_aparts",
    "name": "Band Pull-Aparts",
    "aliases": [
      "pull aparts",
      "band pull apart"
    ],
    "pattern": "prehab_shoulder",
    "primary": [
      "hintere_schulter"
    ],
    "secondary": [
      "oberer_ruecken"
    ],
    "uiGroup": "Hintere Schulter",
    "equipment": "Körpergewicht",
    "equipmentTags": [
      "studio",
      "hanteln",
      "home"
    ],
    "defaultWeightType": "total",
    "category": "prehab",
    "fatigue": 1,
    "skill": 1,
    "lengthenedBias": false,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 3,
    "defaultRepRange": [
      15,
      25
    ],
    "alternatives": [
      "face_pulls",
      "butterfly_reverse"
    ],
    "cue": "Arme gestreckt auf Schulterhöhe auseinanderziehen, Schultern tief halten.",
    "maxedOutTip": ""
  },
  {
    "id": "row_machine_neutral",
    "name": "Rudermaschine (schulterbreit)",
    "aliases": [
      "rudermaschine",
      "pull maschine",
      "pull maschine eng",
      "seated row machine",
      "brustgestütztes rudern"
    ],
    "pattern": "pull_horizontal",
    "primary": [
      "oberer_ruecken",
      "lat"
    ],
    "secondary": [
      "hintere_schulter",
      "bizeps"
    ],
    "uiGroup": "Rücken / Lat",
    "equipment": "Maschine",
    "equipmentTags": [
      "studio",
      "maschinen"
    ],
    "defaultWeightType": "total",
    "category": "compound",
    "fatigue": 2,
    "skill": 1,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 2,
    "defaultRepRange": [
      8,
      12
    ],
    "alternatives": [
      "cable_row_seated",
      "chest_supported_db_row",
      "barbell_row"
    ],
    "cue": "Brust fest am Polster, Schulterblätter vorn voll dehnen und beim Ziehen sauber zusammenführen.",
    "maxedOutTip": ""
  },
  {
    "id": "cable_row_seated",
    "name": "Sitzendes Rudern (Kabelzug)",
    "aliases": [
      "kabelrudern",
      "rudern kabel",
      "seated cable row",
      "enges rudern"
    ],
    "pattern": "pull_horizontal",
    "primary": [
      "lat",
      "oberer_ruecken"
    ],
    "secondary": [
      "hintere_schulter",
      "bizeps"
    ],
    "uiGroup": "Rücken / Lat",
    "equipment": "Kabel",
    "equipmentTags": [
      "studio",
      "maschinen"
    ],
    "defaultWeightType": "total",
    "category": "compound",
    "fatigue": 2,
    "skill": 1,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 2,
    "defaultRepRange": [
      8,
      12
    ],
    "alternatives": [
      "row_machine_neutral",
      "chest_supported_db_row"
    ],
    "cue": "Aufrecht sitzen, Zug Richtung Bauchnabel/untere Rippen ohne starkes Zurücklehnen.",
    "maxedOutTip": ""
  },
  {
    "id": "cable_row_wide",
    "name": "Breites Rudern (Kabelzug / Maschine)",
    "aliases": [
      "breites rudern",
      "wide grip row",
      "oberer rücken rudern"
    ],
    "pattern": "pull_horizontal",
    "primary": [
      "oberer_ruecken"
    ],
    "secondary": [
      "hintere_schulter",
      "bizeps",
      "lat"
    ],
    "uiGroup": "Rücken / Lat",
    "equipment": "Kabel",
    "equipmentTags": [
      "studio",
      "maschinen"
    ],
    "defaultWeightType": "total",
    "category": "compound",
    "fatigue": 2,
    "skill": 1,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 2,
    "defaultRepRange": [
      8,
      12
    ],
    "alternatives": [
      "row_machine_neutral",
      "chest_supported_db_row"
    ],
    "cue": "Ellbogen auf ~60° abgespreizt Richtung untere Brust ziehen – trifft gezielt Trapez und Rhomboiden.",
    "maxedOutTip": ""
  },
  {
    "id": "chest_supported_db_row",
    "name": "Brustgestütztes KH-Rudern",
    "aliases": [
      "kh rudern bank",
      "chest supported row",
      "rudern schrägbank"
    ],
    "pattern": "pull_horizontal",
    "primary": [
      "oberer_ruecken",
      "lat"
    ],
    "secondary": [
      "hintere_schulter",
      "bizeps"
    ],
    "uiGroup": "Rücken / Lat",
    "equipment": "Freihantel",
    "equipmentTags": [
      "studio",
      "hanteln"
    ],
    "defaultWeightType": "per_side",
    "category": "compound",
    "fatigue": 2,
    "skill": 1,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 2,
    "defaultRepRange": [
      8,
      12
    ],
    "alternatives": [
      "row_machine_neutral",
      "one_arm_db_row"
    ],
    "cue": "Entlastet den unteren Rücken komplett – voller Fokus auf saubere Schulterblattbewegung.",
    "maxedOutTip": ""
  },
  {
    "id": "one_arm_db_row",
    "name": "Einarmiges Kurzhantel-Rudern",
    "aliases": [
      "einarmiges rudern",
      "kurzhantel rudern",
      "kh rudern",
      "dumbbell row"
    ],
    "pattern": "pull_horizontal",
    "primary": [
      "lat"
    ],
    "secondary": [
      "oberer_ruecken",
      "bizeps",
      "hintere_schulter"
    ],
    "uiGroup": "Rücken / Lat",
    "equipment": "Freihantel",
    "equipmentTags": [
      "studio",
      "hanteln"
    ],
    "defaultWeightType": "per_side",
    "category": "compound",
    "fatigue": 2,
    "skill": 2,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 3,
    "defaultRepRange": [
      8,
      12
    ],
    "alternatives": [
      "chest_supported_db_row",
      "cable_row_seated"
    ],
    "cue": "Hantel im leichten Bogen Richtung Hüfte ziehen (nicht senkrecht hoch zur Schulter).",
    "maxedOutTip": ""
  },
  {
    "id": "barbell_row",
    "name": "Langhantel-Rudern (vorgebeugt)",
    "aliases": [
      "lh rudern",
      "barbell row",
      "pendlay row"
    ],
    "pattern": "pull_horizontal",
    "primary": [
      "oberer_ruecken",
      "lat"
    ],
    "secondary": [
      "unterer_ruecken",
      "bizeps",
      "hintere_schulter"
    ],
    "uiGroup": "Rücken / Lat",
    "equipment": "Freihantel",
    "equipmentTags": [
      "studio"
    ],
    "defaultWeightType": "total",
    "category": "compound",
    "fatigue": 3,
    "skill": 3,
    "lengthenedBias": false,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": false
    },
    "athleticValue": 2,
    "defaultRepRange": [
      6,
      10
    ],
    "alternatives": [
      "chest_supported_db_row",
      "row_machine_neutral"
    ],
    "cue": "Rücken gerade und stabil, Zug Richtung Bauchnabel ohne Schwung aus der Hüfte.",
    "maxedOutTip": ""
  },
  {
    "id": "tbar_row_supported",
    "name": "T-Bar-Rudern (brustgestützt)",
    "aliases": [
      "t-bar",
      "tbar rudern",
      "t bar row"
    ],
    "pattern": "pull_horizontal",
    "primary": [
      "oberer_ruecken",
      "lat"
    ],
    "secondary": [
      "hintere_schulter",
      "bizeps"
    ],
    "uiGroup": "Rücken / Lat",
    "equipment": "Maschine",
    "equipmentTags": [
      "studio",
      "maschinen"
    ],
    "defaultWeightType": "total",
    "category": "compound",
    "fatigue": 2,
    "skill": 1,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 2,
    "defaultRepRange": [
      8,
      12
    ],
    "alternatives": [
      "row_machine_neutral",
      "chest_supported_db_row"
    ],
    "cue": "Brust auf dem Polster belassen, am Ende kurz spannen.",
    "maxedOutTip": ""
  },
  {
    "id": "lat_pulldown_machine",
    "name": "Latzug-Maschine",
    "aliases": [
      "latt pull maschine",
      "latzug maschine",
      "lat pulldown machine",
      "lat maschine"
    ],
    "pattern": "pull_vertical",
    "primary": [
      "lat"
    ],
    "secondary": [
      "bizeps",
      "oberer_ruecken"
    ],
    "uiGroup": "Rücken / Lat",
    "equipment": "Maschine",
    "equipmentTags": [
      "studio",
      "maschinen"
    ],
    "defaultWeightType": "total",
    "category": "compound",
    "fatigue": 2,
    "skill": 1,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 2,
    "defaultRepRange": [
      8,
      12
    ],
    "alternatives": [
      "lat_pulldown_wide",
      "lat_pulldown_close",
      "pullups"
    ],
    "cue": "Arme oben voll strecken für Lat-Dehnung, Ellbogen senkrecht nach unten ziehen.",
    "maxedOutTip": ""
  },
  {
    "id": "lat_pulldown_wide",
    "name": "Latzug breit (Kabelzug)",
    "aliases": [
      "latzug",
      "latzug breit",
      "lat pulldown",
      "wide lat pulldown"
    ],
    "pattern": "pull_vertical",
    "primary": [
      "lat"
    ],
    "secondary": [
      "oberer_ruecken",
      "bizeps"
    ],
    "uiGroup": "Rücken / Lat",
    "equipment": "Kabel",
    "equipmentTags": [
      "studio",
      "maschinen"
    ],
    "defaultWeightType": "total",
    "category": "compound",
    "fatigue": 2,
    "skill": 1,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 2,
    "defaultRepRange": [
      8,
      12
    ],
    "alternatives": [
      "lat_pulldown_machine",
      "lat_pulldown_close",
      "pullups"
    ],
    "cue": "Leicht über schulterbreit greifen, Stange kontrolliert bis zum oberen Brustbein ziehen.",
    "maxedOutTip": ""
  },
  {
    "id": "lat_pulldown_close",
    "name": "Enger Latzug (Neutralgriff)",
    "aliases": [
      "enger latzug",
      "latzug eng",
      "close grip pulldown",
      "v-griff latzug"
    ],
    "pattern": "pull_vertical",
    "primary": [
      "lat"
    ],
    "secondary": [
      "bizeps"
    ],
    "uiGroup": "Rücken / Lat",
    "equipment": "Kabel",
    "equipmentTags": [
      "studio",
      "maschinen"
    ],
    "defaultWeightType": "total",
    "category": "compound",
    "fatigue": 2,
    "skill": 1,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 2,
    "defaultRepRange": [
      8,
      12
    ],
    "alternatives": [
      "lat_pulldown_wide",
      "lat_pulldown_machine",
      "chinups"
    ],
    "cue": "Schulterfreundlicher enger Neutralgriff; Ellbogen nah am Körper nach unten führen.",
    "maxedOutTip": ""
  },
  {
    "id": "overhead_pull_machine",
    "name": "Überzüge / Overhead Pull",
    "aliases": [
      "overhead pull",
      "überzüge",
      "pullover",
      "cable pullover",
      "straight arm pulldown"
    ],
    "pattern": "pull_vertical",
    "primary": [
      "lat"
    ],
    "secondary": [
      "trizeps"
    ],
    "uiGroup": "Rücken / Lat",
    "equipment": "Kabel",
    "equipmentTags": [
      "studio",
      "maschinen"
    ],
    "defaultWeightType": "total",
    "category": "isolation",
    "fatigue": 1,
    "skill": 1,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 2,
    "defaultRepRange": [
      10,
      15
    ],
    "alternatives": [
      "lat_pulldown_close",
      "db_pullover"
    ],
    "cue": "Isoliert den Lat ohne Bizeps-Engpass – Fokus auf starke Dehnung über Kopf.",
    "maxedOutTip": ""
  },
  {
    "id": "db_pullover",
    "name": "Kurzhantel-Überzüge",
    "aliases": [
      "kh überzüge",
      "dumbbell pullover"
    ],
    "pattern": "pull_vertical",
    "primary": [
      "lat"
    ],
    "secondary": [
      "brust",
      "trizeps"
    ],
    "uiGroup": "Rücken / Lat",
    "equipment": "Freihantel",
    "equipmentTags": [
      "studio",
      "hanteln"
    ],
    "defaultWeightType": "total",
    "category": "isolation",
    "fatigue": 1,
    "skill": 2,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": false,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 2,
    "defaultRepRange": [
      10,
      15
    ],
    "alternatives": [
      "overhead_pull_machine",
      "one_arm_db_row"
    ],
    "cue": "Arme leicht gebeugt, nur so weit absenken wie die Schulter beweglich bleibt.",
    "maxedOutTip": ""
  },
  {
    "id": "pullups",
    "name": "Klimmzüge (Obergriff)",
    "aliases": [
      "klimmzüge",
      "pull ups",
      "pull-ups"
    ],
    "pattern": "pull_vertical",
    "primary": [
      "lat"
    ],
    "secondary": [
      "oberer_ruecken",
      "bizeps"
    ],
    "uiGroup": "Rücken / Lat",
    "equipment": "Körpergewicht",
    "equipmentTags": [
      "studio",
      "home"
    ],
    "defaultWeightType": "bodyweight_plus",
    "category": "compound",
    "fatigue": 3,
    "skill": 2,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 3,
    "defaultRepRange": [
      5,
      12
    ],
    "alternatives": [
      "lat_pulldown_wide",
      "chinups",
      "assisted_pullups"
    ],
    "cue": "Aus dem vollen Hang sauber starten, Brust Richtung Stange ziehen.",
    "maxedOutTip": ""
  },
  {
    "id": "chinups",
    "name": "Klimmzüge (Untergriff / eng)",
    "aliases": [
      "chinups",
      "chin-ups",
      "klimmzüge untergriff"
    ],
    "pattern": "pull_vertical",
    "primary": [
      "lat",
      "bizeps"
    ],
    "secondary": [
      "oberer_ruecken"
    ],
    "uiGroup": "Rücken / Lat",
    "equipment": "Körpergewicht",
    "equipmentTags": [
      "studio",
      "home"
    ],
    "defaultWeightType": "bodyweight_plus",
    "category": "compound",
    "fatigue": 3,
    "skill": 2,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 3,
    "defaultRepRange": [
      6,
      12
    ],
    "alternatives": [
      "lat_pulldown_close",
      "pullups"
    ],
    "cue": "Kombiniert hohe Lat-Dehnung mit starkem Bizeps-Reiz.",
    "maxedOutTip": ""
  },
  {
    "id": "assisted_pullups",
    "name": "Klimmzug-Maschine (unterstützt)",
    "aliases": [
      "klimmzug maschine",
      "assisted pullup"
    ],
    "pattern": "pull_vertical",
    "primary": [
      "lat"
    ],
    "secondary": [
      "oberer_ruecken",
      "bizeps"
    ],
    "uiGroup": "Rücken / Lat",
    "equipment": "Maschine",
    "equipmentTags": [
      "studio",
      "maschinen"
    ],
    "defaultWeightType": "total",
    "category": "compound",
    "fatigue": 2,
    "skill": 1,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 2,
    "defaultRepRange": [
      8,
      12
    ],
    "alternatives": [
      "lat_pulldown_wide",
      "pullups"
    ],
    "cue": "Ideal zum sauberen Aufbau für freie Klimmzüge – unten voll aushängen.",
    "maxedOutTip": ""
  },
  {
    "id": "biceps_cable_curl",
    "name": "Bizeps-Curls (Kabelzug / Turm)",
    "aliases": [
      "bizeps turm",
      "bizeps kabel",
      "cable curl",
      "bizeps kabelzug"
    ],
    "pattern": "biceps",
    "primary": [
      "bizeps"
    ],
    "secondary": [],
    "uiGroup": "Bizeps",
    "equipment": "Kabel",
    "equipmentTags": [
      "studio",
      "maschinen"
    ],
    "defaultWeightType": "total",
    "category": "isolation",
    "fatigue": 1,
    "skill": 1,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 1,
    "defaultRepRange": [
      10,
      15
    ],
    "alternatives": [
      "db_biceps_curl",
      "incline_db_curl",
      "preacher_curl_machine"
    ],
    "cue": "Konstante Spannung über den gesamten Weg; Ellbogen ruhig neben dem Körper fixieren.",
    "maxedOutTip": ""
  },
  {
    "id": "db_biceps_curl",
    "name": "Kurzhantel-Bizepscurls",
    "aliases": [
      "kh curls",
      "bizepscurls",
      "dumbbell curl",
      "curls"
    ],
    "pattern": "biceps",
    "primary": [
      "bizeps"
    ],
    "secondary": [],
    "uiGroup": "Bizeps",
    "equipment": "Freihantel",
    "equipmentTags": [
      "studio",
      "hanteln"
    ],
    "defaultWeightType": "per_side",
    "category": "isolation",
    "fatigue": 1,
    "skill": 1,
    "lengthenedBias": false,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 1,
    "defaultRepRange": [
      10,
      15
    ],
    "alternatives": [
      "biceps_cable_curl",
      "hammer_curl",
      "incline_db_curl"
    ],
    "cue": "Ohne Schwung aus dem Rücken, beim Heben leicht eindrehen (Supination).",
    "maxedOutTip": ""
  },
  {
    "id": "incline_db_curl",
    "name": "Schrägbank-Curls (KH)",
    "aliases": [
      "incline curl",
      "schrägbank curls"
    ],
    "pattern": "biceps",
    "primary": [
      "bizeps"
    ],
    "secondary": [],
    "uiGroup": "Bizeps",
    "equipment": "Freihantel",
    "equipmentTags": [
      "studio",
      "hanteln"
    ],
    "defaultWeightType": "per_side",
    "category": "isolation",
    "fatigue": 1,
    "skill": 1,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 1,
    "defaultRepRange": [
      10,
      15
    ],
    "alternatives": [
      "biceps_cable_curl",
      "db_biceps_curl"
    ],
    "cue": "Arme hängen hinter dem Oberkörper – starker Reiz in der gedehnten Position (langer Kopf).",
    "maxedOutTip": ""
  },
  {
    "id": "hammer_curl",
    "name": "Hammer-Curls (KH / Seil)",
    "aliases": [
      "hammer curls",
      "hammercurls",
      "rope hammer curl"
    ],
    "pattern": "biceps",
    "primary": [
      "bizeps"
    ],
    "secondary": [],
    "uiGroup": "Bizeps",
    "equipment": "Freihantel",
    "equipmentTags": [
      "studio",
      "hanteln"
    ],
    "defaultWeightType": "per_side",
    "category": "isolation",
    "fatigue": 1,
    "skill": 1,
    "lengthenedBias": false,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 2,
    "defaultRepRange": [
      10,
      15
    ],
    "alternatives": [
      "db_biceps_curl",
      "biceps_cable_curl"
    ],
    "cue": "Neutraler Griff (Daumen oben) – trainiert gezielt Brachialis und Unterarme mit.",
    "maxedOutTip": ""
  },
  {
    "id": "preacher_curl_machine",
    "name": "Scott-Curl / Bizeps-Maschine",
    "aliases": [
      "bizeps maschine",
      "scott curl",
      "preacher curl"
    ],
    "pattern": "biceps",
    "primary": [
      "bizeps"
    ],
    "secondary": [],
    "uiGroup": "Bizeps",
    "equipment": "Maschine",
    "equipmentTags": [
      "studio",
      "maschinen"
    ],
    "defaultWeightType": "total",
    "category": "isolation",
    "fatigue": 1,
    "skill": 1,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 1,
    "defaultRepRange": [
      10,
      15
    ],
    "alternatives": [
      "biceps_cable_curl",
      "incline_db_curl"
    ],
    "cue": "Kein Abfälschen möglich; unten kontrolliert strecken ohne in das Gelenk zu fallen.",
    "maxedOutTip": ""
  },
  {
    "id": "ez_bar_curl",
    "name": "SZ-Stangen-Curls",
    "aliases": [
      "sz curls",
      "ez bar curl",
      "z stange bizeps"
    ],
    "pattern": "biceps",
    "primary": [
      "bizeps"
    ],
    "secondary": [],
    "uiGroup": "Bizeps",
    "equipment": "Freihantel",
    "equipmentTags": [
      "studio"
    ],
    "defaultWeightType": "total",
    "category": "isolation",
    "fatigue": 1,
    "skill": 1,
    "lengthenedBias": false,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 1,
    "defaultRepRange": [
      8,
      12
    ],
    "alternatives": [
      "biceps_cable_curl",
      "db_biceps_curl"
    ],
    "cue": "Handgelenkschonender Griff für etwas schwerere Curls.",
    "maxedOutTip": ""
  },
  {
    "id": "triceps_pushdown_ez",
    "name": "Trizepsdrücken Z-Stange (Kabel)",
    "aliases": [
      "trizepsdrücken",
      "trizeps z stange",
      "trizeps kabel",
      "pushdown",
      "latzug z stange kabel"
    ],
    "pattern": "triceps",
    "primary": [
      "trizeps"
    ],
    "secondary": [],
    "uiGroup": "Trizeps",
    "equipment": "Kabel",
    "equipmentTags": [
      "studio",
      "maschinen"
    ],
    "defaultWeightType": "total",
    "category": "isolation",
    "fatigue": 1,
    "skill": 1,
    "lengthenedBias": false,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 1,
    "defaultRepRange": [
      10,
      15
    ],
    "alternatives": [
      "triceps_overhead_cable",
      "triceps_pushdown_rope",
      "db_overhead_triceps"
    ],
    "cue": "Ellbogen nah am Körper fixiert halten, unten sauber strecken ohne Schultern einzudrehen.",
    "maxedOutTip": ""
  },
  {
    "id": "triceps_pushdown_rope",
    "name": "Trizepsdrücken Seil (Kabel)",
    "aliases": [
      "trizeps seil",
      "rope pushdown"
    ],
    "pattern": "triceps",
    "primary": [
      "trizeps"
    ],
    "secondary": [],
    "uiGroup": "Trizeps",
    "equipment": "Kabel",
    "equipmentTags": [
      "studio",
      "maschinen"
    ],
    "defaultWeightType": "total",
    "category": "isolation",
    "fatigue": 1,
    "skill": 1,
    "lengthenedBias": false,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 1,
    "defaultRepRange": [
      10,
      15
    ],
    "alternatives": [
      "triceps_pushdown_ez",
      "triceps_overhead_cable"
    ],
    "cue": "Seil unten seitlich auseinanderziehen für maximale Streckung.",
    "maxedOutTip": ""
  },
  {
    "id": "triceps_overhead_cable",
    "name": "Überkopf-Trizepsdrücken (Kabel)",
    "aliases": [
      "trizeps über kopf",
      "overhead triceps",
      "french press kabel"
    ],
    "pattern": "triceps",
    "primary": [
      "trizeps"
    ],
    "secondary": [],
    "uiGroup": "Trizeps",
    "equipment": "Kabel",
    "equipmentTags": [
      "studio",
      "maschinen"
    ],
    "defaultWeightType": "total",
    "category": "isolation",
    "fatigue": 1,
    "skill": 1,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 1,
    "defaultRepRange": [
      10,
      15
    ],
    "alternatives": [
      "db_overhead_triceps",
      "triceps_pushdown_ez"
    ],
    "cue": "Studien zeigen stärkeres Wachstum des langen Trizepskopfes durch die volle Dehnung über Kopf.",
    "maxedOutTip": ""
  },
  {
    "id": "db_overhead_triceps",
    "name": "KH-Trizepsdrücken über Kopf",
    "aliases": [
      "kh trizeps",
      "french press kh",
      "dumbbell overhead extension"
    ],
    "pattern": "triceps",
    "primary": [
      "trizeps"
    ],
    "secondary": [],
    "uiGroup": "Trizeps",
    "equipment": "Freihantel",
    "equipmentTags": [
      "studio",
      "hanteln"
    ],
    "defaultWeightType": "total",
    "category": "isolation",
    "fatigue": 1,
    "skill": 2,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 1,
    "defaultRepRange": [
      10,
      15
    ],
    "alternatives": [
      "triceps_overhead_cable",
      "skullcrushers"
    ],
    "cue": "Ellbogen zeigen nach oben, kontrolliert tief hinter den Kopf absenken.",
    "maxedOutTip": ""
  },
  {
    "id": "skullcrushers",
    "name": "French Press / Skullcrushers (SZ)",
    "aliases": [
      "french press",
      "skullcrushers",
      "stirndrücken"
    ],
    "pattern": "triceps",
    "primary": [
      "trizeps"
    ],
    "secondary": [],
    "uiGroup": "Trizeps",
    "equipment": "Freihantel",
    "equipmentTags": [
      "studio"
    ],
    "defaultWeightType": "total",
    "category": "isolation",
    "fatigue": 1,
    "skill": 2,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": false,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 1,
    "defaultRepRange": [
      8,
      12
    ],
    "alternatives": [
      "triceps_overhead_cable",
      "triceps_pushdown_ez"
    ],
    "cue": "Stange leicht hinter die Stirn absenken, um Dauer-Spannung im langen Kopf zu halten.",
    "maxedOutTip": ""
  },
  {
    "id": "dip_machine",
    "name": "Dip-Maschine (Trizeps-Fokus)",
    "aliases": [
      "dip maschine",
      "triceps dip machine"
    ],
    "pattern": "triceps",
    "primary": [
      "trizeps"
    ],
    "secondary": [
      "brust",
      "vordere_schulter"
    ],
    "uiGroup": "Trizeps",
    "equipment": "Maschine",
    "equipmentTags": [
      "studio",
      "maschinen"
    ],
    "defaultWeightType": "total",
    "category": "compound",
    "fatigue": 2,
    "skill": 1,
    "lengthenedBias": false,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 1,
    "defaultRepRange": [
      8,
      12
    ],
    "alternatives": [
      "triceps_pushdown_ez",
      "dips_chest"
    ],
    "cue": "Aufrecht bleiben und Ellbogen eng führen für maximalen Trizeps-Fokus.",
    "maxedOutTip": ""
  },
  {
    "id": "hack_squat",
    "name": "Hack Squat / V-Squat",
    "aliases": [
      "hacksquad",
      "hack squat",
      "hackenschmidt",
      "v-squat",
      "v squat"
    ],
    "pattern": "knee_dominant",
    "primary": [
      "quadrizeps"
    ],
    "secondary": [
      "glutes"
    ],
    "uiGroup": "Oberschenkel / Glutes",
    "equipment": "Maschine",
    "equipmentTags": [
      "studio",
      "maschinen"
    ],
    "defaultWeightType": "total",
    "category": "compound",
    "fatigue": 3,
    "skill": 1,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 3,
    "defaultRepRange": [
      6,
      12
    ],
    "alternatives": [
      "leg_press",
      "barbell_back_squat",
      "goblet_squat"
    ],
    "cue": "Kontrolliert tief bis in volle Kniebeugung, Aufwärtsbewegung sauber und gern explosiv.",
    "maxedOutTip": ""
  },
  {
    "id": "leg_press",
    "name": "Beinpresse (horizontal / 45°)",
    "aliases": [
      "beinpresse",
      "leg press",
      "horizontale beinpresse"
    ],
    "pattern": "knee_dominant",
    "primary": [
      "quadrizeps"
    ],
    "secondary": [
      "glutes"
    ],
    "uiGroup": "Oberschenkel / Glutes",
    "equipment": "Maschine",
    "equipmentTags": [
      "studio",
      "maschinen"
    ],
    "defaultWeightType": "total",
    "category": "compound",
    "fatigue": 2,
    "skill": 1,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 2,
    "defaultRepRange": [
      8,
      15
    ],
    "alternatives": [
      "hack_squat",
      "bulgarian_split_squat",
      "goblet_squat"
    ],
    "cue": "Unteren Rücken jederzeit fest im Polster lassen – nicht so tief gehen, dass das Becken abhebt.",
    "maxedOutTip": "Einbeinig ausführen oder mit 3-Sek.-Exzentrik + Pause in der tiefsten Position."
  },
  {
    "id": "barbell_back_squat",
    "name": "Langhantel-Kniebeuge",
    "aliases": [
      "kniebeuge",
      "kniebeugen",
      "back squat",
      "squat"
    ],
    "pattern": "knee_dominant",
    "primary": [
      "quadrizeps",
      "glutes"
    ],
    "secondary": [
      "unterer_ruecken",
      "bauch"
    ],
    "uiGroup": "Oberschenkel / Glutes",
    "equipment": "Freihantel",
    "equipmentTags": [
      "studio"
    ],
    "defaultWeightType": "total",
    "category": "compound",
    "fatigue": 3,
    "skill": 3,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": false
    },
    "athleticValue": 3,
    "defaultRepRange": [
      4,
      8
    ],
    "alternatives": [
      "hack_squat",
      "front_squat",
      "goblet_squat"
    ],
    "cue": "Rumpf unter Spannung (Bracing), Knie laufen in Richtung der Fußspitzen, mindestens parallel.",
    "maxedOutTip": ""
  },
  {
    "id": "front_squat",
    "name": "Frontkniebeuge",
    "aliases": [
      "front squat",
      "frontkniebeugen"
    ],
    "pattern": "knee_dominant",
    "primary": [
      "quadrizeps"
    ],
    "secondary": [
      "glutes",
      "bauch",
      "oberer_ruecken"
    ],
    "uiGroup": "Oberschenkel / Glutes",
    "equipment": "Freihantel",
    "equipmentTags": [
      "studio"
    ],
    "defaultWeightType": "total",
    "category": "compound",
    "fatigue": 3,
    "skill": 3,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 3,
    "defaultRepRange": [
      5,
      8
    ],
    "alternatives": [
      "hack_squat",
      "goblet_squat"
    ],
    "cue": "Sehr aufrechter Oberkörper, schont den unteren Rücken und betont die Quads.",
    "maxedOutTip": ""
  },
  {
    "id": "goblet_squat",
    "name": "Goblet Squats (Kurzhantel)",
    "aliases": [
      "goblet squat",
      "goblet squats",
      "kh kniebeuge"
    ],
    "pattern": "knee_dominant",
    "primary": [
      "quadrizeps"
    ],
    "secondary": [
      "glutes",
      "bauch"
    ],
    "uiGroup": "Oberschenkel / Glutes",
    "equipment": "Freihantel",
    "equipmentTags": [
      "studio",
      "hanteln",
      "home"
    ],
    "defaultWeightType": "total",
    "category": "compound",
    "fatigue": 2,
    "skill": 1,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 2,
    "defaultRepRange": [
      8,
      15
    ],
    "alternatives": [
      "bulgarian_split_squat",
      "leg_press"
    ],
    "cue": "Hantel eng vor der Brust halten, Fersen ggf. leicht erhöhen für mehr Quad-Dehnung.",
    "maxedOutTip": ""
  },
  {
    "id": "leg_extension",
    "name": "Beinstrecker-Maschine",
    "aliases": [
      "beinstrecker",
      "leg extension",
      "quad maschine"
    ],
    "pattern": "leg_extension",
    "primary": [
      "quadrizeps"
    ],
    "secondary": [],
    "uiGroup": "Oberschenkel / Glutes",
    "equipment": "Maschine",
    "equipmentTags": [
      "studio",
      "maschinen"
    ],
    "defaultWeightType": "total",
    "category": "isolation",
    "fatigue": 1,
    "skill": 1,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": true,
      "knee": false,
      "lowerBack": true
    },
    "athleticValue": 1,
    "defaultRepRange": [
      10,
      15
    ],
    "alternatives": [
      "reverse_nordic",
      "hack_squat",
      "goblet_squat"
    ],
    "cue": "Lehne leicht zurückstellen für maximale Dehnung des Rectus femoris (oft untertrainiert bei Kniebeugen).",
    "maxedOutTip": ""
  },
  {
    "id": "reverse_nordic",
    "name": "Reverse Nordic Curls (kniend)",
    "aliases": [
      "reverse nordic",
      "quad dehnung kniend"
    ],
    "pattern": "leg_extension",
    "primary": [
      "quadrizeps"
    ],
    "secondary": [
      "bauch"
    ],
    "uiGroup": "Oberschenkel / Glutes",
    "equipment": "Körpergewicht",
    "equipmentTags": [
      "studio",
      "hanteln",
      "home"
    ],
    "defaultWeightType": "bodyweight_plus",
    "category": "isolation",
    "fatigue": 1,
    "skill": 2,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": true,
      "knee": false,
      "lowerBack": true
    },
    "athleticValue": 2,
    "defaultRepRange": [
      8,
      15
    ],
    "alternatives": [
      "leg_extension",
      "goblet_squat"
    ],
    "cue": "Hüfte gestreckt halten, langsam nach hinten lehnen – starker Stretch-Reiz für den Rectus femoris.",
    "maxedOutTip": ""
  },
  {
    "id": "single_leg_step_machine",
    "name": "Stepper-Maschine (einbeinig) / Glute-Presse",
    "aliases": [
      "bein stepp",
      "stepper maschine",
      "gluteusmaschine",
      "glute maschine",
      "einbeinige beinpresse"
    ],
    "pattern": "unilateral_leg",
    "primary": [
      "glutes",
      "quadrizeps"
    ],
    "secondary": [
      "beinbeuger"
    ],
    "uiGroup": "Oberschenkel / Glutes",
    "equipment": "Maschine",
    "equipmentTags": [
      "studio",
      "maschinen"
    ],
    "defaultWeightType": "total",
    "category": "compound",
    "fatigue": 2,
    "skill": 1,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 3,
    "defaultRepRange": [
      8,
      15
    ],
    "alternatives": [
      "bulgarian_split_squat",
      "walking_lunges",
      "step_ups_db"
    ],
    "cue": "Kraft sauber über die Ferse/den Mittelfuß nach unten drücken, Becken gerade halten.",
    "maxedOutTip": ""
  },
  {
    "id": "bulgarian_split_squat",
    "name": "Bulgarian Split Squats",
    "aliases": [
      "split squats",
      "bulgarian split squat",
      "einbeinige kniebeuge"
    ],
    "pattern": "unilateral_leg",
    "primary": [
      "quadrizeps",
      "glutes"
    ],
    "secondary": [
      "beinbeuger"
    ],
    "uiGroup": "Oberschenkel / Glutes",
    "equipment": "Freihantel",
    "equipmentTags": [
      "studio",
      "hanteln",
      "home"
    ],
    "defaultWeightType": "per_side",
    "category": "compound",
    "fatigue": 3,
    "skill": 2,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 3,
    "defaultRepRange": [
      8,
      12
    ],
    "alternatives": [
      "single_leg_step_machine",
      "walking_lunges",
      "step_ups_db"
    ],
    "cue": "Top-Übung für Sprung- und Laufathleten; Knie stabil über dem Mittelfuß führen.",
    "maxedOutTip": ""
  },
  {
    "id": "walking_lunges",
    "name": "Ausfallschritte (Kurzhantel)",
    "aliases": [
      "ausfallschritte",
      "lunges",
      "walking lunges"
    ],
    "pattern": "unilateral_leg",
    "primary": [
      "quadrizeps",
      "glutes"
    ],
    "secondary": [
      "beinbeuger"
    ],
    "uiGroup": "Oberschenkel / Glutes",
    "equipment": "Freihantel",
    "equipmentTags": [
      "studio",
      "hanteln",
      "home"
    ],
    "defaultWeightType": "per_side",
    "category": "compound",
    "fatigue": 2,
    "skill": 2,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 3,
    "defaultRepRange": [
      8,
      12
    ],
    "alternatives": [
      "bulgarian_split_squat",
      "single_leg_step_machine"
    ],
    "cue": "Kontrolliertes Abbremsen mit stabilem vorderem Knie – sehr nah an Sport-Bewegungsmustern.",
    "maxedOutTip": ""
  },
  {
    "id": "step_ups_db",
    "name": "Step-Ups (Kurzhantel auf Box)",
    "aliases": [
      "step ups",
      "step-ups",
      "aufsteiger"
    ],
    "pattern": "unilateral_leg",
    "primary": [
      "glutes",
      "quadrizeps"
    ],
    "secondary": [],
    "uiGroup": "Oberschenkel / Glutes",
    "equipment": "Freihantel",
    "equipmentTags": [
      "studio",
      "hanteln",
      "home"
    ],
    "defaultWeightType": "per_side",
    "category": "compound",
    "fatigue": 2,
    "skill": 2,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 3,
    "defaultRepRange": [
      8,
      12
    ],
    "alternatives": [
      "single_leg_step_machine",
      "bulgarian_split_squat"
    ],
    "cue": "Nicht mit dem unteren Fuß abdrücken – gesamte Arbeit aus dem oberen Bein.",
    "maxedOutTip": ""
  },
  {
    "id": "romanian_deadlift_bb",
    "name": "Rumänisches Kreuzheben (Langhantel)",
    "aliases": [
      "rdl",
      "rumänisches kreuzheben",
      "romanian deadlift",
      "gestrecktes kreuzheben"
    ],
    "pattern": "hip_hinge",
    "primary": [
      "beinbeuger",
      "glutes"
    ],
    "secondary": [
      "unterer_ruecken"
    ],
    "uiGroup": "Beinbeuger",
    "equipment": "Freihantel",
    "equipmentTags": [
      "studio"
    ],
    "defaultWeightType": "total",
    "category": "compound",
    "fatigue": 3,
    "skill": 3,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": false
    },
    "athleticValue": 3,
    "defaultRepRange": [
      6,
      10
    ],
    "alternatives": [
      "romanian_deadlift_db",
      "back_extension_machine",
      "seated_leg_curl"
    ],
    "cue": "Knie minimal gebeugt fixieren, Hüfte weit nach hinten schieben bis deutlicher Zug im Beinbeuger.",
    "maxedOutTip": ""
  },
  {
    "id": "romanian_deadlift_db",
    "name": "Rumänisches Kreuzheben (KH)",
    "aliases": [
      "kh rdl",
      "rumänisches kreuzheben kh",
      "dumbbell rdl"
    ],
    "pattern": "hip_hinge",
    "primary": [
      "beinbeuger",
      "glutes"
    ],
    "secondary": [
      "unterer_ruecken"
    ],
    "uiGroup": "Beinbeuger",
    "equipment": "Freihantel",
    "equipmentTags": [
      "studio",
      "hanteln",
      "home"
    ],
    "defaultWeightType": "per_side",
    "category": "compound",
    "fatigue": 2,
    "skill": 2,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 3,
    "defaultRepRange": [
      8,
      12
    ],
    "alternatives": [
      "romanian_deadlift_bb",
      "hip_thrust_machine",
      "seated_leg_curl"
    ],
    "cue": "Hanteln eng an den Oberschenkeln führen, Rücken neutral halten.",
    "maxedOutTip": ""
  },
  {
    "id": "conventional_deadlift",
    "name": "Klassisches Kreuzheben",
    "aliases": [
      "kreuzheben",
      "deadlift",
      "lh kreuzheben"
    ],
    "pattern": "hip_hinge",
    "primary": [
      "glutes",
      "beinbeuger",
      "unterer_ruecken"
    ],
    "secondary": [
      "quadrizeps",
      "oberer_ruecken"
    ],
    "uiGroup": "Oberschenkel / Glutes",
    "equipment": "Freihantel",
    "equipmentTags": [
      "studio"
    ],
    "defaultWeightType": "total",
    "category": "compound",
    "fatigue": 3,
    "skill": 3,
    "lengthenedBias": false,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": false
    },
    "athleticValue": 3,
    "defaultRepRange": [
      3,
      6
    ],
    "alternatives": [
      "trap_bar_deadlift",
      "romanian_deadlift_bb"
    ],
    "cue": "Stange über dem Mittelfuß, Spannung aufbauen vor dem Wegheben, kein Rundrücken.",
    "maxedOutTip": ""
  },
  {
    "id": "trap_bar_deadlift",
    "name": "Trap-Bar Kreuzheben",
    "aliases": [
      "trap bar",
      "hex bar deadlift"
    ],
    "pattern": "hip_hinge",
    "primary": [
      "quadrizeps",
      "glutes"
    ],
    "secondary": [
      "beinbeuger",
      "unterer_ruecken"
    ],
    "uiGroup": "Oberschenkel / Glutes",
    "equipment": "Freihantel",
    "equipmentTags": [
      "studio"
    ],
    "defaultWeightType": "total",
    "category": "compound",
    "fatigue": 3,
    "skill": 2,
    "lengthenedBias": false,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 3,
    "defaultRepRange": [
      4,
      8
    ],
    "alternatives": [
      "conventional_deadlift",
      "hack_squat"
    ],
    "cue": "Rückenfreundlicher Schwerpunkt – exzellent für vertikale Sprungkraft und Gesamtkraft.",
    "maxedOutTip": ""
  },
  {
    "id": "hip_thrust_machine",
    "name": "Hip Thrust (Maschine / Langhantel)",
    "aliases": [
      "hip thrust",
      "glute bridge",
      "beckenheben"
    ],
    "pattern": "hip_hinge",
    "primary": [
      "glutes"
    ],
    "secondary": [
      "beinbeuger"
    ],
    "uiGroup": "Oberschenkel / Glutes",
    "equipment": "Maschine",
    "equipmentTags": [
      "studio",
      "maschinen",
      "hanteln"
    ],
    "defaultWeightType": "total",
    "category": "compound",
    "fatigue": 2,
    "skill": 1,
    "lengthenedBias": false,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 3,
    "defaultRepRange": [
      8,
      12
    ],
    "alternatives": [
      "single_leg_step_machine",
      "romanian_deadlift_db"
    ],
    "cue": "Kinn leicht zur Brust, oben das Becken voll aufrichten ohne ins Hohlkreuz zu fallen.",
    "maxedOutTip": ""
  },
  {
    "id": "seated_leg_curl",
    "name": "Beinbeuger sitzend (Maschine)",
    "aliases": [
      "beinbeuger",
      "beinbeuger maschine",
      "leg curl",
      "seated leg curl",
      "beinbeuger sitzend"
    ],
    "pattern": "leg_curl",
    "primary": [
      "beinbeuger"
    ],
    "secondary": [],
    "uiGroup": "Beinbeuger",
    "equipment": "Maschine",
    "equipmentTags": [
      "studio",
      "maschinen"
    ],
    "defaultWeightType": "total",
    "category": "isolation",
    "fatigue": 1,
    "skill": 1,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 2,
    "defaultRepRange": [
      8,
      15
    ],
    "alternatives": [
      "lying_leg_curl",
      "romanian_deadlift_db",
      "nordic_hamstring"
    ],
    "cue": "Durch die gebeugte Hüfte wird der Beinbeuger stark vorgedehnt – laut Studien besonders effektiv.",
    "maxedOutTip": ""
  },
  {
    "id": "lying_leg_curl",
    "name": "Beinbeuger liegend (Maschine)",
    "aliases": [
      "beinbeuger liegend",
      "lying leg curl"
    ],
    "pattern": "leg_curl",
    "primary": [
      "beinbeuger"
    ],
    "secondary": [],
    "uiGroup": "Beinbeuger",
    "equipment": "Maschine",
    "equipmentTags": [
      "studio",
      "maschinen"
    ],
    "defaultWeightType": "total",
    "category": "isolation",
    "fatigue": 1,
    "skill": 1,
    "lengthenedBias": false,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 2,
    "defaultRepRange": [
      8,
      15
    ],
    "alternatives": [
      "seated_leg_curl",
      "romanian_deadlift_db"
    ],
    "cue": "Hüfte fest auf das Polster drücken, kein Abheben beim Beugen.",
    "maxedOutTip": ""
  },
  {
    "id": "nordic_hamstring",
    "name": "Nordic Hamstring Curls / Slider Curls",
    "aliases": [
      "nordic",
      "nordic curls",
      "slider leg curl"
    ],
    "pattern": "leg_curl",
    "primary": [
      "beinbeuger"
    ],
    "secondary": [
      "glutes"
    ],
    "uiGroup": "Beinbeuger",
    "equipment": "Körpergewicht",
    "equipmentTags": [
      "studio",
      "hanteln",
      "home"
    ],
    "defaultWeightType": "bodyweight_plus",
    "category": "isolation",
    "fatigue": 2,
    "skill": 2,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 3,
    "defaultRepRange": [
      5,
      10
    ],
    "alternatives": [
      "seated_leg_curl",
      "romanian_deadlift_db"
    ],
    "cue": "Sehr stark belegte Verletzungsprävention für den Beinbeuger; so langsam wie möglich abbremsen.",
    "maxedOutTip": ""
  },
  {
    "id": "back_extension_machine",
    "name": "Rückenstrecker-Maschine",
    "aliases": [
      "rückenstrecker",
      "rückenstrecker maschine",
      "back extension machine"
    ],
    "pattern": "lower_back",
    "primary": [
      "unterer_ruecken"
    ],
    "secondary": [
      "glutes"
    ],
    "uiGroup": "Unterer Rücken",
    "equipment": "Maschine",
    "equipmentTags": [
      "studio",
      "maschinen"
    ],
    "defaultWeightType": "total",
    "category": "isolation",
    "fatigue": 1,
    "skill": 1,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 2,
    "defaultRepRange": [
      10,
      15
    ],
    "alternatives": [
      "hyperextension_45",
      "bird_dog_weighted"
    ],
    "cue": "Kontrolliert über den vollen Weg arbeiten, kein ruckartiges Überstrecken.",
    "maxedOutTip": ""
  },
  {
    "id": "hyperextension_45",
    "name": "45°-Hyperextensions",
    "aliases": [
      "hyperextensions",
      "rückenstrecker bank"
    ],
    "pattern": "lower_back",
    "primary": [
      "unterer_ruecken",
      "glutes"
    ],
    "secondary": [
      "beinbeuger"
    ],
    "uiGroup": "Unterer Rücken",
    "equipment": "Körpergewicht",
    "equipmentTags": [
      "studio"
    ],
    "defaultWeightType": "bodyweight_plus",
    "category": "compound",
    "fatigue": 2,
    "skill": 1,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 2,
    "defaultRepRange": [
      10,
      15
    ],
    "alternatives": [
      "back_extension_machine",
      "romanian_deadlift_db"
    ],
    "cue": "Polster unterhalb der Hüftknochen; Fokus auf saubere Hüftstreckung statt Hohlkreuz.",
    "maxedOutTip": ""
  },
  {
    "id": "bird_dog_weighted",
    "name": "Bird-Dog / Superman kontrolliert",
    "aliases": [
      "bird dog",
      "superman"
    ],
    "pattern": "lower_back",
    "primary": [
      "unterer_ruecken"
    ],
    "secondary": [
      "glutes",
      "bauch"
    ],
    "uiGroup": "Unterer Rücken",
    "equipment": "Körpergewicht",
    "equipmentTags": [
      "studio",
      "hanteln",
      "home"
    ],
    "defaultWeightType": "bodyweight_plus",
    "category": "core",
    "fatigue": 1,
    "skill": 1,
    "lengthenedBias": false,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 2,
    "defaultRepRange": [
      10,
      15
    ],
    "alternatives": [
      "back_extension_machine",
      "hyperextension_45"
    ],
    "cue": "Langsam strecken, 2 Sek. oben halten ohne den unteren Rücken ins Hohlkreuz zu werfen.",
    "maxedOutTip": ""
  },
  {
    "id": "standing_calf_raise",
    "name": "Wadenheben stehend (Maschine)",
    "aliases": [
      "wade stehend",
      "wade stehend maschine",
      "wadenheben stehend",
      "standing calf raise"
    ],
    "pattern": "calves_straight",
    "primary": [
      "waden"
    ],
    "secondary": [],
    "uiGroup": "Waden",
    "equipment": "Maschine",
    "equipmentTags": [
      "studio",
      "maschinen"
    ],
    "defaultWeightType": "total",
    "category": "isolation",
    "fatigue": 1,
    "skill": 1,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 2,
    "defaultRepRange": [
      10,
      15
    ],
    "alternatives": [
      "leg_press_calf_raise",
      "single_leg_calf_raise_bw",
      "seated_calf_raise"
    ],
    "cue": "Knie fast gestreckt (trifft v. a. Gastrocnemius); 1–2 Sek. Pause ganz unten in der Dehnung!",
    "maxedOutTip": "Einbeinig ausführen, 3 Sek. absenken + 2 Sek. Pause in maximaler Dehnung oder an der Beinpresse wechseln."
  },
  {
    "id": "leg_press_calf_raise",
    "name": "Wadenheben an der Beinpresse",
    "aliases": [
      "waden beinpresse",
      "calf press"
    ],
    "pattern": "calves_straight",
    "primary": [
      "waden"
    ],
    "secondary": [],
    "uiGroup": "Waden",
    "equipment": "Maschine",
    "equipmentTags": [
      "studio",
      "maschinen"
    ],
    "defaultWeightType": "total",
    "category": "isolation",
    "fatigue": 1,
    "skill": 1,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 2,
    "defaultRepRange": [
      10,
      15
    ],
    "alternatives": [
      "standing_calf_raise",
      "single_leg_calf_raise_bw"
    ],
    "cue": "Ideal, wenn die stehende Wadenmaschine ausgemaxt ist; voller Weg in die Dehnung.",
    "maxedOutTip": ""
  },
  {
    "id": "single_leg_calf_raise_bw",
    "name": "Einbeiniges Wadenheben (Stufe / KH)",
    "aliases": [
      "einbeiniges wadenheben",
      "waden stufe"
    ],
    "pattern": "calves_straight",
    "primary": [
      "waden"
    ],
    "secondary": [],
    "uiGroup": "Waden",
    "equipment": "Körpergewicht",
    "equipmentTags": [
      "studio",
      "hanteln",
      "home"
    ],
    "defaultWeightType": "bodyweight_plus",
    "category": "isolation",
    "fatigue": 1,
    "skill": 1,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 3,
    "defaultRepRange": [
      10,
      15
    ],
    "alternatives": [
      "standing_calf_raise",
      "leg_press_calf_raise"
    ],
    "cue": "Volle Dehnung an einer Treppenstufe, 2 Sek. unten halten, explosiv hochdrücken.",
    "maxedOutTip": ""
  },
  {
    "id": "seated_calf_raise",
    "name": "Wadenheben sitzend (Maschine)",
    "aliases": [
      "wade sitzend",
      "wadenheben sitzend",
      "seated calf raise"
    ],
    "pattern": "calves_bent",
    "primary": [
      "waden"
    ],
    "secondary": [],
    "uiGroup": "Waden",
    "equipment": "Maschine",
    "equipmentTags": [
      "studio",
      "maschinen"
    ],
    "defaultWeightType": "total",
    "category": "isolation",
    "fatigue": 1,
    "skill": 1,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 3,
    "defaultRepRange": [
      12,
      20
    ],
    "alternatives": [
      "seated_db_calf_raise",
      "standing_calf_raise"
    ],
    "cue": "Gebeugtes Knie betont den tieferen Soleus – sehr wertvoll fürs Landen und Abfedern im Sprungsport.",
    "maxedOutTip": ""
  },
  {
    "id": "seated_db_calf_raise",
    "name": "Wadenheben sitzend (Kurzhantel)",
    "aliases": [
      "waden sitzend kh",
      "soleus kh"
    ],
    "pattern": "calves_bent",
    "primary": [
      "waden"
    ],
    "secondary": [],
    "uiGroup": "Waden",
    "equipment": "Freihantel",
    "equipmentTags": [
      "studio",
      "hanteln",
      "home"
    ],
    "defaultWeightType": "total",
    "category": "isolation",
    "fatigue": 1,
    "skill": 1,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 3,
    "defaultRepRange": [
      12,
      20
    ],
    "alternatives": [
      "seated_calf_raise",
      "single_leg_calf_raise_bw"
    ],
    "cue": "Kurzhanteln auf den Knien ablegen, Fußballen auf Erhöhung, 2 Sek. Pause unten.",
    "maxedOutTip": ""
  },
  {
    "id": "ab_crunch_machine",
    "name": "Bauch-Crunch-Maschine",
    "aliases": [
      "bauch",
      "bauch crunch",
      "bauch-crunch-maschine",
      "crunch maschine",
      "ab crunch"
    ],
    "pattern": "core_flexion",
    "primary": [
      "bauch"
    ],
    "secondary": [],
    "uiGroup": "Bauch",
    "equipment": "Maschine",
    "equipmentTags": [
      "studio",
      "maschinen"
    ],
    "defaultWeightType": "total",
    "category": "isolation",
    "fatigue": 1,
    "skill": 1,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 1,
    "defaultRepRange": [
      10,
      15
    ],
    "alternatives": [
      "cable_crunch",
      "hanging_leg_raise",
      "plank"
    ],
    "cue": "Wirbelsäule bewusst einrollen (Rippen Richtung Becken) statt nur aus der Hüfte zu kippen.",
    "maxedOutTip": ""
  },
  {
    "id": "cable_crunch",
    "name": "Cable Crunches (kniend am Kabel)",
    "aliases": [
      "kabel crunch",
      "cable crunch",
      "seil crunch"
    ],
    "pattern": "core_flexion",
    "primary": [
      "bauch"
    ],
    "secondary": [],
    "uiGroup": "Bauch",
    "equipment": "Kabel",
    "equipmentTags": [
      "studio",
      "maschinen"
    ],
    "defaultWeightType": "total",
    "category": "isolation",
    "fatigue": 1,
    "skill": 2,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 1,
    "defaultRepRange": [
      10,
      18
    ],
    "alternatives": [
      "ab_crunch_machine",
      "hanging_leg_raise"
    ],
    "cue": "Hüfte bleibt fixiert, Bewegung kommt rein aus dem Einrollen der Bauchmuskeln.",
    "maxedOutTip": ""
  },
  {
    "id": "hanging_leg_raise",
    "name": "Hängendes Beinheben",
    "aliases": [
      "beinheben",
      "hanging leg raise",
      "leg raise"
    ],
    "pattern": "core_flexion",
    "primary": [
      "bauch"
    ],
    "secondary": [],
    "uiGroup": "Bauch",
    "equipment": "Körpergewicht",
    "equipmentTags": [
      "studio",
      "home"
    ],
    "defaultWeightType": "bodyweight_plus",
    "category": "isolation",
    "fatigue": 1,
    "skill": 2,
    "lengthenedBias": true,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 2,
    "defaultRepRange": [
      8,
      15
    ],
    "alternatives": [
      "ab_crunch_machine",
      "dead_bug"
    ],
    "cue": "Am oberen Punkt das Becken leicht einrollen statt nur die Beine hochzuschwingen.",
    "maxedOutTip": ""
  },
  {
    "id": "plank",
    "name": "Plank (Unterarmstütz)",
    "aliases": [
      "plank",
      "unterarmstütz"
    ],
    "pattern": "core_stability",
    "primary": [
      "bauch"
    ],
    "secondary": [
      "unterer_ruecken"
    ],
    "uiGroup": "Bauch",
    "equipment": "Körpergewicht",
    "equipmentTags": [
      "studio",
      "hanteln",
      "home"
    ],
    "defaultWeightType": "time",
    "category": "core",
    "fatigue": 1,
    "skill": 1,
    "lengthenedBias": false,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 3,
    "defaultRepRange": [
      30,
      60
    ],
    "alternatives": [
      "pallof_press",
      "dead_bug"
    ],
    "cue": "Gesäß fest anspannen, Becken leicht kippen, Ellbogen gedanklich Richtung Zehen ziehen.",
    "maxedOutTip": ""
  },
  {
    "id": "pallof_press",
    "name": "Pallof Press (Anti-Rotation am Kabel)",
    "aliases": [
      "pallof",
      "pallof press",
      "anti rotation"
    ],
    "pattern": "core_stability",
    "primary": [
      "bauch"
    ],
    "secondary": [],
    "uiGroup": "Bauch",
    "equipment": "Kabel",
    "equipmentTags": [
      "studio",
      "maschinen"
    ],
    "defaultWeightType": "total",
    "category": "core",
    "fatigue": 1,
    "skill": 1,
    "lengthenedBias": false,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 3,
    "defaultRepRange": [
      10,
      15
    ],
    "alternatives": [
      "plank",
      "dead_bug"
    ],
    "cue": "Arme gerade vor der Brust ausstrecken und jeder Drehbewegung widerstehen – top für Ball-/Schlagsport.",
    "maxedOutTip": ""
  },
  {
    "id": "dead_bug",
    "name": "Dead Bug (kontrolliert)",
    "aliases": [
      "dead bug",
      "käfer"
    ],
    "pattern": "core_stability",
    "primary": [
      "bauch"
    ],
    "secondary": [],
    "uiGroup": "Bauch",
    "equipment": "Körpergewicht",
    "equipmentTags": [
      "studio",
      "hanteln",
      "home"
    ],
    "defaultWeightType": "bodyweight_plus",
    "category": "core",
    "fatigue": 1,
    "skill": 1,
    "lengthenedBias": false,
    "jointFriendly": {
      "shoulder": true,
      "knee": true,
      "lowerBack": true
    },
    "athleticValue": 3,
    "defaultRepRange": [
      10,
      16
    ],
    "alternatives": [
      "plank",
      "pallof_press"
    ],
    "cue": "Unterer Rücken bleibt durchgehend flach am Boden, langsam im Wechsel strecken.",
    "maxedOutTip": ""
  }
];

const EXERCISE_BY_ID = new Map(EXERCISES.map((ex) => [ex.id, ex]));
let CUSTOM_EXERCISES = [];
let CUSTOM_BY_ID = new Map();

const UI_GROUP_DEFAULTS = {
  'Brust': { pattern: 'push_horizontal', primary: ['brust'], secondary: ['vordere_schulter', 'trizeps'], category: 'compound' },
  'Rücken / Lat': { pattern: 'pull_horizontal', primary: ['lat', 'oberer_ruecken'], secondary: ['bizeps', 'hintere_schulter'], category: 'compound' },
  'Vordere / Seitl. Schulter': { pattern: 'push_vertical', primary: ['vordere_schulter', 'seitliche_schulter'], secondary: ['trizeps'], category: 'compound' },
  'Hintere Schulter': { pattern: 'pull_rear_delt', primary: ['hintere_schulter'], secondary: ['oberer_ruecken'], category: 'isolation' },
  'Bizeps': { pattern: 'biceps', primary: ['bizeps'], secondary: [], category: 'isolation' },
  'Trizeps': { pattern: 'triceps', primary: ['trizeps'], secondary: [], category: 'isolation' },
  'Oberschenkel / Glutes': { pattern: 'knee_dominant', primary: ['quadrizeps', 'glutes'], secondary: ['beinbeuger'], category: 'compound' },
  'Beinbeuger': { pattern: 'leg_curl', primary: ['beinbeuger'], secondary: ['glutes'], category: 'isolation' },
  'Waden': { pattern: 'calves_straight', primary: ['waden'], secondary: [], category: 'isolation' },
  'Unterer Rücken': { pattern: 'lower_back', primary: ['unterer_ruecken'], secondary: ['glutes'], category: 'isolation' },
  'Bauch': { pattern: 'core_flexion', primary: ['bauch'], secondary: [], category: 'core' },
  'Ganzkörper / Sonstiges': { pattern: 'core_stability', primary: ['bauch'], secondary: [], category: 'compound' }
};

function equipToTags(equipment) {
  if (equipment === 'Körpergewicht') return ['studio', 'hanteln', 'home'];
  if (equipment === 'Freihantel') return ['studio', 'hanteln'];
  if (equipment === 'Maschine' || equipment === 'Kabel') return ['studio', 'maschinen'];
  return ['studio', 'maschinen', 'hanteln', 'home'];
}

export function buildCustomExerciseRecord(input = {}) {
  const uiGroup = input.uiGroup || 'Brust';
  const def = UI_GROUP_DEFAULTS[uiGroup] || UI_GROUP_DEFAULTS['Brust'];
  const reps = Math.max(1, Math.min(120, Number(input.defaultReps) || 10));
  const equipment = input.equipment || 'Maschine';
  return {
    id: input.id || ('custom_' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3)),
    isCustom: true,
    name: String(input.name || '').trim(),
    aliases: [],
    pattern: input.pattern || def.pattern,
    primary: Array.isArray(input.primary) && input.primary.length ? input.primary : def.primary,
    secondary: Array.isArray(input.secondary) ? input.secondary : def.secondary,
    uiGroup,
    equipment,
    equipmentTags: equipToTags(equipment),
    defaultWeightType: input.defaultWeightType || 'total',
    category: input.category || def.category,
    fatigue: def.category === 'compound' ? 2 : 1,
    skill: 1,
    lengthenedBias: false,
    jointFriendly: { shoulder: true, knee: true, lowerBack: true },
    athleticValue: 2,
    defaultRepRange: [Math.max(1, reps - 2), reps + 2],
    defaultReps: reps,
    alternatives: [],
    cue: String(input.cue || '').trim(),
    customSetup: String(input.customSetup || '').trim(),
    customSteps: Array.isArray(input.customSteps) ? input.customSteps.filter(Boolean) : [],
    customMistakes: Array.isArray(input.customMistakes) ? input.customMistakes.filter(Boolean) : [],
    maxedOutTip: ''
  };
}

export function setCustomExercises(list = []) {
  const clean = Array.isArray(list) ? list.filter((e) => e && e.name).map((e) => buildCustomExerciseRecord(e)) : [];
  CUSTOM_EXERCISES = clean;
  CUSTOM_BY_ID = new Map(clean.map((ex) => [ex.id, ex]));
}

export function getAllExercises() {
  return [...CUSTOM_EXERCISES, ...EXERCISES];
}

export function findExerciseById(id) {
  return CUSTOM_BY_ID.get(id) || EXERCISE_BY_ID.get(id) || null;
}

export function normalizeExerciseName(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9äöüß]+/g, ' ')
    .trim();
}

/**
 * Findet die am besten passende Übung aus der Datenbank (inkl. eigener Übungen)
 * anhand eines frei eingegebenen oder aus Excel importierten Namens.
 */
export function matchExerciseByName(rawName, minScore = 0.45) {
  const norm = normalizeExerciseName(rawName);
  if (!norm) return null;
  let best = null;
  let bestScore = 0;

  for (const ex of getAllExercises()) {
    const candidates = [ex.name, ...(ex.aliases || [])];
    for (const cand of candidates) {
      const cn = normalizeExerciseName(cand);
      if (!cn) continue;
      if (norm === cn) return { exercise: ex, score: 1.0 };
      if (cn.includes(norm) || norm.includes(cn)) {
        const score = Math.min(cn.length, norm.length) / Math.max(cn.length, norm.length);
        if (score > bestScore) {
          bestScore = score;
          best = ex;
        }
      }
    }
  }
  return bestScore >= minScore ? { exercise: best, score: bestScore } : null;
}

/**
 * Filtert Übungen nach Bewegungsmuster, Equipment-Profil und Gelenkschonung.
 */
export function filterExercises({ pattern = null, equipmentProfile = 'studio', avoidJoints = [], requireStretched = false } = {}) {
  return getAllExercises().filter((ex) => {
    if (pattern && ex.pattern !== pattern) return false;
    if (equipmentProfile && !ex.equipmentTags.includes(equipmentProfile)) return false;
    if (requireStretched && !ex.lengthenedBias) return false;
    for (const joint of avoidJoints) {
      if (ex.jointFriendly && ex.jointFriendly[joint] === false) return false;
    }
    return true;
  });
}

/**
 * Gibt geprüfte Alternativübungen für eine Übung zurück (optional gefiltert nach Equipment/Gelenk).
 */
export function getAlternatives(exerciseId, { equipmentProfile = null, avoidJoints = [] } = {}) {
  const base = findExerciseById(exerciseId);
  if (!base) return [];
  const direct = (base.alternatives || [])
    .map((id) => findExerciseById(id))
    .filter(Boolean);

  return direct.filter((alt) => {
    if (equipmentProfile && !alt.equipmentTags.includes(equipmentProfile)) return false;
    for (const j of avoidJoints) {
      if (alt.jointFriendly && alt.jointFriendly[j] === false) return false;
    }
    return true;
  });
}

/**
 * Berechnet fraktionales (1,0 direkt / 0,5 indirekt) und direktes Wochenvolumen
 * für einen kompletten TrainFlow-Plan (funktioniert auch für importierte Excel-Pläne!).
 */
export function calculatePlanFractionalVolume(plan) {
  const frac = {};
  const direct = {};
  const patternSets = {};
  const unmatched = [];

  for (const mId of Object.keys(SCIENCE_RULES.muscleTaxonomy)) {
    frac[mId] = 0;
    direct[mId] = 0;
  }

  for (const day of (plan?.days || [])) {
    for (const item of (day.exercises || [])) {
      const sets = Number(item.sets) || 0;
      if (sets <= 0) continue;

      const dbEx = (item.dbId && findExerciseById(item.dbId)) || matchExerciseByName(item.name)?.exercise || null;
      if (dbEx) {
        patternSets[dbEx.pattern] = (patternSets[dbEx.pattern] || 0) + sets;
        for (const m of dbEx.primary) {
          frac[m] += sets * SCIENCE_RULES.fractionalCounting.primary;
          direct[m] += sets * SCIENCE_RULES.fractionalCounting.primary;
        }
        for (const m of dbEx.secondary) {
          frac[m] += sets * SCIENCE_RULES.fractionalCounting.secondary;
        }
      } else {
        unmatched.push(item.name);
      }
    }
  }

  return { fractional: frac, direct, patternSets, unmatched };
}

/**
 * Gibt den effektiven Körpergewichtsanteil für Körpergewichtsübungen zurück (z. B. 0,65 für Liegestütze, 1,0 für Klimmzüge/Dips).
 */
export function getBodyweightFactor(dbEx) {
  const factors = SCIENCE_RULES.userPersonalization?.bodyweightFactors || { default: 0.7 };
  if (!dbEx) return factors.default;
  return factors[dbEx.id] ?? factors.default;
}
