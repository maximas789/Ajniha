import type { Metadata } from "next";
import { locale as localeParam } from "next/root-params";
import { AppHeader } from "@/components/layout/app-header";
import { PRIVATE_ROBOTS } from "@/lib/site/metadata";
import { requireUser } from "@/lib/auth-guards";
import { toLocale } from "@/lib/locale";

/**
 * The signed-in boundary.
 *
 * `src/proxy.ts` may have redirected already, but that check reads only whether
 * a cookie exists. **This** is what actually decides — and every server action
 * under here calls a guard of its own, because an action is reachable without
 * this layout ever rendering.
 *
 * The bar itself is `AppHeader`, shared with the review pages and with the
 * public pages when somebody is signed in.
 */
/**
 * **Never indexed**, set once for the whole route group rather than once per
 * page: metadata merges field by field, so a page underneath that sets only its
 * own `title` still inherits this. Fifteen pages each repeating a `robots` block is
 * fifteen places for one to go missing, and the one that went missing would be
 * indexed with nothing failing.
 *
 * `robots.txt` disallows these paths as well. Neither control is sufficient
 * alone — a disallowed page is never fetched, so its `noindex` is never read,
 * and a URL a search engine already knows can sit in an index behind a
 * `Disallow` indefinitely.
 *
 * **This is not the security boundary.** The guard below is. This stops the app
 * appearing in a search result; it stops nobody from typing the URL.
 */
export const metadata: Metadata = { robots: PRIVATE_ROBOTS };

export default async function AppLayout({ children }: LayoutProps<"/[locale]">) {
  const locale = toLocale(await localeParam());
  const session = await requireUser(locale);

  return (
    <div className="flex flex-1 flex-col">
      <AppHeader session={session} locale={locale} />
      {children}
    </div>
  );
}
