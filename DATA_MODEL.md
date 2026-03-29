# DATA MODEL — SWIPE App
**Version:** 0.1
**Date:** 2026-03-29

Každá tabulka v AEIOU worksheetu = jedna entita v DB. Sloupce worksheetu = pole entity.

---

## Entities Overview

```
User
 └── Workspace (1:1 v MVP)
      ├── ScanInsight[]      → Scan page
      ├── WeightItem[]       → Weight page
      ├── Initiative[]       → Implement page
      │    └── InitiativeStep[]
      ├── PolishTest[]       → Polish page
      └── ExpandOpportunity[] → Expand page
```

---

## Prisma Schema

```prisma
// schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ─── AUTH ────────────────────────────────────────────────────────────────────

model User {
  id        String   @id @default(cuid())
  email     String   @unique
  name      String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  workspace Workspace?
  sessions  Session[]
  accounts  Account[]
}

model Account {
  id                String  @id @default(cuid())
  userId            String
  type              String
  provider          String
  providerAccountId String
  refresh_token     String?
  access_token      String?
  expires_at        Int?
  token_type        String?
  scope             String?
  id_token          String?

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([provider, providerAccountId])
}

model Session {
  id           String   @id @default(cuid())
  sessionToken String   @unique
  userId       String
  expires      DateTime
  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}

// ─── WORKSPACE ───────────────────────────────────────────────────────────────

model Workspace {
  id                  String   @id @default(cuid())
  userId              String   @unique
  businessName        String?
  swipescaleBaseUrl   String?  // pro deep links
  openaiApiKey        String?  // encrypted
  createdAt           DateTime @default(now())
  updatedAt           DateTime @updatedAt

  user                User                  @relation(fields: [userId], references: [id], onDelete: Cascade)
  scanInsights        ScanInsight[]
  weightItems         WeightItem[]
  initiatives         Initiative[]
  polishTests         PolishTest[]
  expandOpportunities ExpandOpportunity[]
}

// ─── SCAN ────────────────────────────────────────────────────────────────────
// Mapuje na: AEIOU Scan tabulka

model ScanInsight {
  id          String           @id @default(cuid())
  workspaceId String

  title       String
  description String?          @db.Text
  sourceUrl   String?
  sourceType  ScanSourceType   @default(OTHER)
  category    ScanCategory     @default(OTHER)

  // Competitor tracking (Velký hráč #1-5 z worksheetu)
  competitorName String?
  competitorRank Int?           // 1-5

  // Tagy z worksheetu
  tags        ScanTag[]

  // AI shrnutí
  aiSummary   String?          @db.Text
  aiAction    String?          // "navrhni 1 akci"

  // Lifecycle
  createdAt   DateTime         @default(now())
  updatedAt   DateTime         @updatedAt

  workspace   Workspace        @relation(fields: [workspaceId], references: [id], onDelete: Cascade)
  weightItems WeightItem[]     // insight → weight item
}

enum ScanCategory {
  OFFER          // Nabídka/Produkt
  FUNNEL         // Akviziční funnel
  MESSAGING      // Messaging
  SALES_PAGE     // Sales Page
  ADS            // Reklamy
  VSL            // VSL
  WEBINAR        // Webinář
  DELIVERY       // Doručení výsledků
  OTHER
}

enum ScanSourceType {
  COMPETITOR_RESEARCH
  CLIENT_CALL
  AI_RESEARCH
  AD_LIBRARY
  SOCIAL_MEDIA
  INDUSTRY_REPORT
  OTHER
}

enum ScanTag {
  OPPORTUNITY    // vysoký potenciál
  PATTERN        // opakující se vzor
  WARNING        // varování/riziko
  COMPETITOR     // vztahuje se ke konkurenci
}

// ─── WEIGHT ──────────────────────────────────────────────────────────────────
// Mapuje na: AEIOU Weight scoring tabulka

model WeightItem {
  id            String          @id @default(cuid())
  workspaceId   String
  scanInsightId String?         // optional napojení na Scan

  // Z worksheetu: "Předmět extrakce | Proč a zda dává smysl"
  subject       String
  rationale     String?         @db.Text

  // Scoring (1-10 každé)
  impact        Int             @default(5)  // Dopad
  confidence    Int             @default(5)  // Jistota
  effort        Int             @default(5)  // Náročnost (inverzní)

  // Computed score: impact * confidence / effort
  // (uložíme pro sorting — aktualizovat při každém update)
  score         Float?

  // Extended scoring z zadání (pro Weight page display)
  strategicFit  Int             @default(5)  // Strategická shoda
  speed         Int             @default(5)  // Rychlost implementace

  // Rozhodnutí z worksheetu: "Beru? (ano/ne)"
  decision      WeightDecision  @default(UNDECIDED)

  createdAt     DateTime        @default(now())
  updatedAt     DateTime        @updatedAt

  workspace     Workspace       @relation(fields: [workspaceId], references: [id], onDelete: Cascade)
  scanInsight   ScanInsight?    @relation(fields: [scanInsightId], references: [id])
  initiatives   Initiative[]
}

enum WeightDecision {
  DO_NOW     // max 3 současně
  LATER
  IGNORE
  UNDECIDED
}

// ─── IMPLEMENT ───────────────────────────────────────────────────────────────
// Mapuje na: AEIOU Implement tabulka

model Initiative {
  id            String              @id @default(cuid())
  workspaceId   String
  weightItemId  String?             // optional — odkud pochází

  // Z worksheetu: "Předmět implementace"
  title         String
  description   String?             @db.Text

  // Z worksheetu: "Jak to budu implementovat" → kroky
  steps         InitiativeStep[]

  // Z worksheetu: "Pořadí implementace"
  order         Int                 @default(0)

  // Z worksheetu: "Deadline"
  deadline      DateTime?

  // Z worksheetu: "Status"
  status        InitiativeStatus    @default(WAITING)

  // Owner (v MVP = vždy current user, v V2 = team member)
  owner         String?

  // SwipeScale deep link assets
  linkedAssets  LinkedAsset[]

  // Polish tests napojené na tuto iniciativu
  polishTests   PolishTest[]

  createdAt     DateTime            @default(now())
  updatedAt     DateTime            @updatedAt

  workspace     Workspace           @relation(fields: [workspaceId], references: [id], onDelete: Cascade)
  weightItem    WeightItem?         @relation(fields: [weightItemId], references: [id])
}

model InitiativeStep {
  id           String      @id @default(cuid())
  initiativeId String
  text         String
  completed    Boolean     @default(false)
  order        Int         @default(0)
  createdAt    DateTime    @default(now())

  initiative   Initiative  @relation(fields: [initiativeId], references: [id], onDelete: Cascade)
}

model LinkedAsset {
  id           String      @id @default(cuid())
  initiativeId String
  label        String      // "Funnel: Summer Campaign"
  url          String      // SwipeScale deep link
  assetType    AssetType   @default(OTHER)

  initiative   Initiative  @relation(fields: [initiativeId], references: [id], onDelete: Cascade)
}

enum InitiativeStatus {
  WAITING
  IN_PROGRESS
  DONE
  BLOCKED
}

enum AssetType {
  FUNNEL
  PIPELINE
  CAMPAIGN
  WORKFLOW
  OTHER
}

// ─── POLISH ──────────────────────────────────────────────────────────────────
// Mapuje na: AEIOU Polish optimalizační log

model PolishTest {
  id            String        @id @default(cuid())
  workspaceId   String
  initiativeId  String?       // optional napojení

  // Z worksheetu: "Co testuji | Hypotéza"
  subject       String
  hypothesis    String?       @db.Text

  // Z worksheetu: "Priorita"
  priority      Int           @default(5)  // 1-10

  // Z worksheetu: "Očekávaný výsledek | Konečný výsledek"
  expectedResult String?      @db.Text
  actualResult   String?      @db.Text

  // Z worksheetu: "Co jsem se naučil"
  lessonLearned  String?      @db.Text

  // Before/After metriky (freeform v MVP)
  metricsBefore  String?      @db.Text
  metricsAfter   String?      @db.Text

  status         PolishStatus @default(RUNNING)

  createdAt      DateTime     @default(now())
  updatedAt      DateTime     @updatedAt

  workspace      Workspace    @relation(fields: [workspaceId], references: [id], onDelete: Cascade)
  initiative     Initiative?  @relation(fields: [initiativeId], references: [id])
}

enum PolishStatus {
  RUNNING
  CONCLUDED
}

// ─── EXPAND ──────────────────────────────────────────────────────────────────
// Mapuje na: AEIOU Expand upgrading tabulka

model ExpandOpportunity {
  id          String    @id @default(cuid())
  workspaceId String

  // Z worksheetu: "Koho a co modeluji"
  modelSource String

  // Z worksheetu: "Hypotéza k upgradingu"
  hypothesis  String?   @db.Text

  // Z worksheetu: "Proč má smysl"
  rationale   String?   @db.Text

  // Z worksheetu: "Náročnost | Priorita"
  effort      Int       @default(5)  // 1-10
  priority    Int       @default(5)  // 1-10

  // SOP / šablona
  sopUrl      String?
  sopNotes    String?   @db.Text

  // Podmínky checklist z worksheetu
  condHealthyEconomics Boolean @default(false)
  condOptimizationDone Boolean @default(false)
  condHasCapacity      Boolean @default(false)
  condRemovedSelf      Boolean @default(false)

  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt

  workspace   Workspace @relation(fields: [workspaceId], references: [id], onDelete: Cascade)
}
```

