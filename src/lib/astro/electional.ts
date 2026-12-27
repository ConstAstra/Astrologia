import { computeMoonPhase } from "./moonphase";
import { computeTransitAspects, computeTransitingPositions } from "./transits";
import type { TransitAspect } from "./transits";
import type { AspectKey, NatalChart, PlanetKey, PointKey } from "./types";

// Astrologie élective : pour un type de projet, repérer parmi des dates
// possibles celles où le ciel réunit plutôt des facteurs favorables, ou
// plutôt des facteurs de friction. Chaque jour reçoit une liste de facteurs
// explicites (jamais un score opaque seul) : l'utilisateur voit pourquoi un
// jour ressort, et reste libre d'en tenir compte ou non.

export const PROJECT_TYPES = [
  "lancement",
  "signature",
  "entretien",
  "rencontre",
  "creation",
  "demenagement",
  "cloture",
] as const;
export type ProjectType = (typeof PROJECT_TYPES)[number];

export function isProjectType(value: unknown): value is ProjectType {
  return typeof value === "string" && (PROJECT_TYPES as readonly string[]).includes(value);
}

interface ProjectProfile {
  /** Points natals que le projet concerne directement. */
  focus: PointKey[];
  /** Phase lunaire que la tradition préfère pour ce type de projet. */
  moon: "waxing" | "waning";
  /** Planètes dont la rétrogradation pèse sur ce projet. */
  retrogrades: PlanetKey[];
}

// Repris de la tradition élective (Mercure pour l'écrit et les contrats,
// Vénus pour le lien et la création, Mars pour l'initiative, Saturne pour
// ce qui doit tenir dans la durée), volontairement resserré à quelques
// points par projet pour que le calendrier reste lisible.
export const PROJECT_PROFILES: Record<ProjectType, ProjectProfile> = {
  lancement: { focus: ["sun", "mars", "jupiter", "mc"], moon: "waxing", retrogrades: ["mercury", "mars"] },
  signature: { focus: ["mercury", "saturn", "jupiter"], moon: "waxing", retrogrades: ["mercury"] },
  entretien: { focus: ["mercury", "sun", "mc", "jupiter"], moon: "waxing", retrogrades: ["mercury"] },
  rencontre: { focus: ["venus", "moon", "mars"], moon: "waxing", retrogrades: ["venus"] },
  creation: { focus: ["venus", "sun", "moon", "neptune"], moon: "waxing", retrogrades: ["venus"] },
  demenagement: { focus: ["moon", "saturn", "venus"], moon: "waxing", retrogrades: ["mercury"] },
  cloture: { focus: ["saturn", "pluto", "moon"], moon: "waning", retrogrades: [] },
};

const BENEFICS = new Set<PlanetKey>(["venus", "jupiter"]);
// Planètes lentes : un même aspect dure des semaines, il colore toute la
// période au lieu de départager des jours voisins. Elles sont donc sorties
// du score quotidien et présentées à part, comme toile de fond (voir
// periodBackground).
export const SLOW_PLANETS = new Set<PlanetKey>(["jupiter", "saturn", "uranus", "neptune", "pluto"]);
const HEAVY = new Set<PlanetKey>(["mars", "saturn", "uranus", "neptune", "pluto"]);

// La Lune ne fait que passer (un jour, deux au plus sur un même aspect) :
// elle départage des jours voisins sans écraser les transits qui durent.
const TRANSIT_WEIGHT: Partial<Record<PlanetKey, number>> = {
  moon: 0.5,
  sun: 1,
  mercury: 1,
  venus: 1,
  mars: 1,
  jupiter: 1.2,
  saturn: 1.2,
  uranus: 0.8,
  neptune: 0.8,
  pluto: 0.8,
};

