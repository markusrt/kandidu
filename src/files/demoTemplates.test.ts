import { describe, expect, it, vi } from "vitest";
import { buildDemoTemplate } from "./demoTemplates";
import { inspectTemplate, renderTemplate } from "./docx";
import { docxParagraphTexts } from "./ooxml";

describe("buildDemoTemplate", () => {
  it("builds a valid template with bold segments and styles", () => {
    const bytes = buildDemoTemplate([
      { text: "Lebenslauf", style: "Title" },
      { text: "**Name:** {Vorname} {Nachname}" },
      { text: "" },
    ]);
    expect(inspectTemplate(bytes, "cv")).toEqual({
      ok: true,
      tags: ["Vorname", "Nachname"],
    });
    const out = renderTemplate(bytes, { Vorname: "Erika", Nachname: "M" });
    expect(docxParagraphTexts(out)).toEqual([
      "Lebenslauf",
      "Name: Erika M",
      "",
    ]);
  });

  // A release stores the SHA-256 of the demo bytes (008 research R3).
  it("gives the same bytes at different times and new bytes for new text", () => {
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date(2026, 11, 2, 9, 0, 0));
      const first = buildDemoTemplate([{ text: "{Name}" }]);
      vi.setSystemTime(new Date(2027, 5, 30, 23, 59, 58));
      const later = buildDemoTemplate([{ text: "{Name}" }]);
      expect(later).toEqual(first);
      expect(buildDemoTemplate([{ text: "{Name}!" }])).not.toEqual(first);
    } finally {
      vi.useRealTimers();
    }
  });
});
