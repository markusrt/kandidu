// Whether this page can run the PDF engine (ADR 012). Kept apart from
// officePdf.ts so the UI can ask without loading the converter.

export type PdfEngineSupport = "ready" | "needs-isolation" | "unsupported";

export function pdfEngineSupport(
  scope: {
    crossOriginIsolated?: boolean;
    WebAssembly?: unknown;
    navigator?: { serviceWorker?: unknown };
  } = globalThis,
): PdfEngineSupport {
  if (scope.WebAssembly === undefined) return "unsupported";
  if (scope.crossOriginIsolated) return "ready";
  return scope.navigator?.serviceWorker ? "needs-isolation" : "unsupported";
}
