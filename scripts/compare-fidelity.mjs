#!/usr/bin/env node
// 003 fidelity comparison (FR-008, FR-012, SC-001). Converts the synthetic
// documents in specs/003-pdf-generation/fixtures/ with Kandidu's engine on a
// running preview, renders Kandidu's PDF and, when present, the owner's Word
// export (fixtures/word/<name>.pdf) to PNG with pdf.js, and writes page
// counts, the first words of every page and side-by-side images to
// specs/003-pdf-generation/review/.
//
// Usage: node scripts/compare-fidelity.mjs [preview origin]
// (default http://127.0.0.1:4182; start it with `pnpm build && pnpm preview`)
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const feature = join(root, "specs", "003-pdf-generation");
const fixtures = join(feature, "fixtures");
const images = join(feature, "review", "img");
const origin = process.argv[2] ?? "http://127.0.0.1:4182";
const pdfjsDir = dirname(
  createRequire(import.meta.url).resolve("pdfjs-dist/package.json"),
);

const browser = await chromium.launch();

async function convert(docx) {
  const page = await browser.newPage();
  await page.goto(`${origin}/`);
  const result = await page.evaluate(async (base64) => {
    const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    const worker = new Worker("office/worker.js");
    return new Promise((resolve, reject) => {
      worker.onmessage = ({ data }) => {
        if (data.type === "ready") {
          worker.postMessage({ type: "convert", id: "1", docx: bytes.buffer }, [
            bytes.buffer,
          ]);
        } else if (data.type === "fatal") reject(new Error(data.reason));
        else if (data.type === "result") {
          if (!data.ok) reject(new Error("convert failed"));
          const pdf = new Uint8Array(data.pdf);
          let text = "";
          for (const b of pdf) text += String.fromCharCode(b);
          resolve(btoa(text));
        }
      };
    });
  }, docx.toString("base64"));
  await page.close();
  return Buffer.from(result, "base64");
}

/** Pages as PNG plus the first words of each page's body text. */
async function render(pdf) {
  const page = await browser.newPage({ deviceScaleFactor: 1 });
  await page.route("http://fidelity.local/**", async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path === "/") {
      return route.fulfill({
        contentType: "text/html",
        body: "<!doctype html><body></body>",
      });
    }
    return route.fulfill({
      contentType: "text/javascript",
      body: await readFile(join(pdfjsDir, "build", path.slice(1))),
    });
  });
  await page.goto("http://fidelity.local/");
  const pages = await page.evaluate(async (base64) => {
    const pdfjs = await import("/pdf.mjs");
    pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.mjs";
    const data = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    const doc = await pdfjs.getDocument({ data }).promise;
    const out = [];
    for (let n = 1; n <= doc.numPages; n++) {
      const pdfPage = await doc.getPage(n);
      const viewport = pdfPage.getViewport({ scale: 1.5 });
      const canvas = document.createElement("canvas");
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      await pdfPage.render({ canvas, viewport }).promise;
      const lines = (await pdfPage.getTextContent()).items
        .map((item) => item.str.trim())
        .filter(Boolean);
      out.push({ png: canvas.toDataURL("image/png"), lines });
    }
    return out;
  }, pdf.toString("base64"));
  await page.close();
  // Header and footer repeat on every page; the page start is the body's.
  const repeated =
    pages.length > 1
      ? new Set(
          pages[0].lines.filter((line) =>
            pages.every((p) => p.lines.includes(line)),
          ),
        )
      : new Set();
  return pages.map((p) => ({
    png: p.png,
    start: p.lines
      .filter((line) => !repeated.has(line))
      .join(" ")
      .slice(0, 60),
  }));
}

await mkdir(images, { recursive: true });
const rows = [];
for (const name of (await readdir(fixtures)).filter((f) =>
  f.endsWith(".docx"),
)) {
  const stem = name.replace(/\.docx$/, "");
  const kandiduPdf = await convert(await readFile(join(fixtures, name)));
  await writeFile(join(fixtures, "kandidu", `${stem}.pdf`), kandiduPdf).catch(
    async () => {
      await mkdir(join(fixtures, "kandidu"), { recursive: true });
      await writeFile(join(fixtures, "kandidu", `${stem}.pdf`), kandiduPdf);
    },
  );
  const kandidu = await render(kandiduPdf);
  const wordPath = join(fixtures, "word", `${stem}.pdf`);
  const word = existsSync(wordPath)
    ? await render(await readFile(wordPath))
    : undefined;
  const count = Math.max(kandidu.length, word?.length ?? 0);
  for (let i = 0; i < count; i++) {
    const files = [];
    for (const [side, pages] of [
      ["kandidu", kandidu],
      ["word", word],
    ]) {
      const png = pages?.[i]?.png;
      if (!png) continue;
      const file = join(images, `${stem}-p${i + 1}-${side}.png`);
      await writeFile(file, Buffer.from(png.split(",")[1], "base64"));
      files.push(file);
    }
    if (files.length === 2) {
      // Side by side for the gate page (ImageMagick).
      execFileSync(
        "magick",
        [
          ...files,
          "-bordercolor",
          "#999999",
          "-border",
          "2",
          "+append",
          "-colors",
          "256",
          join(images, `${stem}-p${i + 1}-side-by-side.png`),
        ],
        { env: { ...process.env, APPIMAGE_EXTRACT_AND_RUN: "1" } },
      );
    }
  }
  rows.push({
    name,
    kandiduPages: kandidu.length,
    wordPages: word?.length,
    breaks: kandidu.map((page, i) => ({
      kandidu: page.start,
      word: word?.[i]?.start,
    })),
  });
}
await browser.close();

const lines = [
  "# Fidelity comparison (generated by scripts/compare-fidelity.mjs)",
  "",
  "| Document | Pages Kandidu | Pages Word | Same page starts |",
  "| --- | --- | --- | --- |",
  ...rows.map((row) => {
    const same =
      row.wordPages === undefined
        ? "pending (no Word PDF)"
        : row.kandiduPages === row.wordPages &&
            row.breaks.every(
              (b) => b.word?.slice(0, 30) === b.kandidu.slice(0, 30),
            )
          ? "yes"
          : "no";
    return `| ${row.name} | ${row.kandiduPages} | ${row.wordPages ?? "–"} | ${same} |`;
  }),
  "",
  "First words per page:",
  "",
  ...rows.flatMap((row) =>
    row.breaks.map(
      (b, i) =>
        `- ${row.name} p${i + 1}: Kandidu “${b.kandidu}” · Word “${b.word ?? "–"}”`,
    ),
  ),
  "",
];
await writeFile(join(feature, "review", "fidelity.md"), lines.join("\n"));
console.log(lines.join("\n"));
