// Entry script of LibreOffice's pthread workers (ADR 012). A same-origin file
// instead of a blob: URL, so the CSP needs no blob: workers.

importScripts(new URL("lo/soffice.js", self.location.href).href);
