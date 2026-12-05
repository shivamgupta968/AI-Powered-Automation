# Orbit — AI-Powered Social Media Automation

A responsive social media planning dashboard built with React + Vite. This starter includes a working local content workflow, editable post queue, calendar preview, channel overview, and an AI copywriting demo.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:5173).

## Production build

```bash
npm run build
npm run preview
```

## Included features

- Premium responsive dark SaaS dashboard
- Overview metrics and performance visualization (sample/demo data)
- Social channel connection status UI (demo states; no OAuth connections configured)
- AI copywriting panel backed by OpenAI and Google Gemini server-side APIs
- Create posts with channel, format, date, time and caption
- Content queue with status filter, search, and remove action
- Browser localStorage persistence for created posts
- Calendar preview and responsive mobile navigation

## Important implementation notes

This is a functional frontend starter, not a fully connected social publishing service. Analytics and channel connection indicators are sample data. Posts are saved in the current browser only; they are not yet stored in a cloud database or automatically published to social networks.

The AI Studio calls the serverless endpoints under `/api/ai`. Configure `OPENAI_API_KEY` and `GEMINI_API_KEY` as Vercel server-side environment variables (never use `VITE_*` for secrets). Auto mode tries OpenAI first and falls back to Gemini. Optional model overrides: `OPENAI_MODEL` and `GEMINI_MODEL`. The API includes input validation and a best-effort per-instance request throttle. Add user authentication and a durable rate limiter before opening this app to the public or enabling paid production usage.

Real publishing requires separate OAuth app registration and platform permissions for each provider (Meta, LinkedIn, YouTube, etc.). Scheduling in production also requires a persistent database and a server-side worker/cron process. These are not represented as completed integrations in this starter.

## Deployment

### Vercel (frontend)
1. Push this folder to a GitHub repository.
2. Import the repository in Vercel.
3. Framework preset: Vite.
4. Build command: `npm run build`.
5. Output directory: `dist`.
6. Deploy.

`vercel.json` includes an SPA fallback rewrite.

## Suggested production roadmap

1. Add authentication and team/workspace roles.
2. Add PostgreSQL or MongoDB persistence and server-side post records.
3. Add user authentication, then harden the AI generation API with durable rate limiting and usage quotas.
4. Add OAuth connections and token refresh for each social platform.
5. Add a queue worker and scheduled publishing jobs.
6. Replace demo analytics with official platform insights APIs.
7. Add tests, rate limits, audit logs and monitoring.

## Tech stack

React 18 · Vite 6 · JavaScript · Lucide React · CSS
