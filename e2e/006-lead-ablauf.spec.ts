import type { Page } from "@playwright/test";
import {
  captureDownload,
  expect,
  expectNoSeriousViolations,
  test,
  type UploadFile,
} from "./fixtures";
import { createProjectWithLeads, openLead, setupReleasedLead } from "./flows";

// 006: the lead flow. Steps show the lead's real state, "Vorbereitung"
// gathers everything for an interview, "Status und Verlauf" is no step.

/** Opens another page of the lead that is open now, by its route word. */
async function openLeadPage(page: Page, step: string): Promise<void> {
  await page.goto(page.url().replace(/\/[a-z]+$/, `/${step}`));
}

async function markSent(page: Page): Promise<void> {
  await openLeadPage(page, "verlauf");
  await page.getByLabel("Datum des Statuswechsels").fill("2026-12-01");
  await page.getByRole("button", { name: "Versendet", exact: true }).click();
  await expect(page.getByRole("status")).toContainText(
    "Status geändert: Versendet.",
  );
}

async function addInterview(
  page: Page,
  dateTime: string,
  where: { place?: string; link?: string },
): Promise<void> {
  await openLeadPage(page, "verlauf");
  await page.getByLabel("Datum und Uhrzeit").fill(dateTime);
  if (where.link !== undefined) {
    await page.getByRole("radio", { name: "Online" }).check();
    await page
      .getByLabel("Link zum Online-Gespräch (optional)")
      .fill(where.link);
  } else {
    await page.getByRole("radio", { name: "Vor Ort" }).check();
    await page.getByLabel("Ort", { exact: true }).fill(where.place ?? "");
  }
  await page.getByRole("button", { name: "Einladung eintragen" }).click();
  await expect(page.getByRole("status")).toContainText(
    "Status geändert: Einladung zum Gespräch.",
  );
}

const appointment = (page: Page) =>
  page.getByRole("region", { name: "Nächster Termin" });
const notes = (page: Page) =>
  page.getByRole("region", { name: "Deine Notizen" });

test("006 US2: Vorbereitung shows the facts, the next appointment and keeps notes", async ({
  page,
}) => {
  await setupReleasedLead(page, { cvPages: 1, coverPages: 1 });
  await markSent(page);

  // Sent, no appointment yet: the page leads to entering an invitation.
  await openLeadPage(page, "vorbereitung");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Vorbereitung auf das Gespräch",
  );
  await expect(appointment(page)).toContainText(
    "Kein kommender Termin eingetragen.",
  );
  await expect(
    appointment(page).getByRole("link", { name: "Einladung eintragen" }),
  ).toBeVisible();

  // Facts from "Prüfen", read-only and formatted (FR-004).
  for (const name of [
    "Unternehmen",
    "Stelle",
    "Ansprechperson",
    "Links",
    "Bewerbungsprozess",
    "Recherche",
  ]) {
    await expect(page.getByRole("region", { name, exact: true })).toBeVisible();
  }
  await expect(page.getByText("Ausbildungsleitung")).toBeVisible();
  await expect(
    page
      .getByRole("region", { name: "Recherche", exact: true })
      .getByRole("listitem")
      .filter({ hasText: "120 Beschäftigte" }),
  ).toBeVisible();
  await expect(
    page.getByRole("region", { name: "Links", exact: true }).getByRole("link"),
  ).not.toHaveCount(0);
  await expect(
    page.getByRole("button", { name: /^Bearbeiten: (?!Deine)/ }),
  ).toHaveCount(0);

  // Onsite without a place: the company address, named as such (FR-005).
  await addInterview(page, "2099-06-01T09:00", {});
  await openLeadPage(page, "vorbereitung");
  await expect(appointment(page)).toContainText(/1\. Juni 2099/);
  await expect(appointment(page)).toContainText("Firmenanschrift");
  await expect(appointment(page)).toContainText("Hauptstraße 5");
  await expect(appointment(page)).toContainText("54321 Beispielstadt");

  // An earlier online appointment comes first and shows its link; a past
  // one is not shown.
  await addInterview(page, "2020-01-01T09:00", { place: "Altes Büro" });
  await addInterview(page, "2099-05-04T10:30", {
    link: "https://meet.example.org/abc",
  });
  await openLeadPage(page, "vorbereitung");
  await expect(appointment(page)).toContainText(/4\. Mai 2099/);
  await expect(appointment(page)).not.toContainText("Altes Büro");
  const meeting = appointment(page).getByRole("link", {
    name: "Gespräch öffnen (neuer Tab)",
  });
  await expect(meeting).toHaveAttribute("href", "https://meet.example.org/abc");
  await expect(meeting).toHaveAttribute("target", "_blank");
  await expectNoSeriousViolations(page, "Vorbereitung with appointment");

  // A note: write, format, reload (FR-006).
  await notes(page).getByRole("button", { name: "Notiz schreiben" }).click();
  const field = notes(page).getByRole("textbox", { name: "Deine Notizen" });
  await expect(field).toBeFocused();
  await field.fill("## Fragen\n\n- Wie läuft die **Berufsschule**?");
  await expect(notes(page)).toContainText("von 5.000 Zeichen");
  await expectNoSeriousViolations(page, "Vorbereitung note editor");
  await notes(page).getByRole("button", { name: "Speichern" }).click();
  await expect(page.getByRole("status")).toContainText("Notiz gespeichert.");
  const edit = notes(page).getByRole("button", {
    name: "Bearbeiten: Deine Notizen",
  });
  await expect(edit).toBeFocused();
  await expect(notes(page).locator("strong")).toHaveText("Berufsschule");
  await page.reload();
  await expect(notes(page).locator("strong")).toHaveText("Berufsschule");
});

