import createMDX from "@next/mdx";
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

/**
 * MDX, for the documentation pages only (F26).
 *
 * **No `pageExtensions`.** The Next guide adds `mdx` to it, which is what makes
 * an `app/**\/page.mdx` a route — and this app must never have one: every route
 * lives under `[locale]`, and a page that *is* a markdown file can only be
 * written in one language. The docs pages are ordinary `page.tsx` files that
 * import a locale's `.mdx` by path, so the loader is all we need and route
 * resolution stays exactly as it was.
 *
 * **`remark-gfm`, and it is not optional.** MDX parses CommonMark, which has no
 * tables: without this plugin a `| a | b |` block renders as a paragraph of
 * literal pipe characters. It shipped that way for an hour here with
 * `typecheck`, `lint`, `build` and 1019 tests green — thread 11 again — and was
 * found by counting `<table>` elements in the rendered page.
 *
 * **Named as a string, because Turbopack requires it.** Plugins cross into the
 * Rust bundler, so a JavaScript function cannot be passed; the name is resolved
 * on that side. That is also why there is no local plugin here for heading ids
 * or frontmatter — neither could be written in this repo and passed. Both are
 * done another way: ids in `src/mdx-components.tsx`, and frontmatter as an ESM
 * export from each content file. See `src/lib/docs/`.
 */
const withMDX = createMDX({ options: { remarkPlugins: ["remark-gfm"] } });

/**
 * Response headers every route carries.
 *
 * Before this the app sent none of them: a page could be framed by any site,
 * and a full URL — `/ar/rid/AJN-…` included — went out as the referrer on
 * every outbound link.
 *
 * - **Framing is same-origin only**, said twice because the two headers are
 *   read by different generations of browser. Same-origin rather than `DENY`
 *   because `/dev/emails` previews each template in a frame of its own, and
 *   because the 375 px checks in `docs/VERIFICATION.md` load pages in a
 *   same-origin iframe.
 * - **The camera stays available to this origin** — the reviewer's lookup page
 *   scans a QR sticker with it. Microphone and location are used by nothing.
 * - **`frame-ancestors` is the only CSP directive, deliberately.** A real
 *   script policy needs a nonce on every inline script Next emits, and
 *   MapLibre builds its worker from a URL the policy would have to name. That
 *   is a feature with its own verification, not a line in a config file.
 * - **No `Strict-Transport-Security` here.** The host sets it on the deployed
 *   origin, and on `http://localhost` it would be ignored.
 */
const SECURITY_HEADERS = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
  {
    key: "Permissions-Policy",
    value: "camera=(self), microphone=(), geolocation=()",
  },
];

const nextConfig: NextConfig = {
  // Naming the framework in a header helps nobody who should be helped.
  poweredByHeader: false,

  async headers() {
    return [{ source: "/:path*", headers: SECURITY_HEADERS }];
  },
};

export default withNextIntl(withMDX(nextConfig));
