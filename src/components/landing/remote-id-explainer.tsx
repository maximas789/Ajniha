import { ArrowDown, ArrowRight, Check, X } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { ButtonLink } from "@/components/ui/button-link";
import { DEMO_CARD_CODE } from "@/lib/landing/demo-card";

/**
 * The swap, drawn as the one form field it comes down to: a serial number a
 * self-built aircraft cannot supply, and the Remote ID that takes its place.
 *
 * The card with the scannable QR is in the hero. This section is the argument
 * for it, and the code shown is the same reserved one, which can never be
 * issued to a real aircraft.
 */
export async function RemoteIdExplainer() {
  const t = await getTranslations("landing");

  return (
    <section className="flex flex-col gap-10">
      <div className="flex max-w-3xl flex-col gap-4">
        <h2 className="text-3xl font-semibold text-balance">
          {t("remoteIdTitle")}
        </h2>
        <p className="text-muted-foreground text-lg text-pretty">
          {t("remoteIdBody")}
        </p>
      </div>

      <div className="grid items-center gap-4 md:grid-cols-[1fr_auto_1fr]">
        <figure className="bg-card flex h-full flex-col gap-4 rounded-2xl border p-6">
          <figcaption className="text-muted-foreground text-sm font-medium">
            {t("swap.today")}
          </figcaption>
          <div className="flex flex-col gap-2">
            <span className="text-sm">{t("swap.serialLabel")}</span>
            <span className="border-destructive/50 text-muted-foreground flex min-h-12 items-center rounded-lg border border-dashed px-4">
              {t("swap.serialEmpty")}
            </span>
          </div>
          <p className="flex items-start gap-2 text-sm">
            <X aria-hidden className="text-destructive mt-1 size-4 shrink-0" />
            {t("swap.todayResult")}
          </p>
        </figure>

        <span className="bg-ink text-ink-foreground mx-auto flex size-12 items-center justify-center rounded-full">
          <ArrowDown aria-hidden className="size-5 md:hidden" />
          <ArrowRight aria-hidden className="rtl-flip hidden size-5 md:block" />
        </span>

        <figure className="bg-card border-primary flex h-full flex-col gap-4 rounded-2xl border-2 p-6">
          <figcaption className="text-primary text-sm font-medium">
            {t("swap.ajniha")}
          </figcaption>
          <div className="flex flex-col gap-2">
            <span className="text-sm">{t("cardCodeLabel")}</span>
            <span
              dir="ltr"
              className="bg-accent text-accent-foreground flex min-h-12 items-center justify-center rounded-lg px-4 font-mono text-lg font-semibold"
            >
              {DEMO_CARD_CODE}
            </span>
          </div>
          <p className="flex items-start gap-2 text-sm">
            <Check aria-hidden className="text-success mt-1 size-4 shrink-0" />
            {t("swap.ajnihaResult")}
          </p>
        </figure>
      </div>

      <div className="flex flex-col items-start gap-5 md:flex-row md:items-center md:justify-between">
        <p className="max-w-2xl text-pretty">{t("accountabilityBody")}</p>
        {/* The argument this section states in two sentences is made properly,
            with the regulations quoted, on /remote-id. */}
        <ButtonLink variant="outline" href="/remote-id">
          {t("remoteIdCta")}
        </ButtonLink>
      </div>
    </section>
  );
}