test("006 US2: a lead in review can take notes; the appointment comes after sending", async ({
  page,
}) => {
  await createProjectWithLeads(page, "valid-plain");
  await openLead(page, "Beispiel GmbH");
  await openLeadPage(page, "vorbereitung");
  await expect(appointment(page)).toContainText(
    "Einen Gesprächstermin trägst du ein, sobald die Bewerbung versendet ist.",
  );
  await expect(appointment(page).getByRole("link")).toHaveCount(0);

  // Escape closes an unchanged editor; discard keeps the stored note.
  await notes(page).getByRole("button", { name: "Notiz schreiben" }).click();
  await page.keyboard.press("Escape");
  await expect(
    notes(page).getByRole("textbox", { name: "Deine Notizen" }),
  ).toHaveCount(0);
  await expect(
    notes(page).getByRole("button", { name: "Notiz schreiben" }),
  ).toBeFocused();

  await page.keyboard.press("Enter");
  await notes(page)
    .getByRole("textbox", { name: "Deine Notizen" })
    .fill("Anfahrt prüfen");
  await notes(page).getByRole("button", { name: "Speichern" }).click();
  await expect(notes(page)).toContainText("Anfahrt prüfen");

  // Unsaved change: leaving asks first (edge case).
  await notes(page)
    .getByRole("button", { name: "Bearbeiten: Deine Notizen" })
    .click();
  await notes(page)
    .getByRole("textbox", { name: "Deine Notizen" })
    .fill("Geändert");
  page.once("dialog", (dialog) => void dialog.dismiss());
  await page
    .getByRole("navigation", { name: "Schritte des Leads" })
    .getByRole("link", { name: /^Prüfen/ })
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Vorbereitung auf das Gespräch",
  );
  await notes(page).getByRole("button", { name: "Verwerfen" }).click();
  await expect(notes(page)).toContainText("Anfahrt prüfen");

  // Saving an empty text clears the note.
  await notes(page)
    .getByRole("button", { name: "Bearbeiten: Deine Notizen" })
    .click();
  await notes(page).getByRole("textbox", { name: "Deine Notizen" }).fill("   ");
  await notes(page).getByRole("button", { name: "Speichern" }).click();
  await expect(page.getByRole("status")).toContainText("Notiz gelöscht.");
  await expect(notes(page)).toContainText("Noch keine Notizen.");
});

test("006 US2: the note survives a backup export and import (FR-017)", async ({
  page,
}) => {
  await createProjectWithLeads(page, "valid-plain");
  await openLead(page, "Beispiel GmbH");
  const lead = page.url().replace(/\/[a-z]+$/, "");
  await openLeadPage(page, "vorbereitung");
  await notes(page).getByRole("button", { name: "Notiz schreiben" }).click();
  await notes(page)
    .getByRole("textbox", { name: "Deine Notizen" })
    .fill("Mappe mitnehmen");
  await notes(page).getByRole("button", { name: "Speichern" }).click();
  await expect(page.getByRole("status")).toContainText("Notiz gespeichert.");

  await page.goto("/#/daten");
  const backup = await captureDownload(page, () =>
    page.getByRole("button", { name: "Sicherung herunterladen" }).click(),
  );

  // Clear the note, then restore the backup.
  await page.goto(`${lead}/vorbereitung`);
  await notes(page)
    .getByRole("button", { name: "Bearbeiten: Deine Notizen" })
    .click();
  await notes(page).getByRole("textbox", { name: "Deine Notizen" }).fill("");
  await notes(page).getByRole("button", { name: "Speichern" }).click();
  await expect(notes(page)).toContainText("Noch keine Notizen.");

  await page.goto("/#/daten");
  const file: UploadFile = {
    name: backup.name,
    mimeType: "application/zip",
    buffer: Buffer.from(backup.bytes),
  };
  await page.getByLabel("Sicherungs-ZIP auswählen").setInputFiles(file);
  await page
    .getByRole("button", { name: "Ja, aktuellen Stand ersetzen" })
    .click();
  await expect(page.getByRole("status")).toContainText("Sicherung importiert.");
  await page.goto(`${lead}/vorbereitung`);
  await expect(notes(page)).toContainText("Mappe mitnehmen");
});
