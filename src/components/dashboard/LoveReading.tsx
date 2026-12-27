import { Badge, Card, Eyebrow } from "@/components/ui/Card";
import { SIGN_META } from "@/lib/astro/interpretations/signs";
import { SIGN_META_EN } from "@/lib/astro/interpretations/signs.en";
import { LOVE_POINT_LABELS } from "@/lib/astro/love-synastry";
import type { CrossHousePlacement, LoveReading as LoveReadingData, LoveSignature, LoveTone } from "@/lib/astro/love-synastry";

type Locale = "fr" | "en";

const ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];

const TEXT = {
  fr: {
    eyebrow: "Lecture amoureuse",
    title: "Ce qui vous lie en amour",
    intro:
      "Une lecture dédiée au couple : les signatures amoureuses repérées entre vos deux thèmes, notées de + à +++, puis les maisons de l'autre où vous tombez et le thème composite. Une indication, jamais un verdict.",
    balance: "Harmonie et tension",
    balanceValue: (n: number) => `${n} % d'harmonie`,
    balanceHint: "Part des contacts fluides parmi les contacts fluides et tendus.",
    convergence: "Convergence vers le couple",
    convergenceHint: "Part des signatures qui portent sur l'engagement, pas seulement sur l'attirance.",
    signatures: "Signatures repérées",
    strongest: (n: number) => (n === 0 ? "aucune +++" : `dont ${n} +++`),
    noSignature:
      "Aucune signature amoureuse marquée entre vos deux thèmes. Ça ne dit rien contre le couple : le lien passe alors par l'ensemble des aspects, plus diffus, détaillés plus bas.",
    tone: { harmony: "Harmonie", tension: "Tension", intense: "Intensité" } as Record<LoveTone, string>,
    partnership: "Engagement",
    orb: (n: number) => `à ${n.toLocaleString("fr-FR", { maximumFractionDigits: 1 })}°`,
    houses: "Maisons croisées",
    housesIntro: "La maison VII est celle du partenaire, la maison V celle de l'amour vécu.",
    inHousesOf: (name: string) => `Chez ${name}`,
    house: (n: number) => `Maison ${ROMAN[n]}`,
    emptyHouses: "Aucun point personnel de l'autre en maison V ou VII.",
    systems: (p: CrossHousePlacement) =>
      p.placidus === p.wholeSign ? `${ROMAN[p.placidus]} dans les deux systèmes` : `${ROMAN[p.placidus]} en Placidus, ${ROMAN[p.wholeSign]} en signes entiers`,
    noHouses: (name: string) => `Heure de naissance inconnue pour ${name} : ses maisons ne sont pas lues.`,
    composite: "Thème composite",
    compositeIntro: "Le thème du couple lui-même, calculé à mi-chemin entre vos deux thèmes.",
    junoIn: "Junon du couple",
    venusIn: "Vénus du couple",
    inSign: (sign: string, house: number | null) => (house ? `en ${sign}, maison ${ROMAN[house]}` : `en ${sign}`),
    occupied: (h: number, names: string[]) => `Maison ${ROMAN[h]} : ${names.join(", ")}`,
    emptyHouse: (h: number) => `Maison ${ROMAN[h]} : vide`,
    partial:
      "Une heure de naissance manque : l'Ascendant, le Descendant, le Vertex, la Part de Fortune et les maisons de cette personne sont laissés de côté, ce qui retire certaines signatures.",
    method:
      "Méthode : Placidus et signes entiers pour les maisons ; orbes de 8° au plus entre planètes, 5° pour les angles, 3° pour Junon, Cérès, Chiron, Lilith, le Vertex, la Part de Fortune et les Nœuds. Une signature dont l'orbe dépasse 4° perd un cran.",
  },
  en: {
    eyebrow: "Love reading",
    title: "What binds you in love",
    intro:
      "A reading dedicated to the couple: the love signatures found between your two charts, rated from + to +++, then the houses of the other person you fall into, and the composite chart. A pointer, never a verdict.",
    balance: "Harmony and tension",
    balanceValue: (n: number) => `${n}% harmony`,
    balanceHint: "Share of flowing contacts among flowing and tense ones.",
    convergence: "Convergence towards a couple",
    convergenceHint: "Share of signatures about commitment, not just attraction.",
    signatures: "Signatures found",
    strongest: (n: number) => (n === 0 ? "no +++" : `including ${n} +++`),
    noSignature:
      "No marked love signature between your two charts. That says nothing against the couple: the bond then runs through the full set of aspects, more diffuse, detailed below.",
    tone: { harmony: "Harmony", tension: "Tension", intense: "Intensity" } as Record<LoveTone, string>,
    partnership: "Commitment",
    orb: (n: number) => `${n.toLocaleString("en-GB", { maximumFractionDigits: 1 })}° orb`,
    houses: "Cross houses",
    housesIntro: "The 7th house is the partner's house, the 5th the house of love as it's lived.",
    inHousesOf: (name: string) => `In ${name}'s chart`,
    house: (n: number) => `House ${ROMAN[n]}`,
    emptyHouses: "None of the other person's personal points in the 5th or 7th house.",
    systems: (p: CrossHousePlacement) =>
      p.placidus === p.wholeSign ? `${ROMAN[p.placidus]} in both systems` : `${ROMAN[p.placidus]} in Placidus, ${ROMAN[p.wholeSign]} in whole signs`,
    noHouses: (name: string) => `Unknown birth time for ${name}: their houses are not read.`,
    composite: "Composite chart",
    compositeIntro: "The chart of the couple itself, computed halfway between your two charts.",
    junoIn: "The couple's Juno",
    venusIn: "The couple's Venus",
    inSign: (sign: string, house: number | null) => (house ? `in ${sign}, house ${ROMAN[house]}` : `in ${sign}`),
    occupied: (h: number, names: string[]) => `House ${ROMAN[h]}: ${names.join(", ")}`,
    emptyHouse: (h: number) => `House ${ROMAN[h]}: empty`,
    partial:
      "One birth time is missing: that person's Ascendant, Descendant, Vertex, Part of Fortune and houses are left out, which removes some signatures.",
    method:
      "Method: Placidus and whole-sign houses; orbs of at most 8° between planets, 5° for angles, 3° for Juno, Ceres, Chiron, Lilith, the Vertex, the Part of Fortune and the Nodes. A signature wider than 4° loses one step.",
  },
};

