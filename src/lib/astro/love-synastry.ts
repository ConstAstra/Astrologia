// Synastrie amoureuse : une lecture dédiée au couple, en six étapes.
//
//   1. Thèmes complets des deux personnes, y compris les points utiles en
//      amour que le thème standard ne porte pas (Cérès, Lilith, Nœud Sud),
//      avec deux jeux de maisons : Placidus et signes entiers.
//   2. Maisons croisées, avec un accent sur la maison VII (partenariat) et
//      la maison V (amour vécu) de l'autre.
//   3. Aspects croisés, pondérés selon les points en jeu.
//   4. « Signatures amoureuses » : des configurations précises, notées de
//      + à +++, comme Junon sur le Descendant de l'autre.
//   5. Thème composite (points médians) : Junon, Vénus, maisons V et VII.
//   6. Indices de synthèse : part d'harmonie face à la tension, et indice
//      de convergence (part des signatures qui portent sur le partenariat).
//
// Module pur (aucun accès base de données), utilisé par la page synastrie
// dans l'onglet « Amoureux » et par la carte de partage.

import { Astronomy, CERES_ELEMENTS, angleDiff, keplerianLongitude, meanLilithLongitude, normalizeDegrees } from "./ephemeris";
import { computeComposite } from "./composite";
import { houseOfLongitude } from "./houses";
import { signOf } from "./signs";
import type { NatalChart, PointKey, ZodiacSign } from "./types";

type Locale = "fr" | "en";

export const LOVE_POINT_KEYS = [
  "sun",
  "moon",
  "mercury",
  "venus",
  "mars",
  "jupiter",
  "saturn",
  "uranus",
  "neptune",
  "pluto",
  "northNode",
  "southNode",
  "asc",
  "desc",
  "mc",
  "ic",
  "vertex",
  "fortune",
  "juno",
  "ceres",
  "chiron",
  "lilith",
] as const;
export type LovePointKey = (typeof LOVE_POINT_KEYS)[number];

/** Points qui dépendent de l'heure de naissance : écartés quand elle est inconnue. */
const TIME_DEPENDENT: ReadonlySet<LovePointKey> = new Set(["asc", "desc", "mc", "ic", "vertex", "fortune"]);
const ANGLES: ReadonlySet<LovePointKey> = new Set(["asc", "desc", "mc", "ic"]);
const OUTER: ReadonlySet<LovePointKey> = new Set(["uranus", "neptune", "pluto"]);
/** Points calculés ou petits corps : orbe resserrée à 3°. */
const MINOR_POINTS: ReadonlySet<LovePointKey> = new Set([
  "northNode",
  "southNode",
  "vertex",
  "fortune",
  "juno",
  "ceres",
  "chiron",
  "lilith",
]);

export const LOVE_POINT_LABELS: Record<Locale, Record<LovePointKey, string>> = {
  fr: {
    sun: "Soleil",
    moon: "Lune",
    mercury: "Mercure",
    venus: "Vénus",
    mars: "Mars",
    jupiter: "Jupiter",
    saturn: "Saturne",
    uranus: "Uranus",
    neptune: "Neptune",
    pluto: "Pluton",
    northNode: "Nœud Nord",
    southNode: "Nœud Sud",
    asc: "Ascendant",
    desc: "Descendant",
    mc: "Milieu du Ciel",
    ic: "Fond du Ciel",
    vertex: "Vertex",
    fortune: "Part de Fortune",
    juno: "Junon",
    ceres: "Cérès",
    chiron: "Chiron",
    lilith: "Lilith",
  },
  en: {
    sun: "Sun",
    moon: "Moon",
    mercury: "Mercury",
    venus: "Venus",
    mars: "Mars",
    jupiter: "Jupiter",
    saturn: "Saturn",
    uranus: "Uranus",
    neptune: "Neptune",
    pluto: "Pluto",
    northNode: "North Node",
    southNode: "South Node",
    asc: "Ascendant",
    desc: "Descendant",
    mc: "Midheaven",
    ic: "Imum Coeli",
    vertex: "Vertex",
    fortune: "Part of Fortune",
    juno: "Juno",
    ceres: "Ceres",
    chiron: "Chiron",
    lilith: "Lilith",
  },
};

const FR_FEMININE: ReadonlySet<LovePointKey> = new Set(["moon", "venus", "juno", "ceres", "lilith", "fortune"]);

/** « le Soleil », « la Lune », « l'Ascendant » : le point avec son article, en français. */
export function frThe(p: LovePointKey): string {
  const name = LOVE_POINT_LABELS.fr[p];
  if (/^[AEIOUÉ]/.test(name)) return `l'${name}`;
  return `${FR_FEMININE.has(p) ? "la" : "le"} ${name}`;
}

// ---------------------------------------------------------------------------
// 1. Thèmes

export interface LoveChart {
  points: Partial<Record<LovePointKey, number>>;
  /** Cuspides Placidus (ou signes entiers si Placidus est indéfini à cette latitude). */
  placidus: number[] | null;
  /** Cuspides en signes entiers. */
  wholeSign: number[] | null;
  reliable: boolean;
}

export function buildLoveChart(chart: NatalChart): LoveChart {
  const reliable = chart.hasReliableHouses;
  const time = new Astronomy.AstroTime(new Date(chart.utcIso));
  const points: Partial<Record<LovePointKey, number>> = {};
  for (const key of LOVE_POINT_KEYS) {
    if (!reliable && TIME_DEPENDENT.has(key)) continue;
    if (key === "southNode") points.southNode = normalizeDegrees(chart.points.northNode.longitude + 180);
    else if (key === "ceres") points.ceres = keplerianLongitude(CERES_ELEMENTS, time);
    else if (key === "lilith") points.lilith = meanLilithLongitude(time);
    else if (chart.points[key]) points[key] = chart.points[key].longitude;
  }
  const ascSignStart = Math.floor(chart.houses.ascendant / 30) * 30;
  return {
    points,
    placidus: reliable ? chart.houses.cusps : null,
    wholeSign: reliable ? Array.from({ length: 12 }, (_, i) => normalizeDegrees(ascSignStart + i * 30)) : null,
    reliable,
  };
}

