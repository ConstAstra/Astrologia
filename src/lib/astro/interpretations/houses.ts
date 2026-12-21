export interface HouseMeta {
  number: number;
  name: string;
  keyword: string;
  paragraph: string;
}

export const HOUSE_META: HouseMeta[] = [
  {
    number: 1,
    name: "Maison I : Identité",
    keyword: "le moi, le corps, l'image donnée",
    paragraph:
      "La maison I décrit la façon spontanée d'aborder le monde : l'allure, le corps, les premières réactions face à une situation nouvelle. Une planète ici se voit tout de suite dans la personnalité, par exemple dans la manière de parler, de bouger ou de prendre sa place dans un groupe.",
  },
  {
    number: 2,
    name: "Maison II : Ressources",
    keyword: "l'argent, les valeurs, la sécurité matérielle",
    paragraph:
      "La maison II concerne l'argent qu'on gagne, ce qu'on possède et ses compétences concrètes, mais aussi le sentiment de sa propre valeur. Une planète ici montre comment on gagne sa vie, comment on dépense, et ce qui donne un sentiment de sécurité matérielle.",
  },
  {
    number: 3,
    name: "Maison III : Communication",
    keyword: "la parole, la fratrie, l'entourage proche",
    paragraph:
      "La maison III concerne le quotidien proche : parler, écrire, apprendre, les trajets courts, les frères et sœurs, les voisins. Une planète ici montre comment on communique et comment on apprend, par exemple à l'école ou dans les échanges de tous les jours.",
  },
  {
    number: 4,
    name: "Maison IV : Racines",
    keyword: "le foyer, la famille, les fondations",
    paragraph:
      "La maison IV concerne la famille, le foyer, les racines et la vie privée. Une planète ici montre ce dont on a besoin pour se sentir chez soi, ce qu'on a reçu de son enfance, et souvent comment on vit la seconde moitié de sa vie.",
  },
  {
    number: 5,
    name: "Maison V : Création",
    keyword: "le plaisir, la créativité, les enfants, l'amour ludique",
    paragraph:
      "La maison V concerne le plaisir, la créativité, l'amour, les loisirs et les enfants. Une planète ici montre ce qui rend joyeux, comment on séduit, comment on crée, et la place du jeu et de la prise de risque dans la vie.",
  },
  {
    number: 6,
    name: "Maison VI : Quotidien",
    keyword: "le travail, la santé, les routines",
    paragraph:
      "La maison VI concerne le travail quotidien, l'organisation, la santé et les habitudes. Une planète ici montre comment on travaille, quel cadre on supporte, comment le corps réagit au stress, et la façon de rendre service.",
  },
  {
    number: 7,
    name: "Maison VII : Relations",
    keyword: "le couple, les partenariats, les autres en face",
    paragraph:
      "La maison VII concerne le couple, les associations et toutes les relations en tête-à-tête, y compris les adversaires déclarés. Une planète ici montre ce qu'on recherche chez un partenaire et comment on vit l'engagement.",
  },
  {
    number: 8,
    name: "Maison VIII : Transformation",
    keyword: "l'intimité, les ressources partagées, les crises",
    paragraph:
      "La maison VIII concerne l'intimité, la sexualité, l'argent partagé (héritage, crédit, conjoint) et les crises qui changent une vie. Une planète ici montre comment on vit la confiance, la perte et les grands changements.",
  },
  {
    number: 9,
    name: "Maison IX : Horizons",
    keyword: "les études supérieures, le voyage, la philosophie",
    paragraph:
      "La maison IX concerne les voyages lointains, les études supérieures, les croyances et la recherche de sens. Une planète ici montre ce qui élargit l'horizon : partir, apprendre, enseigner, ou construire sa propre vision du monde.",
  },
  {
    number: 10,
    name: "Maison X : Vocation",
    keyword: "la carrière, la réputation, le statut social",
    paragraph:
      "La maison X concerne la carrière, la réputation et la place dans la société. Une planète ici montre le type de métier ou de rôle public qui convient, et la façon dont on vit l'ambition et l'autorité.",
  },
  {
    number: 11,
    name: "Maison XI : Réseau",
    keyword: "les amis, les projets collectifs, les idéaux",
    paragraph:
      "La maison XI concerne les amis, les groupes, les réseaux et les projets d'avenir. Une planète ici montre le type d'amitiés qu'on recherche, la place qu'on prend dans un collectif, et les causes qui motivent.",
  },
  {
    number: 12,
    name: "Maison XII : Intériorité",
    keyword: "l'inconscient, le retrait, ce qui échappe au contrôle",
    paragraph:
      "La maison XII concerne la vie intérieure, le besoin de solitude, les peurs cachées et l'aide aux autres. Une planète ici agit plutôt en coulisses : dans les rêves, l'intuition, le soin, la spiritualité ou les moments de retrait.",
  },
];

// Quand le maître de l'Ascendant tombe dans une maison, cette maison devient
// le terrain privilégié où se construit l'identité elle-même, pas juste un
// domaine de vie parmi d'autres : cette phrase le rend explicite avant les
// paragraphes signe/maison génériques du maître (voir ascendantRulerParagraph
// dans chart-domains.ts et la carte "Maître de l'Ascendant" du thème natal).
export const ASCENDANT_RULER_HOUSE_LINE: Record<number, string> = {
  1: "Ici, elle se confond presque avec l'image et les réflexes immédiats : vous existez beaucoup par la façon dont vous vous présentez au monde, dès le premier instant.",
  2: "Ici, elle se construit à travers ce que vous possédez et votre rapport à la sécurité matérielle : ce que vous bâtissez concrètement compte particulièrement pour votre sentiment d'exister.",
  3: "Ici, elle se construit à travers la parole, l'apprentissage et les échanges du quotidien : vous existez beaucoup par ce que vous dites, écoutez et apprenez.",
  4: "Ici, elle se construit à travers le foyer et l'héritage familial : votre sentiment d'exister reste étroitement lié à vos racines et à ce qui s'est transmis avant vous.",
  5: "Ici, elle se construit à travers l'expression créative et le plaisir assumé : vous existez pleinement quand vous créez, jouez ou vous affirmez sans retenue.",
  6: "Ici, elle se construit à travers l'utile et le concret : le travail bien fait, la santé et les habitudes du quotidien comptent particulièrement pour votre sentiment d'exister.",
  7: "Ici, elle se construit largement au contact de l'autre : c'est souvent à travers le miroir d'un partenaire ou d'une relation à deux que vous apprenez qui vous êtes vraiment.",
  8: "Ici, elle se construit à travers ce qui échappe au contrôle direct : les crises, l'intimité profonde et les grandes transformations sont souvent ce qui vous révèle à vous-même.",
  9: "Ici, elle se construit à travers la quête de sens et l'envie d'aller voir ailleurs : vous existez pleinement en élargissant votre horizon, par les études, les voyages ou une philosophie de vie qui vous est propre.",
  10: "Ici, elle se construit à travers la réussite visible et la place prise dans le monde : ce pour quoi vous voulez être reconnu·e compte particulièrement pour votre sentiment d'exister.",
  11: "Ici, elle se construit à travers les cercles choisis et les projets collectifs : vous existez beaucoup à travers ce que vous construisez avec un groupe, des ami·e·s ou une cause qui vous dépasse.",
  12: "Ici, elle se construit en grande partie dans l'ombre : la vie intérieure, le retrait et ce qui reste discret ou invisible aux yeux des autres comptent plus que d'habitude pour votre sentiment d'exister.",
};
