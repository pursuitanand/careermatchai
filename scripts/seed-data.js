// Copies fictional demo data from data/seed/*.json into data/*.json for any
// file that doesn't already exist. Never overwrites a file that's already
// there, so it's safe to run on every `npm run dev` — your real local test
// data (uploaded resumes, pasted job descriptions, etc.) is never touched.
//
// data/*.json is gitignored (it's the app's live "database"); data/seed/
// is committed and contains only fictional demo content.
const fs = require("node:fs");
const path = require("node:path");

const seedDir = path.join(__dirname, "..", "data", "seed");
const dataDir = path.join(__dirname, "..", "data");

fs.mkdirSync(path.join(dataDir, "uploads"), { recursive: true });

for (const file of fs.readdirSync(seedDir)) {
  const dest = path.join(dataDir, file);
  if (fs.existsSync(dest)) continue;
  fs.copyFileSync(path.join(seedDir, file), dest);
  console.log(`[seed-data] created data/${file}`);
}
