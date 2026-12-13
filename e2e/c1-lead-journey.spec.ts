import { splitRuns } from "../src/files/testing/docxFixture";
import {
  captureDownload,
  docxFile,
  docxText,
  expect,
  PROFILE,
  pdfFile,
  pdfPageCount,
  pdfPageWidths,
  readFixture,
  test,
  textFile,
  zipEntries,
} from "./fixtures";
import {
  copyPrompt,
  createProjectWithLeads,
  editReviewSection,
  fillProfile,
  gotoLeadStep,
  openHome,
  openLead,
  profileLabel,
  saveReviewSection,
  uploadCvPdf,
} from "./flows";

// C1 lead journey (User Story 1, quickstart "Manual C1 walkthrough").

const GATE_CONFIRM =
  "Ich habe Anschreiben und Lebenslauf geprüft und gebe diesen Lead frei.";

function coverTemplate(firstNameTag: string) {
  return docxFile(
    "Mein_Anschreiben.docx",
    [
      splitRuns("{Briefanrede}", 4, 5),
      ["{#Motivation}"],
      ["{Absatz}"],
      ["{/Motivation}"],
      splitRuns("{Firma}", 3, 3),
      splitRuns(firstNameTag, 4, 4),
    ],
    { proofErr: true },
  );
}

