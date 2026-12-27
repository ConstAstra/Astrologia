// Lecture croisée d'un placement : planète × signe × maison.
//
// Les textes planète-en-signe et planète-en-maison existants décrivent
// chaque morceau séparément ; ils ne disent jamais ce que donne, par
// exemple, une Lune en Scorpion *en maison VI* : une sensibilité intense
// et secrète qui se joue au travail et dans le corps. Ce module assemble
// les trois en une lecture psychologique, pensée comme un outil de
// réflexion plutôt qu'un verdict :
//
//   - la planète dit quel besoin est en jeu (la Lune : se sentir en sécurité) ;
//   - le signe dit comment on y répond et ce qu'on redoute (le Scorpion :
//     aller au fond des choses, peur d'être trahi·e) ;
//   - la maison dit où ça se joue, avec des situations concrètes (la VI :
//     le travail, les routines, le corps) ;
//   - puis une ressource, un piège, ce qui aide, et deux questions à se poser.
//
// Les fragments de signe sont écrits à l'infinitif (« aller au fond des
// choses ») pour servir à la fois au thème natal (« vous ») et à la
// synastrie (« chez Juliette »). Une version pour la synastrie décrit la
// planète d'une personne, dans son signe, tombant dans une maison de
// l'autre.

import type { PointKey, ZodiacSign } from "../types";

type Locale = "fr" | "en";

export const READABLE_PLANETS = [
  "sun",
  "moon",
  "mercury",
  "venus",
  "mars",
  "jupiter",
  "saturn",
  "uranus",
  "neptune",
  "pluto",
  "northNode",
] as const;
export type ReadablePlanet = (typeof READABLE_PLANETS)[number];

export function isReadablePlanet(key: PointKey): key is ReadablePlanet {
  return (READABLE_PLANETS as readonly string[]).includes(key);
}

const GENERATIONAL: ReadonlySet<ReadablePlanet> = new Set(["uranus", "neptune", "pluto"]);

interface PlanetText {
  /** « La Lune » */
  the: string;
  /** Rôle, à la 2e personne : « ce dont vous avez besoin pour vous sentir en sécurité… » */
  role: string;
  /** Rôle, neutre : « ce dont on a besoin pour se sentir en sécurité… » */
  roleNeutral: string;
  /** Noyau avec possessif, pour la phrase-résumé : « votre sécurité affective » */
  core: string;
  /** Noyau sans possessif : « la sécurité affective » */
  coreNeutral: string;
  /** Question à se poser, avec le domaine de la maison en option. */
  question: (where: string) => string;
  /** Ce que la planète de `guest` fait dans une maison de `host`. */
  overlay: (guest: string, host: string) => string;
  /** Question à se poser à deux. */
  pairQuestion: (guest: string, host: string) => string;
}

interface SignText {
  name: string;
  /** Suite du noyau dans la phrase-résumé : « passe par l'intensité et la profondeur » */
  style: string;
  /** Infinitifs : « aller au fond des choses, contrôler ce qu'on laisse voir… » */
  how: string;
  /** Infinitifs, précédés de « de » à partir du second : « être trahi·e, ou de dépendre de quelqu'un » */
  fear: string;
  gift: string;
  /** Infinitifs : la réaction sous pression. */
  reaction: string;
  /** Infinitifs : le piège. */
  trap: string;
  /** Infinitifs : ce qui aide. */
  help: string;
  question: string;
}

interface HouseText {
  roman: string;
  /** « le travail au quotidien, les routines, la santé et le corps » */
  arena: string;
  /** Fin de la phrase-résumé : « surtout au travail et dans votre quotidien » */
  where: string;
  /** Complément de lieu à la 2e personne : « au travail et dans vos routines » */
  in: string;
  /** Situations concrètes : « une tâche bâclée par un collègue, une journée surchargée… » */
  situations: string;
}

/** Domaine de chaque maison, sans possessif de 2e personne : pour parler de la maison de l'autre en synastrie. */
const HOUSE_ARENA_NEUTRAL: Record<Locale, Record<number, string>> = {
  fr: {
    1: "la façon d'être, le corps et la première impression donnée",
    2: "l'argent, les ressources, ce qu'on possède et la confiance en sa propre valeur",
    3: "la parole, les échanges du quotidien, les frères et sœurs et l'entourage proche",
    4: "la maison, la famille, les racines et la vie intime",
    5: "le plaisir, la créativité, la séduction, les loisirs et les enfants",
    6: "le travail au quotidien, les routines, la santé et le corps",
    7: "le couple, les partenaires, les associations et les relations en face-à-face",
    8: "l'intimité, la sexualité, les crises, l'argent partagé et ce qui se transforme",
    9: "les voyages, les études, les croyances et la quête de sens",
    10: "la carrière, la réputation, les responsabilités et la place dans la société",
    11: "les amis, les groupes, les réseaux et les projets d'avenir",
    12: "la vie intérieure, le repos, l'inconscient et ce qui se passe en coulisses",
  },
  en: {
    1: "their way of being, their body and the first impression they give",
    2: "money, their resources, what they own and their sense of their own worth",
    3: "speech, everyday exchanges, siblings and the people close to them",
    4: "home, family, roots and their private life",
    5: "pleasure, creativity, romance, leisure and children",
    6: "everyday work, routines, health and the body",
    7: "the couple, partners, associations and one-to-one relationships",
    8: "intimacy, sexuality, crises, shared money and what transforms",
    9: "travel, studies, beliefs and the search for meaning",
    10: "career, reputation, responsibilities and their place in society",
    11: "friends, groups, networks and plans for the future",
    12: "inner life, rest, the unconscious and what happens behind the scenes",
  },
};

const ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];

const q = (base: string, where: string, end = " ?") => `${base}${where ? `, ${where}` : ""}${end}`;
const qEn = (base: string, where: string) => `${base}${where ? ` ${where}` : ""}?`;

