import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Logo } from "@/components/brand/logo";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { ProposalNotice } from "@/components/proposal-notice";
import { Link } from "@/i18n/navigation";
import { PRIVATE_ROBOTS } from "@/lib/site/metadata";

/**
 * The frame every auth page shares. No guard here — these pages are the way
 * *in*, so they must stay reachable signed out.
 */
/**
 * **Never indexed**, set once for the whole route group rather than once per
 * page: metadata merges field by field, so a page underneath that sets only its
 * own `title` still inherits this. Five pages each repeating a `robots` block is
 * five places for one to go missing, and the one that went missing would be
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

export default async function AuthLayout({
  children,
}: LayoutProps<"/[locale]">) {
  const t = await getTranslations("landing");

  return (
    <div className="grid min-h-svh flex-1 lg:grid-cols-[1fr_1.1fr]">
      <main className="mx-auto flex w-full max-w-md flex-col justify-center gap-8 p-6">
        <header className="flex items-center justify-between gap-4">
          <Link href="/" className="rounded-lg">
            <Logo latin={t("wordmarkLatin")} />
          </Link>
          <LocaleSwitcher />
        </header>

        {children}

        {/* Honesty constraint: this is a proposal, and every entry point says so. */}
        <ProposalNotice />
      </main>

      {/* What an account is for, beside the form that makes one. */}
      <aside className="bg-ink text-ink-foreground hidden flex-col justify-center gap-8 p-12 lg:flex xl:p-20">
        <p className="max-w-lg text-3xl leading-relaxed font-semibold text-balance">
          {t("heroTitle")}
        </p>
        <ol className="flex max-w-lg flex-col gap-6">
          {(["register", "remoteId", "book"] as const).map((step, index) => (
            <li key={step} className="flex gap-4">
              <span
                aria-hidden
                className="bg-ink-raised text-sand flex size-9 shrink-0 items-center justify-center rounded-lg font-mono text-sm"
              >
                {index + 1}
              </span>
              <span className="flex flex-col gap-0.5">
                <span className="font-medium">{t(`steps.${step}.title`)}</span>
                <span className="text-ink-muted text-sm">
                  {t(`steps.${step}.body`)}
                </span>
              </span>
            </li>
          ))}
        </ol>
      </aside>
    </div>
  );
}
