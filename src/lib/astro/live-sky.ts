import * as Astronomy from "astronomy-engine";
import { computePlanetPoint } from "./ephemeris";
import { computeAspects } from "./aspects";
import type { AspectKey, EclipticPoint, PlanetKey } from "./types";

/**
 * Positions du ciel à un instant donné, pour la roue "ciel en direct" de
 * l'accueil. Ne dépend que d'astronomy-engine (aucun accès serveur) : la
 * page la calcule au rendu, puis le navigateur la recalcule quand on fait
 * avancer le temps avec le curseur (module chargé à la demande).
 */

export const LIVE_SKY_PLANETS = [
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
] as const satisfies readonly Exclude<PlanetKey, "northNode">[];

export type LiveSkyPlanet = (typeof LIVE_SKY_PLANETS)[number];

export interface LiveSkyBody {
  key: LiveSkyPlanet;
  longitude: number;
  retrograde: boolean;
}

export interface LiveSkyAspect {
  a: LiveSkyPlanet;
  b: LiveSkyPlanet;
  aspect: AspectKey;
  exact: number;
}

export interface LiveSky {
  /** Instant du calcul, en millisecondes depuis l'époque Unix. */
  at: number;
  bodies: LiveSkyBody[];
  aspects: LiveSkyAspect[];
}

export function computeLiveSky(date: Date): LiveSky {
  const time = new Astronomy.AstroTime(date);
  const points: Partial<Record<LiveSkyPlanet, EclipticPoint>> = {};
  const bodies: LiveSkyBody[] = LIVE_SKY_PLANETS.map((key) => {
    const point = computePlanetPoint(key, time);
    points[key] = point;
    return {
      key,
      longitude: Math.round(point.longitude * 100) / 100,
      // La Lune et le Soleil ne rétrogradent jamais vus de la Terre.
      retrograde: key !== "sun" && key !== "moon" && point.retrograde === true,
    };
  });
  const aspects = computeAspects(points, [...LIVE_SKY_PLANETS], { includeMinor: false }).map((a) => ({
    a: a.a as LiveSkyPlanet,
    b: a.b as LiveSkyPlanet,
    aspect: a.aspect,
    exact: Math.round(a.exact * 10) / 10,
  }));
  return { at: date.getTime(), bodies, aspects };
}
