import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUserId } from "@/lib/auth/session";
import { isPremiumActive } from "@/lib/billing/entitlements";
import { computeNatalChart } from "@/lib/astro/chart";
import {
  PROJECT_TYPES,
  bestDays,
  evaluatePeriod,
  isProjectType,
  periodBackground,
  toDateKey,
  type DayFactor,
  type DayTier,
  type ElectionalDay,
  type ProjectType,
} from "@/lib/astro/electional";
import { PROJECT_FOCUS, PROJECT_LABEL, describeFactor } from "@/lib/astro/interpretations/electional-content";
import { MOON_PHASE_LABEL_EN } from "@/lib/astro/interpretations/moonphase-content.en";
import { Badge, Card, Eyebrow } from "@/components/ui/Card";
import { ButtonLink } from "@/components/ui/Button";
import { LockIcon } from "@/components/icons/FeatureIcons";

type Locale = "fr" | "en";

// Cinq semaines : assez pour comparer plusieurs dates possibles, assez court
// pour que la grille reste lisible d'un coup d'œil.
const PERIOD_DAYS = 35;
const MAX_DAYS_AHEAD = 365;

const TEXT: Record<
  Locale,
  {
    eyebrow: string;
    intro: string;
    disclaimer: string;
    projectLabel: string;
    period: (from: string, to: string) => string;
    previous: string;
    next: string;
    weekdays: string[];
    tierLabel: Record<DayTier, string>;
    today: string;
    bestHeading: string;
    bestNone: string;
    bestCollective: string;
    supports: string;
    demands: string;
    nothing: string;
    seeTransits: string;
    backgroundHeading: string;
    backgroundIntro: string;
    backgroundNone: string;
    tightest: (date: string) => string;
    collectiveTitle: string;
    collectiveBody: string;
    unlock: string;
    lockedBackgroundTitle: string;
    lockedBackgroundBody: string;
    timeUnknown: string;
    methodTitle: string;
    method: string[];
  }
