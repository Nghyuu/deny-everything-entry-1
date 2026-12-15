// Deny Everything — a golden retriever, an exploded sofa cushion,
// and the unshakeable calm of a dog certain that nothing happened.
//
// This program has exactly one job: place the bundled cartoon at
// $MAKEFUN_OUTPUT_DIR/entry.png. The artwork ships beside this file as
// artwork.png (1024x1024 PNG, well under 1 MiB), so the run is a plain
// byte-for-byte copy — no decoding, no re-encoding, no surprises.
import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// The output directory is mandatory. Without it there is nowhere the
// grader expects the entry, and guessing a fallback folder would only
// scatter files in the wrong place — so refuse loudly instead.
const outDir = process.env.MAKEFUN_OUTPUT_DIR?.trim();
if (!outDir) {
  throw new Error(
    "MAKEFUN_OUTPUT_DIR is not set; refusing to guess an output directory.",
  );
}

// Resolve the asset relative to this source file, never the caller's
// working directory, so the program behaves identically from anywhere.
const assetPath = join(dirname(fileURLToPath(import.meta.url)), "artwork.png");
const artwork = readFileSync(assetPath);

// Cheap sanity checks before writing anything: a non-empty payload that
// really starts with the PNG signature. If the asset were ever truncated
// or swapped for the wrong format, failing here beats emitting junk.
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const looksLikePng =
  artwork.length > PNG_SIGNATURE.length &&
  PNG_SIGNATURE.every((byte, index) => artwork[index] === byte);
if (!looksLikePng) {
  throw new Error(`Bundled artwork at ${assetPath} is not a valid PNG.`);
}

// Create the destination if needed (recursive, and never remove it —
// the directory may be owned by the grader), then write the entry.
mkdirSync(outDir, { recursive: true });
const entryPath = join(outDir, "entry.png");
writeFileSync(entryPath, artwork);

// Make sure the result is readable by whoever collects it. A chmod
// failure on an exotic filesystem should not fail an otherwise good run.
try {
  chmodSync(entryPath, 0o644);
} catch {
  // Best effort only; the bytes are already safely on disk.
}
