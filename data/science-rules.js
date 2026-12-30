/**
 * TrainFlow – Internationale Wissenschaftliche Wissensdatenbank (v3.0.0)
 * 60 internationale Peer-Reviewed Studien (Meta-Analysen, Reviews, RCTs, Konsensus-Statements).
 * 100 % offline, ohne externe Abhängigkeiten, native ES-Module.
 */

export const SCIENCE_RULES = {
  "meta": {
    "schemaVersion": 3,
    "dbVersion": "3.0.0",
    "language": "de",
    "lastReviewed": "2026-12",
    "studyCount": 60,
    "scope": "Umfassende evidenzbasierte Trainings- und Wissensdatenbank mit 60 internationalen Peer-Reviewed Studien (Meta-Analysen, Reviews, RCTs & Konsensus-Statements; keine medizinische Beratung)."
  },
  "fractionalCounting": {
    "primary": 1.0,
    "secondary": 0.5,
    "minor": 0.0,
    "evidenceLevel": "meta-analysis",
    "rationale": "Multi-Level-Meta-Regressionen über 67 Studien (2.058 Teilnehmende; Pelland et al. 2026, Sports Medicine) belegen, dass die fraktionale Satzzählung (1,0 direkt / 0,5 synergistisch) Hypertrophie- und Kraftzuwächse am genauesten vorhersagt – mit positivem Dosis-Wirkungs-Effekt und abnehmendem Grenzertrag."
  },
  "muscleTaxonomy": {
    "brust": {
      "label": "Brust",
      "uiGroup": "Brust",
      "antagonists": [
        "oberer_ruecken",
        "lat",
        "hintere_schulter"
      ],
      "landmarks": {
        "einsteiger": {
          "mv": 4,
          "mev": 6,
          "mavMin": 8,
          "mavMax": 12,
          "mrv": 16
        },
        "fortgeschritten": {
          "mv": 6,
          "mev": 8,
          "mavMin": 12,
          "mavMax": 18,
          "mrv": 22
        },
        "erfahren": {
          "mv": 6,
          "mev": 10,
          "mavMin": 14,
          "mavMax": 20,
          "mrv": 24
        }
      },
      "perSessionCap": 10
    },
    "lat": {
      "label": "Latissimus (breiter Rücken)",
      "uiGroup": "Rücken / Lat",
      "antagonists": [
        "brust",
        "vordere_schulter"
      ],
      "landmarks": {
        "einsteiger": {
          "mv": 4,
          "mev": 6,
          "mavMin": 8,
          "mavMax": 12,
          "mrv": 16
        },
        "fortgeschritten": {
          "mv": 6,
          "mev": 8,
          "mavMin": 10,
          "mavMax": 16,
          "mrv": 20
        },
        "erfahren": {
          "mv": 6,
          "mev": 10,
          "mavMin": 12,
          "mavMax": 18,
          "mrv": 22
        }
      },
      "perSessionCap": 10
    },
    "oberer_ruecken": {
      "label": "Oberer Rücken (Trapez / Rhomboiden)",
      "uiGroup": "Rücken / Lat",
      "antagonists": [
        "brust"
      ],
      "landmarks": {
        "einsteiger": {
          "mv": 3,
          "mev": 5,
          "mavMin": 6,
          "mavMax": 10,
          "mrv": 14
        },
        "fortgeschritten": {
          "mv": 4,
          "mev": 6,
          "mavMin": 8,
          "mavMax": 14,
          "mrv": 18
        },
        "erfahren": {
          "mv": 6,
          "mev": 8,
          "mavMin": 10,
          "mavMax": 16,
          "mrv": 20
        }
      },
      "perSessionCap": 10
    },
    "vordere_schulter": {
      "label": "Vordere Schulter",
      "uiGroup": "Vordere / Seitl. Schulter",
      "antagonists": [
        "hintere_schulter",
        "oberer_ruecken"
      ],
      "landmarks": {
        "einsteiger": {
          "mv": 2,
          "mev": 4,
          "mavMin": 6,
          "mavMax": 10,
          "mrv": 14
        },
        "fortgeschritten": {
          "mv": 4,
          "mev": 6,
          "mavMin": 8,
          "mavMax": 12,
          "mrv": 16
        },
        "erfahren": {
          "mv": 4,
          "mev": 6,
          "mavMin": 8,
          "mavMax": 14,
          "mrv": 18
        }
      },
      "perSessionCap": 8,
      "note": "Wird durch horizontales und schräges Drücken bereits mit je 0,5 Sätzen mittrainiert."
    },
    "seitliche_schulter": {
      "label": "Seitliche Schulter",
      "uiGroup": "Vordere / Seitl. Schulter",
      "antagonists": [
        "lat"
      ],
      "landmarks": {
        "einsteiger": {
          "mv": 3,
          "mev": 4,
          "mavMin": 6,
          "mavMax": 10,
          "mrv": 14
        },
        "fortgeschritten": {
          "mv": 4,
          "mev": 6,
          "mavMin": 10,
          "mavMax": 16,
          "mrv": 22
        },
        "erfahren": {
          "mv": 6,
          "mev": 8,
          "mavMin": 12,
          "mavMax": 18,
          "mrv": 24
        }
      },
      "perSessionCap": 8
    },
    "hintere_schulter": {
      "label": "Hintere Schulter",
      "uiGroup": "Hintere Schulter",
      "antagonists": [
        "vordere_schulter",
        "brust"
      ],
      "landmarks": {
        "einsteiger": {
          "mv": 2,
          "mev": 4,
          "mavMin": 6,
          "mavMax": 10,
          "mrv": 14
        },
        "fortgeschritten": {
          "mv": 4,
          "mev": 6,
          "mavMin": 8,
          "mavMax": 14,
          "mrv": 18
        },
        "erfahren": {
          "mv": 4,
          "mev": 6,
          "mavMin": 10,
          "mavMax": 16,
          "mrv": 20
        }
      },
      "perSessionCap": 8
    },
    "bizeps": {
      "label": "Bizeps",
      "uiGroup": "Bizeps",
      "antagonists": [
        "trizeps"
      ],
      "landmarks": {
        "einsteiger": {
          "mv": 4,
          "mev": 6,
          "mavMin": 8,
          "mavMax": 12,
          "mrv": 16
        },
        "fortgeschritten": {
          "mv": 4,
          "mev": 6,
          "mavMin": 10,
          "mavMax": 16,
          "mrv": 20
        },
        "erfahren": {
          "mv": 6,
          "mev": 8,
          "mavMin": 12,
          "mavMax": 18,
          "mrv": 22
        }
      },
      "perSessionCap": 8
    },
    "trizeps": {
      "label": "Trizeps",
      "uiGroup": "Trizeps",
      "antagonists": [
        "bizeps"
      ],
      "landmarks": {
        "einsteiger": {
          "mv": 4,
          "mev": 6,
          "mavMin": 8,
          "mavMax": 12,
          "mrv": 16
        },
        "fortgeschritten": {
          "mv": 4,
          "mev": 6,
          "mavMin": 10,
          "mavMax": 16,
          "mrv": 20
        },
        "erfahren": {
          "mv": 6,
          "mev": 8,
          "mavMin": 12,
          "mavMax": 18,
          "mrv": 22
        }
      },
      "perSessionCap": 8
    },
    "quadrizeps": {
      "label": "Quadrizeps (Oberschenkel vorn)",
      "uiGroup": "Oberschenkel / Glutes",
      "antagonists": [
        "beinbeuger"
      ],
      "landmarks": {
        "einsteiger": {
          "mv": 4,
          "mev": 6,
          "mavMin": 8,
          "mavMax": 12,
          "mrv": 16
        },
        "fortgeschritten": {
          "mv": 6,
          "mev": 8,
          "mavMin": 10,
          "mavMax": 16,
          "mrv": 20
        },
        "erfahren": {
          "mv": 6,
          "mev": 8,
          "mavMin": 12,
          "mavMax": 18,
          "mrv": 22
        }
      },
      "perSessionCap": 10
    },
    "glutes": {
      "label": "Gluteus (Gesäß)",
      "uiGroup": "Oberschenkel / Glutes",
      "antagonists": [],
      "landmarks": {
        "einsteiger": {
          "mv": 3,
          "mev": 4,
          "mavMin": 6,
          "mavMax": 10,
          "mrv": 14
        },
        "fortgeschritten": {
          "mv": 4,
          "mev": 6,
          "mavMin": 8,
          "mavMax": 14,
          "mrv": 18
        },
        "erfahren": {
          "mv": 4,
          "mev": 6,
          "mavMin": 10,
          "mavMax": 16,
          "mrv": 20
        }
      },
      "perSessionCap": 10
    },
    "beinbeuger": {
      "label": "Beinbeuger (Hamstrings)",
      "uiGroup": "Beinbeuger",
      "antagonists": [
        "quadrizeps"
      ],
      "landmarks": {
        "einsteiger": {
          "mv": 3,
          "mev": 4,
          "mavMin": 6,
          "mavMax": 10,
          "mrv": 14
        },
        "fortgeschritten": {
          "mv": 4,
          "mev": 6,
          "mavMin": 8,
          "mavMax": 14,
          "mrv": 18
        },
        "erfahren": {
          "mv": 4,
          "mev": 6,
          "mavMin": 10,
          "mavMax": 16,
          "mrv": 20
        }
      },
      "perSessionCap": 8
    },
    "waden": {
      "label": "Waden (Gastrocnemius & Soleus)",
      "uiGroup": "Waden",
      "antagonists": [],
      "landmarks": {
        "einsteiger": {
          "mv": 2,
          "mev": 4,
          "mavMin": 6,
          "mavMax": 10,
          "mrv": 14
        },
        "fortgeschritten": {
          "mv": 4,
          "mev": 6,
          "mavMin": 8,
          "mavMax": 12,
          "mrv": 16
        },
        "erfahren": {
          "mv": 4,
          "mev": 6,
          "mavMin": 8,
          "mavMax": 14,
          "mrv": 18
        }
      },
      "perSessionCap": 8
    },
    "unterer_ruecken": {
      "label": "Unterer Rücken (Rückenstrecker)",
      "uiGroup": "Unterer Rücken",
      "antagonists": [
        "bauch"
      ],
      "landmarks": {
        "einsteiger": {
          "mv": 2,
          "mev": 3,
          "mavMin": 4,
          "mavMax": 8,
          "mrv": 10
        },
        "fortgeschritten": {
          "mv": 2,
          "mev": 4,
          "mavMin": 6,
          "mavMax": 10,
          "mrv": 14
        },
        "erfahren": {
          "mv": 3,
          "mev": 4,
          "mavMin": 6,
          "mavMax": 12,
          "mrv": 16
        }
      },
      "perSessionCap": 6
    },
    "bauch": {
      "label": "Bauch / Core",
      "uiGroup": "Bauch",
      "antagonists": [
        "unterer_ruecken"
      ],
      "landmarks": {
        "einsteiger": {
          "mv": 2,
          "mev": 4,
          "mavMin": 6,
          "mavMax": 10,
          "mrv": 14
        },
        "fortgeschritten": {
          "mv": 3,
          "mev": 4,
          "mavMin": 6,
          "mavMax": 12,
          "mrv": 16
        },
        "erfahren": {
          "mv": 4,
          "mev": 6,
          "mavMin": 8,
          "mavMax": 14,
          "mrv": 18
        }
      },
      "perSessionCap": 8
    }
  },
  "goals": {
    "hypertrophie": {
      "label": "Muskelaufbau (Hypertrophie)",
      "repRanges": {
        "compound": [
          6,
          10
        ],
        "secondaryCompound": [
          8,
          12
        ],
        "isolation": [
          10,
          15
        ],
        "core": [
          10,
          20
        ]
      },
      "rirTargets": {
        "compound": [
          1,
          3
        ],
        "isolation": [
          0,
          2
        ]
      },
      "intensityPct1RM": {
        "compound": [
          65,
          82
        ],
        "isolation": [
          55,
          75
        ]
      },
      "restSeconds": {
        "heavyCompound": 150,
        "mediumCompound": 120,
        "isolation": 75,
        "core": 60
      },
      "volumeMultiplier": 1.0,
      "frequencyPriority": "moderate",
      "evidenceLevel": "meta-analysis",
      "rationale": "Muskelaufbau funktioniert über ein breites Lastspektrum (ca. 6–20 Wdh.), solange nahe genug am Muskelversagen trainiert wird (1–3 RIR). Höheres Volumen steigert Hypertrophie mit abnehmendem Grenzertrag."
    },
    "kraft": {
      "label": "Maximalkraft",
      "repRanges": {
        "compound": [
          3,
          6
        ],
        "secondaryCompound": [
          6,
          8
        ],
        "isolation": [
          8,
          12
        ],
        "core": [
          8,
          15
        ]
      },
      "rirTargets": {
        "compound": [
          2,
          4
        ],
        "isolation": [
          1,
          3
        ]
      },
      "intensityPct1RM": {
        "compound": [
          80,
          92
        ],
        "isolation": [
          65,
          80
        ]
      },
      "restSeconds": {
        "heavyCompound": 210,
        "mediumCompound": 150,
        "isolation": 90,
        "core": 60
      },
      "volumeMultiplier": 0.8,
      "frequencyPriority": "high",
      "evidenceLevel": "meta-analysis",
      "rationale": "Maximalkraft profitiert am stärksten von hohen relativen Lasten (>80 % 1RM), längeren Satzpausen (3–4 Min.) und höherer wöchentlicher Frequenz pro Bewegungsmuster bei moderatem Volumen."
    },
    "athletik": {
      "label": "Athletik & Ballsport-Begleitung",
      "repRanges": {
        "power": [
          3,
          5
        ],
        "compound": [
          5,
          8
        ],
        "secondaryCompound": [
          8,
          10
        ],
        "isolation": [
          10,
          15
        ],
        "core": [
          10,
          15
        ]
      },
      "rirTargets": {
        "compound": [
          2,
          4
        ],
        "isolation": [
          1,
          3
        ]
      },
      "intensityPct1RM": {
        "compound": [
          72,
          85
        ],
        "isolation": [
          60,
          75
        ]
      },
      "restSeconds": {
        "heavyCompound": 180,
        "mediumCompound": 120,
        "isolation": 75,
        "core": 60
      },
      "volumeMultiplier": 0.78,
      "frequencyPriority": "moderate",
      "evidenceLevel": "systematic-review",
      "rationale": "Für Sprungkraft, Antritt und Belastbarkeit zählt hohe Bewegungsqualität ohne chronische Erschöpfung: submaximale RIR (2–4), einbeinige Kraft, hintere Kette (Hamstrings/Glutes) und Schulter-Prehab."
    },
    "zeiteffizient": {
      "label": "Zeiteffizient / Grundfitness",
      "repRanges": {
        "compound": [
          6,
          12
        ],
        "secondaryCompound": [
          8,
          12
        ],
        "isolation": [
          12,
          15
        ],
        "core": [
          12,
          20
        ]
      },
      "rirTargets": {
        "compound": [
          1,
          2
        ],
        "isolation": [
          0,
          2
        ]
      },
      "intensityPct1RM": {
        "compound": [
          65,
          80
        ],
        "isolation": [
          55,
          72
        ]
      },
      "restSeconds": {
        "heavyCompound": 120,
        "mediumCompound": 90,
        "isolation": 60,
        "core": 45
      },
      "volumeMultiplier": 0.72,
      "frequencyPriority": "moderate",
      "evidenceLevel": "systematic-review",
      "rationale": "Bereits 4–8 harte fraktionale Sätze pro Muskelgruppe und Woche sichern den Großteil der Anpassung (Minimum Effective Dose), ideal bei 35–45 Min. Zeitbudget."
    }
  },
  "movementPatterns": {
    "push_horizontal": {
      "label": "Horizontales Drücken",
      "group": "push",
      "isCompound": true
    },
    "push_incline": {
      "label": "Schrägbank-Drücken",
      "group": "push",
      "isCompound": true
    },
    "push_vertical": {
      "label": "Vertikales Drücken",
      "group": "push",
      "isCompound": true
    },
    "push_isolation": {
      "label": "Brust-Isolation (Fly)",
      "group": "push",
      "isCompound": false
    },
    "pull_horizontal": {
      "label": "Horizontales Ziehen (Rudern)",
      "group": "pull",
      "isCompound": true
    },
    "pull_vertical": {
      "label": "Vertikales Ziehen (Lat)",
      "group": "pull",
      "isCompound": true
    },
    "pull_rear_delt": {
      "label": "Hintere Schulter / Prehab",
      "group": "pull",
      "isCompound": false
    },
    "side_delt": {
      "label": "Seitliche Schulter",
      "group": "push",
      "isCompound": false
    },
    "biceps": {
      "label": "Bizeps-Isolation",
      "group": "pull",
      "isCompound": false
    },
    "triceps": {
      "label": "Trizeps-Isolation",
      "group": "push",
      "isCompound": false
    },
    "knee_dominant": {
      "label": "Kniebeuge / Knie-dominant",
      "group": "legs",
      "isCompound": true
    },
    "hip_hinge": {
      "label": "Hüftstreckung (Hinge)",
      "group": "legs",
      "isCompound": true
    },
    "unilateral_leg": {
      "label": "Einbeinige Beinübung",
      "group": "legs",
      "isCompound": true
    },
    "leg_curl": {
      "label": "Beinbeuger-Isolation",
      "group": "legs",
      "isCompound": false
    },
    "leg_extension": {
      "label": "Beinstrecker-Isolation",
      "group": "legs",
      "isCompound": false
    },
    "calves_straight": {
      "label": "Waden gestreckt",
      "group": "legs",
      "isCompound": false
    },
    "calves_bent": {
      "label": "Waden gebeugt (Soleus)",
      "group": "legs",
      "isCompound": false
    },
    "lower_back": {
      "label": "Unterer Rücken",
      "group": "legs",
      "isCompound": false
    },
    "core_flexion": {
      "label": "Bauch-Flexion",
      "group": "core",
      "isCompound": false
    },
    "core_stability": {
      "label": "Core-Stabilität / Anti-Rot.",
      "group": "core",
      "isCompound": false
    },
    "prehab_shoulder": {
      "label": "Schulter-Prehab (Außenrot.)",
      "group": "prehab",
      "isCompound": false
    }
  },
  "splitTemplates": {
    "1": {
      "name": "Ganzkörper (1×/Wo.)",
      "days": [
        {
          "name": "Ganzkörper",
          "role": "fullbody",
          "patterns": [
            "knee_dominant",
            "push_horizontal",
            "pull_horizontal",
            "hip_hinge",
            "push_vertical",
            "pull_vertical",
            "core_stability"
          ]
        }
      ]
    },
    "2": {
      "name": "Ganzkörper A/B (2×/Wo.)",
      "days": [
        {
          "name": "Ganzkörper A",
          "role": "fullbody",
          "patterns": [
            "knee_dominant",
            "push_horizontal",
            "pull_horizontal",
            "leg_curl",
            "side_delt",
            "triceps",
            "core_stability"
          ]
        },
        {
          "name": "Ganzkörper B",
          "role": "fullbody",
          "patterns": [
            "hip_hinge",
            "push_vertical",
            "pull_vertical",
            "unilateral_leg",
            "pull_rear_delt",
            "biceps",
            "core_flexion"
          ]
        }
      ]
    },
    "3": {
      "name": "Push / Pull / Beine (3×/Wo.)",
      "strengthAlternative": {
        "name": "Ganzkörper 3×/Wo. (Kraft- & Frequenz-Fokus)",
        "days": [
          {
            "name": "Ganzkörper A",
            "role": "fullbody",
            "patterns": [
              "knee_dominant",
              "push_horizontal",
              "pull_horizontal",
              "leg_curl",
              "side_delt",
              "core_stability"
            ]
          },
          {
            "name": "Ganzkörper B",
            "role": "fullbody",
            "patterns": [
              "hip_hinge",
              "push_vertical",
              "pull_vertical",
              "unilateral_leg",
              "triceps",
              "biceps"
            ]
          },
          {
            "name": "Ganzkörper C",
            "role": "fullbody",
            "patterns": [
              "knee_dominant",
              "push_incline",
              "pull_horizontal",
              "pull_rear_delt",
              "calves_straight",
              "core_flexion"
            ]
          }
        ]
      },
      "days": [
        {
          "name": "Pull",
          "role": "pull",
          "patterns": [
            "pull_horizontal",
            "pull_vertical",
            "pull_horizontal",
            "pull_vertical",
            "pull_rear_delt",
            "biceps",
            "core_flexion"
          ]
        },
        {
          "name": "Push",
          "role": "push",
          "patterns": [
            "push_horizontal",
            "push_vertical",
            "push_incline",
            "triceps",
            "push_isolation",
            "side_delt"
          ]
        },
        {
          "name": "Beine",
          "role": "legs",
          "patterns": [
            "knee_dominant",
            "hip_hinge",
            "unilateral_leg",
            "leg_curl",
            "calves_straight",
            "calves_bent"
          ]
        }
      ]
    },
    "4": {
      "name": "Oberkörper / Unterkörper (4×/Wo.)",
      "days": [
        {
          "name": "Oberkörper A",
          "role": "upper",
          "patterns": [
            "push_horizontal",
            "pull_horizontal",
            "push_vertical",
            "pull_vertical",
            "triceps",
            "biceps"
          ]
        },
        {
          "name": "Unterkörper A",
          "role": "lower",
          "patterns": [
            "knee_dominant",
            "leg_curl",
            "unilateral_leg",
            "calves_straight",
            "core_stability"
          ]
        },
        {
          "name": "Oberkörper B",
          "role": "upper",
          "patterns": [
            "push_incline",
            "pull_vertical",
            "push_isolation",
            "pull_horizontal",
            "pull_rear_delt",
            "side_delt"
          ]
        },
        {
          "name": "Unterkörper B",
          "role": "lower",
          "patterns": [
            "hip_hinge",
            "knee_dominant",
            "leg_extension",
            "calves_bent",
            "core_flexion"
          ]
        }
      ]
    },
    "5": {
      "name": "OK / UK + Fokus-Tag (5×/Wo.)",
      "days": [
        {
          "name": "Oberkörper A",
          "role": "upper",
          "patterns": [
            "push_horizontal",
            "pull_horizontal",
            "push_vertical",
            "pull_vertical",
            "triceps"
          ]
        },
        {
          "name": "Unterkörper A",
          "role": "lower",
          "patterns": [
            "knee_dominant",
            "leg_curl",
            "unilateral_leg",
            "calves_straight",
            "core_stability"
          ]
        },
        {
          "name": "Oberkörper B",
          "role": "upper",
          "patterns": [
            "push_incline",
            "pull_horizontal",
            "push_isolation",
            "pull_vertical",
            "biceps"
          ]
        },
        {
          "name": "Unterkörper B",
          "role": "lower",
          "patterns": [
            "hip_hinge",
            "knee_dominant",
            "leg_extension",
            "calves_bent",
            "core_flexion"
          ]
        },
        {
          "name": "Schulter, Arme & Prehab",
          "role": "accessories",
          "patterns": [
            "side_delt",
            "pull_rear_delt",
            "biceps",
            "triceps",
            "prehab_shoulder",
            "core_stability"
          ]
        }
      ]
    }
  },
  "splitCatalog": {
    "1": [
      {
        "id": "gk1",
        "name": "Ganzkörper (1×/Wo.)",
        "shortName": "Ganzkörper",
        "frequencyLabel": "1×/Wo. je Muskel",
        "tagline": "Alle großen Bewegungsmuster kompakt in einer Einheit",
        "pros": "Deckt den gesamten Körper mit minimalem Zeitaufwand ab",
        "cons": "Für schnellen Muskelaufbau mittelfristig lieber 2–3 Tage",
        "missedDayResilience": "high",
        "style": "frequency",
        "reason": "Bei 1 Trainingstag pro Woche ist ein Ganzkörperplan alternativlos sinnvoll, damit alle Hauptmuskelgruppen jede Woche mindestens einen Trainingsreiz bekommen.",
        "days": [
          {
            "name": "Ganzkörper",
            "role": "fullbody",
            "patterns": [
              "knee_dominant",
              "push_horizontal",
              "pull_horizontal",
              "hip_hinge",
              "push_vertical",
              "pull_vertical",
              "core_stability"
            ]
          }
        ]
      }
    ],
    "2": [
      {
        "id": "gk2",
        "name": "2× Ganzkörper (A/B)",
        "shortName": "2× Ganzkörper",
        "frequencyLabel": "2×/Wo. je Muskel",
        "tagline": "Zwei abwechslungsreiche Ganzkörper-Einheiten pro Woche",
        "pros": "Trifft jeden Muskel 2×/Wo. und verzeiht verpasste Tage problemlos",
        "cons": "Alle großen Muskelgruppen werden an einem Tag belastet",
        "missedDayResilience": "high",
        "style": "frequency",
        "reason": "Bei 2 Trainingstagen pro Woche trifft Ganzkörper A/B jede Muskelgruppe zweimal wöchentlich – ideal für konstanten Fortschritt und maximale Flexibilität.",
        "days": [
          {
            "name": "Ganzkörper A",
            "role": "fullbody",
            "patterns": [
              "knee_dominant",
              "push_horizontal",
              "pull_horizontal",
              "leg_curl",
              "side_delt",
              "triceps",
              "core_stability"
            ]
          },
          {
            "name": "Ganzkörper B",
            "role": "fullbody",
            "patterns": [
              "hip_hinge",
              "push_vertical",
              "pull_vertical",
              "unilateral_leg",
              "pull_rear_delt",
              "biceps",
              "core_flexion"
            ]
          }
        ]
      },
      {
        "id": "ul2",
        "name": "Oberkörper / Unterkörper (2×/Wo.)",
        "shortName": "OK / UK (2×)",
        "frequencyLabel": "1×/Wo. je Muskel",
        "tagline": "Ein fokussierter Oberkörper-Tag und ein kompletter Bein-/Core-Tag",
        "pros": "Klare Trennung und viel Fokus pro Region – angenehm bei Muskelkater",
        "cons": "Jeder Muskel nur 1×/Wo. direkt; bei Ausfall fehlt eine Körperhälfte",
        "missedDayResilience": "low",
        "style": "focus",
        "reason": "Oberkörper/Unterkörper bei 2 Tagen trennt die Körperhälften sauber – praktisch, wenn du lieber fokussiert eine Region trainierst oder viel Zusatzsport machst.",
        "days": [
          {
            "name": "Oberkörper",
            "role": "upper",
            "patterns": [
              "push_horizontal",
              "pull_horizontal",
              "push_vertical",
              "pull_vertical",
              "pull_rear_delt",
              "triceps",
              "biceps"
            ]
          },
          {
            "name": "Unterkörper",
            "role": "lower",
            "patterns": [
              "knee_dominant",
              "hip_hinge",
              "unilateral_leg",
              "leg_curl",
              "calves_straight",
              "core_stability"
            ]
          }
        ]
      }
    ],
    "3": [
      {
        "id": "gk3",
        "name": "3× Ganzkörper (A/B/C)",
        "shortName": "3× Ganzkörper",
        "frequencyLabel": "2–3×/Wo. je Muskel",
        "tagline": "Drei verschiedene Ganzkörper-Einheiten mit hoher Frequenz",
        "pros": "Top für Kraft, Einstieg & verzeiht ausgefallene Tage am besten",
        "cons": "Keine reinen Fokus-Tage für einzelne Muskelgruppen",
        "missedDayResilience": "high",
        "style": "frequency",
        "reason": "3× Ganzkörper bietet die höchste wöchentliche Frequenz pro Bewegungsmuster (Pelland et al. 2026) und bleibt selbst dann ausgewogen, wenn spontan mal ein Tag ausfällt.",
        "days": [
          {
            "name": "Ganzkörper A",
            "role": "fullbody",
            "patterns": [
              "knee_dominant",
              "push_horizontal",
              "pull_horizontal",
              "leg_curl",
              "side_delt",
              "core_stability"
            ]
          },
          {
            "name": "Ganzkörper B",
            "role": "fullbody",
            "patterns": [
              "hip_hinge",
              "push_vertical",
              "pull_vertical",
              "unilateral_leg",
              "triceps",
              "biceps"
            ]
          },
          {
            "name": "Ganzkörper C",
            "role": "fullbody",
            "patterns": [
              "knee_dominant",
              "push_incline",
              "pull_horizontal",
              "pull_rear_delt",
              "calves_straight",
              "core_flexion"
            ]
          }
        ]
      },
      {
        "id": "ul_fb3",
        "name": "OK / UK / Ganzkörper",
        "shortName": "OK / UK / GK",
        "frequencyLabel": "2×/Wo. je Muskel",
        "tagline": "Kombiniert fokussierte Tage mit optimaler 2×-Frequenz",
        "pros": "Jeder Muskel 2×/Wo., aber nur 1 Ganzkörper-Tag statt 3",
        "cons": "Reihenfolge der Tage in der Woche sollte sinnvoll liegen (z. B. Mo/Mi/Fr)",
        "missedDayResilience": "medium",
        "style": "frequency",
        "reason": "Oberkörper / Unterkörper / Ganzkörper gilt bei 3 Tagen als Geheimtipp: Du triffst jede Muskelgruppe zweimal pro Woche, hast aber trotzdem zwei fokussierte Einheiten.",
        "days": [
          {
            "name": "Oberkörper",
            "role": "upper",
            "patterns": [
              "push_horizontal",
              "pull_horizontal",
              "push_vertical",
              "pull_vertical",
              "side_delt",
              "triceps",
              "biceps"
            ]
          },
          {
            "name": "Unterkörper",
            "role": "lower",
            "patterns": [
              "knee_dominant",
              "hip_hinge",
              "unilateral_leg",
              "leg_curl",
              "calves_straight",
              "core_stability"
            ]
          },
          {
            "name": "Ganzkörper",
            "role": "fullbody",
            "patterns": [
              "knee_dominant",
              "push_incline",
              "pull_horizontal",
              "leg_curl",
              "pull_rear_delt",
              "core_flexion"
            ]
          }
        ]
      },
      {
        "id": "ppl3",
        "name": "Push / Pull / Beine (PPL)",
        "shortName": "Push / Pull / Beine",
        "frequencyLabel": "1×/Wo. je Muskel",
        "tagline": "Drücken, Ziehen und Beine sauber auf 3 Tage aufgeteilt",
        "pros": "Sehr klarer Fokus pro Einheit & ideal zum Planen neben Zusatzsport",
        "cons": "Jeder Muskel nur 1×/Wo. direkt – ausgefallene Tage nachholen",
        "missedDayResilience": "low",
        "style": "focus",
        "reason": "Push/Pull/Beine trennt Muskelgruppen sauber pro Einheit und erlaubt fokussiertes Volumen – besonders praktisch, wenn Beine gezielt weg von Sporttagen liegen sollen.",
        "days": [
          {
            "name": "Pull",
            "role": "pull",
            "patterns": [
              "pull_horizontal",
              "pull_vertical",
              "pull_horizontal",
              "pull_vertical",
              "pull_rear_delt",
              "biceps",
              "core_flexion"
            ]
          },
          {
            "name": "Push",
            "role": "push",
            "patterns": [
              "push_horizontal",
              "push_vertical",
              "push_incline",
              "triceps",
              "push_isolation",
              "side_delt"
            ]
          },
          {
            "name": "Beine",
            "role": "legs",
            "patterns": [
              "knee_dominant",
              "hip_hinge",
              "unilateral_leg",
              "leg_curl",
              "calves_straight",
              "calves_bent"
            ]
          }
        ]
      },
      {
        "id": "classic3",
        "name": "Klassischer 3er (Brust / Rücken / Beine)",
        "shortName": "Brust / Rücken / Beine",
        "frequencyLabel": "1×/Wo. (+ Arme)",
        "tagline": "Brust & Arme, Rücken & Schulter sowie Beine & Core",
        "pros": "Traditionelles Studio-Gefühl mit extra Fokus auf Arme & Schultern",
        "cons": "Geringere Frequenz pro Muskelgruppe als bei GK oder OK/UK/GK",
        "missedDayResilience": "low",
        "style": "focus",
        "reason": "Der klassische 3er-Split (Brust & Arme / Rücken & Schulter / Beine) kombiniert starke Pump-Einheiten mit frischen Armen und klarer Trennung.",
        "days": [
          {
            "name": "Brust & Arme",
            "role": "push",
            "patterns": [
              "push_horizontal",
              "push_incline",
              "push_isolation",
              "triceps",
              "biceps",
              "core_flexion"
            ]
          },
          {
            "name": "Rücken & Schulter",
            "role": "pull",
            "patterns": [
              "pull_horizontal",
              "pull_vertical",
              "push_vertical",
              "pull_horizontal",
              "side_delt",
              "pull_rear_delt"
            ]
          },
          {
            "name": "Beine & Core",
            "role": "legs",
            "patterns": [
              "knee_dominant",
              "hip_hinge",
              "unilateral_leg",
              "leg_curl",
              "calves_straight",
              "core_stability"
            ]
          }
        ]
      }
    ],
    "4": [
      {
        "id": "ul4",
        "name": "Oberkörper / Unterkörper (4×/Wo.)",
        "shortName": "OK / UK (4×)",
        "frequencyLabel": "2×/Wo. je Muskel",
        "tagline": "Der ausgewogene Klassiker mit je 2 OK- und 2 UK-Tagen",
        "pros": "Perfekte Balance aus 2×-Frequenz, Volumen und Erholung",
        "cons": "Zwei eigenständige Bein-/Unterkörper-Tage pro Woche",
        "missedDayResilience": "medium",
        "style": "frequency",
        "reason": "Oberkörper/Unterkörper (2×/Wo. pro Muskelgruppe) ist der evidenzbasierte Goldstandard bei 4 Tagen: hohes Wochenvolumen bei dauerhaft frischer Satzqualität.",
        "days": [
          {
            "name": "Oberkörper A",
            "role": "upper",
            "patterns": [
              "push_horizontal",
              "pull_horizontal",
              "push_vertical",
              "pull_vertical",
              "triceps",
              "biceps"
            ]
          },
          {
            "name": "Unterkörper A",
            "role": "lower",
            "patterns": [
              "knee_dominant",
              "leg_curl",
              "unilateral_leg",
              "calves_straight",
              "core_stability"
            ]
          },
          {
            "name": "Oberkörper B",
            "role": "upper",
            "patterns": [
              "push_incline",
              "pull_vertical",
              "push_isolation",
              "pull_horizontal",
              "pull_rear_delt",
              "side_delt"
            ]
          },
          {
            "name": "Unterkörper B",
            "role": "lower",
            "patterns": [
              "hip_hinge",
              "knee_dominant",
              "leg_extension",
              "calves_bent",
              "core_flexion"
            ]
          }
        ]
      },
      {
        "id": "pp4",
        "name": "Push / Pull (Beine integriert, 4×)",
        "shortName": "Push / Pull (4×)",
        "frequencyLabel": "2×/Wo. je Muskel",
        "tagline": "Quads am Push-Tag, Beinbeuger/Hüfte am Pull-Tag – kein reiner Beintag",
        "pros": "Jede Einheit fühlt sich ausgewogen an; kein brutaler reiner Beintag",
        "cons": "Beine werden an jedem Trainingstag leicht mitgefordert",
        "missedDayResilience": "high",
        "style": "no_legday",
        "reason": "Push/Pull mit integrierten Beinen verteilt Oberschenkel-Vorderseite (Push) und Rückseite (Pull) gleichmäßig auf 4 Tage – perfekt, wenn du keinen reinen Beintag magst.",
        "days": [
          {
            "name": "Push A (Quads & Druck)",
            "role": "fullbody",
            "patterns": [
              "knee_dominant",
              "push_horizontal",
              "push_vertical",
              "leg_extension",
              "triceps",
              "side_delt"
            ]
          },
          {
            "name": "Pull A (Hinge & Zug)",
            "role": "fullbody",
            "patterns": [
              "hip_hinge",
              "pull_horizontal",
              "pull_vertical",
              "pull_rear_delt",
              "biceps",
              "core_stability"
            ]
          },
          {
            "name": "Push B (Einbeinig & Druck)",
            "role": "fullbody",
            "patterns": [
              "unilateral_leg",
              "push_incline",
              "push_isolation",
              "calves_straight",
              "triceps",
              "side_delt"
            ]
          },
          {
            "name": "Pull B (Beinbeuger & Zug)",
            "role": "fullbody",
            "patterns": [
              "leg_curl",
              "pull_vertical",
              "pull_horizontal",
              "lower_back",
              "biceps",
              "core_flexion"
            ]
          }
        ]
      },
      {
        "id": "ppl_fb4",
        "name": "Push / Pull / Beine + Ganzkörper",
        "shortName": "PPL + Ganzkörper",
        "frequencyLabel": "2×/Wo. je Muskel",
        "tagline": "Drei klassische PPL-Tage plus ein runder 4. Ganzkörper-Tag",
        "pros": "Kombiniert das beliebte PPL-Gefühl mit 2×-Frequenz pro Muskel",
        "cons": "Tag 4 deckt alle Hauptgruppen kompakt ab",
        "missedDayResilience": "medium",
        "style": "focus",
        "reason": "PPL + Ganzkörper liefert dir den klaren Fokus eines Push/Pull/Beine-Splits und hebt über den 4. Tag alle Hauptmuskelgruppen auf 2× pro Woche.",
        "days": [
          {
            "name": "Pull",
            "role": "pull",
            "patterns": [
              "pull_horizontal",
              "pull_vertical",
              "pull_horizontal",
              "pull_rear_delt",
              "biceps"
            ]
          },
          {
            "name": "Push",
            "role": "push",
            "patterns": [
              "push_horizontal",
              "push_vertical",
              "push_incline",
              "triceps",
              "push_isolation",
              "side_delt"
            ]
          },
          {
            "name": "Beine",
            "role": "legs",
            "patterns": [
              "knee_dominant",
              "hip_hinge",
              "unilateral_leg",
              "leg_curl",
              "calves_straight"
            ]
          },
          {
            "name": "Ganzkörper-Fokus",
            "role": "fullbody",
            "patterns": [
              "knee_dominant",
              "push_horizontal",
              "pull_vertical",
              "leg_curl",
              "side_delt",
              "core_stability"
            ]
          }
        ]
      }
    ],
    "5": [
      {
        "id": "ul_focus5",
        "name": "OK / UK + Fokus-Tag (5×/Wo.)",
        "shortName": "OK / UK + Fokus",
        "frequencyLabel": "2×/Wo. + Extras",
        "tagline": "4 solide Basis-Tage plus ein 5. Tag für Schultern, Arme & Prehab",
        "pros": "Viel Regeneration für große Muskeln & gezielter Schwachstellen-Fokus",
        "cons": "5. Tag ist bewusst leichter und isolationsbetont",
        "missedDayResilience": "high",
        "style": "focus",
        "reason": "OK/UK + Fokus-Tag sichert 2×/Wo. auf den großen Muskelgruppen und nutzt den 5. Tag gezielt für Schultern, Arme und Prehab – selbst wenn Tag 5 mal ausfällt, bleibt der Plan komplett.",
        "days": [
          {
            "name": "Oberkörper A",
            "role": "upper",
            "patterns": [
              "push_horizontal",
              "pull_horizontal",
              "push_vertical",
              "pull_vertical",
              "triceps"
            ]
          },
          {
            "name": "Unterkörper A",
            "role": "lower",
            "patterns": [
              "knee_dominant",
              "leg_curl",
              "unilateral_leg",
              "calves_straight",
              "core_stability"
            ]
          },
          {
            "name": "Oberkörper B",
            "role": "upper",
            "patterns": [
              "push_incline",
              "pull_horizontal",
              "push_isolation",
              "pull_vertical",
              "biceps"
            ]
          },
          {
            "name": "Unterkörper B",
            "role": "lower",
            "patterns": [
              "hip_hinge",
              "knee_dominant",
              "leg_extension",
              "calves_bent",
              "core_flexion"
            ]
          },
          {
            "name": "Schulter, Arme & Prehab",
            "role": "accessories",
            "patterns": [
              "side_delt",
              "pull_rear_delt",
              "biceps",
              "triceps",
              "prehab_shoulder",
              "core_stability"
            ]
          }
        ]
      },
      {
        "id": "ppl_ul5",
        "name": "Push / Pull / Beine + OK / UK",
        "shortName": "PPL + OK/UK (5×)",
        "frequencyLabel": "2×/Wo. je Muskel",
        "tagline": "Der beliebte 5er-Hybrid mit 2× Frequenz für den ganzen Körper",
        "pros": "Sehr hohes, sauber verteiltes Volumen für erfahrene Trainierende",
        "cons": "Hoher Gesamtumfang – auf Schlaf und Erholung achten",
        "missedDayResilience": "medium",
        "style": "frequency",
        "reason": "PPL + OK/UK ist der effektivste 5-Tage-Split für ambitionierten Muskelaufbau: Jede Muskelgruppe bekommt 2× pro Woche frisches Volumen mit klarer Struktur.",
        "days": [
          {
            "name": "Push",
            "role": "push",
            "patterns": [
              "push_horizontal",
              "push_vertical",
              "push_incline",
              "triceps",
              "side_delt"
            ]
          },
          {
            "name": "Pull",
            "role": "pull",
            "patterns": [
              "pull_horizontal",
              "pull_vertical",
              "pull_horizontal",
              "pull_rear_delt",
              "biceps"
            ]
          },
          {
            "name": "Beine",
            "role": "legs",
            "patterns": [
              "knee_dominant",
              "hip_hinge",
              "unilateral_leg",
              "leg_curl",
              "calves_straight"
            ]
          },
          {
            "name": "Oberkörper",
            "role": "upper",
            "patterns": [
              "push_incline",
              "pull_vertical",
              "push_isolation",
              "pull_horizontal",
              "biceps",
              "triceps"
            ]
          },
          {
            "name": "Unterkörper",
            "role": "lower",
            "patterns": [
              "hip_hinge",
              "knee_dominant",
              "leg_extension",
              "calves_bent",
              "core_stability"
            ]
          }
        ]
      }
    ]
  },
  "timeBudgets": {
    "40": {
      "label": "Kurz (~40 Min.)",
      "maxSetsPerDay": 14,
      "minPerSet": 2.5
    },
    "60": {
      "label": "Standard (~60 Min.)",
      "maxSetsPerDay": 20,
      "minPerSet": 2.75
    },
    "80": {
      "label": "Ausführlich (~75–90 Min.)",
      "maxSetsPerDay": 28,
      "minPerSet": 2.85
    }
  },
  "balanceRatios": {
    "pullToPushUpper": {
      "label": "Pull : Push (Oberkörper fraktional)",
      "minRecommended": 0.9,
      "idealMin": 1.0,
      "idealMax": 1.5,
      "evidenceLevel": "coaching-heuristic",
      "rationale": "Mindestens ausgeglichenes bis leicht zugbetontes Verhältnis unterstützt Schultergesundheit und Haltung – besonders bei Büroarbeit oder Überkopfsport."
    },
    "horizontalToVerticalPull": {
      "label": "Horizontales : Vertikales Ziehen",
      "minRecommended": 0.45,
      "idealMin": 0.65,
      "idealMax": 1.5,
      "evidenceLevel": "coaching-heuristic",
      "rationale": "Ausreichend horizontales Rudern ergänzt vertikales Lat-Ziehen für Rhomboiden, mittleren Trapez und Schulterblattkontrolle."
    },
    "quadsToHamstrings": {
      "label": "Quadrizeps : Beinbeuger (fraktional)",
      "maxRecommended": 2.2,
      "idealMin": 1.0,
      "idealMax": 1.8,
      "evidenceLevel": "systematic-review",
      "rationale": "Ausreichendes Beinbeuger- und Hüftstreckungs-Volumen schützt das Knie (ACL-/Hamstring-Prävention), v. a. bei Sprint- und Sprungsport."
    },
    "bicepsToTriceps": {
      "label": "Bizeps : Trizeps (fraktional)",
      "idealMin": 0.75,
      "idealMax": 1.35,
      "evidenceLevel": "coaching-heuristic",
      "rationale": "Bezieht die 0,5-Synergisten-Sätze aus Drück- und Zugübungen ein und verhindert einseitige Armbelastung."
    }
  },
  "orderingRules": {
    "description": "Prioritätslogik für die sinnvolle Übungsreihenfolge innerhalb einer Einheit.",
    "evidenceLevel": "systematic-review",
    "principles": [
      "Hohe Technik- und Stabilitätsanforderung (z. B. freie Langhantel/Kurzhantel) vor geführten Maschinen gleicher Zielmuskulatur.",
      "Große Mehrgelenksübungen vor isolierten Arm- oder Wadenübungen (z. B. niemals Bizeps vor schwerem Rücken).",
      "Bewusster Pausen-Puffer erlaubt: Trizeps-Isolation nach abgeschlossenen Drückübungen, aber vor Brust-/Schulter-Isolationen (Butterfly, Seitheben), verschafft Brust und Schultern ~10–12 Min. Erholung ohne Leistungsverlust.",
      "Waden und Core an das Ende der Einheit setzen, damit Rumpfstabilität und Fußgewölbe bei Kniebeugen/Hinges frisch bleiben."
    ],
    "basePriorityByCategory": {
      "power": 1,
      "compound": 2,
      "isolation": 4,
      "core": 5,
      "prehab": 5
    }
  },
  "sportIntegration": {
    "volleyball_ballsport": {
      "label": "Volleyball / Handball / Basketball (Sprung & Überkopf)",
      "minHoursLowerBeforeSport": 48,
      "idealHoursLowerBeforeSport": 72,
      "minHoursUpperPushBeforeSport": 24,
      "recommendedAdditions": [
        "pull_rear_delt",
        "prehab_shoulder",
        "unilateral_leg",
        "calves_bent"
      ],
      "volumeAdjustment": {
        "waden": 0.75,
        "quadrizeps": 0.85,
        "hintere_schulter": 1.25
      },
      "evidenceLevel": "systematic-review",
      "rationale": "Schweres Beintraining braucht 48–72 h Abstand vor Hallen-/Spieltagen. Einbeinige Kraft, Soleus (sitzende Wade fürs Landen) und Außenrotation/hintere Schulter schützen Knie und Schlagschulter."
    },
    "laufen_ausdauer": {
      "label": "Laufen / Ausdauersport",
      "minHoursLowerBeforeSport": 36,
      "idealHoursLowerBeforeSport": 48,
      "minHoursUpperPushBeforeSport": 0,
      "recommendedAdditions": [
        "unilateral_leg",
        "hip_hinge",
        "calves_bent",
        "core_stability"
      ],
      "volumeAdjustment": {
        "waden": 0.75,
        "quadrizeps": 0.85
      },
      "evidenceLevel": "systematic-review",
      "rationale": "Krafttraining (v. a. einbeinig, Hüfte, Waden) verbessert die Laufökonomie und Sehnenbelastbarkeit; hohes Beinvolumen sollte aber nicht direkt vor harten Tempo- oder Longruns liegen."
    },
    "allgemein": {
      "label": "Sonstiger Zusatzsport",
      "minHoursLowerBeforeSport": 24,
      "idealHoursLowerBeforeSport": 48,
      "minHoursUpperPushBeforeSport": 24,
      "recommendedAdditions": [
        "core_stability"
      ],
      "volumeAdjustment": {},
      "evidenceLevel": "coaching-heuristic",
      "rationale": "Möglichst keine Kraft- und intensive Sporteinheit am selben Tag stapeln; nach Möglichkeit 24–48 h Puffer für stark beanspruchte Muskelgruppen lassen."
    }
  },
  "progressionRules": {
    "doubleProgression": {
      "consecutiveSessionsToIncrease": 2,
      "incrementsKg": {
        "lowerCompound": 5.0,
        "upperCompound": 2.5,
        "dumbbellPerSide": 2.0,
        "isolation": 1.25
      },
      "rationale": "Erst wenn alle Arbeitssätze die obere Grenze des Ziel-Wdh.-Bereichs in 2 Einheiten sauber treffen, wird das Gewicht um einen kleinen Schritt erhöht."
    },
    "topSetBackOff": {
      "repDropThresholdPct": 25,
      "backOffReductionPct": [
        15,
        20
      ],
      "rationale": "Fällt die Wiederholungszahl bei gleichem schwerem Gewicht vom 1. auf den 2. Satz um ≥25 % ab (z. B. 6 → 4 Wdh.), liefert 1 schwerer Top-Satz + 2–3 Back-off-Sätze (−15 bis −20 % Gewicht) mehr nutzbares Volumen bei geringerer Ermüdung."
    },
    "maxedOutMachine": {
      "strategies": [
        "Einbeinig / einarmig ausführen (verdoppelt effektiv die verfügbare Last)",
        "Exzentrisches Tempo verlangsamen (3 Sek. absenken) + 1–2 Sek. Pause in voller Dehnung",
        "Satzpause leicht verkürzen oder auf freie Gewichte / alternative Maschine wechseln"
      ]
    },
    "stagnationAndDetraining": {
      "stagnationSessions": 3,
      "detrainingWarnDays": 14,
      "reentryLoadReductionPct": 10,
      "reentryExtraRir": 2
    }
  },
  "evidenceReferences": [
    {
      "id": "pelland2026",
      "category": "volumen_kraft",
      "authors": "Pelland, Remmert, Robinson, Hinson, Zourdos",
      "year": 2026,
      "journal": "Sports Medicine 56(2):481–505",
      "doi": "10.1007/s40279-025-02344-w",
      "region": "USA",
      "level": "meta-analysis",
      "sampleInfo": "67 Studien · 2.058 TN",
      "topic": "Volumen, Frequenz & fraktionale Satzzählung (1,0 / 0,5)",
      "takeaway": "Fraktionale Zählung (1,0 direkt / 0,5 indirekt) sagt Hypertrophie und Kraft am genauesten voraus. Mehr Volumen steigert beide Effekte mit abnehmendem Grenzertrag; höhere Frequenz wirkt konsistent vor allem auf Kraftzuwächse."
    },
    {
      "id": "robinson2024",
      "category": "volumen_kraft",
      "authors": "Robinson, Pelland, Remmert et al.",
      "year": 2024,
      "journal": "Sports Medicine 54(9):2209–2231",
      "doi": "10.1007/s40279-024-02069-2",
      "region": "USA",
      "level": "meta-analysis",
      "sampleInfo": "Meta-Regression",
      "topic": "Nähe zum Muskelversagen (RIR)",
      "takeaway": "Näher am Muskelversagen steigert Muskelwachstum (praxistauglicher Zielbereich ~1–3 RIR), während Maximalkraft auch weiter weg vom Versagen (2–4 RIR) hervorragend wächst."
    },
    {
      "id": "refalo2023",
      "category": "erholung_sport",
      "authors": "Refalo, Helms, Trexler, Hamilton, Fyfe",
      "year": 2023,
      "journal": "Sports Medicine 53(3):649–665",
      "doi": "10.1007/s40279-022-01784-y",
      "region": "Australien / NZ / USA",
      "level": "meta-analysis",
      "sampleInfo": "Meta-Analyse",
      "topic": "Ermüdung durch Muskelversagen",
      "takeaway": "Training bis zum kompletten Muskelversagen (0 RIR) erhöht die akute neuromuskuläre Ermüdung und verlängert die Erholungszeit oft um 24–48 h."
    },
    {
      "id": "singer2024",
      "category": "pausen_tempo",
      "authors": "Singer, Wolf, Generoso, Arias, Swinton, Schoenfeld et al.",
      "year": 2024,
      "journal": "Frontiers in Sports and Active Living 6:1429789",
      "doi": "10.3389/fspor.2024.1429789",
      "region": "USA / UK / Australien",
      "level": "meta-analysis",
      "sampleInfo": "Bayesianische Meta-Analyse",
      "topic": "Satzpausen für Hypertrophie (>60–90 Sek.)",
      "takeaway": "Satzpausen >60 Sek. zeigen einen kleinen Vorteil für Muskelwachstum gegenüber ≤60 Sek.; oberhalb von ~90–120 Sek. flacht der zusätzliche Hypertrophie-Effekt ab."
    },
    {
      "id": "schoenfeld2016",
      "category": "pausen_tempo",
      "authors": "Schoenfeld, Pope, Benik et al.",
      "year": 2016,
      "journal": "J Strength Cond Res 30(7):1805–1812",
      "doi": "10.1519/JSC.0000000000001272",
      "region": "USA",
      "level": "rct-and-review",
      "sampleInfo": "RCT (trainierte Männer)",
      "topic": "Lange vs. kurze Satzpausen bei Grundübungen",
      "takeaway": "3 Min. Pause gegenüber 1 Min. ermöglichten bei schweren Mehrgelenksübungen deutlich höhere Trainingslasten sowie größere Kraft- und Muskelzuwächse."
    },
    {
      "id": "wilk2021",
      "category": "pausen_tempo",
      "authors": "Wilk, Zajac, Tufano",
      "year": 2021,
      "journal": "Sports Medicine 51(8):1629–1650",
      "doi": "10.1007/s40279-021-01465-2",
      "region": "Polen / Tschechien",
      "level": "systematic-review",
      "sampleInfo": "Umfassendes Review",
      "topic": "Bewegungstempo (Exzentrik vs. Konzentrik)",
      "takeaway": "Die wirksamste Kombination für Kraft und Hypertrophie ist eine kontrolliert-langsame Exzentrik (2–4 Sek.) kombiniert mit einer zügigen bzw. explosiven Konzentrik."
    },
    {
      "id": "schoenfeld2017",
      "category": "volumen_kraft",
      "authors": "Schoenfeld, Grgic, Ogborn, Krieger",
      "year": 2017,
      "journal": "J Strength Cond Res 31(12):3508–3523",
      "doi": "10.1519/JSC.0000000000002200",
      "region": "USA / Kroatien",
      "level": "meta-analysis",
      "sampleInfo": "21 Studien",
      "topic": "Hohe vs. niedrige Lasten (Lastspektrum)",
      "takeaway": "Muskelaufbau ist über breite Lastbereiche (~30–85 % 1RM) vergleichbar, solange hart genug trainiert wird; für Maximalkraft sind spezifisch höhere Lasten (>80 % 1RM) überlegen."
    },
    {
      "id": "wolf2023",
      "category": "biomechanik",
      "authors": "Wolf, Androulakis-Korakakis, Fisher, Schoenfeld, Steele",
      "year": 2023,
      "journal": "Int J Strength Cond 3(1)",
      "doi": "10.47206/ijsc.v3i1.182",
      "region": "UK / USA",
      "level": "meta-analysis",
      "sampleInfo": "Bayesianische Meta-Analyse",
      "topic": "Volle ROM & Training in gedehnter Muskelposition",
      "takeaway": "Volle Bewegungsamplitude bzw. Belastung bei großer Muskellänge (Long-Length) bringt konsistente Vorteile für Hypertrophie, Kraft und funktionelle Leistung."
    },
    {
      "id": "maeo2021",
      "category": "biomechanik",
      "authors": "Maeo, Huang, Wu, Sakurai, Kusagawa, Sugiyama, Kanehisa, Isaka",
      "year": 2021,
      "journal": "Med Sci Sports Exerc 53(4):825–837",
      "doi": "10.1249/MSS.0000000000002523",
      "region": "Japan",
      "level": "rct-and-review",
      "sampleInfo": "12-Wo. Within-Subject MRT-Studie",
      "topic": "Beinbeuger sitzend vs. liegend",
      "takeaway": "Sitzendes Beinbeugen (gedehnte Hamstrings über gebeugte Hüfte) erzeugte ~1,5× größeres Muskelwachstum (+14 % vs. +9 %) bei gleicher Schutzwirkung vor Muskelschäden."
    },
    {
      "id": "maeo2023",
      "category": "biomechanik",
      "authors": "Maeo, Wu, Huang, Sakurai, Kusagawa, Sugiyama, Kanehisa, Isaka",
      "year": 2023,
      "journal": "Eur J Sport Sci 23(7):1240–1250",
      "doi": "10.1080/17461391.2022.2100279",
      "region": "Japan",
      "level": "rct-and-review",
      "sampleInfo": "12-Wo. Within-Subject MRT-Studie",
      "topic": "Überkopf-Trizepsdrücken vs. neutraler Pushdown",
      "takeaway": "Überkopf-Trizepsdrücken brachte ~1,4× mehr Gesamt-Trizeps- (+19,9 % vs. +13,9 %) und 1,5× mehr Wachstum des langen Kopfes (+28,5 % vs. +19,6 %) selbst bei geringerer absoluter Last."
    },
    {
      "id": "kassiano2023",
      "category": "biomechanik",
      "authors": "Kassiano, Costa, Kunevaliki, Soares, Zacarias, Manske, Takaki, Ruggiero, Schoenfeld, Cyrino",
      "year": 2023,
      "journal": "J Strength Cond Res 37(9):e485–e492",
      "doi": "10.1519/JSC.0000000000004415",
      "region": "Brasilien / USA",
      "level": "rct-and-review",
      "sampleInfo": "RCT (Ultraschall-Messung)",
      "topic": "Waden-Hypertrophie & Dehnung im gestreckten Knie",
      "takeaway": "Wadenheben mit gestrecktem Knie und Betonung der tiefen Dehnposition (volle Dorsalflexion) erzeugt signifikant stärkeres Gastrocnemius-Wachstum als verkürzte Teilbewegungen."
    },
    {
      "id": "grgic2018",
      "category": "volumen_kraft",
      "authors": "Grgic, Schoenfeld, Davies, Lazinica, Krieger, Pedisic",
      "year": 2018,
      "journal": "Sports Medicine 48(5):1207–1220",
      "doi": "10.1007/s40279-018-0872-x",
      "region": "Kroatien / USA / Australien",
      "level": "meta-analysis",
      "sampleInfo": "Systemat. Review & Meta-Analyse",
      "topic": "Übungsreihenfolge & Priorität",
      "takeaway": "Übungen am Beginn einer Einheit zeigen signifikant größere Kraftzuwächse – wichtigste Grund- und Fokusübungen gehören daher an den Start."
    },
    {
      "id": "moesgaard2022",
      "category": "volumen_kraft",
      "authors": "Moesgaard, Beck, Christiansen, Aagaard, Lundbye-Jensen",
      "year": 2022,
      "journal": "Sports Medicine 52(7):1647–1666",
      "doi": "10.1007/s40279-021-01636-1",
      "region": "Dänemark",
      "level": "meta-analysis",
      "sampleInfo": "35 Studien (volumenangepasst)",
      "topic": "Periodisierung für Maximalkraft & Hypertrophie",
      "takeaway": "Bei gleichem Volumen verbessert Periodisierung (insb. wellenförmig/DUP) die Maximalkraft signifikant (ES 0,31); Muskelwachstum hängt dagegen primär am Gesamtvolumen."
    },
    {
      "id": "bell2023",
      "category": "erholung_sport",
      "authors": "Bell, Nolan, Immonen, Helms, Dallamore, Wolf, Androulakis-Korakakis",
      "year": 2023,
      "journal": "Sports Medicine - Open 9:87",
      "doi": "10.1186/s40798-023-00633-0",
      "region": "UK / USA / Neuseeland",
      "level": "expert-consensus",
      "sampleInfo": "Internationaler Delphi-Konsens",
      "topic": "Deloading im Kraft- & Hypertrophietraining",
      "takeaway": "Geplante Entlastungswochen (Reduktion von Volumen um ~35–50 % oder Anstrengung) nach intensiven Trainingsblöcken bauen Ermüdung ab, senken das Verletzungsrisiko und fördern langfristige Progression."
    },
    {
      "id": "androulakis2020",
      "category": "volumen_kraft",
      "authors": "Androulakis-Korakakis, Fisher, Steele",
      "year": 2020,
      "journal": "Sports Medicine 50(4):751–765",
      "doi": "10.1007/s40279-019-01236-0",
      "region": "UK",
      "level": "meta-analysis",
      "sampleInfo": "Systemat. Review & Meta-Analyse",
      "topic": "Minimal effektive Trainingsdosis (MED)",
      "takeaway": "Selbst 1–3 intensive Sätze pro Übung 2–3×/Woche steigern die Maximalkraft bei Trainierten signifikant – ideal für stressige Phasen oder knappe Wochen."
    },
    {
      "id": "iversen2021",
      "category": "pausen_tempo",
      "authors": "Iversen, Norum, Schoenfeld, Fimland",
      "year": 2021,
      "journal": "Sports Medicine 51(10):2079–2095",
      "doi": "10.1007/s40279-021-01490-1",
      "region": "Norwegen / USA",
      "level": "systematic-review",
      "sampleInfo": "Narratives Review",
      "topic": "Zeiteffizientes Krafttraining („No Time to Lift?“)",
      "takeaway": "Mehrgelenksübungen, ≥4 Sätze/Muskel/Woche, rein übungsspezifisches Aufwärmen sowie Supersätze oder Drop-Sets halbieren die Trainingsdauer bei hoher Effektivität."
    },
    {
      "id": "sodal2023",
      "category": "pausen_tempo",
      "authors": "Sødal, Kristiansen, Larsen, van den Tillaar",
      "year": 2023,
      "journal": "Sports Medicine - Open 9:66",
      "doi": "10.1186/s40798-023-00620-5",
      "region": "Norwegen",
      "level": "meta-analysis",
      "sampleInfo": "Systemat. Review & Meta-Analyse",
      "topic": "Drop-Sets für Muskelaufbau & Zeitersparnis",
      "takeaway": "Drop-Sets erreichen vergleichbare Muskelhypertrophie wie klassische Sätze, benötigen aber in mehreren Studien nur halb bis ein Drittel der Trainingszeit."
    },
    {
      "id": "schumann2022",
      "category": "erholung_sport",
      "authors": "Schumann, Feuerbacher, Sünkeler, Freitag, Rønnestad, Doma, Lundberg",
      "year": 2022,
      "journal": "Sports Medicine 52(3):601–612",
      "doi": "10.1007/s40279-021-01587-7",
      "region": "Deutschland / Norwegen / Schweden / Australien",
      "level": "meta-analysis",
      "sampleInfo": "43 Studien · 1.090 TN",
      "topic": "Concurrent Training (Kraft + Ausdauer/Sport)",
      "takeaway": "Ausdauer-/Zusatzsport bremst Hypertrophie (SMD −0,01) und Maximalkraft (−0,06) praktisch nicht, reduziert aber Explosivkraft (−0,28) – besonders bei Kombination in derselben Einheit. Getrennte Tage schützen die Sprung-/Schnellkraft."
    },
    {
      "id": "vandyk2019",
      "category": "erholung_sport",
      "authors": "van Dyk, Behan, Whiteley",
      "year": 2019,
      "journal": "Br J Sports Med 53(21):1362–1370",
      "doi": "10.1136/bjsports-2018-100045",
      "region": "Katar / Irland / Australien",
      "level": "meta-analysis",
      "sampleInfo": "15 Studien · 8.459 Athleten",
      "topic": "Hamstring-Verletzungsprävention (Nordic Curls)",
      "takeaway": "Präventionsprogramme mit exzentrischem Hamstring-Training (Nordic Hamstring Exercise) senken Hamstring-Verletzungen quer durch verschiedene Sportarten um bis zu 51 %."
    },
    {
      "id": "morton2018",
      "category": "ernaehrung_supps",
      "authors": "Morton, Murphy, McKellar, Schoenfeld, Henselmans, Helms, Phillips et al.",
      "year": 2018,
      "journal": "Br J Sports Med 52(6):376–384",
      "doi": "10.1136/bjsports-2017-097608",
      "region": "Kanada / USA / Niederlande / NZ",
      "level": "meta-analysis",
      "sampleInfo": "49 Studien · 1.863 TN",
      "topic": "Proteinbedarf im Krafttraining (~1,6–2,2 g/kg)",
      "takeaway": "Tagesmengen bis ~1,6 g Protein/kg/Tag (Sicherheitsbereich bis ~2,2 g/kg bei hohem Volumen, Defizit oder ab 50 J.) maximieren Kraft- und Muskelzuwächse; Gesamtmenge ist wichtiger als Timing."
    },
    {
      "id": "roberts2020",
      "category": "profil_demografie",
      "authors": "Roberts, Nuckols, Krieger",
      "year": 2020,
      "journal": "J Strength Cond Res 34(5):1448–1460",
      "doi": "10.1519/JSC.0000000000003591",
      "region": "USA",
      "level": "meta-analysis",
      "sampleInfo": "30 Studien",
      "topic": "Geschlechtsunterschiede bei Kraft & Hypertrophie",
      "takeaway": "Relative Muskelaufbau- und Unterkörper-Kraftzuwächse sind bei Frauen und Männern nahezu gleich; Frauen zeigen im Schnitt höhere Ermüdungsresistenz bei submaximalen Sätzen und profitieren im Oberkörper von feineren Gewichtsschritten."
    },
    {
      "id": "fragala2019",
      "category": "profil_demografie",
      "authors": "Fragala, Cadore, Dorgo et al. (NSCA Position Statement)",
      "year": 2019,
      "journal": "J Strength Cond Res 33(8):2019–2052",
      "doi": "10.1519/JSC.0000000000003230",
      "region": "USA / Brasilien",
      "level": "systematic-review",
      "sampleInfo": "NSCA Position Statement",
      "topic": "Krafttraining im mittleren & höheren Alter (40+/55+)",
      "takeaway": "Strukturiertes Krafttraining erhält Muskelmasse, Knochendichte und Alltagskraft hochwirksam; Fokus auf gründliches Aufwärmen, 2–3 RIR und ausreichende Regeneration."
    },
    {
      "id": "knowles2018",
      "category": "erholung_sport",
      "authors": "Knowles, Drinkwater, Urwin, Lamon, Aisbett",
      "year": 2018,
      "journal": "J Sci Med Sport 21(9):959–968",
      "doi": "10.1016/j.jsams.2018.01.012",
      "region": "Australien",
      "level": "systematic-review",
      "sampleInfo": "Systemat. Review",
      "topic": "Schlafmangel, Stress & Kraftleistung",
      "takeaway": "Anhaltender Schlafmangel (<6,5 h) reduziert Kraftleistung bei Mehrgelenksübungen und die Regenerationskapazität – 7–9 h Schlaf oder vorübergehend reduziertes Volumen sichern den Fortschritt."
    },
    {
      "id": "currier2023",
      "category": "volumen_kraft",
      "authors": "Currier, Mcleod, Banfield, Beyene, Welton, D'Souza, Keogh, Lin, Coletta, Yang, Colenso-Semple, Lau, Verboom, Phillips",
      "year": 2023,
      "journal": "Br J Sports Med 57(18):1211–1220",
      "region": "Kanada / UK",
      "level": "meta-analysis",
      "sampleInfo": "Netzwerk-Meta-Analyse · 192 RCTs · 5.048 TN",
      "topic": "Vergleich aller Krafttrainings-Rezepte (Last, Sätze, Frequenz)",
      "takeaway": "Jede Krafttrainings-Variante übertrifft Inaktivität deutlich. Maximalkraft profitiert am stärksten von hohen Lasten (>80 % 1RM), während Muskelaufbau vor allem auf Mehrsatz-Training (≥2 Sätze/Übung) und 2–3 Einheiten/Woche anspricht."
    },
    {
      "id": "schoenfeld2019freq",
      "category": "volumen_kraft",
      "authors": "Schoenfeld, Grgic, Krieger",
      "year": 2019,
      "journal": "J Sports Sci 37(11):1286–1295",
      "region": "USA / Kroatien",
      "level": "meta-analysis",
      "sampleInfo": "25 Studien",
      "topic": "Trainingsfrequenz bei gleichem Wochenvolumen",
      "takeaway": "Ist das Wochenvolumen identisch, macht die reine Frequenz pro Muskel kaum einen Unterschied für Hypertrophie; höhere Frequenz (2–3×/Wo.) hilft aber praktisch dabei, hohes Volumen mit frischerer Technik zu absolvieren."
    },
    {
      "id": "bazvalle2022",
      "category": "volumen_kraft",
      "authors": "Baz-Valle, Balsalobre-Fernández, Alix-Fages, Santos-Concejero",
      "year": 2022,
      "journal": "J Hum Kinet 81:199–210",
      "region": "Spanien",
      "level": "systematic-review",
      "sampleInfo": "Systemat. Review (trainierte Männer)",
      "topic": "Wochensätze für Muskelaufbau (12–20 Sätze)",
      "takeaway": "Ein Bereich von ca. 12–20 Sätzen pro Muskelgruppe und Woche stellt für trainierte Athleten eine solide Obergrenze dar; für kleine Muskeln (z. B. Bizeps/Trizeps) genügen oft bereits 8–14 direkte/fraktionale Sätze."
    },
    {
      "id": "lopez2021",
      "category": "volumen_kraft",
      "authors": "Lopez, Radaelli, Taaffe, Newton, Galvão, Trajano, Teodoro, Kraemer, Häkkinen, Pinto",
      "year": 2021,
      "journal": "Med Sci Sports Exerc 53(6):1206–1216",
      "region": "Australien / Brasilien / Finnland / USA",
      "level": "meta-analysis",
      "sampleInfo": "Netzwerk-Meta-Analyse · 28 Studien",
      "topic": "Lastbereiche (leicht, moderat, schwer) im Vergleich",
      "takeaway": "Hypertrophie gelingt mit leichten, moderaten und schweren Lasten ähnlich gut bei hoher Anstrengung; schwere Lasten sind für Maximalkraft klar überlegen und oft zeiteffizienter."
    },
    {
      "id": "parejablanco2017",
      "category": "volumen_kraft",
      "authors": "Pareja-Blanco, Rodríguez-Rosell, Sánchez-Medina, Sanchis-Moysi, Dorado, Mora-Custodio, Yáñez-García, Morales-Alamo, Pérez-Suárez, Calbet, González-Badillo",
      "year": 2017,
      "journal": "Scand J Med Sci Sports 27(7):724–735",
      "region": "Spanien",
      "level": "rct-and-review",
      "sampleInfo": "RCT (20 % vs. 40 % Velocity Loss)",
      "topic": "Geschwindigkeitsverlust im Satz (Kraft vs. Hypertrophie)",
      "takeaway": "Sätze frühzeitig bei ~20 % Geschwindigkeitsverlust zu stoppen brachte bessere Sprung- und Kraftzuwächse bei deutlich geringerer Ermüdung; ~40 % Verlust (näher am Versagen) erzeugte mehr Muskelwachstum."
    },
    {
      "id": "ralston2017",
      "category": "volumen_kraft",
      "authors": "Ralston, Kilgore, Wyatt, Baker",
      "year": 2017,
      "journal": "Sports Medicine 47(12):2585–2601",
      "region": "UK / USA",
      "level": "meta-analysis",
      "sampleInfo": "9 Studien (Wochenvolumen & Kraft)",
      "topic": "Wochenvolumen für Maximalkraft",
      "takeaway": "Moderates bis höheres Wochenvolumen (≥5–10 Sätze/Übung/Woche) übertrifft sehr niedriges Volumen (<5 Sätze) bei Kraftzuwächsen moderat, zeigt aber schneller ein Plateau als bei Hypertrophie."
    },
    {
      "id": "carvalho2022",
      "category": "volumen_kraft",
      "authors": "Carvalho, Junior, Barreira, Schoenfeld, Orazem, Barroso",
      "year": 2022,
      "journal": "Sports Medicine 52(5):1041–1053",
      "region": "Brasilien / USA",
      "level": "meta-analysis",
      "sampleInfo": "Meta-Analyse (Lastzonen)",
      "topic": "Lastzonen-Spezifität (Kraft vs. Muskelmasse)",
      "takeaway": "Hohe Lasten maximieren Kraftsteigerungen unabhängig vom Satzvolumen; für Muskelaufbau liefert der mittlere Bereich (6–15 Wdh.) das beste Verhältnis aus Reiz, Gelenkverträglichkeit und Zeit."
    },
    {
      "id": "pedrosa2022",
      "category": "biomechanik",
      "authors": "Pedrosa, Lima, Schoenfeld, Lacerda, Simões, Pereira, Diniz, Chagas",
      "year": 2022,
      "journal": "Eur J Sport Sci 22(8):1250–1260",
      "region": "Brasilien / USA",
      "level": "rct-and-review",
      "sampleInfo": "RCT (45 TN · Quadrizeps-MRT)",
      "topic": "Teilbewegungen in gedehnter Position (Lengthened Partials)",
      "takeaway": "Training im unteren, gedehnten Bewegungsbereich (lange Muskellänge) erzeugte am Beinstrecker größeres distales Quadrizeps-Wachstum als Teilbewegungen in der verkürzten Position."
    },
    {
      "id": "pedrosa2023",
      "category": "biomechanik",
      "authors": "Pedrosa, Simões, Figueiredo, Lacerda, Schoenfeld, Lima, Chagas, Diniz",
      "year": 2023,
      "journal": "J Strength Cond Res 37(6):1166–1174",
      "region": "Brasilien / USA",
      "level": "rct-and-review",
      "sampleInfo": "RCT (Bizeps / Scott-Curl)",
      "topic": "Gedehnte Endposition beim Bizeps-Training",
      "takeaway": "An der Scott-Bank (Preacher Curl) führte betontes Training im unteren, gestreckten Abschnitt zu stärkerem Wachstum des unteren Bizeps als Training nur im oberen, verkürzten Abschnitt."
    },
    {
      "id": "haugen2023",
      "category": "biomechanik",
      "authors": "Haugen, Vårvik, Larsen, Haugen, van den Tillaar, Bjørnsen",
      "year": 2023,
      "journal": "BMC Sports Sci Med Rehabil 15:103",
      "region": "Norwegen",
      "level": "meta-analysis",
      "sampleInfo": "13 Studien · Meta-Analyse",
      "topic": "Freie Gewichte vs. Maschinen für Kraft & Muskelaufbau",
      "takeaway": "Freie Gewichte und geführte Maschinen erzeugen bei gleichem Einsatz nahezu identischen Muskelaufbau; Kraftzuwächse sind jeweils in der trainierten Modalität am größten – eine Kombination nutzt beide Vorteile."
    },
    {
      "id": "schoenfeld2018focus",
      "category": "biomechanik",
      "authors": "Schoenfeld, Vigotsky, Contreras, Golden, Alto, Larson, Winkelman, Paoli",
      "year": 2018,
      "journal": "Eur J Sport Sci 18(5):705–712",
      "region": "USA / Italien",
      "level": "rct-and-review",
      "sampleInfo": "8-Wo. RCT (Ultraschall)",
      "topic": "Mind-Muscle-Connection (interner vs. externer Fokus)",
      "takeaway": "Bewusstes Ansteuern des Zielmuskels (interner Fokus) verdoppelte bei isolierten Bizeps-Curls das Wachstum gegenüber reinem Gewichtsbewegen; bei schweren Grundübungen bleibt externer Fokus für Kraft überlegen."
    },
    {
      "id": "afonso2021",
      "category": "biomechanik",
      "authors": "Afonso, Ramirez-Campillo, Moscão, Rocha, Zacca, Martins, Milheiro, Ferreira, Sarmento, Clemente",
      "year": 2021,
      "journal": "Healthcare 9(4):427 (Meta-Analyse)",
      "region": "Portugal / Chile",
      "level": "meta-analysis",
      "sampleInfo": "11 RCTs · 452 TN",
      "topic": "Krafttraining über volle ROM als Beweglichkeitstraining",
      "takeaway": "Krafttraining über die volle Bewegungsamplitude verbessert die Gelenkbeweglichkeit genauso effektiv wie klassisches Dehnen – saubere Tiefe spart zusätzliches Stretching."
    },
    {
      "id": "liao2022",
      "category": "biomechanik",
      "authors": "Liao, Nassis, Bishop, Yang, Bian, Li",
      "year": 2022,
      "journal": "Sports Medicine 52(2):301–318",
      "region": "China / UK / Dänemark",
      "level": "meta-analysis",
      "sampleInfo": "Meta-Analyse (Unilateral vs. Bilateral)",
      "topic": "Einbeiniges vs. beidbeiniges Krafttraining",
      "takeaway": "Beidbeiniges Training maximiert bilaterale Kraft, während einbeinige Übungen (Split Squats, Step-Ups) stärkere Überträge auf einbeinige Sprünge, Richtungswechsel und Asymmetrie-Ausgleich liefern."
    },
    {
      "id": "schoenfeld2020var",
      "category": "biomechanik",
      "authors": "Kassiano, Nunes, Costa, Ribeiro, Schoenfeld, Cyrino",
      "year": 2022,
      "journal": "J Strength Cond Res 36(6):1748–1756",
      "region": "Brasilien / USA",
      "level": "systematic-review",
      "sampleInfo": "Systemat. Review (Übungsvariation)",
      "topic": "Gezielte Übungsvariation für regionale Hypertrophie",
      "takeaway": "Unterschiedliche Winkel (z. B. Flach- + Schrägbank, stehende + sitzende Wade, horizontales + vertikales Ziehen) reizen verschiedene Muskelanteile; zu häufiges planloses Wechseln bremst dagegen die Kraftprogression."
    },
    {
      "id": "prestes2019",
      "category": "pausen_tempo",
      "authors": "Prestes, Tibana, de Araujo Sousa, da Cunha Nascimento, Rocha de Oliveira, Camarço, Frade de Sousa, Willardson",
      "year": 2019,
      "journal": "J Strength Cond Res 33(Suppl 1):S113–S121",
      "region": "Brasilien / USA",
      "level": "rct-and-review",
      "sampleInfo": "6-Wo. RCT (trainierte Athleten)",
      "topic": "Rest-Pause-Training (kurze Cluster-Pausen)",
      "takeaway": "Rest-Pause-Sätze (20 Sek. Kurzpause bis zur Ziel-Gesamtwdh.) führten in kürzerer Trainingszeit zu vergleichbarer Kraft und teils höherer Oberschenkel-Hypertrophie als klassische Sätze."
    },
    {
      "id": "lixandrao2018",
      "category": "pausen_tempo",
      "authors": "Lixandrão, Ugrinowitsch, Berton, Vechin, Conceição, Damas, Libardi, Roschel",
      "year": 2018,
      "journal": "Sports Medicine 48(2):361–378",
      "region": "Brasilien",
      "level": "meta-analysis",
      "sampleInfo": "Meta-Analyse (BFR vs. High-Load)",
      "topic": "Gelenkschonendes Training mit leichten Lasten (BFR)",
      "takeaway": "Training mit sehr leichten Lasten (20–30 % 1RM) unter kontrollierter Blutflussrestriktion erzielt ähnliche Muskelzuwächse wie schweres Training bei minimaler Gelenklast – hilfreich in Reha-Phasen."
    },
    {
      "id": "behm2016",
      "category": "pausen_tempo",
      "authors": "Behm, Blazevich, Kay, McHugh",
      "year": 2016,
      "journal": "Appl Physiol Nutr Metab 41(1):1–11",
      "region": "Kanada / Australien / UK / USA",
      "level": "systematic-review",
      "sampleInfo": "Großes Review (>120 Studien)",
      "topic": "Statisches vs. dynamisches Dehnen vor dem Krafttraining",
      "takeaway": "Langes statisches Dehnen (>60 Sek./Muskel) direkt vor schweren Sätzen reduziert kurzfristig Kraft und Sprungkraft um ~3–5 %; dynamisches Mobilisieren und Aufwärmsätze sind klar überlegen."
    },
    {
      "id": "lauersen2014",
      "category": "erholung_sport",
      "authors": "Lauersen, Bertelsen, Andersen",
      "year": 2014,
      "journal": "Br J Sports Med 48(11):871–877",
      "region": "Dänemark",
      "level": "meta-analysis",
      "sampleInfo": "25 RCTs · 26.610 Teilnehmende",
      "topic": "Krafttraining als effektivste Verletzungsprävention",
      "takeaway": "Strukturiertes Krafttraining senkte Sportverletzungen auf unter ein Drittel und halbierte Überlastungsschäden (~−50 %) – deutlich wirksamer als reines Dehnen."
    },
    {
      "id": "lauersen2018",
      "category": "erholung_sport",
      "authors": "Lauersen, Andersen, Andersen",
      "year": 2018,
      "journal": "Br J Sports Med 52(24):1557–1563",
      "region": "Dänemark",
      "level": "meta-analysis",
      "sampleInfo": "6 RCTs · 7.738 Athleten",
      "topic": "Dosis-Wirkung von Krafttraining gegen Sportverletzungen",
      "takeaway": "Eine schrittweise Steigerung von Kraftvolumen und -intensität reduzierte das Verletzungsrisiko im Sport um ca. 66 % – kontinuierliche Progression schützt Sehnen und Gelenke messbar."
    },
    {
      "id": "bohm2015",
      "category": "erholung_sport",
      "authors": "Bohm, Mersmann, Arampatzis",
      "year": 2015,
      "journal": "Sports Medicine - Open 1:7",
      "region": "Deutschland",
      "level": "systematic-review",
      "sampleInfo": "27 Interventionsstudien",
      "topic": "Sehnen-Anpassung (Belastbarkeit & Steifigkeit)",
      "takeaway": "Sehnen passen sich langsamer an als Muskeln: Für echte Sehnenstärkung braucht es hohe mechanische Spannung (≥70 % 1RM) und kontinuierliches Training über mindestens 12 Wochen."
    },
    {
      "id": "markovic2007",
      "category": "erholung_sport",
      "authors": "Markovic",
      "year": 2007,
      "journal": "Br J Sports Med 41(6):349–355",
      "region": "Kroatien",
      "level": "meta-analysis",
      "sampleInfo": "26 Studien · 1.024 TN",
      "topic": "Plyometrie & vertikale Sprungkraft",
      "takeaway": "Gezieltes Sprung-/Plyometrietraining steigert die vertikale Sprunghöhe im Schnitt um 4,7–8,7 % und ergänzt maximales Beinkrafttraining optimal für Ballsportarten."
    },
    {
      "id": "roberts2015cwi",
      "category": "erholung_sport",
      "authors": "Roberts, Raastad, Markworth, Figueiredo, Egner, Shield, Cameron-Smith, Coombes, Peake",
      "year": 2015,
      "journal": "J Physiol 593(18):4285–4301",
      "region": "Australien / Norwegen / Neuseeland",
      "level": "rct-and-review",
      "sampleInfo": "12-Wo. RCT + Muskelbiopsie",
      "topic": "Eisbäder nach Krafttraining bremsen Muskelaufbau",
      "takeaway": "Regelmäßige Kältebäder (Cold Water Immersion) unmittelbar nach Krafttraining dämpften langfristige Muskel- und Kraftzuwächse signifikant – Kälte daher nur in Turnierphasen, nicht nach normalen Hypertrophie-Einheiten."
    },
    {
      "id": "stults2014",
      "category": "erholung_sport",
      "authors": "Stults-Kolehmainen, Bartholomew, Sinha",
      "year": 2014,
      "journal": "J Strength Cond Res 28(7):2007–2017",
      "region": "USA",
      "level": "rct-and-review",
      "sampleInfo": "Beobachtungs-/Interventionsstudie",
      "topic": "Chronischer Alltagsstress & Regenerationsdauer",
      "takeaway": "Hoher psychischer Alltagsstress verlangsamt die muskuläre Erholung nach hartem Krafttraining deutlich (bis >96 h) – in stressigen Wochen Volumen bewusst etwas drosseln."
    },
    {
      "id": "dupuy2018",
      "category": "erholung_sport",
      "authors": "Dupuy, Douzi, Theurot, Bosquet, Dugué",
      "year": 2018,
      "journal": "Front Physiol 9:403",
      "region": "Frankreich",
      "level": "meta-analysis",
      "sampleInfo": "99 Studien · Meta-Analyse",
      "topic": "Evidenzbasierte Regenerationsmethoden",
      "takeaway": "Schlaf, lockere aktive Erholung, Massage und Kompression reduzieren wahrgenommenen Muskelkater (DOMS) und Erschöpfung am zuverlässigsten."
    },
    {
      "id": "schoenfeld2018prot",
      "category": "ernaehrung_supps",
      "authors": "Schoenfeld, Aragon",
      "year": 2018,
      "journal": "J Int Soc Sports Nutr 15:10",
      "region": "USA",
      "level": "systematic-review",
      "sampleInfo": "Evidenz-Review (Protein-Verteilung)",
      "topic": "Proteinmenge pro Mahlzeit (~0,4 g/kg)",
      "takeaway": "Um den Tagesbedarf optimal auszunutzen, empfiehlt sich eine gleichmäßige Verteilung von ca. 0,4 g Protein/kg pro Mahlzeit über 3–4 Mahlzeiten (typisch ~25–45 g je Portion)."
    },
    {
      "id": "kreider2017",
      "category": "ernaehrung_supps",
      "authors": "Kreider, Kalman, Antonio, Ziegenfuss, Wildman, Collins, Candow, Kleiner, Almada, Lopez",
      "year": 2017,
      "journal": "J Int Soc Sports Nutr 14:18",
      "region": "USA / Kanada",
      "level": "expert-consensus",
      "sampleInfo": "ISSN Position Stand",
      "topic": "Kreatin-Monohydrat (3–5 g/Tag)",
      "takeaway": "Kreatin-Monohydrat (3–5 g täglich, ohne zwingende Ladephase) ist das bestuntersuchte sichere Supplement: steigert Kraftleistung, Trainingsvolumen und fettfreie Masse konsistent."
    },
    {
      "id": "burke2023",
      "category": "ernaehrung_supps",
      "authors": "Burke, Piñero, Coleman, Mohan, Sapuppo, Augustin, Aragon, Candow, Forbes, Swinton, Schoenfeld",
      "year": 2023,
      "journal": "Nutrients 15(9):2116",
      "region": "USA / Kanada / UK",
      "level": "meta-analysis",
      "sampleInfo": "10 RCTs (direkte Muskelmessungen)",
      "topic": "Kreatin & direkte Muskelhypertrophie",
      "takeaway": "Kombiniert mit Krafttraining führte Kreatin-Supplementierung zu einem kleinen, aber konsistenten direkten Zusatzeffekt auf die Muskelquerschnittsfläche von Ober- und Unterkörper."
    },
    {
      "id": "grgic2020caf",
      "category": "ernaehrung_supps",
      "authors": "Grgic, Grgic, Pickering, Schoenfeld, Bishop, Pedisic",
      "year": 2020,
      "journal": "Br J Sports Med 54(11):681–688",
      "region": "Australien / Kroatien / UK / USA",
      "level": "meta-analysis",
      "sampleInfo": "Umbrella Review · 21 Meta-Analysen",
      "topic": "Koffein vor dem Training (3–6 mg/kg)",
      "takeaway": "3–6 mg Koffein/kg etwa 45–60 Min. vor dem Training verbessern Maximalkraft, Kraftausdauer und Sprungkraft messbar – bei spätem Training jedoch auf den Schlaf achten."
    },
    {
      "id": "henselmans2022",
      "category": "ernaehrung_supps",
      "authors": "Henselmans, Bjørnsen, Hedderman, Vårvik",
      "year": 2022,
      "journal": "Nutrients 14(4):856",
      "region": "Niederlande / Norwegen",
      "level": "systematic-review",
      "sampleInfo": "49 Studien · Systemat. Review",
      "topic": "Kohlenhydrate rund ums Krafttraining",
      "takeaway": "Bei typischen Einheiten (<45–60 Min., ≤10 Sätze/Muskel) reicht eine normale Mischkost; bei langen Einheiten (>60 Min., hohes Volumen) oder nüchternem Training stabilisieren Kohlenhydrate die Satzleistung."
    },
    {
      "id": "slater2019",
      "category": "ernaehrung_supps",
      "authors": "Slater, Dieter, Marsh, Helms, Shaw, Iraki",
      "year": 2019,
      "journal": "Front Nutr 6:131",
      "region": "Australien / Neuseeland / USA / Norwegen",
      "level": "systematic-review",
      "sampleInfo": "Evidenz-Review (Energieüberschuss)",
      "topic": "Moderater Kalorienüberschuss für Muskelaufbau",
      "takeaway": "Ein moderater Energieüberschuss (~200–350 kcal/Tag) unterstützt den Muskelaufbau optimal, ohne unnötig viel Körperfett anzusetzen – extreme Überschüsse beschleunigen den Aufbau bei Trainierten kaum."
    },
    {
      "id": "murphy2022",
      "category": "ernaehrung_supps",
      "authors": "Murphy, Koehler",
      "year": 2022,
      "journal": "Scand J Med Sci Sports 32(1):4–17",
      "region": "Deutschland (TU München)",
      "level": "meta-analysis",
      "sampleInfo": "59 Studien · Meta-Analyse",
      "topic": "Kaloriendefizit & Muskelerhalt",
      "takeaway": "Ein tägliches Energiedefizit von >500 kcal/Tag beeinträchtigt den Aufbau bzw. Erhalt fettfreier Muskelmasse deutlich – moderates Defizit + ausreichend Protein + Krafttraining schützen die Muskulatur."
    },
    {
      "id": "hubal2005",
      "category": "profil_demografie",
      "authors": "Hubal, Gordish-Dressman, Thompson, Price, Hoffman, Angelopoulos, Gordon, Moyna, Pescatello, Visich, Zoeller, Seip, Clarkson",
      "year": 2005,
      "journal": "Med Sci Sports Exerc 37(6):964–972",
      "region": "USA / Irland",
      "level": "rct-and-review",
      "sampleInfo": "FAMuSS-Studie · 585 Teilnehmende",
      "topic": "Individuelle Anpassungsunterschiede (Responder)",
      "takeaway": "Menschen reagieren individuell unterschiedlich schnell auf identisches Training – langfristiges eigenes Logging und schrittweise Volumenanpassung schlagen jedes starre Standardprogramm."
    },
    {
      "id": "westcott2012",
      "category": "profil_demografie",
      "authors": "Westcott",
      "year": 2012,
      "journal": "Curr Sports Med Rep 11(4):209–216",
      "region": "USA",
      "level": "systematic-review",
      "sampleInfo": "Klinisches Übersichtsreview",
      "topic": "Gesundheitseffekte von regelmäßigem Krafttraining",
      "takeaway": "Bereits 2–3 Krafteinheiten/Woche erhöhen Ruheumsatz, Insulinsensitivität und Knochendichte, senken Ruheblutdruck und beugen Rückenschmerzen sowie altersbedingtem Muskelverlust vor."
    },
    {
      "id": "lally2010",
      "category": "gewohnheit_streak",
      "authors": "Lally, van Jaarsveld, Potts, Wardle",
      "year": 2010,
      "journal": "Eur J Soc Psychol 40(6):998–1009",
      "region": "UK (UCL London)",
      "level": "rct-and-review",
      "sampleInfo": "96 TN · 12-Wo. Gewohnheitsstudie",
      "topic": "Wie Trainings-Gewohnheiten entstehen (~66 Tage)",
      "takeaway": "Im Schnitt dauert es ~66 Tage (ca. 8–10 Wochen), bis eine Routine automatisch läuft. Entscheidend: Ein einzelner verpasster Termin zerstört die Gewohnheit NICHT – wichtig ist das sofortige Weiterdranbleiben."
    },
    {
      "id": "gardner2012",
      "category": "gewohnheit_streak",
      "authors": "Gardner, Lally, Wardle",
      "year": 2012,
      "journal": "Br J Gen Pract 62(605):664–666",
      "region": "UK",
      "level": "systematic-review",
      "sampleInfo": "Verhaltenspsycholog. Review",
      "topic": "Feste Auslöser & Wochentage stärken Konstanz",
      "takeaway": "Wiederkehrende feste Zeitfenster und Wochentage (Kontext-Cues) verankern Training nachhaltig im Alltag, sodass man deutlich weniger Willenskraft zum Loslegen braucht."
    },
    {
      "id": "rhodes2013",
      "category": "gewohnheit_streak",
      "authors": "Rhodes, de Bruijn",
      "year": 2013,
      "journal": "Health Psychol Rev 7(Suppl 1):S27–S42",
      "region": "Kanada / Niederlande",
      "level": "meta-analysis",
      "sampleInfo": "Meta-Analyse (Intention-Behavior-Gap)",
      "topic": "Von der Absicht zur Umsetzung (Planung & Tracking)",
      "takeaway": "Gute Vorsätze allein reichen selten: Konkrete Wochenpläne, Selbst-Tracking und sichtbarer Fortschritt schließen die Lücke zwischen Trainingsabsicht und tatsächlicher Umsetzung am wirksamsten."
    },
    {
      "id": "mazeas2022",
      "category": "gewohnheit_streak",
      "authors": "Mazeas, Duclos, Pereira, Chalabaev",
      "year": 2022,
      "journal": "J Med Internet Res 24(1):e27636",
      "region": "Frankreich",
      "level": "meta-analysis",
      "sampleInfo": "16 RCTs · 2.407 Teilnehmende",
      "topic": "Gamification, Streaks & Badges für Trainingskonstanz",
      "takeaway": "App-Elemente wie sichtbare Serien (Streaks), Meilensteine und Badges erhöhen die langfristige Trainings-Adhärenz signifikant – besonders wenn das Wochenziel realistisch bleibt."
    }
  ],
  "userPersonalization": {
    "ageBrackets": {
      "under_20": {
        "label": "Unter 20 Jahre",
        "minAge": 12,
        "maxAge": 19,
        "volumeFactor": 0.92,
        "restFactor": 1.0,
        "minRirFloor": 2,
        "warmupNote": "Saubere Technik und kontrollierte Ausführung vor Maximalgewichten (mind. 2 RIR).",
        "evidenceLevel": "systematic-review",
        "rationale": "Im Jugend-/Spätjugendalter bringen saubere Bewegungsmuster und submaximale Lasten (2–3 RIR) hohe Anpassungen bei minimalem Überlastungsrisiko."
      },
      "20_39": {
        "label": "20–39 Jahre",
        "minAge": 20,
        "maxAge": 39,
        "volumeFactor": 1.0,
        "restFactor": 1.0,
        "minRirFloor": 1,
        "warmupNote": "1–2 gezielte Aufwärmsätze bei den ersten Grundübungen reichen meist aus.",
        "evidenceLevel": "meta-analysis",
        "rationale": "Referenzbereich für Standard-Volumen-Landmarks (MV/MEV/MAV/MRV) und Regenerationszeiten."
      },
      "40_54": {
        "label": "40–54 Jahre",
        "minAge": 40,
        "maxAge": 54,
        "volumeFactor": 0.92,
        "restFactor": 1.05,
        "minRirFloor": 1,
        "warmupNote": "2–3 progressive Aufwärmsätze einplanen; kontrollierte Exzentrik schützt Sehnen und Gelenke.",
        "evidenceLevel": "systematic-review",
        "rationale": "Sehnen- und Bindegewebsregeneration verläuft ab ~40 oft etwas langsamer; leicht reduziertes MRV und konstante Technik (1–3 RIR statt dauerhaftem Muskelversagen) halten die Kontinuität hoch."
      },
      "55_plus": {
        "label": "55+ Jahre",
        "minAge": 55,
        "maxAge": 120,
        "volumeFactor": 0.85,
        "restFactor": 1.1,
        "minRirFloor": 2,
        "warmupNote": "Gründliches Aufwärmen, volle Gelenkkontrolle und zügige konzentrische Phase für Muskelerhalt & Knochendichte.",
        "evidenceLevel": "systematic-review",
        "rationale": "Krafttraining wirkt altersbedingtem Muskel- und Knochendichteverlust hochwirksam entgegen (Fragala et al. 2019); moderateres Volumen bei hoher Satzqualität (2–3 RIR) und längerer Regeneration ist optimal."
      }
    },
    "sexProfiles": {
      "female": {
        "label": "Weiblich",
        "restFactor": 0.88,
        "upperIncrementKg": 1.25,
        "lowerIncrementKg": 2.5,
        "evidenceLevel": "meta-analysis",
        "rationale": "Relative Muskel- und Kraftzuwächse sind geschlechtsübergreifend vergleichbar (Roberts et al. 2020). Im Schnitt zeigt sich bei submaximalen Lasten eine etwas höhere Ermüdungsresistenz (oft ~10–15 % kürzere Satzpausen möglich) sowie Vorteil durch feinere Gewichtssteigerungen im Oberkörper."
      },
      "male": {
        "label": "Männlich",
        "restFactor": 1.0,
        "upperIncrementKg": 2.5,
        "lowerIncrementKg": 5.0,
        "evidenceLevel": "meta-analysis",
        "rationale": "Standard-Pausenzeiten und übliche Gewichtssteigerungen bei höheren absoluten Oberkörperlasten (bei kleinen Isolationen dennoch feiner steigern)."
      },
      "neutral": {
        "label": "Keine Angabe / Neutral",
        "restFactor": 1.0,
        "upperIncrementKg": 2.5,
        "lowerIncrementKg": 2.5,
        "evidenceLevel": "meta-analysis",
        "rationale": "Neutrale Standard-Parameter; Gewichtsschritte richten sich primär nach Übungskategorie und absoluter Last."
      }
    },
    "recoveryProfiles": {
      "high": {
        "label": "Sehr gut (≥7,5 h Schlaf, wenig Stress)",
        "volumeFactor": 1.05,
        "rirOffset": 0,
        "evidenceLevel": "systematic-review",
        "rationale": "Gute Schlafdauer und niedriger Alltagsstress stützen eine etwas höhere Volumen-Toleranz."
      },
      "normal": {
        "label": "Normal (6,5–7,5 h Schlaf)",
        "volumeFactor": 1.0,
        "rirOffset": 0,
        "evidenceLevel": "systematic-review",
        "rationale": "Ausgeglichene Regenerationsbasis für Standard-Volumenempfehlungen."
      },
      "limited": {
        "label": "Eingeschränkt (<6,5 h Schlaf / hoher Stress)",
        "volumeFactor": 0.85,
        "rirOffset": 1,
        "evidenceLevel": "systematic-review",
        "rationale": "Schlafmangel und chronischer Alltagsstress reduzieren die maximale Erholungskapazität (MRV) spürbar (Knowles et al. 2018; Stults-Kolehmainen & Sinha 2014). Kompakteres Volumen und 1 RIR mehr Reserve verhindern Übertraining."
      }
    },
    "focusPresets": {
      "balanced": {
        "label": "Ausgeglichen (ganzer Körper)",
        "boostMuscles": [],
        "extraSetsPerWeek": 0
      },
      "upper_back": {
        "label": "Rücken & Haltung",
        "boostMuscles": [
          "lat",
          "oberer_ruecken",
          "hintere_schulter"
        ],
        "extraSetsPerWeek": 2
      },
      "chest_arms": {
        "label": "Brust & Arme",
        "boostMuscles": [
          "brust",
          "bizeps",
          "trizeps"
        ],
        "extraSetsPerWeek": 2
      },
      "legs_glutes": {
        "label": "Beine & Glutes",
        "boostMuscles": [
          "glutes",
          "quadrizeps",
          "beinbeuger"
        ],
        "extraSetsPerWeek": 2
      },
      "shoulders": {
        "label": "Schultern & V-Form",
        "boostMuscles": [
          "seitliche_schulter",
          "hintere_schulter",
          "lat"
        ],
        "extraSetsPerWeek": 2
      }
    },
    "bodyweightFactors": {
      "pushups": 0.65,
      "dips_chest": 1.0,
      "pullups": 1.0,
      "chinups": 1.0,
      "hanging_leg_raise": 0.35,
      "nordic_hamstring": 0.7,
      "reverse_nordic": 0.65,
      "hyperextension_45": 0.5,
      "single_leg_calf_raise_bw": 1.0,
      "default": 0.7
    },
    "heightBiomechanics": {
      "tallThresholdCm": 188,
      "tallNote": "Bei größerer Körpergröße (≥188 cm) erschweren längere Oberschenkel- und Armhebel tiefe freie Kniebeugen oft mechanisch – Fersenerhöhung, Hack Squat/Beinpresse oder brustgestütztes Rudern helfen enorm.",
      "compactThresholdCm": 165,
      "compactNote": "Kompaktere Hebel begünstigen oft eine tiefe, stabile Position bei Grundübungen – achte bei Maschinen auf korrekt eingestellte Sitz- und Drehpunkthöhen."
    }
  },
  "tempoGuidelines": {
    "hypertrophie": {
      "eccentricSec": [
        2,
        3
      ],
      "bottomPauseSec": [
        0,
        1
      ],
      "concentric": "zügig & kontrolliert (~1 Sek.)",
      "summary": "2–3 Sek. kontrolliert absenken, 0–1 Sek. Pause in der Dehnung, ~1 Sek. zügig heben",
      "evidenceLevel": "systematic-review",
      "refId": "wilk2021"
    },
    "kraft": {
      "eccentricSec": [
        2,
        3
      ],
      "bottomPauseSec": [
        0,
        1
      ],
      "concentric": "maximal explosiv (hohe Beschleunigungsabsicht)",
      "summary": "2–3 Sek. kontrolliert absenken, maximal explosiv nach oben drücken/ziehen",
      "evidenceLevel": "systematic-review",
      "refId": "wilk2021"
    },
    "athletik": {
      "eccentricSec": [
        2,
        2
      ],
      "bottomPauseSec": [
        0,
        0
      ],
      "concentric": "maximal explosiv (RFD-Fokus)",
      "summary": "2 Sek. kontrolliert bremsen, sofort explosiv beschleunigen",
      "evidenceLevel": "systematic-review",
      "refId": "wilk2021"
    },
    "zeiteffizient": {
      "eccentricSec": [
        2,
        3
      ],
      "bottomPauseSec": [
        0,
        1
      ],
      "concentric": "zügig (~1 Sek.)",
      "summary": "2 Sek. runter, zügig hoch – voller Bewegungsweg ohne Schwung",
      "evidenceLevel": "systematic-review",
      "refId": "iversen2021"
    }
  },
  "warmupProtocol": {
    "standard": [
      {
        "pct": 0.5,
        "reps": 6,
        "label": "Leicht (Technik)"
      },
      {
        "pct": 0.7,
        "reps": 3,
        "label": "Mittel"
      },
      {
        "pct": 0.85,
        "reps": 2,
        "label": "Potenzierung"
      }
    ],
    "age40Plus": [
      {
        "pct": 0.4,
        "reps": 8,
        "label": "Mobilisation"
      },
      {
        "pct": 0.6,
        "reps": 5,
        "label": "Leicht"
      },
      {
        "pct": 0.75,
        "reps": 3,
        "label": "Mittel"
      },
      {
        "pct": 0.88,
        "reps": 1,
        "label": "Ziel-Vorbereitung"
      }
    ],
    "evidenceLevel": "systematic-review",
    "rationale": "Übungsspezifisches Aufwärmen mit ansteigenden Lasten bereitet Gelenke und Nervensystem optimal vor, ohne Zeit durch langes Ausdauer- oder statisches Dehnen zu verlieren (Iversen et al. 2021)."
  },
  "deloadAndPeriodization": {
    "deloadTriggerWeeks": 6,
    "deloadTriggerStagnatingExercises": 2,
    "deloadVolumeReductionPct": [
      35,
      50
    ],
    "deloadLoadReductionPct": [
      10,
      15
    ],
    "deloadRirTarget": [
      3,
      4
    ],
    "deloadEvidenceLevel": "expert-consensus",
    "deloadRationale": "Der internationale Delphi-Konsens (Bell et al. 2023, Sports Medicine - Open) definiert Deloading als gezielte Entlastungswoche (ca. −35–50 % Sätze oder −10–15 % Last bei 3–4 RIR) nach 4–8 harten Wochen oder bei gehäufter Stagnation, um Ermüdung abzubauen und neue Leistungszuwächse vorzubereiten.",
    "periodizationEvidenceLevel": "meta-analysis",
    "periodizationRationale": "Bei gleichem Wochenvolumen steigert periodisiertes Training (besonders wellenförmig / DUP) die Maximalkraft signifikant stärker als starre Wiederholungsschemata (ES 0,31; Moesgaard et al. 2022), während Muskelaufbau primär vom Gesamtvolumen abhängt."
  },
  "concurrentTraining": {
    "sameDayMinSeparationHours": 3,
    "hypertrophyInterferenceSmd": -0.01,
    "maxStrengthInterferenceSmd": -0.06,
    "explosivePowerInterferenceSmd": -0.28,
    "evidenceLevel": "meta-analysis",
    "rationale": "Meta-Analyse über 43 Studien (1.090 TN; Schumann et al. 2022, Sports Medicine): Zusatzsport/Ausdauer bremst Hypertrophie (−0,01) und Maximalkraft (−0,06) kaum, wohl aber Explosivkraft (−0,28) – v. a. in derselben Einheit. Getrennte Tage (oder ≥3 h Abstand + Kohlenhydrate) erhalten die Leistung."
  },
  "timeSavingMethods": {
    "minEffectiveSetsPerWeek": 4,
    "supersetPairs": [
      [
        "Brust",
        "Rücken / Lat"
      ],
      [
        "Bizeps",
        "Trizeps"
      ],
      [
        "Oberschenkel / Glutes",
        "Beinbeuger"
      ],
      [
        "Vordere / Seitl. Schulter",
        "Hintere Schulter"
      ]
    ],
    "dropSetTimeSavingsPct": [
      50,
      67
    ],
    "evidenceLevel": "meta-analysis",
    "rationale": "Antagonisten-Supersätze (z. B. Bizeps/Trizeps oder Brust/Rücken) und Drop-Sets bei Isolationen halbieren die Trainingszeit bei vergleichbarer Muskelhypertrophie (Iversen et al. 2021; Sødal et al. 2023). Schon ≥4 harte Sätze/Muskel/Woche sichern solide Grundanpassungen."
  },
  "stretchMediatedChecks": {
    "tricepsOverhead": {
      "refId": "maeo2023",
      "evidenceLevel": "rct-and-review",
      "title": "Trizeps-Dehnungspotenzial: Überkopf-Variante ergänzen",
      "text": "Dein Plan nutzt aktuell nur neutrale Pushdowns. In einer 12-Wochen-Studie (Maeo et al. 2023, Eur J Sport Sci) führte Überkopf-Trizepsdrücken zu ~1,4× mehr Gesamt- und 1,5× mehr Wachstum des langen Trizepskopfes (+28,5 % vs. +19,6 %) als neutrale Pushdowns."
    },
    "seatedLegCurl": {
      "refId": "maeo2021",
      "evidenceLevel": "rct-and-review",
      "title": "Beinbeuger-Dehnung: Sitzend statt liegend prüfen",
      "text": "Sitzende Beinbeuger dehnen die zweigelenkigen Hamstrings über die gebeugte Hüfte deutlich stärker vor und brachten in einer 12-Wochen-Studie ~1,5× mehr Muskelwachstum (+14 % vs. +9 %; Maeo et al. 2021, MSSE)."
    },
    "standingCalfStretch": {
      "refId": "kassiano2023",
      "evidenceLevel": "rct-and-review",
      "title": "Waden-Dehnung: Kniegestreckte Variante für Gastrocnemius",
      "text": "Wadenheben mit gestrecktem Knie und deutlicher Betonung der unteren Dehnposition (volle Dorsalflexion) stimuliert den großen Gastrocnemius signifikant stärker als rein sitzendes Wadenheben (Kassiano et al. 2023)."
    }
  },
  "nutritionAndRecovery": {
    "proteinGPerKg": {
      "minOptimal": 1.6,
      "upperMargin": 2.2,
      "age50PlusBonus": 0.2,
      "perMealG": [
        25,
        45
      ],
      "evidenceLevel": "meta-analysis",
      "refId": "morton2018",
      "rationale": "Meta-Regression (Morton et al. 2018, BJSM): ~1,6 g Protein/kg/Tag decken im Schnitt den Haupteffekt für Muskel- und Kraftzuwachs; bis ~2,2 g/kg bieten Spielraum bei hohem Volumen, Kaloriendefizit oder ab ~50 Jahren (anabole Resistenz). Gesamttagesmenge zählt mehr als exaktes Timing."
    },
    "sleepHours": {
      "recommendedMin": 7.0,
      "recommendedMax": 9.0,
      "criticalBelow": 6.5,
      "evidenceLevel": "systematic-review",
      "refId": "knowles2018",
      "rationale": "Unter 6,5 h Schlaf sinken Kraftleistung, Trainingsvolumen und Erholungskapazität spürbar (Knowles et al. 2018)."
    },
    "injuryPrevention": {
      "hamstringNordicRefId": "vandyk2019",
      "hamstringReductionPct": 51,
      "rationale": "Exzentrisches Hamstring-Training (v. a. Nordic Hamstring Curls) halbiert Hamstring-Verletzungen im Sprint- und Ballsport (−51 % über 8.459 Athleten; van Dyk et al. 2019, BJSM)."
    }
  },
  "ergogenicsAndRecovery": {
    "creatine": {
      "doseGPerDay": [
        3,
        5
      ],
      "refId": "kreider2017",
      "summary": "Kreatin-Monohydrat: 3–5 g täglich (keine Ladephase nötig) – bestbelegtes Supplement für Kraft, Volumen & fettfreie Masse (Kreider et al. 2017; Burke et al. 2023)."
    },
    "caffeine": {
      "doseMgPerKg": [
        3,
        6
      ],
      "timingMinBefore": [
        45,
        60
      ],
      "refId": "grgic2020caf",
      "summary": "Koffein: 3–6 mg/kg ca. 45–60 Min. vor dem Training steigert Kraft & Sprungkraft (Grgic et al. 2020); abends meiden, um den Schlaf nicht zu stören."
    },
    "coldWaterWarning": {
      "refId": "roberts2015cwi",
      "summary": "Kein Eisbad direkt nach Hypertrophie-Krafttraining – Kälte dämpft langfristig Muskel- und Kraftanpassung (Roberts et al. 2015)."
    },
    "stretchingNote": {
      "refId": "behm2016",
      "summary": "Kein langes statisches Dehnen (>60 Sek.) direkt vor schweren Sätzen (Behm et al. 2016); Krafttraining über volle ROM verbessert Beweglichkeit direkt mit (Afonso et al. 2021)."
    }
  },
  "streakSystem": {
    "jokerMinPriorStreakWeeks": 3,
    "jokerCooldownWeeks": 4,
    "evidenceRefs": [
      "lally2010",
      "mazeas2022",
      "gardner2012"
    ],
    "tiers": [
      {
        "minWeeks": 0,
        "id": "starter",
        "icon": "🌱",
        "label": "Startbereit",
        "desc": "Schließe dein erstes Wochenziel ab"
      },
      {
        "minWeeks": 1,
        "id": "spark",
        "icon": "🔥",
        "label": "Am Ball",
        "desc": "1+ Woche in Folge im Ziel"
      },
      {
        "minWeeks": 4,
        "id": "consistent",
        "icon": "⚡",
        "label": "Konstant",
        "desc": "1 voller Monat drangeblieben"
      },
      {
        "minWeeks": 8,
        "id": "habit",
        "icon": "🛡️",
        "label": "Gewohnheit",
        "desc": "~66 Tage – Routine verankert (Lally et al. 2010)"
      },
      {
        "minWeeks": 12,
        "id": "unstoppable",
        "icon": "🏆",
        "label": "Unaufhaltsam",
        "desc": "1 ganzes Quartal konstant"
      },
      {
        "minWeeks": 26,
        "id": "iron",
        "icon": "💎",
        "label": "Eisenhart",
        "desc": "Ein halbes Jahr drangeblieben"
      },
      {
        "minWeeks": 52,
        "id": "legend",
        "icon": "👑",
        "label": "Legende",
        "desc": "52+ Wochen – echtes Vorbild"
      }
    ],
    "milestones": [
      {
        "id": "first_log",
        "type": "logs",
        "target": 1,
        "icon": "🎯",
        "label": "Erste Einheit"
      },
      {
        "id": "logs_10",
        "type": "logs",
        "target": 10,
        "icon": "💪",
        "label": "10 Einheiten"
      },
      {
        "id": "logs_25",
        "type": "logs",
        "target": 25,
        "icon": "🔥",
        "label": "25 Einheiten"
      },
      {
        "id": "logs_50",
        "type": "logs",
        "target": 50,
        "icon": "🏅",
        "label": "50 Einheiten"
      },
      {
        "id": "logs_100",
        "type": "logs",
        "target": 100,
        "icon": "👑",
        "label": "100 Einheiten"
      },
      {
        "id": "vol_25t",
        "type": "tonnage",
        "target": 25000,
        "icon": "🏋️",
        "label": "25 Tonnen bewegt"
      },
      {
        "id": "vol_100t",
        "type": "tonnage",
        "target": 100000,
        "icon": "🚀",
        "label": "100 Tonnen bewegt"
      }
    ]
  }
};

