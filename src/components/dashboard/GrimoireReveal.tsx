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
    end: string;
    progress: (done: number, total: number) => string;
    tip: RegExp;
    planets: string[];
    signs: string[];
    connector: string;
  }
> = {
  fr: {
    labels: { general: "Vue d'ensemble", love: "Amour", money: "Argent", career: "Carrière", spiritual: "Spiritualité" },
    contents: "Table des chapitres",
    chapter: (n) => `Chapitre ${n}`,
    minutes: (n) => `${n} min`,
    previous: "Chapitre précédent",
    next: "Chapitre suivant",
    end: "Fin du grimoire",
    progress: (done, total) => `${done} chapitre${done > 1 ? "s" : ""} lu${done > 1 ? "s" : ""} sur ${total}`,
    tip: /(Ce qui aide\s?:[^.!?]*[.!?])/,
    planets: ["Soleil", "Lune", "Mercure", "Vénus", "Mars", "Jupiter", "Saturne", "Uranus", "Neptune", "Pluton", "Ascendant", "Milieu du Ciel", "Nœud Nord", "Chiron", "Junon"],
    signs: ["Bélier", "Taureau", "Gémeaux", "Cancer", "Lion", "Vierge", "Balance", "Scorpion", "Sagittaire", "Capricorne", "Verseau", "Poissons"],
    connector: "en",
  },
  en: {
    labels: { general: "Overview", love: "Love", money: "Money", career: "Career", spiritual: "Spiritual" },
    contents: "Chapters",
    chapter: (n) => `Chapter ${n}`,
    minutes: (n) => `${n} min`,
    previous: "Previous chapter",
    next: "Next chapter",
    end: "End of the grimoire",
    progress: (done, total) => `${done} of ${total} chapters read`,
    tip: /(What helps\s?:[^.!?]*[.!?])/,
    planets: ["Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune", "Pluto", "Ascendant", "Midheaven", "North Node", "Chiron", "Juno"],
    signs: ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"],
    connector: "in",
  },
};

// Paragraphe de questions qui clôt chaque chapitre (voir les consignes de
// deep-synthesis.ts) : mis en encadré plutôt que fondu dans le texte.
const QUESTION_LEAD = /^(À vous demander(?:, à deux)?|Questions to ask (?:yourself|each other))\s*:/;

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

/** Premier paragraphe avec sa lettrine enluminée (la lettre dans un cadre doré). */
function IlluminatedParagraph({ text, render, id }: { text: string; render: (p: string, k: string) => ReactNode[]; id: string }) {
  const match = text.match(/^\p{L}/u);
  if (!match) return <p>{render(text, id)}</p>;
  const letter = match[0];
  return (
    <p className="grimoire-first">
      <span className="grimoire-initial" aria-hidden="true">
        <span>{letter}</span>
      </span>
      <span className="sr-only">{letter}</span>
      {render(text.slice(letter.length), id)}
    </p>
  );
}

