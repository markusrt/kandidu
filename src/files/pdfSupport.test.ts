import { describe, expect, it } from "vitest";
import { pdfEngineSupport } from "./pdfSupport";

describe("pdfEngineSupport", () => {
  it("is ready when cross-origin isolated", () => {
    expect(
      pdfEngineSupport({ WebAssembly: {}, crossOriginIsolated: true }),
    ).toBe("ready");
  });

  it("needs isolation when a service worker can provide it", () => {
    expect(
      pdfEngineSupport({
        WebAssembly: {},
        crossOriginIsolated: false,
        navigator: { serviceWorker: {} },
      }),
    ).toBe("needs-isolation");
  });

  it("is unsupported without service workers or WebAssembly", () => {
    expect(
      pdfEngineSupport({
        WebAssembly: {},
        crossOriginIsolated: false,
        navigator: {},
      }),
    ).toBe("unsupported");
    expect(
      pdfEngineSupport({
        crossOriginIsolated: true,
        navigator: { serviceWorker: {} },
      }),
    ).toBe("unsupported");
  });
});
