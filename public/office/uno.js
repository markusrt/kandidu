// Runs inside LibreOffice's main thread (loaded through Module.uno_scripts,
// ADR 012). Opens a DOCX hidden, without macros or link updates, and stores
// it with the Writer PDF export filter, using LibreOffice's UNO API.

Module.uno_init
  .then(() => {
    const css = Module.uno.com.sun.star;
    const port = Module.uno_mainPort;
    // Held for the worker's lifetime, so Embind never collects them.
    const context = Module.getUnoComponentContext();
    const desktop = css.frame.Desktop.create(context);
    const loader = css.frame.XComponentLoader.query(desktop);
    self.kandiduUno = { context, desktop, loader };
    const types = {
      boolean: Module.uno_Type.Boolean(),
      long: Module.uno_Type.Long(),
      string: Module.uno_Type.String(),
    };

    function properties(entries, owned) {
      const values = entries.map(([name, value]) => {
        const type =
          typeof value === "boolean"
            ? types.boolean
            : typeof value === "number"
              ? types.long
              : types.string;
        const any = new Module.uno_Any(type, value);
        owned.push(any);
        return {
          Name: name,
          Handle: 0,
          Value: any,
          State: css.beans.PropertyState.DIRECT_VALUE,
        };
      });
      const sequence = new Module.uno_Sequence_com$sun$star$beans$PropertyValue(
        values,
      );
      owned.push(sequence);
      return sequence;
    }

    function convert(inUrl, outUrl) {
      const owned = [];
      let document = null;
      try {
        document = loader.loadComponentFromURL(
          inUrl,
          "_blank",
          0,
          properties(
            [
              ["Hidden", true],
              ["MacroExecutionMode", 0],
              ["UpdateDocMode", 0],
            ],
            owned,
          ),
        );
        if (!document) throw new Error("document did not open");
        const storable = css.frame.XStorable.query(document);
        owned.push(storable);
        storable.storeToURL(
          outUrl,
          properties(
            [
              ["FilterName", "writer_pdf_Export"],
              ["Overwrite", true],
            ],
            owned,
          ),
        );
      } finally {
        if (document) {
          const closeable = css.util.XCloseable.query(document);
          try {
            if (closeable) closeable.close(true);
            else document.dispose();
          } catch {}
          closeable?.delete();
          owned.push(document);
        }
        for (const handle of owned) {
          try {
            handle.delete();
          } catch {}
        }
      }
    }

    port.onmessage = (event) => {
      const { id, inUrl, outUrl } = event.data;
      try {
        convert(inUrl, outUrl);
        port.postMessage({ id, ok: true });
      } catch (error) {
        port.postMessage({
          id,
          ok: false,
          error: String(error?.message ?? error),
        });
      }
    };
    port.postMessage({ ready: true });
  })
  .catch((error) => {
    Module.uno_mainPort?.postMessage({
      fatal: String(error?.message ?? error),
    });
  });
