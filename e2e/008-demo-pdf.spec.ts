import type { Page } from "@playwright/test";
import {
  captureDownload,
  docxFile,
  expect,
  expectNoSeriousViolations,
  PROFILE,
  pdfFile,
  pdfText,
  test,
  zipEntries,
} from "./fixtures";
import {
  createProjectWithLeads,
  fillProfile,
  gotoLeadStep,
  openLead,
  uploadCvPdf,
} from "./flows";

// 008 US5: a first run with the demo templates only. Kandidu generates cover
// letter and CV from the demos; the demo CV is marked as example text.

const CONFIRM =
  "Ich habe Anschreiben und Lebenslauf geprüft und gebe diesen Lead frei.";
const DEMO_CV = /^Der Demo-Lebenslauf enthält Beispieltext/;

async function demoLead(page: Page): Promise<string> {
  await fillProfile(page, PROFILE);
  await createProjectWithLeads(page, "valid-plain");
  await openLead(page, "Beispiel GmbH");
  return page.url();
}

async function release(page: Page): Promise<void> {
  await page.getByLabel(CONFIRM).check();
  await page.getByRole("button", { name: "Lead freigeben" }).click();
  await expect(page.getByText("Status: Bereit zum Versenden")).toBeVisible();
}

async function expectNoHorizontalScroll(page: Page, view: string) {
  const { scroll, client } = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
  }));
  expect(scroll, `${view} scrolls horizontally`).toBeLessThanOrEqual(client);
}

test("demo templates alone take a lead from release to ZIP (US5, SC-007, FR-017–FR-019)", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "real-engine journey runs once, in desktop Chromium");
  const leadUrl = await demoLead(page);

  await gotoLeadStep(page, "Freigabe");
  await expect(
    page.getByText(/^Anschreiben: wird beim Paket aus der Demo-Vorlage/),
  ).toBeVisible();
  await expect(
    page.getByText(/^Lebenslauf: wird beim Paket aus der Demo-Vorlage/),
  ).toBeVisible();
  await expect(page.getByText(DEMO_CV)).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Zu den Vorlagen" }),
  ).toHaveAttribute("href", "#/einrichtung/vorlagen");
  await expectNoSeriousViolations(page, "release with demo templates");
  await release(page);
  await expect(page.getByText(DEMO_CV)).toBeVisible();

  await gotoLeadStep(page, "Paket");
  await expect(
    page.getByText(
      "Aus der Demo-Vorlage erzeugt, mit heutigem Datum: Anschreiben, Lebenslauf.",
    ),
  ).toBeVisible();
  await expect(page.getByText(DEMO_CV)).toBeVisible();
  await expect(
    page.getByText("Enthält den Demo-Lebenslauf mit Beispieltext."),
  ).toBeVisible();
  await expectNoSeriousViolations(page, "package with demo templates");
  const day = await page.evaluate(() =>
    new Intl.DateTimeFormat("de-DE", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date()),
  );
  const zip = await captureDownload(page, () =>
    page.getByRole("button", { name: "ZIP herunterladen" }).click(),
  );
  const [[, entry]] = [...zipEntries(zip.bytes).entries()];
  if (!entry) throw new Error("empty ZIP");
  const pages = await pdfText(entry);
  const all = pages.join(" ");
  expect(pages[0]).toContain("Beispiel GmbH");
  expect(all).toContain("Erika Musterfrau");
  expect(all).toContain("Beispieltext – bitte ersetzen");
  expect(pages.filter((text) => text.includes(day))).toHaveLength(pages.length);

  // An uploaded CV PDF wins over the demo; the example-text warning goes.
  await uploadCvPdf(page, await pdfFile("Lebenslauf.pdf", 1));
  await page.goto(leadUrl);
  await gotoLeadStep(page, "Paket");
  await expect(
    page.getByText("Hochgeladenes PDF, Datum bleibt fest: Lebenslauf."),
  ).toBeVisible();
  await expect(
    page.getByText(
      "Aus der Demo-Vorlage erzeugt, mit heutigem Datum: Anschreiben.",
    ),
  ).toBeVisible();
  await expect(page.getByText(DEMO_CV)).toHaveCount(0);
});

