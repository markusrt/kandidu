import type { Page } from "@playwright/test";
import {
  captureDownload,
  expect,
  expectNoSeriousViolations,
  PROFILE,
  pdfFile,
  test,
  type UploadFile,
} from "./fixtures";
import {
  activate,
  createProjectWithLeads,
  editReviewSection,
  fillProfile,
  gotoLeadStep,
  openLead,
  releaseLead,
  saveReviewSection,
  setupReleasedLead,
  uploadCvPdf,
} from "./flows";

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

/** The lead's work steps as read out: "Paket (als Nächstes)". */
async function stepStates(page: Page): Promise<string[]> {
  const texts = await page
    .getByRole("navigation", { name: "Schritte des Leads" })
    .getByRole("list")
    .getByRole("link")
    .allTextContents();
  return texts.map((text) => text.replace(/^[\d✓]+/, "").trim());
}

const PAGES = [
  "pruefen",
  "anschreiben",
  "freigabe",
  "paket",
  "vorbereitung",
  "verlauf",
];

/** Every lead page shows the same step states (SC-001). */
async function expectStatesEverywhere(
  page: Page,
  expected: string[],
): Promise<void> {
  for (const step of PAGES) {
    await openLeadPage(page, step);
    expect(await stepStates(page), step).toEqual(expected);
  }
}

test("006 US1: the stepper shows the lead's state, not the opened page", async ({
  page,
}) => {
  await setupReleasedLead(page, { cvPages: 1, coverPages: 1 });
  const released = [
    "Prüfen (erledigt)",
    "Anschreiben (erledigt)",
    "Freigabe (erledigt)",
    "Paket (als Nächstes)",
    "Vorbereitung (offen)",
  ];
  await expectStatesEverywhere(page, released);
  await expectNoSeriousViolations(page, "Status und Verlauf, released");

  // On "Status und Verlauf" no numbered step is the open page.
  const nav = page.getByRole("navigation", { name: "Schritte des Leads" });
  await expect(nav.locator('[aria-current="step"]')).toHaveCount(0);
  await expect(nav.getByText(/^Schritt \d von 5$/)).toHaveCount(0);
  await expect(
    page.getByRole("link", { name: "Status und Verlauf", exact: true }),
  ).toHaveAttribute("aria-current", "page");

  // Sent: Paket is done, Vorbereitung is next.
  await markSent(page);
  await expectStatesEverywhere(page, [
    "Prüfen (erledigt)",
    "Anschreiben (erledigt)",
    "Freigabe (erledigt)",
    "Paket (erledigt)",
    "Vorbereitung (als Nächstes)",
  ]);

  // Undo of "Versendet": Paket is next again (edge case).
  await page
    .getByRole("button", { name: "Letzten Statuswechsel rückgängig machen" })
    .click();
  await page.getByRole("button", { name: "Ja, rückgängig machen" }).click();
  await expect(page.getByText("Status: Bereit zum Versenden")).toBeVisible();
  expect(await stepStates(page)).toEqual(released);

  // Back to review: Freigabe is open again (US1 scenario 4).
  await openLeadPage(page, "freigabe");
  await page.getByRole("button", { name: "Zurück in den Review …" }).click();
  await page.getByRole("button", { name: "Ja, zurück in den Review" }).click();
  await expect(page.getByText("Status: Review (Entwurf)")).toBeVisible();
  expect(await stepStates(page)).toEqual([
    "Prüfen (als Nächstes)",
    "Anschreiben (offen)",
    "Freigabe (offen)",
    "Paket (offen)",
    "Vorbereitung (offen)",
  ]);
});

