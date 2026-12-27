import type { ReactNode } from "react";
import type { AspectReading, OverlayReading, PlacementReading } from "@/lib/astro/interpretations/placement-reading";

type Locale = "fr" | "en";

const LABELS = {
  fr: { questions: "À vous demander", pairQuestion: "À vous demander à deux", deeper: "Plus précisément", watch: "À surveiller" },
  en: { questions: "Questions to ask yourself", pairQuestion: "A question to ask each other", deeper: "More precisely", watch: "Worth watching" },
};

function Questions({ items, label }: { items: string[]; label: string }) {
  return (
    <div className="mt-3 rounded-xl border border-gold/25 bg-gold/5 px-3 py-2.5">
      <p className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-gold-strong/90">{label}</p>
      <ul className="mt-1.5 space-y-1">
        {items.map((item) => (
          <li key={item} className="flex gap-2 text-xs leading-relaxed text-foreground/90">
            <span aria-hidden="true" className="text-gold-strong">
              ?
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Une ligne « Libellé : texte », le libellé en couleur. */
function Labeled({ text, color }: { text: string; color: string }) {
  const colon = text.indexOf(":");
  if (colon < 0) return <p className="text-xs leading-relaxed text-muted">{text}</p>;
  return (
    <p className="text-xs leading-relaxed text-muted">
      <span className={`font-medium ${color}`}>{text.slice(0, colon).trim()}</span>
      {text.slice(colon)}
    </p>
  );
}

/** Lecture croisée planète × signe × maison, pour une carte de planète du thème natal. */
export function PlacementReadingView({ reading, locale, children }: { reading: PlacementReading; locale: Locale; children?: ReactNode }) {
  return (
    <div className="mt-2">
      <p className="text-sm leading-relaxed text-foreground">{reading.summary}</p>
      <p className="mt-2 text-xs leading-relaxed text-muted">{reading.dynamic}</p>
      <p className="mt-2 text-xs leading-relaxed text-muted">{reading.concrete}</p>
      <div className="mt-2 space-y-1">
        <Labeled text={reading.resource} color="text-sage" />
        <Labeled text={reading.trap} color="text-terracotta" />
        <Labeled text={reading.help} color="text-gold-strong" />
      </div>
      <Questions items={reading.questions} label={LABELS[locale].questions} />
      {children}
    </div>
  );
}

/** Lecture d'un aspect natal : ce que les deux fonctions font ensemble. */
export function AspectReadingView({ reading, pairTheme, orbLine, locale }: { reading: AspectReading; pairTheme?: string; orbLine: string; locale: Locale }) {
  return (
    <div className="mt-2">
      <p className="text-sm leading-relaxed text-foreground">{reading.summary}</p>
      <p className="mt-2 text-xs leading-relaxed text-muted">{reading.dynamic}</p>
      {pairTheme && (
        <p className="mt-2 text-xs leading-relaxed text-muted">
          <span className="font-medium text-gold-strong">{LABELS[locale].deeper}{locale === "en" ? ": " : "\u00a0: "}</span>
          {pairTheme}
        </p>
      )}
      <Questions items={reading.questions} label={LABELS[locale].questions} />
      <p className="mt-2 text-[0.7rem] text-muted/70">{orbLine}</p>
    </div>
  );
}

/** Synastrie : la planète de l'un dans une maison de l'autre. */
export function OverlayReadingView({ reading, locale }: { reading: OverlayReading; locale: Locale }) {
  return (
    <div className="mt-2">
      <p className="text-sm leading-relaxed text-foreground">{reading.summary}</p>
      <p className="mt-2 text-xs leading-relaxed text-muted">{reading.dynamic}</p>
      <p className="mt-2 text-xs leading-relaxed text-muted">{reading.effect}</p>
      <div className="mt-2">
        <Labeled text={reading.watch} color="text-terracotta" />
      </div>
      <Questions items={[reading.question]} label={LABELS[locale].pairQuestion} />
    </div>
  );
}
