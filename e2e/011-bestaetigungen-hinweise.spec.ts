import type { Locator, Page } from "@playwright/test";
import {
  docxFile,
  expect,
  PROFILE,
  pdfFile,
  readFixture,
  test,
} from "./fixtures";
import {
  createProject,
  createProjectWithLeads,
  editReviewSection,
  fillProfile,
  gotoLeadStep,
  gotoProjectStep,
  openHome,
  openLead,
  openStatusAndHistory,
  profileLabel,
  setupReleasedLead,
  uploadCvPdf,
} from "./flows";

// 011: every inline confirmation opens fully in view (US1), and the notice
// regions exist before their text (US3).

const confirmation = (page: Page) => page.locator(".confirm");

/**
 * Opens a confirmation twice per width (plan R2). The first time finds the
 * element the browser would scroll into view: the focused button, or the box
 * when the focus stays outside. The second time the window ends in the middle
 * of that element, so focusing it alone would leave the box's lower edge
 * outside (010 US3, now for every confirmation).
 */
async function expectOpensInView(
  page: Page,
  options: {
    open: () => Promise<void>;
    /** The element that takes focus when the box opens, if any. */
    focus?: Locator;
    cancel?: () => Promise<void>;
  },
): Promise<void> {
  const box = confirmation(page);
  const cancel =
    options.cancel ??
    (() => box.getByRole("button", { name: "Abbrechen" }).click());
  for (const width of [1280, 360]) {
    await page.setViewportSize({ width, height: 800 });
    await page.evaluate(() => window.scrollTo(0, 0));
    await options.open();
    await expect(box).toBeVisible();
    if (options.focus) await expect(options.focus).toBeFocused();
    const { top, height } = await (options.focus ?? box).evaluate((el) => {
      const rect = el.getBoundingClientRect();
      return { top: rect.top + window.scrollY, height: rect.height };
    });
    await cancel();
    await expect(box).toHaveCount(0);

    await page.setViewportSize({ width, height: Math.round(top + height / 2) });
    await page.evaluate(() => window.scrollTo(0, 0));
    await options.open();
    if (options.focus) {
      await expect(options.focus, `${width} px`).toBeFocused();
    } else {
      await expect(box.locator(":focus"), `${width} px`).toHaveCount(0);
    }
    await expect.soft(box, `${width} px`).toBeInViewport({ ratio: 1 });
    // Some room to the window edge (FR-001: 1rem, minus whole-pixel rounding).
    const room = await box.evaluate(
      (el) => window.innerHeight - el.getBoundingClientRect().bottom,
    );
    expect.soft(room, `room below the box at ${width} px`).toBeGreaterThan(15);
    await cancel();
    await expect(box).toHaveCount(0);
  }
}

const cancelIn = (page: Page) =>
  confirmation(page).getByRole("button", { name: "Abbrechen" });

