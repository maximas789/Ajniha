"use client";

import { Check } from "lucide-react";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/**
 * Where you are in a form, and what is still to come.
 *
 * Not a control: the steps cannot be clicked. Each wizard decides for itself
 * whether a step may be left, and a second way to move would be a way round
 * that check. `label` is the sentence a screen reader hears ("step 2 of 5");
 * the drawing is hidden from it, because reading out five step names before
 * every form is noise.
 */
export function Stepper({
  label,
  steps,
  current,
}: {
  label: string;
  /** Step names, already translated, in order. */
  steps: readonly string[];
  /** 1-based, matching the wizards' own state. */
  current: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const shown = useRef(current);

  // A long step leaves the page scrolled down, and the next one would open
  // halfway through. Not on first render: arriving on a page must not move it.
  useEffect(() => {
    if (shown.current === current) return;
    shown.current = current;
    ref.current?.scrollIntoView({ block: "start" });
  }, [current]);

  return (
    <div ref={ref} className="flex scroll-mt-28 flex-col gap-2">
      <p aria-live="polite" className="text-muted-foreground text-sm sm:sr-only">
        {label}
      </p>
      <ol aria-hidden className="flex gap-1.5 sm:gap-2">
        {steps.map((name, index) => {
          const number = index + 1;
          const done = number < current;
          const active = number === current;
          return (
            <li key={name} className="flex min-w-0 flex-1 flex-col gap-2">
              <span
                className={cn(
                  "h-1.5 rounded-full transition-colors",
                  done || active ? "bg-primary" : "bg-input/60",
                )}
              />
              <span
                className={cn(
                  "hidden items-center gap-1 text-xs sm:flex",
                  active
                    ? "text-foreground font-semibold"
                    : "text-muted-foreground",
                )}
              >
                {done ? (
                  <Check className="text-primary size-3.5 shrink-0" />
                ) : null}
                <span className="truncate">{name}</span>
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