// ---------------------------------------------------------------------------
// 3. Aspects croisés pondérés

type LoveAspectKey = "conjunction" | "opposition" | "trine" | "square" | "sextile";
export type LoveTone = "harmony" | "tension" | "intense";

const ASPECTS: { key: LoveAspectKey; angle: number; orb: number; factor: number }[] = [
  { key: "conjunction", angle: 0, orb: 8, factor: 1 },
  { key: "opposition", angle: 180, orb: 8, factor: 0.9 },
  { key: "trine", angle: 120, orb: 7, factor: 0.9 },
  { key: "square", angle: 90, orb: 7, factor: 0.9 },
  { key: "sextile", angle: 60, orb: 5, factor: 0.7 },
];

// Poids des points dans une lecture amoureuse : Vénus, la Lune, Junon et le
// Descendant passent devant ; les planètes lentes, partagées par toute une
// génération, pèsent peu.
const LOVE_WEIGHT: Record<LovePointKey, number> = {
  venus: 1.3,
  moon: 1.2,
  juno: 1.2,
  desc: 1.2,
  mars: 1.1,
  sun: 1,
  asc: 1,
  vertex: 0.9,
  saturn: 0.8,
  fortune: 0.8,
  northNode: 0.8,
  jupiter: 0.7,
  mercury: 0.6,
  mc: 0.6,
  ic: 0.5,
  ceres: 0.6,
  chiron: 0.6,
  lilith: 0.6,
  southNode: 0.6,
  uranus: 0.35,
  neptune: 0.35,
  pluto: 0.35,
};

const HEAVY: ReadonlySet<LovePointKey> = new Set(["saturn", "uranus", "neptune", "pluto", "lilith", "chiron"]);

function orbCap(key: LovePointKey): number {
  if (MINOR_POINTS.has(key)) return 3;
  if (ANGLES.has(key)) return 5;
  return 8;
}

/** Quels aspects compter pour ce point : les axes et les nœuds ne se lisent qu'en conjonction. */
function allowedAspects(key: LovePointKey): ReadonlySet<LoveAspectKey> | null {
  if (key === "desc" || key === "ic" || key === "northNode" || key === "southNode" || key === "vertex") {
    return new Set(["conjunction"]);
  }
  // Une opposition à l'Ascendant est une conjonction au Descendant (et
  // inversement pour le Milieu du Ciel) : on la lit sous cette forme-là,
  // plutôt que de la compter comme une tension.
  if (key === "asc" || key === "mc") return new Set(["conjunction", "trine", "square", "sextile"]);
  return null;
}

function toneOf(aspect: LoveAspectKey, a: LovePointKey, b: LovePointKey): LoveTone {
  if (aspect === "trine" || aspect === "sextile") return "harmony";
  if (aspect === "square" || aspect === "opposition") return "tension";
  return HEAVY.has(a) || HEAVY.has(b) ? "intense" : "harmony";
}

export interface LoveAspect {
  /** Point de la personne A. */
  a: LovePointKey;
  /** Point de la personne B. */
  b: LovePointKey;
  aspect: LoveAspectKey;
  /** Écart à l'exact, en degrés. */
  exact: number;
  tone: LoveTone;
  weight: number;
}

function findAspect(lonA: number, lonB: number, a: LovePointKey, b: LovePointKey): { key: LoveAspectKey; exact: number; factor: number; orb: number } | null {
  const sep = Math.abs(angleDiff(lonA, lonB));
  const allowA = allowedAspects(a);
  const allowB = allowedAspects(b);
  for (const def of ASPECTS) {
    if (allowA && !allowA.has(def.key)) continue;
    if (allowB && !allowB.has(def.key)) continue;
    const orb = Math.min(def.orb, orbCap(a), orbCap(b));
    const exact = Math.abs(sep - def.angle);
    if (exact <= orb) return { key: def.key, exact, factor: def.factor, orb };
  }
  return null;
}

export function computeLoveAspects(loveA: LoveChart, loveB: LoveChart): LoveAspect[] {
  const out: LoveAspect[] = [];
  for (const a of LOVE_POINT_KEYS) {
    const lonA = loveA.points[a];
    if (lonA === undefined) continue;
    for (const b of LOVE_POINT_KEYS) {
      const lonB = loveB.points[b];
      if (lonB === undefined) continue;
      if (ANGLES.has(a) && ANGLES.has(b)) continue;
      if (OUTER.has(a) && OUTER.has(b)) continue; // aspects de génération
      const found = findAspect(lonA, lonB, a, b);
      if (!found) continue;
      const tightness = Math.max(0.2, 1 - found.exact / found.orb);
      out.push({
        a,
        b,
        aspect: found.key,
        exact: Math.round(found.exact * 100) / 100,
        tone: toneOf(found.key, a, b),
        weight: LOVE_WEIGHT[a] * LOVE_WEIGHT[b] * tightness * found.factor,
      });
    }
  }
  return out.sort((x, y) => y.weight - x.weight);
}

// ---------------------------------------------------------------------------
// 2. Maisons croisées

export interface CrossHousePlacement {
  point: LovePointKey;
  /** Maison chez l'autre en Placidus. */
  placidus: number;
  /** Maison chez l'autre en signes entiers. */
  wholeSign: number;
}

const CROSS_HOUSE_POINTS: LovePointKey[] = ["sun", "moon", "venus", "mars", "juno", "jupiter", "saturn"];

/** Où tombent les points de `guest` dans les maisons V et VII de `host` (au moins un des deux systèmes). */
export function crossHouses(host: LoveChart, guest: LoveChart): { house5: CrossHousePlacement[]; house7: CrossHousePlacement[] } {
  const house5: CrossHousePlacement[] = [];
  const house7: CrossHousePlacement[] = [];
  if (!host.placidus || !host.wholeSign) return { house5, house7 };
  for (const point of CROSS_HOUSE_POINTS) {
    const lon = guest.points[point];
    if (lon === undefined) continue;
    // Sans heure de naissance, la Lune peut se trouver n'importe où sur ~13° :
    // trop flou pour la placer dans une maison précise de l'autre.
    if (point === "moon" && !guest.reliable) continue;
    const placement = {
      point,
      placidus: houseOfLongitude(lon, host.placidus),
      wholeSign: houseOfLongitude(lon, host.wholeSign),
    };
    if (placement.placidus === 7 || placement.wholeSign === 7) house7.push(placement);
    else if (placement.placidus === 5 || placement.wholeSign === 5) house5.push(placement);
  }
  return { house5, house7 };
}

