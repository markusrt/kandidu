import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FileError } from "./errors";
import { createPdfEngine, type EngineWorker } from "./officePdf";

// A scripted stand-in for public/office/worker.js.
class FakeWorker implements EngineWorker {
  onmessage: ((event: MessageEvent) => void) | null = null;
  onerror: ((event: ErrorEvent) => void) | null = null;
  readonly jobs: { id: string; docx: Uint8Array }[] = [];
  terminated = false;

  postMessage(message: unknown): void {
    const { id, docx } = message as { id: string; docx: ArrayBuffer };
    this.jobs.push({ id, docx: new Uint8Array(docx) });
  }

  terminate(): void {
    this.terminated = true;
  }

  send(data: unknown): void {
    this.onmessage?.({ data } as MessageEvent);
  }

  answer(index: number, ok = true): void {
    const job = this.jobs[index];
    if (!job) throw new Error(`no job ${index}`);
    this.send(
      ok
        ? {
            type: "result",
            id: job.id,
            ok: true,
            pdf: Uint8Array.of(...job.docx, 0xff).buffer,
          }
        : { type: "result", id: job.id, ok: false },
    );
  }
}

/** Lets queued promise callbacks run (works with fake timers too). */
async function settle(): Promise<void> {
  for (let i = 0; i < 20; i++) await Promise.resolve();
}

async function codeOf(promise: Promise<unknown>): Promise<string> {
  try {
    await promise;
  } catch (error) {
    expect(error).toBeInstanceOf(FileError);
    return (error as FileError).code;
  }
  throw new Error("expected a rejection");
}

describe("createPdfEngine", () => {
  let workers: FakeWorker[];
  const engine = (options = {}) =>
    createPdfEngine({
      createWorker: () => {
        const worker = new FakeWorker();
        workers.push(worker);
        return worker;
      },
      ...options,
    });

  beforeEach(() => {
    workers = [];
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("starts one worker, waits for ready and returns that job's PDF", async () => {
    const pdfs = engine();
    const progress: unknown[] = [];
    const result = pdfs.convert(Uint8Array.of(1, 2), (p) => progress.push(p));
    await settle();
    const worker = workers[0] as FakeWorker;
    worker.send({ type: "progress", percent: 40 });
    worker.send({ type: "ready" });
    await settle();
    worker.answer(0);
    expect(await result).toEqual(Uint8Array.of(1, 2, 0xff));
    expect(progress).toEqual([
      { phase: "loading", percent: 40 },
      { phase: "converting" },
    ]);
    expect(workers).toHaveLength(1);
  });

  it("runs jobs one at a time in call order on the same worker", async () => {
    const pdfs = engine();
    const first = pdfs.convert(Uint8Array.of(1));
    const second = pdfs.convert(Uint8Array.of(2));
    await settle();
    const worker = workers[0] as FakeWorker;
    worker.send({ type: "ready" });
    await settle();
    // The second job waits until the first has its answer.
    expect(worker.jobs.map((job) => [...job.docx])).toEqual([[1]]);
    worker.answer(0);
    await settle();
    expect(worker.jobs.map((job) => [...job.docx])).toEqual([[1], [2]]);
    worker.answer(1);
    expect(await first).toEqual(Uint8Array.of(1, 0xff));
    expect(await second).toEqual(Uint8Array.of(2, 0xff));
    expect(workers).toHaveLength(1);
  });

  it("does not detach the caller's bytes", async () => {
    const pdfs = engine();
    const docx = Uint8Array.of(7, 8, 9);
    const result = pdfs.convert(docx);
    await settle();
    (workers[0] as FakeWorker).send({ type: "ready" });
    await settle();
    (workers[0] as FakeWorker).answer(0);
    await result;
    expect(docx).toEqual(Uint8Array.of(7, 8, 9));
  });

  it.each([
    ["unsupported", "pdf-engine-unsupported"],
    ["load", "pdf-engine-load"],
  ])(
    "maps fatal %s to %s and starts a fresh worker next time",
    async (reason, code) => {
      const pdfs = engine();
      const failed = pdfs.convert(Uint8Array.of(1));
      await settle();
      (workers[0] as FakeWorker).send({ type: "fatal", reason });
      expect(await codeOf(failed)).toBe(code);
      expect((workers[0] as FakeWorker).terminated).toBe(true);

      const retry = pdfs.convert(Uint8Array.of(2));
      await settle();
      const fresh = workers[1] as FakeWorker;
      fresh.send({ type: "ready" });
      await settle();
      fresh.answer(0);
      expect(await retry).toEqual(Uint8Array.of(2, 0xff));
    },
  );

  it("maps a worker that cannot be created to pdf-engine-unsupported", async () => {
    const pdfs = createPdfEngine({
      createWorker: () => {
        throw new DOMException("blocked", "SecurityError");
      },
    });
    expect(await codeOf(pdfs.convert(Uint8Array.of(1)))).toBe(
      "pdf-engine-unsupported",
    );
  });

  it("maps a worker script error before ready to pdf-engine-load", async () => {
    const pdfs = engine();
    const failed = pdfs.convert(Uint8Array.of(1));
    await settle();
    (workers[0] as FakeWorker).onerror?.({} as ErrorEvent);
    expect(await codeOf(failed)).toBe("pdf-engine-load");
  });

  it("maps a failed conversion to pdf-convert-failed and keeps the worker", async () => {
    const pdfs = engine();
    const failed = pdfs.convert(Uint8Array.of(1));
    await settle();
    const worker = workers[0] as FakeWorker;
    worker.send({ type: "ready" });
    await settle();
    worker.answer(0, false);
    expect(await codeOf(failed)).toBe("pdf-convert-failed");
    expect(worker.terminated).toBe(false);

    const next = pdfs.convert(Uint8Array.of(3));
    await settle();
    worker.answer(1);
    expect(await next).toEqual(Uint8Array.of(3, 0xff));
    expect(workers).toHaveLength(1);
  });

  it("maps a crash during conversion to pdf-convert-failed (the document, not loading)", async () => {
    const pdfs = engine();
    const failed = pdfs.convert(Uint8Array.of(1));
    await settle();
    const worker = workers[0] as FakeWorker;
    worker.send({ type: "ready" });
    await settle();
    worker.send({ type: "fatal", reason: "load" });
    expect(await codeOf(failed)).toBe("pdf-convert-failed");
  });

  it("times out a hanging conversion, discards the worker and restarts", async () => {
    vi.useFakeTimers();
    const pdfs = engine({ convertTimeoutMs: 1000 });
    const failed = pdfs.convert(Uint8Array.of(1));
    const outcome = codeOf(failed);
    await settle();
    const worker = workers[0] as FakeWorker;
    worker.send({ type: "ready" });
    await settle();
    await vi.advanceTimersByTimeAsync(999);
    expect(worker.terminated).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(await outcome).toBe("pdf-convert-timeout");
    expect(worker.terminated).toBe(true);

    const retry = pdfs.convert(Uint8Array.of(2));
    void retry.catch(() => {});
    await settle();
    expect(workers).toHaveLength(2);
  });

  it("times out an engine that never becomes ready", async () => {
    vi.useFakeTimers();
    const pdfs = engine({ loadTimeoutMs: 5000 });
    const outcome = codeOf(pdfs.convert(Uint8Array.of(1)));
    await vi.advanceTimersByTimeAsync(5000);
    expect(await outcome).toBe("pdf-engine-load");
    expect((workers[0] as FakeWorker).terminated).toBe(true);
  });
});
