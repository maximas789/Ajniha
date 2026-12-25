import { describe, expect, it } from "vitest";
import { STANDARD_HOURS } from "@/lib/seed/zone-hours";
import { groupHours } from "./group-hours";

const day = (weekday: number, opensMinute = 360, closesMinute = 660) => ({
  weekday,
  opensMinute,
  closesMinute,
});

describe("groupHours", () => {
  it("covers all seven days exactly once", () => {
    const days = groupHours(STANDARD_HOURS).flatMap((group) =>
      Array.from({ length: group.to - group.from + 1 }, (_, i) => group.from + i),
    );
    expect(days).toEqual([0, 1, 2, 3, 4, 5, 6]);
  });

  it("joins neighbouring days with the same hours", () => {
    const groups = groupHours([day(0), day(1), day(2, 360, 700)]);
    expect(groups.map(({ from, to }) => [from, to])).toEqual([
      [0, 1],
      [2, 2],
      [3, 6],
    ]);
  });

  it("keeps closed days as a group with no windows, never drops them", () => {
    expect(groupHours([day(3)])).toEqual([
      { from: 0, to: 2, windows: [] },
      { from: 3, to: 3, windows: [{ opensMinute: 360, closesMinute: 660 }] },
      { from: 4, to: 6, windows: [] },
    ]);
  });

  it("compares every window, not only the first", () => {
    const split = [day(0), day(0, 900, 1080), day(1), day(1, 900, 1200)];
    expect(groupHours(split)[0]).toMatchObject({ from: 0, to: 0 });
  });

  it("does not depend on the order the rows arrive in", () => {
    const rows = [day(1, 900, 1080), day(0), day(1), day(0, 900, 1080)];
    expect(groupHours(rows)[0]).toMatchObject({ from: 0, to: 1 });
  });
});
