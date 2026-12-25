"use client";

import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { formatAltitude } from "@/lib/format";
import type { Locale } from "@/lib/locale";
import { cn } from "@/lib/utils";
import type { BookableZone } from "./wizard";

/**
 * The zones as cards, each with the two facts that decide between them: how
 * high you may fly, and whether the answer comes now or from a reviewer. A
 * dropdown of seven names made a pilot choose first and find out after.
 *
 * Real radio inputs underneath, so arrow keys and a screen reader work without
 * anything written for them.
 */
export function ZoneSelect({
  zones,
  selected,
  onSelect,
  locale,
}: {
  zones: readonly BookableZone[];
  selected: string;
  onSelect: (zoneId: string) => void;
  locale: Locale;
}) {
  const t = useTranslations("booking");

  return (
    <fieldset>
      <legend className="sr-only">{t("zone")}</legend>
      <ul className="grid gap-3 sm:grid-cols-2">
        {zones.map((zone) => {
          const isSelected = zone.id === selected;
          const district = locale === "ar" ? zone.districtAr : zone.districtEn;
          return (
            <li key={zone.id}>
              <label
                className={cn(
                  "flex h-full cursor-pointer flex-col gap-3 rounded-xl border p-4 transition-colors",
                  "has-focus-visible:ring-ring/50 has-focus-visible:ring-3",
                  isSelected
                    ? "border-primary bg-accent ring-primary ring-1"
                    : "bg-card hover:border-ring",
                )}
              >
                <input
                  type="radio"
                  name="booking-zone"
                  className="sr-only"
                  value={zone.id}
                  checked={isSelected}
                  onChange={() => onSelect(zone.id)}
                />
                <span className="flex items-start justify-between gap-3">
                  <span className="flex flex-col">
                    <span className="font-semibold">
                      {locale === "ar" ? zone.nameAr : zone.nameEn}
                    </span>
                    {district ? (
                      <span className="text-muted-foreground text-sm">
                        {district}
                      </span>
                    ) : null}
                  </span>
                  {isSelected ? (
                    <Check aria-hidden className="text-primary size-5 shrink-0" />
                  ) : null}
                </span>

                <span className="mt-auto flex flex-wrap gap-2">
                  <Badge variant={zone.autoApprove ? "success" : "warning"}>
                    {zone.autoApprove ? t("zoneInstant") : t("zoneReviewed")}
                  </Badge>
                  {zone.ceilingAglM === null ? null : (
                    <Badge variant="outline">
                      {t("zoneCeiling", {
                        ceiling: formatAltitude(zone.ceilingAglM, locale),
                      })}
                    </Badge>
                  )}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
    </fieldset>
  );
}
