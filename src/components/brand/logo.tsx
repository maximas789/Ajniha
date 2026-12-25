import { cn } from "@/lib/utils";

/**
 * The mark: a pair of wings over the point they lift from. *Ajniha* is Arabic
 * for wings.
 *
 * It is symmetrical on purpose, so it needs no mirrored version for Arabic, and
 * it borrows nothing from any authority's emblem.
 */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden
      className={cn("size-8 shrink-0", className)}
    >
      <rect width="32" height="32" rx="8" className="fill-ink" />
      <path
        d="M16 19.5C13.4 14.2 9.3 11.2 4.8 10.4c1.3 5.6 5.2 9.6 11.2 9.1Z"
        className="fill-ink-foreground"
      />
      <path
        d="M16 19.5c2.6-5.3 6.7-8.3 11.2-9.1-1.3 5.6-5.2 9.6-11.2 9.1Z"
        className="fill-ink-foreground"
      />
      <circle cx="16" cy="24" r="2" className="fill-sand" />
    </svg>
  );
}

/**
 * Mark and name together. The Arabic name is the product's own name in both
 * locales, not a word to translate; the Latin one sits under it.
 */
export function Logo({
  latin,
  className,
}: {
  latin: string;
  className?: string;
}) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <BrandMark />
      <span className="flex flex-col leading-tight">
        <span lang="ar" className="text-base font-semibold">
          أجنحة
        </span>
        <span className="text-xs opacity-75">{latin}</span>
      </span>
    </span>
  );
}
