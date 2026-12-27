import { describe, it, expect } from "vitest";
import {
  currentRetrogrades,
  upcomingEclipses,
  upcomingIngresses,
  upcomingLunations,
  upcomingRetrogrades,
} from "@/lib/astro/sky-events";

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const near = (actual: Date | null, expected: string, tolerance = 2 * HOUR) => {
  expect(actual).not.toBeNull();
  expect(Math.abs(actual!.getTime() - new Date(expected).getTime())).toBeLessThanOrEqual(tolerance);
};

// Dates de référence publiées (éphémérides usuelles), à l'heure près.
describe("currentRetrogrades", () => {
  it("finds Mercury's April 2024 retrograde with both stations", () => {
    const mercury = currentRetrogrades(new Date("2024-04-10T12:00:00Z")).find((r) => r.planet === "mercury");
    near(mercury!.start, "2024-04-01T22:14:00Z");
    near(mercury!.end, "2024-04-25T12:54:00Z");
    expect(mercury!.sign).toBe("belier");
  });

  it("does not list Mercury once it is direct again", () => {
    expect(currentRetrogrades(new Date("2024-05-10T12:00:00Z")).some((r) => r.planet === "mercury")).toBe(false);
  });
});

describe("upcomingRetrogrades", () => {
  it("announces Mercury's August 2024 retrograde ahead of time", () => {
    const mercury = upcomingRetrogrades(new Date("2024-07-01T00:00:00Z"), 60).find((r) => r.planet === "mercury");
    near(mercury!.start, "2024-08-05T04:56:00Z");
    near(mercury!.end, "2024-08-28T21:14:00Z");
  });

  it("sorts upcoming retrogrades by start date", () => {
    const list = upcomingRetrogrades(new Date("2024-01-15T00:00:00Z"), 120);
    const starts = list.map((r) => r.start!.getTime());
    expect(starts).toEqual([...starts].sort((a, b) => a - b));
  });
});

describe("upcomingLunations", () => {
  it("alternates new and full moons, starting with the next one", () => {
    const list = upcomingLunations(new Date("2024-04-01T00:00:00Z"), 4);
    expect(list.map((l) => l.kind)).toEqual(["new", "full", "new", "full"]);
    near(list[0].date, "2024-04-08T18:21:00Z", 10 * 60_000);
    expect(list[0].sign).toBe("belier");
  });
});

describe("upcomingEclipses", () => {
  it("finds the April 2024 total solar eclipse and the March 2024 penumbral lunar eclipse", () => {
    const list = upcomingEclipses(new Date("2024-03-01T00:00:00Z"), 60);
    expect(list.map((e) => `${e.body}:${e.kind}`)).toEqual(["moon:penumbral", "sun:total"]);
    near(list[1].date, "2024-04-08T18:17:00Z", 30 * 60_000);
    expect(list[1].sign).toBe("belier");
  });

  it("stays within the requested window", () => {
    const from = new Date("2024-03-01T00:00:00Z");
    for (const eclipse of upcomingEclipses(from, 365)) {
      expect(eclipse.date.getTime()).toBeLessThanOrEqual(from.getTime() + 365 * DAY);
    }
  });
});

describe("upcomingIngresses", () => {
  it("finds the Sun entering Aries at the March 2024 equinox", () => {
    const sun = upcomingIngresses(new Date("2024-03-10T00:00:00Z"), 20).find((i) => i.planet === "sun");
    expect(sun!.sign).toBe("belier");
    near(sun!.date, "2024-03-20T03:06:00Z");
  });

  it("marks a sign change made while retrograde", () => {
    // Mercure, rétrograde depuis le 5 août 2024, repasse de la Vierge au Lion le 14.
    const back = upcomingIngresses(new Date("2024-08-01T00:00:00Z"), 20).find((i) => i.planet === "mercury");
    expect(back).toMatchObject({ sign: "lion", retrograde: true });
    near(back!.date, "2024-08-14T21:15:00Z", 6 * HOUR);
  });
});