const PLANETS: Record<Locale, Record<ReadablePlanet, PlanetText>> = {
  fr: {
    sun: {
      the: "Le Soleil",
      role: "ce qui vous fait vous sentir vivant·e et pleinement vous-même, ce vers quoi vous avancez",
      roleNeutral: "ce qui fait qu'on se sent vivant et soi-même, ce vers quoi on avance",
      core: "votre identité",
      coreNeutral: "l'identité",
      question: (w) => q("Dans quoi vous sentez-vous pleinement vous-même", w),
      overlay: (g, h) =>
        `${g} éclaire ce domaine de la vie de ${h} : sa présence y donne de l'énergie et de la visibilité, et ${h} s'y sent stimulé·e. Si ${g} prend trop de place, ${h} peut aussi s'y sentir dans son ombre.`,
      pairQuestion: (g, h) => `Dans ce domaine, ${g} laisse-t-il ou laisse-t-elle de la place à ${h} pour briller aussi ?`,
    },
    moon: {
      the: "La Lune",
      role: "ce dont vous avez besoin pour vous sentir en sécurité, et votre façon de réagir quand ça ne va pas",
      roleNeutral: "ce dont on a besoin pour se sentir en sécurité, et la façon de réagir quand ça ne va pas",
      core: "votre sécurité affective",
      coreNeutral: "la sécurité affective",
      question: (w) => q("Qu'est-ce qui vous apaise vraiment quand ça se tend", w),
      overlay: (g, h) =>
        `${g} s'y sent chez soi, et c'est là que ${h} perçoit le plus ses émotions et ses besoins. Une zone de grande proximité : très douce quand tout va bien, très sensible quand l'un des deux va mal.`,
      pairQuestion: (g, h) => `Quand ${g} ne va pas bien, ${h} sait-il ou sait-elle ce qui l'apaise vraiment ?`,
    },
    mercury: {
      the: "Mercure",
      role: "votre façon de penser, d'apprendre et de communiquer",
      roleNeutral: "la façon de penser, d'apprendre et de communiquer",
      core: "votre façon de penser",
      coreNeutral: "la façon de penser",
      question: (w) => q("Dites-vous vraiment ce que vous pensez", w),
      overlay: (g, h) =>
        `${g} fait réfléchir ${h} sur ce domaine : conversations, idées, conseils. C'est souvent un sujet dont vous parlez beaucoup ensemble, et où ${g} aide ${h} à y voir clair.`,
      pairQuestion: (g, h) => `${h} se sent-il ou se sent-elle écouté·e par ${g} sur ce sujet, ou plutôt conseillé·e ?`,
    },
    venus: {
      the: "Vénus",
      role: "votre façon d'aimer, ce qui vous attire et ce qui vous fait plaisir",
      roleNeutral: "la façon d'aimer, ce qui attire et ce qui fait plaisir",
      core: "votre façon d'aimer",
      coreNeutral: "la façon d'aimer",
      question: (w) => q("Qu'est-ce qui vous fait vous sentir aimé·e et apprécié·e", w),
      overlay: (g, h) =>
        `${g} apporte de la douceur, du plaisir et de l'attirance dans ce domaine : ${h} s'y sent apprécié·e, et c'est souvent par là que le lien est le plus agréable.`,
      pairQuestion: (g, h) => `Qu'est-ce qui, dans la façon d'aimer de ${g}, touche vraiment ${h} ?`,
    },
    mars: {
      the: "Mars",
      role: "votre énergie, votre désir, et votre façon de vous affirmer ou de vous mettre en colère",
      roleNeutral: "l'énergie, le désir, et la façon de s'affirmer ou de se mettre en colère",
      core: "votre énergie",
      coreNeutral: "l'énergie et le désir",
      question: (w) => q("Comment exprimez-vous votre colère ou votre envie", w),
      overlay: (g, h) =>
        `${g} y met de l'élan et du désir, parfois de la friction : ${h} y est poussé·e à agir, ou s'y sent bousculé·e. C'est un domaine où vous vous stimulez, et où vous pouvez aussi vous accrocher.`,
      pairQuestion: (g, h) => `Quand ${g} pousse ${h} dans ce domaine, est-ce un élan ou une pression ?`,
    },
    jupiter: {
      the: "Jupiter",
      role: "là où vous avez confiance, où vous cherchez à grandir et à donner du sens",
      roleNeutral: "là où on a confiance, où on cherche à grandir et à donner du sens",
      core: "votre confiance",
      coreNeutral: "la confiance",
      question: (w) => q("Où vous faites-vous confiance, et où en faites-vous trop", w),
      overlay: (g, h) =>
        `${g} y fait grandir ${h} : encouragements, ouverture, opportunités. ${h} s'y sent plus confiant·e grâce à ${g}, avec parfois une tendance à en faire trop ensemble.`,
      pairQuestion: (g, h) => `En quoi ${g} aide-t-il ou aide-t-elle ${h} à voir plus grand ici ?`,
    },
    saturn: {
      the: "Saturne",
      role: "vos peurs, vos exigences envers vous-même, et ce que vous construisez lentement",
      roleNeutral: "les peurs, les exigences envers soi-même, et ce qu'on construit lentement",
      core: "votre sens des responsabilités",
      coreNeutral: "le sens des responsabilités",
      question: (w) => q("Quelle peur de mal faire vous retient", w),
      overlay: (g, h) =>
        `${g} y apporte du sérieux et des limites : ${h} peut s'y sentir soutenu·e et structuré·e, ou au contraire freiné·e et jugé·e. C'est souvent un domaine où le lien se construit dans la durée, pas dans la facilité.`,
      pairQuestion: (g, h) => `${h} vit-il ou vit-elle le regard de ${g} ici comme un soutien ou comme un jugement ?`,
    },
    uranus: {
      the: "Uranus",
      role: "votre besoin de liberté, ce qui vous rend différent·e, et les ruptures qui vous réveillent",
      roleNeutral: "le besoin de liberté, ce qui rend différent, et les ruptures qui réveillent",
      core: "votre besoin de liberté",
      coreNeutral: "le besoin de liberté",
      question: (w) => q("Où avez-vous besoin de plus de liberté", w),
      overlay: (g, h) =>
        `${g} y secoue les habitudes de ${h} : de l'imprévu, de la nouveauté, parfois de l'instabilité. ${h} s'y sent réveillé·e, ou déstabilisé·e.`,
      pairQuestion: (g, h) => `Les changements que ${g} apporte ici, ${h} les vit-il ou les vit-elle comme une bouffée d'air ou comme une insécurité ?`,
    },
    neptune: {
      the: "Neptune",
      role: "vos rêves, votre sensibilité et ce que vous idéalisez",
      roleNeutral: "les rêves, la sensibilité et ce qu'on idéalise",
      core: "votre part de rêve",
      coreNeutral: "la part de rêve",
      question: (w) => q("Où idéalisez-vous, et où vous perdez-vous un peu", w),
      overlay: (g, h) =>
        `${g} y fait rêver ${h} : inspiration, romantisme, idéalisation. C'est beau, et c'est aussi un domaine où les malentendus et les illusions arrivent facilement.`,
      pairQuestion: (g, h) => `${h} voit-il ou voit-elle ${g} tel·le qu'il ou elle est, dans ce domaine, ou tel·le qu'il ou elle le rêve ?`,
    },
    pluto: {
      the: "Pluton",
      role: "ce qui vous remue en profondeur, votre rapport au pouvoir, et votre capacité à vous transformer",
      roleNeutral: "ce qui remue en profondeur, le rapport au pouvoir, et la capacité à se transformer",
      core: "votre intensité",
      coreNeutral: "l'intensité",
      question: (w) => q("Qu'avez-vous besoin de lâcher pour avancer", w),
      overlay: (g, h) =>
        `${g} y transforme ${h} en profondeur : fascination, intensité, prise de conscience. C'est aussi là que des enjeux de pouvoir ou de contrôle peuvent apparaître entre vous.`,
      pairQuestion: (g, h) => `Dans ce domaine, qui a le dernier mot entre ${g} et ${h}, et est-ce que ça convient aux deux ?`,
    },
    northNode: {
      the: "Le Nœud Nord",
      role: "la direction dans laquelle vous êtes invité·e à grandir, même si elle n'est pas confortable",
      roleNeutral: "la direction dans laquelle on est invité à grandir, même si elle n'est pas confortable",
      core: "votre chemin de croissance",
      coreNeutral: "le chemin de croissance",
      question: (w) => q("Qu'est-ce qui vous ferait grandir, même si c'est inconfortable", w),
      overlay: (g, h) =>
        `${g} pousse ${h} à grandir dans ce domaine, souvent en l'amenant là où ${h} n'irait pas seul·e.`,
      pairQuestion: (g, h) => `Vers quoi ${g} fait-il ou fait-elle avancer ${h}, ici ?`,
    },
  },
  en: {
    sun: {
      the: "The Sun",
      role: "what makes you feel alive and fully yourself, what you are moving towards",
      roleNeutral: "what makes a person feel alive and themselves, what they are moving towards",
      core: "your sense of self",
      coreNeutral: "their sense of self",
      question: (w) => qEn("Where do you feel fully yourself", w),
      overlay: (g, h) =>
        `${g} lights up this area of ${h}'s life: their presence brings energy and visibility, and ${h} feels stimulated there. If ${g} takes up too much room, ${h} can also feel in their shadow.`,
      pairQuestion: (g, h) => `In this area, does ${g} leave room for ${h} to shine too?`,
    },
    moon: {
      the: "The Moon",
      role: "what you need to feel safe, and how you react when things go wrong",
      roleNeutral: "what a person needs to feel safe, and how they react when things go wrong",
      core: "your emotional security",
      coreNeutral: "emotional security",
      question: (w) => qEn("What truly calms you down when things get tense", w),
      overlay: (g, h) =>
        `${g} feels at home here, and this is where ${h} senses ${g}'s emotions and needs most. An area of great closeness: very gentle when all is well, very sensitive when one of you is struggling.`,
      pairQuestion: (g, h) => `When ${g} is not doing well, does ${h} know what really soothes them?`,
    },
    mercury: {
      the: "Mercury",
      role: "the way you think, learn and communicate",
      roleNeutral: "the way a person thinks, learns and communicates",
      core: "your way of thinking",
      coreNeutral: "their way of thinking",
      question: (w) => qEn("Do you really say what you think", w),
      overlay: (g, h) =>
        `${g} gets ${h} thinking about this area: conversations, ideas, advice. It is often something you talk about a lot together, and where ${g} helps ${h} see clearly.`,
      pairQuestion: (g, h) => `On this subject, does ${h} feel listened to by ${g}, or rather advised?`,
    },
    venus: {
      the: "Venus",
      role: "the way you love, what attracts you and what gives you pleasure",
      roleNeutral: "the way a person loves, what attracts them and what gives them pleasure",
      core: "your way of loving",
      coreNeutral: "their way of loving",
      question: (w) => qEn("What makes you feel loved and appreciated", w),
      overlay: (g, h) =>
        `${g} brings softness, pleasure and attraction into this area: ${h} feels appreciated here, and it is often where the bond feels most enjoyable.`,
      pairQuestion: (g, h) => `What, in the way ${g} loves, really touches ${h}?`,
    },
    mars: {
      the: "Mars",
      role: "your energy, your desire, and how you assert yourself or get angry",
      roleNeutral: "a person's energy, desire, and how they assert themselves or get angry",
      core: "your energy",
      coreNeutral: "their energy and desire",
      question: (w) => qEn("How do you express your anger or your desire", w),
      overlay: (g, h) =>
        `${g} brings drive and desire here, sometimes friction: ${h} is pushed to act, or feels jostled. An area where you spur each other on, and where you can also clash.`,
      pairQuestion: (g, h) => `When ${g} pushes ${h} in this area, is it a boost or pressure?`,
    },
    jupiter: {
      the: "Jupiter",
      role: "where you feel confident, where you seek to grow and find meaning",
      roleNeutral: "where a person feels confident, where they seek to grow and find meaning",
      core: "your confidence",
      coreNeutral: "their confidence",
      question: (w) => qEn("Where do you trust yourself, and where do you overdo it", w),
      overlay: (g, h) =>
        `${g} helps ${h} grow here: encouragement, openness, opportunities. ${h} feels more confident thanks to ${g}, with at times a tendency to overdo things together.`,
      pairQuestion: (g, h) => `How does ${g} help ${h} think bigger here?`,
    },
    saturn: {
      the: "Saturn",
      role: "your fears, your demands on yourself, and what you build slowly",
      roleNeutral: "a person's fears, their demands on themselves, and what they build slowly",
      core: "your sense of responsibility",
      coreNeutral: "their sense of responsibility",
      question: (w) => qEn("What fear of getting it wrong holds you back", w),
      overlay: (g, h) =>
        `${g} brings seriousness and limits here: ${h} can feel supported and grounded, or held back and judged. Often an area where the bond is built over time, not easily.`,
      pairQuestion: (g, h) => `Does ${h} experience ${g}'s view here as support or as judgement?`,
    },
    uranus: {
      the: "Uranus",
      role: "your need for freedom, what makes you different, and the breaks that wake you up",
      roleNeutral: "the need for freedom, what makes a person different, and the breaks that wake them up",
      core: "your need for freedom",
      coreNeutral: "the need for freedom",
      question: (w) => qEn("Where do you need more freedom", w),
      overlay: (g, h) =>
        `${g} shakes up ${h}'s habits here: surprises, novelty, sometimes instability. ${h} feels awakened, or unsettled.`,
      pairQuestion: (g, h) => `Does ${h} experience the changes ${g} brings here as fresh air or as insecurity?`,
    },
    neptune: {
      the: "Neptune",
      role: "your dreams, your sensitivity and what you idealise",
      roleNeutral: "a person's dreams, sensitivity and what they idealise",
      core: "your dreaming side",
      coreNeutral: "the dreaming side",
      question: (w) => qEn("Where do you idealise, and where do you get a little lost", w),
      overlay: (g, h) =>
        `${g} makes ${h} dream here: inspiration, romance, idealisation. It is beautiful, and also an area where misunderstandings and illusions come easily.`,
      pairQuestion: (g, h) => `In this area, does ${h} see ${g} as they are, or as ${h} dreams them to be?`,
    },
    pluto: {
      the: "Pluto",
      role: "what stirs you deeply, your relationship to power, and your ability to transform",
      roleNeutral: "what stirs a person deeply, their relationship to power, and their ability to transform",
      core: "your intensity",
      coreNeutral: "their intensity",
      question: (w) => qEn("What do you need to let go of to move forward", w),
      overlay: (g, h) =>
        `${g} transforms ${h} deeply here: fascination, intensity, realisations. It is also where power or control issues can appear between you.`,
      pairQuestion: (g, h) => `In this area, who has the last word between ${g} and ${h}, and does it suit you both?`,
    },
    northNode: {
      the: "The North Node",
      role: "the direction you are invited to grow in, even if it is uncomfortable",
      roleNeutral: "the direction a person is invited to grow in, even if it is uncomfortable",
      core: "your path of growth",
      coreNeutral: "their path of growth",
      question: (w) => qEn("What would help you grow, even if it feels uncomfortable", w),
      overlay: (g, h) => `${g} pushes ${h} to grow in this area, often by taking ${h} where they would not go alone.`,
      pairQuestion: (g, h) => `What is ${g} moving ${h} towards, here?`,
    },
  },
};

