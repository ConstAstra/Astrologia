import Link from "next/link";
import { AdminRegenerateGrimoire } from "@/components/dashboard/AdminRegenerateGrimoire";
import { isAdminEmail } from "@/lib/admin";
import { prisma } from "@/lib/db";
import { requireUserId } from "@/lib/auth/session";
import { canonicalPair, hasFeatureAccess } from "@/lib/billing/entitlements";
import { computeNatalChart } from "@/lib/astro/chart";
import { computeSynastry } from "@/lib/astro/synastry";
import { computeCompatibilityScore, compatibilityPunchline } from "@/lib/astro/compatibility-score";
import { computeLoveReading } from "@/lib/astro/love-synastry";
import { quickSunSign } from "@/lib/astro/quick";
import { signOf } from "@/lib/astro/signs";
import type { AvatarOverrides } from "@/components/avatar/avatarTraits";
import { PLANET_META } from "@/lib/astro/interpretations/planets";
import { PLANET_META_EN } from "@/lib/astro/interpretations/planets.en";
import { ASPECT_META } from "@/lib/astro/interpretations/aspects";
import { ASPECT_META_EN } from "@/lib/astro/interpretations/aspects.en";
import { describeAspect, describeHouseOverlay } from "@/lib/astro/interpretations/compose";
import { composeSynastryChartDomains } from "@/lib/astro/interpretations/synastry-domains";
import { buildSynastryFacts } from "@/lib/astro/interpretations/synastry-facts";
import { anonLabelsFor, canNarrateDeepSynthesis, getOrGenerateSynastryDeepSynthesis } from "@/lib/ai/deep-synthesis-cache";
import { GrimoireWriting } from "@/components/dashboard/GrimoireWriting";
import { composeAllPlanetSignComparabilities } from "@/lib/astro/interpretations/planet-sign-comparability";
import { SIGN_META } from "@/lib/astro/interpretations/signs";
import { SIGN_META_EN } from "@/lib/astro/interpretations/signs.en";
import {
  RELATIONSHIP_META,
  isRelationshipType,
  relationshipAspectNote,
} from "@/lib/astro/interpretations/relationship";
import { RELATIONSHIP_META_EN, relationshipAspectNoteEn } from "@/lib/astro/interpretations/relationship.en";
import type { RelationshipType } from "@/lib/astro/interpretations/relationship";
import { listFriendSelfProfiles } from "@/lib/friends";
import { Card, Eyebrow, Badge } from "@/components/ui/Card";
import { AvatarPairPicker } from "@/components/dashboard/AvatarPairPicker";
import { RelationshipTabs } from "@/components/dashboard/RelationshipTabs";
import { CompatibilityMeter } from "@/components/dashboard/CompatibilityMeter";
import { SynastryShareCardButton } from "@/components/dashboard/SynastryShareCardButton";
import { CompatibilityVideoButton } from "@/components/dashboard/CompatibilityVideoButton";
import { PixelAvatar } from "@/components/avatar/PixelAvatar";
import { UnlockGate } from "@/components/billing/UnlockGate";
import { SynastryWheel } from "@/components/chart/SynastryWheel";
import { GrimoireOpeningReveal } from "@/components/dashboard/GrimoireOpeningReveal";
import { LoveReading } from "@/components/dashboard/LoveReading";
import { OverlayReadingView } from "@/components/dashboard/ReadingBlocks";
import { composeOverlayReading, isReadablePlanet } from "@/lib/astro/interpretations/placement-reading";
import { PLANET_KEYS } from "@/lib/astro/types";
import type { PointKey } from "@/lib/astro/types";

type Locale = "fr" | "en";

const TEXT: Record<
  Locale,
  {
    synastry: string;
    needTwoProfiles: string;
    needTwoProfilesBody: string;
    chooseTwo: string;
    profileNotFound: string;
    majorAspects: string;
    noMajorAspects: string;
    planetsOf: (b: string, a: string) => string;
    house: string;
    compatibilityLabel: string;
    personPlanet: (label: string, symbol: string, name: string) => string;
    grimoireTitle: string;
    grimoireSubtitle: string;
    grimoireAspectsNote: string;
    comparabilityTitle: string;
    comparabilityIntro: string;
    easyGround: string;
    frictionGround: string;
    unreliableHouses: (names: string[]) => string;
  }
