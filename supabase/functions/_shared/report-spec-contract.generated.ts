// Generated from packages/agent-config/report-spec/ (schema and specs).
// Recreate with: npm run report-spec:contract:generate. Verify with: npm run report-spec:contract:check
export const REPORT_SPEC_SCHEMA = {
  "$schema": "http://json-schema.org/draft-07/schema#",
  "$id": "https://nilaza.local/contracts/report-spec/1.0.0",
  "title": "Nilaza Report Spec",
  "description": "Single source of truth for a multi-chapter AI report: its chapters, how they depend on each other, which model role does what, and the limits of one run. Structure only; semantic rules (unique ids, acyclic dependencies, approval) live in scripts/validate-report-spec.mjs.",
  "type": "object",
  "additionalProperties": false,
  "required": [
    "schemaVersion",
    "id",
    "version",
    "status",
    "feature",
    "contentApprovedBy",
    "chapters",
    "roles",
    "policy",
    "ui"
  ],
  "properties": {
    "schemaVersion": {
      "const": 1
    },
    "id": {
      "type": "string",
      "pattern": "^[a-z][a-z0-9_.-]{2,63}$"
    },
    "version": {
      "type": "string",
      "pattern": "^[0-9]{4}-[0-9]{2}-[0-9]{2}-[a-z0-9][a-z0-9-]{1,62}$"
    },
    "status": {
      "enum": [
        "draft",
        "active"
      ]
    },
    "feature": {
      "type": "string",
      "pattern": "^[a-z][a-z0-9_]{2,47}$"
    },
    "contentApprovedBy": {
      "type": [
        "string",
        "null"
      ],
      "minLength": 1,
      "maxLength": 120
    },
    "chapters": {
      "type": "array",
      "minItems": 1,
      "maxItems": 12,
      "items": {
        "$ref": "#/definitions/chapter"
      }
    },
    "roles": {
      "type": "object",
      "additionalProperties": false,
      "required": [
        "blueprint",
        "writer",
        "editor"
      ],
      "properties": {
        "blueprint": {
          "$ref": "#/definitions/role"
        },
        "writer": {
          "$ref": "#/definitions/role"
        },
        "editor": {
          "$ref": "#/definitions/role"
        }
      }
    },
    "policy": {
      "type": "object",
      "additionalProperties": false,
      "required": [
        "maxRevisionRounds",
        "maxStrongCalls",
        "maxCostMicro",
        "specificity",
        "safety"
      ],
      "properties": {
        "maxRevisionRounds": {
          "type": "integer",
          "minimum": 0,
          "maximum": 2
        },
        "maxStrongCalls": {
          "type": "integer",
          "minimum": 1,
          "maximum": 6
        },
        "maxCostMicro": {
          "type": "integer",
          "minimum": 1,
          "maximum": 5000000
        },
        "specificity": {
          "type": "object",
          "additionalProperties": false,
          "required": [
            "minScore"
          ],
          "properties": {
            "minScore": {
              "type": "number",
              "minimum": 0,
              "maximum": 1
            }
          }
        },
        "safety": {
          "type": "object",
          "additionalProperties": false,
          "required": [
            "crisisBlock",
            "noPredictions",
            "noFourDigitNumbers"
          ],
          "properties": {
            "crisisBlock": {
              "const": true
            },
            "noPredictions": {
              "type": "boolean"
            },
            "noFourDigitNumbers": {
              "type": "boolean"
            }
          }
        }
      }
    },
    "ui": {
      "type": "object",
      "additionalProperties": false,
      "required": [
        "progressLabels"
      ],
      "properties": {
        "progressLabels": {
          "$ref": "#/definitions/bilingualText"
        }
      }
    }
  },
  "definitions": {
    "bilingualText": {
      "type": "object",
      "additionalProperties": false,
      "required": [
        "vi",
        "en"
      ],
      "properties": {
        "vi": {
          "type": "string",
          "minLength": 1,
          "maxLength": 200
        },
        "en": {
          "type": "string",
          "minLength": 1,
          "maxLength": 200
        }
      }
    },
    "role": {
      "type": "object",
      "additionalProperties": false,
      "required": [
        "routeRef"
      ],
      "properties": {
        "routeRef": {
          "type": "string",
          "pattern": "^[a-z][a-z0-9_]{2,47}\\.(blueprint|writer|editor)$"
        }
      }
    },
    "chapter": {
      "type": "object",
      "additionalProperties": false,
      "required": [
        "id",
        "title",
        "purpose",
        "requiredFactKinds",
        "knowledgeBlockQuery",
        "words",
        "dependsOn",
        "parallelGroup",
        "tier"
      ],
      "properties": {
        "id": {
          "type": "string",
          "pattern": "^[a-z][a-z0-9_]{1,31}$"
        },
        "title": {
          "$ref": "#/definitions/bilingualText"
        },
        "purpose": {
          "type": "string",
          "minLength": 10,
          "maxLength": 400
        },
        "requiredFactKinds": {
          "type": "array",
          "uniqueItems": true,
          "maxItems": 8,
          "items": {
            "type": "string",
            "pattern": "^[a-z][a-z0-9_]*(\\.[a-z][a-z0-9_]*)*$"
          }
        },
        "knowledgeBlockQuery": {
          "type": "string",
          "pattern": "^[a-z][a-z0-9_]*:[a-z][a-z0-9_.-]*$"
        },
        "words": {
          "type": "object",
          "additionalProperties": false,
          "required": [
            "min",
            "max"
          ],
          "properties": {
            "min": {
              "type": "integer",
              "minimum": 1,
              "maximum": 5000
            },
            "max": {
              "type": "integer",
              "minimum": 1,
              "maximum": 5000
            },
            "askMin": {
              "type": "integer",
              "minimum": 1,
              "maximum": 5000
            },
            "askMax": {
              "type": "integer",
              "minimum": 1,
              "maximum": 5000
            }
          }
        },
        "dependsOn": {
          "type": "array",
          "uniqueItems": true,
          "maxItems": 11,
          "items": {
            "type": "string",
            "pattern": "^[a-z][a-z0-9_]{1,31}$"
          }
        },
        "parallelGroup": {
          "type": "string",
          "pattern": "^[a-z][a-z0-9_]{0,23}$"
        },
        "tier": {
          "enum": [
            "free",
            "premium"
          ]
        },
        "optional": {
          "type": "boolean"
        }
      }
    }
  }
} as const;
export const REPORT_SPECS = {
  "numerology.report": {
    "schemaVersion": 1,
    "id": "numerology.report",
    "version": "2026-12-15-numerology-report-v2-draft",
    "status": "draft",
    "feature": "numerology_report",
    "contentApprovedBy": null,
    "chapters": [
      {
        "id": "you",
        "title": {
          "vi": "Con người bạn",
          "en": "Who you are"
        },
        "purpose": "Join the approved ideas of the life path and birthday numbers into one reflective portrait of the reader.",
        "requiredFactKinds": [
          "numerology.life_path",
          "numerology.birthday"
        ],
        "knowledgeBlockQuery": "numerology_report_blocks:you",
        "words": {
          "min": 30,
          "max": 350,
          "askMin": 80,
          "askMax": 300
        },
        "dependsOn": [],
        "parallelGroup": "core",
        "tier": "free"
      },
      {
        "id": "name",
        "title": {
          "vi": "Họ tên của bạn",
          "en": "Your name"
        },
        "purpose": "Join the approved ideas of the expression, soul urge and personality numbers; only written when the reader gave a name.",
        "requiredFactKinds": [
          "numerology.expression",
          "numerology.soul_urge",
          "numerology.personality"
        ],
        "knowledgeBlockQuery": "numerology_report_blocks:name",
        "words": {
          "min": 30,
          "max": 350,
          "askMin": 80,
          "askMax": 300
        },
        "dependsOn": [],
        "parallelGroup": "core",
        "tier": "free",
        "optional": true
      },
      {
        "id": "chart",
        "title": {
          "vi": "Biểu đồ ngày sinh",
          "en": "Birth chart"
        },
        "purpose": "Join the approved ideas of the digits present, the full arrows and the empty arrows of the birth chart.",
        "requiredFactKinds": [
          "numerology.chart_digits",
          "numerology.chart_arrows"
        ],
        "knowledgeBlockQuery": "numerology_report_blocks:chart",
        "words": {
          "min": 30,
          "max": 350,
          "askMin": 80,
          "askMax": 300
        },
        "dependsOn": [],
        "parallelGroup": "core",
        "tier": "free"
      },
      {
        "id": "year",
        "title": {
          "vi": "Năm nay và tháng này",
          "en": "This year and this month"
        },
        "purpose": "Join the approved ideas of the personal year and personal month numbers without naming a calendar year.",
        "requiredFactKinds": [
          "numerology.personal_year",
          "numerology.personal_month"
        ],
        "knowledgeBlockQuery": "numerology_report_blocks:year",
        "words": {
          "min": 30,
          "max": 350,
          "askMin": 80,
          "askMax": 300
        },
        "dependsOn": [],
        "parallelGroup": "core",
        "tier": "free"
      },
      {
        "id": "pinnacle",
        "title": {
          "vi": "Chặng đang đi",
          "en": "The stage you are in"
        },
        "purpose": "Join the approved ideas of the current pinnacle stage, its number and the challenge number.",
        "requiredFactKinds": [
          "numerology.pinnacle",
          "numerology.challenge"
        ],
        "knowledgeBlockQuery": "numerology_report_blocks:pinnacle",
        "words": {
          "min": 30,
          "max": 350,
          "askMin": 80,
          "askMax": 300
        },
        "dependsOn": [],
        "parallelGroup": "core",
        "tier": "free"
      },
      {
        "id": "relationship",
        "title": {
          "vi": "Trong các mối quan hệ",
          "en": "In relationships"
        },
        "purpose": "Join the approved ideas of how the life path number tends to show up in relationships.",
        "requiredFactKinds": [
          "numerology.life_path"
        ],
        "knowledgeBlockQuery": "numerology_report_blocks:relationship",
        "words": {
          "min": 30,
          "max": 350,
          "askMin": 80,
          "askMax": 300
        },
        "dependsOn": [],
        "parallelGroup": "core",
        "tier": "free"
      },
      {
        "id": "questions",
        "title": {
          "vi": "Ba câu hỏi để viết",
          "en": "Three questions to write about"
        },
        "purpose": "One short lead-in plus three open questions drawn from the approved question blocks, without repeating the earlier chapters.",
        "requiredFactKinds": [
          "numerology.life_path",
          "numerology.birthday",
          "numerology.personal_year"
        ],
        "knowledgeBlockQuery": "numerology_report_blocks:questions",
        "words": {
          "min": 5,
          "max": 80
        },
        "dependsOn": [
          "you",
          "name",
          "chart",
          "year",
          "pinnacle",
          "relationship"
        ],
        "parallelGroup": "closing",
        "tier": "free"
      }
    ],
    "roles": {
      "blueprint": {
        "routeRef": "numerology_report.blueprint"
      },
      "writer": {
        "routeRef": "numerology_report.writer"
      },
      "editor": {
        "routeRef": "numerology_report.editor"
      }
    },
    "policy": {
      "maxRevisionRounds": 1,
      "maxStrongCalls": 2,
      "maxCostMicro": 200000,
      "specificity": {
        "minScore": 0.5
      },
      "safety": {
        "crisisBlock": true,
        "noPredictions": true,
        "noFourDigitNumbers": true
      }
    },
    "ui": {
      "progressLabels": {
        "vi": "Đang viết từng chương cho bạn",
        "en": "Writing your chapters"
      }
    }
  }
} as const;
