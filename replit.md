# RateCard

A freelance rate calculator and proposal generation tool built with React + Vite + Tailwind CSS.

## Architecture

### Frontend (`artifacts/ratecard/`)
- React + Vite + Tailwind CSS with shadcn/ui components
- Wouter for client-side routing
- TanStack React Query via generated hooks from `@workspace/api-client-react`
- jsPDF (v4) for PDF export

**Pages:**
- `/` — 4-step rate calculator (niche → experience → market → project type) with smart rate output (low/mid/high ranges)
- `/proposal/new` — Proposal builder with scope builder, AI content generation, PDF export, and share link
- `/proposal/:id` — Edit existing proposal
- `/proposal/:id/view` — Public shareable proposal view for clients
- `/history` — Rate calculation history with stats

### Backend (`artifacts/api-server/`)
- Express server with Drizzle ORM + PostgreSQL
- Anthropic Claude integration (via Replit AI Integrations proxy) for generating proposal intro paragraphs and terms
- All routes under `/api/` prefix

**API Routes:**
- `GET/POST /api/proposals` — List and create proposals
- `GET/PUT/DELETE /api/proposals/:id` — CRUD single proposal
- `GET /api/proposals/:id/share` — Public share route (by shareToken)
- `GET/POST /api/calculations` — List and save rate calculations
- `GET /api/calculations/stats` — Aggregated stats
- `POST /api/ai/generate-proposal-content` — Generate intro + terms via Claude

### Database Schema (`lib/db/src/schema/`)
- `proposals` table — stores full proposal data including deliverables (jsonb) and rates (jsonb)
- `calculations` table — stores rate calculation history

### Shared Libraries
- `lib/api-spec/openapi.yaml` — Single source of truth for API contract
- `lib/api-client-react/` — Generated React Query hooks (via Orval)
- `lib/api-zod/` — Generated Zod validation schemas
- `lib/db/` — Drizzle ORM DB client and schema
- `lib/integrations-anthropic-ai/` — Anthropic AI client wrapper

## Rate Calculation Logic
- Base rates by niche: design=$85, dev=$100, writing=$65, video=$90, marketing=$75
- Experience multipliers: 0-2=0.7x, 3-5=1.0x, 6-10=1.35x, 10+=1.7x
- Market multipliers: US=1.0x, UK=0.85x, EU=0.8x, Asia=0.55x, Other=0.65x
- Low = mid * 0.8, High = mid * 1.25
- Project minimum = hourly * 10 hours
- Retainer = hourly * 40 hours

## AI Integration
Uses Replit AI Integrations (Anthropic) — no user API key needed. Billed to Replit credits.
Environment variables: `AI_INTEGRATIONS_ANTHROPIC_BASE_URL`, `AI_INTEGRATIONS_ANTHROPIC_API_KEY`

## Development
- Frontend: `pnpm --filter @workspace/ratecard run dev`
- API server: `pnpm --filter @workspace/api-server run dev`
- Codegen: `pnpm --filter @workspace/api-spec run codegen`
- DB migration: `pnpm --filter @workspace/db run push`
