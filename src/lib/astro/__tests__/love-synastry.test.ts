import { describe, expect, it } from "vitest";
import { computeNatalChart } from "../chart";
import { normalizeDegrees } from "../ephemeris";
import { computeSynastry } from "../synastry";
import { computeCompatibilityScore } from "../compatibility-score";
import { buildLoveChart, computeLoveAspects, computeLoveReading, frThe } from "../love-synastry";
import type { BirthInput, NatalChart } from "../types";

const camille: BirthInput = { date: "1992-04-17", time: "14:35", tzName: "Europe/Paris", latitude: 45.764, longitude: 4.8357 };
const juliette: BirthInput = { date: "1995-09-23", time: "08:10", tzName: "Europe/Paris", latitude: 44.8378, longitude: -0.5792 };

function charts(): [NatalChart, NatalChart] {
  return [computeNatalChart(camille, "placidus"), computeNatalChart(juliette, "placidus")];
}

/** Place un point du thème `chart` à une longitude donnée (les maisons ne bougent pas). */
function place(chart: NatalChart, key: "juno" | "venus" | "mars" | "sun" | "moon" | "fortune", longitude: number) {
  chart.points[key] = { ...chart.points[key], longitude: normalizeDegrees(longitude) };
}

describe("computeLoveReading", () => {
  it("note Junon sur le Descendant de l'autre +++, comme signature de partenariat", () => {
    const [a, b] = charts();
    place(a, "juno", b.points.desc.longitude + 1);
    const reading = computeLoveReading(a, b, "Camille", "Juliette");
    const sig = reading.signatures.find((s) => s.id === "juno-desc:Camille>Juliette");
    expect(sig).toBeDefined();
    expect(sig!.strength).toBe(3);
    expect(sig!.tone).toBe("harmony");
    expect(sig!.partnership).toBe(true);
    expect(sig!.title).toBe("Junon de Camille sur le Descendant de Juliette");
    // Les signatures les plus fortes passent en tête.
    expect(reading.signatures[0].strength).toBe(3);
  });

  it("ne compte pas l'opposition à l'Ascendant comme une tension quand elle est une conjonction au Descendant", () => {
    const [a, b] = charts();
    place(a, "juno", b.points.desc.longitude);
    const aspects = computeLoveAspects(buildLoveChart(a), buildLoveChart(b));
    expect(aspects.some((x) => x.a === "juno" && x.b === "asc")).toBe(false);
    expect(aspects.some((x) => x.a === "juno" && x.b === "desc" && x.aspect === "conjunction")).toBe(true);
  });

  it("fait monter le score amoureux quand Junon tombe sur le Descendant", () => {
    const [a, b] = charts();
    const before = computeLoveReading(a, b, "A", "B").scoreBonus;
    place(a, "juno", b.points.desc.longitude);
    const after = computeLoveReading(a, b, "A", "B");
    expect(after.scoreBonus).toBeGreaterThan(before);
    const synastry = computeSynastry(a, b);
    const plain = computeCompatibilityScore(synastry.aspects).percentage;
    const love = computeCompatibilityScore(synastry.aspects, { bonus: after.scoreBonus }).percentage;
    expect(love).toBeGreaterThanOrEqual(plain);
  });

  it("détecte la réciprocité Junon / Part de Fortune en une seule signature +++", () => {
    const [a, b] = charts();
    place(a, "juno", b.points.fortune.longitude + 0.5);
    place(b, "juno", a.points.fortune.longitude - 0.5);
    const reading = computeLoveReading(a, b, "A", "B");
    const mutual = reading.signatures.filter((s) => s.id.startsWith("juno-fortune"));
    expect(mutual).toHaveLength(1);
    expect(mutual[0].id).toBe("juno-fortune-mutual:A+B");
    expect(mutual[0].strength).toBe(3);
  });

  it("repère Vénus de l'un en maison VII de l'autre, dans les deux systèmes de maisons", () => {
    const [a, b] = charts();
    // Milieu de la maison VII de A en Placidus, et dans la maison VII en signes entiers.
    const descSign = Math.floor(a.points.desc.longitude / 30) * 30;
    place(b, "venus", descSign + 15);
    const reading = computeLoveReading(a, b, "A", "B");
    const placement = reading.houses.bInA.house7.find((p) => p.point === "venus");
    expect(placement?.wholeSign).toBe(7);
    expect(reading.signatures.some((s) => s.id === "house7:B>A" && s.partnership && s.title.includes("Vénus"))).toBe(true);
  });

  it("écarte angles, Vertex, Part de Fortune et maisons quand l'heure est inconnue", () => {
    const [a] = charts();
    const b = computeNatalChart({ ...juliette, time: null, timeUnknown: true }, "placidus");
    const loveB = buildLoveChart(b);
    expect(loveB.points.asc).toBeUndefined();
    expect(loveB.points.vertex).toBeUndefined();
    expect(loveB.points.fortune).toBeUndefined();
    expect(loveB.placidus).toBeNull();
    const reading = computeLoveReading(a, b, "A", "B");
    expect(reading.partial).toBe(true);
    expect(reading.houses.aInB.house7).toEqual([]);
    expect(reading.composite.junoHouse).toBeNull();
    expect(reading.signatures.some((s) => s.id.includes("desc") && s.id.endsWith(">B"))).toBe(false);
  });

  it("calcule des indices bornés et cohérents", () => {
    const [a, b] = charts();
    const reading = computeLoveReading(a, b, "A", "B", "en");
    expect(reading.harmonyShare).toBeGreaterThanOrEqual(0);
    expect(reading.harmonyShare).toBeLessThanOrEqual(100);
    if (reading.convergence !== null) {
      expect(reading.convergence).toBeGreaterThanOrEqual(0);
      expect(reading.convergence).toBeLessThanOrEqual(100);
    }
    expect(reading.aspects.length).toBeGreaterThan(0);
    for (const s of reading.signatures) {
      expect(s.text.length).toBeGreaterThan(20);
      expect(s.text).not.toMatch(/undefined|NaN/);
    }
  });

  it("ajoute Cérès et Lilith, absentes du thème standard", () => {
    const [a] = charts();
    const love = buildLoveChart(a);
    expect(love.points.ceres).toBeGreaterThanOrEqual(0);
    expect(love.points.lilith).toBeGreaterThanOrEqual(0);
    expect(love.points.southNode).toBeCloseTo(normalizeDegrees(a.points.northNode.longitude + 180), 6);
  });
});

describe("frThe", () => {
  it("accorde l'article au point", () => {
    expect(frThe("sun")).toBe("le Soleil");
    expect(frThe("venus")).toBe("la Vénus");
    expect(frThe("asc")).toBe("l'Ascendant");
    expect(frThe("juno")).toBe("la Junon");
  });
});