test("006 US1: a lead in review never shows Freigabe as done; Paket leads to it", async ({
  page,
}) => {
  await createProjectWithLeads(page, "valid-plain");
  await openLead(page, "Beispiel GmbH");
  await expectStatesEverywhere(page, [
    "Prüfen (als Nächstes)",
    "Anschreiben (offen)",
    "Freigabe (offen)",
    "Paket (offen)",
    "Vorbereitung (offen)",
  ]);

  await openLeadPage(page, "paket");
  const nav = page.getByRole("navigation", { name: "Schritte des Leads" });
  await expect(nav.getByRole("link", { name: /^Paket/ })).toHaveAttribute(
    "aria-current",
    "step",
  );
  // Shown on wide screens; phones hide it to keep the row short (UX S1).
  await expect(nav.getByText("Schritt 4 von 5")).toBeAttached();
  // FR-003: the reason, and a button right below it to the missing step.
  await expect(
    page.getByText(
      "Erst nach der Freigabe kannst du ein Paket zusammenstellen.",
    ),
  ).toBeVisible();
  await expectNoSeriousViolations(page, "Paket in review");
  await page
    .getByRole("main")
    .getByRole("link", { name: "Zur Freigabe" })
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Freigabe");
});

test("006 UX S1: at 360 px the lead steps keep their names in two rows", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await createProjectWithLeads(page, "valid-plain");
  await openLead(page, "Beispiel GmbH");
  await openLeadPage(page, "vorbereitung");
  const nav = page.getByRole("navigation", { name: "Schritte des Leads" });
  // Before the change the steps took three rows plus a link row: 219 px.
  const box = await nav.boundingBox();
  expect(box?.height ?? 999).toBeLessThanOrEqual(80);
  for (const name of ["Prüfen", "Anschreiben", "Freigabe", "Paket"]) {
    await expect(nav.getByText(name, { exact: true })).toBeVisible();
  }
  await expect(nav.getByText("Vorbereitung", { exact: true })).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(360);
});

