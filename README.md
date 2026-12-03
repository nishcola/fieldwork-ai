# Fieldwork AI

An AI learning portal for high school students. All website source, tests, assets, and runtime code live in this folder.

## Start

Use Node.js 22.12 or newer. Add your key to `.env`:

```dotenv
GEMINI_API_KEY=your_key_here
```

Then run:

```sh
npm ci
npm run dev
```

Open http://localhost:4321. The site and `/api/ai` endpoint run together. Restart the server after changing `.env`. The key stays on the server and is never included in the browser bundle.

That is the only required AI setting. `GEMINI_MODEL` is optional and defaults to `gemini-3.5-flash-lite`. Set it to any supported Gemini model ID if you want a specific model. Availability and output depend on the selected model and your account.

## Production

```sh
npm run build
npm start
```

The build creates the website in `dist/` and a portable Node server in `dist-server/`. The server serves both the website and `/api/ai`, loads `.env`, and accepts an optional `PORT` variable. The same code works on hosts that run Node.js. Set the key as a server environment variable if your host manages secrets for you. Do not use a `PUBLIC_` prefix.

`server/ai.ts` is the hosting-independent Gemini handler. `server/dev.ts` connects it to local development; `server/start.ts` connects it to the production server. A thin Netlify function adapter is also included. Static-only hosts need a server or function for AI requests because a browser cannot keep an API key private.

The endpoint supports prompt responses and rubric-based reflection feedback. It validates the lesson, accepts up to 1,600 input characters, requests at most 768 output tokens for prompts or 1,024 for reflections, and aborts after 15 seconds. It returns useful errors for missing credentials, rate limits, unavailable models, and empty answers. Responses never affect assessment results or XP. All missions also work with the written examples.

Deployment remains with the owner. Live prompt responses and structured reflection feedback were verified on October 24 after the owner configured the key. Automated tests also cover mocked provider states. Protocol details follow the [Gemini API documentation](https://ai.google.dev/api/generate-content).

## Reflections

Each mission has an answer field under “A moment to reflect”. Gemini evaluates three criteria worth two points each: answering the question, explaining the reasoning, and applying the lesson. Server-owned guidance is specific to each mission, and structured JSON is validated before the score is accepted. The server calculates the total. Feedback and the submitted answer are saved with local progress and removed by Reset progress. Reflection grades are separate from mission XP and badges.

The default `gemini-3.5-flash-lite` model is listed with free input/output on the [Gemini pricing page](https://ai.google.dev/gemini-api/docs/pricing). Account quotas and model availability are controlled by Google. Live Gemini requests were verified after the owner configured the key, including browser rendering and feedback restoration after refresh. Tests cover mocked provider responses, errors, grading validation, persistence, and retry behavior.

## Verify

```sh
npm run build
npm test
npm run preview -- --port 4322
```

For browser tests against the preview:

```sh
npx playwright install chromium firefox webkit
npm run test:e2e
```

On this workstation, use `PLAYWRIGHT_BROWSERS_PATH=/private/tmp/fieldwork-pw`. `node scripts/audit-capture.mjs` captures the light and dark designs at phone, tablet, desktop, and wide-monitor sizes. The preview uses the built Node server and includes the AI endpoint, just like `npm start`. It loads `.env`, binds to 127.0.0.1 by default, and accepts `--port` and `--host`. Rebuild after changing application or server code.

## Source layout

`src/data` holds the twelve mission definitions, curriculum, and sources. `src/lib` contains classifier and progress logic. `src/components` contains playable missions, the world map, basecamp, labs, and progress displays. `src/pages` contains routes. `server` holds the portable API and Node integration. `public` contains artwork, font licenses, and the learning checklist. Competition preparation and image provenance are in the parent project’s `docs/` folder.

## Mission lessons and page transitions

Each of the twelve missions starts with an open lesson and worked example. `src/data/missionLessons.ts` contains the reading and experiment instructions. Technical terms are explained within each lesson so the map can be explored in any order. The Resources glossary and mission feedback use the same plain language.

The shared layout uses [Astro ClientRouter](https://docs.astro.build/en/guides/view-transitions/) for page changes, with a uniform 180ms viewport fade, no layout resizing animation, a stable header, theme synchronization, and reduced-motion support. Verification and screenshots for this refinement are recorded in `../docs/LESSON-AND-LAYOUT-REFINEMENT.md`.

The mobile navigation collapses into a Menu control. Basecamp has six distinct SVG buildings shared by desktop and portrait scenes, and trials appear as labeled flags above the mission path. `src/scripts/motion.ts` observes newly inserted content for scroll reveals. Student tool links and their official feature sources live in `src/data/studentTools.ts`. See `../docs/CAMP-AND-MOTION-REFINEMENT.md` for the latest captures and verification.

## Complete live examples

The garden prompt includes an editable draft outline as well as the task, context, constraints, and reply format. Defaults and combined input validation live in `src/data/promptExercise.ts`; the interface is `src/components/PromptLab.tsx`. Editing a field requires rebuilding before another live request. The complete message must fit 1,600 characters. Other school-project drafts are supported.

See `../docs/LIVE-AI-DEFAULTS-AUDIT.md` for recorded live Gemini checks, including a modified draft and reflection persistence. `../docs/ENJOYABILITY-AUDIT.md` contains the separate gameplay assessment and proposed next changes.
