// Kandidu PDF engine worker (ADR 012). A classic dedicated worker that hosts
// LibreOffice compiled to WebAssembly (public/office/lo/, fetched at build
// time). It converts one DOCX at a time to PDF and never touches the network
// except for same-origin GETs of the engine files.
//
// Page → worker: { type: "convert", id, docx: ArrayBuffer }
// Worker → page: { type: "ready" } | { type: "progress", percent }
//   | { type: "result", id, ok: true, pdf: ArrayBuffer }
//   | { type: "result", id, ok: false, reason: "convert" }
//   | { type: "fatal", reason: "unsupported" | "load" }

const base = new URL("./", self.location.href);
const lo = new URL("lo/", base);
let unoPort = null;
const pending = new Map();

function fatal(reason, detail) {
  if (detail) console.warn("[office]", detail);
  self.postMessage({ type: "fatal", reason });
}

if (!self.crossOriginIsolated || typeof SharedArrayBuffer === "undefined") {
  fatal("unsupported", "not cross-origin isolated");
} else {
  // Decoded size of soffice.data for the progress bar. soffice.js reads the
  // same 140 kB file, so this is usually an HTTP-cache hit.
  let packageSize = 0;
  fetch(new URL("soffice.data.js.metadata", lo))
    .then((response) => response.json())
    .then((metadata) => {
      packageSize = Number(metadata.remote_package_size) || 0;
    })
    .catch(() => {});
  self.Module = {
    // Runs inside LibreOffice's main thread once UNO is up.
    uno_scripts: [new URL("uno.js", base).href],
    // pthread workers load a same-origin script (no blob: workers, CSP).
    mainScriptUrlOrBlob: new URL("thread.js", base).href,
    arguments: ["--headless", "--norestore", "--nologo", "--nodefault"],
    locateFile: (path) => new URL(path, lo).href,
    print: () => {},
    printErr: (text) => console.debug("[soffice]", text),
    setStatus: (text) => {
      // Emscripten reports "Downloading data... (loaded/total)". It counts
      // decoded bytes but takes total from Content-Length, which is the
      // compressed size when the host gzips (GitHub Pages: ~351 %). The
      // metadata's package size is the decoded size.
      const match = /\((\d+)\/(\d+)\)/.exec(text || "");
      const total = packageSize || Number(match?.[2]);
      if (match && total > 0) {
        const percent = Math.min(
          100,
          Math.floor((Number(match[1]) / total) * 100),
        );
        self.postMessage({ type: "progress", percent });
      }
    },
    // A refused memory reservation means this device cannot run the engine.
    onAbort: (what) =>
      fatal(
        /memory|RangeError/i.test(String(what)) ? "unsupported" : "load",
        `abort: ${what}`,
      ),
  };

  self.addEventListener("message", (event) => {
    const message = event.data;
    if (message?.type !== "convert") return;
    const dir = `/tmp/kandidu/${message.id}`;
    try {
      FS.mkdirTree(dir);
      FS.writeFile(`${dir}/in.docx`, new Uint8Array(message.docx));
    } catch {
      self.postMessage({
        type: "result",
        id: message.id,
        ok: false,
        reason: "convert",
      });
      return;
    }
    pending.set(message.id, dir);
    unoPort.postMessage({
      id: message.id,
      inUrl: `file://${dir}/in.docx`,
      outUrl: `file://${dir}/out.pdf`,
    });
  });

  try {
    importScripts(new URL("soffice.js", lo).href);
    Module.uno_main.then(
      (port) => {
        unoPort = port;
        unoPort.onmessage = (event) => {
          const reply = event.data;
          if (reply.ready) {
            self.postMessage({ type: "ready" });
            return;
          }
          if (reply.fatal) {
            fatal("load", reply.fatal);
            return;
          }
          const dir = pending.get(reply.id);
          pending.delete(reply.id);
          let pdf = null;
          if (reply.ok) {
            try {
              pdf = FS.readFile(`${dir}/out.pdf`);
            } catch {
              pdf = null;
            }
          }
          for (const name of ["in.docx", "out.pdf"]) {
            try {
              FS.unlink(`${dir}/${name}`);
            } catch {}
          }
          try {
            FS.rmdir(dir);
          } catch {}
          if (pdf) {
            self.postMessage(
              { type: "result", id: reply.id, ok: true, pdf: pdf.buffer },
              [pdf.buffer],
            );
          } else {
            if (reply.error) console.warn("[office]", reply.error);
            self.postMessage({
              type: "result",
              id: reply.id,
              ok: false,
              reason: "convert",
            });
          }
        };
      },
      (error) => fatal("load", String(error)),
    );
  } catch (error) {
    fatal(error instanceof RangeError ? "unsupported" : "load", String(error));
  }
}