/**
 * Le grimoire de synthèse : un livre ouvert sur deux pages de parchemin.
 * À gauche, l'ouverture du chapitre (médaillon, titre) et la table des
 * chapitres ; à droite, le texte avec sa lettrine enluminée. Changer de
 * chapitre tourne la page. Sur mobile, une seule page, avec les chapitres
 * en bandeau au-dessus. Volontairement sans détail d'aspect (déjà couvert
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
  const [direction, setDirection] = useState<"next" | "prev">("next");
  const [visited, setVisited] = useState<Set<ChapterKey>>(() => new Set([chapters[0] ?? "general"]));
  const rootRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Partial<Record<string, HTMLButtonElement | null>>>({});
  const render = useRichText(locale);

  const index = Math.max(0, chapters.indexOf(active));
  const numeral = ROMAN[CHAPTER_ORDER.indexOf(active)];
  const paragraphs = paragraphsOf(domains[active] ?? "");

  function go(key: ChapterKey, { scroll = false, focus = false } = {}) {
    if (key !== active) {
      setDirection(chapters.indexOf(key) > index ? "next" : "prev");
      setActive(key);
      setVisited((prev) => new Set(prev).add(key));
    }
    if (focus) {
      // Deux listes de chapitres existent (bandeau mobile, table de la page
      // de gauche) : on donne le focus à celle qui est affichée.
      const candidates = [tabRefs.current[`strip-${key}`], tabRefs.current[`toc-${key}`]];
      candidates.find((el) => el && el.offsetParent !== null)?.focus();
    }
    if (scroll && rootRef.current) {
      const top = rootRef.current.getBoundingClientRect().top;
      if (top < 0) rootRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function onTabKey(e: KeyboardEvent<HTMLButtonElement>) {
    const delta = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
    if (!delta) return;
    e.preventDefault();
    go(chapters[(index + delta + chapters.length) % chapters.length], { focus: true });
  }

  const prevKey = index > 0 ? chapters[index - 1] : null;
  const nextKey = index < chapters.length - 1 ? chapters[index + 1] : null;

  function tabProps(key: ChapterKey, list: "strip" | "toc") {
    const isActive = key === active;
    return {
      type: "button" as const,
      role: "tab",
      id: `grimoire-${list}-${key}`,
      "aria-selected": isActive,
      "aria-controls": "grimoire-page",
      tabIndex: isActive ? 0 : -1,
      onClick: () => go(key),
      onKeyDown: onTabKey,
      ref: (el: HTMLButtonElement | null) => {
        tabRefs.current[`${list}-${key}`] = el;
      },
    };
  }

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

        {/* Bandeau de chapitres (mobile et tablette) */}
        <div role="tablist" aria-label={t.contents} className="grimoire-strip mt-6 flex snap-x gap-2 overflow-x-auto px-4 pb-1 lg:hidden">
          {chapters.map((key) => (
            <button key={key} {...tabProps(key, "strip")} className={`grimoire-strip-item snap-start ${key === active ? "is-active" : ""}`}>
              <span className="grimoire-numeral">{ROMAN[CHAPTER_ORDER.indexOf(key)]}</span>
              <span className="whitespace-nowrap text-sm">{t.labels[key]}</span>
            </button>
          ))}
        </div>

        <div className="relative px-2 pb-6 pt-5 sm:px-5 lg:px-8 lg:pb-10 lg:pt-8">
          <div className="grimoire-book">
            {/* Page de gauche : ouverture du chapitre et table des chapitres */}
            <section className="grimoire-leaf grimoire-verso hidden lg:flex">
              <p className="grimoire-running">{title}</p>
              <div key={`opener-${active}`} className="grimoire-opener flex flex-1 flex-col items-center justify-center py-6 text-center">
                <div className="grimoire-medallion">
                  <GrimoireEmblem chapter={active} className="h-20 w-20" />
                </div>
                <p className="grimoire-rubric mt-6">{t.chapter(numeral)}</p>
                <h3 className="grimoire-chapter-title mt-1 text-[3.4rem]">{t.labels[active]}</h3>
                <GrimoireDivider className="mt-3 h-3 w-40 text-[var(--p-gold)]" />
              </div>

              <div role="tablist" aria-orientation="vertical" aria-label={t.contents}>
                <p className="grimoire-rubric mb-2 text-center">{t.contents}</p>
                {chapters.map((key) => (
                  <button
                    key={key}
                    {...tabProps(key, "toc")}
                    className={`grimoire-toc-row ${key === active ? "is-active" : ""} ${visited.has(key) ? "is-read" : ""}`}
                  >
                    <span className="grimoire-toc-num">{ROMAN[CHAPTER_ORDER.indexOf(key)]}.</span>
                    <span className="grimoire-toc-name">{t.labels[key]}</span>
                    <span className="grimoire-toc-leader" aria-hidden="true" />
                    <span className="grimoire-toc-min">{t.minutes(readingMinutes(domains[key]))}</span>
                  </button>
                ))}
                <p className="mt-3 text-center text-[0.75rem] italic text-[var(--p-ink-soft)]" aria-live="polite">
                  {t.progress(visited.size, chapters.length)}
                </p>
              </div>
            </section>

            {/* Page de droite : le texte du chapitre */}
            <article id="grimoire-page" role="tabpanel" aria-labelledby={`grimoire-toc-${active}`} className="grimoire-leaf grimoire-recto">
              <span className="grimoire-ribbon" aria-hidden="true" />
              <div key={active} className={`grimoire-turn is-${direction}`}>
                <p className="grimoire-running pr-8 text-right">
                  {t.chapter(numeral)} · {t.labels[active]}
                </p>

                {/* Ouverture du chapitre en tête de page (mobile et tablette) */}
                <div className="mt-5 flex flex-col items-center text-center lg:hidden">
                  <div className="grimoire-medallion is-small">
                    <GrimoireEmblem chapter={active} className="h-14 w-14" />
                  </div>
                  <p className="grimoire-rubric mt-4">{t.chapter(numeral)}</p>
                  <h3 className="grimoire-chapter-title mt-1 text-[2.6rem]">{t.labels[active]}</h3>
                  <GrimoireDivider className="mt-2 h-3 w-36 text-[var(--p-gold)]" />
                </div>

                <div className="grimoire-body mt-7 lg:mt-9">
                  {paragraphs.map((paragraph, i) => {
                    const question = QUESTION_LEAD.exec(paragraph);
                    if (question) {
                      return (
                        <aside key={i} className="grimoire-question">
                          <p className="grimoire-question-label">{question[1]}</p>
                          <p>{paragraph.slice(question[0].length).trim()}</p>
                        </aside>
                      );
                    }
                    return i === 0 ? (
                      <IlluminatedParagraph key={i} text={paragraph} render={render} id={`${active}-${i}`} />
                    ) : (
                      <p key={i}>{render(paragraph, `${active}-${i}`)}</p>
                    );
                  })}
                </div>

                <div className="mt-10 grid grid-cols-[1fr_auto_1fr] items-end gap-3 border-t border-[var(--p-rule)] pt-5">
                  {prevKey ? (
                    <button type="button" onClick={() => go(prevKey, { scroll: true })} className="grimoire-nav items-start text-left">
                      <span className="grimoire-nav-hint">← {t.previous}</span>
                      <span className="grimoire-nav-title">{t.labels[prevKey]}</span>
                    </button>
                  ) : (
                    <span />
                  )}
                  <span className="grimoire-folio" aria-hidden="true">
                    {numeral}
                  </span>
                  {nextKey ? (
                    <button type="button" onClick={() => go(nextKey, { scroll: true })} className="grimoire-nav items-end text-right">
                      <span className="grimoire-nav-hint">{t.next} →</span>
                      <span className="grimoire-nav-title">{t.labels[nextKey]}</span>
                    </button>
                  ) : (
                    <span className="grimoire-nav-end text-right">{t.end}</span>
                  )}
                </div>
              </div>
            </article>
          </div>
        </div>

        <p className="relative px-6 pb-8 text-center text-xs italic text-muted/80 sm:px-12">{aspectsNote}</p>
      </div>
    </div>
  );
}
