import type { Page } from "@playwright/test";
import {
  captureDownload,
  expect,
  expectNoSeriousViolations,
  PROFILE,
  pdfFile,
  readFixture,
  test,
  watchRequests,
} from "./fixtures";
import {
  addProjectLink,
  copyPrompt,
  createProject,
  createProjectWithLeads,
  gotoProjectStep,
  openHome,
  openLead,
  profileLabel,
} from "./flows";

// C2 pause/resume and failure handling (User Story 4): browser restart,
// failed writes, damaged data, storage quota, persistence and two tabs.

const DRAFT = '```json\n{\n  "leads": [\n    { "company": { "name": "Halb';

/**
 * Makes `IDBObjectStore.prototype.put` on data stores throw while
 * `window.__kandiduFail` is set: "quota" → QuotaExceededError, "error" →
 * UnknownError. The small revision record in `meta` still writes, as with a
 * real full disk, so deleting things to free space keeps working.
 */
async function injectWriteFailures(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const target = window as unknown as { __kandiduFail?: string };
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (
      this: IDBObjectStore,
      ...args: Parameters<IDBObjectStore["put"]>
    ) {
      const mode = target.__kandiduFail;
      if (mode && this.name !== "meta") {
        throw new DOMException(
          "injected failure",
          mode === "quota" ? "QuotaExceededError" : "UnknownError",
        );
      }
      return put.apply(this, args);
    };
  });
}

const setFailure = (page: Page, mode: "quota" | "error" | undefined) =>
  page.evaluate((value) => {
    (window as unknown as { __kandiduFail?: string }).__kandiduFail = value;
  }, mode);

test("C2 resume: a copied prompt and the pasted draft survive a browser restart", async ({
  page,
  browser,
  networkGuard,
}, testInfo) => {
  await createProject(page, "Pausiertes Projekt");
  await addProjectLink(page, "https://example.org/stellen/pause");
  await page.getByRole("link", { name: "Weiter zum Prompt" }).click();
  await copyPrompt(page);
  await page.getByRole("link", { name: "Weiter zur Antwort" }).click();
  await page.getByLabel("Antwort des Sprachmodells").fill(DRAFT);
  await expect(page.getByText("Entwurf gespeichert.")).toBeVisible();

  // A new browser context with the stored state stands in for a restart.
  const storageState = await page.context().storageState({ indexedDB: true });
  await page.context().close();
  const restarted = await browser.newContext({
    baseURL: testInfo.project.use.baseURL,
    locale: "de-DE",
    storageState,
  });
  try {
    const again = await restarted.newPage();
    watchRequests(again, networkGuard);
    await openHome(again);
    const row = again
      .getByRole("listitem")
      .filter({ has: again.getByRole("link", { name: "Pausiertes Projekt" }) });
    await expect(row.getByText("Antwort ausstehend")).toBeVisible();
    await row.getByRole("link", { name: "Pausiertes Projekt" }).click();
    await expect(again.getByRole("heading", { level: 1 })).toHaveText(
      "Antwort einfügen",
    );
    await expect(again.getByLabel("Antwort des Sprachmodells")).toHaveValue(
      DRAFT,
    );
  } finally {
    await restarted.close();
  }
});

test("C2 recovery: a failed save keeps the input, says nothing was saved and can be retried", async ({
  page,
}) => {
  await injectWriteFailures(page);
  await page.goto("/#/einrichtung/profil");
  for (const [label, value] of Object.entries(PROFILE)) {
    await page.getByLabel(profileLabel(label)).fill(value);
  }
  await setFailure(page, "error");
  await page.getByRole("button", { name: "Speichern" }).click();
  const failure = page
    .getByRole("alert")
    .filter({ hasText: "Nicht gespeichert" });
  await expect(failure).toContainText("Speichern ist fehlgeschlagen");
  await expect(page.getByText("Gespeichert.", { exact: true })).toHaveCount(0);
  await expect(page.getByLabel(profileLabel("Vorname"))).toHaveValue(
    PROFILE.Vorname,
  );
  // Focus stays on the save button, so Enter would simply try again.
  await expect(page.getByRole("button", { name: "Speichern" })).toBeFocused();
  await expectNoSeriousViolations(page, "write failure banner");

  // Retrying while the store still fails reports the failure again.
  await failure.getByRole("button", { name: "Erneut versuchen" }).click();
  await expect(failure).toBeVisible();

  await setFailure(page, undefined);
  await failure.getByRole("button", { name: "Erneut versuchen" }).click();
  await expect(failure).toHaveCount(0);
  await expect(page.getByRole("status")).toContainText("Gespeichert.");
  // The retried save leads on like the first try would have (008 FR-012).
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Vorlagen");
  await page.goto("/#/einrichtung/profil");
  await page.reload();
  await expect(page.getByLabel(profileLabel("Ort"))).toHaveValue(PROFILE.Ort);
});

