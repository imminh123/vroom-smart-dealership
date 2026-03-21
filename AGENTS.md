# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm install                     # Install dependencies
npx vercel env pull .env.local  # Pull environment variables from Vercel

npm run dev        # Frontend-only dev server (no API routes)
npx vercel dev     # Full-stack dev server (includes /api/* serverless functions)

npm run build      # Type-check + Vite production build
npm run lint       # ESLint
npm run preview    # Preview production build locally
```

There are no test scripts — no test framework is configured.

## Architecture

**React 18 SPA** (Vite + TypeScript) with Vercel serverless API routes. Premium EV car configurator for a fictional brand "Aurix."

### Routing (`src/App.tsx`)

Four routes wrapped in nested Context providers:
- `/` → `ModelSelector` — car model selection
- `/dashboard` → `Dashboard` — hero + quote summary + AI chat
- `/specifications` → `Specifications` — car configuration workspace
- `/quote` → `Quote` — finalized offer view

Context hierarchy (outermost first): `QuoteProvider` → `ConfigurationProvider` → `TextEditProvider` → `ChatProvider`

### API Routes (`/api/`)

Vercel serverless functions. In dev, a custom Vite plugin (`localApiPlugin` in `vite.config.ts`) intercepts `/api/*` requests and routes them to the corresponding `api/*.ts` handlers — no separate server needed.

- `chat.ts` — POST to OpenAI (gpt-4o-mini) with quote context; returns markdown product guidance
- `track.ts` — POST analytics events to Neon PostgreSQL (batched, fire-and-forget)
- `send-text-edits.ts` — POST content edits via Resend email (debug mode only)
- `migrate.ts` — DB migration runner

### State Management

All state via React Context (`src/contexts/`):
- **QuoteContext** — selected vehicle quote loaded from URL `?quoteId=` param
- **ConfigurationContext** — car customization selections, constraint resolution, image config
- **ChatContext** — AI advisor messages and chat session
- **TextEditContext** — debug mode for editing equipment descriptions

### Data Flow

All vehicle data is demo-only (`src/data/`). No live dealer API. `demoQuotes.ts` holds three pre-built quotes (Eclipse GT, Atlas Touring, Nova RS). `productDescriptions.ts` drives specs/options.

### Option Constraints System

`src/lib/constraints.ts` computes which options are available/disabled based on current selections. Options carry `incompatibleWith`, `requiresAll`, and `requiresOne` fields. `computeOptionStates()` is the main resolver — called on every selection change.

### Theming

`applyAppTheme()` in `src/lib/theme.ts` injects brand colors as CSS variables. Tailwind config references these vars (`brandHighlight`, `brandSecondary`). Currently uses Aurix theme (warm gold + navy).

### SVG Visuals

Car images are SVGs in `public/visuals/`. `src/lib/skuImageMapping.ts` maps selected option SKUs to visual config, and `deriveImageConfig()` produces the final config used by `ConfigImage`.

### Environment Variables

Required in `.env.local` (pulled via `npx vercel env pull`):

| Variable | Purpose |
|---|---|
| `OPENAI_API_KEY` | Server-side only; used in `api/chat.ts` |
| `OPENAI_MODEL` | Optional; defaults to `gpt-4o-mini` |
| `DATABASE_URL` | Neon PostgreSQL for analytics |
| `RESEND_API_KEY` | Email service for text-edit submissions |

### Path Aliases

`@/*` resolves to `./src/*` (configured in both `vite.config.ts` and `tsconfig.json`).