test.describe("011 confirmations open fully in view (US1)", () => {
  test.skip(
    ({ isMobile }) => isMobile,
    "the window size is the variable; runs in desktop Chromium",
  );

  test("project delete on the home page", async ({ page }) => {
    await createProject(page, "Projekt A");
    await openHome(page);
    await expectOpensInView(page, {
      open: () =>
        page
          .getByRole("button", { name: "Löschen: Projekt Projekt A" })
          .click(),
      focus: cancelIn(page),
    });
  });

  // Guards: both also pass without the change; they keep the shared scroll
  // from moving a visible box or hiding the focused button (FR-003, FR-004).
  test("a box in view does not scroll; a box taller than the window keeps its focused button in view", async ({
    page,
  }) => {
    await createProject(page, "Projekt A");
    await openHome(page);
    const open = page.getByRole("button", {
      name: "Löschen: Projekt Projekt A",
    });
    const box = confirmation(page);
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.evaluate(() => window.scrollTo(0, 0));
    await open.click();
    await expect(cancelIn(page)).toBeFocused();
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    await expect(box).toBeInViewport({ ratio: 1 });
    await cancelIn(page).click();

    await page.setViewportSize({ width: 360, height: 800 });
    await open.click();
    const height = await box.evaluate(
      (el) => el.getBoundingClientRect().height,
    );
    await cancelIn(page).click();
    await page.setViewportSize({
      width: 360,
      height: Math.round(height * 0.6),
    });
    await page.evaluate(() => window.scrollTo(0, 0));
    await open.click();
    await expect(cancelIn(page)).toBeFocused();
    await expect(cancelIn(page)).toBeInViewport({ ratio: 1 });
  });

  test.describe("with a released lead", () => {
    test.beforeEach(async ({ page }) => {
      await setupReleasedLead(page, { cvPages: 1, coverPages: 1 });
    });

    test("back to review on Freigabe", async ({ page }) => {
      await gotoLeadStep(page, "Freigabe");
      await expectOpensInView(page, {
        open: () =>
          page.getByRole("button", { name: "Zurück in den Review …" }).click(),
        focus: cancelIn(page),
      });
    });

    test("status undo on Status und Verlauf", async ({ page }) => {
      await openStatusAndHistory(page);
      await expectOpensInView(page, {
        open: () =>
          page
            .getByRole("button", {
              name: "Letzten Statuswechsel rückgängig machen",
            })
            .click(),
        focus: cancelIn(page),
      });
    });

    test("comment delete on Status und Verlauf", async ({ page }) => {
      await openStatusAndHistory(page);
      await page.getByLabel("Kommentar", { exact: true }).fill("Notiz");
      await page.getByRole("button", { name: "Kommentar hinzufügen" }).click();
      await expect(page.locator(".comment-list > li")).toHaveCount(1);
      await expectOpensInView(page, {
        open: () =>
          page.getByRole("button", { name: "Kommentar 1 löschen" }).click(),
        focus: cancelIn(page),
      });
    });
  });

  test("switch to the generated cover letter on Freigabe", async ({ page }) => {
    await fillProfile(page, PROFILE);
    await page.goto("/#/einrichtung/vorlagen");
    await page
      .getByRole("region", { name: "Anschreiben", exact: true })
      .getByLabel("Eigene Vorlage für Anschreiben hochladen (.docx)")
      .setInputFiles(
        docxFile("Meine_Anschreiben.docx", [
          ["{Firma}"],
          ["{Ort}, {Datum}"],
          ["{Briefanrede}"],
        ]),
      );
    await expect(page.getByRole("status")).toContainText(
      "Vorlage geprüft und gespeichert.",
    );
    await createProjectWithLeads(page, "valid-plain");
    await openLead(page, "Beispiel GmbH");
    await gotoLeadStep(page, "Freigabe");
    await page
      .getByLabel("Anschreiben-PDF hochladen")
      .setInputFiles(await pdfFile("Mein_Anschreiben.pdf", 1, { width: 500 }));
    await expect(page.getByRole("status")).toContainText(
      "Anschreiben-PDF gespeichert.",
    );
    await expectOpensInView(page, {
      open: () =>
        page
          .getByRole("button", { name: "Erzeugte Fassung verwenden …" })
          .click(),
      focus: cancelIn(page),
    });
  });

  test("reset on the recovery page", async ({ page }) => {
    await createProject(page, "Vor dem Schaden");
    await page.evaluate(
      () =>
        new Promise<void>((resolve, reject) => {
          const request = indexedDB.open("kandidu:data");
          request.onerror = () => reject(request.error);
          request.onsuccess = () => {
            const db = request.result;
            const tx = db.transaction("projects", "readwrite");
            tx.objectStore("projects").put({ id: "kaputt", title: 42 });
            tx.oncomplete = () => {
              db.close();
              resolve();
            };
            tx.onerror = () => reject(tx.error);
          };
        }),
    );
    await page.reload();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Gespeicherte Daten konnten nicht gelesen werden",
    );
    await expectOpensInView(page, {
      open: () =>
        page
          .getByRole("button", { name: "Kandidu-Daten zurücksetzen …" })
          .click(),
      focus: cancelIn(page),
    });
  });

  test("reset on Daten", async ({ page }) => {
    await createProject(page, "Projekt A");
    await page.goto("/#/daten");
    await expectOpensInView(page, {
      open: () =>
        page
          .getByRole("button", { name: "Kandidu-Daten zurücksetzen …" })
          .click(),
      focus: cancelIn(page),
    });
  });

  test("backup replace on Daten", async ({ page }) => {
    await createProject(page, "Projekt A");
    await page.goto("/#/daten");
    const picker = page.getByLabel("Sicherungs-ZIP auswählen");
    await expectOpensInView(page, {
      open: () =>
        picker.setInputFiles({
          name: "sicherung.zip",
          mimeType: "application/zip",
          buffer: Buffer.from("kein zip"),
        }),
      cancel: async () => {
        await cancelIn(page).click();
        await expect(picker).toBeFocused();
      },
    });
  });

  test("CV PDF delete", async ({ page }) => {
    await uploadCvPdf(page, await pdfFile("Lebenslauf.pdf", 1));
    await expectOpensInView(page, {
      open: () =>
        page.getByRole("button", { name: "Lebenslauf-PDF löschen …" }).click(),
      focus: cancelIn(page),
    });
  });

  test("evidence delete", async ({ page }) => {
    await page.goto("/#/einrichtung/nachweise");
    await page
      .getByLabel("PDF-Datei", { exact: true })
      .setInputFiles(await pdfFile("zeugnis.pdf", 1));
    await page.getByLabel("Name des Nachweises").fill("Abitur Zeugnis");
    await page.getByRole("button", { name: "Hochladen", exact: true }).click();
    const item = page
      .locator(".document-list > li")
      .filter({ has: page.getByRole("heading", { name: "Abitur Zeugnis" }) });
    await expect(item).toBeVisible();
    await expectOpensInView(page, {
      open: () => item.getByRole("button", { name: "Löschen …" }).click(),
      focus: cancelIn(page),
    });
  });

  test("template remove on Vorlagen", async ({ page }) => {
    await page.goto("/#/einrichtung/vorlagen");
    const cv = page.getByRole("region", { name: "Lebenslauf", exact: true });
    await cv
      .getByLabel("Eigene Vorlage für Lebenslauf hochladen (.docx)")
      .setInputFiles(
        docxFile("Mein_Lebenslauf.docx", [["{Name}"], ["{Ort}, {Datum}"]]),
      );
    await expect(page.getByRole("status")).toContainText(
      "Vorlage geprüft und gespeichert.",
    );
    await expectOpensInView(page, {
      open: () =>
        cv.getByRole("button", { name: "Eigene Vorlage entfernen" }).click(),
      focus: cancelIn(page),
    });
  });

  test("source link remove on Prüfen", async ({ page }) => {
    await createProjectWithLeads(
      page,
      "valid-review-lead",
      undefined,
      "https://jobs.example.net/viewjob?jk=abc123",
    );
    await openLead(page, "Beispiel GmbH");
    const first = await editReviewSection(page, "Quelle 1");
    await expectOpensInView(page, {
      open: () =>
        first.getByRole("button", { name: "Entfernen: Quelle 1" }).click(),
      focus: confirmation(page).getByRole("button", { name: "Ja, entfernen" }),
    });
  });

  test("duplicate answer on Antwort", async ({ page }) => {
    await createProjectWithLeads(page, "valid-plain");
    await gotoProjectStep(page, "Antwort");
    await page
      .getByLabel("Antwort des Sprachmodells")
      .fill(await readFixture("valid-plain"));
    await expectOpensInView(page, {
      open: () =>
        page.getByRole("button", { name: "Antwort einlesen" }).click(),
    });
  });
});

