#!/usr/bin/env node
// Writes three synthetic Word documents for the 003 fidelity comparison
// (FR-008, research R6) to specs/003-pdf-generation/fixtures/. The owner
// exports each in Word as PDF (fixtures/word/<name>.pdf); compare-fidelity
// then sets them beside Kandidu's PDFs. Synthetic content only.
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { strToU8, zipSync, zlibSync } from "fflate";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "specs", "003-pdf-generation", "fixtures");

const W =
  'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
const DRAWING =
  'xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"';

const esc = (text) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function run(text, { bold = false, size } = {}) {
  const props = `${bold ? "<w:b/>" : ""}${size ? `<w:sz w:val="${size * 2}"/>` : ""}`;
  return `<w:r>${props ? `<w:rPr>${props}</w:rPr>` : ""}<w:t xml:space="preserve">${esc(text)}</w:t></w:r>`;
}

function para(content, { align, after = 120, pageBreakBefore = false } = {}) {
  const runs = typeof content === "string" ? run(content) : content.join("");
  const props = `${pageBreakBefore ? "<w:pageBreakBefore/>" : ""}<w:spacing w:after="${after}"/>${align ? `<w:jc w:val="${align}"/>` : ""}`;
  return `<w:p><w:pPr>${props}</w:pPr>${runs}</w:p>`;
}

function table(rows, widths) {
  const grid = widths.map((w) => `<w:gridCol w:w="${w}"/>`).join("");
  const body = rows
    .map(
      (cells) =>
        `<w:tr>${cells
          .map(
            (cell, i) =>
              `<w:tc><w:tcPr><w:tcW w:w="${widths[i]}" w:type="dxa"/></w:tcPr>${para(cell, { after: 60 })}</w:tc>`,
          )
          .join("")}</w:tr>`,
    )
    .join("");
  return `<w:tbl><w:tblPr><w:tblW w:w="0" w:type="auto"/><w:tblBorders><w:insideH w:val="single" w:sz="4" w:color="BFBFBF"/></w:tblBorders></w:tblPr><w:tblGrid>${grid}</w:tblGrid>${body}</w:tbl>`;
}

function picture(rId, cx, cy) {
  return `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="1" name="Foto"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="1" name="foto.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${rId}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;
}

// A small two-tone PNG as a stand-in passport photo.
function png(width, height) {
  const crcTable = Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  const crc = (bytes) => {
    let c = 0xffffffff;
    for (const b of bytes) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk = (type, data) => {
    const body = new Uint8Array([...strToU8(type), ...data]);
    const length = new Uint8Array(4);
    new DataView(length.buffer).setUint32(0, data.length);
    const sum = new Uint8Array(4);
    new DataView(sum.buffer).setUint32(0, crc(body));
    return [...length, ...body, ...sum];
  };
  const header = new Uint8Array(13);
  const view = new DataView(header.buffer);
  view.setUint32(0, width);
  view.setUint32(4, height);
  header.set([8, 2, 0, 0, 0], 8);
  const raw = [];
  for (let y = 0; y < height; y++) {
    raw.push(0);
    for (let x = 0; x < width; x++) {
      raw.push(...(y < height * 0.6 ? [42, 106, 76] : [229, 240, 234]));
    }
  }
  return new Uint8Array([
    137,
    80,
    78,
    71,
    13,
    10,
    26,
    10,
    ...chunk("IHDR", header),
    ...chunk("IDAT", zlibSync(new Uint8Array(raw))),
    ...chunk("IEND", new Uint8Array()),
  ]);
}

function docx({ font, size, body, header, footer, image }) {
  const rels = [
    '<Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>',
  ];
  const files = {};
  let sectRefs = "";
  if (header) {
    rels.push(
      '<Relationship Id="rIdHeader" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header1.xml"/>',
    );
    files["word/header1.xml"] = `<w:hdr ${W}>${header}</w:hdr>`;
    sectRefs += '<w:headerReference w:type="default" r:id="rIdHeader"/>';
  }
  if (footer) {
    rels.push(
      '<Relationship Id="rIdFooter" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/>',
    );
    files["word/footer1.xml"] = `<w:ftr ${W}>${footer}</w:ftr>`;
    sectRefs += '<w:footerReference w:type="default" r:id="rIdFooter"/>';
  }
  if (image) {
    rels.push(
      '<Relationship Id="rIdImage" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/foto.png"/>',
    );
    files["word/media/foto.png"] = image;
  }
  const xml = (text) =>
    strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n${text}`);
  const entries = {
    "[Content_Types].xml": xml(
      `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>${header ? '<Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/>' : ""}${footer ? '<Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/>' : ""}</Types>`,
    ),
    "_rels/.rels": xml(
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>',
    ),
    "word/_rels/document.xml.rels": xml(
      `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${rels.join("")}</Relationships>`,
    ),
    "word/styles.xml": xml(
      `<w:styles ${W}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="${font}" w:hAnsi="${font}" w:cs="${font}" w:eastAsia="${font}"/><w:sz w:val="${size * 2}"/><w:lang w:val="de-DE"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults></w:styles>`,
    ),
    "word/document.xml": xml(
      `<w:document ${W} ${DRAWING}><w:body>${body}<w:sectPr>${sectRefs}<w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1417" w:right="1134" w:bottom="1134" w:left="1417" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>`,
    ),
  };
  for (const [name, content] of Object.entries(files)) {
    entries[name] = typeof content === "string" ? xml(content) : content;
  }
  return zipSync(entries, { level: 6 });
}