/**
 * Bestimmt das Alters-Bracket für ein angegebenes Alter.
 */
export function getAgeBracket(age) {
  const n = Number(age);
  if (!n || Number.isNaN(n) || n < 12) return null;
  const brackets = SCIENCE_RULES.userPersonalization.ageBrackets;
  if (n <= 19) return { id: 'under_20', ...brackets.under_20 };
  if (n <= 39) return { id: '20_39', ...brackets['20_39'] };
  if (n <= 54) return { id: '40_54', ...brackets['40_54'] };
  return { id: '55_plus', ...brackets['55_plus'] };
}

/**
 * Berechnet transparente, evidenzbasierte Modifikatoren aus dem Nutzerprofil.
 */
export function computePersonalProfileModifiers(userProfile = null) {
  const up = userProfile || {};
  const pers = SCIENCE_RULES.userPersonalization;
  const ageB = getAgeBracket(up.age);
  const sexKey = pers.sexProfiles[up.sex] ? up.sex : 'neutral';
  const sexP = pers.sexProfiles[sexKey];
  const recKey = pers.recoveryProfiles[up.recovery] ? up.recovery : 'normal';
  const recP = pers.recoveryProfiles[recKey];
  const focusKey = pers.focusPresets[up.focus] ? up.focus : 'balanced';
  const focusP = pers.focusPresets[focusKey];

  const volumeFactor = round2((ageB ? ageB.volumeFactor : 1.0) * recP.volumeFactor);
  const restFactor = round2((ageB ? ageB.restFactor : 1.0) * sexP.restFactor);
  const minRirFloor = Math.max(ageB ? ageB.minRirFloor : 1, 1 + (recP.rirOffset || 0));

  const activeAdjustments = [];
  if (ageB && ageB.id !== '20_39') {
    activeAdjustments.push({
      tag: `Alter (${up.age} J.)`,
      detail: `Volumen ×${ageB.volumeFactor.toFixed(2).replace('.', ',')}, mind. ${ageB.minRirFloor} RIR · ${ageB.warmupNote}`,
      evidence: ageB.evidenceLevel
    });
  }
  if (sexKey === 'female') {
    activeAdjustments.push({
      tag: 'Profil: Weiblich',
      detail: `Satzpausen ×${sexP.restFactor.toFixed(2).replace('.', ',')} (~12 % kürzer bei submax. Sätzen), feinere OK-Steigerung (+${sexP.upperIncrementKg} kg).`,
      evidence: sexP.evidenceLevel
    });
  }
  if (recKey !== 'normal') {
    activeAdjustments.push({
      tag: `Erholung: ${recKey === 'limited' ? 'Eingeschränkt' : 'Sehr gut'}`,
      detail: `Volumen ×${recP.volumeFactor.toFixed(2).replace('.', ',')}${recP.rirOffset ? ` · +${recP.rirOffset} RIR Reserve` : ''}.`,
      evidence: recP.evidenceLevel
    });
  }
  if (focusKey !== 'balanced') {
    activeAdjustments.push({
      tag: `Fokus: ${focusP.label}`,
      detail: `+${focusP.extraSetsPerWeek} Ziel-Sätze/Woche für Schwerpunkt-Muskeln.`,
      evidence: 'coaching-heuristic'
    });
  }
  if (Array.isArray(up.avoidJoints) && up.avoidJoints.length) {
    const mapJ = { shoulder: 'Schulter', knee: 'Knie', lowerBack: 'Unterer Rücken' };
    activeAdjustments.push({
      tag: 'Gelenk-Schutz',
      detail: `Aktive Prüfung & Filterung für: ${up.avoidJoints.map((j) => mapJ[j] || j).join(', ')}.`,
      evidence: 'coaching-heuristic'
    });
  }
  const h = Number(up.heightCm);
  if (h >= pers.heightBiomechanics.tallThresholdCm) {
    activeAdjustments.push({
      tag: `Größe (${h} cm)`,
      detail: pers.heightBiomechanics.tallNote,
      evidence: 'coaching-heuristic'
    });
  } else if (h > 100 && h <= pers.heightBiomechanics.compactThresholdCm) {
    activeAdjustments.push({
      tag: `Größe (${h} cm)`,
      detail: pers.heightBiomechanics.compactNote,
      evidence: 'coaching-heuristic'
    });
  }

  return {
    ageBracket: ageB,
    sexKey,
    sexProfile: sexP,
    recoveryKey: recKey,
    recoveryProfile: recP,
    focusKey,
    focusProfile: focusP,
    volumeFactor,
    restFactor,
    minRirFloor,
    upperIncrementKg: sexP.upperIncrementKg,
    lowerIncrementKg: sexP.lowerIncrementKg,
    bodyweightKg: Number(up.weightKg) > 25 ? Number(up.weightKg) : null,
    heightCm: Number(up.heightCm) > 100 ? Number(up.heightCm) : null,
    avoidJoints: Array.isArray(up.avoidJoints) ? up.avoidJoints : [],
    activeAdjustments
  };
}

