import { describe, expect, it } from "vitest";
import { type SetupInput, setupItems } from "./setup";

const NOTHING: SetupInput = {
  hasProfile: false,
  cvUploaded: false,
  ownCv: false,
  ownCover: false,
  canGenerate: true,
};

const states = (input: SetupInput) =>
  Object.fromEntries(
    setupItems(input).items.map((item) => [
      item.key,
      `${item.state}/${item.source ?? "-"}`,
    ]),
  );

describe("setupItems (008 US2, SC-002)", () => {
  it("nothing set up: profile and CV open, demo cover letter only recommended", () => {
    expect(states(NOTHING)).toEqual({
      profile: "open/-",
      cv: "open/demo",
      coverLetter: "recommended/demo",
    });
    expect(setupItems(NOTHING).requiredDone).toBe(false);
  });

  it("profile only: the demo CV still does not count (FR-006)", () => {
    const input = { ...NOTHING, hasProfile: true };
    expect(states(input).cv).toBe("open/demo");
    expect(setupItems(input).requiredDone).toBe(false);
  });

  it("own CV template without a PDF counts where the browser can generate (FR-005)", () => {
    const input = { ...NOTHING, hasProfile: true, ownCv: true };
    expect(states(input).cv).toBe("done/own");
    expect(setupItems(input).requiredDone).toBe(true);
  });

  it("an own CV template does not count in a browser that cannot generate", () => {
    const input = {
      ...NOTHING,
      hasProfile: true,
      ownCv: true,
      canGenerate: false,
    };
    expect(states(input).cv).toBe("open/none");
    expect(setupItems(input).requiredDone).toBe(false);
  });

  it("demo templates with an uploaded CV PDF: done; the recommended cover letter never blocks", () => {
    const input = { ...NOTHING, hasProfile: true, cvUploaded: true };
    expect(states(input)).toEqual({
      profile: "done/-",
      cv: "done/upload",
      coverLetter: "recommended/demo",
    });
    expect(setupItems(input).requiredDone).toBe(true);
  });

  it("an own cover letter template cannot help where the browser cannot generate", () => {
    expect(
      states({ ...NOTHING, ownCover: true, canGenerate: false }).coverLetter,
    ).toBe("recommended/none");
  });

  it("an own cover letter template is done", () => {
    expect(states({ ...NOTHING, ownCover: true }).coverLetter).toBe("done/own");
  });
});
