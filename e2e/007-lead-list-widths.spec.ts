import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";
import {
  alerts,
  createProject,
  createProjectWithLeads,
  gotoProjectStep,
} from "./flows";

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

/** Since 012 "Letzte Aktivität" shows the day a lead was saved, so widths
 * depend on the date. Every test here runs on the day with the widest date
 * in the table font ("30. Sept. 2028", 94 px; "1. Juli 2031" is 71 px), so
 * results do not change with the real date. */
const WIDEST_DAY = new Date("2028-09-30T12:00:00Z");

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(WIDEST_DAY);
});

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
  await expect(alerts(page)).toBeInViewport({ ratio: 1 });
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

/** After a load the list may still switch once its fonts and observers
 * settle (009 UX review S1); waits until `data-layout` stays the same for
 * 800 ms and returns it. */
async function settledLayout(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  let last = await layout(page);
  let since = Date.now();
  await expect
    .poll(
      async () => {
        const now = await layout(page);
        if (now !== last) {
          last = now;
          since = Date.now();
        }
        return Date.now() - since;
      },
      { intervals: [100], timeout: 15_000 },
    )
    .toBeGreaterThanOrEqual(800);
  return last;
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
      // Beside the step column it stayed cards (007 review N2); with the
      // full width of 009 it reaches both tables (009 SC-002).
      ["cards", "compact", "table"],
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
      // A wider window never gets a narrower layout (009 SC-001: no cards
      // again beyond a table), on the way up and on the way down.
      const ascending = [...seen].sort(([a], [b]) => a - b);
      for (const pass of [0, 1]) {
        let best = order.length;
        for (const [width, l] of ascending) {
          const rank = order.indexOf(l[pass] ?? l[0] ?? "");
          expect(
            rank,
            `${width} px narrower than a smaller width`,
          ).toBeLessThanOrEqual(best);
          best = rank;
        }
      }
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
        await expect(page.locator(".lead-list")).toBeVisible();
        expect(await settledLayout(page), `${width} px after reload`).toBe(
          down,
        );
      }
    });
  }

  test("at 800 and 900 px the list is no wrapping table (U13)", async ({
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
    // 009: from 720 px on the full-width list is a table (SC-001).
    await setWidth(page, 480);
    await expectLayout(page, "cards");
    const table = page.getByRole("table");
    await expect(table.getByRole("columnheader")).toHaveText(COLUMNS);
    await expect(table.getByRole("row")).toHaveCount(4);
    await expect(table.getByRole("cell")).toHaveCount(18);
    // Last activity: a date on one line, no time (FR-005, FR-006).
    const activity = table.locator('td[data-label="Letzte Aktivität"]').first();
    await expect(activity).toBeVisible();
    await expect(activity).toHaveText(/^\d{1,2}\. \S+ \d{4}$/);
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
      hasText: /^\d{1,2}\. \S+ \d{4}$/,
    });
    await expect(activity).toHaveCount(3);
    // The appointment stands on one line in tables, in the app's one date
    // form in every layout (FR-005, 012 FR-003).
    await addInterview(page, "Muster AG");
    const next = table.locator('td[data-label="Nächster Termin"]').filter({
      hasText: "2099",
    });
    await expect(next).toHaveText("14. Jan. 2099, 10:30");
    expect(
      await next.evaluate((cell) => {
        const range = document.createRange();
        range.selectNodeContents(cell);
        return new Set(Array.from(range.getClientRects(), (r) => r.top)).size;
      }),
    ).toBe(1);
    await setWidth(page, 480);
    await expectLayout(page, "cards");
    await expect(next).toHaveText("14. Jan. 2099, 10:30");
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

// 009: on "Leads" the project step bar stays on top at every width, so the
// list gets the whole content width; the 007 rules above are unchanged.
test.describe("009 lead list full width", () => {
  test.skip(
    ({ isMobile }) => isMobile,
    "window widths are checked on desktop Chromium",
  );

  const steps = (page: Page) =>
    page.getByRole("navigation", { name: "Schritte des Projekts" });

  async function reloadAt(page: Page, width: number) {
    await page.setViewportSize({ width, height: 900 });
    await page.reload();
    await expect(page.locator(".lead-list")).toBeVisible();
    return settledLayout(page);
  }

  test("the bar stands above the heading and the list spans the content (US1 AS1, AS5)", async ({
    page,
  }) => {
    await createProjectWithLeads(page, "valid-three-leads");
    await setWidth(page, 1280);
    const heading = page.getByRole("heading", { level: 1 });
    const [bar, title, list, main] = await Promise.all(
      [
        steps(page),
        heading,
        page.locator(".lead-list"),
        page.locator("main"),
      ].map((l) => l.evaluate((el) => el.getBoundingClientRect().toJSON())),
    );
    expect(bar.bottom).toBeLessThanOrEqual(title.top);
    // main's content box: its width minus the gutters on both sides.
    const padding = await page
      .locator("main")
      .evaluate((el) => Number.parseFloat(getComputedStyle(el).paddingLeft));
    expect(list.left).toBeCloseTo(main.left + padding, 0);
    expect(list.width).toBeCloseTo(main.width - 2 * padding, 0);

    // A project without leads: the bar is on top there too.
    await createProject(page, "Projekt ohne Leads");
    await gotoProjectStep(page, "Leads");
    await expect(heading).toHaveText("Leads");
    const [emptyBar, emptyTitle] = await Promise.all(
      [steps(page), heading].map((l) =>
        l.evaluate((el) => el.getBoundingClientRect().toJSON()),
      ),
    );
    expect(emptyBar.bottom).toBeLessThanOrEqual(emptyTitle.top);
  });

  for (const [fixture, company, expected] of [
    [
      "valid-three-leads",
      "Muster AG",
      // SC-001: a table from 740 px on, all columns from 850 px; 20 and 30
      // px later than before 012's one date form (owner, 2026-12-15).
      [
        [720, "cards"],
        [740, "compact"],
        [830, "compact"],
        [850, "table"],
        [1600, "table"],
      ],
    ],
    [
      "valid-long-titles",
      "Stadtwerke Musterstadt Verkehrs- und Versorgungsgesellschaft mbH",
      // SC-002: a table from 920 px on, all columns from 1020 px (1000
      // before 012's one date form; owner, 2026-12-15). Near the
      // boundary it depends on the pixel ratio (UX N1).
      [
        [900, "cards"],
        [920, "compact"],
        [980, "compact"],
        [1020, "table"],
        [1600, "table"],
      ],
    ],
  ] as const) {
    test(`layout after reload follows the full width (${fixture})`, async ({
      page,
    }) => {
      await createProjectWithLeads(page, fixture);
      await addInterview(page, company);
      for (const [width, name] of expected) {
        expect(await reloadAt(page, width), `${width} px`).toBe(name);
      }
    });
  }

  // The widest date, and the day main failed with 314 px: "Stelle" lost 2 px
  // to the date against "15. Dez. 2026" and wrapped to three lines.
  for (const [day, shown] of [
    [WIDEST_DAY, "30. Sept. 2028"],
    [new Date("2026-12-28T12:00:00Z"), "28. Dez. 2026"],
  ] as const) {
    test(`at 900 px three usual leads take at most 300 px on ${shown} (SC-003)`, async ({
      page,
    }) => {
      await page.clock.setFixedTime(day);
      await createProjectWithLeads(page, "valid-three-leads");
      await addInterview(page, "Muster AG");
      expect(await reloadAt(page, 900)).toBe("table");
      await expect(
        page.locator('td[data-label="Letzte Aktivität"]').first(),
      ).toHaveText(shown);
      const height = await page
        .locator(".lead-table")
        .evaluate((el) => el.getBoundingClientRect().height);
      expect(height).toBeLessThanOrEqual(300);
    });
  }

  test("the bar keeps its steps, mark and keyboard order; other steps keep the column (US2)", async ({
    page,
  }) => {
    await createProjectWithLeads(page, "valid-three-leads");
    await setWidth(page, 1280);
    await expect(steps(page).getByRole("link")).toHaveText([
      /Links/,
      /Prompt/,
      /Antwort/,
      /Leads/,
    ]);
    await expect(steps(page)).toContainText("Schritt 4 von 4");
    await expect(
      steps(page).getByRole("link", { name: "Leads", exact: false }),
    ).toHaveAttribute("aria-current", "step");

    // Tab order: the step links come before filter and list (US2 AS3).
    const order: string[] = [];
    // Start in the header; the page focuses its heading on load.
    await page.locator(".app-header .brand").focus();
    for (let i = 0; i < 40 && !order.includes("filter"); i++) {
      await page.keyboard.press("Tab");
      order.push(
        await page.evaluate(() => {
          const el = document.activeElement;
          if (el?.closest(".stepper")) return "step";
          if (el?.closest(".filter-bar")) return "filter";
          return "other";
        }),
      );
    }
    expect(order.indexOf("step")).toBeGreaterThanOrEqual(0);
    expect(order.indexOf("step")).toBeLessThan(order.indexOf("filter"));
    expect(order.lastIndexOf("step")).toBeLessThan(order.indexOf("filter"));

    // "Antwort" keeps the column on the left (FR-005, US2 AS2).
    await gotoProjectStep(page, "Antwort");
    await expect(page.locator(".stepper")).toHaveCSS("float", "left");
    await gotoProjectStep(page, "Leads");
    await expect(page.locator(".stepper")).toHaveCSS("float", "none");
  });
});

// 010: when the list measures. The US1, US3 and late-font tests failed on
// be5a901 without retries (docs/STATUS.md); the stalled-font and
// already-loaded tests guard the new font wait (FR-005, FR-006).
test.describe("010 lead list measuring", () => {
  test.skip(
    ({ isMobile }) => isMobile,
    "widths and frames are checked on desktop Chromium",
  );

  /** Resolves after `count` painted frames. */
  const frames = (page: Page, count: number) =>
    page.evaluate(
      (n) =>
        new Promise<void>((resolve) => {
          const step = (left: number) =>
            left === 0
              ? resolve()
              : requestAnimationFrame(() => step(left - 1));
          step(n);
        }),
      count,
    );

  test("a font that loads while the box narrows still leaves a fitting list (US1, SC-001)", async ({
    page,
  }) => {
    await createProjectWithLeads(page, "valid-three-leads");
    await setWidth(page, 640);
    await expectLayout(page, "compact");
    // A real font load cannot be timed into one frame, so the event comes
    // from the test: both changes land before the observer runs (plan R4).
    await page.evaluate(
      () =>
        new Promise<void>((resolve) =>
          requestAnimationFrame(() => {
            document.fonts.dispatchEvent(new Event("loadingdone"));
            const box = document.querySelector<HTMLElement>(".lead-list");
            if (box) box.style.width = "288px";
            resolve();
          }),
        ),
    );
    await frames(page, 2);
    expect(await layout(page)).toBe("cards");
    const [tableWidth, boxWidth] = await Promise.all(
      [".lead-table", ".lead-list"].map((selector) =>
        page
          .locator(selector)
          .evaluate((el) => el.getBoundingClientRect().width),
      ),
    );
    expect(tableWidth).toBeLessThanOrEqual((boxWidth ?? 0) + 0.5);
  });

  test("the last lead's delete confirmation opens fully in view (US3, SC-005)", async ({
    page,
  }) => {
    await createProjectWithLeads(page, "valid-three-leads");
    // Leads with the same activity time come in random order: take the last
    // row by position (plan R5).
    const remove = page.getByRole("button", { name: /^Löschen: Lead / }).last();
    const cancel = page.getByRole("button", { name: "Abbrechen" });
    // 011 US2; 013: these leads have only their history, so the prompt
    // names nothing else.
    for (const [width, name] of [
      [360, "cards"],
      [480, "cards"],
      [640, "compact"],
      [1280, "table"],
    ] as const) {
      await setWidth(page, width);
      await expectLayout(page, name);
      // Open once to learn where "Abbrechen" ends up on the page.
      await remove.click();
      const { top, height } = await cancel.evaluate((el) => {
        const rect = el.getBoundingClientRect();
        return { top: rect.top + window.scrollY, height: rect.height };
      });
      await cancel.click();
      await expect(remove).toBeFocused();
      // The window now ends in the middle of "Abbrechen": focusing it alone
      // would scroll only the button into view.
      await page.setViewportSize({
        width,
        height: Math.round(top + height / 2),
      });
      await page.evaluate(() => window.scrollTo(0, 0));
      await frames(page, 2);
      await expectLayout(page, name);
      await remove.click();
      await expect(cancel, name).toBeFocused();
      await expect(alerts(page)).toContainText(
        "Entfernt wird: der Lead mit seinem Verlauf.",
      );
      await expect.soft(alerts(page), name).toBeInViewport({ ratio: 1 });
      await cancel.click();
      await expect(remove, name).toBeFocused();
    }
  });

  /** Records, frame by frame, each layout the list shows while its table is
   * visible, into `window.__shown`. */
  const recordShownLayouts = () => {
    const shown: string[] = [];
    (window as unknown as { __shown: string[] }).__shown = shown;
    const frame = () => {
      const table = document.querySelector(".lead-table");
      if (table && getComputedStyle(table).visibility === "visible") {
        const now =
          document.querySelector(".lead-list")?.getAttribute("data-layout") ??
          "";
        if (shown.at(-1) !== now) shown.push(now);
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  };

  for (const fixture of ["valid-three-leads", "valid-long-titles"] as const) {
    test(`with a late font the list keeps the layout it first shows (${fixture}) (US2, SC-003)`, async ({
      page,
    }) => {
      await createProjectWithLeads(page, fixture);
      // The font files arrive 300 ms after they are asked for.
      await page.route(/\.woff2$/, async (route) => {
        await new Promise((resolve) => setTimeout(resolve, 300));
        await route.continue();
      });
      await page.addInitScript(recordShownLayouts);
      const switched: string[] = [];
      for (const width of [320, 480, 700, 720, 800, 820, 900, 1000, 1280]) {
        await page.setViewportSize({ width, height: 900 });
        await page.reload();
        await expect(page.locator(".lead-table")).toBeVisible();
        await page.waitForTimeout(1500);
        const shown = await page.evaluate(
          () => (window as unknown as { __shown: string[] }).__shown,
        );
        if (shown.length !== 1) switched.push(`${width}: ${shown.join(" → ")}`);
      }
      expect(switched, "layouts after the first visible one").toEqual([]);
    });
  }

  test("without the font the table shows after the wait (US2 AS2, FR-005)", async ({
    page,
  }) => {
    await createProjectWithLeads(page, "valid-three-leads");
    // The font files never arrive (a stalled connection), so only the
    // wait itself can show the table.
    await page.route(/\.woff2$/, () => {});
    // Times of the first frame with the list and of the first frame with a
    // visible table.
    await page.addInitScript(() => {
      const w = window as unknown as { __list?: number; __table?: number };
      const frame = (time: number) => {
        const table = document.querySelector(".lead-table");
        if (w.__list === undefined && table) w.__list = time;
        if (table && getComputedStyle(table).visibility === "visible") {
          w.__table = time;
          return;
        }
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    });
    // The preloaded fonts hold back the load event, so do not wait for it.
    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(page.locator(".lead-table")).toBeVisible();
    const { list, table } = await page.evaluate(() => {
      const w = window as unknown as { __list?: number; __table?: number };
      return { list: w.__list ?? Number.NaN, table: w.__table ?? Number.NaN };
    });
    // FR-005: at most 1 s, plus 0.2 s for frames and timers.
    expect(table - list).toBeLessThanOrEqual(1200);
  });

  test("with the font already loaded the table shows at once (US2 AS3, FR-006, SC-004)", async ({
    page,
  }) => {
    await createProjectWithLeads(page, "valid-three-leads");
    await gotoProjectStep(page, "Antwort");
    // Reads the table's visibility as soon as React inserts it, before the
    // browser paints.
    await page.evaluate(() => {
      const w = window as unknown as { __firstVisibility?: string };
      new MutationObserver((_, observer) => {
        const table = document.querySelector(".lead-table");
        if (!table) return;
        w.__firstVisibility = getComputedStyle(table).visibility;
        observer.disconnect();
      }).observe(document.body, { childList: true, subtree: true });
    });
    await gotoProjectStep(page, "Leads");
    await expect(page.locator(".lead-table")).toBeVisible();
    expect(
      await page.evaluate(
        () =>
          (window as unknown as { __firstVisibility?: string })
            .__firstVisibility,
      ),
    ).toBe("visible");
  });
});
