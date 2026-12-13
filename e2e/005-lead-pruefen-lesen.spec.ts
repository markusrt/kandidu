import type { Page } from "@playwright/test";
import {
  captureDownload,
  docxText,
  expect,
  expectNoSeriousViolations,
  PROFILE,
  pdfFile,
  test,
} from "./fixtures";
import {
  createProjectWithLeads,
  editReviewSection,
  fillProfile,
  gotoLeadStep,
  openLead,
  releaseLead,
  saveReviewSection,
  tabTo,
  uploadCvPdf,
} from "./flows";

// 005: "Prüfen" shows the lead for reading first; sections and link rows open
// one at a time for editing. Fixture `valid-review-lead`: four fixed links,
// four sources, Markdown in process and research, and a stored postal
// address that equals the company address.

async function openReviewLead(page: Page): Promise<void> {
  await createProjectWithLeads(
    page,
    "valid-review-lead",
    undefined,
    "https://jobs.example.net/viewjob?jk=abc123",
  );
  await openLead(page, "Beispiel GmbH");
  await expect(page.getByRole("region", { name: "Recherche" })).toBeVisible();
}

const region = (page: Page, name: string) =>
  page.getByRole("region", { name, exact: true });

async function expectNoHorizontalScroll(page: Page, view: string) {
  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overflow, `horizontal scroll on ${view}`).toBeLessThanOrEqual(0);
}

test("005 US1/US2/US4: the lead reads first, compact and formatted (FR-001, FR-002, FR-004, FR-012, SC-001, SC-002)", async ({
  page,
}) => {
  await openReviewLead(page);

  // Nothing is an input until a section opens.
  await expect(
    page.locator("main").locator("input, textarea, select"),
  ).toHaveCount(0);

  // Links: one row each, opening in a new tab.
  const links = region(page, "Links");
  await expect(links.getByRole("link")).toHaveCount(8);
  for (const link of await links.getByRole("link").all()) {
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", /noopener/);
  }
  await expect(links.getByRole("link", { name: /^Impressum/ })).toHaveAttribute(
    "href",
    "https://example.org/impressum",
  );
  // C3 feedback: the label is the link, the host follows, no raw address.
  const portal = links.getByRole("link", {
    name: "Bewerbungsportal (neuer Tab)",
    exact: true,
  });
  await expect(portal).toHaveAttribute(
    "href",
    "https://karriere.example.org/bewerben/industriekaufmann-2027",
  );
  const portalRow = links
    .getByRole("listitem")
    .filter({ hasText: "Bewerbungsportal" });
  await expect(portalRow).toContainText("karriere.example.org");
  await expect(portalRow).not.toContainText("https://");
  // Keyboard reaches the link; then the pencil of its row.
  await tabTo(page, portal);
  const pencil = portalRow.getByRole("button", {
    name: "Bearbeiten: Bewerbungsportal",
  });
  await page.keyboard.press("Tab");
  await expect(pencil).toBeFocused();
  const size = await pencil.boundingBox();
  expect(size?.width ?? 0).toBeGreaterThanOrEqual(24);
  expect(size?.height ?? 0).toBeGreaterThanOrEqual(24);

  // Research is formatted without a click, its links open in a new tab.
  const research = region(page, "Recherche");
  await expect(
    research.getByRole("heading", { name: "Unternehmen" }),
  ).toBeVisible();
  await expect(research.getByRole("listitem")).toHaveCount(3);
  await expect(research.locator("strong")).toHaveText("120 Beschäftigten");
  await expect(
    research.getByRole("link", { name: "Über uns" }),
  ).toHaveAttribute("target", "_blank");
  await expect(research).not.toContainText("##");
  await expect(
    region(page, "Bewerbungsprozess").getByRole("listitem"),
  ).toHaveCount(3);

  // Motivation as paragraphs with their count.
  const motivation = region(page, "Motivationsteil");
  await expect(motivation.locator(".motivation p")).toHaveCount(2);
  await expect(motivation).toContainText("2 Absätze");

  // Empty optional values take no space (the contact has no title).
  const contact = region(page, "Ansprechperson");
  await expect(contact).toContainText("Frau Eva Muster");
  await expect(contact.getByText("Titel", { exact: true })).toHaveCount(0);
  await expect(region(page, "Unternehmen").getByText("Land")).toHaveCount(0);

  await expectNoSeriousViolations(page, "review, reading");

  // SC-001: at most half of the 6250 px in the UX review (6481 px for this
  // fixture before 005) at 1280 px.
  if ((page.viewportSize()?.width ?? 0) >= 1280) {
    const height = await page.evaluate(
      () => document.documentElement.scrollHeight,
    );
    expect(height).toBeLessThanOrEqual(3125);
  }
  await expectNoHorizontalScroll(page, "review, reading");
});

