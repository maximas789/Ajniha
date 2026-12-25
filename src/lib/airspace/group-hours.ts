import type { ZoneWindow } from "./types";

type Window = Pick<ZoneWindow, "opensMinute" | "closesMinute">;

export type HoursGroup = {
  /** First and last weekday of the run, Sunday = 0. Equal for a single day. */
  from: number;
  to: number;
  /** Empty when the zone is closed on these days. */
  windows: Window[];
};

/**
 * A week of opening hours with identical neighbouring days said once.
 *
 * Seven rows of which four are the same is a table nobody compares. Runs never
 * wrap from Saturday to Sunday: the week starts on Sunday, and "Saturday to
 * Monday" would read as a different thing from what it means.
 */
export function groupHours(
  hours: readonly (Window & { weekday: number })[],
): HoursGroup[] {
  const groups: HoursGroup[] = [];

  for (let weekday = 0; weekday < 7; weekday += 1) {
    const windows = hours
      .filter((hour) => hour.weekday === weekday)
      .sort((a, b) => a.opensMinute - b.opensMinute)
      .map(({ opensMinute, closesMinute }) => ({ opensMinute, closesMinute }));

    const last = groups.at(-1);
    if (last && same(last.windows, windows)) last.to = weekday;
    else groups.push({ from: weekday, to: weekday, windows });
  }

  return groups;
}

function same(a: readonly Window[], b: readonly Window[]): boolean {
  return (
    a.length === b.length &&
    a.every(
      (window, index) =>
        window.opensMinute === b[index]?.opensMinute &&
        window.closesMinute === b[index]?.closesMinute,
    )
  );
}
