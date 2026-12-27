import { describe, it, expect } from "vitest";
import { computeNatalChart } from "@/lib/astro/chart";
import { computeMoonPhase } from "@/lib/astro/moonphase";
import {
  PROJECT_PROFILES,
  PROJECT_TYPES,
  SLOW_PLANETS,
  THRESHOLDS,
  bestDays,
  evaluateDay,
  evaluatePeriod,
  isProjectType,
  periodBackground,
  transitContribution,
} from "@/lib/astro/electional";
import type { ElectionalDay, TransitFactor } from "@/lib/astro/electional";
import type { TransitAspect } from "@/lib/astro/transits";
import { describeFactor } from "@/lib/astro/interpretations/electional-content";

const chart = computeNatalChart(
  { date: "1990-06-15", time: "14:30", tzName: "Europe/Paris", latitude: 48.8566, longitude: 2.3522, timeUnknown: false },
  "placidus"
);

function transit(overrides: Partial<TransitAspect>): TransitAspect {
  return {
    transitingPlanet: "venus",
    natalPoint: "sun",
    aspect: "trine",
    angle: 120,
    orb: 2.8,
    exact: 0,
    applying: true,
    major: true,
    ...overrides,
  };
}

describe("isProjectType", () => {
  it("accepts every listed project type and nothing else", () => {
    for (const type of PROJECT_TYPES) expect(isProjectType(type)).toBe(true);
    expect(isProjectType("mariage")).toBe(false);
    expect(isProjectType(undefined)).toBe(false);
  });
});

describe("transitContribution", () => {
  const launch = PROJECT_PROFILES.lancement;

  it("counts a trine to a point of the project as supportive, a square as demanding", () => {
    expect(transitContribution(transit({ natalPoint: "sun", aspect: "trine" }), launch)).toBeGreaterThan(0);
    expect(transitContribution(transit({ natalPoint: "sun", aspect: "square" }), launch)).toBeLessThan(0);
  });

  it("ignores aspects that touch neither a point nor a planet of the project", () => {
    expect(transitContribution(transit({ transitingPlanet: "venus", natalPoint: "neptune" }), launch)).toBe(0);
  });

  it("gives less weight when only the transiting planet belongs to the project", () => {
    const direct = transitContribution(transit({ transitingPlanet: "venus", natalPoint: "sun" }), launch);
    const indirect = transitContribution(transit({ transitingPlanet: "mars", natalPoint: "venus" }), launch);
    expect(indirect).toBeGreaterThan(0);
    expect(indirect).toBeLessThan(direct);
  });

  it("counts a tight aspect more than a wide one", () => {
    const tight = transitContribution(transit({ exact: 0.1 }), launch);
    const wide = transitContribution(transit({ exact: 2.5 }), launch);
    expect(tight).toBeGreaterThan(wide);
  });

  it("counts the Moon for half, since it only passes through", () => {
    const sun = transitContribution(transit({ transitingPlanet: "sun", natalPoint: "sun" }), launch);
    const moon = transitContribution(transit({ transitingPlanet: "moon", natalPoint: "sun" }), launch);
    expect(moon).toBeCloseTo(sun / 2, 6);
  });

  it("reads a conjunction by the nature of the transiting planet", () => {
    expect(transitContribution(transit({ transitingPlanet: "jupiter", aspect: "conjunction" }), launch)).toBeGreaterThan(0);
    expect(transitContribution(transit({ transitingPlanet: "saturn", aspect: "conjunction" }), launch)).toBeLessThan(0);
  });

  it("ignores minor aspects and the lunar node", () => {
    expect(transitContribution(transit({ aspect: "quincunx", major: false }), launch)).toBe(0);
    expect(transitContribution(transit({ transitingPlanet: "northNode" }), launch)).toBe(0);
  });
});