test("005 US2: a text edits as Markdown and reads formatted again (FR-005, FR-006)", async ({
  page,
}) => {
  await openReviewLead(page);
  const research = await editReviewSection(page, "Recherche");
  const field = research.getByLabel("Recherche");
  await expect(field).toBeFocused();
  await expect(field).toHaveValue(/^## Unternehmen/);
  await expect(field).toHaveAccessibleDescription(/Markdown/);
  await expectNoSeriousViolations(page, "review, editing research");

  // Discarding keeps the old text and returns focus.
  await field.fill("Weg damit");
  await research.getByRole("button", { name: "Verwerfen" }).click();
  await expect(research).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Bearbeiten: Recherche" }),
  ).toBeFocused();
  await expect(region(page, "Recherche")).toContainText("120 Beschäftigten");

  // Saving shows the formatted text at once and survives a reload.
  const again = await editReviewSection(page, "Recherche");
  await again.getByLabel("Recherche").fill("Neu mit **Fettdruck**.");
  await saveReviewSection(again);
  await expect(page.getByRole("status")).toContainText("Gespeichert.");
  await expect(region(page, "Recherche").locator("strong")).toHaveText(
    "Fettdruck",
  );
  await page.reload();
  await expect(region(page, "Recherche").locator("strong")).toHaveText(
    "Fettdruck",
  );

  // An empty text says so and offers to add one.
  const process = await editReviewSection(page, "Bewerbungsprozess");
  await process.getByLabel("Bewerbungsprozess").fill("");
  await saveReviewSection(process);
  await expect(region(page, "Bewerbungsprozess")).toContainText(
    "Noch kein Text.",
  );
  await expect(
    page.getByRole("button", { name: "Hinzufügen: Bewerbungsprozess" }),
  ).toBeVisible();

  // More than two paragraphs: the warning stays (001).
  const motivation = await editReviewSection(page, "Motivationsteil");
  await motivation
    .getByLabel("Motivationsteil")
    .fill("Eins.\n\nZwei.\n\nDrei.");
  await expect(motivation).toContainText("3 Absätze");
  await saveReviewSection(motivation);
  await expect(region(page, "Motivationsteil")).toContainText(
    "Mehr als zwei Absätze",
  );
});

test("005 US4: a section keeps required fields and other open sections (FR-006, FR-013, FR-015)", async ({
  page,
}) => {
  await openReviewLead(page);
  const position = await editReviewSection(page, "Stelle");
  await position.getByLabel(/^Stellenbezeichnung/).fill("  ");
  await position.getByRole("button", { name: "Speichern" }).click();
  await expect(position.getByRole("alert")).toHaveText(
    "Stellenbezeichnung fehlt. Bitte ausfüllen.",
  );
  await expect(position.getByLabel(/^Stellenbezeichnung/)).toHaveAttribute(
    "aria-invalid",
    "true",
  );
  await expectNoSeriousViolations(page, "review, section with error");

  // A second open section saves on its own; the first keeps its input.
  const company = await editReviewSection(page, "Unternehmen");
  await company.getByLabel("Ort").fill("Neustadt");
  await saveReviewSection(company);
  await expect(region(page, "Unternehmen")).toContainText("54321 Neustadt");
  await expect(position.getByLabel(/^Stellenbezeichnung/)).toHaveValue("  ");

  // Leaving with an open, changed section asks first.
  let asked = "";
  page.once("dialog", (dialog) => {
    asked = dialog.message();
    void dialog.dismiss();
  });
  await gotoLeadStep(page, "Anschreiben");
  expect(asked).toContain("ungespeicherte Änderungen");
  await expect(position).toBeVisible();

  await position.getByLabel(/^Stellenbezeichnung/).fill("Industriekaufmann");
  await saveReviewSection(position);
  await page.reload();
  await expect(region(page, "Stelle")).toContainText("Industriekaufmann");
  await expect(region(page, "Unternehmen")).toContainText("54321 Neustadt");
});