test("006 recovery: a failed note save keeps the text and can be retried", async ({
  page,
}) => {
  await injectWriteFailures(page);
  await createProjectWithLeads(page, "valid-plain");
  await openLead(page, "Beispiel GmbH");
  await page.goto(page.url().replace(/\/[a-z]+$/, "/vorbereitung"));
  const notes = page.getByRole("region", { name: "Deine Notizen" });
  await notes.getByRole("button", { name: "Notiz schreiben" }).click();
  const text = notes.getByRole("textbox", { name: "Deine Notizen" });
  await text.fill("Fragen zur Ausbildung");
  await setFailure(page, "error");
  await notes.getByRole("button", { name: "Speichern" }).click();
  const failure = page
    .getByRole("alert")
    .filter({ hasText: "Nicht gespeichert" });
  await expect(failure).toBeVisible();
  await expect(text).toHaveValue("Fragen zur Ausbildung");

  await setFailure(page, undefined);
  await failure.getByRole("button", { name: "Erneut versuchen" }).click();
  await expect(failure).toHaveCount(0);
  // The banner closes when the retry starts; reload only after the write.
  await expect(page.getByRole("status")).toContainText("Notiz gespeichert.");
  await page.reload();
  await expect(notes).toContainText("Fragen zur Ausbildung");
});

