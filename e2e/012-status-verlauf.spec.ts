import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";
import { gotoLeadStep, openStatusAndHistory, setupReleasedLead } from "./flows";

// 012 "Status und Verlauf aufräumen": one date form for the whole app (US1)
// and no "Aktueller Stand" card, with the page heading as the focus target
// after a status change (US2).

/** A date in a form the app no longer shows: "01.12.2026", "1. Dezember 2026". */
const OLD_FORM =
  /\d{2}\.\d{2}\.\d{4}|\d\. (Januar|Februar|April|August|September|Oktober|November|Dezember) \d{4}/;

async function expectOneDateForm(page: Page): Promise<void> {
  await expect(page.getByRole("main")).not.toContainText(OLD_FORM);
}

async function markSent(page: Page, date: string): Promise<void> {
  await gotoLeadStep(page, "Paket");
  const sending = page.getByRole("region", { name: "Versand" });
  await sending.getByLabel("Versanddatum").fill(date);
  await sending
    .getByRole("button", { name: "Als versendet markieren" })
    .click();
  await expect(page).toHaveURL(/\/vorbereitung$/);
}

for (const width of [360, 1280]) {
  test(`012 US2: after a status change the heading has focus and the notice is in view (${width} px)`, async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "both widths are set explicitly on desktop Chromium");
    await page.setViewportSize({ width, height: width === 360 ? 780 : 800 });
    await setupReleasedLead(page, { cvPages: 1, coverPages: 1 });
    await openStatusAndHistory(page);
    const main = page.getByRole("main");
    const heading = page.getByRole("heading", {
      level: 1,
      name: "Status und Verlauf",
    });
    const notice = page.getByRole("status");
    const chip = page.locator(".status-line .status-chip");

    // The card that only repeated the badge is gone (FR-006, AS1).
    await expect(heading).toBeVisible();
    await expect(main).not.toContainText("Aktueller Stand");
    await expect(main).not.toContainText("Aktuell:");

    // Keyboard: the pressed button disappears in the new status (AS3, AS4).
    const sent = page.getByRole("button", { name: "Versendet", exact: true });
    await sent.focus();
    await page.keyboard.press("Enter");
    await expect(notice).toHaveText("Status geändert: Versendet.");
    await expect(heading).toBeFocused();
    await expect(chip).toHaveText(/Versendet/);
    for (const shown of [notice, chip, heading]) {
      await expect(shown).toBeInViewport({ ratio: 1 });
    }

    // An interview: same focus and notice; the next interview stands
    // directly below the heading (FR-007, AS2, AS5).
    await page.getByLabel("Datum und Uhrzeit").fill("2099-01-14T10:30");
    await page.getByLabel("Ort", { exact: true }).fill("Raum 2");
    await page.getByRole("button", { name: "Einladung eintragen" }).focus();
    await page.keyboard.press("Enter");
    await expect(notice).toHaveText("Status geändert: Einladung zum Gespräch.");
    await expect(heading).toBeFocused();
    for (const shown of [notice, chip, heading]) {
      await expect(shown).toBeInViewport({ ratio: 1 });
    }
    expect(
      await heading.evaluate((h) => h.nextElementSibling?.textContent),
    ).toBe("Nächste Einladung: 14. Jan. 2099, 10:30 (Vor Ort: Raum 2)");
  });
}