test("005 US3: a postal address shows only when it differs, and goes into the letter (FR-007–FR-011)", async ({
  page,
}) => {
  await fillProfile(page, PROFILE);
  await openReviewLead(page);
  const application = region(page, "Bewerbungsweg");

  // The stored postal address equals the company address: not shown as differing.
  await expect(application).toContainText("Anschreiben an");
  await expect(application).not.toContainText("abweichende Postanschrift");
  // Saving the section with the hidden, equal address keeps it (FR-008).
  const first = await editReviewSection(page, "Bewerbungsweg");
  await expect(first.getByLabel("Straße und Hausnummer")).toHaveCount(0);
  await first.getByLabel("Frist").fill("30. April 2027");
  await saveReviewSection(first);
  // Shown in the app's date form (012 UX S1).
  await expect(application).toContainText("30. Apr. 2027");

  // Adding offers empty fields (N2); left empty, the stored one is kept.
  const form = await editReviewSection(page, "Bewerbungsweg");
  const add = form.getByRole("button", {
    name: "Abweichende Postanschrift hinzufügen",
  });
  await expect(add).toHaveAccessibleDescription(/Nicht deine eigene Adresse/);
  await expectNoSeriousViolations(page, "review, editing application");
  await add.click();
  const street = form.getByLabel("Straße und Hausnummer");
  await expect(street).toHaveValue("");
  await expect(street).toBeFocused();
  await saveReviewSection(form);

  // Proof it was kept: once the company moves, the stored address differs.
  const company = await editReviewSection(page, "Unternehmen");
  await company.getByLabel("Ort").fill("Neustadt");
  await saveReviewSection(company);
  await expect(application).toContainText(
    "Anschreiben an (abweichende Postanschrift)",
  );
  await expect(application).toContainText("54321 Beispielstadt");
  // Removing it keeps the keyboard focus (S3).
  const cleanup = await editReviewSection(page, "Bewerbungsweg");
  await cleanup
    .getByRole("button", { name: "Postanschrift entfernen" })
    .click();
  const addAgain = cleanup.getByRole("button", {
    name: "Abweichende Postanschrift hinzufügen",
  });
  await expect(addAgain).toBeFocused();
  await saveReviewSection(cleanup);
  await expect(application).toContainText("54321 Neustadt");

  const own = await editReviewSection(page, "Bewerbungsweg");
  await own
    .getByRole("button", { name: "Abweichende Postanschrift hinzufügen" })
    .click();

  // The own address asks before it is saved (FR-011); the save button
  // becomes the confirmation (N1).
  await own
    .getByLabel("Straße und Hausnummer")
    .fill(PROFILE["Straße und Hausnummer"]);
  await own.getByLabel("PLZ").fill(PROFILE.PLZ);
  await own.getByLabel("Ort").fill(PROFILE.Ort);
  await own.getByRole("button", { name: "Speichern" }).click();
  await expect(own.getByRole("alert")).toContainText("deine eigene Anschrift");
  await expect(own).toBeVisible();
  await expect(
    own.getByRole("button", { name: "Speichern", exact: true }),
  ).toHaveCount(0);
  await own.getByRole("button", { name: "Trotzdem speichern" }).click();
  await expect(own).toHaveCount(0);
  await expect(application).toContainText(
    "Anschreiben an (abweichende Postanschrift)",
  );
  await expect(application).toContainText(PROFILE["Straße und Hausnummer"]);

  // A real differing address is shown with the letter hint.
  const real = await editReviewSection(page, "Bewerbungsweg");
  await real.getByLabel("Straße und Hausnummer").fill("Postfach 10 20");
  await real.getByLabel("PLZ").fill("54320");
  await real.getByLabel("Ort").fill("Beispielstadt");
  await saveReviewSection(real);
  await expect(application).toContainText(
    "Anschreiben an (abweichende Postanschrift)",
  );
  await expect(application).toContainText("Postfach 10 20");
  await expect(application).toContainText(
    "Das Anschreiben geht an sie statt an die Firmenanschrift",
  );

  await gotoLeadStep(page, "Anschreiben");
  const letter = await captureDownload(page, () =>
    page
      .getByRole("button", {
        name: /Anschreiben \(DOCX\) herunterladen|Trotzdem herunterladen/,
      })
      .click(),
  );
  expect(docxText(letter.bytes).join("\n")).toContain("Postfach 10 20");

  // Removing it brings the company address back as the recipient.
  await gotoLeadStep(page, "Prüfen");
  const again = await editReviewSection(page, "Bewerbungsweg");
  await again.getByRole("button", { name: "Postanschrift entfernen" }).click();
  await saveReviewSection(again);
  await expect(application).not.toContainText("Postfach");
  await expect(application).toContainText("Hauptstraße 5");
});

