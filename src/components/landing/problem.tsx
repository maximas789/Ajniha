import { getTranslations } from "next-intl/server";

/**
 * The pitch, in three beats, **above any feature list**.
 *
 * A reader who does not yet believe there is a problem has no use for a list of
 * capabilities. The order is the argument: the rule, the aircraft the rule
 * cannot describe, and the consequence for the person flying one.
 */
const BEATS = ["rule", "gap", "consequence"] as const;

export async function Problem() {
  const t = await getTranslations("landing");

  return (
    <section className="flex flex-col gap-8">
      <h2 className="max-w-3xl text-3xl font-semibold text-balance">{t("gapTitle")}</h2>

      <ol className="grid gap-x-10 gap-y-8 md:grid-cols-3">
        {BEATS.map((beat, index) => (
          <li key={beat} className="border-primary flex flex-col gap-2 border-t-2 pt-5">
            {/**
             * The step number is decorative — the list is already ordered, and
             * a screen reader announcing "1" twice is noise. It is also plain
             * Latin text rather than a formatted number, because it is a
             * marker, not a quantity.
             */}
            <span aria-hidden className="text-primary font-mono text-sm font-semibold">
              {`0${index + 1}`}
            </span>
            <h3 className="text-lg font-semibold">{t(`beats.${beat}.title`)}</h3>
            <p className="text-muted-foreground text-pretty">{t(`beats.${beat}.body`)}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
