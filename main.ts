import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";

const raw = readFileSync(join(botDir, "POSTS.json"), "utf8");
const parsed: unknown = JSON.parse(raw);

if (
  typeof parsed !== "object" ||
  parsed === null ||
  !("posts" in parsed) ||
  !Array.isArray((parsed as { posts: unknown }).posts)
) {
  throw new Error("POSTS.json must be an object with a posts array");
}

const posts = (parsed as { posts: unknown[] }).posts;

if (posts.length < 1 || posts.length > 4) {
  throw new Error(`expected 1-4 posts, got ${posts.length}`);
}

const STATUS_RE = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/[0-9]+$/;

for (const post of posts) {
  if (typeof post !== "string" || !STATUS_RE.test(post)) {
    throw new Error(`invalid X status link: ${String(post)}`);
  }
}

if (new Set(posts).size !== posts.length) {
  throw new Error("duplicate post links");
}

mkdirSync(outDir, { recursive: true });
writeFileSync(
  join(outDir, "POSTS.json"),
  JSON.stringify({ posts }, null, 2) + "\n",
);

console.log(`wrote ${posts.length} post(s) to ${join(outDir, "POSTS.json")}`);
