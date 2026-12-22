"use client";

import { useMemo, useRef, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import type { ChartDomains } from "@/lib/astro/interpretations/chart-domains";
import { grimoireBody, grimoireDisplay } from "./grimoire-fonts";
import { GrimoireCorner, GrimoireDivider, GrimoireEmblem } from "./GrimoireEmblems";

type ChapterKey = keyof ChartDomains;
type Locale = "fr" | "en";

const CHAPTER_ORDER: ChapterKey[] = ["general", "love", "money", "career", "spiritual"];
const ROMAN = ["I", "II", "III", "IV", "V"];

const TEXT: Record<
  Locale,
  {
    labels: Record<ChapterKey, string>;
    contents: string;
    chapter: (n: string) => string;
    minutes: (n: number) => string;
    previous: string;
    next: string;
    read: string;
    progress: (done: number, total: number) => string;
    end: string;
    tip: RegExp;
    planets: string[];
    signs: string[];
    connector: string;
  }
> = {
  fr: {
    labels: { general: "Vue d'ensemble", love: "Amour", money: "Argent", career: "Carrière", spiritual: "Spiritualité" },
    contents: "Sommaire",
    chapter: (n) => `Chapitre ${n}`,
    minutes: (n) => `${n} min de lecture`,
    previous: "Chapitre précédent",
    next: "Chapitre suivant",
    read: "lu",
    progress: (done: number, total: number) => `${done} chapitre${done > 1 ? "s" : ""} lu${done > 1 ? "s" : ""} sur ${total}`,
    end: "Fin du grimoire",
    tip: /(Ce qui aide\s?:[^.!?]*[.!?])/,
    planets: ["Soleil", "Lune", "Mercure", "Vénus", "Mars", "Jupiter", "Saturne", "Uranus", "Neptune", "Pluton", "Ascendant", "Milieu du Ciel", "Nœud Nord", "Chiron", "Junon"],
    signs: ["Bélier", "Taureau", "Gémeaux", "Cancer", "Lion", "Vierge", "Balance", "Scorpion", "Sagittaire", "Capricorne", "Verseau", "Poissons"],
    connector: "en",
  },
  en: {
    labels: { general: "Overview", love: "Love", money: "Money", career: "Career", spiritual: "Spiritual" },
    contents: "Contents",
    chapter: (n) => `Chapter ${n}`,
    minutes: (n) => `${n} min read`,
    previous: "Previous chapter",
    next: "Next chapter",
    read: "read",
    progress: (done: number, total: number) => `${done} of ${total} chapters read`,
    end: "End of the grimoire",
    tip: /(What helps\s?:[^.!?]*[.!?])/,
    planets: ["Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune", "Pluto", "Ascendant", "Midheaven", "North Node", "Chiron", "Juno"],
    signs: ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"],
    connector: "in",
  },
};

function paragraphsOf(text: string) {
  return text
    .split(/\n{2,}/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function readingMinutes(text: string) {
  return Math.max(1, Math.round(text.split(/\s+/).filter(Boolean).length / 220));
}

/** Met en relief les placements ("Vénus en Taureau") et les conseils ("Ce qui aide : …"). */
function useRichText(locale: Locale) {
  return useMemo(() => {
    const t = TEXT[locale];
    const placement = new RegExp(`((?:${t.planets.join("|")}) ${t.connector} (?:${t.signs.join("|")}))`, "g");

    function emphasize(chunk: string, keyBase: string): ReactNode[] {
      return chunk.split(placement).map((part, i) =>
        i % 2 === 1 ? (
          <strong key={`${keyBase}-${i}`} className="grimoire-placement">
            {part}
          </strong>
        ) : (
          part
        )
      );
    }

    return function render(paragraph: string, key: string): ReactNode[] {
      return paragraph.split(t.tip).map((part, i) => {
        if (i % 2 === 0) return emphasize(part, `${key}-${i}`);
        const colon = part.indexOf(":");
        return (
          <span key={`${key}-tip-${i}`} className="grimoire-tip">
            <span className="grimoire-tip-label">{part.slice(0, colon).trim()}</span>
            {emphasize(part.slice(colon + 1), `${key}-tipbody-${i}`)}
          </span>
        );
      });
    };
  }, [locale]);
}

/**
 * Le grimoire de synthèse : un livre ouvert, avec son sommaire de cinq
 * chapitres à gauche (ou en bandeau sur mobile) et la page du chapitre à
 * droite (emblème qui se trace, lettrine, conseils mis en relief, passage
 * au chapitre suivant). Volontairement sans détail d'aspect (déjà couvert
 * plus bas sur la page) : `aspectsNote` le rappelle une seule fois.
 */
export function GrimoireReveal({
  domains,
  title,
  subtitle,
  aspectsNote,
  locale = "fr",
}: {
  domains: ChartDomains;
  title: string;
  subtitle: string;
  aspectsNote: string;
  locale?: Locale;
}) {
  const t = TEXT[locale];
  const chapters = useMemo(() => CHAPTER_ORDER.filter((key) => domains[key]?.trim()), [domains]);
  const [active, setActive] = useState<ChapterKey>(chapters[0] ?? "general");
  const [visited, setVisited] = useState<Set<ChapterKey>>(() => new Set([chapters[0] ?? "general"]));
  const rootRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Partial<Record<ChapterKey, HTMLButtonElement | null>>>({});
  const render = useRichText(locale);

  const index = Math.max(0, chapters.indexOf(active));
  const paragraphs = paragraphsOf(domains[active] ?? "");

  function go(key: ChapterKey, { scroll = false, focus = false } = {}) {
    setActive(key);
    setVisited((prev) => new Set(prev).add(key));
    if (focus) tabRefs.current[key]?.focus();
    if (scroll && rootRef.current) {
      const top = rootRef.current.getBoundingClientRect().top;
      if (top < 0) rootRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function onTabKey(e: KeyboardEvent<HTMLButtonElement>) {
    const delta = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
    if (!delta) return;
    e.preventDefault();
    const next = chapters[(index + delta + chapters.length) % chapters.length];
    go(next, { focus: true });
  }

  const prevKey = index > 0 ? chapters[index - 1] : null;
  const nextKey = index < chapters.length - 1 ? chapters[index + 1] : null;

  return (
    <div ref={rootRef} className={`grimoire ${grimoireDisplay.variable} ${grimoireBody.variable} scroll-mt-24`}>
      <div className="grimoire-frame">
        <GrimoireCorner className="grimoire-corner left-2 top-2" />
        <GrimoireCorner className="grimoire-corner right-2 top-2 rotate-90" />
        <GrimoireCorner className="grimoire-corner bottom-2 right-2 rotate-180" />
        <GrimoireCorner className="grimoire-corner bottom-2 left-2 -rotate-90" />

        <header className="relative px-6 pt-9 text-center sm:px-12">
          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.32em] text-gold-strong/90">Grimoire</p>
          <h2 className="grimoire-title mt-2 text-balance text-4xl sm:text-5xl">{title}</h2>
          <p className="mx-auto mt-3 max-w-xl text-balance text-sm text-muted">{subtitle}</p>
          <GrimoireDivider className="mx-auto mt-5 h-3.5 w-60 text-gold-strong" />
        </header>

        <div className="relative grid grid-cols-[minmax(0,1fr)] gap-0 px-3 pb-4 pt-6 sm:px-6 lg:grid-cols-[15.5rem_minmax(0,1fr)] lg:gap-8 lg:px-8 lg:pb-8">
          <nav aria-label={t.contents} className="min-w-0 lg:pt-2">
            <p className="mb-3 hidden text-[0.7rem] font-semibold uppercase tracking-[0.28em] text-muted lg:block">{t.contents}</p>
            <div
              role="tablist"
              className="grimoire-toc -mx-3 flex snap-x gap-2 overflow-x-auto px-3 pb-3 lg:mx-0 lg:flex-col lg:gap-1 lg:overflow-visible lg:px-0 lg:pb-0"
            >
              {chapters.map((key, i) => {
                const isActive = key === active;
                return (
                  <button
                    key={key}
                    ref={(el) => {
                      tabRefs.current[key] = el;
                    }}
                    type="button"
                    role="tab"
                    id={`grimoire-tab-${key}`}
                    aria-selected={isActive}
                    aria-controls="grimoire-page"
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => go(key)}
                    onKeyDown={onTabKey}
                    className={`grimoire-toc-item group snap-start ${isActive ? "is-active" : ""}`}
                  >
                    <span className="grimoire-numeral">{ROMAN[CHAPTER_ORDER.indexOf(key)] ?? i + 1}</span>
                    <span className="flex min-w-0 flex-1 flex-col items-start text-left">
                      <span className="whitespace-nowrap text-sm font-medium">{t.labels[key]}</span>
                      <span className="hidden text-[0.7rem] text-muted lg:block">{t.minutes(readingMinutes(domains[key]))}</span>
                    </span>
                    {visited.has(key) && !isActive && (
                      <span className="hidden text-[0.65rem] uppercase tracking-wider text-sage lg:inline">{t.read}</span>
                    )}
                  </button>
                );
              })}
            </div>
            <div className="mt-6 hidden lg:block" aria-live="polite">
              <div className="h-1 overflow-hidden rounded-full bg-border-soft">
                <div
                  className="h-full rounded-full transition-[width] duration-500"
                  style={{ width: `${(visited.size / Math.max(1, chapters.length)) * 100}%`, background: "var(--g-leaf)" }}
                />
              </div>
              <p className="mt-2 text-[0.7rem] text-muted">{t.progress(visited.size, chapters.length)}</p>
            </div>
          </nav>

          <article
            id="grimoire-page"
            role="tabpanel"
            aria-labelledby={`grimoire-tab-${active}`}
            className="grimoire-page min-w-0"
          >
            <div key={active} className="grimoire-page-in px-5 py-8 sm:px-10 sm:py-10">
              <div className="flex flex-col items-center text-center">
                <GrimoireEmblem chapter={active} className="h-16 w-16 text-gold-strong sm:h-20 sm:w-20" />
                <p className="mt-4 text-[0.7rem] font-semibold uppercase tracking-[0.3em] text-gold-strong/80">
                  {t.chapter(ROMAN[CHAPTER_ORDER.indexOf(active)])} · {t.minutes(readingMinutes(domains[active]))}
                </p>
                <h3 className="grimoire-chapter-title mt-2 text-4xl sm:text-5xl">{t.labels[active]}</h3>
                <GrimoireDivider className="mt-4 h-3 w-44 text-gold-strong/80" />
              </div>

              <div className="grimoire-body mx-auto mt-8 max-w-[38rem]">
                {paragraphs.map((paragraph, i) => (
                  <p key={i}>{render(paragraph, `${active}-${i}`)}</p>
                ))}
              </div>

              <div className="mx-auto mt-10 flex max-w-[38rem] flex-col gap-3 border-t border-border-soft pt-6 sm:flex-row sm:items-stretch sm:justify-between">
                {prevKey ? (
                  <button type="button" onClick={() => go(prevKey, { scroll: true })} className="grimoire-nav text-left">
                    <span className="grimoire-nav-hint">← {t.previous}</span>
                    <span className="grimoire-nav-title">{t.labels[prevKey]}</span>
                  </button>
                ) : (
                  <span className="hidden sm:block" />
                )}
                {nextKey ? (
                  <button type="button" onClick={() => go(nextKey, { scroll: true })} className="grimoire-nav is-next sm:text-right">
                    <span className="grimoire-nav-hint">{t.next} →</span>
                    <span className="grimoire-nav-title">{t.labels[nextKey]}</span>
                  </button>
                ) : (
                  <p className="grimoire-nav-end self-center">{t.end}</p>
                )}
              </div>
            </div>
          </article>
        </div>

        <p className="relative px-6 pb-8 text-center text-xs italic text-muted/80 sm:px-12">{aspectsNote}</p>
      </div>
    </div>
  );
}
