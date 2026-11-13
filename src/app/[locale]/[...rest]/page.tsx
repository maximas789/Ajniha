import { notFound } from "next/navigation";

/**
 * Catches every URL under a locale that no other route matches.
 *
 * `not-found.tsx` beside the locale layout only renders when something *calls*
 * `notFound()`. An address that matches no route at all — `/ar/anything` —
 * never reaches it and gets Next's built-in English screen instead, because
 * this app's root layout is `[locale]/layout.tsx` and there is no `app/`-level
 * one to hang a root `not-found.tsx` on. This route is the bridge: it matches
 * what nothing else does and hands over to the same translated page.
 *
 * A catch-all is the least specific match, so no real route is affected.
 */
export default function CatchAll() {
  notFound();
}
