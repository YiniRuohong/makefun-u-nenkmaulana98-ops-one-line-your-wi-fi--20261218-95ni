import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { sentence } from "./sentence.ts";

export const MIN_LEN = 1;
export const MAX_LEN = 199;

export type Check = {
  ok: boolean;
  text: string;
  length: number;
  error: string | null;
};

/** Trim, strip newlines, and hold the line to the brief's 1-199 character window. */
export function validateEntry(raw: string): Check {
  const text = raw.replace(/\r?\n/g, " ").trim();
  const length = text.length;
  const error =
    length < MIN_LEN ? "too short" : length > MAX_LEN ? "too long" : null;
  return { ok: error === null, text, length, error };
}

const outputPath = process.env.MAKEFUN_OUTPUT ?? "/output/entry.txt";

const check = validateEntry(sentence);

if (!check.ok) throw new Error(`entry rejected: ${check.error}`);

// The artifact must be a clean single line: no trailing whitespace, 1-199 chars.
if (sentence !== sentence.trimEnd() || sentence.length < 1 || sentence.length > 199) {
  throw new Error("sentence failed the single-line contract");
}

await mkdir(dirname(outputPath), { recursive: true });
await writeFile(outputPath, `${check.text}\n`, "utf8");

const here = fileURLToPath(import.meta.url);
console.log(`wrote ${check.length} chars to ${outputPath}`);
console.log(`from ${here}`);