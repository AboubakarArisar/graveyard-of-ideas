# The Graveyard of My Ideas

I once committed “portfolio completed”. There are nine public repos with “portfolio” in the name.

Welcome to the part of [my portfolio](https://aboubakarisar.tech) that usually stays in the basement. Dig up a project, read its embarrassingly specific obituary, and vote for a comeback. Try petting the ghost.

## A guided tour

- **Buried** is where my 30-day challenge spent 29 days.
- **Almost alive** has enough working parts to tempt me back.
- **Retired** includes old releases that served their purpose.
- **Lab** is for experiments, practice and tiny reusable tools.
- **Classified** entries come from a single number. They have no relationship to any particular private repo.
- **Survivors** links to eight public projects from the ten on my portfolio.

The night scene combines original painted artwork with a Three.js particle shader, floating 3D leaves and a pointer-controlled camera. The glow and artwork remain visible without WebGL. Three.js r160 and its MIT license are bundled in public. No package installation is required.

## Run locally

Use Node 22.13+ or 24. In this directory run `npm start`, then open http://127.0.0.1:4173. Run `npm test` for the data and voting checks. No installation needed.

## Cloudflare Workers

Connect this repo to Workers Builds on main. Leave build command empty and deploy with `npx wrangler deploy`. The public directory is served as static assets. A SQLite Durable Object stores shared votes and candles under a unique project/action/browser key. No secrets needed. A browser ID is randomly generated. This is a casual poll and clearing storage permits a new vote. The local Node demo defaults to browser-only counts. The optional Node endpoint supports Upstash as an alternative.

The public commit excerpts are curated snapshots. Only add explicitly public commits to the commits array with sha, date and message. Never put private GitHub exports or credentials in the public folder.

## Update the cemetery

Edit public/data.json. Copy one public plot, change its unique GitHub slug, dates, language, category, joke and lesson. Use trusted text only. Renaming a slug also changes its voting key. Update the classified count alone for private work. Do not import a GitHub dump. Keep the summary numbers and launch copy in sync when refreshing the snapshot.

## How I counted

On 12 December 2026 my [GitHub account](https://github.com/AboubakarArisar) had 171 owned repositories, 107 public and 64 private. My portfolio featured 10 products. A single product may have separate frontend and backend repositories. Dividing 10 by 171 gives a playful 5.8% ratio, not a completion rate.

GitHub language searches returned 62 JavaScript and 45 TypeScript matches. Across 101 public histories with two usable endpoints, I counted calendar days inclusively between the earliest and latest indexed commit dates. Median 7, average 123, 31 single-day spans. Nine last commits fell in November 2026. Imported history and later README edits can stretch the average. The oldest last commit in this sample belonged to pindaricoders on 8 March 2023. That doesn't tell us why work stopped. Categories and causes are editorial jokes. The dates are the evidence.

Made in Pakistan by [Abou Bakar Arisar](https://aboubakarisar.tech).

## Visitor log and audio

Open /analytics on the Worker to see aggregate counters. The browser sends event types and public slugs only. The once-per-day estimate uses a local UTC date stamp. Traffic totals live in a separate SQLite Durable Object. GPC and DNT suppress analytics. The Web Audio soundtrack starts only on request and pauses in background tabs. The local Node demo does not supply Cloudflare analytics.
