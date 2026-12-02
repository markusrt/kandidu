import { describe, expect, it } from "vitest";
import { documentSource } from "./documents";

describe("documentSource (008 FR-018)", () => {
  it("prefers an upload over any template, even without the engine", () => {
    for (const ownTemplate of [true, false]) {
      for (const canGenerate of [true, false]) {
        expect(
          documentSource({ uploaded: true, ownTemplate, canGenerate }),
        ).toBe("upload");
      }
    }
  });

  it("uses the own template before the demo when the browser can generate", () => {
    expect(
      documentSource({ uploaded: false, ownTemplate: true, canGenerate: true }),
    ).toBe("own");
    expect(
      documentSource({
        uploaded: false,
        ownTemplate: false,
        canGenerate: true,
      }),
    ).toBe("demo");
  });

  it("has no source without upload in a browser that cannot generate", () => {
    expect(
      documentSource({
        uploaded: false,
        ownTemplate: true,
        canGenerate: false,
      }),
    ).toBe("none");
    expect(
      documentSource({
        uploaded: false,
        ownTemplate: false,
        canGenerate: false,
      }),
    ).toBe("none");
  });
});
