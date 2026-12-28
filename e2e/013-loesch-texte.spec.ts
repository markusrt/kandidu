import type { Page } from "@playwright/test";
import { expect, PROFILE, pdfFile, test } from "./fixtures";
import {
  addProjectLink,
  alerts,
  confirmation,
  createProject,
  createProjectWithLeads,
  expectOpensInView,
  fillProfile,
  gotoLeadStep,
  gotoProjectStep,
  openHome,
  openLead,
  openStatusAndHistory,
  releaseLead,
  uploadCvPdf,
} from "./flows";

// 013: delete prompts name only what exists, with counted forms. Expected
// texts are the spec's acceptance scenarios, written out by hand.

const KEPT =
  "Profil, Vorlagen, Nachweise und das Lebenslauf-PDF bleiben erhalten.";

const cancelIn = (page: Page) =>
  confirmation(page).getByRole("button", { name: "Abbrechen" });

/**
 * Project "Ausbildung 2027" with 2 links, 1 answer and 3 leads; Muster AG has
 * 2 comments, a preparation note, 2 saved packages and the cover PDF.
 */
async function fullProject(page: Page): Promise<void> {
  await fillProfile(page, PROFILE);
  await uploadCvPdf(page, await pdfFile("Lebenslauf.pdf", 1, { width: 600 }));
  await createProjectWithLeads(page, "valid-three-leads", "Ausbildung 2027");
  await gotoProjectStep(page, "Links");
  await addProjectLink(page, "https://example.org/stellen/456");
  await gotoProjectStep(page, "Leads");
  await openLead(page, "Muster AG");
  await releaseLead(page, await pdfFile("Anschreiben.pdf", 1, { width: 500 }));

  await gotoLeadStep(page, "Paket");
  await page
    .getByLabel("Vorlage für das neue Paket-PDF")
    .selectOption({ label: "Alles in einem PDF" });
  await page.getByRole("button", { name: "Paket-PDF hinzufügen" }).click();
  await page
    .getByRole("button", { name: "Zusammenstellung speichern" })
    .click();
  await expect(page.getByRole("status")).toContainText("Gespeichert.");

  await gotoLeadStep(page, "Vorbereitung");
  const notes = page.getByRole("region", { name: "Deine Notizen" });
  await notes.getByRole("button", { name: "Notiz schreiben" }).click();
  await notes
    .getByRole("textbox", { name: "Deine Notizen" })
    .fill("Fragen zur Berufsschule");
  await notes.getByRole("button", { name: "Speichern" }).click();
  await expect(page.getByRole("status")).toContainText("Notiz gespeichert.");

  await openStatusAndHistory(page);
  for (const text of ["Angerufen", "Mail geschickt"]) {
    await page.getByLabel("Kommentar", { exact: true }).fill(text);
    await page.getByRole("button", { name: "Kommentar hinzufügen" }).click();
    await expect(page.getByRole("status")).toContainText(
      "Kommentar hinzugefügt.",
    );
  }
  await page.getByRole("link", { name: /^Zurück zu den Leads/ }).click();
}

test.describe("013 delete prompts", () => {
  test.skip(
    ({ isMobile }) => isMobile,
    "the window size is the variable; runs in desktop Chromium",
  );

  test("US1: a fresh lead's prompt names only the lead with its history", async ({
    page,
  }) => {
    await createProjectWithLeads(page, "valid-three-leads", "Ausbildung 2027");
    const remove = page.getByRole("button", {
      name: "Löschen: Lead Muster AG",
    });
    await remove.click();
    await expect(alerts(page)).toHaveCount(1);
    await expect(confirmation(page).locator("p")).toHaveText(
      `Lead „Muster AG“ endgültig löschen? Entfernt wird: der Lead mit seinem Verlauf. ${KEPT}`,
    );
    await expect(cancelIn(page)).toBeFocused();
    await cancelIn(page).click();
    await expect(remove).toBeFocused();
  });

  test("US1: a full lead's prompt names every part with its count, in view at 1280 and 360 px", async ({
    page,
  }) => {
    await fullProject(page);
    const remove = page.getByRole("button", {
      name: "Löschen: Lead Muster AG",
    });
    await remove.click();
    await expect(confirmation(page).locator("p")).toHaveText(
      `Lead „Muster AG“ endgültig löschen? Entfernt werden: der Lead mit seinem Verlauf, 2 Kommentare, seine Notiz zur Vorbereitung, 2 Pakete und das hochgeladene Anschreiben-PDF. ${KEPT}`,
    );
    await cancelIn(page).click();
    await expect(remove).toBeFocused();
    // The other leads have none of these parts.
    await page.getByRole("button", { name: "Löschen: Lead Probe KG" }).click();
    await expect(confirmation(page).locator("p")).toHaveText(
      `Lead „Probe KG“ endgültig löschen? Entfernt wird: der Lead mit seinem Verlauf. ${KEPT}`,
    );
    await cancelIn(page).click();

    await expectOpensInView(page, {
      open: () => remove.click(),
      focus: cancelIn(page),
    });
  });

  test("US2: a new project's prompt names only the project", async ({
    page,
  }) => {
    await createProject(page, "Ausbildung 2027");
    await openHome(page);
    const remove = page.getByRole("button", {
      name: "Löschen: Projekt Ausbildung 2027",
    });
    await remove.click();
    await expect(confirmation(page).locator("p")).toHaveText(
      `Projekt „Ausbildung 2027“ endgültig löschen? Entfernt wird: das Projekt. ${KEPT}`,
    );
    await expect(cancelIn(page)).toBeFocused();
    await cancelIn(page).click();
    await expect(remove).toBeFocused();
  });

  test("US2: a full project's prompt names its leads' notes and counts, in view at 1280 and 360 px", async ({
    page,
  }) => {
    await fullProject(page);
    await openHome(page);
    const remove = page.getByRole("button", {
      name: "Löschen: Projekt Ausbildung 2027",
    });
    await remove.click();
    await expect(confirmation(page).locator("p")).toHaveText(
      `Projekt „Ausbildung 2027“ endgültig löschen? Entfernt werden: das Projekt, 2 Links, 1 gespeicherte Antwort und 3 Leads mit ihrem Verlauf. Mit ihnen werden auch 2 Kommentare, 1 Notiz zur Vorbereitung, 2 Pakete und 1 Anschreiben-PDF gelöscht. ${KEPT}`,
    );
    await cancelIn(page).click();
    await expect(remove).toBeFocused();

    await expectOpensInView(page, {
      open: () => remove.click(),
      focus: cancelIn(page),
    });
  });
});
