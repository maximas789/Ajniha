"use client";

import {
  CalendarDays,
  ClipboardCheck,
  LayoutDashboard,
  Map as MapIcon,
  Plane,
  type LucideIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/**
 * The signed-in menu: a row in the header on a wide screen, a bar of tabs at
 * the thumb on a phone. **One list, two shapes**, so a page added here cannot
 * turn up in one and be missing from the other.
 *
 * The review tab is drawn only for staff. That is tidiness, not security: the
 * admin layout and every admin action run their own guard.
 */
type Item = {
  href: string;
  key: "dashboard" | "drones" | "bookings" | "map" | "review";
  icon: LucideIcon;
  /** Path prefix that lights this item up. */
  match: string;
};

const PILOT_ITEMS: readonly Item[] = [
  { href: "/dashboard", key: "dashboard", icon: LayoutDashboard, match: "/dashboard" },
  { href: "/drones", key: "drones", icon: Plane, match: "/drones" },
  { href: "/bookings", key: "bookings", icon: CalendarDays, match: "/bookings" },
  { href: "/zones", key: "map", icon: MapIcon, match: "/zones" },
];

const STAFF_ITEM: Item = {
  href: "/admin",
  key: "review",
  icon: ClipboardCheck,
  match: "/admin",
};

function useItems(staff: boolean) {
  const pathname = usePathname();
  const items = staff ? [...PILOT_ITEMS, STAFF_ITEM] : PILOT_ITEMS;
  return items.map((item) => ({
    ...item,
    current: pathname === item.match || pathname.startsWith(`${item.match}/`),
  }));
}

export function HeaderNav({ staff }: { staff: boolean }) {
  const t = useTranslations("nav");
  const items = useItems(staff);

  return (
    <nav aria-label={t("mainMenu")} className="hidden md:block">
      <ul className="flex items-center gap-1">
        {items.map((item) => (
          <li key={item.key}>
            <Link
              href={item.href}
              aria-current={item.current ? "page" : undefined}
              className={cn(
                "flex h-10 items-center gap-2 rounded-lg px-3 text-sm transition-colors",
                item.current
                  ? "bg-accent text-accent-foreground font-medium"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <item.icon aria-hidden className="size-4" />
              {t(item.key)}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/**
 * `data-mobile-tabs` is what `globals.css` looks for to pad the page, so the
 * last control on a page is never underneath the bar.
 */
export function MobileTabs({ staff }: { staff: boolean }) {
  const t = useTranslations("nav");
  const items = useItems(staff);

  return (
    <nav
      aria-label={t("mainMenu")}
      data-mobile-tabs
      className="bg-card fixed inset-x-0 bottom-0 z-40 border-t pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="flex">
        {items.map((item) => (
          <li key={item.key} className="min-w-0 flex-1">
            <Link
              href={item.href}
              aria-current={item.current ? "page" : undefined}
              className={cn(
                "flex h-16 flex-col items-center justify-center gap-1 text-xs",
                item.current
                  ? "text-primary font-semibold"
                  : "text-muted-foreground",
              )}
            >
              <item.icon aria-hidden className="size-5" />
              <span className="max-w-full truncate px-1">{t(item.key)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