test("006 US3: Status und Verlauf is reachable from every step, also in review", async ({
  page,
}) => {
  await createProjectWithLeads(page, "valid-plain");
  await openLead(page, "Beispiel GmbH");
  const lead = page.url().replace(/\/[a-z]+$/, "");
  for (const step of PAGES.slice(0, 5)) {
    await page.goto(`${lead}/${step}`);
    const link = page.getByRole("link", {
      name: "Status und Verlauf",
      exact: true,
    });
    await expect(link, step).toBeVisible();
    await expect(link, step).not.toHaveAttribute("aria-current", /.*/);
  }

  // From Prüfen in review: comments work there already (FR-007).
  await page.goto(`${lead}/pruefen`);
  await page
    .getByRole("link", { name: "Status und Verlauf", exact: true })
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Status und Verlauf",
  );
  await expect(page).toHaveURL(/\/verlauf$/);
  await page.getByLabel("Kommentar", { exact: true }).fill("Anzeige gemerkt");
  await page.getByRole("button", { name: "Kommentar hinzufügen" }).click();
  await expect(page.getByRole("status")).toContainText(
    "Kommentar hinzugefügt.",
  );
  await expect(page.getByRole("region", { name: "Kommentare" })).toContainText(
    "Anzeige gemerkt",
  );
});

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
  // UX N2: before sending, the way goes through Paket.
  await appointment(page).getByRole("link", { name: "Zum Paket" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Paket zusammenstellen",
  );
  await openLeadPage(page, "vorbereitung");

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

  // Saving without a change closes the editor and announces nothing.
  await page.reload();
  await notes(page)
    .getByRole("button", { name: "Bearbeiten: Deine Notizen" })
    .click();
  await notes(page).getByRole("button", { name: "Speichern" }).click();
  await expect(
    notes(page).getByRole("textbox", { name: "Deine Notizen" }),
  ).toHaveCount(0);
  // The live region is hidden while empty.
  await expect(page.locator("main > .live")).toBeEmpty();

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

async function openFromList(page: Page, company: string): Promise<void> {
  await page.getByRole("link", { name: /^Zurück zu den Leads/ }).click();
  await openLead(page, company);
}

const heading = (page: Page) => page.getByRole("heading", { level: 1 });

test("006 US4: a lead opens from the list where it goes on; its facts are one click away", async ({
  page,
}) => {
  await fillProfile(page, PROFILE);
  await uploadCvPdf(page, await pdfFile("Lebenslauf.pdf", 1));
  await createProjectWithLeads(page, "valid-plain");

  // Review → Prüfen, still for editing.
  await openLead(page, "Beispiel GmbH");
  await expect(page).toHaveURL(/\/pruefen$/);
  await expect(heading(page)).toHaveText("Lead prüfen und bearbeiten");

  // Released → Paket; the read view has a reading name (FR-011).
  await releaseLead(page, await pdfFile("Anschreiben.pdf", 1));
  await openFromList(page, "Beispiel GmbH");
  await expect(page).toHaveURL(/\/paket$/);
  await page.getByRole("link", { name: "Angaben zum Lead" }).click();
  await expect(heading(page)).toHaveText("Angaben zum Lead");
  await expect(page.getByRole("button", { name: /^Bearbeiten/ })).toHaveCount(
    0,
  );

  // Sent → Vorbereitung, which also links the read view.
  await markSent(page);
  await openFromList(page, "Beispiel GmbH");
  await expect(page).toHaveURL(/\/vorbereitung$/);
  await page.getByRole("link", { name: "Alle Angaben zum Lead" }).click();
  await expect(heading(page)).toHaveText("Angaben zum Lead");

  // Closed → Status und Verlauf.
  await openLeadPage(page, "verlauf");
  await page.getByLabel("Datum des Statuswechsels").fill("2026-12-05");
  await page.getByRole("button", { name: "Absage", exact: true }).click();
  await expect(page.getByRole("status")).toContainText(
    "Status geändert: Absage.",
  );
  await openFromList(page, "Beispiel GmbH");
  await expect(page).toHaveURL(/\/verlauf$/);
  await expect(heading(page)).toHaveText("Status und Verlauf");
});

/** The "Wohin die Bewerbung geht" section of Paket. */
const target = (page: Page) =>
  page.getByRole("region", { name: "Wohin die Bewerbung geht" });

/** Back to review, another application channel, released again. */
async function releaseWithChannel(page: Page, channel: string): Promise<void> {
  await openLeadPage(page, "freigabe");
  await page.getByRole("button", { name: "Zurück in den Review …" }).click();
  await page.getByRole("button", { name: "Ja, zurück in den Review" }).click();
  await expect(page.getByText("Status: Review (Entwurf)")).toBeVisible();
  await openLeadPage(page, "pruefen");
  const form = await editReviewSection(page, "Bewerbungsweg");
  await form
    .getByLabel("Art", { exact: true })
    .selectOption({ label: channel });
  await saveReviewSection(form);
  await releaseLead(page, await pdfFile("Anschreiben.pdf", 1));
  await openLeadPage(page, "paket");
}

test("006 US6: Paket shows where the application goes, per channel", async ({
  page,
}) => {
  await fillProfile(page, PROFILE);
  await uploadCvPdf(page, await pdfFile("Lebenslauf.pdf", 1));
  await createProjectWithLeads(page, "valid-original-sources");
  await openLead(page, "Beispiel GmbH");
  await releaseLead(page, await pdfFile("Anschreiben.pdf", 1));
  await openLeadPage(page, "paket");

  // Portal: the link opens the portal in a new tab.
  await expect(target(page)).toContainText("Online-Portal");
  const portal = target(page).getByRole("link", {
    name: "Portal öffnen (neuer Tab)",
  });
  await expect(portal).toHaveAttribute(
    "href",
    "https://karriere.example.org/bewerben/industriekaufmann-2027",
  );
  await expect(portal).toHaveAttribute("target", "_blank");

  // Post: the address the cover letter is addressed to.
  await releaseWithChannel(page, "Post");
  await expect(target(page)).toContainText("Post");
  await expect(target(page).getByText("Beispiel GmbH")).toBeVisible();
  await expect(target(page)).toContainText(/\d{5} \S+/);

  // Other: no target is stored, and Paket says so (spec edge case).
  await releaseWithChannel(page, "Sonstiges");
  await expect(target(page)).toContainText("Sonstiges");
  await expect(target(page).getByText("Ziel", { exact: true })).toHaveCount(0);
  await expect(target(page)).toContainText(
    "Für diesen Weg ist kein Ziel eingetragen.",
  );

  // E-Mail without an address: says so and links the lead facts.
  await releaseWithChannel(page, "E-Mail");
  await expect(target(page)).toContainText(
    "Für diesen Weg ist kein Ziel eingetragen.",
  );
  await expect(
    target(page).getByRole("link", { name: "Angaben zum Lead" }),
  ).toBeVisible();
  await expectNoSeriousViolations(page, "Paket, released");
});

test("006 US6: mark sent in Paket without a download; history shows it", async ({
  page,
}) => {
  await setupReleasedLead(page, { cvPages: 1, coverPages: 1 });
  await openLeadPage(page, "paket");

  // E-Mail: the address is a mail link; deadline and notes are shown.
  await expect(
    target(page).getByRole("link", { name: "ausbildung@example.org" }),
  ).toHaveAttribute("href", "mailto:ausbildung@example.org");
  await expect(target(page)).toContainText("31. Dez. 2026");
  await expect(target(page)).toContainText(
    "Unterlagen bitte als ein PDF senden.",
  );

  // "Zum Versand" jumps to the date field (UX review C2 S1).
  const sending = page.getByRole("region", { name: "Versand" });
  const date = sending.getByLabel("Versanddatum");
  await target(page).getByRole("button", { name: "Zum Versand" }).click();
  await expect(date).toBeFocused();
  await expect(date).toBeInViewport();

  // An unsaved package change: no question, it is saved with the mark.
  await page.getByRole("button", { name: "Paket-PDF hinzufügen" }).click();
  const dialogs: string[] = [];
  page.on("dialog", (dialog) => {
    dialogs.push(dialog.message());
    void dialog.dismiss();
  });

  // An empty date is refused; then mark sent by keyboard (FR-014).
  await date.fill("");
  await sending
    .getByRole("button", { name: "Als versendet markieren" })
    .click();
  await expect(sending.getByRole("alert")).toHaveText(
    "Bitte gib ein Datum an.",
  );
  await expect(page.getByText("Status: Bereit zum Versenden")).toBeVisible();
  await date.fill("2026-12-01");
  await date.focus();
  await activate(
    page,
    sending.getByRole("button", { name: "Als versendet markieren" }),
  );
  await expect(page).toHaveURL(/\/vorbereitung$/);
  expect(dialogs).toEqual([]);
  await expect(heading(page)).toHaveText("Vorbereitung auf das Gespräch");
  await expect(heading(page)).toBeFocused();
  await expect(page.getByText("Status: Versendet")).toBeVisible();

  // Paket shows the date and keeps the download.
  await openLeadPage(page, "paket");
  await expect(sending).toContainText("Versendet am 1. Dez. 2026.");
  await expect(
    page.getByRole("heading", { name: "Paket-PDF 2" }),
  ).toBeVisible();
  await expect(
    target(page).getByRole("button", { name: "Zum Versand" }),
  ).toHaveCount(0);
  await expect(
    sending.getByRole("button", { name: "Als versendet markieren" }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "ZIP herunterladen" }),
  ).toBeEnabled();

  // Same change as in the history.
  await openLeadPage(page, "verlauf");
  await expect(page.getByRole("main")).toContainText("Versendet");
  await expect(page.getByRole("main")).toContainText("1. Dez. 2026");
});

