# DriveMate

AI-powered car maintenance tracker for non-mechanic car owners. Add your vehicle, get a personalised maintenance schedule, and log service history — all in one place.

## Stack

- **Frontend**: Angular 21 (standalone components, signals, strict mode)
- **Backend/Auth**: Supabase (PostgreSQL + Row Level Security + email/OAuth auth)
- **Hosting**: Cloudflare Workers Static Assets (SPA + API routes in one Worker)
- **AI**: Anthropic Claude via a server-side proxy (`POST /api/ai`)
- **VIN lookup**: AutoRef EU → NHTSA via server-side proxy (`POST /api/vin`)
- **CI**: GitHub Actions → auto-deploy on merge

## Getting started

```bash
npm install
npm start        # dev server at http://localhost:4200
```

## Commands

| Command         | Description                 |
| --------------- | --------------------------- |
| `npm start`     | Dev server with hot reload  |
| `npm run build` | Production build to `dist/` |
| `npm test`      | Unit tests via Vitest       |
| `npm run watch` | Dev build in watch mode     |

## Project structure

```
src/app/          # Standalone components, services, routes
src/main.ts       # Bootstrap entry
src/styles.scss   # Global styles
public/           # Static assets
context/          # 10x workflow artifacts (PRD, tech-stack, change plans)
```

## Key constraints

- **Data isolation**: every Supabase query is gated by Row Level Security — one user can never read another user's data.
- **AI source attribution**: no maintenance item is rendered without a traceable source (manufacturer schedule or service record).
- **API keys stay server-side**: the Anthropic API key never reaches the SPA — all AI calls go through the Cloudflare Worker proxy.

## Deployment

```bash
npx wrangler deploy    # deploys SPA + Worker API routes atomically
```

CI auto-deploys to Cloudflare on merge to `master`.