> = {
  fr: {
    synastry: "Synastrie",
    needTwoProfiles: "Il vous faut deux profils",
    needTwoProfilesBody:
      "Ajoutez au moins un second profil (par exemple votre partenaire), ou invitez un ami : dès qu'il accepte, son profil apparaît ici automatiquement.",
    chooseTwo: "Choisissez deux profils",
    profileNotFound: "Profil introuvable.",
    majorAspects: "Aspects croisés majeurs",
    noMajorAspects: "Aucun aspect majeur détecté dans les orbes retenues.",
    planetsOf: (b, a) => `Planètes de ${b} dans les maisons de ${a}`,
    house: "Maison",
    compatibilityLabel: "Compatibilité astrologique",
    personPlanet: (label, symbol, name) => `${symbol} ${name} de ${label}`,
    grimoireTitle: "Le grimoire de ce lien",
    grimoireSubtitle: "Ce que vos deux thèmes racontent ensemble, chapitre par chapitre, sans entrer dans le détail des aspects.",
    grimoireAspectsNote: "Les aspects croisés détaillés sont à lire plus bas dans cette page.",
    comparabilityTitle: "Comparabilité planète par planète",
    comparabilityIntro:
      "Pour chaque planète, comment vos signes respectifs dialoguent (ou frottent) sur ce terrain précis, du plus friable au plus fluide.",
    easyGround: "Terrain facile",
    frictionGround: "Terrain de friction",
    unreliableHouses: (names) =>
      `Heure de naissance inconnue pour ${names.join(" et ")} : l'Ascendant, le Milieu du Ciel et les maisons superposées ne sont pas utilisés dans cette synastrie, plutôt que d'afficher une estimation trompeuse.`,
  },
  en: {
    synastry: "Synastry",
    needTwoProfiles: "You need two profiles",
    needTwoProfilesBody:
      "Add at least a second profile (for example your partner), or invite a friend: once they accept, their profile shows up here automatically.",
    chooseTwo: "Choose two profiles",
    profileNotFound: "Profile not found.",
    majorAspects: "Major cross-aspects",
    noMajorAspects: "No major aspect detected within the orbs used.",
    planetsOf: (b, a) => `${b}'s planets in ${a}'s houses`,
    house: "House",
    compatibilityLabel: "Astrological compatibility",
    personPlanet: (label, symbol, name) => `${label}'s ${symbol} ${name}`,
    grimoireTitle: "The grimoire of this bond",
    grimoireSubtitle: "What your two charts say together, chapter by chapter, without going into aspect-by-aspect detail.",
    grimoireAspectsNote: "The detailed cross-aspects are further down this page.",
    comparabilityTitle: "Planet-by-planet comparability",
    comparabilityIntro:
      "For each planet, how your respective signs get along (or clash) on that specific ground, from the most friable to the smoothest.",
    easyGround: "Easy ground",
    frictionGround: "Friction ground",
    unreliableHouses: (names) =>
      `Unknown birth time for ${names.join(" and ")}: the Ascendant, Midheaven, and overlapping houses are not used in this synastry, rather than showing a misleading estimate.`,
  },
};

// La rédaction du grimoire tourne après la réponse (voir deep-synthesis-cache.ts) ;
// elle a besoin de ce délai pour aboutir.
export const maxDuration = 300;

