import { useState } from "react";
import { PDF_MIME } from "../files/mime";
import type { ConvertProgress } from "../files/officePdf";
import { downloadBytes } from "./download";
import { loadOfficePdf } from "./files";
import { useMessages } from "./i18n";
import { enablePdfEngine, pdfAvailability } from "./isolation";
import { useApp, useTask } from "./state";

/**
 * Visible progress of a running conversion (FR-006). Screen readers hear the
 * start through the app's one status region; percentages stay visual only.
 */
export function useConvertStatus() {
  const m = useMessages();
  const { announce } = useApp();
  const [status, setStatus] = useState("");
  const onProgress = (progress: ConvertProgress) =>
    setStatus(
      progress.phase === "loading"
        ? m.pdf.loading(progress.percent)
        : m.pdf.converting,
    );
  return {
    status,
    start: () => {
      setStatus(m.pdf.starting);
      announce(m.pdf.starting);
    },
    clear: () => setStatus(""),
    onProgress,
  };
}

/** One-time reload that turns on cross-origin isolation (ADR 012). */
export function PdfEnable({ disabled }: { readonly disabled: boolean }) {
  const m = useMessages();
  const { running, run } = useTask();
  return (
    <>
      <div className="actions">
        <button
          type="button"
          className="secondary"
          disabled={disabled || running}
          onClick={() => void run(enablePdfEngine)}
        >
          {m.pdf.enable}
        </button>
      </div>
      <p className="hint">{m.pdf.enableHint}</p>
    </>
  );
}

/**
 * Downloads a filled DOCX as a PDF generated in this browser (003 FR-001).
 * Where the page first needs cross-origin isolation, it offers the one-time
 * reload; where the browser cannot run the engine, it says so (FR-013).
 */
export function PdfButton({
  docx,
  fileName,
  anyway,
  disabled,
}: {
  readonly docx: () => Promise<Uint8Array>;
  readonly fileName: () => string;
  readonly anyway: boolean;
  readonly disabled: boolean;
}) {
  const m = useMessages();
  const { announce } = useApp();
  const { running, run } = useTask();
  const [availability] = useState(pdfAvailability);
  const convert = useConvertStatus();

  if (availability === "unsupported") {
    return <p className="hint">{m.pdf.unsupported}</p>;
  }
  if (availability === "needs-reload") {
    return <PdfEnable disabled={disabled} />;
  }

  async function download() {
    convert.start();
    const done = await run(async () => {
      const bytes = await docx();
      const { convertDocxToPdf } = await loadOfficePdf();
      const pdf = await convertDocxToPdf(bytes, convert.onProgress);
      downloadBytes(pdf, fileName(), PDF_MIME);
      return true;
    });
    convert.clear();
    if (done) announce(m.pdf.downloaded);
  }

  return (
    <>
      <div className="actions">
        <button
          type="button"
          className="secondary"
          disabled={disabled || running}
          onClick={() => void download()}
        >
          {anyway ? m.pdf.downloadAnyway : m.pdf.download}
        </button>
      </div>
      {convert.status && <p className="hint">{convert.status}</p>}
    </>
  );
}
