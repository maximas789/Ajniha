import { getTranslations } from "next-intl/server";
import { ButtonLink } from "@/components/ui/button-link";
import { Link } from "@/i18n/navigation";

/**
 * The 404 every `notFound()` under `[locale]` lands on.
 *
 * Until this file existed the app answered with Next's built-in screen —
 * *"404 · This page could not be found."*, in English, on an Arabic-first
 * product. It was the one page a reviewer without admin rights was guaranteed
 * to meet, because the guards answer 404 rather than 403.
 *
 * **It says the same thing for every cause, deliberately.** A missing page, a
 * booking that belongs to another pilot and an admin page opened by a reviewer
 * all arrive here, and the split between them would enumerate what exists.
 * So there is no "you don't have access" variant and no signed-in chrome: the
 * boundary sits above the `(app)` and `(admin)` layouts, and nothing on this
 * page depends on who is asking.
 *
 * The status stays 404 because nothing above it streams — there is no
 * `loading.tsx` in this app, and adding one would turn these into 200s.
 */
export default async function NotFound() {
  const t = await getTranslations("errors");

  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center gap-4 px-4 py-16 text-center">
      {/* The product's own name, in Arabic, in both locales — as in the header. */}
      <Link href="/" className="text-lg font-semibold">
        أجنحة
      </Link>
      <p className="text-muted-foreground font-mono text-sm">404</p>
      <h1 className="text-2xl font-semibold text-balance">{t("notFound")}</h1>
      <p className="text-muted-foreground text-pretty">{t("notFoundBody")}</p>
      <ButtonLink href="/">{t("backHome")}</ButtonLink>
    </main>
  );
}
