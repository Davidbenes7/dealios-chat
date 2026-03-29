# SWIPE App — Growth Operating Cockpit

Nadstavba nad SwipeScale. Denně ti říká: **"Toto je tvůj jeden nejdůležitější krok dnes."**

Framework: **S**can → **W**eight → **I**mplement → **P**olish → **E**xpand

---

## Stack
- Next.js 14 + TypeScript
- Tailwind CSS + shadcn/ui
- PostgreSQL + Prisma
- OpenAI GPT-4o (AI growth advisor)
- NextAuth.js

## Dokumentace
- [PRD.md](./PRD.md) — Product Requirements
- [DATA_MODEL.md](./DATA_MODEL.md) — DB schema
- [ARCHITECTURE.md](./ARCHITECTURE.md) — Tech architecture
- [ROADMAP.md](./ROADMAP.md) — Roadmap
- [AEIOU_WORKSHEET.md](./AEIOU_WORKSHEET.md) — Zdrojový worksheet
- [CLAUDE_WORKLOG.md](./CLAUDE_WORKLOG.md) — Build log

## Quick Start

```bash
# Install
pnpm install

# DB setup
pnpm prisma generate
pnpm prisma migrate dev

# Dev server
pnpm dev
```

## Status
🟡 **Planning phase** — dokumentace hotová, čeká na potvrzení tech decisions před buildem.
