import Link from "next/link";
import { computeSkyNow } from "@/lib/astro/sky-events";
import type { Eclipse, Ingress, Lunation, RetrogradePeriod } from "@/lib/astro/sky-events";
import { PLANET_META } from "@/lib/astro/interpretations/planets";
import { PLANET_META_EN } from "@/lib/astro/interpretations/planets.en";
import { SIGN_META } from "@/lib/astro/interpretations/signs";
import { SIGN_META_EN } from "@/lib/astro/interpretations/signs.en";
import type { ZodiacSign } from "@/lib/astro/types";
import { Card, Eyebrow } from "@/components/ui/Card";

type Locale = "fr" | "en";

// Le ciel du moment pour la page Actualités : calculé à chaque régénération
// de la page (voir `revalidate` dans actualites/page.tsx et en/news/page.tsx),
// jamais écrit à la main, donc jamais périmé.

const TEXT: Record<
  Locale,
  {
    eyebrow: string;
    heading: string;
    now: (sun: string, moon: string) => string;
    updated: string;
    timeZone: string;
    zoneLabel: string;
    retrogradesTitle: string;
    retrogradesNone: string;
    upcomingRetrogradesTitle: string;
    upcomingRetrogradesNone: string;
    lunationsTitle: string;
    ingressesTitle: string;
    ingressesNone: string;
    eclipsesTitle: string;
    eclipsesNone: string;
    retrogradeLine: (planet: string, sign: string) => string;
    span: (start: string | null, end: string | null) => string;
    lunation: (kind: Lunation["kind"], sign: string) => string;
    ingress: (planet: string, sign: string, retrograde: boolean) => string;
    eclipse: (body: Eclipse["body"], kind: Eclipse["kind"], sign: string) => string;
    understandRetrogrades: string;
    personalTitle: string;
    personalBody: string;
    personalCta: string;
  }
> = {
  fr: {
    eyebrow: "Le ciel du moment",
    heading: "Ce qui se passe là-haut",
    now: (sun, moon) => `Soleil en ${sun}, Lune en ${moon}.`,
    updated: "Recalculé toutes les heures, avec les mêmes éphémérides que les thèmes du site.",
    timeZone: "Europe/Paris",
    zoneLabel: "heure de Paris",
    retrogradesTitle: "Rétrogrades en cours",
    retrogradesNone: "Aucune planète n'est rétrograde en ce moment.",
    upcomingRetrogradesTitle: "Prochaines rétrogrades",
    upcomingRetrogradesNone: "Aucune nouvelle rétrogradation dans les quatre prochains mois.",
    lunationsTitle: "Prochaines lunaisons",
    ingressesTitle: "Changements de signe, 30 prochains jours",
    ingressesNone: "Aucun changement de signe des planètes visibles dans les 30 prochains jours.",
    eclipsesTitle: "Éclipses des douze prochains mois",
    eclipsesNone: "Aucune éclipse dans les douze prochains mois.",
    retrogradeLine: (planet, sign) => `${planet} rétrograde en ${sign}`,
    span: (start, end) =>
      start && end ? `du ${start} au ${end}` : start ? `depuis le ${start}` : end ? `jusqu'au ${end}` : "",
    lunation: (kind, sign) => `${kind === "new" ? "Nouvelle Lune" : "Pleine Lune"} en ${sign}`,
    ingress: (planet, sign, retrograde) =>
      retrograde ? `${planet} revient en ${sign}, en rétrogradation` : `${planet} entre en ${sign}`,
    eclipse: (body, kind, sign) => {
      const adjective = { total: "totale", partial: "partielle", annular: "annulaire", penumbral: "pénombrale" }[kind];
      return `Éclipse ${adjective} de ${body === "sun" ? "Soleil" : "Lune"}, en ${sign}`;
    },
    understandRetrogrades: "Comprendre ce que fait vraiment une rétrograde",
    personalTitle: "Et pour vous ?",
    personalBody:
      "Ces passages valent pour tout le monde ; ce qu'ils touchent dans votre propre thème dépend de votre date, heure et lieu de naissance.",
    personalCta: "Calculer mon thème, sans compte",
  },
  en: {
    eyebrow: "The sky right now",
    heading: "What's happening up there",
    now: (sun, moon) => `Sun in ${sun}, Moon in ${moon}.`,
    updated: "Recalculated every hour, with the same ephemerides as the site's charts.",
    timeZone: "UTC",
    zoneLabel: "UTC",
    retrogradesTitle: "Retrogrades in progress",
    retrogradesNone: "No planet is retrograde right now.",
    upcomingRetrogradesTitle: "Upcoming retrogrades",
    upcomingRetrogradesNone: "No new retrograde in the next four months.",
    lunationsTitle: "Next lunations",
    ingressesTitle: "Sign changes, next 30 days",
    ingressesNone: "No sign change among the visible planets in the next 30 days.",
    eclipsesTitle: "Eclipses in the next twelve months",
    eclipsesNone: "No eclipse in the next twelve months.",
    retrogradeLine: (planet, sign) => `${planet} retrograde in ${sign}`,
    span: (start, end) => (start && end ? `${start} to ${end}` : start ? `since ${start}` : end ? `until ${end}` : ""),
    lunation: (kind, sign) => `${kind === "new" ? "New Moon" : "Full Moon"} in ${sign}`,
    ingress: (planet, sign, retrograde) =>
      retrograde ? `${planet} moves back into ${sign}, retrograde` : `${planet} enters ${sign}`,
    eclipse: (body, kind, sign) => {
      const adjective = { total: "Total", partial: "Partial", annular: "Annular", penumbral: "Penumbral" }[kind];
      return `${adjective} ${body === "sun" ? "solar" : "lunar"} eclipse, in ${sign}`;
    },
    understandRetrogrades: "What a retrograde actually does",
    personalTitle: "What about you?",
    personalBody:
      "These transits apply to everyone; what they touch in your own chart depends on your birth date, time and place.",
    personalCta: "Calculate my chart, no account needed",
  },
};

