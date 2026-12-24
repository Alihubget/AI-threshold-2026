# 2026: The Year AI Crossed the Threshold

An interactive exhibition in seven chapters about how AI changed in 2026, for academics, university leaders and technologists. It runs entirely in the browser. There is no server, API key or tracking.

**[Open the exhibition](https://alihubget.github.io/AI-threshold-2026/)**. It runs in your browser, with nothing to install.

## Run it

You only need this to change the exhibition or run it offline. Select **Code > Download ZIP** and unzip it, or clone the repository. Then open a terminal in the folder. Requires Node 20.19 or later.

```bash
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run build` | Type-checks, then builds the site into `dist/` |
| `npm run preview` | Serves `dist/` locally |
| `npm run typecheck` | Type-check only |
| `npm run test:e2e` | 25 browser checks against `dist/` (build first; needs Playwright with Chromium) |

`dist/` uses relative paths, so any static host or subfolder works. Open it through a server, not by double-clicking the file.

## Present it

Select **Present** at the top of the page. The tour has 14 stops and lasts about 10 minutes.

| Key | Action |
| --- | --- |
| Right / Left, or a slide clicker | Next / previous stop |
| Space | Pause or play |
| N | Presenter notes (shown on the same screen as the exhibition) |
| Esc | Leave the tour and explore freely |

**Evidence mode** shows the status of each claim where it appears. **Reduce motion** stops animation, and is on by default for visitors whose system asks for it.

## Change the content

All words, figures and links are in `src/content/`. No component needs editing.

| File | Contents |
| --- | --- |
| `sources.ts` | Every source, once. Everything else refers to a source by `id` |
| `capabilities.ts` | Chapter 1, the 2025 and 2026 comparison |
| `models.ts` | Chapter 2, models and the one comparable index |
| `breakthroughs.ts` | Chapter 3, the ten rooms |
| `milestones.ts` | Chapter 4, the timeline and METR estimates |
| `workflow.ts` | Chapter 5, three ways of working and the four gates |
| `research.ts` | Chapter 6, the research map and three questions |
| `responsibilities.ts` | Chapter 7 and the closing message |
| `tour.ts` | Stops, timings, captions and presenter notes |

To add a claim, add its source to `sources.ts`, then write:

```ts
{ text: 'One plain sentence.', status: 'independent', sources: ['source-id'], caveat: 'Optional.' }
```

`status` is `independent` (peer-reviewed, or checked by someone other than the developer), `company` or `experimental`. In `sources.ts`, `reading` records how the source was read: `full`, `checked`, `abstract` or `excerpt`. Please keep it honest, because visitors see it.

Colours and type are at the top of `src/index.css`. Coral always means a person deciding, and blue always means a machine working.

## How it is organised

```
src/content/     words, claims and citations
src/chapters/    one file per chapter
src/demos/       the ten gallery exhibits, each loaded only when opened
src/scenes/      the 3D opening scene
src/components/  evidence drawer, header, presentation mode
src/state/       shared state and tour cues
src/lib/         hooks and small utilities
scripts/         browser checks and screenshots
```

The 3D code loads separately from the text. Without WebGL, the opening shows a still image instead.

## Limits to know about

- An AI coding agent built by Anthropic made this exhibition, which also describes Anthropic’s products.
- Research closed on 23 December 2026. Check fast-moving figures before presenting.
- About half the sources could only be read through search extracts. The References section marks each one.
- The positions on the research map, the weights on the balance and the lengths in the workflow are the curators’ judgement or illustration. The page says so in each place.

## Update the website

GitHub Pages serves the built site from the `gh-pages` branch. After changing `main`, open **Actions > Publish site** and select **Run workflow**. It rebuilds the site and replaces that branch, so never edit `gh-pages` by hand.

In a copy of this repository, run the workflow once, then set **Settings > Pages** to deploy from the `gh-pages` branch, folder `/ (root)`.

## Licence

Code: MIT (`LICENSE`). Exhibition text: CC BY 4.0 (`LICENSE-CONTENT.md`).
