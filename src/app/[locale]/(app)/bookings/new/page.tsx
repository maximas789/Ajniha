import { Clock } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { locale as localeParam } from "next/root-params";
import type { BookableDrone } from "@/components/booking/drone-select";
import { NewBooking } from "@/components/booking/new-booking";
import type { BookableZone } from "@/components/booking/wizard";
import { ButtonLink } from "@/components/ui/button-link";
import { zonesForViewport } from "@/lib/airspace/query";
import { riyadhYmd } from "@/lib/airspace/time";
import type { ZoneRule } from "@/lib/airspace/types";
import { requirePilotProfile } from "@/lib/auth-guards";
import { findAlternativeSlots, slotDayKey } from "@/lib/booking/slots";
import { getRemoteIdForDrone, listMyDrones } from "@/lib/data/drone";
import { listActiveZones } from "@/lib/data/zone";
import { SAUDI_BOUNDS } from "@/lib/geo/bbox";
import { toLocale } from "@/lib/locale";
import type { Metadata } from "next";
import { privatePageTitle } from "@/lib/site/metadata";

/**
 * `/bookings/new` — the booking wizard.
 *
 * **`requirePilotProfile`, with a `next`.** A pilot with no complete profile is
 * sent to F17's wizard and returned here. The submission gate still refuses
 * `pilot_profile_incomplete` on its own, because the action is reachable
 * without this page ever rendering — but a pilot should never reach step six
 * only to be told the problem was on a screen they have not seen.
 *
 * **The pre-fill comes from the query string, not from client state.** The map
 * links here with the zone, the slot, the altitude and the aircraft it already
 * knows; a refresh, a shared link or a back button therefore lands on the same
 * question rather than a blank form. Nothing here is trusted: `createBooking`
 * re-runs the full evaluation over rows it reads itself.
 *
 * **Only permitted zones are offered.** A restricted or no-fly zone has no slot
 * grid — there is nothing to book — and listing one so it can refuse would be
 * offering a control that exists to say no.
 */

/** A month, matching `/api/zones/geojson` and `/zones`. */
const CLOSURE_HORIZON_DAYS = 30;

export default async function NewBookingPage({
  searchParams,
}: PageProps<"/[locale]/bookings/new">) {
  const locale = toLocale(await localeParam());
  const { session, profile } = await requirePilotProfile(locale, "/bookings/new");
  const t = await getTranslations("booking");

  const params = await searchParams;
  const now = new Date();

  const rules = await zonesForViewport(session, SAUDI_BOUNDS, {
    from: now,
    to: new Date(now.getTime() + CLOSURE_HORIZON_DAYS * 24 * 60 * 60_000),
  });

  const districts = new Map(
    (await listActiveZones(session)).map((zone) => [zone.id, zone]),
  );

  const zones: BookableZone[] = rules
    .filter((zone) => zone.kind === "permitted" && zone.status === "active")
    .map((zone) => ({
      id: zone.id,
      nameAr: zone.nameAr,
      nameEn: zone.nameEn,
      districtAr: districts.get(zone.id)?.districtAr ?? null,
      districtEn: districts.get(zone.id)?.districtEn ?? null,
      firstOpenYmd: firstOpenDay(zone, now),
      ceilingAglM: zone.ceilingAglM,
      maxAdvanceDays: zone.maxAdvanceDays,
      nightAllowed: zone.nightAllowed,
      autoApprove: zone.autoApprove,
      hours: zone.hours,
    }));

  const drones = await bookableDrones(session);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-10">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold">{t("newTitle")}</h1>
        <p className="text-muted-foreground text-sm">{t("newIntro")}</p>
      </header>

      {!profile.verifiedAt ? (
        /**
         * **Said before the first step, not after the last one.** The engine
         * refuses every booking from an unverified pilot, and this page already
         * knows. Letting somebody fill in six steps to be told so is the
         * refusal arriving at the worst possible moment.
         */
        <BookingBlocked
          title={t("identityPendingTitle")}
          body={t("identityPendingBody")}
          href="/settings/profile"
          action={t("identityPendingCta")}
        />
      ) : !drones.some((drone) => drone.blockedReason === null) ? (
        <BookingBlocked
          title={t("noDroneTitle")}
          body={t("noDroneBody")}
          href={drones.length === 0 ? "/drones/new" : "/drones"}
          action={drones.length === 0 ? t("noDroneRegister") : t("noDroneView")}
        />
      ) : zones.length === 0 ? (
        <p className="text-muted-foreground">{t("noZones")}</p>
      ) : (
        <NewBooking
          zones={zones}
          drones={drones}
          locale={locale}
          prefill={{
            zoneId: single(params.zone),
            droneId: single(params.drone),
            slotStart: single(params.slot),
            altitudeAglM: numberOrNull(single(params.altitude)),
          }}
        />
      )}
    </main>
  );
}

