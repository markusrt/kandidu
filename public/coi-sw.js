// Cross-origin isolation for the PDF engine on hosts that cannot send
// headers, such as GitHub Pages (ADR 012). It only adds COOP/COEP to
// same-origin responses; it caches nothing and changes no content.
// Registered on demand by src/ui/isolation.ts. It never claims open tabs:
// a page counts as isolated only after its own deliberate reload.

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (new URL(request.url).origin !== self.location.origin) return;
  // Chrome rejects this combination for non-same-origin modes; let it pass.
  if (request.cache === "only-if-cached" && request.mode !== "same-origin")
    return;
  event.respondWith(
    fetch(request).then((response) => {
      if (response.status === 0) return response;
      const headers = new Headers(response.headers);
      headers.set("Cross-Origin-Opener-Policy", "same-origin");
      headers.set("Cross-Origin-Embedder-Policy", "require-corp");
      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers,
      });
    }),
  );
});
