# Smart Dealership

Smart Dealership is a React + Vite configurator for premium electric cars. It uses generated SVG visuals, demo vehicle data, and a local product-guide assistant so the app can run cleanly without any legacy vendor dependencies.

## Current Scope

- Model selection for three Aurix demo vehicles
- Dashboard with branded hero visuals and quote summary
- Configuration workspace with option constraints and live visual feedback
- Offer view with equipment breakdown and local change / reserve flows
- Debug text-edit workflow for content review

## Team Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Link the project to Vercel

If this is your first time running the app locally, log in and link the workspace:

```bash
npx vercel login
npx vercel link
```

### 3. Pull shared environment variables

The team should use Vercel as the source of truth for shared secrets such as the OpenAI key.

```bash
npx vercel env pull .env.local
```

This creates a local `.env.local` file from the project's Vercel environment variables.

Required environment variables:

- `OPENAI_API_KEY`: server-side OpenAI API key
- `OPENAI_MODEL` optional, defaults to `gpt-4o-mini`

Important:

- Do not put the OpenAI key in a `VITE_` env var.
- Do not commit `.env.local`.
- Do not hardcode secrets in frontend code.

### 4. Run the app locally

For full local development, including the `api/` serverless functions and real chat:

```bash
npx vercel dev
```

If you only want to run the frontend UI without the serverless API routes:

```bash
npm run dev
```

Use `npx vercel dev` when you want the chat to call the real OpenAI API.

### 5. Build the app

```bash
npm run build
```

## Shared OpenAI Chat Setup

The in-app chat calls the real OpenAI API through `/api/chat`.

Recommended team workflow:

- Store `OPENAI_API_KEY` in Vercel project environment variables
- Optionally store `OPENAI_MODEL`
- Let each teammate pull those values locally with `npx vercel env pull .env.local`

### Vercel Project Setup

In the Vercel project settings, add:

- `OPENAI_API_KEY`
- `OPENAI_MODEL` optional

Apply them to the environments you use:

- `Development`
- `Preview`
- `Production`

Redeploy after adding or changing environment variables.

## Main Folders

```text
src/
  components/
  contexts/
  data/
  lib/
  pages/
public/
  visuals/
api/
```

## Notes

- Demo vehicle data lives in `src/data/carCatalog.ts`.
- The app no longer depends on the original external quote API flow.
- The current UI is optimized around the Aurix car experience, not the original reference project.