const motivation = [
  "mit großem Interesse habe ich Ihre Ausschreibung für die Ausbildung zur Kauffrau für Büromanagement gelesen. Die Verbindung aus Organisation, Kundenkontakt und digitaler Verwaltung entspricht genau dem, was mich an diesem Beruf reizt.",
  "Während meines Schulpraktikums bei der Muster AG habe ich Termine koordiniert, Ablagen digitalisiert und Anfragen am Telefon beantwortet. Dabei habe ich gelernt, auch in hektischen Momenten den Überblick zu behalten und freundlich zu bleiben.",
  "In der Schule gehören Deutsch, Mathematik und Wirtschaft zu meinen Stärken. Mit Textverarbeitung und Tabellenkalkulation arbeite ich sicher; in einer Schülerfirma habe ich die Buchhaltung für den Pausenverkauf übernommen.",
  "Ich freue mich darauf, mich in einem persönlichen Gespräch vorzustellen und mehr über Ihr Team zu erfahren.",
];

const letter = docx({
  font: "Calibri",
  size: 11,
  body: [
    para([run("Erika Musterfrau", { bold: true })], { after: 0 }),
    para("Musterweg 1 · 12345 Musterstadt", { after: 0 }),
    para("Telefon 0123 456789 · erika@example.org", { after: 360 }),
    para("Beispiel GmbH", { after: 0 }),
    para("Frau Dr. Eva Muster", { after: 0 }),
    para("Hauptstraße 5", { after: 0 }),
    para("54321 Beispielstadt", { after: 360 }),
    para("Musterstadt, 30. November 2026", { align: "right", after: 360 }),
    para(
      [
        run(
          "Bewerbung um einen Ausbildungsplatz als Kauffrau für Büromanagement",
          { bold: true },
        ),
      ],
      { after: 240 },
    ),
    para("Sehr geehrte Frau Dr. Muster,"),
    ...motivation.map((text) => para(text, { align: "both" })),
    para("Mit freundlichen Grüßen", { after: 600 }),
    para("Erika Musterfrau"),
  ].join(""),
});

const stations = [
  [
    "seit 2023",
    "Musterschule Musterstadt, Realschulabschluss voraussichtlich 2027",
  ],
  ["2025", "Schulpraktikum, Muster AG: Terminplanung, Ablage, Telefon"],
  ["2024–2026", "Schülerfirma „Pausenkiosk“: Buchhaltung und Einkauf"],
  ["2022–2024", "Ehrenamt im Sportverein: Betreuung der Jugendgruppe"],
];

const cvTable = docx({
  font: "Aptos",
  size: 11,
  image: png(90, 120),
  body: [
    para([run("Lebenslauf", { bold: true, size: 20 })], { after: 240 }),
    table(
      [
        [
          [run("Erika Musterfrau", { bold: true })],
          [picture("rIdImage", 1080000, 1440000)],
        ],
        ["Musterweg 1, 12345 Musterstadt", ""],
        ["Telefon 0123 456789", ""],
        ["erika@example.org", ""],
      ],
      [6200, 3100],
    ),
    para([run("Schule und Praxis", { bold: true, size: 13 })], { after: 120 }),
    table(stations, [1900, 7400]),
    para([run("Kenntnisse", { bold: true, size: 13 })], { after: 120 }),
    table(
      [
        [
          "Sprachen",
          "Deutsch (Muttersprache), Englisch (gut), Spanisch (Grundkenntnisse)",
        ],
        ["EDV", "Textverarbeitung, Tabellenkalkulation, Präsentationen"],
        ["Interessen", "Handball, Fotografie, Kochen"],
      ],
      [1900, 7400],
    ),
    para("Musterstadt, 30. November 2026", { align: "right" }),
  ].join(""),
});

const longText = Array.from(
  { length: 30 },
  (_, i) =>
    `Station ${i + 1}: Beispieltext für einen längeren Lebenslauf mit mehreren Zeilen, damit der Umbruch innerhalb eines Absatzes und am Seitenende verglichen werden kann. Die Angaben sind frei erfunden und dienen nur dem Vergleich.`,
);

const cvTwoPages = docx({
  font: "Arial",
  size: 10.5,
  header: para("Erika Musterfrau · Lebenslauf", { align: "right" }),
  footer: para("Musterweg 1 · 12345 Musterstadt · erika@example.org", {
    align: "center",
  }),
  body: [
    para([run("Lebenslauf", { bold: true, size: 18 })], { after: 240 }),
    ...longText.slice(0, 24).map((text) => para(text, { align: "both" })),
    para([run("Weitere Stationen", { bold: true, size: 13 })], {
      pageBreakBefore: true,
    }),
    ...longText.slice(24).map((text) => para(text, { align: "both" })),
    para("Musterstadt, 30. November 2026", { align: "right" }),
  ].join(""),
});

await mkdir(join(out, "word"), { recursive: true });
for (const [name, bytes] of [
  ["A-anschreiben-calibri.docx", letter],
  ["B-lebenslauf-aptos-tabelle-foto.docx", cvTable],
  ["C-lebenslauf-arial-mehrseitig.docx", cvTwoPages],
]) {
  await writeFile(join(out, name), bytes);
  console.log(`${name} (${bytes.length} bytes)`);
}