/**
 * The page's two notice regions are in the accessibility tree while empty,
 * have no height, and the heading stands where it stood when they were
 * `display: none` (FR-007, SC-004, SC-005).
 */
async function expectEmptyRegions(page: Page, view: string): Promise<void> {
  for (const role of ["status", "alert"] as const) {
    const region = page.getByRole(role);
    await expect(region, `${role} on ${view}`).toHaveCount(1);
    await expect(region, `${role} on ${view}`).toBeEmpty();
    expect(
      await region.evaluate((el) => el.getBoundingClientRect().height),
      `${role} height on ${view}`,
    ).toBe(0);
  }
  const heading = page.getByRole("heading", { level: 1 });
  const top = () => heading.evaluate((el) => el.getBoundingClientRect().top);
  const shown = await top();
  const hidden = await page.addStyleTag({
    content: ".live:empty, .live-alert:empty { display: none !important; }",
  });
  expect(await top(), `heading on ${view}`).toBe(shown);
  await hidden.evaluate((el) => (el as Element).remove());
}

test.describe("011 notice regions exist before their text (US3)", () => {
  test("empty regions on home, setup and a lead take no space", async ({
    page,
  }) => {
    await openHome(page);
    await expectEmptyRegions(page, "home");
    await page.goto("/#/einrichtung/profil");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Persönliche Daten",
    );
    await expectEmptyRegions(page, "setup");
    await createProjectWithLeads(page, "valid-plain");
    await openLead(page, "Beispiel GmbH");
    await expectEmptyRegions(page, "lead");
  });

  test("a notice appears in the region that was already there", async ({
    page,
  }) => {
    await page.goto("/#/einrichtung/profil");
    const status = page.getByRole("status");
    await expect(status).toHaveCount(1);
    await status.evaluate((el) => {
      el.dataset.probe = "before";
    });
    for (const [label, value] of Object.entries(PROFILE)) {
      await page.getByLabel(profileLabel(label)).fill(value);
    }
    await page.getByRole("button", { name: "Speichern und weiter" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Vorlagen",
    );
    await expect(status).toHaveText("Gespeichert.");
    await expect(page.locator('[data-probe="before"]')).toHaveText(
      "Gespeichert.",
    );
    // Styled as before: padding and margins only go while it is empty.
    expect(
      await status.evaluate((el) => getComputedStyle(el).paddingTop),
    ).not.toBe("0px");
  });

  // Guard (also passes on 41fd5c3, where the element existed but was hidden):
  // the error must not get a region of its own created with it (FR-008).
  test("an error notice appears in the alert region that was already there", async ({
    page,
  }) => {
    await page.goto("/#/einrichtung/vorlagen");
    const cv = page.getByRole("region", { name: "Lebenslauf", exact: true });
    await cv
      .getByLabel("Eigene Vorlage für Lebenslauf hochladen (.docx)")
      .setInputFiles(
        docxFile("Mein_Lebenslauf.docx", [["{Name}"], ["{Ort}, {Datum}"]]),
      );
    await expect(page.getByRole("status")).toContainText(
      "Vorlage geprüft und gespeichert.",
    );
    const region = page.locator(".live-alert");
    await expect(region).toHaveRole("alert");
    await expect(region).toBeEmpty();
    await region.evaluate((el) => {
      el.dataset.probe = "before";
    });
    // A stored file that is gone makes the download fail (004 FR-004).
    await page.evaluate(
      () =>
        new Promise<void>((resolve, reject) => {
          const request = indexedDB.open("kandidu:data");
          request.onerror = () => reject(request.error);
          request.onsuccess = () => {
            const db = request.result;
            const tx = db.transaction("files", "readwrite");
            tx.objectStore("files").clear();
            tx.oncomplete = () => {
              db.close();
              resolve();
            };
            tx.onerror = () => reject(tx.error);
          };
        }),
    );
    await cv
      .getByRole("button", {
        name: "Eigene Vorlage herunterladen",
        exact: true,
      })
      .click();
    await expect(page.locator('[data-probe="before"]')).toContainText(
      "Eine benötigte Datei fehlt im Speicher.",
    );
  });
});