// ---------------------------------------------------------------------------
// 4. Signatures amoureuses

export interface LoveSignature {
  id: string;
  strength: 1 | 2 | 3;
  tone: LoveTone;
  /** La signature porte sur le partenariat (engagement, couple qui dure). */
  partnership: boolean;
  source: "aspect" | "house" | "composite";
  title: string;
  text: string;
  /** Écart à l'exact pour une signature d'aspect, en degrés. */
  orb?: number;
}

type Who = { label: string; love: LoveChart };

function cap(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function clampStrength(n: number): 1 | 2 | 3 {
  return (n >= 3 ? 3 : n <= 1 ? 1 : 2) as 1 | 2 | 3;
}

/** Aspect entre le point `p` de X et le point `q` de Y, ou null. */
function contact(x: Who, p: LovePointKey, y: Who, q: LovePointKey) {
  const lonX = x.love.points[p];
  const lonY = y.love.points[q];
  if (lonX === undefined || lonY === undefined) return null;
  return findAspect(lonX, lonY, p, q);
}

const SOFT: ReadonlySet<LoveAspectKey> = new Set(["trine", "sextile"]);
const HARD: ReadonlySet<LoveAspectKey> = new Set(["square", "opposition"]);

function aspectWord(locale: Locale, key: LoveAspectKey): string {
  const fr = { conjunction: "conjonction", opposition: "opposition", trine: "trigone", square: "carré", sextile: "sextile" };
  const en = { conjunction: "conjunction", opposition: "opposition", trine: "trine", square: "square", sextile: "sextile" };
  return (locale === "en" ? en : fr)[key];
}

function directionalSignatures(x: Who, y: Who, locale: Locale): LoveSignature[] {
  const L = LOVE_POINT_LABELS[locale];
  const en = locale === "en";
  const out: LoveSignature[] = [];
  const of = (who: Who, p: LovePointKey) => (en ? `${who.label}'s ${L[p]}` : `${L[p]} de ${who.label}`);
  const push = (s: Omit<LoveSignature, "id" | "source"> & { key: string }) =>
    out.push({ ...s, id: `${s.key}:${x.label}>${y.label}`, source: "aspect" });

  // Junon sur le Descendant / l'Ascendant de l'autre.
  const junoDesc = contact(x, "juno", y, "desc");
  if (junoDesc) {
    push({
      key: "juno-desc",
      strength: 3,
      tone: "harmony",
      partnership: true,
      orb: junoDesc.exact,
      title: en ? `${of(x, "juno")} on ${of(y, "desc")}` : `${of(x, "juno")} sur le Descendant de ${y.label}`,
      text: en
        ? `Juno describes what ${x.label} needs in order to commit; the Descendant describes the partner ${y.label} is looking for. Here the two sit on the same degree: what ${x.label} expects from a lasting couple matches the way ${y.label} lives partnership. It is one of the strongest commitment signatures there is.`
        : `Junon décrit ce dont ${x.label} a besoin pour s'engager ; le Descendant décrit le partenaire que ${y.label} recherche. Ici, les deux tombent au même degré : ce que ${x.label} attend d'un couple qui dure correspond à la façon dont ${y.label} vit le partenariat. C'est l'une des signatures d'engagement les plus fortes qui soient.`,
    });
  }
  const junoAsc = contact(x, "juno", y, "asc");
  if (junoAsc) {
    push({
      key: "juno-asc",
      strength: 2,
      tone: "harmony",
      partnership: true,
      orb: junoAsc.exact,
      title: en ? `${of(x, "juno")} on ${of(y, "asc")}` : `${of(x, "juno")} sur l'Ascendant de ${y.label}`,
      text: en
        ? `${y.label}'s way of being, the first thing people notice about them, matches what ${x.label} looks for in a committed partner. ${x.label} tends to see ${y.label} as "someone to build with" very early on.`
        : `La façon d'être de ${y.label}, ce qu'on remarque d'abord chez cette personne, correspond à ce que ${x.label} cherche chez un partenaire d'engagement. ${x.label} voit souvent très tôt en ${y.label} « quelqu'un avec qui construire ».`,
    });
  }

  // Junon sur les luminaires et Vénus de l'autre.
  for (const q of ["venus", "sun", "moon"] as const) {
    const c = contact(x, "juno", y, q);
    if (!c) continue;
    const hard = HARD.has(c.key);
    push({
      key: `juno-${q}`,
      strength: hard ? 1 : c.key === "conjunction" ? 2 : 1,
      tone: hard ? "tension" : "harmony",
      partnership: true,
      orb: c.exact,
      title: `${of(x, "juno")} ${aspectWord(locale, c.key)} ${of(y, q)}`,
      text: hard
        ? en
          ? `What ${x.label} needs to feel committed rubs against ${y.label}'s ${q === "venus" ? "way of loving" : q === "sun" ? "sense of self" : "emotional needs"}. The bond is serious, but the terms of the commitment have to be talked through rather than assumed.`
          : `Ce dont ${x.label} a besoin pour se sentir engagé·e frotte contre ${q === "venus" ? "la façon d'aimer" : q === "sun" ? "l'identité" : "les besoins affectifs"} de ${y.label}. Le lien est sérieux, mais les termes de l'engagement se discutent plutôt qu'ils ne vont de soi.`
        : en
          ? `${x.label}'s idea of a committed couple meets ${y.label}'s ${q === "venus" ? "way of loving" : q === "sun" ? "core identity" : "emotional nature"} without friction. ${x.label} easily sees ${y.label} as a partner, not just an attraction.`
          : `L'idée que ${x.label} se fait d'un couple engagé rejoint sans frottement ${q === "venus" ? "la façon d'aimer" : q === "sun" ? "l'identité profonde" : "la nature affective"} de ${y.label}. ${x.label} voit facilement en ${y.label} un partenaire, pas seulement une attirance.`,
    });
  }

  // Vertex de l'un sur un angle ou un luminaire de l'autre.
  for (const q of ["asc", "desc", "sun", "moon", "mc", "ic"] as const) {
    const c = contact(x, "vertex", y, q);
    if (!c) continue;
    const onAxis = q === "asc" || q === "desc";
    push({
      key: `vertex-${q}`,
      strength: onAxis || q === "sun" || q === "moon" ? 2 : 1,
      tone: "intense",
      partnership: onAxis,
      orb: c.exact,
      title: en ? `${of(x, "vertex")} on ${of(y, q)}` : `Vertex de ${x.label} sur ${frThe(q)} de ${y.label}`,
      text: en
        ? `The Vertex marks the encounters we don't plan but that change our course. Touching ${y.label}'s ${L[q]}, it often gives the meeting a "this was meant to happen" feeling for ${x.label}, whatever the relationship then becomes.`
        : `Le Vertex marque les rencontres qu'on ne prévoit pas mais qui changent une trajectoire. Posé sur ${frThe(q)} de ${y.label}, il donne souvent à ${x.label} le sentiment que cette rencontre « devait arriver », quelle que soit la suite.`,
    });
  }

  // Ascendant sur les Nœuds de l'autre.
  const ascNN = contact(x, "asc", y, "northNode");
  if (ascNN) {
    push({
      key: "asc-northNode",
      strength: 2,
      tone: "harmony",
      partnership: true,
      orb: ascNN.exact,
      title: en ? `${of(x, "asc")} on ${of(y, "northNode")}` : `Ascendant de ${x.label} sur le Nœud Nord de ${y.label}`,
      text: en
        ? `The North Node shows the direction ${y.label} is growing towards. ${x.label} embodies it naturally: being with ${x.label} pushes ${y.label} forward rather than back into old habits.`
        : `Le Nœud Nord montre la direction dans laquelle ${y.label} cherche à grandir. ${x.label} l'incarne naturellement : être avec ${x.label} pousse ${y.label} vers l'avant plutôt que vers ses vieilles habitudes.`,
    });
  }
  const ascSN = contact(x, "asc", y, "southNode");
  if (ascSN) {
    push({
      key: "asc-southNode",
      strength: 1,
      tone: "intense",
      partnership: false,
      orb: ascSN.exact,
      title: en ? `${of(x, "asc")} on ${of(y, "southNode")}` : `Ascendant de ${x.label} sur le Nœud Sud de ${y.label}`,
      text: en
        ? `${y.label} feels immediately familiar with ${x.label}, as if they had always known each other. It's comforting, but it can also pull ${y.label} back into old patterns.`
        : `${y.label} se sent tout de suite en terrain connu avec ${x.label}, comme si on se connaissait depuis toujours. C'est rassurant, mais ça peut aussi ramener ${y.label} vers d'anciens schémas.`,
    });
  }

  // Le Descendant de l'un occupé par une planète personnelle de l'autre.
  for (const q of ["venus", "sun", "moon", "mars"] as const) {
    const c = contact(x, "desc", y, q);
    if (!c) continue;
    push({
      key: `desc-${q}`,
      strength: q === "mars" ? 1 : 2,
      tone: "harmony",
      partnership: true,
      orb: c.exact,
      title: en ? `${of(y, q)} on ${of(x, "desc")}` : `${of(y, q)} sur le Descendant de ${x.label}`,
      text: en
        ? `${x.label}'s Descendant describes the partner they are drawn to. ${y.label}'s ${L[q]} sits right on it: ${y.label} looks a lot like the person ${x.label} has always pictured at their side.`
        : `Le Descendant de ${x.label} décrit le partenaire vers qui cette personne est attirée. ${cap(frThe(q))} de ${y.label} s'y pose : ${y.label} ressemble beaucoup à la personne que ${x.label} s'est toujours imaginée à ses côtés.`,
    });
  }

  // Vénus de l'un, Mars de l'autre : l'attirance.
  const vm = contact(x, "venus", y, "mars");
  if (vm) {
    const hard = HARD.has(vm.key);
    push({
      key: "venus-mars",
      strength: hard ? 1 : vm.key === "conjunction" ? 3 : 2,
      tone: hard ? "intense" : "harmony",
      partnership: false,
      orb: vm.exact,
      title: `${of(x, "venus")} ${aspectWord(locale, vm.key)} ${of(y, "mars")}`,
      text: hard
        ? en
          ? `Strong physical pull with friction built in: ${y.label}'s desire and ${x.label}'s way of loving don't move at the same pace. Exciting, sometimes exhausting.`
          : `Une attirance physique forte, avec du frottement intégré : le désir de ${y.label} et la façon d'aimer de ${x.label} n'avancent pas au même rythme. Excitant, parfois épuisant.`
        : en
          ? `The classic attraction signature: what ${x.label} finds lovable and what ${y.label} goes after line up. Desire flows easily between them.`
          : `La signature d'attirance classique : ce que ${x.label} trouve aimable et ce que ${y.label} a envie de conquérir se répondent. Le désir circule facilement entre les deux.`,
    });
  }

  // Luminaires croisés : Soleil de l'un, Lune de l'autre.
  const sm = contact(x, "sun", y, "moon");
  if (sm) {
    const square = sm.key === "square";
    push({
      key: "sun-moon",
      strength: square ? 1 : sm.key === "conjunction" ? 3 : 2,
      tone: square ? "tension" : "harmony",
      partnership: !square,
      orb: sm.exact,
      title: `${of(x, "sun")} ${aspectWord(locale, sm.key)} ${of(y, "moon")}`,
      text: square
        ? en
          ? `What drives ${x.label} and what reassures ${y.label} pull in different directions. Day-to-day life together asks for regular adjustments.`
          : `Ce qui fait avancer ${x.label} et ce qui rassure ${y.label} tirent dans des directions différentes. Le quotidien à deux demande des ajustements réguliers.`
        : en
          ? `A traditional couple signature: ${x.label}'s Sun (who they are) lights up ${y.label}'s Moon (what they need to feel safe). ${y.label} feels understood, ${x.label} feels welcomed as they are.`
          : `Une signature de couple traditionnelle : le Soleil de ${x.label} (ce que cette personne est) éclaire la Lune de ${y.label} (ce dont elle a besoin pour se sentir en sécurité). ${y.label} se sent compris·e, ${x.label} se sent accueilli·e tel·le qu'il ou elle est.`,
    });
  }

  // Lune et Vénus de l'un face à Vénus, Saturne, Pluton de l'autre.
  const mv = contact(x, "moon", y, "venus");
  if (mv) {
    const hard = HARD.has(mv.key);
    push({
      key: "moon-venus",
      strength: hard ? 1 : 2,
      tone: hard ? "tension" : "harmony",
      partnership: false,
      orb: mv.exact,
      title: `${of(x, "moon")} ${aspectWord(locale, mv.key)} ${of(y, "venus")}`,
      text: hard
        ? en
          ? `${y.label} shows affection in a way that doesn't always reach ${x.label}. Worth saying out loud what makes each of you feel loved.`
          : `${y.label} montre son affection d'une façon qui ne touche pas toujours ${x.label}. Utile de se dire clairement ce qui fait que chacun se sent aimé.`
        : en
          ? `Tenderness comes naturally: the way ${y.label} loves is exactly the kind of care ${x.label} responds to.`
          : `La tendresse vient toute seule : la façon d'aimer de ${y.label} est exactement le genre d'attention à laquelle ${x.label} est sensible.`,
    });
  }
  for (const p of ["moon", "venus"] as const) {
    const c = contact(x, p, y, "saturn");
    if (!c) continue;
    const hard = HARD.has(c.key);
    push({
      key: `${p}-saturn`,
      strength: hard ? 2 : 1,
      tone: hard ? "tension" : "harmony",
      partnership: true,
      orb: c.exact,
      title: `${of(x, p)} ${aspectWord(locale, c.key)} ${of(y, "saturn")}`,
      text: hard
        ? en
          ? `${y.label} can come across as cold or demanding to ${x.label}'s ${p === "moon" ? "emotions" : "affection"}. The bond can last a long time, but it needs warmth on purpose.`
          : `${y.label} peut paraître froid·e ou exigeant·e face ${p === "moon" ? "aux émotions" : "à l'affection"} de ${x.label}. Le lien peut durer longtemps, mais il a besoin de chaleur volontaire.`
        : en
          ? `${y.label} brings stability to ${x.label}'s ${p === "moon" ? "emotional life" : "love life"}: a "glue" aspect that helps a couple last.`
          : `${y.label} apporte de la stabilité à la vie ${p === "moon" ? "affective" : "amoureuse"} de ${x.label} : un aspect « ciment » qui aide un couple à durer.`,
    });
  }
  for (const p of ["moon", "venus", "sun"] as const) {
    const c = contact(x, p, y, "pluto");
    if (!c || SOFT.has(c.key)) continue;
    push({
      key: `${p}-pluto`,
      strength: 1,
      tone: "intense",
      partnership: false,
      orb: c.exact,
      title: `${of(x, p)} ${aspectWord(locale, c.key)} ${of(y, "pluto")}`,
      text: en
        ? `An all-or-nothing bond: ${y.label} stirs ${x.label} very deeply. Powerful, transformative, and worth watching for jealousy or control.`
        : `Un lien du tout ou rien : ${y.label} remue ${x.label} en profondeur. Puissant, transformant, avec une vigilance à garder sur la jalousie ou le contrôle.`,
    });
  }

  // Lilith, Chiron, Cérès, Part de Fortune : contacts plus discrets.
  for (const q of ["venus", "mars", "asc"] as const) {
    const c = contact(x, "lilith", y, q);
    if (!c || c.key !== "conjunction") continue;
    push({
      key: `lilith-${q}`,
      strength: 1,
      tone: "intense",
      partnership: false,
      orb: c.exact,
      title: en ? `${of(x, "lilith")} on ${of(y, q)}` : `Lilith de ${x.label} sur ${frThe(q)} de ${y.label}`,
      text: en
        ? `A troubling, magnetic attraction: ${x.label} awakens a less tame side of ${y.label}. Fascinating, rarely calm.`
        : `Une attirance troublante, magnétique : ${x.label} réveille chez ${y.label} un côté moins sage. Fascinant, rarement calme.`,
    });
  }
  for (const q of ["moon", "venus", "sun"] as const) {
    const c = contact(x, "chiron", y, q);
    if (!c || c.key !== "conjunction") continue;
    push({
      key: `chiron-${q}`,
      strength: 1,
      tone: "intense",
      partnership: false,
      orb: c.exact,
      title: en ? `${of(x, "chiron")} on ${of(y, q)}` : `Chiron de ${x.label} sur ${frThe(q)} de ${y.label}`,
      text: en
        ? `${x.label} touches a sensitive spot in ${y.label}, sometimes without meaning to. Handled gently, this contact is one where each helps the other heal.`
        : `${x.label} touche un point sensible chez ${y.label}, parfois sans le vouloir. Traité avec douceur, c'est un contact où l'on s'aide à guérir.`,
    });
  }
  for (const q of ["moon", "venus"] as const) {
    const c = contact(x, "ceres", y, q);
    if (!c || HARD.has(c.key)) continue;
    push({
      key: `ceres-${q}`,
      strength: 1,
      tone: "harmony",
      partnership: false,
      orb: c.exact,
      title: `${of(x, "ceres")} ${aspectWord(locale, c.key)} ${of(y, q)}`,
      text: en
        ? `Ceres speaks of nurturing. ${x.label} naturally knows how to take care of ${y.label}, in the very concrete sense: meals, attention, presence.`
        : `Cérès parle du soin. ${x.label} sait naturellement prendre soin de ${y.label}, au sens très concret : les repas, l'attention, la présence.`,
    });
  }
  for (const q of ["sun", "moon", "venus", "asc"] as const) {
    const c = contact(x, "fortune", y, q);
    if (!c || c.key !== "conjunction") continue;
    push({
      key: `fortune-${q}`,
      strength: 1,
      tone: "harmony",
      partnership: false,
      orb: c.exact,
      title: en ? `${of(x, "fortune")} on ${of(y, q)}` : `Part de Fortune de ${x.label} sur ${frThe(q)} de ${y.label}`,
      text: en
        ? `The Part of Fortune marks where things tend to flow for ${x.label}. ${y.label} sits right there: life often feels simpler and luckier together.`
        : `La Part de Fortune marque l'endroit où les choses coulent de source pour ${x.label}. ${y.label} s'y trouve : la vie paraît souvent plus simple, plus chanceuse, à deux.`,
    });
  }

  return out;
}

/** Signatures symétriques, calculées une seule fois pour le couple. */
function mutualSignatures(a: Who, b: Who, locale: Locale): LoveSignature[] {
  const en = locale === "en";
  const out: LoveSignature[] = [];
  const pair = `${a.label}+${b.label}`;

  // Réciprocité Junon / Part de Fortune.
  const ab = contact(a, "juno", b, "fortune");
  const ba = contact(b, "juno", a, "fortune");
  const junoFortune = [ab && ab.key === "conjunction" ? ab : null, ba && ba.key === "conjunction" ? ba : null];
  if (junoFortune[0] && junoFortune[1]) {
    out.push({
      id: `juno-fortune-mutual:${pair}`,
      source: "aspect",
      strength: 3,
      tone: "harmony",
      partnership: true,
      orb: Math.max(junoFortune[0].exact, junoFortune[1].exact),
      title: en ? "Juno and Part of Fortune, both ways" : "Junon et Part de Fortune, dans les deux sens",
      text: en
        ? `Each person's Juno (what they need to commit) sits on the other's Part of Fortune (where life flows easily for them). The reciprocity is rare: committing to each other is also what makes each of you feel lucky.`
        : `La Junon de chacun (ce dont il a besoin pour s'engager) tombe sur la Part de Fortune de l'autre (là où la vie lui sourit). La réciprocité est rare : s'engager l'un envers l'autre est aussi ce qui porte chance à chacun.`,
    });
  } else {
    for (const [x, y, c] of [
      [a, b, junoFortune[0]],
      [b, a, junoFortune[1]],
    ] as const) {
      if (!c) continue;
      out.push({
        id: `juno-fortune:${x.label}>${y.label}`,
        source: "aspect",
        strength: 1,
        tone: "harmony",
        partnership: true,
        orb: c.exact,
        title: en ? `${x.label}'s Juno on ${y.label}'s Part of Fortune` : `Junon de ${x.label} sur la Part de Fortune de ${y.label}`,
        text: en
          ? `Committing to ${y.label} brings ${x.label} towards the area where ${y.label}'s life flows most easily.`
          : `S'engager avec ${y.label} mène ${x.label} vers la zone où la vie de ${y.label} coule le plus facilement.`,
      });
    }
  }

  const jj = contact(a, "juno", b, "juno");
  if (jj && jj.key === "conjunction") {
    out.push({
      id: `juno-juno:${pair}`,
      source: "aspect",
      strength: 1,
      tone: "harmony",
      partnership: true,
      orb: jj.exact,
      title: en ? "Juno on Juno" : "Junon sur Junon",
      text: en
        ? "You both expect the same thing from commitment: fewer misunderstandings about what being a couple means."
        : "Vous attendez la même chose de l'engagement : moins de malentendus sur ce que « être en couple » veut dire.",
    });
  }

  for (const [key, label] of [
    ["moon", en ? "Moon" : "Lune"],
    ["venus", en ? "Venus" : "Vénus"],
  ] as const) {
    const c = contact(a, key, b, key);
    if (!c) continue;
    const hard = HARD.has(c.key);
    out.push({
      id: `${key}-${key}:${pair}`,
      source: "aspect",
      strength: 1,
      tone: hard ? "tension" : "harmony",
      partnership: false,
      orb: c.exact,
      title: en ? `${label} ${aspectWord(locale, c.key)} ${label}` : `${label} ${aspectWord(locale, c.key)} ${label}`,
      text: hard
        ? en
          ? key === "moon"
            ? "You don't recharge in the same way: what soothes one may tire the other."
            : "You don't show love the same way: worth learning each other's language."
          : key === "moon"
            ? "Vous ne vous ressourcez pas de la même façon : ce qui apaise l'un peut fatiguer l'autre."
            : "Vous ne montrez pas votre amour de la même façon : utile d'apprendre le langage de l'autre."
        : en
          ? key === "moon"
            ? "Your emotional rhythms match: living together feels natural."
            : "You love in compatible ways: gestures of affection land where they should."
          : key === "moon"
            ? "Vos rythmes affectifs se ressemblent : vivre ensemble paraît naturel."
            : "Vous aimez de façons compatibles : les gestes d'affection arrivent là où il faut.",
    });
  }
  return out;
}

function joinNames(names: string[], locale: Locale): string {
  if (names.length <= 1) return names.join("");
  return `${names.slice(0, -1).join(", ")} ${locale === "en" ? "and" : "et"} ${names[names.length - 1]}`;
}

/**
 * Points personnels de `guest` dans les maisons VII et V de `host`, regroupés
 * en une signature par maison : plusieurs points dans la même maison
 * renforcent la signature plutôt que de répéter la même phrase.
 */
function houseSignatures(host: Who, guest: Who, locale: Locale): LoveSignature[] {
  const en = locale === "en";
  const L = LOVE_POINT_LABELS[locale];
  const houses = crossHouses(host.love, guest.love);
  const out: LoveSignature[] = [];
  const both = (p: CrossHousePlacement, h: number) => p.placidus === h && p.wholeSign === h;

  for (const h of [7, 5] as const) {
    const list = (h === 7 ? houses.house7 : houses.house5).filter((p) => p.point !== "jupiter" && p.point !== "saturn");
    if (list.length === 0) continue;
    const allBoth = list.every((p) => both(p, h));
    const systemNote = allBoth
      ? en
        ? "in both house systems"
        : "dans les deux systèmes de maisons"
      : en
        ? "depending on the house system"
        : "selon le système de maisons";
    const plural = list.length > 1;
    let strength: number;
    if (h === 7) {
      const best = Math.max(...list.map((p) => (p.point === "mars" ? 1 : 2) - (both(p, 7) ? 0 : 1)));
      strength = best + (plural ? 1 : 0);
    } else {
      strength = 1 + (plural || list.some((p) => (p.point === "venus" || p.point === "mars") && both(p, 5)) ? 1 : 0);
    }
    const namesEn = joinNames(list.map((p) => L[p.point]), "en");
    const namesFr = joinNames(list.map((p) => frThe(p.point)), "fr");
    const roman = h === 7 ? "VII" : "V";
    out.push({
      id: `house${h}:${guest.label}>${host.label}`,
      source: "house",
      strength: clampStrength(strength),
      tone: "harmony",
      partnership: h === 7,
      title: en
        ? `${guest.label}'s ${namesEn} in ${host.label}'s ${h === 7 ? "7th" : "5th"} house`
        : `${cap(namesFr)} de ${guest.label} en maison ${roman} de ${host.label}`,
      text:
        h === 7
          ? en
            ? `The 7th house is the partner's house. ${guest.label}'s ${namesEn} ${plural ? "fall" : "falls"} there (${systemNote}): ${host.label} naturally sees ${guest.label} as a partner, more than as a fling or a friend.${plural ? " Several points in the same house make the signal clearer." : ""}`
            : `La maison VII est celle du partenaire. ${cap(namesFr)} de ${guest.label} y ${plural ? "tombent" : "tombe"} (${systemNote}) : ${host.label} perçoit naturellement ${guest.label} comme un partenaire, plus que comme une aventure ou un ami.${plural ? " Plusieurs points dans la même maison rendent le signal plus net." : ""}`
          : en
            ? `The 5th house is love as it's lived: flirting, pleasure, play. ${guest.label}'s ${namesEn} ${plural ? "fall" : "falls"} there (${systemNote}): with ${guest.label}, ${host.label} feels like going out, playing, falling in love.`
            : `La maison V, c'est l'amour vécu : la séduction, le plaisir, le jeu. ${cap(namesFr)} de ${guest.label} y ${plural ? "tombent" : "tombe"} (${systemNote}) : avec ${guest.label}, ${host.label} a envie de sortir, de jouer, de tomber amoureux·se.`,
    });
  }
  return out;
}

// ---------------------------------------------------------------------------
// 5. Composite

export interface LoveComposite {
  junoSign: ZodiacSign;
  junoHouse: number | null;
  venusSign: ZodiacSign;
  venusHouse: number | null;
  house5: LovePointKey[];
  house7: LovePointKey[];
}

const COMPOSITE_HOUSE_POINTS: (LovePointKey & PointKey)[] = ["sun", "moon", "mercury", "venus", "mars", "jupiter", "saturn", "uranus", "neptune", "pluto", "juno"];

function compositeReading(chartA: NatalChart, chartB: NatalChart, a: Who, b: Who, locale: Locale): { composite: LoveComposite; signatures: LoveSignature[] } {
  const en = locale === "en";
  const composite = computeComposite(chartA, chartB);
  const reliable = composite.hasReliableHouses;
  const house = (lon: number) => (reliable ? houseOfLongitude(lon, composite.houses.cusps) : null);
  const juno = composite.points.juno.longitude;
  const venus = composite.points.venus.longitude;
  const info: LoveComposite = {
    junoSign: signOf(juno),
    junoHouse: house(juno),
    venusSign: signOf(venus),
    venusHouse: house(venus),
    house5: [],
    house7: [],
  };
  if (reliable) {
    for (const p of COMPOSITE_HOUSE_POINTS) {
      const h = houseOfLongitude(composite.points[p].longitude, composite.houses.cusps);
      if (h === 5) info.house5.push(p);
      if (h === 7) info.house7.push(p);
    }
  }

  const signatures: LoveSignature[] = [];
  for (const who of [a, b]) {
    const natalVenus = who.love.points.venus;
    if (natalVenus === undefined) continue;
    const exact = Math.abs(angleDiff(juno, natalVenus));
    if (exact > 3) continue;
    signatures.push({
      id: `composite-juno-venus:${who.label}`,
      source: "composite",
      strength: 2,
      tone: "harmony",
      partnership: true,
      orb: Math.round(exact * 100) / 100,
      title: en ? `Composite Juno on ${who.label}'s Venus` : `Junon composite sur la Vénus de ${who.label}`,
      text: en
        ? `The couple's Juno, what the relationship itself needs in order to last, falls on ${who.label}'s Venus. ${who.label} recognises this bond as the kind of love they want to keep.`
        : `La Junon du couple, ce dont la relation elle-même a besoin pour durer, tombe sur la Vénus de ${who.label}. ${who.label} reconnaît dans ce lien le genre d'amour qu'on a envie de garder.`,
    });
  }
  if (info.junoHouse === 7 || info.junoHouse === 5) {
    signatures.push({
      id: `composite-juno-house${info.junoHouse}`,
      source: "composite",
      strength: info.junoHouse === 7 ? 2 : 1,
      tone: "harmony",
      partnership: info.junoHouse === 7,
      title: en ? `Composite Juno in the ${info.junoHouse === 7 ? "7th" : "5th"} house` : `Junon composite en maison ${info.junoHouse === 7 ? "VII" : "V"}`,
      text:
        info.junoHouse === 7
          ? en
            ? "In the composite chart, Juno sits in the house of partnership: commitment is the relationship's natural purpose."
            : "Dans le thème composite, Junon se trouve dans la maison du partenariat : l'engagement est la vocation naturelle de cette relation."
          : en
            ? "In the composite chart, Juno sits in the house of love as it's lived: this couple commits through shared pleasure and play."
            : "Dans le thème composite, Junon se trouve dans la maison de l'amour vécu : ce couple s'engage par le plaisir et le jeu partagés.",
    });
  }
  if (info.venusHouse === 7 || info.venusHouse === 5) {
    signatures.push({
      id: `composite-venus-house${info.venusHouse}`,
      source: "composite",
      strength: 1,
      tone: "harmony",
      partnership: info.venusHouse === 7,
      title: en ? `Composite Venus in the ${info.venusHouse === 7 ? "7th" : "5th"} house` : `Vénus composite en maison ${info.venusHouse === 7 ? "VII" : "V"}`,
      text:
        info.venusHouse === 7
          ? en
            ? "The couple's Venus is in the house of partnership: affection shows through the way you function as a pair."
            : "La Vénus du couple est en maison du partenariat : l'affection se voit dans la façon de fonctionner à deux."
          : en
            ? "The couple's Venus is in the house of romance: a relationship that stays playful and tender."
            : "La Vénus du couple est en maison de la romance : une relation qui reste joueuse et tendre.",
    });
  }
  if (info.house7.length >= 3) {
    signatures.push({
      id: "composite-house7-stellium",
      source: "composite",
      strength: 1,
      tone: "harmony",
      partnership: true,
      title: en ? "A crowded 7th house in the composite" : "Une maison VII composite très occupée",
      text: en
        ? `${info.house7.length} composite points sit in the house of partnership: this relationship is above all about being a couple.`
        : `${info.house7.length} points composites occupent la maison du partenariat : cette relation tourne avant tout autour du fait d'être un couple.`,
    });
  }
  return { composite: info, signatures };
}

// ---------------------------------------------------------------------------
// 6. Synthèse

export interface LoveReading {
  signatures: LoveSignature[];
  aspects: LoveAspect[];
  /** Points de B dans les maisons V et VII de A, et inversement. */
  houses: {
    bInA: { house5: CrossHousePlacement[]; house7: CrossHousePlacement[] };
    aInB: { house5: CrossHousePlacement[]; house7: CrossHousePlacement[] };
  };
  composite: LoveComposite;
  /** Somme pondérée des contacts harmonieux (aspects + signatures). */
  harmony: number;
  /** Somme pondérée des contacts tendus. */
  tension: number;
  /** Somme pondérée des contacts intenses (ni l'un ni l'autre : fusion, Pluton, Lilith…). */
  intensity: number;
  /** Part de l'harmonie dans harmonie + tension, en pourcentage. */
  harmonyShare: number;
  /** Part des signatures qui portent sur le partenariat, en pourcentage (null sans signature). */
  convergence: number | null;
  /** Correction à ajouter au score brut de compatibilité dans l'onglet amoureux. */
  scoreBonus: number;
  /** Une des deux heures de naissance manque : angles, Vertex, Part de Fortune et maisons sont écartés pour elle. */
  partial: boolean;
}

/** Orbe au centième, et un cran de moins pour une signature d'aspect large (plus de 4°). */
function settleOrb(s: LoveSignature): LoveSignature {
  if (s.orb === undefined) return s;
  return { ...s, orb: Math.round(s.orb * 100) / 100, strength: s.orb > 4 ? clampStrength(s.strength - 1) : s.strength };
}

/** Poids d'une signature dans les indices, par rapport aux aspects pondérés. */
const SIGNATURE_WEIGHT = 1.5;
// Poids d'un cran de signature dans le score de compatibilité brut
// (sigmoïde d'échelle 6, voir compatibility-score.ts). Seules les
// signatures ++ et +++ comptent, pour 1 et 2 crans : les signatures +
// sont trop courantes (un couple pris au hasard en a une demi-douzaine)
// pour distinguer un couple d'un autre. Mesuré sur 150 couples tirés au
// hasard : le pourcentage médian gagne environ 7 points dans l'onglet
// amoureux, 16 points pour les 10 % de couples les mieux dotés ; une
// signature +++ seule (Junon sur le Descendant) vaut une dizaine de points.
const SCORE_PER_STEP = 1.5;

export function computeLoveReading(
  chartA: NatalChart,
  chartB: NatalChart,
  labelA: string,
  labelB: string,
  locale: Locale = "fr"
): LoveReading {
  const a: Who = { label: labelA, love: buildLoveChart(chartA) };
  const b: Who = { label: labelB, love: buildLoveChart(chartB) };

  const aspects = computeLoveAspects(a.love, b.love);
  const { composite, signatures: compositeSignatures } = compositeReading(chartA, chartB, a, b, locale);

  const signatures = [
    ...directionalSignatures(a, b, locale),
    ...directionalSignatures(b, a, locale),
    ...mutualSignatures(a, b, locale),
    ...houseSignatures(a, b, locale),
    ...houseSignatures(b, a, locale),
    ...compositeSignatures,
  ]
    .map(settleOrb)
    .sort(
    (x, y) =>
      y.strength - x.strength ||
      Number(y.partnership) - Number(x.partnership) ||
      (x.orb ?? 99) - (y.orb ?? 99)
  );

  let harmony = 0;
  let tension = 0;
  let intensity = 0;
  for (const asp of aspects) {
    if (asp.tone === "harmony") harmony += asp.weight;
    else if (asp.tone === "tension") tension += asp.weight;
    else intensity += asp.weight;
  }
  let partnershipStrength = 0;
  let totalStrength = 0;
  let scoreBonus = 0;
  for (const s of signatures) {
    const w = s.strength * SIGNATURE_WEIGHT;
    if (s.tone === "harmony") harmony += w;
    else if (s.tone === "tension") tension += w;
    else intensity += w;
    totalStrength += s.strength;
    if (s.partnership) partnershipStrength += s.strength;
    if (s.strength >= 2) {
      scoreBonus += (s.strength - 1) * SCORE_PER_STEP * (s.tone === "harmony" ? 1 : s.tone === "tension" ? -1 : 0.3);
    }
  }

  const round = (n: number) => Math.round(n * 10) / 10;
  return {
    signatures,
    aspects,
    houses: { bInA: crossHouses(a.love, b.love), aInB: crossHouses(b.love, a.love) },
    composite,
    harmony: round(harmony),
    tension: round(tension),
    intensity: round(intensity),
    harmonyShare: harmony + tension === 0 ? 50 : Math.round((harmony / (harmony + tension)) * 100),
    convergence: totalStrength === 0 ? null : Math.round((partnershipStrength / totalStrength) * 100),
    scoreBonus: round(scoreBonus),
    partial: !a.love.reliable || !b.love.reliable,
  };
}
