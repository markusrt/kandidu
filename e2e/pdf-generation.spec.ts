import type { Page } from "@playwright/test";
import {
  captureDownload,
  docxFile,
  expect,
  expectNoSeriousViolations,
  PROFILE,
  pdfFile,
  pdfPageCount,
  pdfPageWidths,
  pdfText,
  test,
  zipEntries,
} from "./fixtures";
import {
  activate,
  createProjectWithLeads,
  fillProfile,
  gotoLeadStep,
  openLead,
  setupReleasedLead,
  tabTo,
} from "./flows";

// 003 spike (US1): Kandidu generates cover letter and CV PDFs in the browser
// with LibreOffice WebAssembly (ADR 012). Uses the real engine from
// public/office/lo/ (fetched by `pnpm build`), so it runs in Chromium only.

const CONFIRM =
  "Ich habe Anschreiben und Lebenslauf geprüft und gebe diesen Lead frei.";
type Paragraphs = readonly (readonly string[])[];
const CV_TEMPLATE: Paragraphs = [["{Name}"], ["{Ort}, {Datum}"]];
/** {Website} stays empty for the fixture lead. */
const COVER_WITH_GAP: Paragraphs = [
  ["{Firma}"],
  ["{Ort}, {Datum}"],
  ["{Website}"],
  ["{Briefanrede}"],
];
const COVER_COMPLETE: Paragraphs = [
  ["{Firma}"],
  ["{Ort}, {Datum}"],
  ["{Briefanrede}"],
];