test("C1 journey: profile → templates → CV → project → prompt → answer → review → cover letter → gate → ZIP", async ({
  page,
}) => {
  // Profile: save, reload, values persist.
  await fillProfile(page, PROFILE);
  // Saving led on to the templates (008 FR-012); come back to check.
  await page.goto("/#/einrichtung/profil");
  await page.reload();
  for (const [label, value] of Object.entries(PROFILE)) {
    await expect(page.getByLabel(profileLabel(label))).toHaveValue(value);
  }

  // Templates: demo downloads, broken upload rejected, corrected one accepted.
  await page.goto("/#/einrichtung/vorlagen");
  for (const kind of ["Lebenslauf", "Anschreiben"]) {
    const card = page.getByRole("region", { name: kind, exact: true });
    const demo = await captureDownload(page, () =>
      card.getByRole("button", { name: "Demo-Vorlage herunterladen" }).click(),
    );
    expect(demo.name).toBe(`Kandidu_Vorlage_${kind}.docx`);
    expect(docxText(demo.bytes).join("\n")).toContain("{Name}");
  }
  const cover = page.getByRole("region", { name: "Anschreiben", exact: true });
  const coverInput = cover.getByLabel(
    "Eigene Vorlage für Anschreiben hochladen (.docx)",
  );
  await coverInput.setInputFiles(coverTemplate("{Vornahme}"));
  await expect(page.getByRole("alert")).toContainText("Meinten Sie {Vorname}?");
  await expect(cover).toContainText("Aktiv: Demo-Vorlage");
  await coverInput.setInputFiles(coverTemplate("{Vorname}"));
  await expect(page.getByRole("status")).toContainText(
    "Vorlage geprüft und gespeichert.",
  );
  // The used placeholders are folded (008 FR-010).
  await cover.getByText("Verwendete Platzhalter").click();
  await expect(
    cover.getByRole("list").getByText("{Vorname}", { exact: true }),
  ).toBeVisible();

  // CV: filled DOCX download, then a 2-page PDF. The profile has no optional
  // fields: that is only a notice, the normal download stays (FR-025).
  await page.goto("/#/einrichtung/lebenslauf");
  await expect(
    page.getByText("Diese optionalen Platzhalter bleiben leer:"),
  ).toBeVisible();
  await expect(page.getByText("{Geburtsort}")).toBeVisible();
  await expect(
    page.getByText("Diese Platzhalter für Pflichtangaben bleiben leer:"),
  ).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Trotzdem herunterladen" }),
  ).toHaveCount(0);
  const cvDocx = await captureDownload(page, () =>
    page
      .getByRole("button", {
        name: "Ausgefüllten Lebenslauf (DOCX) herunterladen",
      })
      .click(),
  );
  expect(docxText(cvDocx.bytes).join("\n")).toContain("Erika Musterfrau");
  await uploadCvPdf(
    page,
    await pdfFile("Lebenslauf.pdf", 2, { label: "CV", width: 600 }),
  );

  // Project and prompt: no personal data in the prompt.
  await openHome(page);
  await page
    .getByLabel("Titel des Projekts")
    .fill("Ausbildung zum Industriekaufmann");
  await page.getByRole("button", { name: "Projekt anlegen" }).click();
  await page
    .getByLabel("Link zur Stellenanzeige")
    .fill("https://example.org/stellen/123");
  await page.getByRole("button", { name: "Link hinzufügen" }).click();
  await page.getByRole("link", { name: "Weiter zum Prompt" }).click();
  const prompt = page.getByLabel("Vollständiger Prompt");
  await expect(prompt).toHaveValue(/https:\/\/example\.org\/stellen\/123/);
  for (const secret of ["Musterfrau", "Musterweg", "erika@example.org"]) {
    await expect(prompt).not.toHaveValue(new RegExp(secret));
  }
  await copyPrompt(page);
  await page.getByRole("link", { name: "Weiter zur Antwort" }).click();

  // Answer: truncated, missing company, then a valid fenced answer.
  const answer = page.getByLabel("Antwort des Sprachmodells");
  const submit = page.getByRole("button", { name: "Antwort einlesen" });
  const truncated = await readFixture("invalid-truncated");
  await answer.fill(truncated);
  await submit.click();
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(answer).toHaveValue(truncated);
  await answer.fill(await readFixture("invalid-missing-company"));
  await submit.click();
  await expect(page.getByRole("alert")).toContainText(
    "Eintrag 1: Firmenname fehlt.",
  );
  const valid = await readFixture("valid-fenced");
  await answer.fill(valid);
  await submit.click();
  await expect(page.getByRole("status")).toContainText("1 Lead angelegt.");

  // The same answer again asks first instead of duplicating leads (FR-021).
  await answer.fill(valid);
  await submit.click();
  await expect(page.getByRole("alert")).toContainText("schon eingelesen");
  await page.getByRole("button", { name: "Abbrechen" }).click();
  await expect(answer).toHaveValue(valid);
  await page.getByRole("link", { name: "Zu den Leads" }).click();
  await expect(page.getByRole("link", { name: "Beispiel GmbH" })).toHaveCount(
    1,
  );

  // Review: edit the motivation, persist across reload.
  await openLead(page, "Beispiel GmbH");
  const newMotivation = "Erster neuer Absatz.\n\nZweiter neuer Absatz.";
  const motivation = await editReviewSection(page, "Motivationsteil");
  await motivation
    .getByLabel("Motivationsteil", { exact: true })
    .fill(newMotivation);
  await saveReviewSection(motivation);
  await expect(page.getByRole("status")).toContainText("Gespeichert.");
  await page.reload();
  const saved = page.getByRole("region", { name: "Motivationsteil" });
  await expect(saved.getByText("Erster neuer Absatz.")).toBeVisible();
  await expect(saved.getByText("Zweiter neuer Absatz.")).toBeVisible();

  // Cover letter DOCX.
  await gotoLeadStep(page, "Anschreiben");
  const letter = await captureDownload(page, () =>
    page
      .getByRole("button", {
        name: /Anschreiben \(DOCX\) herunterladen|Trotzdem herunterladen/,
      })
      .click(),
  );
  expect(letter.name).toMatch(
    /^\d{4}-\d{2}-\d{2}_Beispiel_GmbH_Anschreiben\.docx$/,
  );
  const paragraphs = docxText(letter.bytes);
  const joined = paragraphs.join("\n");
  expect(paragraphs).toContain("Sehr geehrte Frau Dr. Muster,");
  expect(joined).toContain("Beispiel GmbH");
  expect(joined).toContain("Erika");
  expect(paragraphs).toContain("Erster neuer Absatz.");
  expect(paragraphs).toContain("Zweiter neuer Absatz.");

  // Gate: invalid PDF, missing confirmation, then release.
  await gotoLeadStep(page, "Freigabe");
  const coverUpload = page.getByLabel("Anschreiben-PDF hochladen");
  await coverUpload.setInputFiles(textFile("kaputt.pdf", "kein pdf"));
  await expect(page.getByRole("alert")).toContainText(
    "Das ist keine gültige PDF-Datei.",
  );
  await coverUpload.setInputFiles(
    await pdfFile("Anschreiben.pdf", 1, { width: 500 }),
  );
  await expect(page.getByRole("status")).toContainText(
    "Anschreiben-PDF gespeichert.",
  );
  await page.getByRole("button", { name: "Lead freigeben" }).click();
  await expect(page.getByText("Status: Review (Entwurf)")).toBeVisible();
  await page.getByLabel(GATE_CONFIRM).check();
  await page.getByRole("button", { name: "Lead freigeben" }).click();
  await expect(page.getByText("Status: Bereit zum Versenden")).toBeVisible();

  // Package: one PDF of 1 + 2 pages.
  await gotoLeadStep(page, "Paket");
  const zip = await captureDownload(page, () =>
    page.getByRole("button", { name: "ZIP herunterladen" }).click(),
  );
  const entries = [...zipEntries(zip.bytes)];
  expect(entries).toHaveLength(1);
  const [name, merged] = entries[0] ?? ["", new Uint8Array()];
  expect(name).toMatch(/\.pdf$/);
  expect(await pdfPageCount(merged)).toBe(3);
  // Default order: cover letter (500 pt wide) before CV (600 pt).
  expect(await pdfPageWidths(merged)).toEqual([500, 600, 600]);

  // Reordered in the UI: CV first (AS 12 "in der gewählten Reihenfolge").
  await page.getByRole("button", { name: "Lebenslauf-PDF nach oben" }).click();
  const reordered = await captureDownload(page, () =>
    page.getByRole("button", { name: "ZIP herunterladen" }).click(),
  );
  const [, second] = [...zipEntries(reordered.bytes)][0] ?? [
    "",
    new Uint8Array(),
  ];
  expect(await pdfPageWidths(second)).toEqual([600, 600, 500]);

  // The order is stored with the lead (FR-033).
  await page.reload();
  await expect(page.locator(".package-items li").first()).toContainText(
    "Lebenslauf-PDF",
  );
});

