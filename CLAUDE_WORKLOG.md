# CLAUDE WORKLOG — SWIPE App

Průběžný log všech rozhodnutí, změn a kontextu pro kontinuitu práce.

---

## 2026-03-29 — Session 1: Foundation & Planning

### Co bylo uděláno
- Přijat a analyzován full product brief (SWIPE framework, AEIOU worksheet)
- Uložen `AEIOU_WORKSHEET.md` jako primární reference
- Vytvořen `PRD.md` — kompletní product requirements document
- Vytvořen `DATA_MODEL.md` — Prisma schema, scoring formulas, dashboard query logic
- Vytvořen `ARCHITECTURE.md` — tech stack, repo structure, API design, auth
- Vytvořen `ROADMAP.md` — V1/V2/V3 fáze

### Klíčová rozhodnutí
- **Auth:** NextAuth.js v5 (credentials v MVP) — čeká na potvrzení od uživatele
- **DB hosting:** Neon (serverless Postgres) — čeká na potvrzení
- **AI:** OpenAI GPT-4o — čeká na potvrzení
- **Deployment:** Vercel — čeká na potvrzení
- **Jazyk UI:** čeká na potvrzení

### Mapping: Worksheet → DB
| Worksheet tabulka | DB model | Klíčová pole |
|-------------------|----------|-------------|
| Scan analýza | ScanInsight | category, competitorName, tags, aiSummary |
| Weight scoring | WeightItem | impact, confidence, effort, decision, score |
| Implement | Initiative + InitiativeStep | status, deadline, steps, linkedAssets |
| Polish log | PolishTest | hypothesis, expectedResult, actualResult, lessonLearned |
| Expand upgrading | ExpandOpportunity | modelSource, hypothesis, conditions checklist |

### Open Questions (čeká na odpověď)
1. Auth provider (Clerk vs NextAuth)?
2. DB hosting (Supabase / Neon / Railway)?
3. AI provider (OpenAI confirmed)?
4. Deployment target (Vercel)?
5. Jazyk UI (CZ nebo EN)?
6. Brand/design (SwipeScale brand nebo standalone)?

### Další krok
→ Potvrdit open questions → začít implementaci Fáze 1 (project setup)

---
