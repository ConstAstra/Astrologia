import type { ZodiacSign } from "../types";

export interface SignMeta {
  name: string;
  symbol: string;
  element: "Feu" | "Terre" | "Air" | "Eau";
  modality: "Cardinal" | "Fixe" | "Mutable";
  ruler: string;
  dates: string;
  keyword: string;
  paragraph: string;
}

export const SIGN_META: Record<ZodiacSign, SignMeta> = {
  belier: {
    name: "Bélier",
    symbol: "♈",
    element: "Feu",
    modality: "Cardinal",
    ruler: "Mars",
    dates: "21 mars – 19 avril",
    keyword: "l'impulsion et le commencement",
    paragraph:
      "Premier signe du zodiaque, le Bélier est celui du départ : il aime commencer, décider vite et dire les choses en face. Au quotidien, cela donne de l'élan, du courage et de la franchise. Le revers est l'impatience : la routine ennuie vite et l'on peut s'emporter quand les choses traînent.",
  },
  taureau: {
    name: "Taureau",
    symbol: "♉",
    element: "Terre",
    modality: "Fixe",
    ruler: "Vénus",
    dates: "20 avril – 20 mai",
    keyword: "la stabilité et le plaisir sensoriel",
    paragraph:
      "Le Taureau cherche la sécurité et le confort concret : un chez-soi agréable, un revenu stable, de bons repas, des relations fidèles. Au quotidien, cela donne de la patience, de la fiabilité et le goût des choses bien faites. Le revers est la résistance au changement : quand on le bouscule, il se braque.",
  },
  gemeaux: {
    name: "Gémeaux",
    symbol: "♊",
    element: "Air",
    modality: "Mutable",
    ruler: "Mercure",
    dates: "21 mai – 20 juin",
    keyword: "la curiosité et la communication",
    paragraph:
      "Les Gémeaux vivent par la curiosité et l'échange : parler, lire, apprendre, passer d'un sujet à l'autre. Au quotidien, cela donne un esprit vif, de l'humour et une grande facilité à s'adapter aux gens. Le revers est la dispersion : beaucoup de projets commencés, moins de finis.",
  },
  cancer: {
    name: "Cancer",
    symbol: "♋",
    element: "Eau",
    modality: "Cardinal",
    ruler: "Lune",
    dates: "21 juin – 22 juillet",
    keyword: "la protection et la mémoire affective",
    paragraph:
      "Le Cancer est tourné vers le foyer, la famille et les liens proches. Au quotidien, cela donne de la sensibilité, une mémoire affective forte et un vrai talent pour prendre soin des autres. Le revers est la susceptibilité : on se blesse facilement et l'on se replie plutôt que de dire ce qui ne va pas.",
  },
  lion: {
    name: "Lion",
    symbol: "♌",
    element: "Feu",
    modality: "Fixe",
    ruler: "Soleil",
    dates: "23 juillet – 22 août",
    keyword: "l'affirmation et le rayonnement",
    paragraph:
      "Le Lion a besoin de s'exprimer, de créer et d'être reconnu. Au quotidien, cela donne de la chaleur, de la générosité, de la présence et le goût d'entraîner les autres. Le revers est la fierté : on supporte mal d'être ignoré ou critiqué, et l'on a du mal à demander de l'aide.",
  },
  vierge: {
    name: "Vierge",
    symbol: "♍",
    element: "Terre",
    modality: "Mutable",
    ruler: "Mercure",
    dates: "23 août – 22 septembre",
    keyword: "l'analyse et le perfectionnement",
    paragraph:
      "La Vierge aime ce qui est utile, organisé et bien fait. Au quotidien, cela donne un sens du détail, de la méthode et l'envie de rendre service. Le revers est le perfectionnisme : on voit d'abord ce qui ne va pas, chez soi comme chez les autres, et l'on s'inquiète facilement.",
  },
  balance: {
    name: "Balance",
    symbol: "♎",
    element: "Air",
    modality: "Cardinal",
    ruler: "Vénus",
    dates: "23 septembre – 22 octobre",
    keyword: "l'équilibre et la relation",
    paragraph:
      "La Balance cherche l'harmonie, l'équilibre et la justice dans les relations. Au quotidien, cela donne du tact, du charme, le sens du compromis et le goût de l'esthétique. Le revers est l'indécision : à force de peser le pour et le contre et de vouloir plaire, on tarde à trancher.",
  },
  scorpion: {
    name: "Scorpion",
    symbol: "♏",
    element: "Eau",
    modality: "Fixe",
    ruler: "Pluton (traditionnellement Mars)",
    dates: "23 octobre – 21 novembre",
    keyword: "l'intensité et la transformation",
    paragraph:
      "Le Scorpion va au fond des choses : il veut la vérité, l'intensité et des liens sincères. Au quotidien, cela donne de la lucidité, de la loyauté et une grande capacité à rebondir après une crise. Le revers est la méfiance : on a du mal à faire confiance, et l'on peut être jaloux ou rancunier.",
  },
  sagittaire: {
    name: "Sagittaire",
    symbol: "♐",
    element: "Feu",
    modality: "Mutable",
    ruler: "Jupiter",
    dates: "22 novembre – 21 décembre",
    keyword: "l'expansion et la quête de sens",
    paragraph:
      "Le Sagittaire a besoin d'horizon : voyages, études, idées, rencontres avec d'autres cultures. Au quotidien, cela donne de l'optimisme, de la franchise et de l'enthousiasme. Le revers est l'excès de confiance : on promet beaucoup, on s'ennuie dans la routine, et la franchise peut blesser.",
  },
  capricorne: {
    name: "Capricorne",
    symbol: "♑",
    element: "Terre",
    modality: "Cardinal",
    ruler: "Saturne",
    dates: "22 décembre – 19 janvier",
    keyword: "l'ambition et la structure",
    paragraph:
      "Le Capricorne construit dans la durée : objectifs, responsabilités, effort patient. Au quotidien, cela donne du sérieux, de la fiabilité et une capacité à tenir sur le long terme. Le revers est la dureté envers soi : on a du mal à se reposer et l'on peut paraître froid alors qu'on est surtout réservé.",
  },
  verseau: {
    name: "Verseau",
    symbol: "♒",
    element: "Air",
    modality: "Fixe",
    ruler: "Uranus (traditionnellement Saturne)",
    dates: "20 janvier – 18 février",
    keyword: "l'indépendance et l'esprit collectif",
    paragraph:
      "Le Verseau a besoin de liberté et d'idées nouvelles, souvent tournées vers le collectif. Au quotidien, cela donne de l'originalité, de l'ouverture d'esprit et un sens de l'amitié loyal. Le revers est la distance émotionnelle : on préfère analyser ses émotions plutôt que les montrer.",
  },
  poissons: {
    name: "Poissons",
    symbol: "♓",
    element: "Eau",
    modality: "Mutable",
    ruler: "Neptune (traditionnellement Jupiter)",
    dates: "19 février – 20 mars",
    keyword: "l'intuition et la fusion",
    paragraph:
      "Les Poissons vivent beaucoup par l'intuition, l'imagination et l'empathie. Au quotidien, cela donne de la douceur, de la compassion et un talent artistique ou d'écoute. Le revers est la difficulté à poser des limites : on absorbe les émotions des autres et l'on peut fuir les situations difficiles.",
  },
};
