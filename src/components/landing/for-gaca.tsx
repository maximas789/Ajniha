import { ChartColumn, ClipboardCheck, ScanLine, ScrollText } from "lucide-react";
import { getTranslations } from "next-intl/server";

/**
 * The oversight side of the same system.
 *
 * **Named capabilities, and no claim of adoption.** Every item here describes
 * what the platform offers a regulator — not anything a regulator has said,
 * agreed to, or reviewed. The heading is "for", never "with", and there is no
 * logo, no seal and no quotation.
 */
const ITEMS = [
  { key: "queues", icon: ClipboardCheck },
  { key: "compliance", icon: ChartColumn },
  { key: "lookup", icon: ScanLine },
  { key: "audit", icon: ScrollText },
] as const;

export async function ForGaca() {
  const t = await getTranslations("landing");

  return (
    <section className="bg-ink text-ink-foreground flex flex-col gap-10 rounded-3xl p-6 sm:p-12">
      <div className="flex flex-col gap-2">
        <h2 className="text-3xl font-semibold">{t("forGacaTitle")}</h2>
        <p className="text-ink-muted max-w-2xl text-lg">{t("forGacaBody")}</p>
      </div>

      <ul className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
        {ITEMS.map(({ key: item, icon: Icon }) => (
          <li key={item} className="flex gap-4">
            <span
              aria-hidden
              className="bg-ink-raised text-sand flex size-11 shrink-0 items-center justify-center rounded-xl"
            >
              <Icon className="size-5" />
            </span>
            <div className="flex flex-col gap-1">
              <h3 className="text-lg font-semibold">
                {t(`forGaca.${item}.title`)}
              </h3>
              <p className="text-ink-muted text-pretty">
                {t(`forGaca.${item}.body`)}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
