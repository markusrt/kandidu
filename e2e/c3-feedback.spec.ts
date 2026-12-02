import type { Locator, Page } from "@playwright/test";
import {
  captureDownload,
  docxText,
  expect,
  PROFILE,
  pdfFile,
  test,
} from "./fixtures";
import {
  addProjectLink,
  createProject,
  createProjectWithLeads,
  editReviewSection,
  fillProfile,
  gotoLeadStep,
  gotoProjectStep,
  openLead,
  PORTAL_LINK,
  releaseLead,
  saveReviewSection,
  uploadCvPdf,
} from "./flows";

// C3 Phase A: the owner's C2 follow-ups (feedback/C2.md R1–R4).

/** Opens a project step from anywhere inside the project, also lead pages. */
async function projectStep(page: Page, step: string): Promise<void> {
  const projectId = /#\/projekte\/([^/]+)/.exec(page.url())?.[1];
  expect(projectId).toBeTruthy();
  await page.goto(`/#/projekte/${projectId}/links`);
  if (step !== "Links") await gotoProjectStep(page, step);
}

async function coverLetterText(page: Page, company: string): Promise<string> {
  await projectStep(page, "Leads");
  await openLead(page, company);
  await gotoLeadStep(page, "Anschreiben");
  const letter = await captureDownload(page, () =>
    page
      .getByRole("button", {
        name: /Anschreiben \(DOCX\) herunterladen|Trotzdem herunterladen/,
      })
      .click(),
  );
  return docxText(letter.bytes).join("\n");
}

test("C3 feedback: Stelle from the project, overridden per lead (R4)", async ({
  page,
}) => {
  await fillProfile(page, PROFILE);
  await createProjectWithLeads(page, "valid-three-leads");

  // Without any Stelle the advertisement's title is used, as before.
  expect(await coverLetterText(page, "Beispiel GmbH")).toContain(
    "Bewerbung als Ausbildung zum Industriekaufmann (m/w/d)\n",
  );

  await projectStep(page, "Links");
  const projectField = page.getByLabel("Stelle ({Stelle})");
  await projectField.fill("  Industriekaufmann ");
  await expect(page.getByText("Ungespeicherte Änderungen")).toBeVisible();
  await page.getByRole("button", { name: "Stelle speichern" }).click();
  await expect(page.getByRole("status")).toContainText("Gespeichert.");
  await expect(projectField).toHaveValue("Industriekaufmann");

  // One lead gets its own value; the hint names what applies otherwise.
  await projectStep(page, "Leads");
  await openLead(page, "Muster AG");
  const position = page.getByRole("region", { name: "Stelle" });
  await expect(
    position.getByText("Industriekaufmann", { exact: true }),
  ).toBeVisible();
  const form = await editReviewSection(page, "Stelle");
  const leadField = form.getByLabel("Stelle im Anschreiben ({Stelle})");
  await expect(leadField).toHaveValue("");
  await expect(leadField).toHaveAccessibleDescription(
    /Leer gelassen steht im Anschreiben: „Industriekaufmann“/,
  );
  await leadField.fill("Kaufmann für Büromanagement");
  await saveReviewSection(form);
  await expect(page.getByRole("status")).toContainText("Gespeichert.");

  const other = await coverLetterText(page, "Beispiel GmbH");
  expect(other).toContain("Bewerbung als Industriekaufmann\n");
  const own = await coverLetterText(page, "Muster AG");
  expect(own).toContain("Bewerbung als Kaufmann für Büromanagement\n");

  // Both values survive a reload.
  await page.reload();
  await gotoLeadStep(page, "Prüfen");
  await expect(page.getByRole("region", { name: "Stelle" })).toContainText(
    "Kaufmann für Büromanagement",
  );
  await projectStep(page, "Links");
  await expect(page.getByLabel("Stelle ({Stelle})")).toHaveValue(
    "Industriekaufmann",
  );
});

const LINK_FIELDS = {
  "Eingegebener Link zur Anzeige": "https://jobs.example.net/viewjob?jk=abc123",
  "Original-Ausschreibung des Unternehmens":
    "https://karriere.example.org/stellen/industriekaufmann-2027",
  Bewerbungsportal:
    "https://karriere.example.org/bewerben/industriekaufmann-2027",
  "Website des Unternehmens": "https://example.org",
} as const;