test("012 US1: every date reads like 1. Dez. 2026 on every page", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "the lead list's table needs desktop widths");
  await setupReleasedLead(page, { cvPages: 1, coverPages: 1 });
  await markSent(page, "2026-12-01");

  // Paket and Verlauf name the same day the same way (AS1).
  await gotoLeadStep(page, "Paket");
  await expect(page.getByRole("region", { name: "Versand" })).toContainText(
    "Versendet am 1. Dez. 2026.",
  );
  await openStatusAndHistory(page);
  const history = page.locator(".history-list > li");
  await expect(history.filter({ hasText: "Versendet" })).toContainText(
    "1. Dez. 2026",
  );
  // Entries without a day keep their time (FR-002).
  await expect(
    history.filter({ hasText: "Bereit zum Versenden" }),
  ).toContainText(/\d{1,2}\. \S+ \d{4}, \d{2}:\d{2}/);

  // A date input keeps the browser's own form (FR-004).
  await expect(page.getByLabel("Datum des Statuswechsels")).toHaveAttribute(
    "type",
    "date",
  );
  await page.getByLabel("Datum und Uhrzeit").fill("2099-01-14T10:30");
  await page.getByRole("button", { name: "Einladung eintragen" }).click();
  await expect(page.getByText("Status: Einladung zum Gespräch")).toBeVisible();
  await page.getByLabel("Datum", { exact: true }).fill("2026-12-02");
  await page.getByLabel("Kommentar", { exact: true }).fill("Angerufen");
  await page.getByRole("button", { name: "Kommentar hinzufügen" }).click();
  await expect(page.getByRole("status")).toContainText(
    "Kommentar hinzugefügt.",
  );
  const main = page.getByRole("main");
  await expect(main).toContainText("Nächste Einladung: 14. Jan. 2099, 10:30");
  await expect(main).toContainText("2. Dez. 2026");
  await expectOneDateForm(page);

  // The appointment reads the same everywhere (AS2).
  // Vorbereitung also lists the lead's facts; the start "01.08.2027" from
  // the answer is a plain date, so it reads like the rest (FR-005).
  await gotoLeadStep(page, "Vorbereitung");
  await expect(
    page.getByRole("region", { name: "Nächster Termin" }),
  ).toContainText("14. Jan. 2099, 10:30");
  await expect(main).toContainText("1. Aug. 2027");
  await expectOneDateForm(page);

  await page.getByRole("link", { name: /^Zurück zu den Leads/ }).click();
  const next = page.locator('td[data-label="Nächster Termin"]');
  const activity = page.locator('td[data-label="Letzte Aktivität"]');
  await expect(page.locator(".lead-list")).toHaveAttribute(
    "data-layout",
    "table",
  );
  await expect(next).toHaveText("14. Jan. 2099, 10:30");
  await expect(activity).toHaveText(/^\d{1,2}\. \S+ \d{4}$/);
  await expectOneDateForm(page);
  await page.setViewportSize({ width: 480, height: 800 });
  await expect(page.locator(".lead-list")).toHaveAttribute(
    "data-layout",
    "cards",
  );
  await expect(next).toHaveText("14. Jan. 2099, 10:30");

  await page.goto("/#/");
  await expect(main).toContainText(
    "Nächster Gesprächstermin: 14. Jan. 2099, 10:30",
  );
  await expectOneDateForm(page);

  // Upload times (AS3).
  await page.goto("/#/einrichtung/lebenslauf");
  await expect(page.getByText(/^Aktuell: Lebenslauf\.pdf/)).toContainText(
    /hochgeladen am \d{1,2}\. \S+ \d{4}, \d{2}:\d{2}\)/,
  );
  await expectOneDateForm(page);
});

/** Writes the lead's deadline as the language model might have, then reloads. */
async function setDeadline(page: Page, deadline: string): Promise<void> {
  await page.evaluate(
    (text) =>
      new Promise<void>((resolve, reject) => {
        const request = indexedDB.open("kandidu:data");
        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
          const db = request.result;
          const tx = db.transaction("leads", "readwrite");
          const store = tx.objectStore("leads");
          const all = store.getAll();
          all.onsuccess = () => {
            for (const lead of all.result) {
              lead.application.deadline = text;
              store.put(lead);
            }
          };
          tx.oncomplete = () => {
            db.close();
            resolve();
          };
          tx.onerror = () => reject(tx.error);
        };
      }),
    deadline,
  );
  await page.reload();
}

test("012 UX S1: Paket shows a plain-date deadline in the app's form, other text as written", async ({
  page,
}) => {
  await setupReleasedLead(page, { cvPages: 1, coverPages: 1 });
  await markSent(page, "2026-12-01");
  await gotoLeadStep(page, "Paket");
  const target = page.getByRole("region", { name: "Wohin die Bewerbung geht" });
  const sending = page.getByRole("region", { name: "Versand" });
  const deadline = target.locator("dt", { hasText: /^Frist$/ }).locator("+ dd");
  await expect(sending).toContainText("Versendet am 1. Dez. 2026.");

  for (const [stored, shown] of [
    ["31.01.2027", "31. Jan. 2027"],
    ["30. April 2027", "30. Apr. 2027"],
    ["Ende Januar", "Ende Januar"],
    ["31.02.2027", "31.02.2027"],
  ] as const) {
    await setDeadline(page, stored);
    await expect(deadline).toHaveText(shown);
  }
});

for (const width of [360, 1280]) {
  test(`012 owner: the interview mode radios are normal size with the label beside them (${width} px)`, async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "both widths are set explicitly on desktop Chromium");
    await page.setViewportSize({ width, height: 800 });
    await setupReleasedLead(page, { cvPages: 1, coverPages: 1 });
    await markSent(page, "2026-12-01");
    await openStatusAndHistory(page);
    const group = page.getByRole("group", { name: "Art des Gesprächs" });
    for (const name of ["Vor Ort", "Online"]) {
      const radio = group.getByRole("radio", { name });
      const label = group.getByText(name, { exact: true });
      const r = await radio.boundingBox();
      const l = await label.boundingBox();
      if (!r || !l) throw new Error(`no box for ${name}`);
      // A normal circle, not a text field (was 702 × 44 px at 1280).
      expect(r.width, `${name} radio width`).toBeLessThanOrEqual(32);
      expect(r.height, `${name} radio height`).toBeLessThanOrEqual(32);
      // The label stands beside the circle on one line.
      expect(l.x, `${name} label beside`).toBeGreaterThan(r.x + r.width);
      expect(l.height, `${name} label on one line`).toBeLessThan(40);
      expect(l.width, `${name} label not squeezed`).toBeGreaterThan(30);
    }
    // Choosing by label still works.
    await group.getByText("Online", { exact: true }).click();
    await expect(group.getByRole("radio", { name: "Online" })).toBeChecked();
  });
}
