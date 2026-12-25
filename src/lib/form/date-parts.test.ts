import { describe, expect, it } from "vitest";
import { compose, parse } from "./date-parts";

describe("parse", () => {
  it("returns a day and month that match the select's own options", () => {
    // `05` matched no option, so the day drew blank after being chosen.
    expect(parse("1995-03-05")).toEqual({ year: "1995", month: "3", day: "5" });
  });

  it("round-trips every day from the 1st to the 31st", () => {
    for (let day = 1; day <= 31; day += 1) {
      const iso = `1995-01-${String(day).padStart(2, "0")}`;
      expect(parse(iso).day).toBe(String(day));
      expect(compose(parse(iso))).toBe(iso);
    }
  });

  it("keeps an unanswered date empty rather than zero", () => {
    expect(parse("")).toEqual({ year: "", month: "", day: "" });
  });
});

describe("compose", () => {
  it("clamps the 31st when the month is shorter", () => {
    expect(compose({ year: "2027", month: "2", day: "31" })).toBe("2027-02-28");
    expect(compose({ year: "2028", month: "2", day: "31" })).toBe("2028-02-29");
  });
});
