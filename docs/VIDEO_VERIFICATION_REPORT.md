# Video verification report — 9 December 2026 (re-check attempted 10 December 2026)

> **Status: PARTIAL — not live-verified.** On 10 December 2026 a fresh check was attempted. The build shell cannot reach YouTube (proxy policy 403), the web-fetch tool returned only stored copies (e.g. `Tn6-PIqc4UM` from 2026-09-23), YouTube watch pages returned bot protection, and the caption endpoint is disallowed. Spoken language therefore has **not** been confirmed from audio or captions for any video. The `videos` job in `.github/workflows/ci.yml` runs `scripts/verify-videos.mjs` live on a GitHub runner and uploads the regenerated report; a lecturer must still watch each video once to confirm language and suitability.

**How this report was produced.** The build container has no internet access, so `npm run videos:verify` (which calls YouTube's oEmbed endpoint for every candidate) could not run here: every request failed with `fetch failed`. The checks below were made instead through the assistant's web-fetch tool, which requested `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=<ID>&format=json` for each video. A 200 response with a title and channel means the video was public and allowed embedding **at the time of that response**.

Some responses were served from the web-fetch tool's cache rather than fetched live; their retrieval date is shown. **Before students use the platform, run `npm run videos:verify` from a networked machine**; it regenerates this file from live responses and exits non-zero if any candidate fails.

Title/channel match compares the oEmbed `title` and `author_name` with the catalogue's `title` and `creator` fields in `src/content/video-resources.ts`. No durations or timestamps are stored for any video.

## Lesson candidates

| Lesson | Position | Video title | Creator | YouTube ID | oEmbed | Title / channel match | Selection status | oEmbed response date | Notes |
|---|---|---|---|---|---|---|---|---|---|
| chatgpt-website-planning | main | How to Write User Stories Using ChatGPT | Helena Liu | LY0DsQr3YSg | 200 | ✓ / ✓ | main (shown) | 2026-12-09 | |
| chatgpt-website-planning | alt 1 | Generative AI and prompting 101 | Microsoft 365 Developer | PGI6oxbcYDc | 200 | ✓ / ✓ | alternate (shown) | 2026-12-09 | |
| better-prompts | main | Generative AI and prompting 101 | Microsoft 365 Developer | PGI6oxbcYDc | 200 | ✓ / ✓ | main (shown) | 2026-12-09 | |
| better-prompts | alt 1 | How to Write User Stories Using ChatGPT | Helena Liu | LY0DsQr3YSg | 200 | ✓ / ✓ | alternate (shown) | 2026-12-09 | |
| google-ai-studio-intro | main | Google's FREE Vibe Coding Studio Feature inside of AI Studio | Dan Vega | 11L34s72s6U | 200 | ✓ / ✓ | main (shown) | 2026-12-08 (cached) | |
| google-ai-studio-intro | alt 1 | How to Build & Launch REAL Web Apps (Google AI + Firebase) | Metics Media | DC4nSUX9pCc | 200 | ✓ / ✓ | alternate (shown) | 2026-12-08 (cached) | Firebase stack; note shown |
| google-ai-studio-frontend | main | How to Build & Launch REAL Web Apps (Google AI + Firebase) | Metics Media | DC4nSUX9pCc | 200 | ✓ / ✓ | main (shown) | 2026-12-08 (cached) | |
| google-ai-studio-frontend | alt 1 | Google's FREE Vibe Coding Studio Feature inside of AI Studio | Dan Vega | 11L34s72s6U | 200 | ✓ / ✓ | alternate (shown) | 2026-12-08 (cached) | |
| figma-wireframing | main | Figma UI Design Tutorial: Get Started in Just 24 Minutes! | AJ&Smart | FTFaQWZBqQ8 | 200 | ✓ / ✓ | main (shown) | 2026-09-27 (cached) | |
| figma-wireframing | alt 1 | Figma UI Design Tutorial - How To Redesign Any Website (A Beginner's Guide) | AJ&Smart | fcWahZqGU44 | 200 | ✓ / ✓ | alternate (shown) | 2026-12-09 | |
| vscode-setup | main | Learn Visual Studio Code in 15 minutes: 2026 Official Beginner Tutorial | Visual Studio Code | f8_uF_IDV50 | 200 | ✓ / ✓ | main (shown) | 2026-10-13 (cached) | Only one candidate |
| react-intro | main | React in 100 Seconds | Fireship | Tn6-PIqc4UM | 200 | ✓ / ✓ | main (shown) | 2026-09-23 (cached) | Replaces the failed SuperSimpleDev course |
| react-intro | alt 1 | React Course - Beginner's Tutorial for React JavaScript Library [2022] | freeCodeCamp.org | bMknfKXIFA8 | 200 | ✓ / ✓ | alternate (shown) | 2026-09-23 (cached) | Extended; 2022 tooling note shown |
| tailwind-intro | main | Tailwind in 100 Seconds | Fireship | mr15Xzb1Ook | 200 | ✓ / ✓ | main (shown) | 2026-11-03 (cached) | v4 configuration note shown |
| tailwind-intro | alt 1 | Learn Tailwind CSS – Course for Beginners | freeCodeCamp.org | ft30zcMlFao | 200 | ✓ / ✓ | alternate (shown) | 2026-11-20 (cached) | Extended; version not stated, note shown |
| postgresql-intro | main | Learn PostgreSQL Tutorial - Full Course for Beginners | freeCodeCamp.org | qw--VYLpxG4 | 200 | ✓ / ✓ | main (shown) | 2026-10-21 (cached) | Extended |
| postgresql-intro | alt 1 | Getting Started with Supabase | Supabase | i_bPeTZVlg0 | 200 | ✓ / ✓ | alternate (shown) | 2026-10-22 (cached) | |
| create-erd | main | ER Diagrams Explained (Design a Database Like an Engineer) | Generalist Programmer | Vea8Fufn2zU | 200 | ✓ / ✓ | main (shown) | 2026-10-21 (cached) | |
| create-erd | alt 1 | Learn PostgreSQL Tutorial - Full Course for Beginners | freeCodeCamp.org | qw--VYLpxG4 | 200 | ✓ / ✓ | alternate (shown) | 2026-10-21 (cached) | |
| node-express-intro | main | Intro to Backend Web Development – Node.js & Express Tutorial for Beginners | freeCodeCamp.org | KOutPbKc9UM | 200 | ✓ / ✓ | main (shown) | 2026-11-08 (cached) | Uses MongoDB; note shown. Only one candidate |
| postman-api-testing | main | Postman Beginner's Course - API Testing | freeCodeCamp.org | VywxIQ2ZXw4 | 200 | ✓ / ✓ | main (shown) | 2026-09-30 (cached) | Extended |
| postman-api-testing | alt 1 | Intro to Backend Web Development – Node.js & Express Tutorial for Beginners | freeCodeCamp.org | KOutPbKc9UM | 200 | ✓ / ✓ | alternate (shown) | 2026-11-08 (cached) | Includes Postman testing |
| git-github | main | A brief introduction to Git for beginners \| GitHub | GitHub | r8jQ9hVA2qs | 200 | ✓ / ✓ | main (shown) | 2026-10-24 (cached) | Only one candidate |
| playwright-intro | main | Introduction to Playwright for End-to-End Testing with Debbie O'Brien \| JS Drops | This Dot Media | lCb9JoZFpHI | 200 | ✓ / ✓ | main (shown) | 2026-12-08 (cached) | Only one candidate |
| deploy-vercel-render | main | Deploying Next.js to Vercel | Vercel | AiiGjB2AxqA | 200 | ✓ / ✓ | main (shown) | 2026-12-08 (cached) | |
| deploy-vercel-render | alt 1 | How to Deploy Backend on Render \| Node.js / Express Deployment Step by Step \| Easy Tutorial | Throne8 | fMiGadGO7jg | 200 | ✓ / ✓ | alternate (shown) | 2026-12-08 (cached) | |
| github-actions-intro | main | How to use GitHub Actions \| GitHub for Beginners | GitHub | BQrohJ3PT7I | 200 | ✓ / ✓ | main (shown) | 2026-11-14 (cached) | Only one candidate |

Summary: 16 lessons, 27 lesson candidates, 21 unique videos, all returned oEmbed metadata matching the catalogue. 11 lessons have at least one alternate; 5 lessons (vscode-setup, node-express-intro, git-github, playwright-intro, github-actions-intro) have a single candidate.

## Checked and not used

| YouTube ID | Title (from oEmbed) | Creator | Result | Reason not used |
|---|---|---|---|---|
| TtPXvEcE11E | React Tutorial Full Course - Beginner to Pro (React 19, 2025) | SuperSimpleDev | oEmbed error (client error) on 2026-12-08 and 2026-12-09 | Could not be confirmed embeddable. Kept in the catalogue as an audit record with status `needs-review`; not assigned to any lesson |
| VklI5-WvCCc | Tutorial Tailwind CSS 4.0 | WPU | 200 | Indonesian-language channel; lessons require English |
| D9kRwAeQAYs | (no metadata) | — | oEmbed error (client error) | Could not be verified |
| I0RQaztZulA | Postman API Testing Tutorial 🔥 | Automate with Rakesh | 200 | Spoken language could not be confirmed |
| Q1p2ll7k3mc | Postman Full Course for Beginners \| Learn API Testing Step by Step | SQA World | 200 | Spoken language could not be confirmed |
| aXkAHmy7cvQ | React 19 Tutorial for Beginners: Full Guide in One Video | Patel MernStack | 200 | Spoken language could not be confirmed; better-known English alternatives available |
| 2AkwD3PCJW0 | Software Project Planning | Anuradha Fernando | 200 | Spoken language and fit could not be confirmed |

## Language

All videos in use are from English-language channels (freeCodeCamp.org, GitHub, Visual Studio Code, Vercel, Supabase, Fireship, Microsoft 365 Developer, AJ&Smart, This Dot Media, Dan Vega, Metics Media, Helena Liu, Generalist Programmer, Throne8). Language was judged from the channel and title; the audio was not reviewed. A lecturer should watch each video once before the semester and use **Report a problem with this video** if any is unsuitable.