const TONE_COLOR: Record<LoveTone, string> = {
  harmony: "var(--sage)",
  tension: "var(--terracotta)",
  intense: "var(--pop)",
};

const TONE_BADGE: Record<LoveTone, "sage" | "terracotta" | "pop"> = {
  harmony: "sage",
  tension: "terracotta",
  intense: "pop",
};

function StrengthMark({ signature, locale }: { signature: LoveSignature; locale: Locale }) {
  const color = TONE_COLOR[signature.tone];
  const sign = signature.tone === "tension" ? "−" : "+";
  return (
    <div
      className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-2xl border"
      style={{ borderColor: `color-mix(in srgb, ${color} 45%, transparent)`, background: `color-mix(in srgb, ${color} 12%, transparent)` }}
      aria-label={`${TEXT[locale].tone[signature.tone]}, ${signature.strength}/3`}
      role="img"
    >
      <span className="font-display text-base font-semibold leading-none tracking-tight" style={{ color }}>
        {sign.repeat(signature.strength)}
      </span>
      <span className="mt-1 flex gap-0.5" aria-hidden="true">
        {[1, 2, 3].map((i) => (
          <span
            key={i}
            className="h-1 w-2 rounded-full"
            style={{ background: i <= signature.strength ? color : `color-mix(in srgb, ${color} 22%, transparent)` }}
          />
        ))}
      </span>
    </div>
  );
}

function Meter({ value, color, track }: { value: number; color: string; track?: string }) {
  return (
    <div className="mt-3 h-2 overflow-hidden rounded-full" style={{ background: track ?? "var(--border-soft)" }}>
      <div className="h-full rounded-full" style={{ width: `${Math.max(0, Math.min(100, value))}%`, background: color }} />
    </div>
  );
}

function HouseColumn({
  hostName,
  guestName,
  data,
  reliable,
  locale,
}: {
  hostName: string;
  guestName: string;
  data: { house5: CrossHousePlacement[]; house7: CrossHousePlacement[] };
  reliable: boolean;
  locale: Locale;
}) {
  const t = TEXT[locale];
  const L = LOVE_POINT_LABELS[locale];
  const rows = [
    { h: 7, list: data.house7 },
    { h: 5, list: data.house5 },
  ];
  return (
    <Card className="p-5">
      <p className="text-sm font-medium">{t.inHousesOf(hostName)}</p>
      {!reliable ? (
        <p className="mt-2 text-xs text-muted">{t.noHouses(hostName)}</p>
      ) : data.house5.length + data.house7.length === 0 ? (
        <p className="mt-2 text-xs text-muted">{t.emptyHouses}</p>
      ) : (
        <dl className="mt-3 space-y-3">
          {rows
            .filter((r) => r.list.length > 0)
            .map((r) => (
              <div key={r.h}>
                <dt className="text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-gold-strong/90">{t.house(r.h)}</dt>
                <dd className="mt-1.5 flex flex-wrap gap-1.5">
                  {r.list.map((p) => (
                    <span
                      key={p.point}
                      className="inline-flex items-baseline gap-1.5 rounded-full border border-border-soft px-2.5 py-1 text-xs"
                      title={t.systems(p)}
                    >
                      <span className="font-medium">
                        {L[p.point]} <span className="font-normal text-muted">· {guestName}</span>
                      </span>
                      {p.placidus !== p.wholeSign && <span className="text-[0.65rem] text-muted/80">{t.systems(p)}</span>}
                    </span>
                  ))}
                </dd>
              </div>
            ))}
        </dl>
      )}
    </Card>
  );
}