test("006 FR-014: at 360 px no lead page scrolls sideways, released and sent", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await setupReleasedLead(page, { cvPages: 1, coverPages: 1 });
  const fits = async (state: string) => {
    for (const step of PAGES) {
      await openLeadPage(page, step);
      await expect(heading(page)).toBeVisible();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        `${state} ${step}`,
      ).toBeLessThanOrEqual(360);
    }
  };
  await fits("released");
  // The target facts stack: the value starts under its label, not beside it.
  await openLeadPage(page, "paket");
  const facts = target(page).locator("dl");
  const label = await facts.getByText("Ziel", { exact: true }).boundingBox();
  const value = await facts
    .getByRole("link", { name: "ausbildung@example.org" })
    .boundingBox();
  expect(value?.x).toBeCloseTo(label?.x ?? -1, 0);
  expect(value?.y).toBeGreaterThan(label?.y ?? Infinity);
  await markSent(page);
  await fits("sent");
});

test("006 SC-006: axe finds nothing on any lead page, in review, released, sent and closed", async ({
  page,
}) => {
  test.setTimeout(150_000);
  const everyPage = async (state: string) => {
    for (const step of PAGES) {
      await openLeadPage(page, step);
      await expect(heading(page)).toBeVisible();
      await expectNoSeriousViolations(page, `${state} ${step}`);
    }
  };
  await fillProfile(page, PROFILE);
  await uploadCvPdf(page, await pdfFile("Lebenslauf.pdf", 1));
  await createProjectWithLeads(page, "valid-plain");
  await openLead(page, "Beispiel GmbH");
  await everyPage("review");
  await releaseLead(page, await pdfFile("Anschreiben.pdf", 1));
  await everyPage("released");
  await markSent(page);
  await everyPage("sent");
  await openLeadPage(page, "verlauf");
  await page.getByLabel("Datum des Statuswechsels").fill("2026-12-05");
  await page.getByRole("button", { name: "Absage", exact: true }).click();
  await expect(page.getByText("Status: Absage")).toBeVisible();
  await everyPage("closed");
});

