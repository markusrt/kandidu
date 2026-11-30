import { FileError } from "./errors";
import { pdfEngineSupport } from "./pdfSupport";

// In-browser DOCX→PDF with LibreOffice WebAssembly (ADR 012, contract
// specs/003-pdf-generation/contracts/pdf-converter.md). The engine runs in
// public/office/worker.js; this module owns that worker: it starts it on the
// first conversion, runs one job at a time, and maps failures to codes.

export type ConvertProgress =
  | { readonly phase: "loading"; readonly percent: number }
  | { readonly phase: "converting" };

/** The part of `Worker` the engine uses; tests pass a fake. */
export interface EngineWorker {
  onmessage: ((event: MessageEvent) => void) | null;
  onerror: ((event: ErrorEvent) => void) | null;
  postMessage(message: unknown, transfer?: Transferable[]): void;
  terminate(): void;
}

export interface PdfEngineOptions {
  readonly createWorker: () => EngineWorker;
  /** Engine download and start; slow networks need minutes for ~30 MB. */
  readonly loadTimeoutMs?: number;
  readonly convertTimeoutMs?: number;
}

type WorkerMessage =
  | { type: "ready" }
  | { type: "progress"; percent: number }
  | { type: "fatal"; reason: "unsupported" | "load" }
  | { type: "result"; id: string; ok: true; pdf: ArrayBuffer }
  | { type: "result"; id: string; ok: false };

interface Running {
  worker: EngineWorker;
  ready: Promise<void>;
  /** Called for every message after start; replaced per job. */
  listen: (message: WorkerMessage) => void;
  /** Rejects whatever currently waits on this worker. */
  fail: (error: FileError) => void;
}

export function createPdfEngine(options: PdfEngineOptions) {
  const loadTimeoutMs = options.loadTimeoutMs ?? 5 * 60_000;
  const convertTimeoutMs = options.convertTimeoutMs ?? 60_000;
  let running: Running | undefined;
  let queue: Promise<unknown> = Promise.resolve();
  let nextId = 0;
  let onLoadProgress: ((progress: ConvertProgress) => void) | undefined;

  function stop(target: Running) {
    target.worker.terminate();
    if (running === target) running = undefined;
  }

  function start(): Running {
    let worker: EngineWorker;
    try {
      worker = options.createWorker();
    } catch {
      throw new FileError("pdf-engine-unsupported");
    }
    // A crash after start belongs to the document, not to loading.
    let started = false;
    let settleReady: { resolve: () => void; reject: (e: FileError) => void };
    const ready = new Promise<void>((resolve, reject) => {
      settleReady = { resolve, reject };
    });
    const current: Running = {
      worker,
      ready,
      listen: () => {},
      fail: (error) => settleReady.reject(error),
    };
    const timer = setTimeout(() => {
      current.fail(new FileError("pdf-engine-load"));
      stop(current);
    }, loadTimeoutMs);
    worker.onmessage = (event) => {
      const message = event.data as WorkerMessage;
      if (message.type === "ready") {
        clearTimeout(timer);
        started = true;
        settleReady.resolve();
      } else if (message.type === "progress") {
        onLoadProgress?.({ phase: "loading", percent: message.percent });
      } else if (message.type === "fatal") {
        clearTimeout(timer);
        current.fail(
          new FileError(
            message.reason === "unsupported"
              ? "pdf-engine-unsupported"
              : started
                ? "pdf-convert-failed"
                : "pdf-engine-load",
          ),
        );
        stop(current);
      } else {
        current.listen(message);
      }
    };
    worker.onerror = () => {
      clearTimeout(timer);
      current.fail(new FileError("pdf-engine-load"));
      stop(current);
    };
    ready.catch(() => {});
    return current;
  }

  async function job(
    docx: Uint8Array,
    onProgress?: (progress: ConvertProgress) => void,
  ): Promise<Uint8Array> {
    const engine = running ?? start();
    running = engine;
    onLoadProgress = onProgress;
    try {
      await engine.ready;
    } finally {
      onLoadProgress = undefined;
    }
    onProgress?.({ phase: "converting" });
    const id = String(++nextId);
    return new Promise<Uint8Array>((resolve, reject) => {
      const timer = setTimeout(() => {
        reject(new FileError("pdf-convert-timeout"));
        stop(engine);
      }, convertTimeoutMs);
      engine.fail = (error) => {
        clearTimeout(timer);
        reject(error);
      };
      engine.listen = (message) => {
        if (message.type !== "result" || message.id !== id) return;
        clearTimeout(timer);
        if (message.ok) resolve(new Uint8Array(message.pdf));
        else reject(new FileError("pdf-convert-failed"));
      };
      const copy = docx.slice();
      engine.worker.postMessage({ type: "convert", id, docx: copy.buffer }, [
        copy.buffer,
      ]);
    });
  }

  return {
    /** Converts a filled DOCX; jobs run one at a time in call order. */
    convert(
      docx: Uint8Array,
      onProgress?: (progress: ConvertProgress) => void,
    ): Promise<Uint8Array> {
      const result = queue.then(() => job(docx, onProgress));
      queue = result.catch(() => {});
      return result;
    },
  };
}

let shared: ReturnType<typeof createPdfEngine> | undefined;

/** The page's engine, served from `<base>office/worker.js`. */
export function convertDocxToPdf(
  docx: Uint8Array,
  onProgress?: (progress: ConvertProgress) => void,
): Promise<Uint8Array> {
  if (pdfEngineSupport() !== "ready") {
    return Promise.reject(new FileError("pdf-engine-unsupported"));
  }
  shared ??= createPdfEngine({
    createWorker: () =>
      new Worker(`${import.meta.env.BASE_URL}office/worker.js`),
  });
  return shared.convert(docx, onProgress);
}
