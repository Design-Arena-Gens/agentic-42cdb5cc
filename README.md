# Agentic Studio

Agentic Studio is a Next.js workspace that assembles an end-to-end creative automation agent. Feed the interface a campaign brief and the agent generates AI-inspired imagery, synthesizes short-form video, and pushes the compiled payload to every selected social destination in a single click.

> **Stack**: Next.js 14 (App Router) • React 18 • Tailwind CSS • TypeScript • Zustand-less state hooks • Mocked multi-platform upload connectors

## Quickstart

```bash
npm install
npm run dev
# open http://localhost:3000
```

### Environment variables

Live uploads require platform credentials. During development the connectors simulate API calls when credentials are missing. Define any of the following to integrate with live APIs:

```
META_GRAPH_API_TOKEN=<instagram + facebook uploads>
YOUTUBE_API_KEY=<youtube shorts uploads>
TIKTOK_ACCESS_TOKEN=<tiktok content posting api>
X_BEARER_TOKEN=<x media upload>
LINKEDIN_ACCESS_TOKEN=<linkedin ugc api>
PINTEREST_ACCESS_TOKEN=<pinterest idea pins>
```

## How it works

- **Campaign blueprint** — Configure prompt narrative, brand voice, CTA, aspect ratios, video length, and platform targets.
- **Generative pass** — Client-side routines translate prompts into vivid canvases and record kinetic WebM motion using `MediaRecorder` for instant previews.
- **Distribution** — Assets are posted to `/api/upload`, persisted in `public/uploads`, and routed through modular connectors that either call real APIs (when tokens exist) or simulate the upload pipeline.
- **Telemetry** — Real-time status updates track generation, upload orchestration, and cross-network responses.

The codebase is structured for Vercel deployment and ships with Tailwind styling, glassmorphism UI shells, and reusable modules under `lib/` for generation, storage, and social connectors.

## Commands

| Script | Description |
| --- | --- |
| `npm run dev` | Start local development server |
| `npm run build` | Create an optimized production build |
| `npm start` | Serve previously built production bundle |
| `npm run lint` | Run Next.js ESLint checks |

## Deploying

The project is optimized for Vercel. After running `npm run build` locally, deploy with:

```bash
vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-42cdb5cc
```

Once live, verify DNS propagation:

```bash
curl https://agentic-42cdb5cc.vercel.app
```

## Folder map

```
app/
  api/upload/route.ts     # Persists assets + executes social connectors
  page.tsx                # Main experience orchestrating the agent
  layout.tsx              # Root layout + glassmorphism chroma
components/
  automation-timeline.tsx # Stage telemetry timeline
  destination-selector.tsx# Platform toggles with rich copy
  generation-preview.tsx  # Image + video preview surface
  upload-summary.tsx      # Distribution receipt log
hooks/
  useAgentOrchestrator.ts # Core orchestrator hook
lib/
  generation/             # Canvas + motion synthesis helpers
  social/                 # Platform metadata + upload connectors
  workflows/upload.ts     # Client-side upload manifesting
  storage.ts              # Persist assets into /public/uploads
public/uploads/           # Generated asset dropbox
```

## Notes

- Image and video synthesis are client-side demos; plug in your preferred AI endpoints if you need photoreal fidelity.
- Upload connectors ship in simulation mode by default. Provide credentials to hit live APIs.
- All generated artefacts are written to `public/uploads` for quick inspection and CDN hosting in production.

Enjoy orchestrating your launches ⚡️