test("006 US5: the lead head is compact at 360 px: badge, link, heading by 320 px", async ({
  page,
}) => {
  await setupReleasedLead(page, { cvPages: 1, coverPages: 1 });
  await page.setViewportSize({ width: 360, height: 740 });
  await openLeadPage(page, "paket");
  // A fresh page: no notice from the release on top (FR-012).
  await page.reload();
  const top = await heading(page).evaluate(
    (el) => el.getBoundingClientRect().top + window.scrollY,
  );
  expect(top).toBeLessThanOrEqual(320); // SC-004, 439 px before
  // The status is a badge with its word, read as "Status: …" (FR-013).
  const badge = page.locator(".status-line .status-chip");
  await expect(badge).toHaveText("Status: Bereit zum Versenden");
  await expect(badge).toBeVisible();
  // "Status und Verlauf" stays beside it (UX review C1 S1).
  const link = page.getByRole("link", {
    name: "Status und Verlauf",
    exact: true,
  });
  const [b, l] = [await badge.boundingBox(), await link.boundingBox()];
  expect(Math.abs((b?.y ?? 0) - (l?.y ?? 99))).toBeLessThan(12);
  // Project and company in one head; the project leads back to its leads.
  await page
    .getByRole("link", {
      name: "Zurück zu den Leads von „Ausbildung zum Industriekaufmann“",
    })
    .click();
  await expect(heading(page)).toHaveText("Leads");
});

test("006 US5: a success notice stays on its page; one raised by a change shows on the new page", async ({
  page,
}) => {
  await setupReleasedLead(page, { cvPages: 1, coverPages: 1 });
  // The live region stays in the page; empty it is hidden.
  const status = page.locator('.live[role="status"]');
  await expect(status).toContainText("Lead freigegeben");

  // Another page: the notice is gone (SC-005), and it does not come back.
  await gotoLeadStep(page, "Paket");
  await expect(heading(page)).toHaveText("Paket zusammenstellen");
  await expect(status).toBeEmpty();
  await gotoLeadStep(page, "Freigabe");
  await expect(status).toBeEmpty();

  // Marking sent changes the page; its notice is read on Vorbereitung.
  await gotoLeadStep(page, "Paket");
  await page.getByLabel("Versanddatum").fill("2026-12-01");
  await page.getByRole("button", { name: "Als versendet markieren" }).click();
  await expect(page).toHaveURL(/\/vorbereitung$/);
  await expect(status).toHaveText("Status geändert: Versendet.");

  // Creating a project lands on its links with the notice there.
  await page.goto("/#/");
  await expect(status).toBeEmpty();
  await page.getByLabel("Titel des Projekts").fill("Zweites Projekt");
  await page.getByRole("button", { name: "Projekt anlegen" }).click();
  await expect(heading(page)).toHaveText("Links zu Stellenausschreibungen");
  await expect(status).toContainText("angelegt");
});