export default async function SynastriePage({
  searchParams,
}: {
  searchParams: Promise<{ a?: string; b?: string; relation?: string }>;
}) {
  const userId = await requireUserId();
  const { a, b, relation } = await searchParams;
  // Ne jamais présumer une relation amoureuse par défaut : l'amitié est le
  // cadrage le plus neutre tant que l'utilisateur n'a pas choisi un onglet.
  const relationshipType: RelationshipType = isRelationshipType(relation) ? relation : "amitie";

  const [ownProfiles, currentUser, friends] = await Promise.all([
    prisma.profile.findMany({ where: { userId, archivedAt: null }, orderBy: { createdAt: "asc" } }),
    prisma.user.findUniqueOrThrow({ where: { id: userId } }),
    listFriendSelfProfiles(userId),
  ]);
  // Le profil "soi" d'un ami accepté peut être choisi comme second profil,
  // au même titre que ses propres profils — sans jamais exposer les autres
  // profils enregistrés de l'ami (voir listFriendSelfProfiles). Le label
  // affiché devient le prénom du compte ami (ou, à défaut, la partie locale
  // de son e-mail) plutôt que l'intitulé "Moi" que l'ami a pu donner à son
  // propre profil — un ami qui n'a jamais renseigné de prénom (le cas le
  // plus courant : ce n'est demandé nulle part après l'inscription) verrait
  // sinon littéralement "Moi" utilisé pour désigner SON profil dans VOTRE
  // sélecteur, l'exact defaut que ce commentaire dit vouloir éviter.
  const profiles = [
    ...ownProfiles,
    ...friends.map((f) => ({ ...f.profile, label: f.name?.trim() || f.email.split("@")[0] })),
  ];
  const locale: Locale = currentUser.locale === "en" ? "en" : "fr";
  const t = TEXT[locale];
  const planetMap = locale === "en" ? PLANET_META_EN : PLANET_META;
  const aspectMap = locale === "en" ? ASPECT_META_EN : ASPECT_META;
  const relationshipMeta = locale === "en" ? RELATIONSHIP_META_EN : RELATIONSHIP_META;
  const getAspectNote = locale === "en" ? relationshipAspectNoteEn : relationshipAspectNote;

  if (profiles.length < 2) {
    return (
      <div>
        <Eyebrow>{t.synastry}</Eyebrow>
        <h1 className="font-display mt-2 text-3xl">{t.needTwoProfiles}</h1>
        <p className="mt-3 text-sm text-muted">{t.needTwoProfilesBody}</p>
        <Link href="/dashboard/amis" className="mt-4 inline-block text-sm text-gold-strong underline">
          {locale === "en" ? "Invite a friend →" : "Inviter un ami →"}
        </Link>
      </div>
    );
  }

  const pickable = profiles.map((p) => ({
    id: p.id,
    label: p.label,
    sunSign: quickSunSign({
      date: p.birthDate,
      time: p.birthTime,
      tzName: p.tzName,
      latitude: p.latitude,
      longitude: p.longitude,
      timeUnknown: p.timeUnknown,
    }),
  }));

  if (!a || !b) {
    return (
      <div>
        <Eyebrow>{t.synastry}</Eyebrow>
        <h1 className="font-display mt-2 text-3xl">{t.chooseTwo}</h1>
        <Card className="mt-6 p-6">
          <AvatarPairPicker profiles={pickable} basePath="/dashboard/synastrie" locale={locale} />
        </Card>
      </div>
    );
  }

  const profileA = profiles.find((p) => p.id === a);
  const profileB = profiles.find((p) => p.id === b);
  if (!profileA || !profileB) {
    return <p className="text-muted">{t.profileNotFound}</p>;
  }
  const sunA = pickable.find((p) => p.id === a)!.sunSign;
  const sunB = pickable.find((p) => p.id === b)!.sunSign;

  const [primaryProfileId, secondaryProfileId] = canonicalPair(a, b);
  const access = await hasFeatureAccess(userId, { feature: "synastry", primaryProfileId, secondaryProfileId });

  const header = (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <div className="flex -space-x-3">
          <PixelAvatar seed={a} sunSign={sunA} size={56} />
          <PixelAvatar seed={b} sunSign={sunB} size={56} />
        </div>
        <div>
          <Eyebrow>{t.synastry}</Eyebrow>
          <h1 className="font-display text-3xl">
            {profileA.label} <em className="not-italic text-gold-strong">&amp;</em> {profileB.label}
          </h1>
        </div>
      </div>
      <RelationshipTabs active={relationshipType} basePath="/dashboard/synastrie" a={a} b={b} locale={locale} />
    </div>
  );

  // hasReliableHouses d'un thème ne dépend que de timeUnknown (voir chart.ts) :
  // pas besoin d'avoir déjà calculé le thème complet pour savoir si l'une des
  // deux personnes (ou les deux) a une heure de naissance inconnue.
  const missingTimeLabels = [
    profileA.timeUnknown ? profileA.label : null,
    profileB.timeUnknown ? profileB.label : null,
  ].filter((label): label is string => label !== null);
  const unreliableBanner = missingTimeLabels.length > 0 && (
    <Card className="mt-6 border-terracotta/40 bg-terracotta/5 p-4 text-sm text-terracotta">
      {t.unreliableHouses(missingTimeLabels)}
    </Card>
  );

  if (!access) {
    return (
      <div>
        {header}
        {unreliableBanner}
        <div className="mt-8">
          <UnlockGate feature="synastry" profileIdA={a} profileIdB={b} credits={currentUser.credits} locale={locale} />
        </div>
      </div>
    );
  }

  const chartA = computeNatalChart(
    {
      date: profileA.birthDate,
      time: profileA.birthTime,
      tzName: profileA.tzName,
      latitude: profileA.latitude,
      longitude: profileA.longitude,
      timeUnknown: profileA.timeUnknown,
    },
    "placidus"
  );
  const chartB = computeNatalChart(
    {
      date: profileB.birthDate,
      time: profileB.birthTime,
      tzName: profileB.tzName,
      latitude: profileB.latitude,
      longitude: profileB.longitude,
      timeUnknown: profileB.timeUnknown,
    },
    "placidus"
  );

  const synastry = computeSynastry(chartA, chartB);
  const majorAspects = synastry.aspects.filter((asp) => asp.major);
  // Onglet amoureux : la lecture amoureuse (signatures comme Junon sur le
  // Descendant de l'autre) s'affiche et corrige aussi le pourcentage.
  const loveReading =
    relationshipType === "romantique"
      ? computeLoveReading(chartA, chartB, profileA.label, profileB.label, locale)
      : null;
  const { percentage: compatibilityPercentage } = computeCompatibilityScore(synastry.aspects, {
    bonus: loveReading?.scoreBonus,
  });
  const { text: compatibilityPunch, color: compatibilityPunchColor } = compatibilityPunchline(
    compatibilityPercentage,
    synastry.aspects,
    relationshipType,
    locale
  );
  const comparabilities = composeAllPlanetSignComparabilities(chartA, chartB, profileA.label, profileB.label, locale);
  // Prénoms fictifs épicènes : Claude les reprend tels quels (contrairement à
  // « Personne A », qu'il abrégeait en « A » ou commentait comme des
  // substituts), puis ils sont remplacés par les vrais libellés avant mise
  // en cache. Aucun nom réel n'est envoyé à l'API.
  const [anonLabelA, anonLabelB] = anonLabelsFor(profileA.label, profileB.label);
  const synastryFacts = buildSynastryFacts(chartA, chartB, synastry, anonLabelA, anonLabelB, locale);
  const grimoireKey = { type: "synastry" as const, profileId: primaryProfileId, secondaryProfileId, relationshipType, locale };
  const narrated = await getOrGenerateSynastryDeepSynthesis(
    grimoireKey,
    synastryFacts,
    {
      relationshipLabel: relationshipMeta[relationshipType].label,
      compatibilityPercentage,
      harmonious: majorAspects.filter((asp) => asp.aspect === "trine" || asp.aspect === "sextile").length,
      tense: majorAspects.filter((asp) => asp.aspect === "square" || asp.aspect === "opposition").length,
      // Signatures repérées par le moteur (Junon sur le Descendant, Soleil et
      // Vénus dans la maison VII de l'autre…), recalculées avec les prénoms
      // fictifs : aucun vrai prénom n'est envoyé.
      strongBonds:
        relationshipType === "romantique"
          ? computeLoveReading(chartA, chartB, anonLabelA, anonLabelB, locale)
              .signatures.filter((sig) => sig.strength >= 2)
              .map((sig) => ({ title: sig.title, tone: sig.tone }))
          : [],
    },
    profileA.label,
    profileB.label
  );
  const grimoirePending = !narrated && canNarrateDeepSynthesis();
  const grimoireDomains = narrated ?? composeSynastryChartDomains(synastry, chartA, chartB, profileA.label, profileB.label, locale);
  const signMap = locale === "en" ? SIGN_META_EN : SIGN_META;

  const moonA = signOf(chartA.points.moon.longitude);
  const moonB = signOf(chartB.points.moon.longitude);
  const ascA = chartA.hasReliableHouses ? signOf(chartA.points.asc.longitude) : undefined;
  const ascB = chartB.hasReliableHouses ? signOf(chartB.points.asc.longitude) : undefined;
  const parseOverrides = (raw: string | null): AvatarOverrides | undefined => {
    if (!raw) return undefined;
    try {
      return JSON.parse(raw) as AvatarOverrides;
    } catch {
      return undefined;
    }
  };
  const overridesA = parseOverrides(profileA.avatarOverrides);
  const overridesB = parseOverrides(profileB.avatarOverrides);

  const wheelPointsA = PLANET_KEYS.filter((k) => chartA.points[k]).map((k) => ({
    key: k as PointKey,
    longitude: chartA.points[k].longitude,
  }));
  const wheelPointsB = PLANET_KEYS.filter((k) => chartB.points[k]).map((k) => ({
    key: k as PointKey,
    longitude: chartB.points[k].longitude,
  }));

  return (
    <div>
      {header}
      {unreliableBanner}

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[380px_1fr]">
        <Card className="flex flex-col items-center p-6">
          <SynastryWheel
            pointsA={wheelPointsA}
            pointsB={wheelPointsB}
            crossAspects={majorAspects}
            labelA={profileA.label}
            labelB={profileB.label}
            locale={locale}
          />
        </Card>

        <Card className="flex flex-col items-center gap-4 p-6">
          <CompatibilityMeter
            percentage={compatibilityPercentage}
            seedA={a}
            seedB={b}
            sunA={sunA}
            sunB={sunB}
            moonA={moonA}
            moonB={moonB}
            ascA={ascA}
            ascB={ascB}
            overridesA={overridesA}
            overridesB={overridesB}
            label={t.compatibilityLabel}
          />
          <p className="text-sm font-medium" style={{ color: compatibilityPunchColor }}>
            {compatibilityPunch}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            <SynastryShareCardButton
              profileIdA={a}
              profileIdB={b}
              fileName={`${profileA.label}-${profileB.label}-compatibilite.png`}
              locale={locale}
              relationshipType={relationshipType}
            />
            <CompatibilityVideoButton
              seedA={a}
              sunA={sunA}
              moonA={moonA}
              ascA={ascA}
              overridesA={overridesA}
              nameA={profileA.label}
              seedB={b}
              sunB={sunB}
              moonB={moonB}
              ascB={ascB}
              overridesB={overridesB}
              nameB={profileB.label}
              percentage={compatibilityPercentage}
              punchline={compatibilityPunch}
              punchlineColor={compatibilityPunchColor}
              referralCode={currentUser.referralCode}
              locale={locale}
            />
          </div>
        </Card>
      </div>

      <Card className="mt-6 p-5 text-sm text-muted">{relationshipMeta[relationshipType].synastryFraming}</Card>

      <div className="mt-6">
        <GrimoireWriting pending={grimoirePending} cacheKey={grimoireKey} title={t.grimoireTitle} locale={locale}>
          <GrimoireOpeningReveal
            storageKey={`grimoire-opened:synastry:${primaryProfileId}:${secondaryProfileId}`}
            domains={grimoireDomains}
            title={t.grimoireTitle}
            subtitle={t.grimoireSubtitle}
            aspectsNote={t.grimoireAspectsNote}
            locale={locale}
          />
        </GrimoireWriting>
        {isAdminEmail(currentUser.email) && <AdminRegenerateGrimoire profileIds={[a, b]} locale={locale} />}
      </div>

      {loveReading && (
        <LoveReading
          reading={loveReading}
          labelA={profileA.label}
          labelB={profileB.label}
          reliableA={chartA.hasReliableHouses}
          reliableB={chartB.hasReliableHouses}
          locale={locale}
        />
      )}

      {chartA.hasReliableHouses && (
        <section className="mt-10">
          <h2 className="font-display text-2xl">{t.planetsOf(profileB.label, profileA.label)}</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {synastry.bPlanetsInAHouses.map((overlay, i) => (
              <Card key={i} className="p-4">
                <p className="text-sm font-medium">
                  {planetMap[overlay.point].symbol} {planetMap[overlay.point].name}{" "}
                  <span className="font-normal text-muted">, {t.house} {overlay.house}</span>
                </p>
                {isReadablePlanet(overlay.point) ? (
                  <OverlayReadingView
                    reading={composeOverlayReading(
                      overlay.point,
                      signOf(chartB.points[overlay.point].longitude),
                      overlay.house,
                      profileB.label,
                      profileA.label,
                      locale
                    )}
                    locale={locale}
                  />
                ) : (
                  <p className="mt-2 text-xs leading-relaxed text-muted">
                    {describeHouseOverlay(overlay.point, overlay.house, profileB.label, profileA.label, locale)}
                  </p>
                )}
              </Card>
            ))}
          </div>
        </section>
      )}

      {chartB.hasReliableHouses && (
        <section className="mt-10">
          <h2 className="font-display text-2xl">{t.planetsOf(profileA.label, profileB.label)}</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {synastry.aPlanetsInBHouses.map((overlay, i) => (
              <Card key={i} className="p-4">
                <p className="text-sm font-medium">
                  {planetMap[overlay.point].symbol} {planetMap[overlay.point].name}{" "}
                  <span className="font-normal text-muted">, {t.house} {overlay.house}</span>
                </p>
                {isReadablePlanet(overlay.point) ? (
                  <OverlayReadingView
                    reading={composeOverlayReading(
                      overlay.point,
                      signOf(chartA.points[overlay.point].longitude),
                      overlay.house,
                      profileA.label,
                      profileB.label,
                      locale
                    )}
                    locale={locale}
                  />
                ) : (
                  <p className="mt-2 text-xs leading-relaxed text-muted">
                    {describeHouseOverlay(overlay.point, overlay.house, profileA.label, profileB.label, locale)}
                  </p>
                )}
              </Card>
            ))}
          </div>
        </section>
      )}

      <section className="mt-10">
        <h2 className="font-display text-2xl">{t.comparabilityTitle}</h2>
        <p className="mt-2 text-sm text-muted">{t.comparabilityIntro}</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {comparabilities.map((c, i) => (
            <Card key={i} className="p-4">
              <div className="flex items-center justify-between text-sm">
                <p className="font-medium">
                  {planetMap[c.point].symbol} {planetMap[c.point].name}
                </p>
                <Badge tone={c.score >= 4 ? "sage" : "terracotta"}>
                  {c.score >= 4 ? t.easyGround : t.frictionGround}
                </Badge>
              </div>
              <p className="mt-1 text-xs text-muted/70">
                {signMap[c.signA].symbol} {signMap[c.signA].name}
                {c.signA !== c.signB && (
                  <>
                    {" "}
                    <span className="text-muted/50">↔</span> {signMap[c.signB].symbol} {signMap[c.signB].name}
                  </>
                )}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-muted">{c.text}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-2xl">{t.majorAspects}</h2>
        <div className="mt-4 space-y-3">
          {majorAspects.length === 0 && <p className="text-sm text-muted">{t.noMajorAspects}</p>}
          {majorAspects.map((aspect, i) => {
            const note = getAspectNote(aspect.personA, aspect.personB, relationshipType);
            return (
              <Card key={i} className="p-4">
                <div className="flex items-center justify-between text-sm">
                  <p className="font-medium">
                    {t.personPlanet(profileA.label, planetMap[aspect.personA].symbol, planetMap[aspect.personA].name)}{" "}
                    <span className="font-normal text-muted">↔</span>{" "}
                    {t.personPlanet(profileB.label, planetMap[aspect.personB].symbol, planetMap[aspect.personB].name)}
                  </p>
                  <Badge
                    tone={
                      aspectMap[aspect.aspect].tone === "harmonieux"
                        ? "sage"
                        : aspectMap[aspect.aspect].tone === "tendu"
                          ? "terracotta"
                          : "neutral"
                    }
                  >
                    {aspectMap[aspect.aspect].name}
                  </Badge>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-muted">
                  {describeAspect(aspect, "synastry", relationshipType, locale)}
                </p>
                {note && <p className="mt-1 text-xs leading-relaxed text-gold-strong">{note}</p>}
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
}
