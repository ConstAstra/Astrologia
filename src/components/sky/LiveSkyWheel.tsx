"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import type { LiveSky, LiveSkyBody, LiveSkyPlanet } from "@/lib/astro/live-sky";
import type { AspectKey, ZodiacSign } from "@/lib/astro/types";

/**
 * Roue du ciel en direct pour l'accueil : les vraies positions des dix
 * planètes à l'heure du rendu, puis recalculées dans le navigateur quand on
 * fait défiler le temps. Le module de calcul (astronomy-engine) n'est chargé
 * qu'au premier geste sur le curseur, pour ne pas alourdir la page.
 */

export interface LiveSkyLabels {
  locale: "fr" | "en";
  planets: Record<LiveSkyPlanet, { name: string; symbol: string; keyword: string }>;
  signs: { key: ZodiacSign; name: string; symbol: string; element: "Feu" | "Terre" | "Air" | "Eau" }[];
  aspects: Record<AspectKey, { name: string; tone: "harmonieux" | "tendu" | "neutre" }>;
}

const TEXT = {
  fr: {
    live: "En direct",
    shifted: "Ciel simulé",
    scrub: "Faire défiler le temps",
    play: "Lancer le temps",
    pause: "Mettre en pause",
    now: "Revenir à maintenant",
    hint: "Touchez une planète pour voir où elle est et avec qui elle dialogue.",
    summary: (sun: string, moon: string) => `Soleil en ${sun}, Lune en ${moon}.`,
    at: (deg: number, sign: string) => `à ${deg}° ${sign}`,
    retro: "rétrograde",
    talksAbout: (_name: string, keyword: string) => `Ce dont il est question : ${keyword}.`,
    noAspect: "Aucun aspect majeur avec les autres planètes en ce moment.",
    aspectsTitle: "Ses liens du moment :",
    days: (n: number) => (n === 0 ? "maintenant" : `${n > 0 ? "+" : "−"}${Math.abs(n)} j`),
    timeZone: "Europe/Paris",
    wheelLabel: "Roue du ciel actuel : position des planètes dans les signes du zodiaque",
  },
  en: {
    live: "Live",
    shifted: "Simulated sky",
    scrub: "Scroll through time",
    play: "Run time",
    pause: "Pause",
    now: "Back to now",
    hint: "Tap a planet to see where it is and which planets it is talking to.",
    summary: (sun: string, moon: string) => `Sun in ${sun}, Moon in ${moon}.`,
    at: (deg: number, sign: string) => `at ${deg}° ${sign}`,
    retro: "retrograde",
    talksAbout: (_name: string, keyword: string) => `What it covers: ${keyword}.`,
    noAspect: "No major aspect with the other planets right now.",
    aspectsTitle: "Its current links:",
    days: (n: number) => (n === 0 ? "now" : `${n > 0 ? "+" : "−"}${Math.abs(n)} d`),
    timeZone: "UTC",
    wheelLabel: "Wheel of the current sky: planet positions in the zodiac signs",
  },
} as const;

const ELEMENT_COLOR = { Feu: "#e0784f", Terre: "#8fcb9e", Air: "#d98aa6", Eau: "#8aa6d9" } as const;
const TONE_COLOR = { harmonieux: "#8fcb9e", tendu: "#e0784f", neutre: "#f7c391" } as const;

const SIZE = 480;
const C = SIZE / 2;
const R_OUT = 232;
const R_ZODIAC_IN = 192;
const R_PLANET = 164;
const R_ASPECT = 112;
const RANGE_DAYS = 120;
const PLAY_DAYS_PER_SECOND = 3;
const DAY_MS = 86_400_000;
const TEXT_GLYPH = "\uFE0E";

/** 0° Bélier à gauche, signes dans le sens inverse des aiguilles d'une montre, comme sur une roue de thème. */
function xy(longitude: number, r: number) {
  const theta = ((180 + longitude) * Math.PI) / 180;
  // Arrondi au centième : le serveur et le navigateur ne donnent pas toujours
  // exactement les mêmes décimales pour cos/sin, ce qui casserait l'hydratation.
  return { x: Math.round((C + r * Math.cos(theta)) * 100) / 100, y: Math.round((C - r * Math.sin(theta)) * 100) / 100 };
}