/** Own synthetic templates; both use {Datum}. */
async function uploadTemplates(
  page: Page,
  templates: {
    readonly cv?: Paragraphs;
    readonly coverLetter?: Paragraphs;
  } = { cv: CV_TEMPLATE, coverLetter: COVER_WITH_GAP },
): Promise<void> {
  await page.goto("/#/einrichtung/vorlagen");
  const kinds: [string, Paragraphs | undefined][] = [
    ["Lebenslauf", templates.cv],
    ["Anschreiben", templates.coverLetter],
  ];
  for (const [kind, paragraphs] of kinds) {
    if (!paragraphs) continue;
    await page
      .getByRole("region", { name: kind, exact: true })
      // Upload in the demo state, "ersetzen" once an own template is active.
      .getByLabel(
        new RegExp(
          `^(Eigene Vorlage für ${kind} hochladen|Vorlage für ${kind} ersetzen) \\(\\.docx\\)$`,
        ),
      )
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

  test("a lead goes from review to ZIP without any PDF upload, dated on the package day (US2, SC-008–SC-010)", async ({
    page,
  }) => {
    await fillProfile(page, PROFILE);
    await uploadTemplates(page, {
      cv: CV_TEMPLATE,
      coverLetter: COVER_WITH_GAP,
    });
    await createProjectWithLeads(page, "valid-plain");
    await openLead(page, "Beispiel GmbH");
    const leadUrl = page.url();

    // A template with an empty placeholder blocks the release (FR-014).
    await gotoLeadStep(page, "Freigabe");
    await expect(page.getByText("{Website}")).toBeVisible();
    await page.getByLabel(CONFIRM).check();
    await page.getByRole("button", { name: "Lead freigeben" }).click();
    await expect(
      page.getByText(
        "die oben genannten Angaben für das Anschreiben – oder ein hochgeladenes Anschreiben-PDF",
      ),
    ).toBeVisible();

    await uploadTemplates(page, { coverLetter: COVER_COMPLETE });
    await page.goto(leadUrl);
    await gotoLeadStep(page, "Freigabe");
    await expect(page.getByText(/^Anschreiben: wird beim Paket/)).toBeVisible();
    await expect(page.getByText(/^Lebenslauf: wird beim Paket/)).toBeVisible();
    await expectNoSeriousViolations(page, "gate without uploads");
    await page.getByLabel(CONFIRM).check();
    await page.getByRole("button", { name: "Lead freigeben" }).click();
    await expect(page.getByText("Status: Bereit zum Versenden")).toBeVisible();
    await expect(page.getByText(/Seit der Freigabe/)).toHaveCount(0);

    // The package is built one day later and carries that day (SC-009).
    const tomorrow = await page.evaluate(() => Date.now() + 86_400_000);
    await page.clock.setFixedTime(tomorrow);
    await page.goto(leadUrl);
    await gotoLeadStep(page, "Paket");
    await expect(
      page.getByText(
        "Aus deiner Vorlage erzeugt, mit heutigem Datum: Anschreiben, Lebenslauf.",
      ),
    ).toBeVisible();
    await expect(page.getByText(/Seit der Freigabe/)).toHaveCount(0);
    await expectNoSeriousViolations(page, "package step generating both");
    const day = await longDate(page);
    const iso = await isoDate(page);
    const zip = await captureDownload(page, () =>
      page.getByRole("button", { name: "ZIP herunterladen" }).click(),
    );
    expect(zip.name.startsWith(`${iso}_`)).toBe(true);
    const [[innerName, entry]] = [...zipEntries(zip.bytes).entries()];
    expect(innerName?.startsWith(`${iso}_`)).toBe(true);
    if (!entry) throw new Error("empty ZIP");
    expect((await pdfPageWidths(entry)).every((w) => w === 595)).toBe(true);
    const pages = await pdfText(entry);
    expect(pages[0]).toContain("Beispiel GmbH");
    expect(pages.join(" ")).toContain("Erika Musterfrau");
    expect(pages.filter((text) => text.includes(day))).toHaveLength(
      pages.length,
    );

    // A changed template warns, and its new gap is checked again (FR-017).
    await uploadTemplates(page, { coverLetter: COVER_WITH_GAP });
    await page.goto(leadUrl);
    await gotoLeadStep(page, "Paket");
    await expect(
      page.getByText(
        "Seit der Freigabe wurde die Vorlage geändert: Anschreiben. Das Paket verwendet die aktuelle Fassung.",
      ),
    ).toBeVisible();
    await page.getByRole("button", { name: "ZIP herunterladen" }).click();
    await expect(page.getByText("{Website}")).toBeVisible();
    await captureDownload(page, () =>
      page.getByRole("button", { name: "Trotzdem ZIP herunterladen" }).click(),
    );

    // Back to review drops the release state; the gate checks again.
    await gotoLeadStep(page, "Freigabe");
    await expect(page.getByText(/Seit der Freigabe/)).toBeVisible();
    await page.getByRole("button", { name: "Zurück in den Review …" }).click();
    await expect(
      page.getByText(/Du prüfst den Lead dann erneut/),
    ).toBeVisible();
    await page
      .getByRole("button", { name: "Ja, zurück in den Review" })
      .click();
    await expect(page.getByRole("status")).toContainText(
      "Der Lead ist wieder im Review.",
    );
    await expect(page.getByText(/Seit der Freigabe/)).toHaveCount(0);
    await expect(page.getByText("{Website}")).toBeVisible();
  });

  test("uploaded PDFs win over own templates and keep their date (FR-018)", async ({
    page,
  }) => {
    // Uploaded PDFs: cover letter 500 pt wide, CV 600 pt; generated ones are A4.
    await setupReleasedLead(page, { cvPages: 1, coverPages: 1 });
    const leadUrl = page.url();
    await uploadTemplates(page);
    await page.goto(leadUrl);
    await gotoLeadStep(page, "Paket");
    await expect(
      page.getByText(
        "Hochgeladenes PDF, Datum bleibt fest: Anschreiben, Lebenslauf.",
      ),
    ).toBeVisible();
    await expect(page.getByText(/Aus deiner Vorlage erzeugt/)).toHaveCount(0);
    const zip = await captureDownload(page, () =>
      page.getByRole("button", { name: "ZIP herunterladen" }).click(),
    );
    const [entry] = [...zipEntries(zip.bytes).values()];
    if (!entry) throw new Error("empty ZIP");
    expect(await pdfPageWidths(entry)).toEqual([500, 600]);
  });

  test("an uploaded cover letter can be removed to use the generated one again (US3, SC-011)", async ({
    page,
  }) => {
    await fillProfile(page, PROFILE);
    await uploadTemplates(page, {
      cv: CV_TEMPLATE,
      coverLetter: COVER_COMPLETE,
    });
    await createProjectWithLeads(page, "valid-plain");
    await openLead(page, "Beispiel GmbH");
    const leadUrl = page.url();
    const upload = async () => {
      await page
        .getByLabel("Anschreiben-PDF hochladen")
        .setInputFiles(
          await pdfFile("Mein_Anschreiben.pdf", 1, { width: 500 }),
        );
      await expect(page.getByRole("status")).toContainText(
        "Anschreiben-PDF gespeichert.",
      );
    };

    // Upload, then go back to the generated version before release (FR-019).
    await gotoLeadStep(page, "Freigabe");
    await upload();
    await expect(
      page.getByText(/Hat Vorrang vor der Vorlage, das Datum bleibt fest/),
    ).toBeVisible();
    const clear = page.getByRole("button", {
      name: "Erzeugte Fassung verwenden …",
    });
    await clear.click();
    await page.getByRole("button", { name: "Abbrechen" }).click();
    await expect(clear).toBeFocused();
    await clear.click();
    await expectNoSeriousViolations(page, "gate clear confirmation");
    await page
      .getByRole("button", { name: "Ja, erzeugte Fassung verwenden" })
      .click();
    await expect(page.getByRole("status")).toContainText(
      "Anschreiben-PDF entfernt.",
    );
    await expect(page.getByText(/^Anschreiben: wird beim Paket/)).toBeVisible();
    await expect(clear).toHaveCount(0);
    // The opener is gone; focus lands on the cover letter source (FR-047).
    await expect(page.locator(":focus")).toContainText(
      "Anschreiben: wird beim Paket",
    );

    // Upload again and release: the package takes the upload as is (FR-018).
    await upload();
    await page.getByLabel(CONFIRM).check();
    await page.getByRole("button", { name: "Lead freigeben" }).click();
    await expect(page.getByText("Status: Bereit zum Versenden")).toBeVisible();
    await page.goto(leadUrl);
    await gotoLeadStep(page, "Paket");
    await expect(
      page.getByText("Hochgeladenes PDF, Datum bleibt fest: Anschreiben."),
    ).toBeVisible();
    await expect(
      page.getByText(
        "Aus deiner Vorlage erzeugt, mit heutigem Datum: Lebenslauf.",
      ),
    ).toBeVisible();
    let zip = await captureDownload(page, () =>
      page.getByRole("button", { name: "ZIP herunterladen" }).click(),
    );
    let [entry] = [...zipEntries(zip.bytes).values()];
    if (!entry) throw new Error("empty ZIP");
    expect(await pdfPageWidths(entry)).toEqual([500, 595]);

    // Back to review drops the upload; the next package is generated.
    await gotoLeadStep(page, "Freigabe");
    await page.getByRole("button", { name: "Zurück in den Review …" }).click();
    await page
      .getByRole("button", { name: "Ja, zurück in den Review" })
      .click();
    await expect(page.getByText(/^Anschreiben: wird beim Paket/)).toBeVisible();
    await page.getByLabel(CONFIRM).check();
    await page.getByRole("button", { name: "Lead freigeben" }).click();
    await expect(page.getByText("Status: Bereit zum Versenden")).toBeVisible();
    await page.goto(leadUrl);
    await gotoLeadStep(page, "Paket");
    const today = await longDate(page);
    zip = await captureDownload(page, () =>
      page.getByRole("button", { name: "ZIP herunterladen" }).click(),
    );
    [entry] = [...zipEntries(zip.bytes).values()];
    if (!entry) throw new Error("empty ZIP");
    expect(await pdfPageWidths(entry)).toEqual([595, 595]);
    const pages = await pdfText(entry);
    expect(pages[0]).toContain("Beispiel GmbH");
    expect(pages[0]).toContain(today);
  });
});

