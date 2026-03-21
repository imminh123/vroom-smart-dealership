# Smart Dealership

Smart Dealership is a React + Vite configurator for premium electric cars. It uses generated SVG visuals, demo vehicle data, and a local product-guide assistant so the app can run cleanly without any legacy vendor dependencies.

## Current Scope

- Model selection for three Aurix demo vehicles
- Dashboard with branded hero visuals and quote summary
- Configuration workspace with option constraints and live visual feedback
- Offer view with equipment breakdown and local change / reserve flows
- Debug text-edit workflow for content review

## Getting Started

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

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