/**
 * Section « Lecture amoureuse » de la page synastrie (onglet amoureux) :
 * indices, signatures notées de + à +++, maisons croisées V et VII, et
 * points clés du thème composite. Les données viennent de
 * computeLoveReading (lib/astro/love-synastry.ts).
 */
export function LoveReading({
  reading,
  labelA,
  labelB,
  reliableA,
  reliableB,
  locale = "fr",
}: {
  reading: LoveReadingData;
  labelA: string;
  labelB: string;
  reliableA: boolean;
  reliableB: boolean;
  locale?: Locale;
}) {
  const t = TEXT[locale];
  const L = LOVE_POINT_LABELS[locale];
  const signs = locale === "en" ? SIGN_META_EN : SIGN_META;
  const triple = reading.signatures.filter((s) => s.strength === 3).length;
  const c = reading.composite;

  return (
    <section className="mt-10" aria-labelledby="love-reading-title">
      <Eyebrow>{t.eyebrow}</Eyebrow>
      <h2 id="love-reading-title" className="font-display mt-1 text-2xl">
        {t.title}
      </h2>
      <p className="mt-2 max-w-3xl text-sm text-muted">{t.intro}</p>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <Card className="p-5">
          <p className="text-xs text-muted">{t.balance}</p>
          <p className="font-display mt-1 text-2xl">{t.balanceValue(reading.harmonyShare)}</p>
          <Meter value={reading.harmonyShare} color="var(--sage)" track="color-mix(in srgb, var(--terracotta) 55%, transparent)" />
          <p className="mt-2 text-[0.7rem] leading-relaxed text-muted/80">{t.balanceHint}</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs text-muted">{t.convergence}</p>
          <p className="font-display mt-1 text-2xl">{reading.convergence === null ? "—" : `${reading.convergence}${locale === "en" ? "%" : "\u00a0%"}`}</p>
          <Meter value={reading.convergence ?? 0} color="var(--gold)" />
          <p className="mt-2 text-[0.7rem] leading-relaxed text-muted/80">{t.convergenceHint}</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs text-muted">{t.signatures}</p>
          <p className="font-display mt-1 text-2xl">{reading.signatures.length}</p>
          <p className="mt-3 text-xs text-gold-strong">{t.strongest(triple)}</p>
        </Card>
      </div>

      {reading.partial && (
        <p className="mt-4 rounded-2xl border border-terracotta/40 bg-terracotta/5 p-4 text-xs text-terracotta">{t.partial}</p>
      )}

      <div className="mt-5 space-y-3">
        {reading.signatures.length === 0 && <Card className="p-5 text-sm text-muted">{t.noSignature}</Card>}
        {reading.signatures.map((s) => (
          <Card key={s.id} className="flex gap-4 p-4 sm:p-5">
            <StrengthMark signature={s} locale={locale} />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
                <p className="text-sm font-medium">{s.title}</p>
                <Badge tone={TONE_BADGE[s.tone]}>{t.tone[s.tone]}</Badge>
                {s.partnership && <Badge tone="gold">{t.partnership}</Badge>}
                {s.orb !== undefined && <span className="text-[0.7rem] text-muted/80">{t.orb(s.orb)}</span>}
              </div>
              <p className="mt-2 text-xs leading-relaxed text-muted">{s.text}</p>
            </div>
          </Card>
        ))}
      </div>

      <h3 className="font-display mt-8 text-xl">{t.houses}</h3>
      <p className="mt-1 text-sm text-muted">{t.housesIntro}</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <HouseColumn hostName={labelA} guestName={labelB} data={reading.houses.bInA} reliable={reliableA} locale={locale} />
        <HouseColumn hostName={labelB} guestName={labelA} data={reading.houses.aInB} reliable={reliableB} locale={locale} />
      </div>

      <h3 className="font-display mt-8 text-xl">{t.composite}</h3>
      <p className="mt-1 text-sm text-muted">{t.compositeIntro}</p>
      <Card className="mt-4 grid gap-4 p-5 sm:grid-cols-3">
        <div>
          <p className="text-xs text-muted">{t.junoIn}</p>
          <p className="mt-1 text-sm font-medium">
            {signs[c.junoSign].symbol} {t.inSign(signs[c.junoSign].name, c.junoHouse)}
          </p>
        </div>
        <div>
          <p className="text-xs text-muted">{t.venusIn}</p>
          <p className="mt-1 text-sm font-medium">
            {signs[c.venusSign].symbol} {t.inSign(signs[c.venusSign].name, c.venusHouse)}
          </p>
        </div>
        {c.junoHouse !== null && (
          <div className="space-y-1 text-sm">
            <p>{c.house7.length ? t.occupied(7, c.house7.map((k) => L[k])) : t.emptyHouse(7)}</p>
            <p>{c.house5.length ? t.occupied(5, c.house5.map((k) => L[k])) : t.emptyHouse(5)}</p>
          </div>
        )}
      </Card>

      <p className="mt-4 text-[0.7rem] leading-relaxed text-muted/70">{t.method}</p>
    </section>
  );
}
