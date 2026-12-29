/**
 * TrainFlow – Wissenschaftliche Regel- & Wissensdatenbank (v1.1.0)
 * 100 % offline, ohne externe Abhängigkeiten, native ES-Module.
 * Inkl. evidenzbasierter Nutzer-Personalisierung (Alter, Geschlecht/Profil, Körpergewicht, Größe, Erholung, Fokus).
 */

export const SCIENCE_RULES = {
  "meta": {
    "schemaVersion": 1,
    "dbVersion": "1.1.0",
    "language": "de",
    "lastReviewed": "2026-12",
    "scope": "Evidenzbasierte, nutzerpersonalisierte Trainingslogik für Hypertrophie, Maximalkraft, Athletik und Plan-Analyse (keine medizinische Beratung)."
  },
  "fractionalCounting": {
    "primary": 1.0,
    "secondary": 0.5,
    "minor": 0.0,
    "evidenceLevel": "meta-analysis",
    "rationale": "Meta-Regressionen (u. a. Pelland et al. 2024/2025) zeigen, dass fraktionale Satzzählung (1,0 direkt / 0,5 synergistisch) die Dosis-Wirkungs-Beziehung für Muskelaufbau und Kraft genauer abbildet als rein direkte oder rein totale Zählung."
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
      "id": "pelland2024",
      "authors": "Pelland, Remmert, Robinson, Hinson, Zourdos",
      "year": 2024,
      "level": "meta-analysis",
      "topic": "Volumen, Frequenz & fraktionale Satzzählung",
      "takeaway": "Fraktionale Zählung (1,0 direkt / 0,5 indirekt) erklärt Hypertrophie- und Kraftzuwächse am besten; Kraft profitiert stärker von höherer Frequenz, Hypertrophie primär vom Wochenvolumen mit abnehmendem Grenzertrag."
    },
    {
      "id": "robinson2024",
      "authors": "Robinson, Pelland, Remmert et al.",
      "year": 2024,
      "level": "meta-analysis",
      "topic": "Nähe zum Muskelversagen (RIR)",
      "takeaway": "Näher am Muskelversagen steigert Hypertrophie (sinnvoller Bereich ~1–3 RIR), während Maximalkraft auch weiter weg vom Versagen (2–4 RIR) sehr gut steigt."
    },
    {
      "id": "wolf2023",
      "authors": "Wolf, Androulakis-Korakakis, Fisher, Schoenfeld, Steele",
      "year": 2023,
      "level": "meta-analysis",
      "topic": "Bewegungsamplitude & gedehnte Position",
      "takeaway": "Volle Bewegungsamplitude bzw. Belastung in der gedehnten Muskelposition (Long-Length-Training) zeigt konsistente Vorteile für Muskelwachstum."
    },
    {
      "id": "schoenfeld2016",
      "authors": "Schoenfeld, Pope, Benik et al.",
      "year": 2016,
      "level": "rct-and-review",
      "topic": "Satzpausen",
      "takeaway": "Längere Satzpausen (2–3 Min.) bei Grundübungen erlauben höheres Trainingsvolumen und bessere Kraft-/Hypertrophiezuwächse als sehr kurze Pausen (≤60 Sek.)."
    },
    {
      "id": "schoenfeld2017",
      "authors": "Schoenfeld, Grgic, Ogborn, Krieger",
      "year": 2017,
      "level": "meta-analysis",
      "topic": "Lastbereiche (High vs. Low Load)",
      "takeaway": "Hypertrophie ist über breite Lastbereiche (~30–85 % 1RM) vergleichbar, sofern ausreichend intensiv trainiert wird; Maximalkraft erfordert spezifisch höhere Lasten."
    },
    {
      "id": "refalo2023",
      "authors": "Refalo, Helms, Trexler, Hamilton, Fyfe",
      "year": 2023,
      "level": "meta-analysis",
      "topic": "Ermüdung durch Muskelversagen",
      "takeaway": "Ständiges Training bis zum kompletten Muskelversagen erhöht neuromuskuläre Ermüdung und verlängert die Erholungszeit bis zu 48–72 h."
    },
    {
      "id": "grgic2018",
      "authors": "Grgic, Schoenfeld, Davies et al.",
      "year": 2018,
      "level": "meta-analysis",
      "topic": "Übungsreihenfolge & Frequenz",
      "takeaway": "Übungen am Beginn einer Einheit zeigen signifikant größere Kraftzuwächse; Prioritätsübungen gehören daher an den Anfang."
    },
    {
      "id": "roberts2020",
      "authors": "Roberts, Nuckols, Krieger",
      "year": 2020,
      "level": "meta-analysis",
      "topic": "Geschlechtsunterschiede bei Kraft & Hypertrophie",
      "takeaway": "Relative Muskelaufbau- und Unterkörper-Kraftzuwächse sind bei Frauen und Männern nahezu identisch; Frauen zeigen im Schnitt höhere Ermüdungsresistenz bei submaximalen Sätzen und profitieren im Oberkörper von feineren Gewichtsschritten."
    },
    {
      "id": "fragala2019",
      "authors": "Fragala, Cadore, Dorgo et al. (NSCA Position Statement)",
      "year": 2019,
      "level": "systematic-review",
      "topic": "Krafttraining im mittleren & höheren Alter (40+/55+)",
      "takeaway": "Strukturiertes Krafttraining erhält Muskelmasse, Knochendichte und Leistungsfähigkeit effektiv; Fokus auf gründliches Aufwärmen, hohe Bewegungsqualität (2–3 RIR) und angepasste Erholungszeiten."
    },
    {
      "id": "knowles2018",
      "authors": "Knowles, Drinkwater, Urwin, Lamon, Aisbett",
      "year": 2018,
      "level": "systematic-review",
      "topic": "Schlaf, Alltagsstress & Trainingsanpassung",
      "takeaway": "Unzureichender Schlaf (<6,5 h) und hoher Stress beeinträchtigen Kraftleistung und Erholungskapazität – reduziertes Volumen und etwas mehr RIR halten den Fortschritt stabil."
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
