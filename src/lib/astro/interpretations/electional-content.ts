import type { DayFactor, ProjectType } from "../electional";
import { PLANET_META, PLANET_GENDER_FR } from "./planets";
import { PLANET_META_EN } from "./planets.en";
import { ASPECT_META } from "./aspects";
import { ASPECT_META_EN } from "./aspects.en";
import type { Locale } from "./compose";

export const PROJECT_LABEL: Record<Locale, Record<ProjectType, string>> = {
  fr: {
    lancement: "Lancer un projet",
    signature: "Signer un contrat",
    entretien: "Entretien, négociation",
    rencontre: "Rencontre, vie amoureuse",
    creation: "Projet créatif",
    demenagement: "Déménager, s'installer",
    cloture: "Clore, trier, quitter",
  },
  en: {
    lancement: "Launch a project",
    signature: "Sign a contract",
    entretien: "Interview, negotiation",
    rencontre: "Dating, love life",
    creation: "Creative project",
    demenagement: "Move, settle in",
    cloture: "End, sort out, leave",
  },
};

export const PROJECT_FOCUS: Record<Locale, Record<ProjectType, string>> = {
  fr: {
    lancement: "Ce calendrier regarde surtout votre Soleil, votre Mars, votre Jupiter et votre Milieu du Ciel : l'élan, l'initiative et ce qu'on construit aux yeux des autres.",
    signature: "Ce calendrier regarde surtout votre Mercure, votre Saturne et votre Jupiter : la parole donnée, ce qui doit tenir dans la durée et la confiance.",
    entretien: "Ce calendrier regarde surtout votre Mercure, votre Soleil, votre Jupiter et votre Milieu du Ciel : savoir présenter ce qu'on vaut et être reconnu·e.",
    rencontre: "Ce calendrier regarde surtout votre Vénus, votre Lune et votre Mars : l'attirance, l'aisance affective et l'élan vers l'autre.",
    creation: "Ce calendrier regarde surtout votre Vénus, votre Soleil, votre Lune et votre Neptune : le goût, l'expression de soi et l'imaginaire.",
    demenagement: "Ce calendrier regarde surtout votre Lune, votre Saturne et votre Vénus : le sentiment d'être chez soi, la stabilité et le confort.",
    cloture: "Ce calendrier regarde surtout votre Saturne, votre Pluton et votre Lune : poser une limite, laisser partir, tourner une page.",
  },
  en: {
    lancement: "This calendar mainly looks at your Sun, Mars, Jupiter and Midheaven: momentum, initiative and what you build in plain sight.",
    signature: "This calendar mainly looks at your Mercury, Saturn and Jupiter: your word, what has to last, and trust.",
    entretien: "This calendar mainly looks at your Mercury, Sun, Jupiter and Midheaven: showing what you're worth and being recognized for it.",
    rencontre: "This calendar mainly looks at your Venus, Moon and Mars: attraction, emotional ease and reaching out.",
    creation: "This calendar mainly looks at your Venus, Sun, Moon and Neptune: taste, self-expression and imagination.",
    demenagement: "This calendar mainly looks at your Moon, Saturn and Venus: feeling at home, stability and comfort.",
    cloture: "This calendar mainly looks at your Saturn, Pluto and Moon: setting a limit, letting go, turning the page.",
  },
};

const RETROGRADE_TEXT: Record<Locale, Partial<Record<string, string>>> = {
  fr: {
    mercury: "Mercure rétrograde : la tradition invite à relire, vérifier, et à repousser ce qui se signe quand c'est possible.",
    venus: "Vénus rétrograde : période traditionnellement tournée vers les retours sur le passé plus que vers les nouveaux départs affectifs ou esthétiques.",
    mars: "Mars rétrograde : l'élan a tendance à se retourner vers l'intérieur ; la tradition déconseille de forcer une initiative.",
  },
  en: {
    mercury: "Mercury retrograde: tradition suggests rereading, double-checking, and postponing signatures when you can.",
    venus: "Venus retrograde: traditionally a time for revisiting the past rather than for new romantic or aesthetic beginnings.",
    mars: "Mars retrograde: drive tends to turn inward; tradition advises against forcing a new initiative.",
  },
};

function formatDistance(degrees: number, locale: Locale): string {
  const value = degrees.toFixed(1);
  return locale === "en" ? value : value.replace(".", ",");
}

/** Une phrase factuelle par facteur : ce qui se passe dans le ciel, et ce qu'en dit la tradition. */
export function describeFactor(factor: DayFactor, locale: Locale = "fr"): string {
  if (factor.kind === "moon") {
    const forStarting = factor.preferred === "waxing";
    if (locale === "en") {
      if (factor.waxing) {
        return forStarting
          ? "Waxing Moon: tradition sees it as a good time to start something meant to grow."
          : "Waxing Moon: tradition prefers the waning Moon for bringing something to an end.";
      }
      return forStarting
        ? "Waning Moon: tradition would rather wait for the waxing Moon to start something new."
        : "Waning Moon: traditionally a good time to close, sort out, let go.";
    }
    if (factor.waxing) {
      return forStarting
        ? "Lune croissante : la tradition y voit un moment favorable pour démarrer ce qui doit grandir."
        : "Lune croissante : la tradition préfère la lune décroissante pour mettre un terme à quelque chose.";
    }
    return forStarting
      ? "Lune décroissante : la tradition préfère attendre la lune croissante pour démarrer quelque chose de neuf."
      : "Lune décroissante : moment traditionnellement favorable pour clore, trier, laisser partir.";
  }

  if (factor.kind === "retrograde") {
    return RETROGRADE_TEXT[locale][factor.planet] ?? "";
  }

  const planetMap = locale === "en" ? PLANET_META_EN : PLANET_META;
  const aspectMap = locale === "en" ? ASPECT_META_EN : ASPECT_META;
  const transitName = planetMap[factor.transitingPlanet].name;
  const natalName = planetMap[factor.natalPoint]?.name ?? factor.natalPoint;
  const aspect = aspectMap[factor.aspect];
  const distance = formatDistance(factor.distance, locale);
  if (locale === "en") {
    const name = aspect.name.toLowerCase();
    const article = /^[aeiou]/.test(name) ? "an" : "a";
    return `${transitName} forms ${article} ${name} with your natal ${natalName} (${distance}° from exact).`;
  }
  const article = aspect.genderFr === "f" ? "une" : "un";
  const natalSuffix = PLANET_GENDER_FR[factor.natalPoint] === "f" ? "e" : "";
  return `${transitName} forme ${article} ${aspect.name.toLowerCase()} avec votre ${natalName} natal${natalSuffix} (à ${distance}° de l'exact).`;
}
