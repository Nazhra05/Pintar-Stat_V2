const CACHE_NAME = "pintar-stat-v4-offline";
// Only the public page: agent pages need a session and are cached when the agent visits them.
const CORE_SHELL_URLS = ["/"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.allSettled(
          CORE_SHELL_URLS.map(async (url) => {
            try {
              const response = await fetch(url, { cache: "no-store" });
              if (response && response.ok) {
                await cache.put(url, response.clone());
              }
            } catch {
              // Non-fatal in dev mode or partial offline install
            }
          })
        )
      )
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") return;
  if (url.origin !== self.location.origin) return;
  if (
    url.pathname.startsWith("/_next/webpack-hmr") ||
    url.pathname.startsWith("/api/")
  ) {
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE_NAME);
        try {
          const response = await fetch(request);
          if (response && response.status === 200) {
            await cache.put(url.pathname, response.clone());
          }
          return response;
        } catch {
          const cached =
            (await cache.match(url.pathname)) || (await cache.match("/"));
          return (
            cached ||
            new Response("Offline", {
              status: 503,
              statusText: "Service Unavailable",
              headers: { "Content-Type": "text/plain; charset=utf-8" },
            })
          );
        }
      })()
    );
    return;
  }

  const isStaticAsset =
    url.pathname.startsWith("/_next/static/") ||
    url.pathname === "/manifest.webmanifest" ||
    /\.(?:css|js|mjs|woff2?|ttf|otf|svg|png|webp|ico|json)$/i.test(
      url.pathname
    );

  if (!isStaticAsset) return;

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(request);

      const refreshPromise = fetch(request)
        .then(async (response) => {
          if (response && response.ok) {
            await cache.put(request, response.clone());
          }
          return response;
        })
        .catch(() => null);

      if (cached) {
        event.waitUntil(refreshPromise);
        return cached;
      }

      const fresh = await refreshPromise;
      if (fresh) return fresh;

      return new Response("", { status: 504, statusText: "Gateway Timeout" });
    })()
  );
});