const SIGNS: Record<Locale, Record<ZodiacSign, SignText>> = {
  fr: {
    belier: {
      name: "Bélier",
      style: "passe par l'élan et l'action directe",
      how: "foncer, dire les choses franchement, démarrer avant d'avoir tout prévu",
      fear: "être freiné·e, ou de devoir attendre le rythme des autres",
      gift: "du courage et une vraie capacité à lancer les choses",
      reaction: "réagir tout de suite, monter vite en pression, puis passer à autre chose",
      trap: "agir sur un coup de tête et le regretter, ou abandonner dès que ça traîne",
      help: "compter jusqu'à dix avant de répondre, et finir ce qui a été commencé",
      question: "Que se passerait-il si vous attendiez un peu avant d'agir ?",
    },
    taureau: {
      name: "Taureau",
      style: "passe par la stabilité et les plaisirs concrets",
      how: "prendre son temps, s'appuyer sur ce qui est solide, savourer",
      fear: "perdre ce qu'on a, ou d'être bousculé·e",
      gift: "une patience et une fiabilité à toute épreuve",
      reaction: "ralentir, se fermer, et attendre que la tempête passe",
      trap: "s'enfermer dans ses habitudes, ou s'entêter par peur du changement",
      help: "accepter un petit changement à la fois, sans tout remettre en cause",
      question: "À quoi vous accrochez-vous par peur du changement ?",
    },
    gemeaux: {
      name: "Gémeaux",
      style: "passe par la curiosité et l'échange",
      how: "comprendre, poser des questions, en parler, multiplier les pistes",
      fear: "s'ennuyer, ou d'être enfermé·e dans une seule option",
      gift: "une vivacité d'esprit et une vraie capacité d'adaptation",
      reaction: "analyser, en parler à plusieurs personnes, ou se disperser pour ne pas y penser",
      trap: "rester dans la tête pour éviter de ressentir, ou papillonner sans s'engager",
      help: "nommer ce qu'on ressent avant de chercher à l'expliquer",
      question: "Qu'est-ce que vous évitez de ressentir en restant dans la réflexion ?",
    },
    cancer: {
      name: "Cancer",
      style: "passe par la protection et l'attachement",
      how: "prendre soin, créer un cocon, se souvenir de tout, protéger les siens",
      fear: "être abandonné·e, ou de ne plus se sentir en sécurité",
      gift: "une grande tendresse et une mémoire du cœur",
      reaction: "se replier, se protéger, ou s'occuper des autres pour ne pas penser à soi",
      trap: "se vexer sans le dire, ou rester accroché·e au passé",
      help: "demander directement ce dont on a besoin, au lieu d'attendre qu'on le devine",
      question: "Qui prend soin de vous, quand vous prenez soin des autres ?",
    },
    lion: {
      name: "Lion",
      style: "passe par l'expression et la reconnaissance",
      how: "rayonner, créer, donner généreusement et être vu·e pour ce qu'on est",
      fear: "être ignoré·e, ou de ne pas compter",
      gift: "de la générosité, de la chaleur et du panache",
      reaction: "se redresser, reprendre la main, et chercher à être reconnu·e",
      trap: "dépendre du regard des autres, ou prendre une critique pour une attaque",
      help: "se donner à soi-même la reconnaissance qu'on attend des autres",
      question: "Que feriez-vous de la même façon si personne ne regardait ?",
    },
    vierge: {
      name: "Vierge",
      style: "passe par l'utilité et le souci du détail",
      how: "analyser, améliorer, rendre service, faire les choses bien",
      fear: "mal faire, ou d'être pris·e en défaut",
      gift: "un vrai sens pratique et une grande fiabilité",
      reaction: "s'organiser, faire des listes, chercher ce qui cloche pour le réparer",
      trap: "se critiquer sans fin, ou s'épuiser à tout contrôler",
      help: "se fixer un « assez bien » et s'y tenir",
      question: "Qu'est-ce qui est déjà assez bien tel quel ?",
    },
    balance: {
      name: "Balance",
      style: "passe par l'harmonie et la relation",
      how: "chercher l'équilibre, peser le pour et le contre, faire avec l'autre",
      fear: "vivre un conflit ouvert, ou de se retrouver seul·e",
      gift: "du tact, un sens de la justice et de la diplomatie",
      reaction: "temporiser, arrondir les angles, demander l'avis des autres",
      trap: "taire son avis pour garder la paix, ou hésiter sans fin",
      help: "dire son choix d'abord, et négocier ensuite",
      question: "Où taisez-vous votre avis pour garder la paix ?",
    },
    scorpion: {
      name: "Scorpion",
      style: "passe par l'intensité et la profondeur",
      how: "aller au fond des choses, contrôler ce qu'on laisse voir, ne rien faire à moitié",
      fear: "être trahi·e, ou de dépendre de quelqu'un",
      gift: "une lucidité rare et une vraie solidité dans les crises",
      reaction: "encaisser en silence, chercher ce qui se cache derrière, puis trancher net",
      trap: "garder pour soi ce qui blesse jusqu'à exploser ou couper les ponts",
      help: "dire ce qu'on ressent tant que c'est encore petit",
      question: "Où gardez-vous le contrôle par peur d'être déçu·e ?",
    },
    sagittaire: {
      name: "Sagittaire",
      style: "passe par la quête de sens et la liberté",
      how: "voir grand, chercher le sens, partir explorer, rester optimiste",
      fear: "être enfermé·e, ou de tourner en rond",
      gift: "un enthousiasme communicatif et une vision large",
      reaction: "prendre du recul, relativiser, ou partir ailleurs",
      trap: "fuir ce qui devient lourd, ou promettre plus qu'on ne peut tenir",
      help: "rester, même quand ça devient concret et moins exaltant",
      question: "Que fuyez-vous quand vous partez vers l'horizon suivant ?",
    },
    capricorne: {
      name: "Capricorne",
      style: "passe par la maîtrise et la responsabilité",
      how: "construire pas à pas, tenir ses engagements, viser loin",
      fear: "échouer, ou de paraître faible",
      gift: "une endurance et une solidité remarquables",
      reaction: "serrer les dents, travailler plus, et ne rien montrer",
      trap: "se couper de ses émotions, ou ne s'accorder de valeur que pour ce qu'on accomplit",
      help: "s'autoriser à demander de l'aide avant d'être à bout",
      question: "Qu'est-ce qui vous autoriserait à vous reposer sans culpabilité ?",
    },
    verseau: {
      name: "Verseau",
      style: "passe par l'indépendance et l'originalité",
      how: "penser par soi-même, garder de la distance, imaginer autrement",
      fear: "être enfermé·e dans un cadre, ou de perdre sa liberté",
      gift: "une vraie liberté d'esprit et un sens du collectif",
      reaction: "prendre de la distance, rationaliser, ou casser le cadre",
      trap: "se couper des émotions au nom de la liberté, ou tenir à distance ceux qu'on aime",
      help: "rester présent·e même quand l'émotion déborde",
      question: "De qui vous tenez-vous à distance pour rester libre ?",
    },
    poissons: {
      name: "Poissons",
      style: "passe par l'intuition et l'empathie",
      how: "ressentir, s'adapter, imaginer, se fondre dans l'ambiance",
      fear: "être rejeté·e, ou submergé·e par la dureté du monde",
      gift: "une sensibilité et une compassion rares",
      reaction: "absorber l'émotion ambiante, s'évader, ou se sacrifier pour les autres",
      trap: "se perdre dans les autres, ou fuir le réel quand il devient dur",
      help: "poser des limites claires, même petites",
      question: "Où vous oubliez-vous en absorbant les émotions des autres ?",
    },
  },
  en: {
    belier: {
      name: "Aries",
      style: "runs on drive and direct action",
      how: "charging ahead, speaking frankly, starting before everything is planned",
      fear: "being held back, or having to wait for other people's pace",
      gift: "courage and a real knack for getting things started",
      reaction: "reacting straight away, heating up fast, then moving on",
      trap: "acting on impulse and regretting it, or giving up as soon as things drag",
      help: "counting to ten before answering, and finishing what was started",
      question: "What would happen if you waited a little before acting?",
    },
    taureau: {
      name: "Taurus",
      style: "runs on stability and concrete pleasures",
      how: "taking one's time, relying on what is solid, savouring",
      fear: "losing what one has, or being rushed",
      gift: "unshakeable patience and reliability",
      reaction: "slowing down, closing off, and waiting for the storm to pass",
      trap: "getting stuck in habits, or digging in out of fear of change",
      help: "accepting one small change at a time, without questioning everything",
      question: "What are you holding on to out of fear of change?",
    },
    gemeaux: {
      name: "Gemini",
      style: "runs on curiosity and exchange",
      how: "understanding, asking questions, talking it through, multiplying options",
      fear: "being bored, or locked into a single option",
      gift: "a quick mind and a real ability to adapt",
      reaction: "analysing, talking to several people, or scattering to avoid thinking about it",
      trap: "staying in one's head to avoid feeling, or flitting about without committing",
      help: "naming what one feels before trying to explain it",
      question: "What are you avoiding feeling by staying in your head?",
    },
    cancer: {
      name: "Cancer",
      style: "runs on protection and attachment",
      how: "taking care, building a cocoon, remembering everything, protecting one's own",
      fear: "being abandoned, or no longer feeling safe",
      gift: "great tenderness and a memory of the heart",
      reaction: "withdrawing, protecting oneself, or looking after others to avoid thinking about oneself",
      trap: "getting hurt without saying so, or clinging to the past",
      help: "asking directly for what one needs, instead of waiting for others to guess",
      question: "Who takes care of you, while you take care of others?",
    },
    lion: {
      name: "Leo",
      style: "runs on self-expression and recognition",
      how: "shining, creating, giving generously and being seen for who one is",
      fear: "being ignored, or not mattering",
      gift: "generosity, warmth and flair",
      reaction: "standing tall, taking charge again, and seeking recognition",
      trap: "depending on other people's eyes, or taking criticism as an attack",
      help: "giving oneself the recognition one expects from others",
      question: "What would you do the same way if nobody was watching?",
    },
    vierge: {
      name: "Virgo",
      style: "runs on usefulness and attention to detail",
      how: "analysing, improving, being of service, doing things well",
      fear: "getting it wrong, or being caught out",
      gift: "a real practical sense and great reliability",
      reaction: "getting organised, making lists, looking for what's wrong to fix it",
      trap: "endless self-criticism, or wearing oneself out trying to control everything",
      help: "setting a \"good enough\" and sticking to it",
      question: "What is already good enough as it is?",
    },
    balance: {
      name: "Libra",
      style: "runs on harmony and relationship",
      how: "seeking balance, weighing pros and cons, doing things with others",
      fear: "open conflict, or ending up alone",
      gift: "tact, a sense of fairness and diplomacy",
      reaction: "playing for time, smoothing things over, asking others for their opinion",
      trap: "keeping quiet to keep the peace, or hesitating endlessly",
      help: "stating one's choice first, and negotiating afterwards",
      question: "Where do you keep your opinion to yourself to keep the peace?",
    },
    scorpion: {
      name: "Scorpio",
      style: "runs on intensity and depth",
      how: "getting to the bottom of things, controlling what one lets show, doing nothing by halves",
      fear: "being betrayed, or depending on someone",
      gift: "rare clear-sightedness and real strength in a crisis",
      reaction: "taking it silently, looking for what's hidden behind it, then cutting cleanly",
      trap: "keeping what hurts inside until exploding or cutting ties",
      help: "saying what one feels while it is still small",
      question: "Where do you stay in control for fear of being let down?",
    },
    sagittaire: {
      name: "Sagittarius",
      style: "runs on the search for meaning and freedom",
      how: "thinking big, looking for meaning, exploring, staying optimistic",
      fear: "being shut in, or going round in circles",
      gift: "infectious enthusiasm and a broad outlook",
      reaction: "stepping back, putting things in perspective, or going elsewhere",
      trap: "running from what gets heavy, or promising more than one can deliver",
      help: "staying, even when things become concrete and less exciting",
      question: "What are you running from when you head for the next horizon?",
    },
    capricorne: {
      name: "Capricorn",
      style: "runs on mastery and responsibility",
      how: "building step by step, keeping commitments, aiming far",
      fear: "failing, or looking weak",
      gift: "remarkable endurance and solidity",
      reaction: "gritting one's teeth, working harder, and showing nothing",
      trap: "cutting off from one's feelings, or valuing oneself only for what one achieves",
      help: "allowing oneself to ask for help before reaching breaking point",
      question: "What would allow you to rest without guilt?",
    },
    verseau: {
      name: "Aquarius",
      style: "runs on independence and originality",
      how: "thinking for oneself, keeping some distance, imagining things differently",
      fear: "being boxed in, or losing one's freedom",
      gift: "real freedom of mind and a sense of the collective",
      reaction: "stepping back, rationalising, or breaking the frame",
      trap: "cutting off from feelings in the name of freedom, or keeping loved ones at arm's length",
      help: "staying present even when emotions run high",
      question: "Who do you keep at a distance to stay free?",
    },
    poissons: {
      name: "Pisces",
      style: "runs on intuition and empathy",
      how: "feeling, adapting, imagining, blending into the atmosphere",
      fear: "being rejected, or overwhelmed by the harshness of the world",
      gift: "rare sensitivity and compassion",
      reaction: "absorbing the surrounding emotions, escaping, or sacrificing oneself for others",
      trap: "losing oneself in others, or escaping reality when it gets hard",
      help: "setting clear limits, even small ones",
      question: "Where do you lose yourself by absorbing other people's emotions?",
    },
  },
};

