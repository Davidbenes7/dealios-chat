# PRD — SWIPE App
**Version:** 0.1 (MVP)
**Date:** 2026-03-29
**Status:** Draft

---

## 1. Vision

SWIPE App je growth operating cockpit — nadstavba nad SwipeScale která denně říká uživateli:
**"Toto je tvůj jeden nejdůležitější krok dnes."**

Převádí "vím co bych měl dělat" na "dnes vím přesně co udělat."

---

## 2. Target User

**Primární:** Podnikatel/konzultant/freelancer/agentura používající SwipeScale
**Sekundární:** Kdokoli s AEIOU/SWIPE workflow bez SwipeScale

**User jobs to be done:**
- Vím co analyzovat na trhu a jak si to uložit strukturovaně
- Vím co z analýzy skutečně implementovat (ne všechno)
- Mám jasný přehled kde jsem v procesu a co je dalším krokem
- Vidím co funguje a optimalizuji to datově
- Škáluji systematicky, ne náhodně

---

## 3. Core Principles

1. **Vždy 1 jasný další krok** — dashboard nikdy neodpovídá "nevím"
2. **Momentum > dokonalost** — rychlý start, pak polish
3. **Data > ego** — scoring rozhoduje, ne pocit
4. **Akce > analýza** — app tě tlačí z myšlení do dělání
5. **Jednoduchá, ne přeplácená** — každý screen má 1 primární akci

---

## 4. MVP Scope

### 4.1 Pages & Features

#### Dashboard — Command Center
- **Current Focus:** aktivní iniciativa s nejvyšším score (z Weight)
- **SWIPE Stage Indicator:** vizuální kde je uživatel v cyklu (S/W/I/P/E)
- **Next Best Action:** algoritmicky = top scored Weight item → nebo AI suggestion
- **Top Opportunities:** 3 insighty ze Scan s nejvyšším potenciálem (tagged jako opportunity)
- **Recent Insights:** poslední 3 záznamy ze Scan
- **Momentum Widget:** aktivita za posledních 7 dní (insighty, iniciativy, testy)
- **Blockers:** iniciativy se statusem "blocked"

#### Scan — Analýza trhu
Přímé mapování z AEIOU worksheetu:
- Přidání insertu (title, kategorie, zdroj, popis, link, AI shrnutí)
- Kategorie: Nabídka / Funnel / Messaging / Reklamy / VSL / Webinář / Sales Page / Jiné
- Tagy: competitor (hráč 1-5), opportunity, pattern, warning
- Filtrování a vyhledávání
- AI: "Shrň tento insight do 1 věty a navrhni 1 akci"

#### Weight — Prioritization Board
- Scoring board: seznam itemů ze Scan (nebo nové) s hodnocením
- Pole: předmět | důvod | dopad (1-10) | jistota (1-10) | náročnost (1-10)
- Automatický výpočet: score = dopad × jistota ÷ náročnost
- Decision state: Do Now / Later / Ignore
- AI: "Navrhni scoring pro tento item"
- Max 3 items v stavu "Do Now" (soft limit s upozorněním)

#### Implement — Initiative Tracker
- Seznam iniciativ (z Weight "Do Now" nebo manuálně)
- Detail iniciativy: název, popis, kroky (checklist), owner, deadline, linked assets (SwipeScale URL)
- Status: Waiting / In Progress / Done / Blocked
- Progress bar (hotové kroky / celkem)
- AI: "Převeď tento Weight item na draft iniciativy s kroky"

#### Polish — Optimization Log
- Test log: co testuji, hypotéza, priorita, očekávaný výsledek, konečný výsledek, lesson learned
- Napojení na iniciativu (optional)
- Status: Running / Concluded
- Before/After metriky (freeform text v MVP)
- AI: "Navrhni 3 A/B testy pro tuto iniciativu"

#### Expand — Scaling Board
- Tabulka příležitostí k duplikaci/škálování
- Pole: co modeluji, hypotéza, proč dává smysl, náročnost (1-10), priorita
- Podmínky checklist (zdravé ekonomiky, kapacity, sám sebe vyndal z procesů)
- Napojení na SOP/šablonu (URL nebo text)

#### Settings
- Profil uživatele (jméno, byznys název)
- SwipeScale workspace URL (pro deep links)
- AI provider API key (OpenAI)
- Notifikace (email digest — V2)

---

## 5. Out of Scope (V1)

- Team/multi-user
- Billing / subscription management
- Kanban / complex project management
- Gamifikace
- Native mobile app
- Real-time SwipeScale data sync
- Marketplace
- Email integrace

---

## 6. AI Layer — MVP

AI = growth advisor, ne spam machine.

| Use Case | Trigger | Kde |
|----------|---------|-----|
| Shrnutí insertu | Manuální button | Scan detail |
| Návrh scoringu | Manuální button | Weight item |
| Draft iniciativy ze Scan/Weight | Manuální button | Implement new |
| Návrh A/B testů | Manuální button | Polish detail |
| Next Best Action (dashboard) | Auto při loadu | Dashboard |

**Pravidla:**
- AI nikdy nemění data bez potvrzení
- AI vždy zobrazí návrh → uživatel přijme/odmítne/upraví
- Žádné auto-spouštění bez triggeru
- Kontext = data uživatele z jeho workspace (insighty, iniciativy, score)

---

## 7. SwipeScale Integration

MVP = deep links pouze. Uživatel zadá base URL své SwipeScale workspace.
App pak generuje clickable linky na:
- Funnel: `{base_url}/funnels/{id}`
- Pipeline: `{base_url}/pipelines/{id}`
- Campaign: `{base_url}/campaigns/{id}`
- Workflow: `{base_url}/workflows/{id}`

Žádný OAuth, žádný API sync v MVP.

---

## 8. UX / Design Principles

- **Dark premium** UI — tmavé pozadí, čisté typografie, výrazné akcenty
- Každý screen = 1 primární akce (jasné CTA)
- Prázdné stavy jsou "invite to action" — ne prázdné tabulky
- Microcopy z filozofie AEIOU (tooltips, placeholdery, empty states)
- Pocit: Linear meets Stripe meets operating dashboard

---

## 9. Success Metrics (MVP)

- Uživatel přidá alespoň 1 insight ze Scan za session
- Uživatel skóruje alespoň 1 Weight item
- Uživatel vytvoří alespoň 1 iniciativu z Weight
- Dashboard vždy zobrazí "Next Best Action" (ne prázdný stav)
- AI návrhy jsou přijaty v >40% případů

---

## 10. Open Questions

- [ ] Auth: Clerk vs NextAuth vs custom?
- [ ] DB hosting: Supabase / Neon / Railway / local Docker?
- [ ] AI provider: OpenAI GPT-4o confirmed?
- [ ] Deployment: Vercel?
- [ ] Jazyk UI: čeština nebo angličtina?
- [ ] Brand/design: použít SwipeScale brand nebo standalone?
