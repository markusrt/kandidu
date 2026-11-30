#!/usr/bin/env node
// Downloads the pinned LibreOffice WebAssembly engine (MPL-2.0) into
// public/office/lo/ at build time, so the app serves it from its own origin
// and never fetches it from a foreign server at run time (ADR 012, FR-004).
// Only the prebuilt LibreOffice artifacts are used; the source repository's
// JavaScript glue is not. Each file is checked against a pinned SHA-256.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const COMMIT = "510d93b5ff884736c7b5c1ea446264dccf118adf";
const SOURCE = `https://raw.githubusercontent.com/Skitionek/serverless-office-converter/${COMMIT}/web/office-converter/lo/`;

// Compressed file → [SHA-256, decompressed name].
const FILES = {
  "manifest.json": [
    "91c4b536757bfa4c2ce0651e1e021c696611cea7dc32c1a09a5cd2c7a65a32c8",
    "manifest.json",
  ],
  "soffice.js.xz.000": [
    "cbca7ab8bc4675ab58977a6b6105a7c30d77d7907981158110ab14c5f7381f8e",
    "soffice.js",
  ],
  "soffice.data.js.metadata.xz.000": [
    "3f1f27a249d0cf23095a74158ca6b7d33a19c9d26d34c3e0696ea5869648fb91",
    "soffice.data.js.metadata",
  ],
  "soffice.data.xz.000": [
    "4ef3cdf46c2873288038527aa422c90e13005a29bfaaa1e6e2ed86facf81bece",
    "soffice.data",
  ],
  "soffice.wasm.xz.000": [
    "13465786c24145de6f539352f88fe4e378489963d97b29190b222c49adecfb12",
    "soffice.wasm",
  ],
};

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const target = join(root, "public", "office", "lo");
const stampFile = join(target, ".stamp");
const stamp = createHash("sha256").update(JSON.stringify(FILES)).digest("hex");

const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");

async function main() {
  const current = await readFile(stampFile, "utf8").catch(() => "");
  if (current === stamp) {
    console.log("office engine: up to date");
    return;
  }
  await rm(target, { recursive: true, force: true });
  await mkdir(target, { recursive: true });
  for (const [name, [hash, output]] of Object.entries(FILES)) {
    const response = await fetch(SOURCE + name);
    if (!response.ok) throw new Error(`${name}: HTTP ${response.status}`);
    const bytes = Buffer.from(await response.arrayBuffer());
    const actual = sha256(bytes);
    if (actual !== hash) {
      throw new Error(`${name}: SHA-256 ${actual}, expected ${hash}`);
    }
    const data = name.endsWith(".xz.000")
      ? execFileSync("xz", ["--decompress", "--stdout"], {
          input: bytes,
          maxBuffer: 256 * 1024 * 1024,
        })
      : bytes;
    await writeFile(join(target, output), data);
    console.log(`office engine: ${output} (${data.length} bytes)`);
  }
  await writeFile(stampFile, stamp);
}

main().catch((error) => {
  console.error(`office engine: ${error.message}`);
  process.exit(1);
});