test("footer shows the date-based build version 1.0.<yyMM>.<ddHH>", async ({
  page,
}) => {
  await openHome(page);
  // Leading zeros drop: 5 Nov 2025, 07:00 UTC builds as 1.0.2511.507.
  await expect(page.getByRole("contentinfo")).toContainText(
    /Version 1\.0\.\d{2}(0[1-9]|1[0-2])\.[1-9]\d{0,1}\d{2}(?!\d)/,
  );
});

test("C1 CV download: empty required data needs an explicit download anyway", async ({
  page,
}) => {
  await page.goto("/#/einrichtung/lebenslauf");
  await expect(
    page.getByText("Diese Platzhalter für Pflichtangaben bleiben leer:"),
  ).toBeVisible();
  await expect(page.getByText("{Telefon}")).toBeVisible();
  await expect(
    page.getByRole("button", {
      name: "Ausgefüllten Lebenslauf (DOCX) herunterladen",
    }),
  ).toHaveCount(0);
  const download = await captureDownload(page, () =>
    page.getByRole("button", { name: "Trotzdem herunterladen" }).click(),
  );
  expect(download.name).toMatch(/_Lebenslauf\.docx$/);
});

// 008 FR-017: without a CV PDF the demo CV is used and marked as example text.
test("C1 gate: without a CV PDF the release uses the demo CV and links to the templates", async ({
  page,
}) => {
  await createProjectWithLeads(page, "valid-plain");
  await openLead(page, "Beispiel GmbH");
  await gotoLeadStep(page, "Freigabe");
  await page
    .getByLabel("Anschreiben-PDF hochladen")
    .setInputFiles(await pdfFile("Anschreiben.pdf", 1));
  await expect(page.getByRole("status")).toContainText(
    "Anschreiben-PDF gespeichert.",
  );
  await page.getByLabel(GATE_CONFIRM).check();
  await expect(
    page.getByText(/^Lebenslauf: wird beim Paket aus der Demo-Vorlage/),
  ).toBeVisible();
  await expect(
    page.getByText(/^Der Demo-Lebenslauf enthält Beispieltext/),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Zu den Vorlagen" }),
  ).toHaveAttribute("href", "#/einrichtung/vorlagen");
  await page.getByRole("button", { name: "Lead freigeben" }).click();
  await expect(page.getByText("Status: Bereit zum Versenden")).toBeVisible();
});

test("C1 keyboard: profile save and prompt copy without a mouse", async ({
  page,
}) => {
  await page.goto("/#/einrichtung/profil");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Persönliche Daten",
  );
  await page.getByLabel(profileLabel("Vorname")).focus();
  // DOM order: first name, last name, street, postal code, city, phone, email.
  const values = [
    PROFILE.Vorname,
    PROFILE.Nachname,
    PROFILE["Straße und Hausnummer"],
    PROFILE.PLZ,
    PROFILE.Ort,
    PROFILE.Telefon,
    PROFILE["E-Mail"],
  ];
  for (const [i, value] of values.entries()) {
    await page.keyboard.type(value);
    if (i < values.length - 1) await page.keyboard.press("Tab");
  }
  await page.keyboard.press("Enter");
  await expect(page.getByRole("status")).toContainText("Gespeichert.");

  // The project is set up with the mouse; the prompt step is used by keyboard.
  await createProjectWithLeads(page, "valid-plain");
  const base = page.url().replace(/\/leads(\/.*)?$/, "");
  await page.goto(`${base}/prompt`);
  const copy = page.getByRole("button", { name: "Prompt kopieren" });
  await expect(copy).toBeVisible();
  await page.getByLabel("Vollständiger Prompt").focus();
  await page.keyboard.press("Tab");
  await expect(copy).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("status")).toContainText(
    "In die Zwischenablage kopiert.",
  );
});