const INVALID_URL_MESSAGE =
  "Bitte gib einen vollständigen Link ein, der mit https:// oder http:// beginnt.";

async function openSourcesLead(page: Page): Promise<void> {
  await createProjectWithLeads(
    page,
    "valid-original-sources",
    undefined,
    PORTAL_LINK,
  );
  await openLead(page, "Beispiel GmbH");
  await gotoLeadStep(page, "Prüfen");
}

test("C3 feedback: the project's only link is the entered link; the LLM's other link stays a source (FR-051)", async ({
  page,
}) => {
  // The project link differs from the one the LLM answered with.
  await createProjectWithLeads(page, "valid-original-sources");
  await openLead(page, "Beispiel GmbH");
  const links = page.getByRole("region", { name: "Links", exact: true });
  await expect(
    links.getByRole("link", { name: "https://example.org/stellen/123" }),
  ).toHaveAttribute("href", "https://example.org/stellen/123");
  await expect(
    page
      .getByRole("list", { name: "Quellen der Recherche" })
      .getByRole("link", { name: PORTAL_LINK }),
  ).toHaveAttribute("href", PORTAL_LINK);
});

test("C3 feedback: the prompt carries the original-posting and source rules (R2, R3)", async ({
  page,
}) => {
  await createProject(page, "Ausbildung zum Industriekaufmann");
  await addProjectLink(page, "https://example.org/stellen/123");
  await page.getByRole("link", { name: "Weiter zum Prompt" }).click();
  const prompt = page.getByLabel("Vollständiger Prompt");
  await expect(prompt).toBeVisible();
  for (const text of [
    "originalPostingUrl",
    "Karriereseite",
    "nur an, wenn du sicher bist",
    "recherchiere Anschrift und Website",
    '"sources"',
  ]) {
    await expect(prompt).toContainText(text);
  }
});

/** Link targets in the order shown in the Links block. */
async function hrefs(links: Locator): Promise<string[]> {
  return links
    .getByRole("link")
    .evaluateAll((all) => all.map((link) => link.getAttribute("href") ?? ""));
}

const EXPECTED_SOURCES = [
  [
    "Original-Ausschreibung",
    "https://karriere.example.org/stellen/industriekaufmann-2027",
  ],
  ["Impressum", "https://example.org/impressum"],
  ["https://example.org/ueber-uns", "https://example.org/ueber-uns"],
] as const;

test("C3 feedback: pasted links fill the Links block with working open links (R1-R3; 005 FR-002)", async ({
  page,
}) => {
  await openSourcesLead(page);
  const links = page.getByRole("region", { name: "Links", exact: true });
  await expect(links).toBeVisible();

  // The Links block comes before all other sections of the review.
  const sections = await page.locator(".review-section h2").allTextContents();
  expect(sections[0]).toBe("Links");
  expect(sections).toContain("Stelle");

  // One row per link: its label and the address, opening in a new tab.
  for (const [label, value] of Object.entries(LINK_FIELDS)) {
    const row = links.getByRole("listitem").filter({ hasText: label });
    await expect(row.getByRole("link")).toHaveAttribute("href", value);
  }
  // Sources: the title is the link text, without a title the address.
  const sources = page.getByRole("list", { name: "Quellen der Recherche" });
  for (const [text, url] of EXPECTED_SOURCES) {
    await expect(
      sources.getByRole("link", { name: `${text} (neuer Tab)`, exact: true }),
    ).toHaveAttribute("href", url);
  }
  await expect(sources.getByRole("listitem")).toHaveCount(3);

  for (const link of await links.getByRole("link").all()) {
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", /noopener/);
  }
  expect(await hrefs(links)).toEqual([
    ...Object.values(LINK_FIELDS),
    ...EXPECTED_SOURCES.map(([, url]) => url),
  ]);
});