// 008 FR-017, FR-020: the demo takes over and the switch is reported.
test("a template deleted after release falls back to the demo and warns (008 FR-020)", async ({
  page,
}) => {
  await fillProfile(page, PROFILE);
  await uploadTemplates(page, { cv: CV_TEMPLATE, coverLetter: COVER_COMPLETE });
  await createProjectWithLeads(page, "valid-plain");
  await openLead(page, "Beispiel GmbH");
  const leadUrl = page.url();
  await gotoLeadStep(page, "Freigabe");
  await page.getByLabel(CONFIRM).check();
  await page.getByRole("button", { name: "Lead freigeben" }).click();
  await expect(page.getByText("Status: Bereit zum Versenden")).toBeVisible();

  await page.goto("/#/einrichtung/vorlagen");
  const card = page.getByRole("region", { name: "Anschreiben", exact: true });
  await card.getByRole("button", { name: "Eigene Vorlage entfernen" }).click();
  await card.getByRole("button", { name: "Bestätigen" }).click();
  await expect(page.getByRole("status")).toContainText(
    "Eigene Vorlage entfernt.",
  );

  await page.goto(leadUrl);
  await gotoLeadStep(page, "Freigabe");
  const changed =
    "Deine eigene Vorlage für das Anschreiben wurde seit der Freigabe entfernt. Das Paket verwendet jetzt die Demo-Vorlage.";
  await expect(
    page.getByText(/^Anschreiben: wird beim Paket aus der Demo-Vorlage/),
  ).toBeVisible();
  await expect(page.getByText(changed)).toBeVisible();
  await gotoLeadStep(page, "Paket");
  await expect(
    page.getByText(
      "Aus der Demo-Vorlage erzeugt, mit heutigem Datum: Anschreiben.",
    ),
  ).toBeVisible();
  await expect(page.getByText(changed)).toBeVisible();
  await expect(
    page.getByRole("button", { name: "ZIP herunterladen" }),
  ).toBeEnabled();
});

