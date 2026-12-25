import { Check } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { ButtonLink } from "@/components/ui/button-link";

/**
 * What a pilot sees on day one: three steps, the first of them live.
 *
 * **Not an empty dashboard with placeholder cards.** A brand-new account has no
 * flights, no aircraft and no history, and a grid of empty boxes tells them the
 * product is broken rather than that they have not started. F21's requirement
 * is a "short, purposeful onboarding … with the first step live and the rest
 * shown as upcoming".
 *
 * **Later steps are visibly not-yet, not disabled buttons.** A greyed control
 * invites a click that does nothing; a numbered step with no control reads as
 * a sequence, which is what this is.
 */

export type OnboardingStep = {
  /** Catalogue key under `dashboard.onboarding`. */
  key: string;
  done: boolean;
  /** Present only on the step that is next — exactly one, or none. */
  href?: string;
};

export async function Onboarding({ steps }: { steps: readonly OnboardingStep[] }) {
  const t = await getTranslations("dashboard");

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-semibold">{t("onboardingTitle")}</h2>
        <p className="text-muted-foreground">{t("onboardingIntro")}</p>
      </div>

      <ol className="flex flex-col gap-3">
        {steps.map((step, index) => (
          <li
            key={step.key}
            className={[
              "bg-card flex flex-wrap items-center justify-between gap-x-4 gap-y-3 rounded-2xl border p-5",
              step.href ? "border-primary border-2" : "",
            ].join(" ")}
          >
            <span className="flex items-center gap-4">
              {/**
               * The number is `aria-hidden`: the `<ol>` already announces the
               * position, and a screen reader saying "1. 1. Complete your
               * profile" is the ordered list read twice.
               */}
              <span
                aria-hidden
                className={`flex size-10 shrink-0 items-center justify-center rounded-full font-semibold tabular-nums ${
                  step.href
                    ? "bg-primary text-primary-foreground"
                    : step.done
                      ? "bg-success-surface text-success"
                      : "bg-muted text-muted-foreground"
                }`}
              >
                {step.done ? <Check className="size-5" /> : index + 1}
              </span>
              <span className="flex flex-col">
                <span className={step.done ? "text-muted-foreground" : "font-semibold"}>
                  {t(`onboarding.${step.key}` as never)}
                </span>
                <span className="text-muted-foreground text-sm">
                  {t(`onboardingHint.${step.key}` as never)}
                </span>
              </span>
            </span>

            {step.href ? (
              <ButtonLink href={step.href}>
                {t(`onboardingCta.${step.key}` as never)}
              </ButtonLink>
            ) : null}
          </li>
        ))}
      </ol>
    </section>
  );
}
