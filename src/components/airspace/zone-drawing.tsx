import { getTranslations } from "next-intl/server";
import type { listActiveZones } from "@/lib/data/zone";
import type { BoundingBox, Geometry } from "@/lib/geo";
import { pathFor, projectionFor, unionBounds } from "@/lib/geo/project";
import type { Locale } from "@/lib/locale";
import { DRAW_ORDER, ZONE_FILL } from "@/lib/maps/zone-palette";

/**
 * The seeded airspace, drawn — **one implementation, two pages.**
 *
 * Lifted out of `landing/map-preview.tsx` when `/zones` needed the same
 * picture. Two components drawing the same polygons with their own fill rules
 * is the drift the single-projection rule exists to stop: the day one of them
 * gets `fill-rule="evenodd"` and the other doesn't, KKIA's ring stops being a
 * hole on exactly one page and nobody notices, because nobody opens both.
 *
 * **A static SVG, not MapLibre.** [F20](../../../.claude/plans/features/F20-airspace-map.md)
 * owns the interactive map. This cannot pan, cannot zoom and answers no
 * airspace question — it shows the *shape* of the model: a restricted city,
 * permitted carve-outs inside it, no-fly overlays on top. F20 replaces the
 * picture, not the data.
 *
 * **The drawing is not mirrored in Arabic.** SVG coordinates ignore
 * `direction`, which is correct and worth saying out loud, because everything
 * around it flips: east stays east on a map of a real city whatever language
 * the labels are in. Only the legend beside it mirrors.
 */

export type ZoneRow = Awaited<ReturnType<typeof listActiveZones>>[number];

/** The frame every zone fits inside, or `null` with nothing seeded. */
function extentOf(zones: readonly ZoneRow[]): BoundingBox | null {
  return unionBounds(
    zones.map(
      (zone): BoundingBox => ({
        minLat: zone.minLat,
        maxLat: zone.maxLat,
        minLng: zone.minLng,
        maxLng: zone.maxLng,
      }),
    ),
  );
}

/**
 * The same shapes as outlines only, for the dark surface behind the hero.
 * Decorative, so hidden from a screen reader: the labelled drawing further down
 * the page is the one that carries information.
 */
export function ZoneBackdrop({
  zones,
  className,
}: {
  zones: readonly ZoneRow[];
  className?: string;
}) {
  const bounds = extentOf(zones);
  if (!bounds) return null;
  const projection = projectionFor(bounds);

  return (
    <svg
      viewBox={`0 0 ${projection.width} ${projection.height}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
      className={className}
    >
      {zones.map((zone) => (
        <path
          key={zone.id}
          d={pathFor(zone.geometry as Geometry, projection)}
          fillRule="evenodd"
          strokeWidth={zone.kind === "restricted" ? 1.5 : 2}
          className={
            zone.kind === "permitted"
              ? "fill-ink-raised stroke-sand"
              : "stroke-ink-muted fill-none"
          }
        />
      ))}
    </svg>
  );
}

export async function ZoneDrawing({
  zones,
  locale,
}: {
  zones: readonly ZoneRow[];
  locale: Locale;
}) {
  const t = await getTranslations("landing");
  const bounds = extentOf(zones);

  // No seed, no picture — and no empty frame pretending to be one.
  if (!bounds || zones.length === 0) return null;

  const projection = projectionFor(bounds);

  return (
    <div className="flex flex-col gap-4">
      <div className="bg-card overflow-hidden rounded-2xl border p-2">
        <svg
          viewBox={`0 0 ${projection.width} ${projection.height}`}
          /**
           * **Capped, and letterboxed rather than stretched.** The viewBox
           * aspect comes from the real extent of the seeded zones, and Riyadh's
           * is tall — left to `h-auto` alone the drawing rendered about 1,500 px
           * high and swallowed the page it was supposed to preview. Found by
           * scrolling to it. `meet` fits the whole extent inside the box and
           * centres it, so nothing is cropped and no geography is distorted,
           * which is the one thing a map may never do to earn a smaller box.
           */
          preserveAspectRatio="xMidYMid meet"
          className="h-auto max-h-[36rem] w-full"
          role="img"
          aria-label={t("mapAlt")}
        >
          {DRAW_ORDER.map((kind) =>
            zones
              .filter((zone) => zone.kind === kind)
              .map((zone) => (
                <path
                  key={zone.id}
                  d={pathFor(zone.geometry as Geometry, projection)}
                  /**
                   * `evenodd`, so a ring inside another ring is a hole. A
                   * permitted carve-out painted *over* a restricted zone would
                   * look identical here and be a different claim.
                   */
                  fillRule="evenodd"
                  fill={ZONE_FILL[kind]}
                  fillOpacity={kind === "restricted" ? 0.18 : 0.42}
                  stroke={ZONE_FILL[kind]}
                  strokeWidth={1.5}
                  strokeOpacity={0.9}
                />
              )),
          )}

          {/**
           * Names on the places you may fly. `text-anchor="middle"` because it
           * is the one anchor that means the same thing in both directions.
           * Hidden on a phone, where they would be too small to read; `/zones`
           * carries the names there.
           */}
          {placeLabels(zones, projection, locale).map((label) => (
            <text
              key={label.id}
              x={label.x}
              y={label.y}
              textAnchor="middle"
              className="fill-foreground text-[22px] font-medium max-sm:hidden"
            >
              {label.name}
            </text>
          ))}
        </svg>
      </div>

      <ul className="flex flex-wrap gap-x-6 gap-y-2">
        {DRAW_ORDER.map((kind) => (
          <li key={kind} className="flex items-center gap-2 text-sm">
            <span
              aria-hidden
              className="size-3 rounded-sm"
              style={{ backgroundColor: ZONE_FILL[kind] }}
            />
            <span>{t(`zoneKinds.${kind}`)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const LABEL_HEIGHT = 26;
/** Generous for both scripts at 22 units. Too wide only moves a label. */
const LABEL_CHAR_WIDTH = 12;

type Box = { x0: number; x1: number; y0: number; y1: number };

/**
 * Below each permitted zone, or above it when below is taken by another name or
 * by a no-fly area, or nowhere. The city centre packs five zones into a corner
 * of the drawing, and two names printed over each other are worse than one
 * missing: every zone is listed by name on `/zones`.
 */
function placeLabels(
  zones: readonly ZoneRow[],
  projection: ReturnType<typeof projectionFor>,
  locale: Locale,
): { id: string; name: string; x: number; y: number }[] {
  const boxOf = (zone: ZoneRow): Box => {
    const [x0, y1] = projection.project([zone.minLng, zone.minLat]);
    const [x1, y0] = projection.project([zone.maxLng, zone.maxLat]);
    return { x0, x1, y0, y1 };
  };
  const taken = zones.filter((zone) => zone.kind === "no_fly").map(boxOf);
  const labels: { id: string; name: string; x: number; y: number }[] = [];

  for (const zone of zones) {
    if (zone.kind !== "permitted") continue;
    const name = locale === "ar" ? zone.nameAr : zone.nameEn;
    const box = boxOf(zone);
    const x = (box.x0 + box.x1) / 2;
    const half = (name.length * LABEL_CHAR_WIDTH) / 2;

    for (const y of [box.y1 + LABEL_HEIGHT, box.y0 - 8]) {
      const spot = { x0: x - half, x1: x + half, y0: y - LABEL_HEIGHT, y1: y };
      if (taken.some((other) => overlaps(spot, other))) continue;
      taken.push(spot);
      labels.push({ id: zone.id, name, x, y });
      break;
    }
  }

  return labels;
}

function overlaps(a: Box, b: Box): boolean {
  return a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
}
