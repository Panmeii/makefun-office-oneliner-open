// The Office One-Liner Open — make.fun entry
// Writes one original joke about office life to $MAKEFUN_OUTPUT_DIR/entry.txt
// (fallback /output/entry.txt), then verifies the output itself.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const JOKE =
  "I volunteered for the coffee run — it's the only meeting that actually ends on time.";

function fail(message: string): never {
  console.error(`verification failed: ${message}`);
  process.exit(1);
}

// --- Write the entry ---
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outputDir, { recursive: true });
const outPath = join(outputDir, "entry.txt");
writeFileSync(outPath, JOKE, "utf8");

// --- Own verification stage (independent re-check of what was written) ---
const text = JOKE;

// 1. Length: 1..280 characters (the gate's cap).
if (text.length < 1) fail("entry is empty");
if (text.length > 280) fail(`entry is ${text.length} characters, over the 280 limit`);

// 2. Single line only.
if (text.includes("\n") || text.includes("\r")) {
  fail("entry must be a single line");
}

// 3. No links and no wallet-like addresses.
if (/https?:\/\/|www\./i.test(text)) fail("entry contains a link");
if (/\b[1-9A-HJ-NP-Za-km-z]{32,44}\b/.test(text)) {
  fail("entry contains a wallet-like address");
}

// 4. No leading or trailing whitespace.
if (text !== text.trim()) fail("entry has leading or trailing whitespace");

// 5. Not only whitespace.
if (text.trim().length === 0) fail("entry is only whitespace");

// Revision: verify what was actually written — read the file back from
// disk and re-run every check on it, so a partial or altered write can
// never pass silently. A check on the in-memory string alone is not proof.
const written = readFileSync(outPath, "utf8");
if (written !== JOKE) fail("written output differs from the verified joke");
if (written.length > 280) fail("written output exceeds the 280 limit");
if (written.includes("\n") || written.includes("\r")) {
  fail("written output must be a single line");
}

console.log(`OK: wrote ${text.length}-character entry to ${outPath}`);
