#!/usr/bin/env node
// Unpacks the checked-in LibreOffice WebAssembly engine (MPL-2.0, ADR 012)
// from vendor/libreoffice-wasm/parts/ into public/office/lo/, so the app
// serves it from its own origin (FR-004). The engine is built from official
// LibreOffice sources by vendor/libreoffice-wasm/build/build.sh. Every xz
// part and every unpacked file is checked against a pinned SHA-256; files
// that already match are kept. Needs `xz`.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  copyFile,
  mkdir,
  readdir,
  readFile,
  writeFile,
} from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Unpacked file → SHA-256 of the file, and of each xz part in order.
const FILES = {
  "soffice.wasm": {
    sha256: "a6f2d74a74bac55c22c16d722d5a7fff0f23639979fb500059b14ac2976470c5",
    parts: ["41a848d7bc07f401a5255f2083a5f607f1850592855d39d6a36cbaec110cfb8e"],
  },
  "soffice.data": {
    sha256: "bb0be3f88256bd339232fb3e346d97acb9469405101e4a901ab735d9771e5a19",
    parts: ["9a3d8977d6497c5b8bfed579d0a4d9431fb22378f9d8c4ef3542c8e1a7581f2d"],
  },
  "soffice.js": {
    sha256: "634d47a13bdcf0d27442f85efbcfeed593057050aa39359b9bef1fcbb0e4b4c8",
    parts: ["620649bb8348866501cb53486c051f04631fdb475eafc970c509fb5b71fb8b45"],
  },
  "soffice.data.js.metadata": {
    sha256: "6ea904c72468dca6f0bc086f4aa3aa9d812562313834428380a1d4a518df6615",
    parts: ["28a52f4dc273603f8dcd82dea8f36c80e137aec2671d402ac67e169178b10925"],
  },
};
// Shipped next to the binaries, as MPL-2.0 and LibreOffice's notice require.
const LEGAL = ["LICENSE", "NOTICE"];

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const vendor = join(root, "vendor", "libreoffice-wasm");
const partsDir = join(vendor, "parts");
const target = join(root, "public", "office", "lo");

const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");

async function main() {
  await mkdir(target, { recursive: true });
  const available = await readdir(partsDir);
  for (const [name, { sha256: expected, parts }] of Object.entries(FILES)) {
    const output = join(target, name);
    const existing = await readFile(output).catch(() => undefined);
    if (existing && sha256(existing) === expected) continue;
    const names = available.filter((f) => f.startsWith(`${name}.xz.`)).sort();
    if (names.length !== parts.length) {
      throw new Error(
        `${name}: ${names.length} parts, expected ${parts.length}`,
      );
    }
    const chunks = [];
    for (const [index, part] of names.entries()) {
      const bytes = await readFile(join(partsDir, part));
      const actual = sha256(bytes);
      if (actual !== parts[index]) {
        throw new Error(`${part}: SHA-256 ${actual}, expected ${parts[index]}`);
      }
      chunks.push(bytes);
    }
    const data = execFileSync("xz", ["--decompress", "--stdout"], {
      input: Buffer.concat(chunks),
      maxBuffer: 512 * 1024 * 1024,
    });
    const actual = sha256(data);
    if (actual !== expected) {
      throw new Error(`${name}: SHA-256 ${actual}, expected ${expected}`);
    }
    await writeFile(output, data);
    console.log(`office engine: ${name} (${data.length} bytes)`);
  }
  for (const name of LEGAL) {
    await copyFile(join(vendor, name), join(target, `${name}.txt`));
  }
  console.log("office engine: ready");
}

main().catch((error) => {
  console.error(`office engine: ${error.message}`);
  process.exit(1);
});