describe("evaluateDay", () => {
  it("only uses the shared sky without a chart", () => {
    const day = evaluateDay(new Date(2026, 11, 20, 12), "lancement", null);
    expect(day.factors.every((f) => f.kind !== "transit")).toBe(true);
    expect(day.background).toEqual([]);
    expect(day.date).toBe("2026-12-20");
  });

  it("flags Mercury retrograde for a signature, in the middle of its April 2024 retrograde", () => {
    const day = evaluateDay(new Date(2024, 3, 10, 12), "signature", null);
    expect(day.factors.some((f) => f.kind === "retrograde" && f.planet === "mercury")).toBe(true);
    expect(day.tier).toBe("demanding");
  });

  it("does not flag Mercury retrograde for a project it does not concern", () => {
    const day = evaluateDay(new Date(2024, 3, 10, 12), "rencontre", null);
    expect(day.factors.some((f) => f.kind === "retrograde")).toBe(false);
  });

  it("prefers the waxing Moon to start something and the waning Moon to end something", () => {
    // 2026-12-18 : lendemain du premier quartier, lune croissante.
    const waxing = new Date(2026, 11, 18, 12);
    expect(computeMoonPhase(waxing).waxing).toBe(true);
    const start = evaluateDay(waxing, "rencontre", null).factors.find((f) => f.kind === "moon");
    const end = evaluateDay(waxing, "cloture", null).factors.find((f) => f.kind === "moon");
    expect(start?.tone).toBe("supportive");
    expect(end?.tone).toBe("demanding");
  });

  it("keeps slow planets out of the daily score and lists them as background", () => {
    for (const project of PROJECT_TYPES) {
      for (const day of evaluatePeriod(new Date(2026, 11, 13), 10, project, chart)) {
        expect(day.factors.some((f) => f.kind === "transit" && SLOW_PLANETS.has(f.transitingPlanet))).toBe(false);
        expect(day.background.every((f) => SLOW_PLANETS.has(f.transitingPlanet))).toBe(true);
        const sum = day.factors.reduce((total, f) => total + f.weight, 0);
        expect(day.score).toBeCloseTo(sum, 1);
      }
    }
  });

  it("classifies the day from its score", () => {
    for (const day of evaluatePeriod(new Date(2026, 11, 13), 35, "lancement", chart)) {
      if (day.score >= THRESHOLDS.personal.supportive) expect(day.tier).toBe("supportive");
      else if (day.score <= THRESHOLDS.personal.demanding) expect(day.tier).toBe("demanding");
      else expect(day.tier).toBe("neutral");
    }
  });

  it("describes every factor in both languages", () => {
    for (const project of PROJECT_TYPES) {
      for (const day of evaluatePeriod(new Date(2024, 3, 1), 20, project, chart)) {
        for (const factor of [...day.factors, ...day.background]) {
          expect(describeFactor(factor, "fr").length).toBeGreaterThan(20);
          expect(describeFactor(factor, "en").length).toBeGreaterThan(20);
        }
      }
    }
  });
});

describe("evaluatePeriod", () => {
  it("returns one consecutive day per requested day, across a month boundary", () => {
    const days = evaluatePeriod(new Date(2026, 11, 29), 5, "signature", null);
    expect(days.map((d) => d.date)).toEqual(["2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02"]);
  });
});

function fakeDay(date: string, score: number, tier: ElectionalDay["tier"], background: TransitFactor[] = []): ElectionalDay {
  return { date, score, tier, factors: [], background, moonPhase: "Pleine Lune", waxing: false };
}

describe("bestDays", () => {
  it("keeps only supportive days, best first, at most three", () => {
    const days = [
      fakeDay("2026-12-01", 1.5, "supportive"),
      fakeDay("2026-12-02", 3, "supportive"),
      fakeDay("2026-12-03", 0.4, "neutral"),
      fakeDay("2026-12-04", 2, "supportive"),
      fakeDay("2026-12-05", 1.1, "supportive"),
    ];
    expect(bestDays(days).map((d) => d.date)).toEqual(["2026-12-02", "2026-12-04", "2026-12-01"]);
  });

  it("returns nothing rather than promoting the least bad day", () => {
    expect(bestDays([fakeDay("2026-12-01", 0.9, "neutral"), fakeDay("2026-12-02", -2, "demanding")])).toEqual([]);
  });
});

describe("periodBackground", () => {
  it("lists each slow transit once, with the day it is tightest", () => {
    const factor = (distance: number): TransitFactor => ({
      kind: "transit",
      tone: "supportive",
      weight: 0.8,
      transitingPlanet: "jupiter",
      natalPoint: "sun",
      aspect: "trine",
      distance,
    });
    const background = periodBackground([
      fakeDay("2026-12-01", 0, "neutral", [factor(1.2)]),
      fakeDay("2026-12-02", 0, "neutral", [factor(0.4)]),
      fakeDay("2026-12-03", 0, "neutral", [factor(0.9)]),
    ]);
    expect(background).toHaveLength(1);
    expect(background[0].tightestOn).toBe("2026-12-02");
    expect(background[0].distance).toBe(0.4);
  });
});
