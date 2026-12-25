import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { ZoneBackdrop } from "@/components/airspace/zone-drawing";
import { DemoCard } from "@/components/landing/demo-card";
import { ButtonLink } from "@/components/ui/button-link";
import { listActiveZones } from "@/lib/data/zone";
import type { Locale } from "@/lib/locale";
import type { Session } from "@/lib/session";

/**
 * The gap in one sentence, the thing that closes it, and one button.
 *
 * **The eyebrow says what this is before anything else does.** A page that
 * looks like a civil aviation authority's and does not say "proposed" is the
 * one thing here that could cause real trouble, so the claim is the first line
 * on the page rather than a footnote under it.
 *
 * **The picture is the product.** The card carries a QR that really scans, and
 * the shapes behind it are the seeded Riyadh zones, drawn from the same rows a
 * pilot is judged against. Neither is an illustration of something else.
 */
export async function Hero({
  session,
  locale,
}: {
  session: Session | null;
  locale: Locale;
}) {
  const t = await getTranslations("landing");
  const zones = await listActiveZones(session);

  return (
    <section className="bg-ink text-ink-foreground relative isolate overflow-hidden">
      <ZoneBackdrop
        zones={zones}
        className="pointer-events-none absolute inset-y-0 end-0 -z-10 h-full w-full opacity-25 lg:w-2/3 lg:opacity-60"
      />

      <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.15fr_1fr] lg:py-28">
        <div className="flex flex-col items-start gap-6">
          <p className="border-ink-border text-sand rounded-full border px-3 py-1 text-sm font-medium">
            {t("eyebrow")}
          </p>

          {/* The looser leading is for Arabic: at this size the default clips
              the marks of one line against the next. */}
          <h1 className="text-4xl leading-[1.35] font-semibold text-balance sm:text-5xl sm:leading-[1.3] ltr:leading-[1.12] ltr:tracking-tight">
            {t("heroTitle")}
          </h1>

          <p className="text-ink-muted max-w-xl text-lg text-pretty">
            {t("heroSubtitle")}
          </p>

          <div className="flex flex-wrap items-center gap-3">
            {/**
             * Signed in, "register your drone" means the wizard; signed out it
             * means make an account first. Sending a signed-in pilot to sign-up
             * is the front door forgetting who they are.
             */}
            <ButtonLink
              size="lg"
              variant="sand"
              href={session ? "/drones/new" : "/sign-up"}
            >
              {t("ctaRegister")}
              <ArrowRight aria-hidden className="rtl-flip" />
            </ButtonLink>
            <ButtonLink size="lg" variant="ink-outline" href="/zones">
              {t("ctaExploreMap")}
            </ButtonLink>
          </div>
        </div>

        <DemoCard locale={locale} />
      </div>
    </section>
  );
}
