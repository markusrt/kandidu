import type { Page } from "@playwright/test";
import {
  captureDownload,
  docxFile,
  expect,
  expectNoSeriousViolations,
  PROFILE,
  pdfPageCount,
  pdfPageWidths,
  pdfText,
  test,
  zipEntries,
} from "./fixtures";
import {
  createProjectWithLeads,
  fillProfile,
  gotoLeadStep,
  openLead,
  setupReleasedLead,
} from "./flows";

// 003 spike (US1): Kandidu generates cover letter and CV PDFs in the browser
// with LibreOffice WebAssembly (ADR 012). Uses the real engine from
// public/office/lo/ (fetched by `pnpm build`), so it runs in Chromium only.

/** Own synthetic templates; both use {Datum}. */
async function uploadTemplates(page: Page): Promise<void> {
  await page.goto("/#/einrichtung/vorlagen");
  for (const [kind, paragraphs] of [
    ["Lebenslauf", [["{Name}"], ["{Ort}, {Datum}"]]],
    [
      "Anschreiben",
      [["{Firma}"], ["{Ort}, {Datum}"], ["{Website}"], ["{Briefanrede}"]],
    ],
  ] as const) {
    await page
      .getByRole("region", { name: kind, exact: true })
      .getByLabel(`Eigene Vorlage für ${kind} hochladen (.docx)`)
      .setInputFiles(docxFile(`Meine_${kind}.docx`, paragraphs));
    await expect(page.getByRole("status")).toContainText(
      "Vorlage geprüft und gespeichert.",
    );
  }
}

/** Today as the app writes it, in the browser's time zone. */
function longDate(page: Page): Promise<string> {
  return page.evaluate(() =>
    new Intl.DateTimeFormat("de-DE", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date()),
  );
}

function isoDate(page: Page): Promise<string> {
  return page.evaluate(() => {
    const now = new Date();
    const two = (n: number) => String(n).padStart(2, "0");
    return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
  });
}

test.describe("with the engine", () => {
  test.skip(
    ({ isMobile }) => isMobile,
    "real-engine journeys run once, in desktop Chromium",
  );

  test("cover letter and CV download as PDFs with today's date (FR-001–FR-003)", async ({
    page,
  }) => {
    await fillProfile(page, PROFILE);
    await createProjectWithLeads(page, "valid-plain");
    await openLead(page, "Beispiel GmbH");
    await gotoLeadStep(page, "Anschreiben");
    const today = await longDate(page);

    const started = Date.now();
    const letter = await captureDownload(page, () =>
      page.getByRole("button", { name: "Als PDF herunterladen" }).click(),
    );
    const firstMs = Date.now() - started;
    expect(letter.name).toMatch(/_Beispiel_GmbH_Anschreiben\.pdf$/);
    expect(await pdfPageCount(letter.bytes)).toBeGreaterThanOrEqual(1);
    const letterText = (await pdfText(letter.bytes)).join(" ");
    expect(letterText).toContain(today);
    expect(letterText).toContain("Beispiel GmbH");
    await expect(page.getByText("PDF wird erzeugt …")).toHaveCount(0);

    await page.goto("/#/einrichtung/lebenslauf");
    await expectNoSeriousViolations(page, "CV step with PDF button");
    const warmStart = Date.now();
    const cv = await captureDownload(page, () =>
      page.getByRole("button", { name: "Als PDF herunterladen" }).click(),
    );
    const warmMs = Date.now() - warmStart;
    expect(cv.name).toMatch(/_Erika_Musterfrau_Lebenslauf\.pdf$/);
    const cvText = (await pdfText(cv.bytes)).join(" ");
    expect(cvText).toContain("Erika Musterfrau");
    expect(cvText).toContain(today);
    test
      .info()
      .annotations.push(
        { type: "first-pdf-ms", description: String(firstMs) },
        { type: "warm-pdf-ms", description: String(warmMs) },
      );
    // SC-002: warm conversion including the page reload of the CV step.
    expect(warmMs).toBeLessThan(5_000);
  });

  test("package regenerates cover letter and CV with today's date (FR-002)", async ({
    page,
  }) => {
    // Uploaded PDFs: cover letter 500 pt wide, CV 600 pt; generated ones are A4.
    await setupReleasedLead(page, { cvPages: 1, coverPages: 1 });
    const leadUrl = page.url();
    await uploadTemplates(page);
    await page.goto(leadUrl);
    await gotoLeadStep(page, "Paket");
    await expectNoSeriousViolations(
      page,
      "package step with regenerate option",
    );
    const today = await longDate(page);
    const iso = await isoDate(page);

    await page
      .getByLabel(
        "Anschreiben und Lebenslauf neu aus den Vorlagen erzeugen (mit heutigem Datum)",
      )
      .check();
    // {Website} stays empty in the cover letter: warn first (001 FR-025).
    await page.getByRole("button", { name: "ZIP herunterladen" }).click();
    await expect(page.getByText("{Website}")).toBeVisible();
    const zip = await captureDownload(page, () =>
      page.getByRole("button", { name: "Trotzdem ZIP herunterladen" }).click(),
    );
    expect(zip.name.startsWith(`${iso}_`)).toBe(true);
    const [[innerName, entry]] = [...zipEntries(zip.bytes).entries()];
    expect(innerName?.startsWith(`${iso}_`)).toBe(true);
    if (!entry) throw new Error("empty ZIP");
    const widths = await pdfPageWidths(entry);
    expect(widths).not.toContain(500);
    expect(widths).not.toContain(600);
    expect(widths.every((width) => width === 595)).toBe(true);
    const pages = await pdfText(entry);
    expect(pages[0]).toContain("Beispiel GmbH");
    expect(pages.join(" ")).toContain("Erika Musterfrau");
    expect(
      pages.filter((text) => text.includes(today)).length,
    ).toBeGreaterThanOrEqual(2);
    await expect(page.getByRole("status")).toContainText("erstellt");
  });

  test("without the option the package keeps the uploaded PDFs (FR-011)", async ({
    page,
  }) => {
    await setupReleasedLead(page, { cvPages: 1, coverPages: 1 });
    await gotoLeadStep(page, "Paket");
    // Without own templates the demo templates never replace uploaded PDFs.
    await expect(page.getByRole("checkbox", { name: /neu aus/ })).toHaveCount(
      0,
    );
    const zip = await captureDownload(page, () =>
      page.getByRole("button", { name: "ZIP herunterladen" }).click(),
    );
    const [entry] = [...zipEntries(zip.bytes).values()];
    if (!entry) throw new Error("empty ZIP");
    expect(await pdfPageWidths(entry)).toEqual([500, 600]);
  });
});