test("005 US5: a released lead reads the same, without anything to edit (FR-014, SC-005)", async ({
  page,
}) => {
  await fillProfile(page, PROFILE);
  await uploadCvPdf(page, await pdfFile("Lebenslauf.pdf", 1, { width: 600 }));
  await openReviewLead(page);
  await releaseLead(page, await pdfFile("Anschreiben.pdf", 1, { width: 500 }));
  await gotoLeadStep(page, "Prüfen");

  await expect(page.getByText(/Zurück in den Review/)).toBeVisible();
  const main = page.locator("main");
  await expect(main.locator("input, textarea, select")).toHaveCount(0);
  await expect(
    main.getByRole("button", { name: /^(Bearbeiten|Hinzufügen)/ }),
  ).toHaveCount(0);
  await expect(
    main.getByRole("button", { name: "Quelle hinzufügen" }),
  ).toHaveCount(0);
  const research = region(page, "Recherche");
  await expect(research.getByRole("heading", { name: "Werte" })).toBeVisible();
  await expect(research).not.toContainText("**");
  await expect(region(page, "Links").getByRole("link")).toHaveCount(8);
  await expectNoSeriousViolations(page, "review, released");
  await expectNoHorizontalScroll(page, "review, released");
});

test("005 US1: an open source editor keeps its source when another is removed (FR-003)", async ({
  page,
}) => {
  await openReviewLead(page);
  const third = await editReviewSection(page, "Quelle 3");
  await third
    .getByLabel("Titel der Quelle 3 (optional)")
    .fill("Über uns – Werte");

  const first = await editReviewSection(page, "Quelle 1");
  // Removing asks first; "Abbrechen" returns focus to "Entfernen" (S5).
  const remove = first.getByRole("button", { name: "Entfernen: Quelle 1" });
  await remove.click();
  await expect(first).toContainText("Quelle 1 wirklich entfernen?");
  await first.getByRole("button", { name: "Abbrechen" }).click();
  await expect(remove).toBeFocused();
  await remove.click();
  await first.getByRole("button", { name: "Ja, entfernen" }).click();
  await expect(first).toHaveCount(0);

  // The edited row moved up to position 2 and still holds its input.
  const moved = page.getByRole("form", { name: "Bearbeiten: Quelle 2" });
  await expect(moved.getByLabel("Titel der Quelle 2 (optional)")).toHaveValue(
    "Über uns – Werte",
  );
  await saveReviewSection(moved);

  await page.reload();
  const sources = page.getByRole("list", { name: "Quellen der Recherche" });
  await expect(sources.getByRole("link")).toHaveText([
    "Impressum (neuer Tab)",
    "Über uns – Werte (neuer Tab)",
    "https://example.org/presse/ausbildung-2027-ausgezeichnet-als-top-ausbildungsbetrieb-in-der-region (neuer Tab)",
  ]);
  await expect(sources.getByRole("link").nth(1)).toHaveAttribute(
    "href",
    "https://example.org/ueber-uns",
  );
});

test("005 US1: a duplicate source names the problem (FR-003)", async ({
  page,
}) => {
  await openReviewLead(page);
  const first = await editReviewSection(page, "Quelle 1");
  await first
    .getByLabel("Link der Quelle 1")
    .fill("https://example.org/impressum");
  await first.getByRole("button", { name: "Speichern" }).click();
  await expect(first.getByRole("alert")).toHaveText(
    "Diese Quelle steht schon in der Liste.",
  );
});

test("005 review findings: missing address, heading levels, Escape (S2, S4, N4)", async ({
  page,
}) => {
  await createProjectWithLeads(page, "valid-minimal");
  await openLead(page, "Muster AG");
  // S4: a missing recipient address is said, not hidden.
  await expect(region(page, "Bewerbungsweg")).toContainText("Anschrift fehlt.");

  await page.goto("/");
  await openReviewLead(page);
  // S2: Markdown headings sit below the section heading.
  const research = region(page, "Recherche");
  await expect(
    research.getByRole("heading", { level: 4, name: "Unternehmen" }),
  ).toBeVisible();
  await expect(research.getByRole("heading", { level: 2 })).toHaveCount(1);

  // N4: Escape closes an unchanged editor and returns focus.
  const row = await editReviewSection(page, "Bewerbungsportal");
  await page.keyboard.press("Escape");
  await expect(row).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Bearbeiten: Bewerbungsportal" }),
  ).toBeFocused();
});

