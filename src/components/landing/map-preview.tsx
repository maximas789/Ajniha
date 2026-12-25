import { getTranslations } from "next-intl/server";
import { ZoneDrawing } from "@/components/airspace/zone-drawing";
import { ButtonLink } from "@/components/ui/button-link";
import { Disclaimer } from "@/components/layout/disclaimer";
import { getSession } from "@/lib/auth-guards";
import { listActiveZones } from "@/lib/data/zone";
import type { Locale } from "@/lib/locale";

/**
 * The seeded Riyadh airspace on the front door.
 *
 * **Real rows, not an illustration** — `listActiveZones` is the same reader the
 * rest of the app uses, so what the front door shows is what a pilot will
 * actually be judged against. If the seed changes, this changes.
 *
 * The drawing itself lives in `components/airspace/zone-drawing.tsx`, shared
 * with `/zones`, which is the page that carries the hours and the ceilings this
 * one deliberately does not.
 */
export async function MapPreview({ locale }: { locale: Locale }) {
  const t = await getTranslations("landing");
  const session = await getSession();
  const zones = await listActiveZones(session);

  if (zones.length === 0) return null;

  return (
    <section className="grid items-center gap-10 lg:grid-cols-[1fr_1.2fr]">
      <div className="flex flex-col items-start gap-6">
        <h2 className="text-3xl font-semibold text-balance">{t("mapTitle")}</h2>
        <p className="text-muted-foreground text-lg text-pretty">
          {t("mapBody")}
        </p>

        <Disclaimer locale={locale} />

        <ButtonLink href="/zones">{t("mapCta")}</ButtonLink>
      </div>

      <ZoneDrawing zones={zones} locale={locale} />
    </section>
  );
}
