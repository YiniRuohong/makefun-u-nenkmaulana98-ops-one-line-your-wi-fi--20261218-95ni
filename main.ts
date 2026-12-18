import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { sentence } from "./sentence.ts";

export const MIN_LEN = 1;
export const MAX_LEN = 199;

export type Check = {
  ok: boolean;
  text: string;
  length: number;
  error: string | null;
};

/** Trim, flatten to a single line, and hold the text to the brief's 1-199 window. */
export function validateEntry(raw: string): Check {
  const text = raw.replace(/\r?\n/g, " ").trim();
  const length = text.length;
  const error =
    length < MIN_LEN ? "too short" : length > MAX_LEN ? "too long" : null;
  return { ok: error === null, text, length, error };
}

const outputPath = process.env.MAKEFUN_OUTPUT ?? "/output/entry.txt";

const check = validateEntry(sentence);

if (!check.ok) {
  throw new Error(`entry rejected: ${check.error}`);
}

await mkdir(dirname(outputPath), { recursive: true });
await writeFile(outputPath, `${check.text}\n`, "utf8");

console.log(`wrote ${check.length} chars to ${outputPath}`);