test("C2 recovery: a full storage keeps the new project title until it is saved", async ({
  page,
}) => {
  await injectWriteFailures(page);
  await openHome(page);
  const title = page.getByLabel("Titel des Projekts");
  await title.fill("Projekt bei vollem Speicher");
  await setFailure(page, "quota");
  await page.getByRole("button", { name: "Projekt anlegen" }).click();
  const failure = page
    .getByRole("alert")
    .filter({ hasText: "Nicht gespeichert" });
  await expect(failure).toContainText("Speicher dieses Browsers ist voll");

  // Close: nothing was created, the title is still there, focus is back.
  await failure.getByRole("button", { name: "Schließen" }).click();
  await expect(failure).toHaveCount(0);
  await expect(page.getByText("Noch keine Projekte.")).toBeVisible();
  await expect(title).toHaveValue("Projekt bei vollem Speicher");
  await expect(
    page.getByRole("button", { name: "Projekt anlegen" }),
  ).toBeFocused();

  // Retry after space was freed: the project opens as after a normal save.
  await page.getByRole("button", { name: "Projekt anlegen" }).click();
  await expect(failure).toBeVisible();
  await setFailure(page, undefined);
  await failure.getByRole("button", { name: "Erneut versuchen" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Links zu Stellenausschreibungen",
  );
  await expect(page.getByLabel("Titel des Projekts")).toHaveValue(
    "Projekt bei vollem Speicher",
  );
});

test("C2 recovery: with full storage, backup export and deleting files still work", async ({
  page,
}) => {
  await injectWriteFailures(page);
  await page.goto("/#/einrichtung/nachweise");
  await page
    .getByLabel("PDF-Datei", { exact: true })
    .setInputFiles(await pdfFile("Zeugnis.pdf", 1));
  await page.getByRole("button", { name: "Hochladen", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("gespeichert");

  await openHome(page);
  await page.getByLabel("Titel des Projekts").fill("Nach dem Aufräumen");
  await setFailure(page, "quota");
  await page.getByRole("button", { name: "Projekt anlegen" }).click();
  const failure = page
    .getByRole("alert")
    .filter({ hasText: "Nicht gespeichert" });
  await expect(failure).toContainText("Speicher dieses Browsers ist voll");

  // The way out the message names is open while the storage is full.
  await page.goto("/#/daten");
  await expect(failure).toHaveCount(0);
  const backup = await captureDownload(page, () =>
    page.getByRole("button", { name: "Sicherung herunterladen" }).click(),
  );
  expect(backup.name).toMatch(/_Kandidu_Sicherung\.zip$/);
  await page.goto("/#/einrichtung/nachweise");
  await page.getByRole("button", { name: "Löschen …" }).click();
  await page.getByRole("button", { name: "Ja, löschen" }).click();
  await expect(page.getByRole("status")).toContainText("Nachweis gelöscht.");

  // Space is free again: the project can be created.
  await setFailure(page, undefined);
  await openHome(page);
  await page.getByLabel("Titel des Projekts").fill("Nach dem Aufräumen");
  await page.getByRole("button", { name: "Projekt anlegen" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Links zu Stellenausschreibungen",
  );
});

test("C2 recovery: a retried response import keeps its response, so pasting it again asks first", async ({
  page,
}) => {
  await injectWriteFailures(page);
  await createProject(page, "Import mit Fehler");
  await addProjectLink(page, "https://example.org/stellen/123");
  await page.getByRole("link", { name: "Weiter zum Prompt" }).click();
  await copyPrompt(page);
  await page.getByRole("link", { name: "Weiter zur Antwort" }).click();
  const answer = page.getByLabel("Antwort des Sprachmodells");
  const text = await readFixture("valid-plain");
  await answer.fill(text);
  await expect(page.getByText("Entwurf gespeichert.")).toBeVisible();

  await setFailure(page, "error");
  await page.getByRole("button", { name: "Antwort einlesen" }).click();
  const failure = page
    .getByRole("alert")
    .filter({ hasText: "Nicht gespeichert" });
  await expect(failure).toBeVisible();

  // An edit while the failure is open is autosaved once writes work again;
  // the failed autosave does not hide the retry of the import.
  await answer.fill(`${text}\n`);
  await expect(
    failure.getByRole("button", { name: "Erneut versuchen" }),
  ).toBeVisible();
  await setFailure(page, undefined);
  await answer.press("End");
  await answer.pressSequentially(" ");
  await expect(page.getByText("Entwurf gespeichert.")).toBeVisible();

  await failure.getByRole("button", { name: "Erneut versuchen" }).click();
  await expect(page.getByRole("status")).toContainText("1 Lead angelegt.");

  await page.reload();
  await gotoProjectStep(page, "Antwort");
  await expect(
    page
      .getByRole("region", { name: "Bisherige Antworten" })
      .getByText(/– übernommen$/),
  ).toHaveCount(1);
  await answer.fill(`${text}\n `);
  await page.getByRole("button", { name: "Antwort einlesen" }).click();
  await expect(page.getByRole("alert")).toContainText("schon eingelesen");
  await gotoProjectStep(page, "Leads");
  await expect(page.locator("tbody tr")).toHaveCount(1);
});

/** Puts a project record that fails validation straight into IndexedDB. */
async function damageStoredData(page: Page): Promise<void> {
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
}

const damagedRecordExists = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<boolean>((resolve, reject) => {
        const request = indexedDB.open("kandidu:data");
        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
          const db = request.result;
          const get = db
            .transaction("projects")
            .objectStore("projects")
            .get("kaputt");
          get.onsuccess = () => {
            db.close();
            resolve(get.result !== undefined);
          };
          get.onerror = () => reject(get.error);
        };
      }),
  );

test("C2 recovery: damaged stored data opens the recovery view and is never overwritten", async ({
  page,
}) => {
  await createProject(page, "Vor dem Schaden");
  await damageStoredData(page);
  await page.reload();

  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).toHaveText(
    "Gespeicherte Daten konnten nicht gelesen werden",
  );
  await expect(page.getByText("beschädigt oder unvollständig")).toBeVisible();
  await expectNoSeriousViolations(page, "recovery view");
  await page.getByRole("button", { name: "Erneut versuchen" }).click();
  await expect(heading).toHaveText(
    "Gespeicherte Daten konnten nicht gelesen werden",
  );
  expect(await damagedRecordExists(page)).toBe(true);

  // Reset needs an explicit confirmation; cancelling keeps everything.
  await page
    .getByRole("button", { name: "Kandidu-Daten zurücksetzen …" })
    .click();
  await page.getByRole("button", { name: "Abbrechen" }).click();
  expect(await damagedRecordExists(page)).toBe(true);

  await page
    .getByRole("button", { name: "Kandidu-Daten zurücksetzen …" })
    .click();
  await page
    .getByRole("button", { name: "Ja, alle Kandidu-Daten löschen" })
    .click();
  await expect(page.getByRole("status")).toContainText(
    "Kandidu wurde zurückgesetzt.",
  );
  await expect(heading).toHaveText("Deine Bewerbungen");
  await expect(page.getByText("Noch keine Projekte.")).toBeVisible();
});

/** Reports `usage` of 1 GB and the given persistence answers. */
async function fakeStorage(
  page: Page,
  usage: number,
  answers: { persisted: boolean; persist: boolean },
): Promise<void> {
  await page.addInitScript(
    ({ usage, answers }) => {
      const quota = 1_000_000_000;
      StorageManager.prototype.estimate = async () => ({ usage, quota });
      StorageManager.prototype.persisted = async () => answers.persisted;
      StorageManager.prototype.persist = async () => answers.persist;
    },
    { usage, answers },
  );
}

test("C2 storage: almost full storage warns before uploads; a denied persistence request is explained", async ({
  page,
}) => {
  await fakeStorage(page, 850_000_000, { persisted: false, persist: false });
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Hauptnavigation" })
    .getByRole("link", { name: "Daten" })
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Daten und Speicher",
  );
  await expect(
    page.getByText(/^Kandidu speichert alles nur in diesem Browser.*Sicherung/),
  ).toBeVisible();
  await expect(page.getByText(/^Belegt: .+ \(85\s%\)\.$/)).toBeVisible();
  await expect(page.getByText("Der Speicher ist fast voll.")).toBeVisible();
  await expect(
    page.getByText("bei Speichermangel von sich aus löschen"),
  ).toBeVisible();

  await page
    .getByRole("button", { name: "Speicher dauerhaft anfordern" })
    .click();
  await expect(page.getByRole("alert")).toContainText(
    "dauerhaften Speicher abgelehnt",
  );

  // Every upload field warns before a file is chosen.
  for (const route of [
    "/#/einrichtung/lebenslauf",
    "/#/einrichtung/vorlagen",
    "/#/einrichtung/nachweise",
  ]) {
    await page.goto(route);
    await expect(
      page.getByText(/Speicher dieses Browsers ist zu 85\s% belegt/).first(),
    ).toBeVisible();
  }
});