/**
 * Ordnet fraktionale Wochensätze eines Muskels den personalisierten Volumen-Zonen (MV / MEV / MAV / MRV) zu.
 */
export function classifyVolumeZone(muscleId, fractionalSets, level = 'fortgeschritten', userProfile = null) {
  const tax = SCIENCE_RULES.muscleTaxonomy[muscleId];
  if (!tax) return { zone: 'unknown', label: 'Unbekannt', landmarks: null };
  const base = tax.landmarks[level] || tax.landmarks.fortgeschritten;
  const mods = computePersonalProfileModifiers(userProfile);
  const f = mods.volumeFactor;
  const isFocus = mods.focusProfile.boostMuscles.includes(muscleId);
  const focusAdd = isFocus ? mods.focusProfile.extraSetsPerWeek : 0;

  const lm = {
    mv: Math.max(2, Math.round(base.mv * f)),
    mev: Math.max(3, Math.round(base.mev * f)),
    mavMin: Math.max(4, Math.round(base.mavMin * f) + (isFocus ? 1 : 0)),
    mavMax: Math.max(6, Math.round(base.mavMax * f) + focusAdd),
    mrv: Math.max(8, Math.round(base.mrv * f) + (isFocus ? 1 : 0))
  };

  if (fractionalSets < lm.mv) return { zone: 'below_mv', label: 'Unter Erhalt (MV)', severity: 'warn', landmarks: lm, isFocus };
  if (fractionalSets < lm.mev) return { zone: 'mv_to_mev', label: 'Erhalt (MV–MEV)', severity: 'info', landmarks: lm, isFocus };
  if (fractionalSets < lm.mavMin) return { zone: 'mev_to_mav', label: 'Solide (MEV–MAV)', severity: 'ok', landmarks: lm, isFocus };
  if (fractionalSets <= lm.mavMax) return { zone: 'mav', label: 'Optimal (MAV)', severity: 'ok', landmarks: lm, isFocus };
  if (fractionalSets <= lm.mrv) return { zone: 'mav_to_mrv', label: 'Hoch (MAV–MRV)', severity: 'info', landmarks: lm, isFocus };
  return { zone: 'above_mrv', label: 'Über MRV (Regeneration prüfen)', severity: 'warn', landmarks: lm, isFocus };
}

