import type { Page } from "@playwright/test";
import {
  captureDownload,
  docxFile,
  expect,
  expectNoSeriousViolations,
  test,
  watchRequests,
} from "./fixtures";

// 004 (US1, FR-001–FR-006, SC-001, SC-002): download the active own template
// again from the templates page.

const DOWNLOAD_OWN = { name: "Eigene Vorlage herunterladen", exact: true };
const FILE_NAME = "Mein Lebenslauf (2026).docx";

function card(page: Page, name: "Lebenslauf" | "Anschreiben") {
  return page.getByRole("region", { name, exact: true });
}

async function uploadOwnCv(page: Page) {
  const file = docxFile(FILE_NAME, [["{Vorname} {Nachname}"], ["{Ort}"]]);
  await card(page, "Lebenslauf")
    .getByLabel("Eigene Vorlage für Lebenslauf hochladen (.docx)")
    .setInputFiles(file);
  await expect(page.getByRole("status")).toContainText(
    "Vorlage geprüft und gespeichert.",
  );
  return file;
}

/** Deletes every stored file blob, leaving the template record in place. */
async function dropStoredFiles(page: Page): Promise<void> {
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
}

test("004: the own template downloads unchanged after a reload, only where one is active", async ({
  page,
}) => {
  const foreign: string[] = [];
  watchRequests(page, foreign);
  await page.goto("/#/einrichtung/vorlagen");

  // Demos only: no own download on either card (FR-003).
  await expect(page.getByRole("button", DOWNLOAD_OWN)).toHaveCount(0);

  const uploaded = await uploadOwnCv(page);
  await page.reload();

  // Only the CV card offers it (FR-001, acceptance 2).
  const own = card(page, "Lebenslauf").getByRole("button", DOWNLOAD_OWN);
  await expect(own).toBeVisible();
  await expect(
    card(page, "Anschreiben").getByRole("button", DOWNLOAD_OWN),
  ).toHaveCount(0);

  // A rejected new upload leaves the active template in place (edge case).
  await card(page, "Lebenslauf")
    .getByLabel("Vorlage für Lebenslauf ersetzen (.docx)")
    .setInputFiles(docxFile("Kaputt.docx", [["{Unbekannt}"]]));
  await expect(card(page, "Lebenslauf").getByRole("alert")).toContainText(
    "Die Vorlage wurde nicht übernommen",
  );

  // One keyboard action (SC-002); same bytes and name as the upload
  // (FR-002, SC-001).
  const download = await captureDownload(page, async () => {
    await own.focus();
    await page.keyboard.press("Enter");
  });
  expect(download.name).toBe(FILE_NAME);
  expect(Buffer.from(download.bytes).equals(uploaded.buffer)).toBe(true);

  // The demo download is unchanged (FR-003).
  const demo = await captureDownload(page, () =>
    card(page, "Lebenslauf")
      .getByRole("button", { name: "Demo-Vorlage herunterladen" })
      .click(),
  );
  expect(demo.name).toBe("Kandidu_Vorlage_Lebenslauf.docx");

  await expectNoSeriousViolations(page, "Vorlagen mit eigener Vorlage");

  // After removal the action is gone (edge case).
  await card(page, "Lebenslauf")
    .getByRole("button", { name: "Eigene Vorlage entfernen" })
    .click();
  await page.getByRole("button", { name: "Bestätigen" }).click();
  await expect(page.getByRole("status")).toContainText(
    "Die Demo-Vorlage ist wieder aktiv.",
  );
  await expect(page.getByRole("button", DOWNLOAD_OWN)).toHaveCount(0);

  expect(foreign).toEqual([]); // FR-005
});

test("004: an unreadable stored template shows an error and starts no download", async ({
  page,
}) => {
  await page.goto("/#/einrichtung/vorlagen");
  await uploadOwnCv(page);
  await dropStoredFiles(page);

  let downloads = 0;
  page.on("download", () => {
    downloads += 1;
  });
  await card(page, "Lebenslauf").getByRole("button", DOWNLOAD_OWN).click();

  // FR-004: message, no download, template stays active.
  await expect(page.getByRole("alert").first()).toContainText(
    "Eine benötigte Datei fehlt im Speicher.",
  );
  expect(downloads).toBe(0);
  await expect(card(page, "Lebenslauf")).toContainText(
    `Eigene Vorlage aktiv: ${FILE_NAME}`,
  );
});