test("C2 storage: below 80 % there is no upload warning; granted persistence is shown", async ({
  page,
}) => {
  await fakeStorage(page, 100_000_000, { persisted: false, persist: true });
  await page.goto("/#/daten");
  await expect(page.getByText(/\(10\s%\)/)).toBeVisible();
  await expect(page.getByText("Der Speicher ist fast voll.")).toHaveCount(0);
  await page
    .getByRole("button", { name: "Speicher dauerhaft anfordern" })
    .click();
  await expect(page.getByRole("status")).toContainText(
    "dauerhaften Speicher gewährt",
  );
  await expect(page.getByText("Dauerhafter Speicher ist aktiv")).toBeVisible();
  await page.goto("/#/einrichtung/lebenslauf");
  await expect(page.getByLabel("Lebenslauf-PDF hochladen")).toBeVisible();
  await expect(page.getByText(/Speicher dieses Browsers ist zu/)).toHaveCount(
    0,
  );
});

test("C2 multi-tab: a change in another tab asks for a reload and never overwrites silently", async ({
  page,
  networkGuard,
}) => {
  await createProject(page, "Aus Tab A");
  const other = await page.context().newPage();
  watchRequests(other, networkGuard);
  await openHome(other);
  await expect(other.getByRole("link", { name: "Aus Tab A" })).toBeVisible();

  await createProject(page, "Noch eins aus Tab A");
  const bannerText = "bevor du weiterarbeitest";
  const banner = other.getByText(bannerText);
  await expect(banner).toBeVisible();

  // A write from the stale tab is refused and its input stays.
  const title = other.getByLabel("Titel des Projekts");
  await title.fill("Aus Tab B");
  await other.getByRole("button", { name: "Projekt anlegen" }).click();
  await expect(
    other.getByText("Bitte lade die Seite neu und wiederhole die Änderung."),
  ).toBeVisible();
  await expect(title).toHaveValue("Aus Tab B");

  await other.getByRole("button", { name: "Neu laden" }).click();
  await expect(banner).toHaveCount(0);
  await expect(
    other.getByRole("link", { name: "Noch eins aus Tab A" }),
  ).toBeVisible();
  await expect(other.getByRole("link", { name: "Aus Tab B" })).toHaveCount(0);

  await other.getByLabel("Titel des Projekts").fill("Aus Tab B");
  await other.getByRole("button", { name: "Projekt anlegen" }).click();
  await expect(other.getByRole("heading", { level: 1 })).toHaveText(
    "Links zu Stellenausschreibungen",
  );
  await expect(page.getByText(bannerText)).toBeVisible();
});