> = {
  fr: {
    eyebrow: "Calendrier des moments porteurs",
    intro:
      "Choisissez un type de projet : le calendrier repère, sur les cinq semaines à venir, les jours où le ciel réunit plutôt des facteurs favorables à ce projet, et ceux où il réunit plutôt des facteurs de friction.",
    disclaimer:
      "Ces repères viennent de la tradition de l'astrologie élective. Ils aident à choisir entre plusieurs dates possibles ; ils ne disent pas si un projet réussira, et un jour « exigeant » n'interdit rien, il demande juste un peu plus d'attention.",
    projectLabel: "Pour quel projet ?",
    period: (from, to) => `Du ${from} au ${to}`,
    previous: "Semaines précédentes",
    next: "Semaines suivantes",
    weekdays: ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"],
    tierLabel: { supportive: "Plus porteur", neutral: "Neutre", demanding: "Plus exigeant" },
    today: "aujourd'hui",
    bestHeading: "Les jours qui se détachent",
    bestNone:
      "Aucun jour ne se détache nettement sur ces cinq semaines : les facteurs s'équilibrent. Rien n'empêche d'avancer, et vous pouvez regarder la période suivante.",
    bestCollective:
      "Sans vos transits personnels, les jours d'une même phase lunaire se valent : c'est votre thème qui les départage. Avec Premium, le calendrier classe les jours pour vous.",
    supports: "Ce qui porte",
    demands: "Ce qui demande de l'attention",
    nothing: "Rien de notable.",
    seeTransits: "Lire tous les transits de ce jour",
    backgroundHeading: "En toile de fond sur cette période",
    backgroundIntro:
      "Les planètes lentes restent en aspect plusieurs semaines : elles ne départagent pas un jour de son voisin, elles donnent le climat de toute la période. Elles ne sont donc pas comptées dans les couleurs du calendrier.",
    backgroundNone: "Aucune planète lente ne touche ce projet sur cette période.",
    tightest: (date) => `au plus serré le ${date}`,
    collectiveTitle: "Version ciel collectif",
    collectiveBody:
      "Sans Premium, le calendrier ne tient compte que de ce qui vaut pour tout le monde : la phase de la Lune et les planètes rétrogrades. Avec Premium, il ajoute les transits sur votre propre thème, ce qui change souvent le classement des jours.",
    unlock: "Personnaliser avec Premium",
    lockedBackgroundTitle: "Le climat de fond de votre thème",
    lockedBackgroundBody: "Jupiter, Saturne et les planètes lentes sur vos points natals pendant cette période : réservé à Premium.",
    timeUnknown:
      "Heure de naissance inconnue : l'Ascendant et le Milieu du Ciel ne sont pas pris en compte, seulement les planètes.",
    methodTitle: "Comment ce calendrier est calculé",
    method: [
      "Chaque jour est lu à midi. La phase de la Lune compte pour tous les projets : la tradition préfère la lune croissante pour démarrer quelque chose, et la lune décroissante pour clore.",
      "Les rétrogradations comptent quand elles concernent le projet : Mercure pour ce qui s'écrit, se signe ou se négocie, Vénus pour la vie affective et la création, Mars pour l'initiative.",
      "Avec Premium, les aspects majeurs des planètes rapides (Lune, Soleil, Mercure, Vénus, Mars) sur les points de votre thème liés au projet s'ajoutent : trigones et sextiles comptent pour, carrés et oppositions contre, d'autant plus que l'aspect est serré. La Lune compte pour moitié, puisqu'elle ne fait que passer.",
      "Ces facteurs donnent un score par jour ; il est affiché tel quel, facteur par facteur, pour que vous puissiez juger vous-même de ce qui compte pour votre projet.",
    ],
  },
  en: {
    eyebrow: "Calendar of supportive days",
    intro:
      "Pick a type of project: over the next five weeks, the calendar spots the days when the sky gathers mostly supportive factors for it, and the days when it gathers mostly friction.",
    disclaimer:
      "These pointers come from the tradition of electional astrology. They help you choose between several possible dates; they don't say whether a project will succeed, and a \"demanding\" day rules nothing out, it just asks for a little more care.",
    projectLabel: "For which project?",
    period: (from, to) => `${from} to ${to}`,
    previous: "Previous weeks",
    next: "Next weeks",
    weekdays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    tierLabel: { supportive: "More supportive", neutral: "Neutral", demanding: "More demanding" },
    today: "today",
    bestHeading: "The days that stand out",
    bestNone:
      "No day clearly stands out over these five weeks: the factors balance out. Nothing stops you from going ahead, and you can look at the next period.",
    bestCollective:
      "Without your personal transits, the days of a same Moon phase are all alike: it's your chart that tells them apart. With Premium, the calendar ranks the days for you.",
    supports: "What helps",
    demands: "What needs care",
    nothing: "Nothing notable.",
    seeTransits: "Read all the transits for this day",
    backgroundHeading: "In the background this period",
    backgroundIntro:
      "Slow planets stay in aspect for weeks: they don't tell one day from the next, they set the climate of the whole period. So they are not counted in the calendar's colors.",
    backgroundNone: "No slow planet touches this project during this period.",
    tightest: (date) => `tightest on ${date}`,
    collectiveTitle: "Shared-sky version",
    collectiveBody:
      "Without Premium, the calendar only uses what applies to everyone: the Moon's phase and retrograde planets. With Premium, it adds the transits to your own chart, which often changes how the days rank.",
    unlock: "Personalize with Premium",
    lockedBackgroundTitle: "The background climate of your chart",
    lockedBackgroundBody: "Jupiter, Saturn and the slow planets on your natal points during this period: a Premium feature.",
    timeUnknown: "Unknown birth time: the Ascendant and Midheaven are left out, only the planets are used.",
    methodTitle: "How this calendar is calculated",
    method: [
      "Each day is read at noon. The Moon's phase counts for every project: tradition prefers the waxing Moon to start something, and the waning Moon to bring something to an end.",
      "Retrogrades count when they concern the project: Mercury for what gets written, signed or negotiated, Venus for love life and creative work, Mars for initiative.",
      "With Premium, major aspects from the fast planets (Moon, Sun, Mercury, Venus, Mars) to the points of your chart tied to the project are added: trines and sextiles count for, squares and oppositions against, more so the tighter the aspect. The Moon counts for half, since it only passes through.",
      "These factors add up to a score for each day; it is shown as is, factor by factor, so you can judge for yourself what matters for your project.",
    ],
  },
};

