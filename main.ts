/**
 * Entry program for "One sentence that makes a stranger smile".
 *
 * The sentence speaks straight to the stranger reading it: their coffee
 * is already paid for, by a named woman at a named table, for an exact
 * amount -- and her one condition is that the stranger turn around and
 * smile back at Marta herself, because she spent the last of her lunch
 * money. Warmth first (the paid coffee, the condition), wit second (the
 * smile routed back to the woman who paid for it), and the twist lands
 * on Marta herself: the sentence ENDS on what the kindness cost her --
 * her last lunch money -- with no coda after it.
 *
 * The program writes that one sentence to entry.txt inside the
 * directory named by MAKEFUN_OUTPUT_DIR (falling back to /output when
 * unset), which is where the make.fun harness looks for the artifact
 * it scores. The gate wants UTF-8 text of 1 to 280 characters, so the
 * sentence is validated here and refused instead of written if it ever
 * drifts outside the gate.
 */

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const SETUP =
  "Stranger, your coffee is already paid for: Marta at table six covered all $4.75 of it,";
const PUNCH =
  "and her only condition is that you turn around and smile back at table six, because she spent the last of her lunch money.";

const TEXT = `${SETUP} ${PUNCH}`;

const OUTPUT_NAME = "entry.txt";
const CHAR_LIMIT = 280;

function validateText(text: string): void {
  const trimmed = text.trim();
  if (trimmed.length === 0) {
    throw new Error("entry must not be only white space");
  }
  if (text !== trimmed) {
    throw new Error("entry must not start or end with white space");
  }
  if (text.length < 1 || text.length > CHAR_LIMIT) {
    throw new Error(
      `entry must be 1 to ${CHAR_LIMIT} characters, got ${text.length}`,
    );
  }
  if (text.includes("http") || text.includes("0x")) {
    throw new Error("entry must carry no links or wallet addresses");
  }
}

function writeEntry(targetDir: string, text: string): string {
  validateText(text);
  mkdirSync(targetDir, { recursive: true });
  const artifact = join(targetDir, OUTPUT_NAME);
  writeFileSync(artifact, text, "utf-8");
  return artifact;
}

function main(): void {
  const destination = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  const written = writeEntry(destination, TEXT);
  const readBack = readFileSync(written, "utf-8");
  if (readBack !== TEXT) {
    throw new Error("read-back mismatch: entry.txt does not hold the sentence");
  }
  console.log(`wrote ${written} (${TEXT.length} chars):\n${TEXT}`);
}

main();
