import { CalendarCheck, Plane, QrCode, SquarePen } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { ButtonLink } from "@/components/ui/button-link";

/**
 * Four concrete steps — named actions, not adjectives.
 *
 * Each one is something the app actually does today, in the order a pilot meets
 * them. "Book a zone" is here because F13 and F14 exist behind it; nothing on
 * this list is aspirational.
 */
const STEPS = [
  { key: "register", icon: SquarePen },
  { key: "remoteId", icon: QrCode },
  { key: "book", icon: CalendarCheck },
  { key: "fly", icon: Plane },
] as const;

export async function Steps() {
  const t = await getTranslations("landing");

  return (
    <section className="flex flex-col gap-8">
      <h2 className="text-3xl font-semibold">{t("stepsTitle")}</h2>

      <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map(({ key: step, icon: Icon }, index) => (
          <li key={step} className="bg-card flex flex-col gap-3 rounded-2xl border p-6">
            <span aria-hidden className="flex items-center justify-between">
              <span className="bg-accent text-primary flex size-11 items-center justify-center rounded-xl">
                <Icon className="size-5" />
              </span>
              <span className="text-muted-foreground font-mono text-sm">
                {`0${index + 1}`}
              </span>
            </span>
            <h3 className="text-lg font-semibold">{t(`steps.${step}.title`)}</h3>
            <p className="text-muted-foreground text-sm">{t(`steps.${step}.body`)}</p>
          </li>
        ))}
      </ol>

      {/* Four steps is the summary; /how-it-works is the version that answers
          "and then what happens?". Without this link the front door has no
          route to it at all. */}
      <div>
        <ButtonLink variant="outline" href="/how-it-works">
          {t("stepsCta")}
        </ButtonLink>
      </div>
    </section>
  );
}