---

## Scoring Formulas

### Weight Simple (worksheet):
```
score = impact × confidence ÷ effort
```

### Weight Extended (dashboard priority):
```
total_score = (impact × 0.35) + (strategic_fit × 0.25) + (confidence × 0.15) + (speed × 0.15) - (effort × 0.10)
```

Normalizovat na 0-100 škálu pro zobrazení.

---

## Dashboard Query Logic

**Current Focus** = Initiative WHERE status = IN_PROGRESS, seřazeno podle WeightItem.score DESC, LIMIT 1

**Next Best Action** = WeightItem WHERE decision = DO_NOW AND (žádná napojená iniciativa OR iniciativa = WAITING), order by score DESC, LIMIT 1

**Top Opportunities** = ScanInsight WHERE tags CONTAINS OPPORTUNITY, order by createdAt DESC, LIMIT 3

**Momentum (7 dní)** = COUNT of:
- ScanInsight created last 7 days
- WeightItem created/updated last 7 days
- InitiativeStep completed last 7 days
- PolishTest concluded last 7 days

**Blockers** = Initiative WHERE status = BLOCKED

**SWIPE Stage** = vypočteno z aktivity:
- Scan > Weight: "jsi ve fázi Scan"
- Weight > Implement: "jsi ve fázi Weight"
- Implement aktivní: "jsi ve fázi Implement"
- Polish aktivní: "jsi ve fázi Polish"
- Expand aktivní: "jsi ve fázi Expand"

---

## Indexes (výkon)

```sql
-- Scan
CREATE INDEX idx_scan_workspace ON "ScanInsight"("workspaceId");
CREATE INDEX idx_scan_created ON "ScanInsight"("createdAt" DESC);

-- Weight
CREATE INDEX idx_weight_workspace ON "WeightItem"("workspaceId");
CREATE INDEX idx_weight_score ON "WeightItem"("score" DESC);
CREATE INDEX idx_weight_decision ON "WeightItem"("decision");

-- Initiative
CREATE INDEX idx_initiative_workspace ON "Initiative"("workspaceId");
CREATE INDEX idx_initiative_status ON "Initiative"("status");

-- PolishTest
CREATE INDEX idx_polish_workspace ON "PolishTest"("workspaceId");
```