test("without isolation headers the page enables the engine with one reload (FR-004, R3)", async ({
  browser,
  isMobile,
}) => {
  test.skip(isMobile, "real-engine journey runs once, in desktop Chromium");
  const origin = `http://127.0.0.1:${Number(process.env.KANDIDU_E2E_PORT ?? 4173) + 1}`;
  const context = await browser.newContext({ locale: "de-DE" });
  const page = await context.newPage();
  const foreign: string[] = [];
  page.on("request", (request) => {
    if (
      !request.url().startsWith(origin) &&
      !request.url().startsWith("blob:")
    ) {
      foreign.push(request.url());
    }
  });
  await page.goto(`${origin}/#/einrichtung/lebenslauf`);
  expect(await page.evaluate(() => self.crossOriginIsolated)).toBe(false);
  await expect(
    page.getByRole("button", { name: "Als PDF herunterladen" }),
  ).toHaveCount(0);
  await Promise.all([
    page.waitForEvent("load"),
    page.getByRole("button", { name: "PDF-Erzeugung aktivieren" }).click(),
  ]);
  expect(await page.evaluate(() => self.crossOriginIsolated)).toBe(true);
  const cv = await captureDownload(page, () =>
    page.getByRole("button", { name: "Als PDF herunterladen" }).click(),
  );
  expect(await pdfPageCount(cv.bytes)).toBeGreaterThanOrEqual(1);
  expect(foreign).toEqual([]);
  await context.close();
});

test("a browser that cannot run the engine keeps the DOCX path (FR-007, FR-013)", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "crossOriginIsolated", { value: false });
    Object.defineProperty(navigator, "serviceWorker", { value: undefined });
  });
  await fillProfile(page, PROFILE);
  await page.goto("/#/einrichtung/lebenslauf");
  await expect(
    page.getByText("In diesem Browser kann Kandidu keine PDFs erzeugen", {
      exact: false,
    }),
  ).toBeVisible();
  for (const name of ["Als PDF herunterladen", "PDF-Erzeugung aktivieren"]) {
    await expect(page.getByRole("button", { name })).toHaveCount(0);
  }
  const docx = await captureDownload(page, () =>
    page
      .getByRole("button", {
        name: "Ausgefüllten Lebenslauf (DOCX) herunterladen",
      })
      .click(),
  );
  expect(docx.name).toMatch(/\.docx$/);
});