/**
 * Empfiehlt Satzpausen in Sekunden anhand von Ziel, Übung und Nutzerprofil (gerundet auf 5 Sek.).
 */
export function getRestRecommendation(goalId = 'hypertrophie', exercise = {}, userProfile = null) {
  const g = SCIENCE_RULES.goals[goalId] || SCIENCE_RULES.goals.hypertrophie;
  let baseSec = g.restSeconds.mediumCompound;
  if (exercise.category === 'core' || exercise.category === 'prehab') baseSec = g.restSeconds.core;
  else if (exercise.category === 'isolation') baseSec = g.restSeconds.isolation;
  else if ((exercise.fatigue || 2) >= 3) baseSec = g.restSeconds.heavyCompound;

  const mods = computePersonalProfileModifiers(userProfile);
  const adjusted = Math.round((baseSec * mods.restFactor) / 5) * 5;
  return Math.max(45, Math.min(240, adjusted));
}

/**
 * Bewertet die Oberkörper- & Unterkörper-Balance anhand fraktionaler Wochensätze.
 */
export function evaluateFractionalBalance(fracSets) {
  const pullUpper = (fracSets.lat || 0) + (fracSets.oberer_ruecken || 0) + (fracSets.hintere_schulter || 0) + (fracSets.bizeps || 0);
  const pushUpper = (fracSets.brust || 0) + (fracSets.vordere_schulter || 0) + (fracSets.seitliche_schulter || 0) + (fracSets.trizeps || 0);
  const quads = fracSets.quadrizeps || 0;
  const hams = fracSets.beinbeuger || 0;
  const biceps = fracSets.bizeps || 0;
  const triceps = fracSets.trizeps || 0;

  return {
    pullToPushUpper: {
      a: round1(pullUpper), b: round1(pushUpper),
      ratio: pushUpper > 0 ? round2(pullUpper / pushUpper) : null,
      status: pushUpper > 0 && (pullUpper / pushUpper) < SCIENCE_RULES.balanceRatios.pullToPushUpper.minRecommended ? 'warn' : 'ok'
    },
    quadsToHamstrings: {
      a: round1(quads), b: round1(hams),
      ratio: hams > 0 ? round2(quads / hams) : null,
      status: hams > 0 && (quads / hams) > SCIENCE_RULES.balanceRatios.quadsToHamstrings.maxRecommended ? 'warn' : 'ok'
    },
    bicepsToTriceps: {
      a: round1(biceps), b: round1(triceps),
      ratio: triceps > 0 ? round2(biceps / triceps) : null,
      status: triceps > 0 && (biceps / triceps < 0.7 || biceps / triceps > 1.4) ? 'info' : 'ok'
    }
  };
}

