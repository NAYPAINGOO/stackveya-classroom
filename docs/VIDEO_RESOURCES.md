# Video resource catalogue

Source of truth: `src/content/video-resources.ts` (videos) and `src/content/videos.ts` (lessons). All videos are third-party content owned by their creators. StackVeya never downloads, re-hosts or alters them; it shows creator attribution, a “Watch on YouTube” link and loads the privacy-enhanced player (`youtube-nocookie.com`) only after the learner presses **Play**.

Latest check: **9 December 2026** — see `docs/VIDEO_VERIFICATION_REPORT.md` for the per-candidate oEmbed results, response dates and rejected videos.

## Candidates per lesson

Each lesson's `videoIds` is an **ordered candidate list**: the first is the main video, the rest are alternates. Only entries with `status: "verified"` and a valid 11-character ID are playable (`lessonCandidates()`).

| Stage | Lesson | Main video | Alternate(s) |
|---|---|---|---|
| 1 | Introduction to ChatGPT for Website Planning | How to Write User Stories Using ChatGPT — Helena Liu | Generative AI and prompting 101 — Microsoft 365 Developer |
| 1 | Introduction to Figma Wireframing | Figma UI Design Tutorial: Get Started in Just 24 Minutes! — AJ&Smart | Figma UI Design Tutorial - How To Redesign Any Website — AJ&Smart |
| 2 | How to Write Better Prompts | Generative AI and prompting 101 — Microsoft 365 Developer | How to Write User Stories Using ChatGPT — Helena Liu |
| 2 | Introduction to Google AI Studio | Google's FREE Vibe Coding Studio Feature inside of AI Studio — Dan Vega | How to Build & Launch REAL Web Apps (Google AI + Firebase) — Metics Media |
| 3 | Setting Up VS Code | Learn Visual Studio Code in 15 minutes: 2026 Official Beginner Tutorial — Visual Studio Code | — |
| 3 | Understanding Git and GitHub | A brief introduction to Git for beginners — GitHub | — |
| 4 | Building a Frontend Interface Using Google AI Studio | How to Build & Launch REAL Web Apps (Google AI + Firebase) — Metics Media | Dan Vega (as above) |
| 4 | Introduction to React | React in 100 Seconds — Fireship | React Course - Beginner's Tutorial [2022] — freeCodeCamp.org (extended) |
| 4 | Introduction to Tailwind CSS | Tailwind in 100 Seconds — Fireship | Learn Tailwind CSS – Course for Beginners — freeCodeCamp.org (extended) |
| 5 | Understanding PostgreSQL | Learn PostgreSQL Tutorial - Full Course for Beginners — freeCodeCamp.org (extended) | Getting Started with Supabase — Supabase |
| 5 | Creating an ERD | ER Diagrams Explained (Design a Database Like an Engineer) — Generalist Programmer | freeCodeCamp PostgreSQL course |
| 6 | Introduction to Node.js and Express | Intro to Backend Web Development – Node.js & Express — freeCodeCamp.org (extended; uses MongoDB) | — |
| 6 | Testing APIs Using Postman | Postman Beginner's Course - API Testing — freeCodeCamp.org (extended) | freeCodeCamp Node.js & Express course |
| 8 | Introduction to Playwright | Introduction to Playwright for End-to-End Testing — This Dot Media | — |
| 9 | Deploying a Website Using Vercel and Render | Deploying Next.js to Vercel — Vercel | How to Deploy Backend on Render — Throne8 |
| 10 | Introduction to GitHub Actions | How to use GitHub Actions — GitHub | — |

The previous React video (SuperSimpleDev, `TtPXvEcE11E`) failed the oEmbed check twice and has been replaced; it stays in the catalogue as `needs-review` for the audit trail and is not shown to students.

“Short” and “Extended” come from the title and course format, not a measured duration. Extended tutorials list the **topics** to focus on; no durations or timestamps are stored or shown.

## Lesson player (`LessonVideoPlayer` in `src/components/video/video-embed.tsx`)

- **Click-to-load:** nothing is requested from YouTube until **Play** is pressed.
- **Error detection:** on Play, the official YouTube IFrame Player API (`https://www.youtube.com/iframe_api`) is loaded and the player is created on the `https://www.youtube-nocookie.com` host. Its `onError` event (codes 2, 5, 100, 101, 150, 153) marks that video as not playable for this session and shows the reason. We do **not** rely on the iframe `onerror` attribute (it does not fire for YouTube player errors).
- **No automatic rotation:** the failed video stays selected with a message; the learner presses **Try another video** or picks an alternate from the selector.
- **Fallback when the API script is blocked** (e.g. by a campus filter): a plain privacy-enhanced iframe is shown with a notice that problems can't be detected automatically, plus **Try another video**.
- **Session memory:** the chosen video and any failures are stored in `sessionStorage` (`stackveya:video:<lesson>`), so a reload keeps the learner's choice. Nothing is sent to the server.
- **All candidates failed:** the lesson shows **“No currently verified embeddable video”**, keeps the written steps and official resources, offers each video's YouTube link and the report form, and **never marks the lesson complete automatically**.
- Every candidate has its own **Watch on YouTube** link and **Report a problem** form (`video_reports`).

## Re-verifying

`npm run videos:verify` (needs internet) checks every candidate of every lesson with oEmbed and writes `docs/VIDEO_VERIFICATION_REPORT.md` with: lesson, position, title, creator, YouTube ID, oEmbed result, title/channel match, selection status, date and failure reason. It exits non-zero if anything needs attention. `npm run videos:list` parses the catalogue without network access (used in CI).

## Adding or replacing a video

1. Open the exact video on YouTube and confirm it is public, English, relevant and beginner-appropriate.
2. Check `https://www.youtube.com/oembed?url=<url>&format=json` returns the title and channel (embedding allowed).
3. Add an entry to `src/content/video-resources.ts` with the exact oEmbed title as `title`, the channel name as `creator`, the URL, 11-character `youtubeId`, `status: "verified"`, today's `checkedOn`, objective, follow-up task and (for long courses) `focus` topics — no timestamps.
4. Add its `id` to the lesson's `videoIds` in the order you want it offered.
5. Run `npm test` (catalogue rules) and `npm run videos:verify`.
6. Learner reports appear in Admin console → Video problem reports.
