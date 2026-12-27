import type { AspectKey } from "../types";

export interface AspectMeta {
  name: string;
  symbol: string;
  tone: "harmonieux" | "tendu" | "neutre";
  /** Genre grammatical du nom (pour "un/une" devant, ex. "un carré", "une opposition"). */
  genderFr: "m" | "f";
  /** Verbe/connecteur au pluriel, utilisé dans la phrase à deux sujets (ex. "X et Y {connector} Z") — voir describeAspect dans compose.ts. */
  connector: string;
  /** Même verbe conjugué au singulier, pour la phrase à sujet unique d'un transit (ex. "X en transit {transitConnector} votre Y natal") — voir describeTransitAspect. */
  transitConnector: string;
  description: string;
}

export const ASPECT_META: Record<AspectKey, AspectMeta> = {
  conjunction: {
    name: "Conjonction",
    symbol: "☌",
    tone: "neutre",
    genderFr: "f",
    connector: "se mêlent étroitement à",
    transitConnector: "se superpose à",
    description:
      "Les deux planètes sont au même endroit du ciel. Leurs fonctions se mélangent et agissent toujours ensemble. Par exemple, avec Vénus et Mars conjoints, aimer et désirer vont de pair. C'est un point fort du thème, qui peut être facile ou difficile selon les planètes concernées, mais qui ne passe jamais inaperçu.",
  },
  opposition: {
    name: "Opposition",
    symbol: "☍",
    tone: "tendu",
    genderFr: "f",
    connector: "se tendent face à",
    transitConnector: "se tend face à",
    description:
      "Les deux planètes sont face à face dans le ciel. On se sent tiré entre deux besoins qui semblent incompatibles, et l'on passe souvent de l'un à l'autre. Il arrive aussi qu'on vive un des deux côtés à travers les autres, par exemple un partenaire qui exprime ce qu'on n'ose pas exprimer. Le but n'est pas de choisir un camp mais de trouver un équilibre entre les deux.",
  },
  square: {
    name: "Carré",
    symbol: "□",
    tone: "tendu",
    genderFr: "m",
    connector: "se frottent à",
    transitConnector: "vient frotter contre",
    description:
      "Les deux planètes forment un angle de 90 degrés. Leurs besoins se contrarient, ce qui crée une tension qu'on ressent souvent comme un blocage, une frustration ou un conflit qui revient. C'est aussi le moteur le plus fort pour agir et progresser : ce qu'on travaille ici devient souvent une vraie compétence avec le temps.",
  },
  trine: {
    name: "Trigone",
    symbol: "△",
    tone: "harmonieux",
    genderFr: "m",
    connector: "circulent aisément avec",
    transitConnector: "circule aisément avec",
    description:
      "Les deux planètes forment un angle de 120 degrés. Elles s'entendent naturellement, et ce qu'elles représentent fonctionne sans effort, comme un talent. Le revers est qu'on peut ne pas s'en rendre compte, ou ne jamais le développer parce que tout semble acquis.",
  },
  sextile: {
    name: "Sextile",
    symbol: "⚹",
    tone: "harmonieux",
    genderFr: "m",
    connector: "s'accordent avec",
    transitConnector: "s'accorde avec",
    description:
      "Les deux planètes forment un angle de 60 degrés. Elles peuvent bien travailler ensemble, à condition de faire un petit effort pour saisir l'occasion. C'est une facilité qui demande un coup de pouce : un talent qu'on doit choisir de cultiver.",
  },
  quincunx: {
    name: "Quinconce",
    symbol: "⚻",
    tone: "tendu",
    genderFr: "m",
    connector: "peinent à s'ajuster à",
    transitConnector: "peine à s'ajuster à",
    description:
      "Les deux planètes forment un angle de 150 degrés. Elles parlent deux langues différentes et ne se comprennent pas spontanément. On doit sans cesse s'ajuster entre les deux, ce qui peut créer de la fatigue ou un sentiment de malaise diffus, jusqu'à trouver un arrangement pratique qui convient aux deux.",
  },
  "semi-sextile": {
    name: "Semi-sextile",
    symbol: "⚺",
    tone: "neutre",
    genderFr: "m",
    connector: "frôlent",
    transitConnector: "frôle",
    description:
      "Les deux planètes forment un angle de 30 degrés. C'est un lien discret entre deux domaines voisins, ni vraiment facile ni vraiment difficile. C'est une nuance du thème plutôt qu'un point majeur.",
  },
  "semi-square": {
    name: "Semi-carré",
    symbol: "∠",
    tone: "tendu",
    genderFr: "m",
    connector: "irritent légèrement",
    transitConnector: "irrite légèrement",
    description:
      "Les deux planètes forment un angle de 45 degrés. C'est une petite irritation, comme un caillou dans la chaussure. Seule, elle pèse peu ; elle compte surtout quand elle rejoint d'autres tensions du thème.",
  },
  sesquiquadrate: {
    name: "Sesqui-carré",
    symbol: "⚼",
    tone: "tendu",
    genderFr: "m",
    connector: "créent une friction sourde avec",
    transitConnector: "crée une friction sourde avec",
    description:
      "Les deux planètes forment un angle de 135 degrés. C'est une tension de fond, moins visible qu'un carré mais persistante. Elle demande souvent plusieurs essais avant de trouver la bonne façon de faire.",
  },
};
