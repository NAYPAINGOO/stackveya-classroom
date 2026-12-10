#!/usr/bin/env node
// Verifies EVERY lesson video candidate (main + alternates) with YouTube's public
// oEmbed endpoint and prints a per-lesson report.
//
//   200  -> public and embeddable; title/channel are compared with the catalogue
//   401/403 -> embedding disabled      404 -> removed or private
//
// Requires internet access. It never edits the catalogue: review the report, then
// update src/content/video-resources.ts (status, checkedOn) by hand.
//
// Usage:
//   node scripts/verify-videos.mjs                 # table to stdout
//   node scripts/verify-videos.mjs --report docs/VIDEO_VERIFICATION_REPORT.md
//   node scripts/verify-videos.mjs --list          # parse only, no network (used by tests/CI)
import { readFileSync, writeFileSync } from "node:fs";

const read = rel => readFileSync(new URL(`../${rel}`, import.meta.url), "utf8");
const unescape = s => s.replace(/\\"/g, '"').replace(/\\\\/g, "\\");

export function parseCatalogue(resourcesSource, lessonsSource) {
  const videos = new Map();
  const entryRe = /\{\s*id: "([a-z0-9-]+)", title: "((?:[^"\\]|\\.)*)", creator: "((?:[^"\\]|\\.)*)"[\s\S]*?url: "https:\/\/www\.youtube\.com\/watch\?v=([A-Za-z0-9_-]{11})"[\s\S]*?status: "(verified|needs-review)", checkedOn: "(\d{4}-\d{2}-\d{2})"/g;
  for (const m of resourcesSource.matchAll(entryRe)) {
    videos.set(m[1], { id: m[1], title: unescape(m[2]), creator: unescape(m[3]), youtubeId: m[4], status: m[5], checkedOn: m[6] });
  }
  const lessons = [...lessonsSource.matchAll(/slug: "([a-z0-9-]+)", title: "((?:[^"\\]|\\.)*)", stage: (\d+), videoIds: \[([^\]]*)\]/g)]
    .map(m => ({ slug: m[1], title: unescape(m[2]), stage: Number(m[3]), candidates: [...m[4].matchAll(/"([a-z0-9-]+)"/g)].map(x => x[1]) }));
  return { videos, lessons };
}

const meaning = status => status === 404 ? "removed or private" : status === 401 || status === 403 ? "embedding disabled" : `unexpected HTTP ${status}`;

async function check(video) {
  try {
    const res = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${video.youtubeId}`)}`);
    if (!res.ok) return { ok: false, http: res.status, reason: meaning(res.status) };
    const data = await res.json();
    return { ok: true, http: 200, title: data.title, author: data.author_name, titleMatch: data.title?.trim() === video.title.trim(), channelMatch: data.author_name?.trim() === video.creator.trim() };
  } catch (error) {
    return { ok: false, http: 0, reason: `network error: ${error instanceof Error ? error.message : error}` };
  }
}

async function main() {
  const args = process.argv.slice(2);
  const { videos, lessons } = parseCatalogue(read("src/content/video-resources.ts"), read("src/content/videos.ts"));
  if (args.includes("--list")) {
    for (const l of lessons) console.log(`${l.slug}: ${l.candidates.join(", ") || "(none)"}`);
    console.log(`\n${lessons.length} lessons, ${videos.size} catalogue videos.`);
    return;
  }
  const today = new Date().toISOString().slice(0, 10);
  const cache = new Map();
  const rows = [];
  let problems = 0;
  for (const lesson of lessons) {
    if (!lesson.candidates.length) { rows.push({ lesson: lesson.slug, position: "—", id: "—", title: "—", creator: "—", youtubeId: "—", result: "NO CANDIDATES", match: "—", selected: "—", date: today, reason: "Lesson has no video candidates" }); problems++; continue; }
    for (const [index, id] of lesson.candidates.entries()) {
      const video = videos.get(id);
      if (!video) { rows.push({ lesson: lesson.slug, position: index ? `alt ${index}` : "main", id, title: "?", creator: "?", youtubeId: "?", result: "MISSING", match: "—", selected: "no", date: today, reason: "Candidate id not found in video-resources.ts" }); problems++; continue; }
      if (!cache.has(video.youtubeId)) cache.set(video.youtubeId, await check(video));
      const r = cache.get(video.youtubeId);
      const shown = video.status === "verified";
      const match = r.ok ? `title ${r.titleMatch ? "✓" : "✗"} / channel ${r.channelMatch ? "✓" : "✗"}` : "—";
      if (!r.ok || !r.titleMatch || !r.channelMatch || !shown) problems++;
      rows.push({
        lesson: lesson.slug, position: index ? `alt ${index}` : "main", id, title: video.title, creator: video.creator, youtubeId: video.youtubeId,
        result: r.ok ? "200 OK" : `FAIL ${r.http || ""}`.trim(), match,
        selected: shown ? (index === 0 ? "main (shown)" : "alternate (shown)") : "hidden (needs-review)",
        date: today,
        reason: !r.ok ? r.reason : !r.titleMatch || !r.channelMatch ? `oEmbed returned “${r.title}” by ${r.author}` : !shown ? "Catalogue status is needs-review" : "",
      });
    }
  }
  const header = "| Lesson | Position | Video title | Creator | YouTube ID | oEmbed | Title / channel match | Selection status | Checked | Failure reason |\n|---|---|---|---|---|---|---|---|---|---|";
  const table = rows.map(r => `| ${r.lesson} | ${r.position} | ${r.title.replace(/\|/g, "\\|")} | ${r.creator} | ${r.youtubeId} | ${r.result} | ${r.match} | ${r.selected} | ${r.date} | ${r.reason.replace(/\|/g, "\\|")} |`).join("\n");
  const summary = `Checked ${rows.length} lesson candidates across ${lessons.length} lessons (${cache.size} unique videos); ${problems} need attention.`;
  console.log(`${header}\n${table}\n\n${summary}`);
  const reportIndex = args.indexOf("--report");
  if (reportIndex >= 0 && args[reportIndex + 1]) {
    writeFileSync(args[reportIndex + 1], `# Video verification report\n\nGenerated by \`node scripts/verify-videos.mjs --report\` on ${today}.\n\n${header}\n${table}\n\n${summary}\n`);
    console.log(`Report written to ${args[reportIndex + 1]}`);
  }
  process.exitCode = problems ? 1 : 0;
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