const MOON_MATCH = 0.75;
const MOON_MISMATCH = -0.5;
// La rétrogradation de la planète clé d'un projet (Mercure pour signer) est
// la règle la plus constante de la tradition élective : elle doit pouvoir
// rendre un jour "exigeant" même sous une lune favorable.
const RETROGRADE_WEIGHT = -2;
// Un aspect au thème qui ne touche pas un point du projet, mais dont la
// planète en transit EST l'une des planètes du projet, compte un peu moins.
const INDIRECT_RELEVANCE = 0.6;
const PERSONAL_POINTS = new Set<PointKey>(["sun", "moon", "mercury", "venus", "mars", "asc", "mc"]);

// Seuils de lecture du score d'un jour. Sans thème (version gratuite), seuls
// la phase lunaire et les rétrogrades comptent : une lune favorable suffit
// à rendre le jour "porteur", une rétrograde à le rendre "exigeant".
export const THRESHOLDS = {
  personal: { supportive: 1, demanding: -1 },
  collective: { supportive: 0.7, demanding: -1.2 },
} as const;

export type FactorTone = "supportive" | "demanding";

export interface TransitFactor {
  kind: "transit";
  tone: FactorTone;
  weight: number;
  transitingPlanet: PlanetKey;
  natalPoint: PointKey;
  aspect: AspectKey;
  /** Écart à l'exact, en degrés (positif). */
  distance: number;
}

export type DayFactor =
  | { kind: "moon"; tone: FactorTone; weight: number; waxing: boolean; preferred: ProjectProfile["moon"] }
  | { kind: "retrograde"; tone: "demanding"; weight: number; planet: PlanetKey }
  | TransitFactor;

export type DayTier = "supportive" | "neutral" | "demanding";

export interface ElectionalDay {
  /** "YYYY-MM-DD" */
  date: string;
  score: number;
  tier: DayTier;
  /** Facteurs comptés dans le score, du plus au moins influent. */
  factors: DayFactor[];
  /** Transits des planètes lentes ce jour-là : affichés, jamais comptés dans le score. */
  background: TransitFactor[];
  moonPhase: string;
  waxing: boolean;
}

/** Valeur d'un aspect pour un projet : positive si porteur, négative si exigeant. */
function aspectValue(aspect: AspectKey, transitingPlanet: PlanetKey): number {
  switch (aspect) {
    case "trine":
      return 1;
    case "sextile":
      return 0.8;
    case "square":
      return -1;
    case "opposition":
      return -0.8;
    case "conjunction":
      if (BENEFICS.has(transitingPlanet)) return 1;
      if (HEAVY.has(transitingPlanet)) return -0.6;
      return 0.3;
    default:
      return 0;
  }
}

/** Contribution d'un transit au projet, 0 s'il ne le concerne pas. */
export function transitContribution(transit: TransitAspect, profile: ProjectProfile): number {
  if (!transit.major || transit.transitingPlanet === "northNode") return 0;
  const focus = new Set(profile.focus);
  let relevance = 0;
  if (focus.has(transit.natalPoint)) relevance = 1;
  else if (focus.has(transit.transitingPlanet) && PERSONAL_POINTS.has(transit.natalPoint)) relevance = INDIRECT_RELEVANCE;
  if (relevance === 0) return 0;
  const tightness = 0.5 + 0.5 * (1 - Math.min(1, Math.abs(transit.exact) / transit.orb));
  const weight = TRANSIT_WEIGHT[transit.transitingPlanet] ?? 1;
  return aspectValue(transit.aspect, transit.transitingPlanet) * weight * relevance * tightness;
}

