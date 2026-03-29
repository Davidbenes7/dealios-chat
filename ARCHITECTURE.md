# ARCHITECTURE — SWIPE App
**Version:** 0.1
**Date:** 2026-03-29

---

## Tech Stack

| Layer | Technology | Důvod |
|-------|-----------|-------|
| Framework | Next.js 14 (App Router) | SSR, API routes, file-based routing |
| Language | TypeScript | Type safety, DX |
| Styling | Tailwind CSS + shadcn/ui | Rychlý premium UI |
| Database | PostgreSQL | Robustní, relační, škálovatelné |
| ORM | Prisma | Type-safe DB přístup |
| Auth | NextAuth.js v5 | Flexibilní, self-hosted |
| AI | OpenAI SDK (GPT-4o) | Growth advisor |
| Deployment | Vercel | Nativní Next.js hosting |
| DB Hosting | Neon (serverless Postgres) | Free tier, Vercel native |

---

## Repo Structure

```
swipe-app/
├── app/                          # Next.js App Router
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── (app)/                    # Protected routes
│   │   ├── layout.tsx            # App shell (sidebar, nav)
│   │   ├── dashboard/page.tsx
│   │   ├── scan/
│   │   │   ├── page.tsx          # Scan list
│   │   │   └── [id]/page.tsx     # Insight detail
│   │   ├── weight/
│   │   │   ├── page.tsx          # Scoring board
│   │   │   └── [id]/page.tsx
│   │   ├── implement/
│   │   │   ├── page.tsx          # Initiative list
│   │   │   └── [id]/page.tsx     # Initiative detail
│   │   ├── polish/
│   │   │   ├── page.tsx          # Test log
│   │   │   └── [id]/page.tsx
│   │   ├── expand/
│   │   │   └── page.tsx
│   │   └── settings/page.tsx
│   ├── api/
│   │   ├── auth/[...nextauth]/route.ts
│   │   ├── scan/route.ts         # CRUD
│   │   ├── weight/route.ts
│   │   ├── implement/route.ts
│   │   ├── polish/route.ts
│   │   ├── expand/route.ts
│   │   ├── dashboard/route.ts    # Dashboard aggregation
│   │   └── ai/
│   │       ├── summarize/route.ts
│   │       ├── score/route.ts
│   │       ├── draft-initiative/route.ts
│   │       └── suggest-tests/route.ts
│   ├── globals.css
│   └── layout.tsx
│
├── components/
│   ├── ui/                       # shadcn/ui base components
│   ├── layout/
│   │   ├── Sidebar.tsx
│   │   ├── TopBar.tsx
│   │   └── AppShell.tsx
│   ├── dashboard/
│   │   ├── CurrentFocus.tsx
│   │   ├── SwipeStageIndicator.tsx
│   │   ├── NextBestAction.tsx
│   │   ├── TopOpportunities.tsx
│   │   ├── MomentumWidget.tsx
│   │   └── Blockers.tsx
│   ├── scan/
│   │   ├── InsightCard.tsx
│   │   ├── InsightForm.tsx
│   │   └── InsightDetail.tsx
│   ├── weight/
│   │   ├── WeightTable.tsx
│   │   ├── WeightItemForm.tsx
│   │   ├── ScoreDisplay.tsx
│   │   └── DecisionBadge.tsx
│   ├── implement/
│   │   ├── InitiativeCard.tsx
│   │   ├── InitiativeDetail.tsx
│   │   ├── StepChecklist.tsx
│   │   └── LinkedAssets.tsx
│   ├── polish/
│   │   ├── TestCard.tsx
│   │   └── TestForm.tsx
│   ├── expand/
│   │   ├── OpportunityTable.tsx
│   │   └── ConditionsChecklist.tsx
│   └── ai/
│       ├── AiSuggestion.tsx      # Universal AI suggestion display
│       └── AiButton.tsx          # Trigger button s loading state
│
├── lib/
│   ├── prisma.ts                 # Prisma client singleton
│   ├── auth.ts                   # NextAuth config
│   ├── ai.ts                     # OpenAI client + prompts
│   ├── scoring.ts                # Weight scoring formulas
│   ├── dashboard.ts              # Dashboard aggregation logic
│   └── swipescale.ts             # Deep link generator
│
├── prisma/
│   ├── schema.prisma
│   └── migrations/
│
├── types/
│   └── index.ts                  # Shared TypeScript types
│
├── hooks/
│   ├── useScan.ts
│   ├── useWeight.ts
│   ├── useInitiative.ts
│   └── useDashboard.ts
│
├── docs/
│   ├── AEIOU_WORKSHEET.md        → root
│   ├── PRD.md                    → root
│   ├── DATA_MODEL.md             → root
│   ├── ARCHITECTURE.md           → root
│   ├── ROADMAP.md                → root
│   └── CLAUDE_WORKLOG.md         → root
│
├── .env.local
├── .env.example
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

---

## Data Flow

```
User Action
    │
    ▼
Next.js Page (React Server Component or Client Component)
    │
    ├── Server: fetch() → API Route → Prisma → PostgreSQL
    └── Client: React Query / SWR → API Route → Prisma → PostgreSQL
                                          │
                                          ▼ (pro AI akce)
                                    OpenAI API
                                          │
                                          ▼
                                    AI Suggestion →  User confirm/reject → DB update
```

---

## API Design

RESTful API routes s konzistentním pattern:

```
GET    /api/scan              → list (s filtrací)
POST   /api/scan              → create
GET    /api/scan/[id]         → detail
PATCH  /api/scan/[id]         → update
DELETE /api/scan/[id]         → delete

POST   /api/ai/summarize      → { insightId } → { summary, action }
POST   /api/ai/score          → { weightItemId } → { scores, rationale }
POST   /api/ai/draft-initiative → { weightItemId } → { title, description, steps[] }
POST   /api/ai/suggest-tests  → { initiativeId } → { tests[] }
```

---

## Auth Flow

1. Email/password (credentials) v MVP
2. Magic link jako alternativa (V2)
3. OAuth Google (V2)

Session = JWT, stored in httpOnly cookie via NextAuth.

---

## Environment Variables

```env
# Database
DATABASE_URL=

# Auth
NEXTAUTH_URL=
NEXTAUTH_SECRET=

# OpenAI (user-level klíč uložen v Workspace, ne zde)
# (zde pouze fallback pro demo)
OPENAI_API_KEY=
```

---

## Security Notes

- OpenAI API key uživatele uložen **encrypted** v DB (AES-256)
- Každý API request ověřuje session + workspaceId ownership
- Input sanitizace na všech API routes
- Rate limiting na AI endpoints (prevent abuse)
