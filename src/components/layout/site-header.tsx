import { getTranslations } from "next-intl/server";
import { locale as localeParam } from "next/root-params";
import { Logo } from "@/components/brand/logo";
import { AppHeader } from "@/components/layout/app-header";
import { PublicMenu } from "@/components/layout/public-menu";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { ButtonLink } from "@/components/ui/button-link";
import { Link } from "@/i18n/navigation";
import { getSession } from "@/lib/auth-guards";
import { toLocale } from "@/lib/locale";

/**
 * The public front door's header.
 *
 * **Not a layout.** The auth pages have their own frame, and the scan page is a
 * field inspector's surface rather than a marketing one, so putting this in
 * `(public)/layout.tsx` would push a product header onto both. The public pages
 * compose it instead.
 *
 * **Signed in, it is the app's own bar.** A pilot who opens the map or a guide
 * keeps the menu they had a moment ago instead of being shown a stranger's.
 */
export async function SiteHeader({ signedIn }: { signedIn: boolean }) {
  const session = signedIn ? await getSession() : null;
  if (session) {
    return (
      <AppHeader session={session} locale={toLocale(await localeParam())} />
    );
  }

  const t = await getTranslations("landing");
  const tNav = await getTranslations("nav");
  const tDocs = await getTranslations("docs");

  const links = [
    { href: "/zones", label: tNav("map") },
    { href: "/how-it-works", label: tNav("howItWorks") },
    { href: "/remote-id", label: t("cardCodeShort") },
    { href: "/docs", label: tDocs("title") },
  ];

  return (
    <header className="bg-card sticky top-0 z-40 border-b">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-6 px-4 sm:px-6">
        <Link href="/" className="rounded-lg">
          <Logo latin={t("wordmarkLatin")} />
        </Link>

        <nav aria-label={tNav("mainMenu")} className="hidden md:block">
          <ul className="flex items-center gap-1">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-muted-foreground hover:bg-muted hover:text-foreground flex h-10 items-center rounded-lg px-3 text-sm transition-colors"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ms-auto flex items-center gap-1 sm:gap-2">
          <LocaleSwitcher />
          <ButtonLink variant="ghost" href="/sign-in" className="px-3">
            {tNav("signIn")}
          </ButtonLink>
          <ButtonLink href="/sign-up" className="hidden sm:inline-flex">
            {t("ctaRegister")}
          </ButtonLink>
          <PublicMenu links={links} />
        </div>
      </div>
    </header>
  );
}
