"use client";

import { Menu, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

/** The public menu on a phone. The same links the header shows when wide. */
export function PublicMenu({
  links,
}: {
  links: readonly { href: string; label: string }[];
}) {
  const t = useTranslations("nav");
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <div
      className="md:hidden"
      onKeyDown={(event) => {
        if (event.key === "Escape") setOpen(false);
      }}
    >
      <Button
        type="button"
        size="icon"
        variant="ghost"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? t("closeMenu") : t("openMenu")}
        onClick={() => setOpen((current) => !current)}
      >
        {open ? <X aria-hidden /> : <Menu aria-hidden />}
      </Button>

      <nav
        id={panelId}
        aria-label={t("mainMenu")}
        hidden={!open}
        className="bg-card absolute inset-x-0 top-full border-b shadow-lg"
      >
        <ul className="flex flex-col p-2">
          {links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                onClick={() => setOpen(false)}
                className="hover:bg-muted flex h-12 items-center rounded-lg px-4"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