test("switching from the demo to an own template after release warns (FR-020)", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  const leadUrl = await demoLead(page);
  await gotoLeadStep(page, "Freigabe");
  await expectNoHorizontalScroll(page, "release at 360 px");
  await release(page);
  await gotoLeadStep(page, "Paket");
  await expect(page.getByText(/Seit der Freigabe/)).toHaveCount(0);
  await expectNoHorizontalScroll(page, "package at 360 px");

  await page.goto("/#/einrichtung/vorlagen");
  await page
    .getByRole("region", { name: "Anschreiben", exact: true })
    .getByLabel("Eigene Vorlage für Anschreiben hochladen (.docx)")
    .setInputFiles(
      docxFile("Mein_Anschreiben.docx", [["{Firma}"], ["{Briefanrede}"]]),
    );
  await expect(page.getByRole("status")).toContainText(
    "Vorlage geprüft und gespeichert.",
  );

  await page.goto(leadUrl);
  await gotoLeadStep(page, "Paket");
  const changed =
    "Seit der Freigabe ist deine eigene Vorlage für das Anschreiben aktiv. Das Paket verwendet sie statt der Demo-Vorlage.";
  await expect(page.getByText(changed)).toBeVisible();
  await expect(
    page.getByText(
      "Aus deiner Vorlage erzeugt, mit heutigem Datum: Anschreiben.",
    ),
  ).toBeVisible();
  await gotoLeadStep(page, "Freigabe");
  await expect(page.getByText(changed)).toBeVisible();
});

test("demo gaps name the missing data in plain words and lead to it; no Kennziffer or contact needed (B1, S1)", async ({
  page,
}) => {
  await fillProfile(page, PROFILE);
  await createProjectWithLeads(page, "valid-minimal");
  await openLead(page, "Muster AG");
  await gotoLeadStep(page, "Freigabe");
  const gaps = page.locator(".warning").filter({
    hasText: "Für das Anschreiben fehlen noch diese Angaben.",
  });
  await expect(gaps.getByRole("listitem")).toHaveText([
    "Straße des Unternehmens {FirmaStrasse}",
    "PLZ des Unternehmens {FirmaPLZ}",
    "Ort des Unternehmens {FirmaOrt}",
  ]);
  await expect(
    gaps.getByRole("link", { name: "Lead bearbeiten" }),
  ).toHaveAttribute("href", /\/pruefen$/);
  await expect(
    gaps.getByRole("link", { name: "Persönliche Daten ergänzen" }),
  ).toHaveCount(0);
  await page.getByLabel(CONFIRM).check();
  await page.getByRole("button", { name: "Lead freigeben" }).click();
  await expect(
    page.getByText(
      "die oben genannten Angaben für das Anschreiben – oder ein hochgeladenes Anschreiben-PDF",
    ),
  ).toBeVisible();
});

test("a browser that cannot generate PDFs still needs uploads with demo templates (US5 scenario 5)", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "crossOriginIsolated", { value: false });
    Object.defineProperty(navigator, "serviceWorker", { value: undefined });
  });
  await demoLead(page);
  await gotoLeadStep(page, "Freigabe");
  await expect(
    page.getByText(
      "Dieser Browser kann keine PDFs erzeugen. Lade das Anschreiben als PDF hoch.",
    ),
  ).toBeVisible();
  await expect(page.getByText(DEMO_CV)).toHaveCount(0);
  await page.getByLabel(CONFIRM).check();
  await page.getByRole("button", { name: "Lead freigeben" }).click();
  await expect(
    page.getByRole("listitem").filter({ hasText: /^das Anschreiben-PDF$/ }),
  ).toBeVisible();
  await expect(
    page.getByRole("listitem").filter({ hasText: /^das Lebenslauf-PDF$/ }),
  ).toBeVisible();
  await expect(page.getByText("Status: Review (Entwurf)")).toBeVisible();
});
