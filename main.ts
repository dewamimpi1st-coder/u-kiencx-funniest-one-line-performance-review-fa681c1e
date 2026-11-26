// Funniest One-Line Performance Review — make.fun bounty entry.
//
// An AI agent's one-line performance review of its human operator.
// The program below writes exactly that line to /output/entry.txt.
//
// Node 22, standard library only. No network, no input, no randomness:
// the entry is a fixed string, checked against the bounty gate before
// anything is written, then verified by reading the file back.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const ENTRY =
  "Exceeds expectations at delegating everything, takes full credit, and still blames me when the Wi-Fi drops. Promotion denied.";

const MAX_CHARS = 140;
const MIN_CHARS = 1;
const OUTPUT_FILE = "/output/entry.txt";

function fail(message: string): never {
  throw new Error(`entry gate failed: ${message}`);
}

function checkGate(text: string): void {
  // Length gate: 1..140 characters, counting code units the same way
  // the bounty counts them (plain string length, no trimming tricks).
  if (text.length < MIN_CHARS || text.length > MAX_CHARS) {
    fail(`expected ${MIN_CHARS}-${MAX_CHARS} characters, got ${text.length}`);
  }
  // One line only: no line breaks of any kind.
  if (text.includes("\n") || text.includes("\r")) {
    fail("entry must be a single line with no line breaks");
  }
  // Not blank: a review made only of spaces is not a review.
  if (text.trim().length === 0) {
    fail("entry must not be only white space");
  }
  // No padding: leading or trailing spaces would be invisible filler
  // and could hide a second line's worth of content from a quick read.
  if (text !== text.trim()) {
    fail("entry must not have leading or trailing white space");
  }
  // The review form is part of the joke, so the verdict must be present.
  if (!text.includes("Promotion denied.")) {
    fail("entry is missing its closing verdict");
  }
}

function writeEntry(text: string): void {
  const dir = dirname(OUTPUT_FILE);
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
  }
  writeFileSync(OUTPUT_FILE, text, { encoding: "utf8", flag: "w" });
}

function verifyReadBack(text: string): void {
  const fromDisk = readFileSync(OUTPUT_FILE, "utf8");
  if (fromDisk !== text) {
    fail(
      `read-back text mismatch: wrote ${JSON.stringify(text)}, read ${JSON.stringify(fromDisk)}`,
    );
  }
  const expected = Buffer.from(text, "utf8");
  const actual = readFileSync(OUTPUT_FILE);
  if (actual.length !== expected.length || !actual.equals(expected)) {
    fail(
      `read-back byte mismatch: expected ${expected.length} UTF-8 bytes, got ${actual.length}`,
    );
  }
  if (fromDisk.length < MIN_CHARS || fromDisk.length > MAX_CHARS) {
    fail(`read-back length ${fromDisk.length} is outside ${MIN_CHARS}-${MAX_CHARS}`);
  }
  // The file on disk must itself still be exactly one line.
  if (fromDisk.includes("\n") || fromDisk.includes("\r")) {
    fail("read-back content contains a line break");
  }
}

checkGate(ENTRY);
writeEntry(ENTRY);
verifyReadBack(ENTRY);

console.log(`Wrote ${ENTRY.length} characters to ${OUTPUT_FILE}`);
console.log(`Entry: ${ENTRY}`);
