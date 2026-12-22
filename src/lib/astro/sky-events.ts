import { Astronomy, computePlanetPoint } from "./ephemeris";
import { signOf } from "./signs";
import type { PlanetKey, ZodiacSign } from "./types";

// Événements du ciel "pour tout le monde" (sans thème natal) : rétrogrades,
// lunaisons, éclipses, changements de signe. Alimente la section "Le ciel du
// moment" de la page Actualités, recalculée régulièrement plutôt qu'écrite à
// la main, pour qu'elle ne soit jamais périmée.

const DAY_MS = 86_400_000;

export const RETROGRADE_PLANETS = ["mercury", "venus", "mars", "jupiter", "saturn", "uranus", "neptune", "pluto"] as const;
export type RetrogradePlanet = (typeof RETROGRADE_PLANETS)[number];

// Planètes dont un changement de signe se remarque à l'échelle d'un mois.
// Uranus, Neptune et Pluton changent de signe tous les 7 à 20 ans : leurs
// entrées en signe sont trop rares pour cette liste.
export const INGRESS_PLANETS = ["sun", "mercury", "venus", "mars", "jupiter", "saturn"] as const;
export type IngressPlanet = (typeof INGRESS_PLANETS)[number];

type MovingPlanet = Exclude<PlanetKey, "northNode" | "moon">;

function isRetrograde(planet: MovingPlanet, date: Date): boolean {
  return computePlanetPoint(planet, new Astronomy.AstroTime(date)).retrograde === true;
}

function longitude(planet: MovingPlanet | "moon", date: Date): number {
  return computePlanetPoint(planet, new Astronomy.AstroTime(date)).longitude;
}

/**
 * Premier instant de ]from, from + days] où `test` change de valeur, à
 * l'heure près, ou null s'il ne change pas. Avance jour par jour (aucune
 * rétrograde ni aucun changement de signe ne dure moins d'un jour), puis
 * resserre par dichotomie.
 */
function findChange(from: Date, days: number, test: (date: Date) => boolean): Date | null {
  const initial = test(from);
  let previous = from.getTime();
  for (let i = 1; i <= days; i++) {
    const current = from.getTime() + i * DAY_MS;
    if (test(new Date(current)) !== initial) {
      let lo = previous;
      let hi = current;
      while (hi - lo > 3_600_000) {
        const mid = (lo + hi) / 2;
        if (test(new Date(mid)) === initial) lo = mid;
        else hi = mid;
      }
      return new Date(hi);
    }
    previous = current;
  }
  return null;
}

/** Instant (à l'heure près) où `test` a pris sa valeur actuelle, en remontant au plus `days` jours. */
function findStart(from: Date, days: number, test: (date: Date) => boolean): Date | null {
  const initial = test(from);
  let next = from.getTime();
  for (let i = 1; i <= days; i++) {
    const current = from.getTime() - i * DAY_MS;
    if (test(new Date(current)) !== initial) {
      let lo = current;
      let hi = next;
      while (hi - lo > 3_600_000) {
        const mid = (lo + hi) / 2;
        if (test(new Date(mid)) === initial) hi = mid;
        else lo = mid;
      }
      return new Date(hi);
    }
    next = current;
  }
  return null;
}

export interface RetrogradePeriod {
  planet: RetrogradePlanet;
  /** Station rétrograde (null si au-delà de la fenêtre de recherche). */
  start: Date | null;
  /** Station directe (null si au-delà de la fenêtre de recherche). */
  end: Date | null;
  /** Signe où se trouve la planète au moment de la station rétrograde, ou maintenant. */
  sign: ZodiacSign;
}

// Les rétrogrades les plus longues (Pluton, Neptune) durent un peu plus de
// cinq mois ; on cherche donc sur six mois de part et d'autre.
const RETROGRADE_SEARCH_DAYS = 190;

/** Planètes rétrogrades en ce moment, avec le début et la fin de leur rétrogradation. */
export function currentRetrogrades(now: Date = new Date()): RetrogradePeriod[] {
  const out: RetrogradePeriod[] = [];
  for (const planet of RETROGRADE_PLANETS) {
    const test = (date: Date) => isRetrograde(planet, date);
    if (!test(now)) continue;
    const start = findStart(now, RETROGRADE_SEARCH_DAYS, test);
    const end = findChange(now, RETROGRADE_SEARCH_DAYS, test);
    out.push({ planet, start, end, sign: signOf(longitude(planet, start ?? now)) });
  }
  return out;
}

