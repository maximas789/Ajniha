import { getTranslations } from "next-intl/server";
import { Logo } from "@/components/brand/logo";
import { Link } from "@/i18n/navigation";

/**
 * Name, year, and the honesty line.
 *
 * **Only links that exist.** F16 shipped no footer navigation at all, because
 * every candidate — Docs, Privacy, Terms — belonged to a feature that had not
 * been built. A footer link to a 404 is worse than a footer without one, and
 * "add it now, wire it later" is how a dead link ships.
 *
 * **F26 added the first one**, because `/docs` existed and was public. **F27b
 * adds Privacy and Terms** on the same rule — both routes resolve in both
 * locales, so the links go in now and not before.
 */
export async function SiteFooter() {
  const t = await getTranslations("landing");
  const tCommon = await getTranslations("common");
  const tDocs = await getTranslations("docs");
  const tLegal = await getTranslations("legal");

  /**
   * A fixed year, not `new Date()`. A year that changes at midnight on 1
   * January makes every prerendered page stale and, worse, makes a page's
   * output depend on when it was rendered — which is untestable by definition.
   * F30 revisits this if it ever matters.
   */
  const tNav = await getTranslations("nav");

  const links = [
    { href: "/zones", label: tNav("map") },
    { href: "/how-it-works", label: tNav("howItWorks") },
    { href: "/remote-id", label: t("cardCodeShort") },
    { href: "/docs", label: tDocs("title") },
    { href: "/privacy", label: tLegal("privacy") },
    { href: "/terms", label: tLegal("terms") },
  ];

  return (
    <footer className="bg-card border-t">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <Logo latin={t("wordmarkLatin")} />
          {/**
           * `gap`, never a `·` typed between the items: a hand-typed separator
           * is read aloud by a screen reader and lands on the wrong side of the
           * line under RTL.
           */}
          <nav aria-label={tCommon("footerNavLabel")}>
            <ul className="flex flex-wrap gap-x-6 gap-y-3 text-sm">
              {links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-muted-foreground hover:text-foreground underline-offset-4 hover:underline"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="text-muted-foreground flex flex-col gap-1 border-t pt-6 text-sm">
          <p>{t("footerLine")}</p>
          <p>{tCommon("proposalNotice")}</p>
        </div>
      </div>
    </footer>
  );
}