const HOUSES: Record<Locale, Record<number, Omit<HouseText, "roman">>> = {
  fr: {
    1: {
      arena: "votre façon d'être, votre corps et la première impression que vous donnez",
      where: "surtout dans votre façon d'être et de vous présenter",
      in: "dans votre façon de vous présenter",
      situations: "une première rencontre, un regard posé sur vous, un nouveau départ",
    },
    2: {
      arena: "l'argent, vos ressources, ce que vous possédez et la confiance en votre propre valeur",
      where: "surtout dans votre rapport à l'argent et à votre propre valeur",
      in: "avec l'argent et ce que vous possédez",
      situations: "une dépense imprévue, une négociation de salaire, un doute sur ce que vous valez",
    },
    3: {
      arena: "la parole, les échanges du quotidien, les frères et sœurs et l'entourage proche",
      where: "surtout dans votre façon de parler et d'échanger",
      in: "dans vos conversations et avec votre entourage proche",
      situations: "une discussion qui s'envenime, un message ambigu, une remarque d'un frère ou d'une sœur",
    },
    4: {
      arena: "la maison, la famille, les racines et votre vie intime",
      where: "surtout à la maison et en famille",
      in: "à la maison et en famille",
      situations: "un repas de famille tendu, un déménagement, une soirée seul·e chez vous",
    },
    5: {
      arena: "le plaisir, la créativité, la séduction, les loisirs et les enfants",
      where: "surtout dans vos plaisirs, vos amours et ce que vous créez",
      in: "dans vos loisirs, vos amours et vos projets créatifs",
      situations: "une histoire d'amour qui commence, un projet créatif, un moment de jeu avec un enfant",
    },
    6: {
      arena: "le travail au quotidien, les routines, la santé et le corps",
      where: "surtout au travail et dans votre quotidien",
      in: "au travail et dans vos routines",
      situations: "une tâche bâclée par un collègue, une journée surchargée, un petit souci de santé",
    },
    7: {
      arena: "le couple, les partenaires, les associations et les relations en face-à-face",
      where: "surtout dans le couple et vos relations proches",
      in: "dans le couple et vos partenariats",
      situations: "un désaccord avec votre partenaire, un engagement à prendre à deux, une relation qui devient sérieuse",
    },
    8: {
      arena: "l'intimité, la sexualité, les crises, l'argent partagé et ce qui se transforme",
      where: "surtout dans l'intimité et les moments de crise",
      in: "dans l'intimité et les moments de crise",
      situations: "une crise de couple, une question d'argent commun ou d'héritage, un moment de grande vulnérabilité",
    },
    9: {
      arena: "les voyages, les études, les croyances et la quête de sens",
      where: "surtout dans vos voyages, vos études et vos convictions",
      in: "dans vos études, vos voyages et vos convictions",
      situations: "un départ à l'étranger, une formation, un débat sur ce qui compte vraiment",
    },
    10: {
      arena: "la carrière, la réputation, les responsabilités et votre place dans la société",
      where: "surtout dans votre carrière et votre image publique",
      in: "dans votre carrière et face à l'autorité",
      situations: "une évaluation, une prise de poste, une critique venue d'un supérieur",
    },
    11: {
      arena: "les amis, les groupes, les réseaux et les projets d'avenir",
      where: "surtout avec vos amis et dans vos projets d'avenir",
      in: "avec vos amis et dans les groupes",
      situations: "une soirée entre amis, un projet collectif, un désaccord dans un groupe",
    },
    12: {
      arena: "la vie intérieure, le repos, l'inconscient et ce qui se passe en coulisses",
      where: "surtout dans votre vie intérieure, loin des regards",
      in: "dans votre vie intérieure et vos moments de retrait",
      situations: "une nuit sans sommeil, un besoin soudain de solitude, une émotion qu'on ne s'explique pas",
    },
  },
  en: {
    1: {
      arena: "your way of being, your body and the first impression you give",
      where: "mostly in the way you come across",
      in: "in the way you present yourself",
      situations: "a first meeting, someone's eyes on you, a fresh start",
    },
    2: {
      arena: "money, your resources, what you own and your sense of your own worth",
      where: "mostly in your relationship with money and your own worth",
      in: "with money and what you own",
      situations: "an unexpected expense, a salary negotiation, a doubt about what you are worth",
    },
    3: {
      arena: "speech, everyday exchanges, siblings and the people close to you",
      where: "mostly in the way you talk and exchange",
      in: "in your conversations and with the people around you",
      situations: "a discussion that turns sour, an ambiguous message, a remark from a sibling",
    },
    4: {
      arena: "home, family, roots and your private life",
      where: "mostly at home and with your family",
      in: "at home and with your family",
      situations: "a tense family dinner, a move, an evening alone at home",
    },
    5: {
      arena: "pleasure, creativity, romance, leisure and children",
      where: "mostly in your pleasures, your love life and what you create",
      in: "in your leisure, your love life and your creative projects",
      situations: "a love story beginning, a creative project, a moment of play with a child",
    },
    6: {
      arena: "everyday work, routines, health and the body",
      where: "mostly at work and in your daily life",
      in: "at work and in your routines",
      situations: "a task botched by a colleague, an overloaded day, a minor health issue",
    },
    7: {
      arena: "the couple, partners, associations and one-to-one relationships",
      where: "mostly in your couple and close relationships",
      in: "in your couple and your partnerships",
      situations: "a disagreement with your partner, a commitment to make together, a relationship getting serious",
    },
    8: {
      arena: "intimacy, sexuality, crises, shared money and what transforms",
      where: "mostly in intimacy and in times of crisis",
      in: "in intimacy and in times of crisis",
      situations: "a relationship crisis, a question of shared money or inheritance, a moment of deep vulnerability",
    },
    9: {
      arena: "travel, studies, beliefs and the search for meaning",
      where: "mostly in your travels, studies and convictions",
      in: "in your studies, travels and convictions",
      situations: "a move abroad, a training course, a debate about what really matters",
    },
    10: {
      arena: "career, reputation, responsibilities and your place in society",
      where: "mostly in your career and public image",
      in: "in your career and with authority",
      situations: "a performance review, a new position, criticism from a manager",
    },
    11: {
      arena: "friends, groups, networks and plans for the future",
      where: "mostly with your friends and in your plans for the future",
      in: "with your friends and in groups",
      situations: "an evening with friends, a group project, a disagreement within a group",
    },
    12: {
      arena: "inner life, rest, the unconscious and what happens behind the scenes",
      where: "mostly in your inner life, away from other people's eyes",
      in: "in your inner life and your moments of retreat",
      situations: "a sleepless night, a sudden need for solitude, an emotion you can't explain",
    },
  },
};

