// Faits complémentaires d'un thème natal, ajoutés au message envoyé à Claude
// pour la synthèse du grimoire : tout ce qu'une lecture d'astrologue
// approfondie utilise et que buildChartFacts ne donne pas (fiabilité de
// l'heure, cuspides, maisons en signe entier, planètes angulaires ou proches
// d'une cuspide, points secondaires et leurs aspects serrés, répartition par
// élément et par mode avec les absences, planète la plus aspectée, Yod et
// cerf-volant). Rien d'interprété ici : uniquement des faits calculés.

import * as Astronomy from "astronomy-engine";
import { PLANET_KEYS, type Aspect, type NatalChart, type PointKey, type ZodiacSign } from "../types";
import { signOf, formatLongitude } from "../signs";
import { houseOfLongitude } from "../houses";
import { CERES_ELEMENTS, keplerianLongitude, meanLilithLongitude, normalizeDegrees } from "../ephemeris";
import { computeAspects } from "../aspects";
import { SIGN_META } from "./signs";
import { SIGN_META_EN } from "./signs.en";
import { pointDisplayName } from "./chart-facts";
import type { Locale } from "./compose";

const ELEMENT_OF: Record<ZodiacSign, "fire" | "earth" | "air" | "water"> = {
  belier: "fire",
  lion: "fire",
  sagittaire: "fire",
  taureau: "earth",
  vierge: "earth",
  capricorne: "earth",
  gemeaux: "air",
  balance: "air",
  verseau: "air",
  cancer: "water",
  scorpion: "water",
  poissons: "water",
};
const MODE_OF: Record<ZodiacSign, "cardinal" | "fixed" | "mutable"> = {
  belier: "cardinal",
  cancer: "cardinal",
  balance: "cardinal",
  capricorne: "cardinal",
  taureau: "fixed",
  lion: "fixed",
  scorpion: "fixed",
  verseau: "fixed",
  gemeaux: "mutable",
  vierge: "mutable",
  sagittaire: "mutable",
  poissons: "mutable",
};