test("C3 feedback: links can be edited, extended and removed, and survive a reload (R1; 005 FR-003)", async ({
  page,
}) => {
  await openSourcesLead(page);
  const links = page.getByRole("region", { name: "Links", exact: true });
  const portal = "https://karriere.example.org/bewerben/neu";
  const row = await editReviewSection(page, "Bewerbungsportal");
  await expect(row.getByLabel("Bewerbungsportal")).toBeFocused();
  await row.getByLabel("Bewerbungsportal").fill(portal);
  await saveReviewSection(row);
  await expect(page.getByRole("status")).toContainText("Gespeichert.");
  await expect(
    page.getByRole("button", { name: "Bearbeiten: Bewerbungsportal" }),
  ).toBeFocused();

  const add = links.getByRole("button", { name: "Quelle hinzufügen" });
  await add.click();
  const added = page.getByRole("form", { name: "Neue Quelle" });
  await expect(added.getByLabel("Titel der Quelle 4 (optional)")).toBeFocused();
  await added.getByLabel("Titel der Quelle 4 (optional)").fill("Karriere");
  await added
    .getByLabel("Link der Quelle 4")
    .fill("https://example.org/karriere");
  await saveReviewSection(added);
  await expect(add).toBeFocused();

  const second = await editReviewSection(page, "Quelle 2");
  await second.getByRole("button", { name: "Entfernen: Quelle 2" }).click();
  await second.getByRole("button", { name: "Ja, entfernen" }).click();
  await expect(second).toHaveCount(0);
  await expect(add).toBeFocused();
  await expect(page.getByText("Ungespeicherte Änderungen")).toHaveCount(0);

  await page.reload();
  await gotoLeadStep(page, "Prüfen");
  const again = page.getByRole("region", { name: "Links", exact: true });
  expect(await hrefs(again)).toEqual([
    LINK_FIELDS["Eingegebener Link zur Anzeige"],
    LINK_FIELDS["Original-Ausschreibung des Unternehmens"],
    portal,
    LINK_FIELDS["Website des Unternehmens"],
    "https://karriere.example.org/stellen/industriekaufmann-2027",
    "https://example.org/ueber-uns",
    "https://example.org/karriere",
  ]);
});

test("C3 feedback: an invalid link is reported and nothing is saved (FR-050)", async ({
  page,
}) => {
  await openSourcesLead(page);
  const form = await editReviewSection(
    page,
    "Original-Ausschreibung des Unternehmens",
  );
  const field = form.getByLabel("Original-Ausschreibung des Unternehmens");
  await field.fill("kaputt");
  await form.getByRole("button", { name: "Speichern" }).click();

  await expect(field).toHaveAttribute("aria-invalid", "true");
  const error = form.getByRole("alert");
  await expect(error).toContainText(INVALID_URL_MESSAGE);
  const errorId = await error.getAttribute("id");
  expect(errorId).toBeTruthy();
  await expect(field).toHaveAttribute("aria-describedby", errorId ?? "");
  // The section stays open with the input (005 edge case).
  await expect(field).toHaveValue("kaputt");

  await page.reload();
  await gotoLeadStep(page, "Prüfen");
  await expect(
    page
      .getByRole("region", { name: "Links", exact: true })
      .getByRole("listitem")
      .filter({ hasText: "Original-Ausschreibung des Unternehmens" })
      .getByRole("link"),
  ).toHaveAttribute(
    "href",
    LINK_FIELDS["Original-Ausschreibung des Unternehmens"],
  );
});

test("C3 feedback: a released lead shows its links read-only (R1)", async ({
  page,
}) => {
  await fillProfile(page, PROFILE);
  await uploadCvPdf(page, await pdfFile("Lebenslauf.pdf", 1, { width: 600 }));
  await createProjectWithLeads(
    page,
    "valid-original-sources",
    undefined,
    PORTAL_LINK,
  );
  await openLead(page, "Beispiel GmbH");
  await releaseLead(page, await pdfFile("Anschreiben.pdf", 1, { width: 500 }));
  await gotoLeadStep(page, "Prüfen");

  const links = page.getByRole("region", { name: "Links", exact: true });
  await expect(links).toBeVisible();
  await expect(links.getByRole("textbox")).toHaveCount(0);
  await expect(links.getByRole("button")).toHaveCount(0);
  await expect(links.getByRole("link")).toHaveCount(7);
  await expect(links.getByRole("link").first()).toHaveAttribute(
    "target",
    "_blank",
  );
});

