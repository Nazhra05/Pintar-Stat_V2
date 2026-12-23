"use client";

import { useTransition } from "react";
import { signOutToLogin } from "@/app/masuk/actions";

// The service worker keeps visited pages for offline use. On a shared office computer the next
// person must not be able to open them, so signing out removes them (files with an extension stay).
async function removeOfflinePages() {
  if (!("caches" in window)) return;
  for (const name of await caches.keys()) {
    const cache = await caches.open(name);
    for (const request of await cache.keys()) {
      const { pathname } = new URL(request.url);
      if (pathname !== "/" && !/\.\w+$/.test(pathname)) await cache.delete(request);
    }
  }
}

export function SignOutButton() {
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      className="au-link"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          await removeOfflinePages();
          await signOutToLogin();
        })
      }
    >
      {pending ? "Keluar…" : "Keluar"}
    </button>
  );
}