const LABELS = {
  fr: {
    fire: "Feu",
    earth: "Terre",
    air: "Air",
    water: "Eau",
    cardinal: "Cardinal",
    fixed: "Fixe",
    mutable: "Mutable",
    reliability: "Fiabilité de l'heure de naissance",
    exact: "exacte",
    unknown:
      "inconnue (Ascendant, Milieu du Ciel, maisons, Vertex et Part de Fortune non calculés : n'en parle pas, et dis-le une fois au début)",
    houseSystem: "Système de maisons",
    cusps: "Cuspides des maisons",
    details: "Précisions par planète (maison Placidus, maison en signe entier, proximité d'une cuspide ou d'un angle)",
    house: "maison",
    wholeSign: "en signe entier",
    nearCusp: (deg: string, h: number) => `à ${deg} de la cuspide de la maison ${h}, agit aussi dans cette maison`,
    angular: (deg: string, angle: string) => `angulaire, à ${deg} du ${angle}`,
    secondary: "Points secondaires",
    retro: "rétrograde",
    tightAspects: "aspects serrés",
    none: "aucun aspect serré aux points personnels",
    distribution: "Répartition des dix planètes",
    elements: "éléments",
    modes: "modes",
    absent: "absent",
    mostAspected: "Planète la plus aspectée",
    aspects: "aspects",
    extraPatterns: "Configurations complémentaires",
    yod: (a: string, b: string, apex: string) => `Yod : ${a} et ${b} en sextile, tous deux en quinconce à ${apex} (point focal)`,
    kite: (trine: string, focal: string) => `Cerf-volant : grand trigone ${trine}, avec ${focal} en opposition à l'un des sommets (point focal)`,
    angles: { asc: "Ascendant", desc: "Descendant", mc: "Milieu du Ciel", ic: "Fond du Ciel" },
    points: {
      southNode: "Nœud Sud",
      chiron: "Chiron",
      juno: "Junon",
      ceres: "Cérès",
      lilith: "Lilith (Lune noire moyenne)",
      vertex: "Vertex",
      fortune: "Part de Fortune",
    },
    aspectNames: { conjunction: "conjonction", opposition: "opposition", trine: "trigone", square: "carré", sextile: "sextile" },
    orb: "orbe",
  },
  en: {
    fire: "Fire",
    earth: "Earth",
    air: "Air",
    water: "Water",
    cardinal: "Cardinal",
    fixed: "Fixed",
    mutable: "Mutable",
    reliability: "Birth time reliability",
    exact: "exact",
    unknown:
      "unknown (Ascendant, Midheaven, houses, Vertex and Part of Fortune not computed: do not mention them, and say so once at the start)",
    houseSystem: "House system",
    cusps: "House cusps",
    details: "Planet details (Placidus house, whole-sign house, closeness to a cusp or an angle)",
    house: "house",
    wholeSign: "whole-sign",
    nearCusp: (deg: string, h: number) => `${deg} from the cusp of house ${h}, also acts in that house`,
    angular: (deg: string, angle: string) => `angular, ${deg} from the ${angle}`,
    secondary: "Secondary points",
    retro: "retrograde",
    tightAspects: "tight aspects",
    none: "no tight aspect to personal points",
    distribution: "Distribution of the ten planets",
    elements: "elements",
    modes: "modes",
    absent: "absent",
    mostAspected: "Most aspected planet",
    aspects: "aspects",
    extraPatterns: "Additional configurations",
    yod: (a: string, b: string, apex: string) => `Yod: ${a} and ${b} in sextile, both quincunx ${apex} (focal point)`,
    kite: (trine: string, focal: string) => `Kite: grand trine ${trine}, with ${focal} opposite one of its corners (focal point)`,
    angles: { asc: "Ascendant", desc: "Descendant", mc: "Midheaven", ic: "Imum Coeli" },
    points: {
      southNode: "South Node",
      chiron: "Chiron",
      juno: "Juno",
      ceres: "Ceres",
      lilith: "Lilith (mean Black Moon)",
      vertex: "Vertex",
      fortune: "Part of Fortune",
    },
    aspectNames: { conjunction: "conjunction", opposition: "opposition", trine: "trine", square: "square", sextile: "sextile" },
    orb: "orb",
  },
};

const ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
const HOUSE_SYSTEM_NAME: Record<string, string> = { placidus: "Placidus", "whole-sign": "Signe entier / Whole sign", koch: "Koch", equal: "Égales / Equal" };

function separation(a: number, b: number): number {
  const d = Math.abs(normalizeDegrees(a - b));
  return d > 180 ? 360 - d : d;
}

function fmtOrb(deg: number): string {
  const d = Math.floor(deg);
  const m = Math.round((deg - d) * 60);
  return m === 60 ? `${d + 1}°00` : `${d}°${String(m).padStart(2, "0")}`;
}

function wholeSignHouse(longitude: number, ascendant: number): number {
  return ((Math.floor(longitude / 30) - Math.floor(ascendant / 30) + 12) % 12) + 1;
}

const SECONDARY_ASPECTS = [
  { key: "conjunction", angle: 0, orb: 3 },
  { key: "opposition", angle: 180, orb: 3 },
  { key: "trine", angle: 120, orb: 3 },
  { key: "square", angle: 90, orb: 3 },
  { key: "sextile", angle: 60, orb: 2 },
] as const;

const PERSONAL: PointKey[] = ["sun", "moon", "mercury", "venus", "mars", "jupiter", "saturn"];