function EventList({ items }: { items: { key: string; label: string; when: string }[] }) {
  return (
    <ul className="mt-3 space-y-2.5">
      {items.map((item) => (
        <li key={item.key} className="text-sm leading-snug">
          <span className="block text-foreground">{item.label}</span>
          <span className="block text-xs text-muted tabular-nums">{item.when}</span>
        </li>
      ))}
    </ul>
  );
}

export function SkyNowSection({ locale = "fr", now = new Date() }: { locale?: Locale; now?: Date }) {
  const t = TEXT[locale];
  const sky = computeSkyNow(now);
  const signMeta = locale === "en" ? SIGN_META_EN : SIGN_META;
  const planetMeta = locale === "en" ? PLANET_META_EN : PLANET_META;
  const sign = (s: ZodiacSign) => signMeta[s].name;
  const intl = locale === "en" ? "en-US" : "fr-FR";

  const dayFormat = (date: Date) => {
    const sameYear =
      date.toLocaleDateString(intl, { year: "numeric", timeZone: t.timeZone }) ===
      now.toLocaleDateString(intl, { year: "numeric", timeZone: t.timeZone });
    const text = date.toLocaleDateString(intl, {
      day: "numeric",
      month: "long",
      year: sameYear ? undefined : "numeric",
      timeZone: t.timeZone,
    });
    return locale === "fr" ? text.replace(/^1 /, "1er ") : text;
  };
  const withTime = (date: Date) =>
    `${dayFormat(date)}, ${date.toLocaleTimeString(intl, { hour: "2-digit", minute: "2-digit", timeZone: t.timeZone })} (${t.zoneLabel})`;

  const retrogradeItem = (r: RetrogradePeriod) => ({
    key: r.planet,
    label: t.retrogradeLine(planetMeta[r.planet].name, sign(r.sign)),
    when: t.span(r.start ? dayFormat(r.start) : null, r.end ? dayFormat(r.end) : null),
  });
  const sunName = locale === "fr" ? "Le Soleil" : "The Sun";
  const ingressItem = (i: Ingress) => ({
    key: `${i.planet}-${i.date.getTime()}`,
    label: t.ingress(i.planet === "sun" ? sunName : planetMeta[i.planet].name, sign(i.sign), i.retrograde),
    when: dayFormat(i.date),
  });

  const blocks = [
    {
      title: t.retrogradesTitle,
      items: sky.retrogrades.map(retrogradeItem),
      empty: t.retrogradesNone,
      footer: (
        <Link
          href={locale === "en" ? "/en/guides/retrogrades-au-dela-de-mercure" : "/guides/retrogrades-au-dela-de-mercure"}
          className="mt-4 inline-block text-xs text-gold-strong underline"
        >
          {t.understandRetrogrades} →
        </Link>
      ),
    },
    { title: t.upcomingRetrogradesTitle, items: sky.upcomingRetrogrades.map(retrogradeItem), empty: t.upcomingRetrogradesNone },
    {
      title: t.lunationsTitle,
      items: sky.lunations.map((l) => ({ key: `${l.kind}-${l.date.getTime()}`, label: t.lunation(l.kind, sign(l.sign)), when: withTime(l.date) })),
      empty: "",
    },
    { title: t.ingressesTitle, items: sky.ingresses.map(ingressItem), empty: t.ingressesNone },
    {
      title: t.eclipsesTitle,
      items: sky.eclipses.map((e) => ({
        key: `${e.body}-${e.date.getTime()}`,
        label: t.eclipse(e.body, e.kind, sign(e.sign)),
        when: withTime(e.date),
      })),
      empty: t.eclipsesNone,
    },
  ];

  return (
    <section className="mx-auto max-w-5xl px-6 py-12">
      <div className="text-center">
        <Eyebrow>{t.eyebrow}</Eyebrow>
        <h2 className="font-display mt-3 text-3xl">{t.heading}</h2>
        <p className="mt-3 text-lg text-foreground/90">{t.now(sign(sky.sun), sign(sky.moon))}</p>
        <p className="mt-1 text-xs text-muted">{t.updated}</p>
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {blocks.map((block) => (
          <Card key={block.title} className="p-6">
            <h3 className="text-xs font-semibold uppercase tracking-[0.15em] text-gold-strong/90">{block.title}</h3>
            {block.items.length > 0 ? <EventList items={block.items} /> : <p className="mt-3 text-sm text-muted">{block.empty}</p>}
            {block.footer}
          </Card>
        ))}
        <Card className="flex flex-col justify-between border-gold/30 p-6">
          <div>
            <h3 className="font-display text-xl">{t.personalTitle}</h3>
            <p className="mt-2 text-sm text-muted">{t.personalBody}</p>
          </div>
          <Link
            href={locale === "en" ? "/en/natal-chart" : "/theme-astral"}
            className="mt-4 inline-block text-sm text-gold-strong underline"
          >
            {t.personalCta} →
          </Link>
        </Card>
      </div>
    </section>
  );
}
