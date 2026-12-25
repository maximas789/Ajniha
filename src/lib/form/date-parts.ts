/**
 * The arithmetic behind `DateSelect`, kept pure so it can be unit-tested.
 */

export function daysInMonth(year: number, month: number): number {
  // Day 0 of the next month is the last day of this one, and it knows about
  // leap years without anybody writing the rule down.
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export type Parts = { year: string; month: string; day: string };

/**
 * **The day and month lose their leading zero.** A stored date says `05`, the
 * day list's option says `5`, and a select whose value matches no option draws
 * blank. That made every birthday from the 1st to the 9th look unanswered the
 * moment the year was picked.
 */
export function parse(value: string): Parts {
  const [year = "", month = "", day = ""] = value.split("-");
  return { year, month: unpad(month), day: unpad(day) };
}

function unpad(part: string): string {
  return part === "" ? "" : String(Number(part));
}

/**
 * `YYYY-MM-DD`, with the day clamped to the month's real length — somebody who
 * picks 31 January and then switches the month to February meant the end of
 * February, not an error.
 */
export function compose(parts: Parts): string {
  const clamped = Math.min(
    Number(parts.day),
    daysInMonth(Number(parts.year), Number(parts.month)),
  );
  return `${parts.year}-${parts.month.padStart(2, "0")}-${String(clamped).padStart(2, "0")}`;
}
