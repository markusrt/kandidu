import { FileError } from "../files/errors";
import { pdfEngineSupport } from "../files/pdfSupport";

// The PDF engine needs a cross-origin isolated page (ADR 012). Where the host
// cannot send the headers, public/coi-sw.js adds them; it takes effect after
// one reload, which the person starts deliberately.

export type PdfAvailability = "ready" | "needs-reload" | "unsupported";

export function pdfAvailability(): PdfAvailability {
  const support = pdfEngineSupport();
  if (support !== "needs-isolation") return support;
  // Already controlled but still not isolated: the browser ignores the
  // headers (e.g. a private window), so a reload would not help.
  return navigator.serviceWorker.controller ? "unsupported" : "needs-reload";
}

/** Registers the isolation service worker, then reloads the page. */
export async function enablePdfEngine(): Promise<void> {
  const scope = import.meta.env.BASE_URL;
  try {
    await navigator.serviceWorker.register(`${scope}coi-sw.js`, { scope });
    await navigator.serviceWorker.ready;
  } catch {
    // E.g. a profile that blocks storage for service workers.
    throw new FileError("pdf-engine-unsupported");
  }
  window.location.reload();
}
