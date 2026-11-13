"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";

/**
 * What a page shows when it throws while rendering.
 *
 * Refusals never reach this — server actions answer `{ ok: false, reasons }`
 * and the form renders them. This is for the thing nobody planned: a query
 * that failed, a database that did not answer. Without it the visitor got
 * Next's built-in English sentence on an Arabic page.
 *
 * **The digest is shown, and nothing else about the error is.** In production
 * Next replaces a server error's message with a generic one and an opaque
 * hash; the hash is what matches this screen to a line in the server log, so
 * it is worth letting somebody read it out. `error.message` is never rendered:
 * for an error thrown in the browser it is the real message, which is not
 * ours to translate and may not be ours to show.
 */
export default function LocaleError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  const t = useTranslations("errors");

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center gap-4 px-4 py-16 text-center">
      <h1 className="text-2xl font-semibold text-balance">{t("title")}</h1>
      <p className="text-muted-foreground text-pretty">{t("pageErrorBody")}</p>
      {error.digest ? (
        <p className="text-muted-foreground text-xs">
          {t("errorReference")}{" "}
          <bdi className="font-mono select-all">{error.digest}</bdi>
        </p>
      ) : null}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button onClick={() => retry()}>{t("tryAgain")}</Button>
        <ButtonLink variant="outline" href="/">
          {t("backHome")}
        </ButtonLink>
      </div>
    </main>
  );
}