test("C3 feedback: data from version 1 opens and is upgraded to version 2 (FR-053)", async ({
  page,
}) => {
  await page.addInitScript(() => {
    // Seed the version 1 layout only once; later loads see the upgraded database.
    if (sessionStorage.getItem("kandidu-e2e-seeded")) return;
    sessionStorage.setItem("kandidu-e2e-seeded", "1");
    const request = indexedDB.open("kandidu:data", 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      db.createObjectStore("meta");
      db.createObjectStore("profile");
      db.createObjectStore("templates");
      db.createObjectStore("documents", { keyPath: "id" });
      db.createObjectStore("projects", { keyPath: "id" });
      const leads = db.createObjectStore("leads", { keyPath: "id" });
      leads.createIndex("projectId", "projectId");
      db.createObjectStore("files", { keyPath: "id" });
    };
    request.onsuccess = () => {
      const db = request.result;
      const tx = db.transaction(["meta", "projects", "leads"], "readwrite");
      tx.objectStore("meta").put({ schemaVersion: 1, revision: 3 }, "meta");
      tx.objectStore("projects").put({
        id: "p1",
        title: "Ausbildung zum Industriekaufmann",
        links: [{ id: "l1", url: "https://example.org/stellen/123" }],
        promptContext: "",
        promptState: "answered",
        promptCopiedAt: "2026-10-18T10:05:00.000Z",
        responses: [],
        responseDraft: "",
        createdAt: "2026-10-18T10:00:00.000Z",
        updatedAt: "2026-10-18T10:10:00.000Z",
      });
      tx.objectStore("leads").put({
        id: "lead1",
        projectId: "p1",
        responseId: "r1",
        responseIndex: 0,
        sourceUrl: "https://example.org/stellen/123",
        position: { title: "Ausbildung zum Industriekaufmann (m/w/d)" },
        company: {
          name: "Beispiel GmbH",
          website: "https://example.org",
          address: {
            street: "Hauptstraße 5",
            postalCode: "54321",
            city: "Beispielstadt",
          },
        },
        application: {
          channel: "portal",
          portalUrl: "https://jobs.example.org/bewerben/123",
        },
        process: "",
        research: "Die Beispiel GmbH stellt Beispiele her.",
        motivation: "Absatz eins.\n\nAbsatz zwei.",
        status: "review",
        history: [
          { id: "h1", status: "review", at: "2026-10-18T10:10:00.000Z" },
        ],
        comments: [],
        packages: [],
        createdAt: "2026-10-18T10:10:00.000Z",
        updatedAt: "2026-10-18T10:10:00.000Z",
      });
      tx.oncomplete = () => db.close();
    };
  });

  await page.goto("/");
  await page
    .getByRole("link", { name: /Ausbildung zum Industriekaufmann/ })
    .first()
    .click();
  await projectStep(page, "Leads");
  await openLead(page, "Beispiel GmbH");
  await gotoLeadStep(page, "Prüfen");
  await expect(
    page
      .getByRole("region", { name: "Links", exact: true })
      .getByRole("listitem")
      .filter({ hasText: "Bewerbungsportal" })
      .getByRole("link"),
  ).toHaveAttribute("href", "https://jobs.example.org/bewerben/123");

  const upgraded = await page.evaluate(
    () =>
      new Promise<{ version: number; schemaVersion: number }>(
        (resolve, reject) => {
          const request = indexedDB.open("kandidu:data");
          request.onerror = () => reject(request.error);
          request.onsuccess = () => {
            const db = request.result;
            const get = db.transaction("meta").objectStore("meta").get("meta");
            get.onerror = () => reject(get.error);
            get.onsuccess = () => {
              const version = db.version;
              db.close();
              resolve({ version, schemaVersion: get.result.schemaVersion });
            };
          };
        },
      ),
  );
  expect(upgraded).toEqual({ version: 2, schemaVersion: 2 });
});
