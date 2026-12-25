import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { MAP_WORKER_URL } from "./config";

/**
 * The vendored MapLibre worker must match the installed package, and must
 * work on its own.
 *
 * **This is the guard on open thread 53.** `maplibre-gl.mjs` locates its worker
 * from `import.meta.url`; bundled, that resolves to a path under
 * `/_next/static/chunks/` where no worker exists, and MapLibre does not listen
 * for `error` on the `Worker` it just constructed — so the failure is *silent*
 * and total. A blank map with a healthy basemap behind it and a clean console.
 *
 * Nothing else in the build can see that: `typecheck`, `lint` and `build` all
 * pass with a dead worker, and so does every test that does not open a browser.
 * These checks cover the part that *is* mechanically checkable — that the copy
 * exists, is current, and needs nothing that was left behind.
 *
 * Re-run `pnpm vendor:map` when the first one fails.
 */

const root = fileURLToPath(new URL("../../..", import.meta.url));
const vendored = `${root}public${MAP_WORKER_URL}`;

function sha256(path: string): string {
  return createHash("sha256").update(readFileSync(path)).digest("hex");
}

describe("vendored MapLibre worker", () => {
  it("is byte-identical to the installed package", () => {
    expect(
      sha256(vendored),
      "public/vendor/maplibre is stale — run `pnpm vendor:map`",
    ).toBe(sha256(`${root}node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs`));
  });

  /**
   * The worker used to open with an import of `./maplibre-gl-shared.mjs`, and
   * that neighbour had to be vendored with it. It now ships whole. If a later
   * release splits it again, a lone copy cannot resolve its import and hangs
   * just as silently, so this fails and `vendor-map-assets.mts` needs the file.
   */
  it("needs no other file beside it", () => {
    const source = readFileSync(vendored, "utf8");
    expect(source).not.toMatch(/(?:from|import)\s*["'`(]+\.\//);
  });

  /**
   * **Not the `-dev` build.** `package.json` exports only `dist/maplibre-gl.mjs`,
   * so the main thread always runs the production build; pairing it with a
   * `-dev` worker would ship a megabyte of unminified code to every reader for
   * no benefit. Named explicitly because the two filenames differ by four
   * characters.
   */
  it("is served from our own origin, and is the production build", () => {
    expect(MAP_WORKER_URL.startsWith("/")).toBe(true);
    expect(MAP_WORKER_URL).not.toMatch(/^https?:/);
    expect(MAP_WORKER_URL).not.toMatch(/-dev\.mjs$/);
  });
});