function house(locale: Locale, n: number): HouseText {
  return { roman: ROMAN[n], ...HOUSES[locale][n] };
}

/** « de » devant un infinitif, élidé devant une voyelle ou un h muet. */
function de(phrase: string): string {
  return /^[aeiouéèêhœ]/i.test(phrase) ? `d'${phrase}` : `de ${phrase}`;
}

function cap(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export interface PlacementReading {
  /** Une phrase qui dit l'essentiel. */
  summary: string;
  /** La dynamique psychologique : besoin, manière, peur, domaine. */
  dynamic: string;
  /** Situations concrètes et réaction typique. */
  concrete: string;
  /** Ressource : ce que ce placement apporte de meilleur. */
  resource: string;
  /** Le piège à connaître. */
  trap: string;
  /** Ce qui aide. */
  help: string;
  /** Deux questions à se poser. */
  questions: string[];
}

/**
 * Lecture croisée d'une planète dans un signe, et dans une maison quand
 * l'heure de naissance est connue. Pour le thème natal : à la 2e personne.
 */
export function composePlacementReading(
  planet: ReadablePlanet,
  sign: ZodiacSign,
  houseNumber: number | undefined,
  locale: Locale = "fr"
): PlacementReading {
  const P = PLANETS[locale][planet];
  const S = SIGNS[locale][sign];
  const H = houseNumber ? house(locale, houseNumber) : null;
  const generational = GENERATIONAL.has(planet);

  if (locale === "en") {
    return {
      summary: `${cap(P.core)} ${S.style}${H ? `, ${H.where}` : ""}.`,
      dynamic:
        `${P.the} describes ${P.role}. In ${S.name}, this means ${S.how}; what you dread most here is ${S.fear}.` +
        (generational ? ` This sign is shared by a whole generation: the house is what is truly yours.` : "") +
        (H ? ` In the ${ordinalEn(houseNumber!)} house, all of this plays out in ${H.arena}.` : ""),
      concrete: H
        ? `In practice, faced with ${H.situations}, your reflex is ${S.reaction}.`
        : `In practice, under pressure, your reflex is ${S.reaction}.`,
      resource: `Your resource: ${S.gift}.`,
      trap: H ? `The trap, ${H.in}: ${S.trap}.` : `The trap: ${S.trap}.`,
      help: `What helps: ${S.help}.`,
      questions: [P.question(H ? H.in : ""), S.question],
    };
  }

  return {
    summary: `${cap(P.core)} ${S.style}${H ? `, ${H.where}` : ""}.`,
    dynamic:
      `${P.the} décrit ${P.role}. En ${S.name}, cela veut dire ${S.how} ; ce que vous redoutez le plus ici, c'est ${de(S.fear)}.` +
      (generational ? ` Ce signe est partagé par toute une génération : c'est surtout la maison qui vous est propre.` : "") +
      (H ? ` En maison ${H.roman}, tout cela se joue dans ${H.arena}.` : ""),
    concrete: H
      ? `Concrètement, face à ${H.situations}, votre réflexe est ${de(S.reaction)}.`
      : `Concrètement, sous pression, votre réflexe est ${de(S.reaction)}.`,
    resource: `Votre ressource : ${S.gift}.`,
    trap: H ? `Le piège, ${H.in} : ${S.trap}.` : `Le piège : ${S.trap}.`,
    help: `Ce qui aide : ${S.help}.`,
    questions: [P.question(H ? H.in : ""), S.question],
  };
}

function ordinalEn(n: number): string {
  const suffix = n === 1 ? "st" : n === 2 ? "nd" : n === 3 ? "rd" : "th";
  return `${n}${suffix}`;
}

export interface OverlayReading {
  summary: string;
  dynamic: string;
  effect: string;
  watch: string;
  question: string;
}

/**
 * Synastrie : la planète `planet` de `guest`, dans son signe, tombe dans la
 * maison `houseNumber` de `host`. Dit ce que la planète représente chez
 * guest (avec son signe), quel domaine de la vie de host elle touche, et ce
 * que ça produit entre les deux.
 */
export function composeOverlayReading(
  planet: ReadablePlanet,
  sign: ZodiacSign,
  houseNumber: number,
  guest: string,
  host: string,
  locale: Locale = "fr"
): OverlayReading {
  const P = PLANETS[locale][planet];
  const S = SIGNS[locale][sign];
  const H = house(locale, houseNumber);
  const arena = HOUSE_ARENA_NEUTRAL[locale][houseNumber];

  if (locale === "en") {
    return {
      summary: `For ${guest}, ${P.coreNeutral} ${S.style}, and it lands in ${host}'s ${ordinalEn(houseNumber)} house: ${arena}.`,
      dynamic: `${P.the} describes ${P.roleNeutral}. In ${S.name}, for ${guest}, this means ${S.how}.`,
      effect: P.overlay(guest, host),
      watch: `Worth watching: ${guest} may tend towards ${S.trap}, and it is ${host} who feels it in this area.`,
      question: P.pairQuestion(guest, host),
    };
  }
  return {
    summary: `Chez ${guest}, ${P.coreNeutral} ${S.style}, et elle touche chez ${host} la maison ${H.roman} : ${arena}.`,
    dynamic: `${P.the} décrit ${P.roleNeutral}. En ${S.name}, chez ${guest}, cela veut dire ${S.how}.`,
    effect: P.overlay(guest, host),
    watch: `À surveiller : ${guest} peut avoir tendance à ${S.trap}, et c'est ${host} qui le ressent dans ce domaine.`,
    question: P.pairQuestion(guest, host),
  };
}


// ---------------------------------------------------------------------------
// Aspects du thème natal : ce que deux fonctions font ensemble.

type AspectPointText = Pick<PlanetText, "the" | "role" | "core" | "question">;

const ANGLE_TEXT: Record<Locale, Record<"asc" | "mc", AspectPointText>> = {
  fr: {
    asc: {
      the: "L'Ascendant",
      role: "votre façon d'aborder le monde et la première impression que vous donnez",
      core: "votre façon d'être",
      question: (w) => q("Comment les autres vous perçoivent-ils au premier abord", w),
    },
    mc: {
      the: "Le Milieu du Ciel",
      role: "votre vocation, ce que vous voulez accomplir aux yeux du monde",
      core: "votre vocation",
      question: (w) => q("Qu'aimeriez-vous qu'on retienne de votre parcours", w),
    },
  },
  en: {
    asc: {
      the: "The Ascendant",
      role: "the way you approach the world and the first impression you give",
      core: "your way of being",
      question: (w) => qEn("How do others perceive you at first", w),
    },
    mc: {
      the: "The Midheaven",
      role: "your vocation, what you want to achieve in the eyes of the world",
      core: "your vocation",
      question: (w) => qEn("What would you like people to remember about your path", w),
    },
  },
};

export type AspectReadablePoint = ReadablePlanet | "asc" | "mc";

export function isAspectReadable(key: PointKey): key is AspectReadablePoint {
  return isReadablePlanet(key) || key === "asc" || key === "mc";
}

function aspectPoint(locale: Locale, key: AspectReadablePoint): AspectPointText {
  return key === "asc" || key === "mc" ? ANGLE_TEXT[locale][key] : PLANETS[locale][key];
}

type AspectFamily = "fusion" | "flow" | "friction" | "polarity" | "adjust";

function familyOf(aspect: string): AspectFamily {
  if (aspect === "conjunction") return "fusion";
  if (aspect === "trine" || aspect === "sextile") return "flow";
  if (aspect === "square" || aspect === "semi-square" || aspect === "sesquiquadrate") return "friction";
  if (aspect === "opposition") return "polarity";
  return "adjust";
}

const ASPECT_PLAIN: Record<Locale, Record<string, string>> = {
  fr: {
    conjunction: "En conjonction, ces deux fonctions se mélangent : l'une ne s'active jamais sans l'autre, pour le meilleur comme pour le moins bon.",
    trine: "En trigone, elles collaborent naturellement : c'est un talent, parfois si facile qu'on oublie de s'en servir.",
    sextile: "En sextile, elles s'entendent bien, à condition de faire le premier pas : c'est une facilité qui se cultive.",
    square: "En carré, elles se gênent : une tension intérieure qui pousse à agir, et souvent à grandir.",
    opposition: "En opposition, elles se font face : vous oscillez de l'une à l'autre, ou vous reconnaissez l'une chez les autres plutôt qu'en vous.",
    quincunx: "En quinconce, elles ne parlent pas la même langue : il faut sans cesse ajuster l'une à l'autre.",
    "semi-sextile": "En semi-sextile, elles se côtoient sans vraiment se comprendre : un lien discret, qui demande un peu d'attention.",
    "semi-square": "En semi-carré, elles se frottent légèrement : une petite irritation de fond qui pousse à bouger.",
    sesquiquadrate: "En sesqui-carré, elles se heurtent par moments : une tension qui revient par vagues.",
  },
  en: {
    conjunction: "In conjunction, these two functions blend: one never activates without the other, for better and for worse.",
    trine: "In trine, they work together naturally: it is a talent, sometimes so easy you forget to use it.",
    sextile: "In sextile, they get along well, as long as you make the first move: an ease worth cultivating.",
    square: "In square, they get in each other's way: an inner tension that pushes you to act, and often to grow.",
    opposition: "In opposition, they face each other: you swing from one to the other, or recognise one in other people rather than in yourself.",
    quincunx: "In quincunx, they don't speak the same language: you keep having to adjust one to the other.",
    "semi-sextile": "In semi-sextile, they rub shoulders without really understanding each other: a discreet link that needs a little attention.",
    "semi-square": "In semi-square, they chafe slightly: a low-level irritation that pushes you to move.",
    sesquiquadrate: "In sesquiquadrate, they clash at times: a tension that comes back in waves.",
  },
};

export interface AspectReading {
  summary: string;
  dynamic: string;
  questions: string[];
}

/**
 * Lecture d'un aspect du thème natal entre deux points, avec leurs maisons
 * quand l'heure est connue : ce que les deux fonctions font ensemble, ce que
 * le type d'aspect veut dire, où ça se joue, et deux questions à se poser.
 * Le thème de fond propre à la paire (pair-themes.ts) vient s'y ajouter.
 */
export function composeAspectReading(
  a: AspectReadablePoint,
  b: AspectReadablePoint,
  aspect: string,
  houseA: number | undefined,
  houseB: number | undefined,
  locale: Locale = "fr"
): AspectReading {
  const A = aspectPoint(locale, a);
  const B = aspectPoint(locale, b);
  const family = familyOf(aspect);
  const sameHouse = houseA !== undefined && houseA === houseB;
  const HA = houseA ? house(locale, houseA) : null;
  const HB = houseB ? house(locale, houseB) : null;
  const where = sameHouse && HA ? HA.where : "";
  const inPlace = sameHouse && HA ? HA.in : "";

  if (locale === "en") {
    const coreA = cap(A.core);
    const summaryByFamily: Record<AspectFamily, string> = {
      fusion: `${coreA} and ${B.core} are one and the same`,
      flow: `${coreA} and ${B.core} support each other easily`,
      friction: `${coreA} and ${B.core} rub against each other: what serves one gets in the way of the other`,
      polarity: `${coreA} and ${B.core} pull in opposite directions and look for a balance`,
      adjust: `${coreA} and ${B.core} need constant adjusting`,
    };
    const houses = sameHouse
      ? ` In the ${ordinalEn(houseA!)} house, this plays out in ${HA!.arena}.`
      : HA && HB
        ? ` It links ${HA.arena} (${ordinalEn(houseA!)} house) with ${HB.arena} (${ordinalEn(houseB!)} house).`
        : "";
    const ask: Record<AspectFamily, string> = {
      fusion: qEn(`When ${A.core} and ${B.core} get carried away together, what happens`, inPlace),
      flow: qEn(`How could you lean more on ${A.core} to feed ${B.core}`, inPlace),
      friction: qEn(`When ${A.core} and ${B.core} contradict each other, which one wins, and at what cost`, inPlace),
      polarity: qEn(`Do you live ${A.core} and ${B.core} in turns, or do you look for one of them in other people`, inPlace),
      adjust: qEn(`What small adjustment would help ${A.core} and ${B.core} work together`, inPlace),
    };
    return {
      summary: `${summaryByFamily[family]}${where ? `, ${where}` : ""}.`,
      dynamic: `${A.the} stands for ${A.role}. ${B.the} stands for ${B.role}. ${ASPECT_PLAIN.en[aspect] ?? ""}${houses}`,
      questions: [ask[family], B.question(inPlace)],
    };
  }

  const coreA = cap(A.core);
  const summaryByFamily: Record<AspectFamily, string> = {
    fusion: `${coreA} et ${B.core} ne font qu'un`,
    flow: `${coreA} et ${B.core} se soutiennent facilement`,
    friction: `${coreA} et ${B.core} se frottent : ce qui sert l'un gêne l'autre`,
    polarity: `${coreA} et ${B.core} tirent dans des directions opposées et cherchent un équilibre`,
    adjust: `${coreA} et ${B.core} demandent un ajustement constant`,
  };
  const houses = sameHouse
    ? ` En maison ${HA!.roman}, cela se joue dans ${HA!.arena}.`
    : HA && HB
      ? ` Cela relie ${HA.arena} (maison ${HA.roman}) et ${HB.arena} (maison ${HB.roman}).`
      : "";
  const ask: Record<AspectFamily, string> = {
    fusion: q(`Quand ${A.core} et ${B.core} s'emballent ensemble, qu'est-ce que ça donne`, inPlace),
    flow: q(`Comment pourriez-vous vous appuyer davantage sur ${A.core} pour nourrir ${B.core}`, inPlace),
    friction: q(`Quand ${A.core} et ${B.core} se contredisent, lequel l'emporte, et à quel prix`, inPlace),
    polarity: q(`Vivez-vous ${A.core} et ${B.core} en alternance, ou cherchez-vous l'un des deux chez les autres`, inPlace),
    adjust: q(`Quel petit ajustement aiderait ${A.core} et ${B.core} à travailler ensemble`, inPlace),
  };
  return {
    summary: `${summaryByFamily[family]}${where ? `, ${where}` : ""}.`,
    dynamic: `${A.the} représente ${A.role}. ${B.the} représente ${B.role}. ${ASPECT_PLAIN.fr[aspect] ?? ""}${houses}`,
    questions: [ask[family], B.question(inPlace)],
  };
}