function wedgePath(start: number, end: number, rOuter: number, rInner: number) {
  const a = xy(start, rOuter);
  const b = xy(end, rOuter);
  const c = xy(end, rInner);
  const d = xy(start, rInner);
  // Longitudes croissantes = sens trigonométrique, donc balayage "0" en coordonnées écran.
  return `M ${a.x} ${a.y} A ${rOuter} ${rOuter} 0 0 0 ${b.x} ${b.y} L ${c.x} ${c.y} A ${rInner} ${rInner} 0 0 1 ${d.x} ${d.y} Z`;
}

/** Répartit les planètes trop proches sur des anneaux intérieurs pour qu'elles ne se chevauchent pas. */
function layoutBodies(bodies: LiveSkyBody[]) {
  const sorted = [...bodies].sort((a, b) => a.longitude - b.longitude);
  const placed: { body: LiveSkyBody; r: number }[] = [];
  for (const body of sorted) {
    let tier = 0;
    while (
      tier < 3 &&
      placed.some((p) => {
        const d = Math.abs(((p.body.longitude - body.longitude + 540) % 360) - 180);
        return p.r === R_PLANET - tier * 26 && d < 9;
      })
    ) {
      tier++;
    }
    placed.push({ body, r: R_PLANET - tier * 26 });
  }
  return placed;
}

function signOfLongitude(longitude: number) {
  return Math.floor((((longitude % 360) + 360) % 360) / 30);
}