/** Rétrogrades qui commencent dans les `days` prochains jours. */
export function upcomingRetrogrades(now: Date = new Date(), days = 120): RetrogradePeriod[] {
  const out: RetrogradePeriod[] = [];
  for (const planet of RETROGRADE_PLANETS) {
    const test = (date: Date) => isRetrograde(planet, date);
    if (test(now)) continue;
    const start = findChange(now, days, test);
    if (!start) continue;
    const end = findChange(start, RETROGRADE_SEARCH_DAYS, test);
    out.push({ planet, start, end, sign: signOf(longitude(planet, start)) });
  }
  return out.sort((a, b) => a.start!.getTime() - b.start!.getTime());
}

export interface Lunation {
  kind: "new" | "full";
  date: Date;
  /** Signe de la Lune au moment exact de la lunaison. */
  sign: ZodiacSign;
}

/** Les `count` prochaines nouvelles et pleines lunes. */
export function upcomingLunations(now: Date = new Date(), count = 4): Lunation[] {
  const out: Lunation[] = [];
  let quarter = Astronomy.SearchMoonQuarter(now);
  while (out.length < count) {
    if (quarter.quarter === 0 || quarter.quarter === 2) {
      const date = quarter.time.date;
      out.push({ kind: quarter.quarter === 0 ? "new" : "full", date, sign: signOf(longitude("moon", date)) });
    }
    quarter = Astronomy.NextMoonQuarter(quarter);
  }
  return out;
}

export interface Eclipse {
  body: "sun" | "moon";
  kind: "total" | "partial" | "annular" | "penumbral";
  date: Date;
  sign: ZodiacSign;
}

/** Éclipses de Soleil et de Lune dans les `days` prochains jours, dans l'ordre. */
export function upcomingEclipses(now: Date = new Date(), days = 365): Eclipse[] {
  const limit = now.getTime() + days * DAY_MS;
  const out: Eclipse[] = [];

  let lunar = Astronomy.SearchLunarEclipse(now);
  while (lunar.peak.date.getTime() <= limit) {
    const date = lunar.peak.date;
    out.push({ body: "moon", kind: lunar.kind as Eclipse["kind"], date, sign: signOf(longitude("moon", date)) });
    lunar = Astronomy.NextLunarEclipse(lunar.peak);
  }

  let solar = Astronomy.SearchGlobalSolarEclipse(now);
  while (solar.peak.date.getTime() <= limit) {
    const date = solar.peak.date;
    out.push({ body: "sun", kind: solar.kind as Eclipse["kind"], date, sign: signOf(longitude("sun", date)) });
    solar = Astronomy.NextGlobalSolarEclipse(solar.peak);
  }

  return out.sort((a, b) => a.date.getTime() - b.date.getTime());
}

export interface Ingress {
  planet: IngressPlanet;
  date: Date;
  sign: ZodiacSign;
  /** Vrai quand la planète revient dans le signe précédent pendant une rétrogradation. */
  retrograde: boolean;
}

/** Entrées en signe du Soleil et des planètes visibles dans les `days` prochains jours. */
export function upcomingIngresses(now: Date = new Date(), days = 31): Ingress[] {
  const out: Ingress[] = [];
  for (const planet of INGRESS_PLANETS) {
    let from = now;
    let remaining = days;
    while (remaining > 0) {
      const sign = signOf(longitude(planet, from));
      const change = findChange(from, remaining, (date) => signOf(longitude(planet, date)) === sign);
      if (!change) break;
      out.push({
        planet,
        date: change,
        sign: signOf(longitude(planet, change)),
        retrograde: planet !== "sun" && isRetrograde(planet, change),
      });
      remaining -= Math.ceil((change.getTime() - from.getTime()) / DAY_MS);
      from = new Date(change.getTime() + 3_600_000);
    }
  }
  return out.sort((a, b) => a.date.getTime() - b.date.getTime());
}

export interface SkyNow {
  sun: ZodiacSign;
  moon: ZodiacSign;
  retrogrades: RetrogradePeriod[];
  upcomingRetrogrades: RetrogradePeriod[];
  lunations: Lunation[];
  eclipses: Eclipse[];
  ingresses: Ingress[];
}

export function computeSkyNow(now: Date = new Date()): SkyNow {
  return {
    sun: signOf(longitude("sun", now)),
    moon: signOf(longitude("moon", now)),
    retrogrades: currentRetrogrades(now),
    upcomingRetrogrades: upcomingRetrogrades(now),
    lunations: upcomingLunations(now),
    eclipses: upcomingEclipses(now),
    ingresses: upcomingIngresses(now),
  };
}
