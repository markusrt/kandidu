import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";
import { createProjectWithLeads } from "./flows";

// 007: the lead list picks table, table without "Letzte Aktivität" or cards
// by the room it has, not by the window width (US1, US2).

const COLUMNS = [
  "Unternehmen",
  "Stelle",
  "Status",
  "Nächster Termin",
  "Letzte Aktivität",
  "Aktionen",
];

const layout = (page: Page) =>
  page.locator(".lead-list").getAttribute("data-layout");

async function expectLayout(page: Page, name: string) {
  await expect(page.locator(".lead-list")).toHaveAttribute("data-layout", name);
}

/** Every axe finding counts, not only serious ones (SC-003). */
async function expectNoViolations(page: Page, view: string) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  const found = results.violations.map(
    (v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target).join(", ")}`,
  );
  expect(found, `axe violations on ${view}`).toEqual([]);
}

/** Opens, checks and cancels the delete confirmation of Muster AG. */
async function expectDeleteConfirm(page: Page, view: string) {
  const button = page.getByRole("button", { name: "Löschen: Lead Muster AG" });
  await button.click();
  await expect(page.getByRole("alert")).toBeInViewport({ ratio: 1 });
  await expect(
    page.getByRole("button", { name: "Ja, Lead löschen" }),
  ).toBeVisible();
  expect((await measure(page)).overflow, view).toBeLessThanOrEqual(0);
  await page.getByRole("button", { name: "Abbrechen" }).click();
  await expect(button).toBeFocused();
}

/** Measures the list at the current width: words split inside, overflow of
 * the page, and how many pixels each select's chosen text is short of. */
async function measure(page: Page) {
  return page.evaluate(() => {
    const split: string[] = [];
    for (const el of Array.from(
      document.querySelectorAll(".lead-table :is(th, td)"),
    )) {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        for (const match of (n.textContent ?? "").matchAll(/\S+/g)) {
          const range = document.createRange();
          range.setStart(n, match.index);
          range.setEnd(n, match.index + match[0].length);
          const tops = Array.from(range.getClientRects(), (r) =>
            Math.round(r.top),
          );
          if (new Set(tops).size > 1) split.push(match[0]);
        }
      }
    }
    const context = document.createElement("canvas").getContext("2d");
    const clipped: string[] = [];
    for (const select of Array.from(
      document.querySelectorAll<HTMLSelectElement>(".lead-list select"),
    )) {
      const style = getComputedStyle(select);
      if (!context) break;
      context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      const text = select.selectedOptions[0]?.text ?? "";
      // Room for the text: inner width minus padding and the arrow (~1rem).
      const room =
        select.clientWidth -
        Number.parseFloat(style.paddingLeft) -
        Number.parseFloat(style.paddingRight) -
        16;
      if (context.measureText(text).width > room) clipped.push(text);
    }
    return {
      split,
      clipped,
      overflow: document.documentElement.scrollWidth - window.innerWidth,
    };
  });
}

/** Gives the lead of `company` an on-site interview and reloads (UX review
 * S1). Written to IndexedDB like a status change, far in the future so it
 * stays the next appointment. */
async function addInterview(page: Page, company: string) {
  await page.evaluate(
    (name) =>
      new Promise<void>((resolve, reject) => {
        const request = indexedDB.open("kandidu:data");
        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
          const db = request.result;
          const tx = db.transaction("leads", "readwrite");
          const store = tx.objectStore("leads");
          const all = store.getAll();
          all.onsuccess = () => {
            const lead = all.result.find((l) => l.company.name === name);
            lead.status = "interview";
            lead.history.push({
              id: "interview-007",
              status: "interview",
              at: new Date().toISOString(),
              interview: {
                dateTime: "2099-01-14T10:30",
                mode: "onsite",
                location: "Musterstadt",
              },
            });
            store.put(lead);
          };
          tx.oncomplete = () => {
            db.close();
            resolve();
          };
          tx.onerror = () => reject(tx.error);
        };
      }),
    company,
  );
  await page.reload();
  await expect(page.locator(".lead-list")).toBeVisible();
}

async function setWidth(page: Page, width: number) {
  await page.setViewportSize({ width, height: 900 });
  // ResizeObserver callbacks run after the next layout.
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(resolve)),
  );
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(resolve)),
  );
}

test.describe("007 lead list widths", () => {
  test.skip(
    ({ isMobile }) => isMobile,
    "window widths are swept on desktop Chromium",
  );

  for (const [fixture, company, layouts] of [
    ["valid-three-leads", "Muster AG", ["cards", "compact", "table"]],
    // German job titles of 25-34 letters and a long company (review S2).
    [
      "valid-long-titles",
      "Stadtwerke Musterstadt Verkehrs- und Versorgungsgesellschaft mbH",
      // Its table needs more than the 752 px content column (review N2).
      ["cards"],
    ],
  ] as const) {
    test(`no word split, no side scroll and readable selects from 320 to 1600 px (${fixture})`, async ({
      page,
    }) => {
      await createProjectWithLeads(page, fixture);
      await addInterview(page, company);
      await page.evaluate(() => document.fonts.ready);
      const failures: string[] = [];
      const seen = new Map<number, string[]>();
      // Up, then down again: the choice must not depend on the direction.
      const widths: number[] = [];
      for (let w = 320; w <= 1600; w += 20) widths.push(w);
      for (let w = 1580; w >= 320; w -= 20) widths.push(w);
      for (const width of widths) {
        await setWidth(page, width);
        seen.set(width, [
          ...(seen.get(width) ?? []),
          (await layout(page)) ?? "",
        ]);
        const { split, clipped, overflow } = await measure(page);
        if (split.length) failures.push(`${width}: split ${split.join(", ")}`);
        if (overflow > 0) failures.push(`${width}: page ${overflow} px wider`);
        if (clipped.length) failures.push(`${width}: clipped ${clipped}`);
      }
      expect(failures, "SC-001, SC-002, FR-008").toEqual([]);
      // A wider layout returns only with a classic scrollbar's width to spare
      // (no flip-flop), so on the way up a width next to a boundary may still
      // show the narrower one, never more.
      const all = [...seen.values()].flat();
      expect([...new Set(all)].sort()).toEqual(layouts);
      const order = ["table", "compact", "cards"];
      const differ = [...seen].filter(([, l]) => new Set(l).size > 1);
      for (const [width, [up, down]] of differ) {
        expect(
          order.indexOf(up ?? "") - order.indexOf(down ?? ""),
          `${width} px: ${up} up, ${down} down`,
        ).toBe(1);
      }
      // The margin (a scrollbar, < 20 px) spans at most two 20 px steps.
      const runs: number[][] = [];
      for (const [width] of differ.sort(([a], [b]) => a - b)) {
        const last = runs.at(-1);
        if (last && width - (last.at(-1) ?? 0) === 20) last.push(width);
        else runs.push([width]);
      }
      expect(
        runs.filter((run) => run.length > 2),
        "widths that differ by direction",
      ).toEqual([]);
      // A reload at such a width always shows the narrower layout (N1).
      for (const [width, [, down]] of differ) {
        await page.setViewportSize({ width, height: 900 });
        await page.reload();
        await expectLayout(page, down ?? "");
      }
    });
  }

  test("beside the step column at 800 and 900 px the list is no wrapping table (U13)", async ({
    page,
  }) => {
    await createProjectWithLeads(page, "valid-three-leads");
    for (const width of [800, 900]) {
      await setWidth(page, width);
      expect((await measure(page)).split, `${width} px`).toEqual([]);
      const table = page.locator(".lead-table");
      const box = page.locator(".lead-list");
      const [tableWidth, boxWidth] = await Promise.all([
        table.evaluate((el) => el.getBoundingClientRect().width),
        box.evaluate((el) => el.getBoundingClientRect().width),
      ]);
      expect(tableWidth).toBeLessThanOrEqual(boxWidth + 0.5);
    }
  });

  test("cards keep the table roles, show the date and pass axe; delete still asks", async ({
    page,
  }) => {
    await createProjectWithLeads(page, "valid-three-leads");
    await setWidth(page, 800);
    await expectLayout(page, "cards");
    const table = page.getByRole("table");
    await expect(table.getByRole("columnheader")).toHaveText(COLUMNS);
    await expect(table.getByRole("row")).toHaveCount(4);
    await expect(table.getByRole("cell")).toHaveCount(18);
    // Last activity: a date on one line, no time (FR-005, FR-006).
    const activity = table.locator('td[data-label="Letzte Aktivität"]').first();
    await expect(activity).toBeVisible();
    await expect(activity).toHaveText(/^\d{2}\.\d{2}\.\d{4}$/);
    await expectNoViolations(page, "cards");

    // The delete confirmation is fully visible and usable in every layout.
    await expectDeleteConfirm(page, "cards");
    await setWidth(page, 640);
    await expectLayout(page, "compact");
    await expectDeleteConfirm(page, "compact");
    await setWidth(page, 1280);
    await expectLayout(page, "table");
    await expectDeleteConfirm(page, "table");
    await page.getByRole("button", { name: "Löschen: Lead Muster AG" }).click();
    await page.getByRole("button", { name: "Ja, Lead löschen" }).click();
    await expect(page.getByRole("row")).toHaveCount(3);
  });

  test("the compact table drops only 'Letzte Aktivität'; sorting by it still works", async ({
    page,
  }) => {
    await createProjectWithLeads(page, "valid-three-leads");
    await setWidth(page, 1280);
    await expectLayout(page, "table");
    const table = page.getByRole("table");
    await expect(table.getByRole("columnheader")).toHaveText(COLUMNS);
    const activity = table.getByRole("cell").filter({
      hasText: /^\d{2}\.\d{2}\.\d{4}$/,
    });
    await expect(activity).toHaveCount(3);
    // The appointment is short and on one line in tables, long in cards
    // (FR-005, review S1).
    await addInterview(page, "Muster AG");
    const next = table.locator('td[data-label="Nächster Termin"]').filter({
      hasText: "2099",
    });
    await expect(next).toHaveText("14.01.2099, 10:30");
    expect(
      await next.evaluate((cell) => {
        const range = document.createRange();
        range.selectNodeContents(cell);
        return new Set(Array.from(range.getClientRects(), (r) => r.top)).size;
      }),
    ).toBe(1);
    await setWidth(page, 480);
    await expectLayout(page, "cards");
    await expect(next).toHaveText("14. Januar 2099 um 10:30");
    await setWidth(page, 1280);
    // The date stands on one line (FR-005).
    const lines = await activity.first().evaluate((cell) => {
      const range = document.createRange();
      range.selectNodeContents(cell);
      return new Set(Array.from(range.getClientRects(), (r) => r.top)).size;
    });
    expect(lines).toBe(1);
    const order = await table.getByRole("link").allTextContents();
    await expectNoViolations(page, "table");

    // With the appointment, the compact table needs about 662 px.
    await setWidth(page, 760);
    await expectLayout(page, "compact");
    await expect(table.getByRole("columnheader")).toHaveText(
      COLUMNS.filter((c) => c !== "Letzte Aktivität"),
    );
    await expect(activity).toHaveCount(0);
    await expect(page.getByLabel("Sortieren nach")).toHaveValue("activity");
    await page.getByLabel("Sortieren nach").selectOption("next");
    await page.getByLabel("Sortieren nach").selectOption("activity");
    expect(await table.getByRole("link").allTextContents()).toEqual(order);
    await expectNoViolations(page, "compact");
  });

  test("text spacing and a long unbroken company name never scroll the page", async ({
    page,
  }) => {
    await createProjectWithLeads(page, "valid-three-leads");
    await page.addStyleTag({
      content: `* { line-height: 1.5 !important; letter-spacing: 0.12em !important;
        word-spacing: 0.16em !important; } p { margin-bottom: 2em !important; }`,
    });
    await page.getByRole("link", { name: "Muster AG" }).evaluate((el) => {
      el.textContent = "Musterindustrieversicherungsaktiengesellschaft";
    });
    for (const width of [320, 480, 800, 1024, 1280]) {
      await setWidth(page, width);
      const { overflow, split } = await measure(page);
      expect(overflow, `${width} px`).toBeLessThanOrEqual(0);
      // Only the one over-long word may wrap (spec edge case).
      expect(
        split.filter((w) => !w.startsWith("Musterindustrie")),
        `${width} px`,
      ).toEqual([]);
    }
  });
});