const TIER_CELL: Record<DayTier, string> = {
  supportive: "border-sage/80 bg-sage/35 text-foreground hover:bg-sage/45",
  neutral: "border-border-soft bg-transparent text-muted hover:border-gold/40 hover:text-foreground",
  demanding: "border-terracotta/70 bg-terracotta/30 text-foreground hover:bg-terracotta/40",
};
const TIER_SWATCH: Record<DayTier, string> = {
  supportive: "border-sage/80 bg-sage/35",
  neutral: "border-border-soft bg-transparent",
  demanding: "border-terracotta/70 bg-terracotta/30",
};

// Repère de forme en plus de la couleur (pastille ronde ou trait), pour que
// le calendrier se lise aussi sans distinguer le vert du rouge.
function TierMark({ tier }: { tier: DayTier }) {
  if (tier === "supportive") return <span aria-hidden="true" className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-sage" />;
  if (tier === "demanding") return <span aria-hidden="true" className="absolute right-1.5 top-1.5 h-0.5 w-2 rounded-full bg-terracotta" />;
  return null;
}
const TIER_BADGE: Record<DayTier, "sage" | "neutral" | "terracotta"> = {
  supportive: "sage",
  neutral: "neutral",
  demanding: "terracotta",
};

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12);
}

function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days, 12);
}

function parseDateKey(value: string | undefined): Date | null {
  const match = value ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(value) : null;
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12);
  return Number.isNaN(date.getTime()) || toDateKey(date) !== value ? null : date;
}

function dayCount(from: Date, to: Date): number {
  return Math.round((startOfDay(to).getTime() - startOfDay(from).getTime()) / 86_400_000);
}