/** Labels and titles are never cut off; raw addresses may be (title). */
async function expectLinkRows(page: Page, oneLine: boolean, view: string) {
  for (const row of await region(page, "Links").getByRole("listitem").all()) {
    const facts = await row.evaluate((li) => {
      const value = li.querySelector(".link-value");
      const host = li.querySelector(".link-host");
      const line = Number.parseFloat(getComputedStyle(li).lineHeight);
      return {
        text: value?.textContent ?? "",
        cut:
          value !== null &&
          !value.classList.contains("is-url") &&
          value.scrollWidth > value.clientWidth + 1,
        // The host names the domain to check: never cut (review S1).
        hostCut:
          host !== null &&
          (host.scrollWidth > host.clientWidth + 1 ||
            host.getBoundingClientRect().right >
              li.getBoundingClientRect().right + 1),
        height: value?.getBoundingClientRect().height ?? 0,
        line,
      };
    });
    expect(facts.cut, `${view}: "${facts.text}" cut off`).toBe(false);
    expect(facts.hostCut, `${view}: host of "${facts.text}" cut off`).toBe(
      false,
    );
    if (oneLine) {
      expect(facts.height, `${view}: "${facts.text}" on one line`).toBeLessThan(
        facts.line * 1.6,
      );
    }
  }
  await expectNoHorizontalScroll(page, view);
}

for (const width of [1400, 1280, 960, 800, 780, 560, 460, 360, 320]) {
  test(`005 C3 feedback: link rows at ${width} px (FR-002, SC-006)`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await openReviewLead(page);
    for (const link of await region(page, "Links").getByRole("link").all()) {
      // The whole address stays reachable.
      await expect(link).toHaveAttribute("title", /^https?:\/\//);
    }
    // From 560 px every label stays on one line; the host follows it or,
    // when it does not fit, sits under it.
    await expectLinkRows(page, width >= 560, `links at ${width} px`);
    // Owner, C3: the pencil sits right after the text; on phones (narrow
    // section) at the row's right edge.
    for (const row of await region(page, "Links").getByRole("listitem").all()) {
      const gap = await row.evaluate((li) => {
        const section = li.closest(".review-section")?.getBoundingClientRect();
        const rem = Number.parseFloat(
          getComputedStyle(document.documentElement).fontSize,
        );
        const pencil = li
          .querySelector(".icon-button")
          ?.getBoundingClientRect();
        const main = li.querySelector(".link-main")?.getBoundingClientRect();
        if (!pencil || !main) return null;
        return {
          afterText: pencil.left - main.right,
          toEdge: li.getBoundingClientRect().right - pencil.right,
          // The 24rem container rule of style.css.
          narrow: (section?.width ?? 0) <= 24 * rem,
        };
      });
      expect(gap).not.toBeNull();
      expect(gap?.afterText ?? 0).toBeGreaterThanOrEqual(11.5);
      if (gap?.narrow) expect(gap.toEdge).toBeLessThanOrEqual(1);
      else expect(gap?.afterText ?? 99).toBeLessThanOrEqual(14);
      if (width <= 360) expect(gap?.narrow).toBe(true);
    }
  });
}

test("005 C3 feedback: link rows with 200 % text (SC-006)", async ({
  page,
}) => {
  await page.setViewportSize({ width: 800, height: 900 });
  await openReviewLead(page);
  await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
  await expectLinkRows(page, false, "links with 200 % text");
});

test("005 C3 feedback: an empty fixed link says so and offers the pencil (FR-002, FR-003)", async ({
  page,
}) => {
  await openReviewLead(page);
  const row = await editReviewSection(page, "Website des Unternehmens");
  await row.getByLabel("Website des Unternehmens").fill("");
  await saveReviewSection(row);
  const links = region(page, "Links");
  const empty = links
    .getByRole("listitem")
    .filter({ hasText: "Website des Unternehmens" });
  await expect(empty).toContainText("nicht angegeben");
  await expect(empty.getByRole("link")).toHaveCount(0);
  const pencil = empty.getByRole("button", {
    name: "Hinzufügen: Website des Unternehmens",
  });
  await expect(pencil).toBeFocused();
  await expectNoSeriousViolations(page, "links with an empty fixed link");
});

test("005 review S1: a long host breaks under the label instead of being cut", async ({
  page,
}) => {
  const long = `https://ein-sehr-langer-hostname-der-ausbildung-${"x".repeat(40)}.example.org/stellen`;
  await openReviewLead(page);
  const row = await editReviewSection(page, "Website des Unternehmens");
  await row.getByLabel("Website des Unternehmens").fill(long);
  await saveReviewSection(row);
  for (const width of [1280, 800, 360]) {
    await page.setViewportSize({ width, height: 900 });
    await expectLinkRows(page, false, `long host at ${width} px`);
  }
});
