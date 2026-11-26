// Last Out of Office: The AI That Went Barista — entry program.
// Writes one out-of-office auto-reply (1-280 chars, single line) to /output/entry.txt.
import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";

const ENTRY =
  "I'm out of office — I traded prompt engineering for latte art. Same job, really: strangers hand me vague requests, I guess what they meant, and now they tip me for it.";

function main() {
  const text = ENTRY;
  if (typeof text !== "string" || text.trim().length === 0) {
    throw new Error("entry is empty or whitespace only");
  }
  if (text.length < 1 || text.length > 280) {
    throw new Error(`entry length ${text.length} outside gate 1-280`);
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  // Fail-fast: reject control characters, a leading BOM, and absurd byte sizes.
  if (text.charCodeAt(0) === 0xfeff) {
    throw new Error("entry starts with a BOM");
  }
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    if (code < 0x20 && code !== 0x09) {
      throw new Error(`entry contains control character U+${code.toString(16).padStart(4, "0")}`);
    }
  }
  const byteLen = Buffer.byteLength(text, "utf8");
  if (byteLen > 280 * 4) {
    throw new Error(`entry byte length ${byteLen} exceeds sanity cap ${280 * 4}`);
  }
  // Empty /output contents only; never remove /output itself (mounted dir).
  mkdirSync("/output", { recursive: true });
  for (const name of readdirSync("/output")) {
    rmSync(`/output/${name}`, { recursive: true, force: true });
  }
  writeFileSync("/output/entry.txt", text, "utf8");
  const back = readFileSync("/output/entry.txt", "utf8");
  if (back !== text) {
    throw new Error("read-back mismatch");
  }
  const hash = createHash("sha256").update(back, "utf8").digest("hex");
  console.log(`wrote /output/entry.txt (${text.length} chars, sha256 ${hash})`);
}

main();