/** Lignes à ajouter au message envoyé à Claude pour la synthèse d'un thème natal. */
export function buildDeepNatalFactLines(chart: NatalChart, locale: Locale = "fr"): string[] {
  const L = LABELS[locale];
  const signMap = locale === "en" ? SIGN_META_EN : SIGN_META;
  const reliable = chart.hasReliableHouses;
  const at = (lon: number) => `${formatLongitude(lon)} ${signMap[signOf(lon)].name}`;
  const lines: string[] = [];
  const sep = locale === "en" ? ":" : " :";

  lines.push(`\n${L.reliability}${sep} ${reliable ? L.exact : L.unknown}`);

  const cusps = chart.houses.cusps;
  const asc = chart.houses.ascendant;
  const mc = chart.houses.midheaven;
  const angles = reliable
    ? ([
        ["asc", asc],
        ["desc", normalizeDegrees(asc + 180)],
        ["mc", mc],
        ["ic", normalizeDegrees(mc + 180)],
      ] as const)
    : [];

  if (reliable) {
    lines.push(`${L.houseSystem}${sep} ${HOUSE_SYSTEM_NAME[chart.houses.system] ?? chart.houses.system}`);
    lines.push(`${L.cusps}${sep} ${cusps.map((c, i) => `${ROMAN[i + 1]} ${at(c)}`).join(" ; ")}`);
  }

  function placementNotes(lon: number): string[] {
    if (!reliable) return [];
    const notes: string[] = [];
    const h = houseOfLongitude(lon, cusps);
    const ws = wholeSignHouse(lon, asc);
    notes.push(`${L.house} ${h}`);
    if (ws !== h) notes.push(`${L.house} ${ws} ${L.wholeSign}`);
    const next = (h % 12) + 1;
    const toNext = normalizeDegrees(cusps[next - 1] - lon);
    if (toNext < 2) notes.push(L.nearCusp(fmtOrb(toNext), next));
    for (const [key, angleLon] of angles) {
      const d = separation(lon, angleLon);
      if (d < 5) notes.push(L.angular(fmtOrb(d), L.angles[key]));
    }
    return notes;
  }

  // Planètes : seulement ce qui ajoute une information (signe entier différent,
  // cuspide proche, angularité) ; le reste est déjà dans la liste principale.
  if (reliable) {
    const detailLines: string[] = [];
    for (const key of PLANET_KEYS) {
      const p = chart.points[key];
      if (!p) continue;
      const notes = placementNotes(p.longitude).slice(1);
      if (notes.length > 0) detailLines.push(`- ${pointDisplayName(key, locale)}${sep} ${notes.join(", ")}`);
    }
    if (detailLines.length > 0) lines.push(`\n${L.details}${sep}`, ...detailLines);
  }

  // Points secondaires, avec leurs aspects serrés aux planètes personnelles et aux angles.
  const time = new Astronomy.AstroTime(new Date(chart.utcIso));
  const secondary: [keyof typeof L.points, number | undefined, boolean][] = [
    ["southNode", normalizeDegrees(chart.points.northNode.longitude + 180), false],
    ["chiron", chart.points.chiron?.longitude, Boolean(chart.points.chiron?.retrograde)],
    ["juno", chart.points.juno?.longitude, Boolean(chart.points.juno?.retrograde)],
    ["ceres", keplerianLongitude(CERES_ELEMENTS, time), false],
    ["lilith", meanLilithLongitude(time), false],
    ["vertex", reliable ? chart.points.vertex?.longitude : undefined, false],
    ["fortune", reliable ? chart.points.fortune?.longitude : undefined, false],
  ];
  const targets: [string, number][] = [
    ...PERSONAL.filter((k) => chart.points[k]).map((k) => [pointDisplayName(k, locale), chart.points[k].longitude] as [string, number]),
    ...angles.filter(([k]) => k === "asc" || k === "mc").map(([k, lon]) => [L.angles[k], lon] as [string, number]),
  ];
  lines.push(`\n${L.secondary}${sep}`);
  for (const [key, lon, retro] of secondary) {
    if (lon === undefined) continue;
    const bits = [at(lon), ...placementNotes(lon)];
    if (retro) bits.push(L.retro);
    const contacts: string[] = [];
    for (const [name, tLon] of targets) {
      const sep = separation(lon, tLon);
      for (const asp of SECONDARY_ASPECTS) {
        const orb = Math.abs(sep - asp.angle);
        if (orb <= asp.orb) contacts.push(`${L.aspectNames[asp.key]} ${name} (${L.orb} ${fmtOrb(orb)})`);
      }
    }
    lines.push(`- ${L.points[key]}${sep} ${bits.join(", ")} ; ${contacts.length > 0 ? `${L.tightAspects}${sep} ${contacts.join(", ")}` : L.none}`);
  }

  // Répartition élément / mode des dix planètes (sans le Nœud), absences comprises.
  const tenPlanets = PLANET_KEYS.filter((k) => k !== "northNode" && chart.points[k]);
  const elementCount = { fire: 0, earth: 0, air: 0, water: 0 };
  const modeCount = { cardinal: 0, fixed: 0, mutable: 0 };
  for (const k of tenPlanets) {
    const s = signOf(chart.points[k].longitude);
    elementCount[ELEMENT_OF[s]]++;
    modeCount[MODE_OF[s]]++;
  }
  const fmtCounts = (counts: Record<string, number>) =>
    Object.entries(counts)
      .map(([k, n]) => `${L[k as keyof typeof elementCount | keyof typeof modeCount]} ${n}${n === 0 ? ` (${L.absent})` : ""}`)
      .join(", ");
  lines.push(`\n${L.distribution}${sep} ${L.elements}${sep} ${fmtCounts(elementCount)} ; ${L.modes}${sep} ${fmtCounts(modeCount)}`);

  // Planète la plus aspectée, et Yod / cerf-volant (non détectés par aspect-patterns.ts).
  const patternKeys = PLANET_KEYS.filter((k) => chart.points[k]) as PointKey[];
  const aspects: Aspect[] = computeAspects(chart.points, patternKeys);
  const counts = new Map<PointKey, number>();
  for (const a of aspects) {
    counts.set(a.a, (counts.get(a.a) ?? 0) + 1);
    counts.set(a.b, (counts.get(a.b) ?? 0) + 1);
  }
  const [topKey, topCount] = [...counts.entries()].sort((x, y) => y[1] - x[1])[0] ?? [];
  if (topKey) lines.push(`${L.mostAspected}${sep} ${pointDisplayName(topKey, locale)} (${topCount} ${L.aspects})`);

  const has = (x: PointKey, y: PointKey, kind: string) => aspects.some((a) => a.aspect === kind && ((a.a === x && a.b === y) || (a.a === y && a.b === x)));
  const extra: string[] = [];
  for (let i = 0; i < patternKeys.length; i++)
    for (let j = i + 1; j < patternKeys.length; j++) {
      const [x, y] = [patternKeys[i], patternKeys[j]];
      if (!has(x, y, "sextile")) continue;
      for (const apex of patternKeys) {
        if (apex === x || apex === y) continue;
        if (has(x, apex, "quincunx") && has(y, apex, "quincunx"))
          extra.push(L.yod(pointDisplayName(x, locale), pointDisplayName(y, locale), pointDisplayName(apex, locale)));
      }
    }
  for (let i = 0; i < patternKeys.length; i++)
    for (let j = i + 1; j < patternKeys.length; j++)
      for (let k = j + 1; k < patternKeys.length; k++) {
        const tri = [patternKeys[i], patternKeys[j], patternKeys[k]];
        if (!(has(tri[0], tri[1], "trine") && has(tri[1], tri[2], "trine") && has(tri[0], tri[2], "trine"))) continue;
        for (const focal of patternKeys) {
          if (tri.includes(focal)) continue;
          const opposite = tri.find((v) => has(focal, v, "opposition"));
          if (!opposite) continue;
          const others = tri.filter((v) => v !== opposite);
          if (others.every((v) => has(focal, v, "sextile")))
            extra.push(L.kite(tri.map((v) => pointDisplayName(v, locale)).join(", "), pointDisplayName(focal, locale)));
        }
      }
  if (extra.length > 0) lines.push(`${L.extraPatterns}${sep}`, ...extra.map((e) => `- ${e}`));

  return lines;
}