/**
 * The first day with a slot still to give, from the engine's own search, so the
 * day this opens on is one the pilot can use. Seat counts are left out: a full
 * day still shows its slots as full, and the strip is right there.
 */
function firstOpenDay(zone: ZoneRule, now: Date): string | null {
  const [slot] = findAlternativeSlots({
    zone,
    hours: zone.hours,
    closures: zone.closures,
    now,
    count: 1,
    fromYmd: riyadhYmd(now),
    maxDays: zone.maxAdvanceDays,
  });
  return slot ? slotDayKey(slot.slotStart) : null;
}

function BookingBlocked({
  title,
  body,
  href,
  action,
}: {
  title: string;
  body: string;
  href: string;
  action: string;
}) {
  return (
    <section className="bg-card flex flex-col items-start gap-4 rounded-2xl border p-6 sm:p-8">
      <span className="bg-warning-surface text-warning flex size-12 items-center justify-center rounded-xl">
        <Clock aria-hidden className="size-6" />
      </span>
      <h2 className="text-xl font-semibold">{title}</h2>
      <p className="text-muted-foreground text-pretty">{body}</p>
      <ButtonLink href={href}>{action}</ButtonLink>
    </section>
  );
}

/** A repeated query parameter is a hand-made URL; take the first and move on. */
function single(value: string | string[] | undefined): string | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}

function numberOrNull(value: string | null): number | null {
  if (value === null) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

/**
 * The pilot's aircraft, each carrying **why** it cannot be booked rather than
 * being dropped from the list.
 *
 * `remote_id` is read per drone because `booking.remoteIdId` is `NOT NULL` — an
 * approved aircraft that somehow has no Remote ID row cannot be booked, and
 * saying so here is better than a refusal at step six from a rule the pilot
 * cannot see.
 */
async function bookableDrones(
  session: Parameters<typeof listMyDrones>[0],
): Promise<BookableDrone[]> {
  const rows = await listMyDrones(session);
  const out: BookableDrone[] = [];

  for (const row of rows) {
    const remoteId = await getRemoteIdForDrone(session, row.id);

    const blockedReason =
      row.status === "revoked"
        ? "droneBlockedRevoked"
        : row.status === "expired"
          ? "droneBlockedExpired"
          : row.status !== "approved"
            ? "droneBlockedNotApproved"
            : !remoteId
              ? "droneBlockedNoRemoteId"
              : remoteId.status !== "active"
                ? "droneBlockedRemoteIdInactive"
                : null;

    out.push({
      id: row.id,
      nickname: row.nickname,
      remoteIdCode: remoteId?.code ?? null,
      blockedReason,
      expiresAt: row.registrationExpiresAt
        ? row.registrationExpiresAt.toISOString()
        : null,
    });
  }

  // Bookable first: the list is a control, and its first row should be one the
  // pilot can actually choose.
  return out.sort((a, b) => Number(a.blockedReason !== null) - Number(b.blockedReason !== null));
}

/**
 * Its own tab title, from the same string this page renders as its heading.
 * `robots` comes from the route group's layout — see `PRIVATE_ROBOTS`.
 */
export async function generateMetadata({
  params,
}: PageProps<"/[locale]/bookings/new">): Promise<Metadata> {
  return privatePageTitle(toLocale((await params).locale), "booking.newTitle");
}