/**
 * Berechnet einen Sortier-Score für die Übungsreihenfolge innerhalb einer Einheit (kleiner = früher).
 */
export function scoreExerciseOrder(exercise) {
  const base = SCIENCE_RULES.orderingRules.basePriorityByCategory[exercise.category] ?? 3;
  const fatigueBonus = -(exercise.fatigue || 1) * 0.2;
  const skillBonus = -(exercise.skill || 1) * 0.15;
  return base + fatigueBonus + skillBonus;
}

function round1(n) { return Math.round(n * 10) / 10; }
function round2(n) { return Math.round(n * 100) / 100; }

/**
 * Berechnet personalisierte tägliche Protein-, Schlaf- & Tempo-Richtwerte (Morton et al. 2018; Knowles et al. 2018; Wilk et al. 2021).
 */
export function getRecoveryAndNutritionGuidance(userProfile = null, goalId = 'hypertrophie') {
  const up = userProfile || {};
  const nr = SCIENCE_RULES.nutritionAndRecovery;
  const age = Number(up.age) || 0;
  const bw = Number(up.weightKg) || 0;
  const ageBonus = age >= 50 ? nr.proteinGPerKg.age50PlusBonus : 0;
  const minGKg = round1(nr.proteinGPerKg.minOptimal + ageBonus);
  const maxGKg = round1(nr.proteinGPerKg.upperMargin);

  const tempo = SCIENCE_RULES.tempoGuidelines[goalId] || SCIENCE_RULES.tempoGuidelines.hypertrophie;
  const warmup = age >= 40 ? SCIENCE_RULES.warmupProtocol.age40Plus : SCIENCE_RULES.warmupProtocol.standard;

  return {
    proteinPerKg: [minGKg, maxGKg],
    proteinGramsDay: bw >= 30 ? [Math.round(bw * minGKg), Math.round(bw * maxGKg)] : null,
    proteinPerMealG: nr.proteinGPerKg.perMealG,
    sleepHours: [nr.sleepHours.recommendedMin, nr.sleepHours.recommendedMax],
    tempo,
    warmup
  };
}

/**
 * Erzeugt eine übungsspezifische Aufwärm-Rampe aus dem Arbeitsgewicht (gerundet auf 2,5 kg).
 */
export function buildWarmupRamp(workingWeight, userProfile = null) {
  const w = Number(workingWeight);
  if (!w || Number.isNaN(w) || w < 20) return [];
  const age = Number(userProfile?.age) || 0;
  const steps = age >= 40 ? SCIENCE_RULES.warmupProtocol.age40Plus : SCIENCE_RULES.warmupProtocol.standard;
  return steps.map((st) => ({
    weight: Math.max(5, Math.round((w * st.pct) / 2.5) * 2.5),
    reps: st.reps,
    label: st.label
  }));
}
