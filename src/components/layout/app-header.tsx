import { Settings } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { Logo } from "@/components/brand/logo";
import { HeaderNav, MobileTabs } from "@/components/layout/app-nav";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { NotificationBell } from "@/components/notifications/notification-bell";
import { ButtonLink } from "@/components/ui/button-link";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/lib/locale";
import { isReviewer, type Session } from "@/lib/session";

/**
 * The bar a signed-in person sees **everywhere**: the pilot pages, the review
 * pages, and the public pages they wander on to. One menu that never vanishes.
 * Before this, the review pages had no way back and `/drones` could only be
 * reached through the dashboard.
 *
 * The four controls at the end are icons with a spoken name, which is what lets
 * them all fit beside the logo at 375 px without wrapping. Sign-out is one of
 * them on purpose: it must never be behind a menu nobody opens.
 */
export async function AppHeader({
  session,
  locale,
}: {
  session: Session;
  locale: Locale;
}) {
  const t = await getTranslations("nav");
  const tLanding = await getTranslations("landing");
  const staff = isReviewer(session);

  return (
    <>
      <header className="bg-card sticky top-0 z-40 border-b">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-6 px-4 sm:px-6">
          <Link href="/dashboard" className="rounded-lg">
            <Logo latin={tLanding("wordmarkLatin")} />
          </Link>

          <HeaderNav staff={staff} />

          <div className="ms-auto flex items-center gap-0.5">
            <LocaleSwitcher />
            <NotificationBell session={session} locale={locale} />
            <ButtonLink
              href="/settings"
              size="icon"
              variant="ghost"
              aria-label={t("settings")}
              title={t("settings")}
            >
              <Settings aria-hidden />
            </ButtonLink>
            <SignOutButton />
          </div>
        </div>
      </header>

      <MobileTabs staff={staff} />
    </>
  );
}