export function LiveSkyWheel({ initial, labels, className = "" }: { initial: LiveSky; labels: LiveSkyLabels; className?: string }) {
  const t = TEXT[labels.locale];
  const [sky, setSky] = useState<LiveSky>(initial);
  const [offset, setOffset] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [selected, setSelected] = useState<LiveSkyPlanet | null>(null);
  const engine = useRef<typeof import("@/lib/astro/live-sky") | null>(null);
  const offsetRef = useRef(0);
  const sliderId = useId();

  const baseAt = useRef(initial.at);

  const recompute = useCallback((days: number) => {
    offsetRef.current = days;
    setOffset(days);
    const apply = (mod: typeof import("@/lib/astro/live-sky")) =>
      setSky(mod.computeLiveSky(new Date(baseAt.current + offsetRef.current * DAY_MS)));
    if (engine.current) {
      apply(engine.current);
      return;
    }
    import("@/lib/astro/live-sky").then((mod) => {
      engine.current = mod;
      apply(mod);
    });
  }, []);

  // La page est régénérée toutes les heures : une fois affichée, on recale
  // la roue sur l'heure réelle du visiteur, sans bloquer le premier rendu.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      baseAt.current = Date.now();
      if (offsetRef.current === 0) recompute(0);
    }, 600);
    return () => window.clearTimeout(timer);
  }, [recompute]);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    function step(now: number) {
      const dt = (now - last) / 1000;
      last = now;
      const next = offsetRef.current + dt * PLAY_DAYS_PER_SECOND;
      if (next >= RANGE_DAYS) {
        recompute(RANGE_DAYS);
        setPlaying(false);
        return;
      }
      recompute(Math.round(next * 24) / 24);
      raf = requestAnimationFrame(step);
    }
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [playing, recompute]);

  const layout = useMemo(() => layoutBodies(sky.bodies), [sky.bodies]);
  const byKey = useMemo(() => new Map(sky.bodies.map((b) => [b.key, b])), [sky.bodies]);

  const dateLabel = useMemo(
    () =>
      new Intl.DateTimeFormat(labels.locale === "fr" ? "fr-FR" : "en-GB", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: t.timeZone,
      }).format(new Date(sky.at)),
    [labels.locale, sky.at, t.timeZone]
  );

  const sun = byKey.get("sun");
  const moon = byKey.get("moon");
  const selectedBody = selected ? byKey.get(selected) : undefined;
  const selectedAspects = selected ? sky.aspects.filter((a) => a.a === selected || a.b === selected) : [];

  function toggle(key: LiveSkyPlanet) {
    setSelected((current) => (current === key ? null : key));
  }

  return (
    <div className={`live-sky ${className}`}>
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="live-sky-wheel w-full h-auto"
        role="img"
        aria-label={t.wheelLabel}
        onClick={(e) => {
          if (!(e.target as Element).closest(".live-sky-planet")) setSelected(null);
        }}
      >
        <defs>
          <radialGradient id="live-sky-disc" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--gold)" stopOpacity="0.16" />
            <stop offset="55%" stopColor="var(--violet)" stopOpacity="0.07" />
            <stop offset="100%" stopColor="var(--background)" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx={C} cy={C} r={R_OUT} fill="url(#live-sky-disc)" />

        {labels.signs.map((sign, i) => {
          const start = i * 30;
          const mid = xy(start + 15, (R_OUT + R_ZODIAC_IN) / 2);
          const lit = selectedBody ? signOfLongitude(selectedBody.longitude) === i : false;
          return (
            <g key={sign.key}>
              <path
                d={wedgePath(start, start + 30, R_OUT, R_ZODIAC_IN)}
                fill={ELEMENT_COLOR[sign.element]}
                fillOpacity={lit ? 0.32 : i % 2 === 0 ? 0.13 : 0.07}
                stroke="var(--border-soft)"
                strokeWidth={0.75}
                className="live-sky-wedge"
              >
                <title>{sign.name}</title>
              </path>
              <text
                x={mid.x}
                y={mid.y}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={19}
                fill={lit ? "var(--foreground)" : "var(--gold-strong)"}
                opacity={lit ? 1 : 0.85}
                aria-hidden="true"
              >
                {sign.symbol + TEXT_GLYPH}
              </text>
            </g>
          );
        })}

        {Array.from({ length: 72 }, (_, i) => {
          const lon = i * 5;
          const a = xy(lon, R_ZODIAC_IN);
          const b = xy(lon, R_ZODIAC_IN - (i % 6 === 0 ? 9 : 4));
          return (
            <line key={lon} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="var(--gold-strong)" strokeOpacity={i % 6 === 0 ? 0.5 : 0.25} strokeWidth={1} />
          );
        })}

        <circle cx={C} cy={C} r={R_ASPECT} fill="none" stroke="var(--border-soft)" strokeWidth={1} />

        <g className="live-sky-aspects">
          {sky.aspects.map((aspect) => {
            if (aspect.aspect === "conjunction") return null;
            const a = byKey.get(aspect.a);
            const b = byKey.get(aspect.b);
            if (!a || !b) return null;
            const p = xy(a.longitude, R_ASPECT);
            const q = xy(b.longitude, R_ASPECT);
            const involved = selected ? aspect.a === selected || aspect.b === selected : true;
            const tone = labels.aspects[aspect.aspect].tone;
            return (
              <line
                key={`${aspect.a}-${aspect.b}`}
                x1={p.x}
                y1={p.y}
                x2={q.x}
                y2={q.y}
                pathLength={1}
                stroke={TONE_COLOR[tone]}
                strokeWidth={selected && involved ? 2.2 : 1.2}
                strokeOpacity={selected ? (involved ? 0.95 : 0.08) : 0.55}
                strokeLinecap="round"
                className="live-sky-aspect"
              />
            );
          })}
        </g>

        {layout.map(({ body, r }) => {
          const meta = labels.planets[body.key];
          const anchor = xy(body.longitude, R_ZODIAC_IN);
          const tick = xy(body.longitude, R_ZODIAC_IN - 12);
          const pos = xy(body.longitude, r);
          const dot = xy(body.longitude, R_ASPECT);
          const isSelected = selected === body.key;
          const dimmed =
            selected !== null &&
            !isSelected &&
            !selectedAspects.some((a) => a.a === body.key || a.b === body.key);
          return (
            <g
              key={body.key}
              role="button"
              tabIndex={0}
              aria-pressed={isSelected}
              aria-label={meta.name}
              className="live-sky-planet"
              opacity={dimmed ? 0.35 : 1}
              onClick={() => setSelected(body.key)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  toggle(body.key);
                }
              }}
              onMouseEnter={() => setSelected(body.key)}
            >
              <line x1={anchor.x} y1={anchor.y} x2={tick.x} y2={tick.y} stroke="var(--foreground)" strokeWidth={1.5} strokeOpacity={0.8} />
              <circle cx={dot.x} cy={dot.y} r={2.5} fill="var(--gold-strong)" />
              <circle
                cx={pos.x}
                cy={pos.y}
                r={16.5}
                fill="var(--surface-solid)"
                stroke={isSelected ? "var(--pop-strong)" : "var(--gold-strong)"}
                strokeOpacity={isSelected ? 1 : 0.45}
                strokeWidth={isSelected ? 2 : 1}
                className={isSelected ? "live-sky-halo" : undefined}
              />
              <text
                x={pos.x}
                y={pos.y + 0.5}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={20}
                fill={body.key === "sun" || body.key === "moon" ? "var(--gold-strong)" : "var(--foreground)"}
              >
                {meta.symbol + TEXT_GLYPH}
              </text>
              {body.retrograde && (
                <text x={pos.x + 13} y={pos.y + 14} fontSize={10} fontWeight={700} fill="var(--terracotta)" aria-hidden="true">
                  R
                </text>
              )}
            </g>
          );
        })}
      </svg>

      <div className="mt-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs">
          <span className="inline-flex items-center gap-2 font-semibold uppercase tracking-[0.18em] text-gold-strong">
            <span className={`live-sky-dot ${offset === 0 ? "is-live" : ""}`} aria-hidden="true" />
            {offset === 0 ? t.live : t.shifted}
          </span>
          <span className="text-muted first-letter:uppercase tabular-nums">{dateLabel}</span>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              if (!playing && offsetRef.current >= RANGE_DAYS) recompute(0);
              setPlaying((p) => !p);
            }}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold/50 bg-gold/10 text-gold-strong transition hover:bg-gold/20"
            aria-label={playing ? t.pause : t.play}
            title={playing ? t.pause : t.play}
          >
            {playing ? (
              <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden="true">
                <rect x="3" y="2" width="3.5" height="12" rx="1" fill="currentColor" />
                <rect x="9.5" y="2" width="3.5" height="12" rx="1" fill="currentColor" />
              </svg>
            ) : (
              <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden="true">
                <path d="M4 2.5v11l9-5.5z" fill="currentColor" />
              </svg>
            )}
          </button>
          <label htmlFor={sliderId} className="sr-only">
            {t.scrub}
          </label>
          <input
            id={sliderId}
            type="range"
            min={-RANGE_DAYS}
            max={RANGE_DAYS}
            step={0.25}
            value={offset}
            onChange={(e) => {
              setPlaying(false);
              recompute(Number(e.target.value));
            }}
            className="live-sky-range flex-1"
            aria-valuetext={t.days(Math.round(offset))}
          />
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              recompute(0);
            }}
            disabled={offset === 0}
            className="shrink-0 rounded-full px-2.5 py-1 text-xs text-muted transition hover:text-foreground disabled:opacity-40"
          >
            {t.now}
          </button>
        </div>

        <div aria-live="polite" className="min-h-[4.5rem] rounded-xl border border-border-soft bg-surface/60 px-4 py-3 text-sm leading-relaxed">
          {selectedBody ? (
            <>
              <p className="text-foreground">
                <span className="font-semibold">
                  {labels.planets[selectedBody.key].symbol + TEXT_GLYPH} {labels.planets[selectedBody.key].name}
                </span>{" "}
                {t.at(Math.floor(selectedBody.longitude % 30), labels.signs[signOfLongitude(selectedBody.longitude)].name)}
                {selectedBody.retrograde && <span className="text-terracotta">, {t.retro}</span>}.{" "}
                <span className="text-muted">
                  {t.talksAbout(labels.planets[selectedBody.key].name, labels.planets[selectedBody.key].keyword)}
                </span>
              </p>
              <p className="mt-1.5 text-xs text-muted">
                {selectedAspects.length === 0 ? (
                  t.noAspect
                ) : (
                  <>
                    {t.aspectsTitle}{" "}
                    {selectedAspects.map((a, i) => {
                      const other = a.a === selectedBody.key ? a.b : a.a;
                      const meta = labels.aspects[a.aspect];
                      return (
                        <span key={`${a.a}-${a.b}`}>
                          {i > 0 && ", "}
                          <span style={{ color: TONE_COLOR[meta.tone] }}>{meta.name.toLowerCase()}</span>{" "}
                          {labels.planets[other].name}
                        </span>
                      );
                    })}
                    .
                  </>
                )}
              </p>
            </>
          ) : (
            <>
              {sun && moon && (
                <p className="text-foreground">
                  {t.summary(labels.signs[signOfLongitude(sun.longitude)].name, labels.signs[signOfLongitude(moon.longitude)].name)}
                </p>
              )}
              <p className="mt-1 text-xs text-muted">{t.hint}</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