test("keyboard only: release without upload and switch back from an upload (T027, FR-047)", async ({
  page,
}) => {
  await fillProfile(page, PROFILE);
  await uploadTemplates(page, { cv: CV_TEMPLATE, coverLetter: COVER_COMPLETE });
  await createProjectWithLeads(page, "valid-plain");
  await openLead(page, "Beispiel GmbH");
  await gotoLeadStep(page, "Freigabe");
  await page
    .getByLabel("Anschreiben-PDF hochladen")
    .setInputFiles(await pdfFile("Mein_Anschreiben.pdf", 1));
  await expect(page.getByRole("status")).toContainText(
    "Anschreiben-PDF gespeichert.",
  );
  await page.locator("h1").focus();

  // Remove the upload with the keyboard; cancel first returns focus.
  const clear = page.getByRole("button", {
    name: "Erzeugte Fassung verwenden …",
  });
  await activate(page, clear);
  await expect(page.getByRole("button", { name: "Abbrechen" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(clear).toBeFocused();
  await page.keyboard.press("Enter");
  await activate(
    page,
    page.getByRole("button", { name: "Ja, erzeugte Fassung verwenden" }),
  );
  await expect(page.getByRole("status")).toContainText(
    "Anschreiben-PDF entfernt.",
  );
  await expect(page.locator(":focus")).toContainText(
    "Anschreiben: wird beim Paket",
  );
  await expectNoSeriousViolations(page, "gate after switching back");

  // Release with the keyboard; focus moves to the new view's heading.
  await activate(page, page.getByLabel(CONFIRM), "Space");
  await activate(page, page.getByRole("button", { name: "Lead freigeben" }));
  await expect(page.getByText("Status: Bereit zum Versenden")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
  await expectNoSeriousViolations(page, "released gate from templates");

  await activate(page, page.getByRole("link", { name: "Weiter zum Paket" }));
  await expect(
    page.getByText(
      "Aus deiner Vorlage erzeugt, mit heutigem Datum: Anschreiben, Lebenslauf.",
    ),
  ).toBeVisible();
  await tabTo(page, page.getByRole("button", { name: "ZIP herunterladen" }));
});

test("a browser that cannot convert needs uploads for release and package (FR-020)", async ({
  page,
}) => {
  await fillProfile(page, PROFILE);
  await uploadTemplates(page, { cv: CV_TEMPLATE, coverLetter: COVER_COMPLETE });
  await createProjectWithLeads(page, "valid-plain");
  await openLead(page, "Beispiel GmbH");
  const leadUrl = page.url();
  await gotoLeadStep(page, "Freigabe");
  await page.getByLabel(CONFIRM).check();
  await page.getByRole("button", { name: "Lead freigeben" }).click();
  await expect(page.getByText("Status: Bereit zum Versenden")).toBeVisible();

  await page.addInitScript(() => {
    Object.defineProperty(window, "crossOriginIsolated", { value: false });
    Object.defineProperty(navigator, "serviceWorker", { value: undefined });
  });
  // A hash change is no navigation; reload so the init script applies.
  await page.goto(leadUrl);
  await page.reload();
  await gotoLeadStep(page, "Paket");
  await expect(
    page.getByText(
      /^Dieser Browser kann keine PDFs erzeugen \(Anschreiben, Lebenslauf\)/,
    ),
  ).toBeVisible();
  // Without the engine nothing claims to be generated (008 review finding 3).
  await expect(
    page.getByText(/Vorlage erzeugt, mit heutigem Datum/),
  ).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "ZIP herunterladen" }),
  ).toBeDisabled();

  await gotoLeadStep(page, "Freigabe");
  await page.getByRole("button", { name: "Zurück in den Review …" }).click();
  await page.getByRole("button", { name: "Ja, zurück in den Review" }).click();
  await expect(
    page.getByText(
      "Dieser Browser kann keine PDFs erzeugen. Lade das Anschreiben als PDF hoch.",
    ),
  ).toBeVisible();
  await page.getByLabel(CONFIRM).check();
  await page.getByRole("button", { name: "Lead freigeben" }).click();
  await expect(
    // Without the engine only an upload helps; no template hint.
    page.getByRole("listitem").filter({ hasText: /^das Anschreiben-PDF$/ }),
  ).toBeVisible();
  await expect(
    page.getByRole("listitem").filter({ hasText: /^das Lebenslauf-PDF$/ }),
  ).toBeVisible();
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