function tierOf(score: number, personal: boolean): DayTier {
  const thresholds = personal ? THRESHOLDS.personal : THRESHOLDS.collective;
  if (score >= thresholds.supportive) return "supportive";
  if (score <= thresholds.demanding) return "demanding";
  return "neutral";
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

export function toDateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

/**
 * Évalue un jour pour un projet. Les dates sont lues à midi, heure du
 * serveur (comme la page des transits du jour, vers laquelle chaque jour
 * renvoie), une précision suffisante pour un calendrier au jour près.
 * Sans `chart`, seul le ciel collectif compte (phase lunaire, rétrogrades) :
 * c'est la version proposée sans Premium.
 */
export function evaluateDay(date: Date, project: ProjectType, chart: NatalChart | null): ElectionalDay {
  const profile = PROJECT_PROFILES[project];
  const factors: DayFactor[] = [];
  const background: TransitFactor[] = [];

  const moon = computeMoonPhase(date);
  const preferredNow = profile.moon === "waxing" ? moon.waxing : !moon.waxing;
  factors.push({
    kind: "moon",
    tone: preferredNow ? "supportive" : "demanding",
    weight: preferredNow ? MOON_MATCH : MOON_MISMATCH,
    waxing: moon.waxing,
    preferred: profile.moon,
  });

  if (profile.retrogrades.length > 0) {
    const positions = computeTransitingPositions(date);
    for (const planet of profile.retrogrades) {
      if (positions[planet].retrograde) {
        factors.push({ kind: "retrograde", tone: "demanding", weight: RETROGRADE_WEIGHT, planet });
      }
    }
  }

  if (chart) {
    for (const transit of computeTransitAspects(chart, date, { includeMinor: false })) {
      const weight = transitContribution(transit, profile);
      if (weight === 0) continue;
      const factor: TransitFactor = {
        kind: "transit",
        tone: weight > 0 ? "supportive" : "demanding",
        weight: round2(weight),
        transitingPlanet: transit.transitingPlanet,
        natalPoint: transit.natalPoint,
        aspect: transit.aspect,
        distance: Math.abs(transit.exact),
      };
      (SLOW_PLANETS.has(transit.transitingPlanet) ? background : factors).push(factor);
    }
  }

  factors.sort((a, b) => Math.abs(b.weight) - Math.abs(a.weight));
  background.sort((a, b) => Math.abs(b.weight) - Math.abs(a.weight));
  const score = round2(factors.reduce((sum, f) => sum + f.weight, 0));
  return {
    date: toDateKey(date),
    score,
    tier: tierOf(score, chart !== null),
    factors,
    background,
    moonPhase: moon.name,
    waxing: moon.waxing,
  };
}

/** Évalue `days` jours consécutifs à partir de `start` (lu à midi). */
export function evaluatePeriod(start: Date, days: number, project: ProjectType, chart: NatalChart | null): ElectionalDay[] {
  return Array.from({ length: days }, (_, i) =>
    evaluateDay(new Date(start.getFullYear(), start.getMonth(), start.getDate() + i, 12), project, chart)
  );
}

/**
 * Les jours qui réunissent le plus de facteurs favorables sur la période,
 * parmi ceux qui atteignent le seuil "porteur" : aucun si rien ne se
 * détache vraiment, plutôt que de promouvoir le moins mauvais des jours.
 */
export function bestDays(days: ElectionalDay[], count = 3): ElectionalDay[] {
  return days
    .filter((d) => d.tier === "supportive")
    .sort((a, b) => b.score - a.score || a.date.localeCompare(b.date))
    .slice(0, count);
}

export interface BackgroundTransit extends TransitFactor {
  /** Jour de la période où l'aspect est le plus serré ("YYYY-MM-DD"). */
  tightestOn: string;
}

/**
 * Les transits des planètes lentes actifs à un moment de la période, chacun
 * une seule fois, avec le jour où il est le plus serré : le climat de fond
 * de la période, commun à tous ses jours.
 */
export function periodBackground(days: ElectionalDay[]): BackgroundTransit[] {
  const byKey = new Map<string, BackgroundTransit>();
  for (const day of days) {
    for (const factor of day.background) {
      const key = `${factor.transitingPlanet}-${factor.aspect}-${factor.natalPoint}`;
      const current = byKey.get(key);
      if (!current || factor.distance < current.distance) {
        byKey.set(key, { ...factor, tightestOn: day.date });
      }
    }
  }
  return [...byKey.values()].sort((a, b) => Math.abs(b.weight) - Math.abs(a.weight));
}