export default async function CalendrierPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ projet?: string; debut?: string; jour?: string }>;
}) {
  const userId = await requireUserId();
  const { id } = await params;
  const { projet, debut, jour } = await searchParams;

  const [profile, user] = await Promise.all([
    prisma.profile.findFirst({ where: { id, userId, archivedAt: null } }),
    prisma.user.findUniqueOrThrow({ where: { id: userId } }),
  ]);
  if (!profile) notFound();

  const locale: Locale = user.locale === "en" ? "en" : "fr";
  const t = TEXT[locale];
  const isPremium = isPremiumActive(user);
  const project: ProjectType = isProjectType(projet) ? projet : "lancement";

  const today = startOfDay(new Date());
  const requestedStart = parseDateKey(debut);
  const offset = requestedStart ? Math.min(MAX_DAYS_AHEAD, Math.max(0, dayCount(today, requestedStart))) : 0;
  const start = addDays(today, offset);
  const end = addDays(start, PERIOD_DAYS - 1);

  const chart = computeNatalChart(
    {
      date: profile.birthDate,
      time: profile.birthTime,
      tzName: profile.tzName,
      latitude: profile.latitude,
      longitude: profile.longitude,
      timeUnknown: profile.timeUnknown,
    },
    "placidus"
  );

  // Sans Premium, le thème n'est pas transmis : seul le ciel collectif compte.
  const days = evaluatePeriod(start, PERIOD_DAYS, project, isPremium ? chart : null);
  // Sans thème, tous les jours d'une même phase ont le même score : un
  // classement n'y aurait aucun sens.
  const best = isPremium ? bestDays(days) : [];
  const background = isPremium ? periodBackground(days) : [];
  const selected = days.find((d) => d.date === jour) ?? best[0] ?? days[0];
  const todayKey = toDateKey(today);

  const intl = locale === "en" ? "en-US" : "fr-FR";
  const longDate = (key: string) =>
    parseDateKey(key)!.toLocaleDateString(intl, { weekday: "long", day: "numeric", month: "long" });
  const capitalized = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
  const shortDate = (date: Date) => date.toLocaleDateString(intl, { day: "numeric", month: "long" });
  const moonLabel = (day: ElectionalDay) => (locale === "en" ? (MOON_PHASE_LABEL_EN[day.moonPhase] ?? day.moonPhase) : day.moonPhase);

  const basePath = `/dashboard/calendrier/${profile.id}`;
  const href = (overrides: { projet?: ProjectType; debut?: number; jour?: string | null }) => {
    const query = new URLSearchParams();
    query.set("projet", overrides.projet ?? project);
    const nextOffset = overrides.debut ?? offset;
    if (nextOffset > 0) query.set("debut", toDateKey(addDays(today, nextOffset)));
    const nextDay = overrides.jour === undefined ? selected.date : overrides.jour;
    if (nextDay) query.set("jour", nextDay);
    return `${basePath}?${query.toString()}`;
  };

  const leadingBlanks = (start.getDay() + 6) % 7;
  const supports = selected.factors.filter((f) => f.tone === "supportive");
  const demands = selected.factors.filter((f) => f.tone === "demanding");

  const factorList = (factors: DayFactor[], tone: "supportive" | "demanding") =>
    factors.length === 0 ? (
      <p className="mt-2 text-sm text-muted/80">{t.nothing}</p>
    ) : (
      <ul className="mt-2 space-y-2">
        {factors.map((factor, i) => (
          <li key={i} className="flex gap-2.5 text-sm leading-relaxed">
            <span
              aria-hidden="true"
              className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${tone === "supportive" ? "bg-sage" : "bg-terracotta"}`}
            />
            <span>{describeFactor(factor, locale)}</span>
          </li>
        ))}
      </ul>
    );

  return (
    <div>
      <Eyebrow>{t.eyebrow}</Eyebrow>
      <h1 className="font-display mt-2 text-3xl">{profile.label}</h1>
      <p className="mt-3 max-w-2xl text-sm text-muted">{t.intro}</p>

      <div className="mt-6">
        <p className="text-xs font-semibold uppercase tracking-[0.15em] text-muted/80">{t.projectLabel}</p>
        <nav className="mt-2 flex flex-wrap gap-2" aria-label={t.projectLabel}>
          {PROJECT_TYPES.map((type) => (
            <Link
              key={type}
              href={href({ projet: type, jour: null })}
              scroll={false}
              aria-current={type === project ? "page" : undefined}
              className={`rounded-full border px-3.5 py-1.5 text-sm transition-colors ${
                type === project
                  ? "border-gold/60 bg-gold/15 text-gold-strong"
                  : "border-border-soft text-muted hover:border-gold/40 hover:text-foreground"
              }`}
            >
              {PROJECT_LABEL[locale][type]}
            </Link>
          ))}
        </nav>
        <p className="mt-3 max-w-2xl text-sm text-foreground/85">{PROJECT_FOCUS[locale][project]}</p>
      </div>

      {!isPremium && (
        <Card className="mt-6 flex flex-wrap items-center justify-between gap-4 border-gold/30 p-5">
          <div className="max-w-xl">
            <p className="font-medium text-gold-strong">{t.collectiveTitle}</p>
            <p className="mt-1 text-sm text-muted">{t.collectiveBody}</p>
          </div>
          <ButtonLink href="/dashboard/abonnement" size="sm">
            {t.unlock}
          </ButtonLink>
        </Card>
      )}
      {isPremium && !chart.hasReliableHouses && (
        <Card className="mt-6 border-terracotta/40 bg-terracotta/5 p-4 text-sm text-terracotta">{t.timeUnknown}</Card>
      )}

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <Card className="p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            {offset > 0 ? (
              <Link
                href={href({ debut: Math.max(0, offset - PERIOD_DAYS), jour: null })}
                scroll={false}
                aria-label={t.previous}
                className="flex h-9 w-9 items-center justify-center rounded-full text-xl text-muted transition-colors hover:bg-gold/10 hover:text-gold-strong"
              >
                ‹
              </Link>
            ) : (
              <span className="h-9 w-9" aria-hidden="true" />
            )}
            <p className="font-display text-center text-lg">{t.period(shortDate(start), shortDate(end))}</p>
            {offset + PERIOD_DAYS <= MAX_DAYS_AHEAD ? (
              <Link
                href={href({ debut: offset + PERIOD_DAYS, jour: null })}
                scroll={false}
                aria-label={t.next}
                className="flex h-9 w-9 items-center justify-center rounded-full text-xl text-muted transition-colors hover:bg-gold/10 hover:text-gold-strong"
              >
                ›
              </Link>
            ) : (
              <span className="h-9 w-9" aria-hidden="true" />
            )}
          </div>

          <div className="mt-4 grid grid-cols-7 gap-1.5 text-center sm:gap-2">
            {t.weekdays.map((weekday) => (
              <p key={weekday} className="text-[11px] font-semibold uppercase tracking-wide text-muted/70">
                {weekday}
              </p>
            ))}
            {Array.from({ length: leadingBlanks }, (_, i) => (
              <span key={`blank-${i}`} aria-hidden="true" />
            ))}
            {days.map((day, i) => {
              const date = parseDateKey(day.date)!;
              const isSelected = day.date === selected.date;
              const showMonth = i === 0 || date.getDate() === 1;
              return (
                <Link
                  key={day.date}
                  href={href({ jour: day.date })}
                  scroll={false}
                  aria-current={isSelected ? "date" : undefined}
                  aria-label={`${longDate(day.date)} : ${t.tierLabel[day.tier]}`}
                  className={`relative flex aspect-square flex-col items-center justify-center rounded-xl border text-sm tabular-nums transition-colors ${TIER_CELL[day.tier]} ${
                    isSelected ? "ring-2 ring-gold-strong ring-offset-2 ring-offset-background" : ""
                  }`}
                >
                  <TierMark tier={day.tier} />
                  <span className={day.date === todayKey ? "font-semibold text-gold-strong" : undefined}>{date.getDate()}</span>
                  {showMonth && (
                    <span className="text-[10px] leading-none text-muted">
                      {date.toLocaleDateString(intl, { month: "short" })}
                    </span>
                  )}
                  {day.date === todayKey && <span className="sr-only">{t.today}</span>}
                </Link>
              );
            })}
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-muted">
            {(["supportive", "neutral", "demanding"] as const).map((tier) => (
              <span key={tier} className="inline-flex items-center gap-1.5">
                <span aria-hidden="true" className={`relative h-4 w-4 rounded border ${TIER_SWATCH[tier]}`}>
                  {tier === "supportive" && <span className="absolute right-0.5 top-0.5 h-1 w-1 rounded-full bg-sage" />}
                  {tier === "demanding" && <span className="absolute right-0.5 top-0.5 h-0.5 w-1.5 rounded-full bg-terracotta" />}
                </span>
                {t.tierLabel[tier]}
              </span>
            ))}
          </div>
        </Card>

        <div className="space-y-6">
          <Card className="p-5 sm:p-6" aria-live="polite">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl">{capitalized(longDate(selected.date))}</h2>
              <span className="shrink-0 whitespace-nowrap">
                <Badge tone={TIER_BADGE[selected.tier]}>{t.tierLabel[selected.tier]}</Badge>
              </span>
            </div>
            <p className="mt-1 text-xs text-muted">{moonLabel(selected)}</p>

            <h3 className="mt-5 text-xs font-semibold uppercase tracking-[0.15em] text-sage">{t.supports}</h3>
            {factorList(supports, "supportive")}
            <h3 className="mt-5 text-xs font-semibold uppercase tracking-[0.15em] text-terracotta">{t.demands}</h3>
            {factorList(demands, "demanding")}

            <Link
              href={`/dashboard/transits/${profile.id}?date=${selected.date}`}
              className="mt-5 inline-block text-sm text-gold-strong underline"
            >
              {t.seeTransits} →
            </Link>
          </Card>
          <Card className="p-5 sm:p-6">
            <h2 className="font-display text-xl">{t.bestHeading}</h2>
            {!isPremium ? (
              <>
                <p className="mt-2 text-sm text-muted">{t.bestCollective}</p>
                <ButtonLink href="/dashboard/abonnement" variant="secondary" size="sm" className="mt-4">
                  {t.unlock}
                </ButtonLink>
              </>
            ) : best.length === 0 ? (
              <p className="mt-2 text-sm text-muted">{t.bestNone}</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {best.map((day) => (
                  <li key={day.date}>
                    <Link
                      href={href({ jour: day.date })}
                      scroll={false}
                      className={`block rounded-xl border px-4 py-3 transition-colors ${
                        day.date === selected.date ? "border-gold/60 bg-gold/10" : "border-border-soft hover:border-gold/40"
                      }`}
                    >
                      <span className="block font-medium">{capitalized(longDate(day.date))}</span>
                      {day.factors[0] && (
                        <span className="mt-0.5 block text-xs leading-snug text-muted">
                          {describeFactor(day.factors.find((f) => f.tone === "supportive") ?? day.factors[0], locale)}
                        </span>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>

        </div>
      </div>

      <section className="mt-10">
        <h2 className="font-display text-2xl">{t.backgroundHeading}</h2>
        <p className="mt-2 max-w-2xl text-sm text-muted">{t.backgroundIntro}</p>
        {isPremium ? (
          background.length === 0 ? (
            <p className="mt-4 text-sm text-muted">{t.backgroundNone}</p>
          ) : (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {background.map((factor) => (
                <Card key={`${factor.transitingPlanet}-${factor.aspect}-${factor.natalPoint}`} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm leading-relaxed">{describeFactor(factor, locale)}</p>
                    <span className="shrink-0 whitespace-nowrap">
                      <Badge tone={factor.tone === "supportive" ? "sage" : "terracotta"}>{t.tierLabel[factor.tone]}</Badge>
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-muted">{t.tightest(longDate(factor.tightestOn))}</p>
                </Card>
              ))}
            </div>
          )
        ) : (
          <Card className="mt-4 flex flex-wrap items-center justify-between gap-4 p-5">
            <div className="max-w-xl">
              <p className="font-medium">
                <LockIcon className="mr-1.5 inline h-3.5 w-3.5 align-[-2px] text-gold-strong" />
                {t.lockedBackgroundTitle}
              </p>
              <p className="mt-1 text-sm text-muted">{t.lockedBackgroundBody}</p>
            </div>
            <ButtonLink href="/dashboard/abonnement" variant="secondary" size="sm">
              {t.unlock}
            </ButtonLink>
          </Card>
        )}
      </section>

      <p className="mt-10 max-w-2xl text-xs leading-relaxed text-muted/80">{t.disclaimer}</p>

      <details className="mt-4 max-w-2xl rounded-xl border border-border-soft px-4 py-3 text-sm">
        <summary className="cursor-pointer text-muted hover:text-foreground">{t.methodTitle}</summary>
        <div className="mt-3 space-y-2 text-xs leading-relaxed text-muted">
          {t.method.map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </div>
      </details>
    </div>
  );
}
