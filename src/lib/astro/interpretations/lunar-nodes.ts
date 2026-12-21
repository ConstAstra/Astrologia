import type { ZodiacSign } from "../types";

/**
 * Lecture de l'axe des Nœuds lunaires comme "mission de vie" : le Nœud Nord
 * indique une direction d'évolution à apprivoiser (souvent inconfortable au
 * début, car peu familière) ; le Nœud Sud (toujours au signe et à la maison
 * opposés) indique un terrain acquis, des talents innés sur lesquels on
 * s'appuie trop facilement — à utiliser comme un point d'appui, pas comme
 * une zone de confort où se réfugier indéfiniment.
 */

export const NORTH_NODE_SIGN_MISSION: Record<ZodiacSign, string> = {
  belier: "La direction à prendre : décider seul et agir sans attendre l'avis de tout le monde. Concrètement, cela peut vouloir dire lancer son projet sans associé, prendre une décision importante sans consulter dix personnes, ou dire clairement ce qu'on veut dans le couple. C'est inconfortable au début, car on a l'habitude de s'ajuster aux autres. Un bon exercice : prendre chaque semaine une petite décision seul, et la tenir.",
  taureau: "La direction à prendre : construire du stable et prendre le temps. Concrètement, cela peut vouloir dire rester dans un emploi assez longtemps pour y progresser, mettre de l'argent de côté régulièrement, ou profiter des plaisirs simples au lieu de chercher toujours l'intensité. C'est inconfortable au début, car on a l'habitude des crises et des remises en question. Un bon exercice : tenir une routine simple pendant trois mois.",
  gemeaux: "La direction à prendre : rester curieux et échanger simplement. Concrètement, cela peut vouloir dire poser des questions au lieu d'affirmer, s'intéresser aux avis différents, apprendre de nouvelles choses, discuter avec ses voisins ou ses collègues. C'est inconfortable au début, car on a l'habitude d'avoir déjà ses convictions. Un bon exercice : écouter un point de vue opposé jusqu'au bout avant de répondre.",
  cancer: "La direction à prendre : accueillir ses émotions et prendre soin de soi et des siens. Concrètement, cela peut vouloir dire passer plus de temps en famille, créer un vrai foyer, oser dire qu'on a besoin de réconfort. C'est inconfortable au début, car on a l'habitude de tout gérer et de faire passer la carrière avant. Un bon exercice : réserver du temps chaque semaine pour ses proches, comme un rendez-vous important.",
  lion: "La direction à prendre : oser se montrer et créer. Concrètement, cela peut vouloir dire prendre la parole en public, partager ses créations, assumer un rôle de premier plan, ou faire quelque chose juste pour le plaisir. C'est inconfortable au début, car on a l'habitude de se fondre dans le groupe. Un bon exercice : présenter une idée ou une création personnelle devant d'autres, même un petit public.",
  vierge: "La direction à prendre : s'organiser et être utile concrètement. Concrètement, cela peut vouloir dire mettre en place une routine, prendre soin de sa santé, se former à un savoir-faire précis, ou aider de façon pratique plutôt que par de grandes intentions. C'est inconfortable au début, car on a l'habitude de rêver ou de se laisser porter. Un bon exercice : finir chaque jour une petite tâche concrète.",
  balance: "La direction à prendre : coopérer et tenir compte de l'autre. Concrètement, cela peut vouloir dire s'associer, négocier, faire des compromis, ou vivre une relation de couple équilibrée. C'est inconfortable au début, car on a l'habitude de tout faire seul et à sa manière. Un bon exercice : demander l'avis de quelqu'un avant une décision qui le concerne, et en tenir compte réellement.",
  scorpion: "La direction à prendre : aller au fond des choses et accepter le changement. Concrètement, cela peut vouloir dire s'engager dans une relation intime sincère, partager ses ressources, faire un travail sur soi, ou lâcher une situation confortable mais qui ne mène nulle part. C'est inconfortable au début, car on a l'habitude de la sécurité. Un bon exercice : parler d'une chose qu'on garde habituellement pour soi.",
  sagittaire: "La direction à prendre : élargir son horizon et chercher du sens. Concrètement, cela peut vouloir dire voyager, reprendre des études, s'intéresser à d'autres cultures, ou faire confiance à son intuition plutôt que de tout vérifier. C'est inconfortable au début, car on a l'habitude des détails et des avis multiples. Un bon exercice : choisir une grande direction et s'y tenir malgré les doutes.",
  capricorne: "La direction à prendre : prendre ses responsabilités et construire dans la durée. Concrètement, cela peut vouloir dire viser un objectif professionnel précis, accepter un poste à responsabilité, devenir autonome vis-à-vis de sa famille. C'est inconfortable au début, car on a l'habitude d'être protégé ou de rester dans le cocon. Un bon exercice : se fixer un objectif à un an et le découper en étapes.",
  verseau: "La direction à prendre : penser collectif et assumer sa différence. Concrètement, cela peut vouloir dire rejoindre une association, s'engager pour une cause, travailler en équipe, ou proposer des idées nouvelles. C'est inconfortable au début, car on a l'habitude d'être au centre et d'avoir besoin d'être admiré. Un bon exercice : contribuer à un projet collectif sans chercher à en tirer la reconnaissance.",
  poissons: "La direction à prendre : faire confiance à l'intuition et lâcher le contrôle. Concrètement, cela peut vouloir dire accepter que tout ne soit pas parfait, laisser de la place à l'imprévu, se tourner vers l'art, la spiritualité ou l'aide aux autres. C'est inconfortable au début, car on a l'habitude de tout analyser et de tout organiser. Un bon exercice : passer une journée sans planning.",
};

export const SOUTH_NODE_SIGN_COMFORT: Record<ZodiacSign, string> = {
  belier: "L'indépendance et l'action impulsive viennent sans effort, à ne pas transformer en fuite permanente en avant.",
  taureau: "La recherche de confort et de stabilité est un réflexe acquis, à ne pas transformer en immobilisme par peur du changement.",
  gemeaux: "Jongler avec les idées et les contacts ne demande aucun effort particulier, à ne pas transformer en dispersion pour éviter l'engagement.",
  cancer: "Le repli protecteur sur la sphère familière est un terrain connu, à ne pas transformer en refuge permanent qui isole.",
  lion: "L'affirmation personnelle coule de source, à ne pas transformer en besoin permanent d'être au centre de tout.",
  vierge: "L'analyse critique et le perfectionnisme sont des réflexes bien rodés, à ne pas transformer en paralysie par souci du détail.",
  balance: "Plaire et maintenir l'harmonie ne coûte aucun effort, à ne pas transformer en évitement systématique du conflit nécessaire.",
  scorpion: "Le contrôle et l'intensité relationnelle sont un terrain maîtrisé d'avance, à ne pas transformer en méfiance permanente.",
  sagittaire: "La fuite vers l'ailleurs et les grandes idées est une pente naturelle, à ne pas transformer en évitement du concret.",
  capricorne: "Le sérieux et le contrôle sont des acquis d'emblée, à ne pas transformer en rigidité qui empêche de lâcher prise.",
  verseau: "La prise de distance et l'indépendance d'esprit viennent sans effort, à ne pas transformer en détachement émotionnel permanent.",
  poissons: "L'évasion et l'empathie fusionnelle sont un terrain déjà acquis, à ne pas transformer en fuite hors du réel.",
};

export const NORTH_NODE_HOUSE_MISSION: Record<number, string> = {
  1: "Dans quel domaine : soi-même. Il s'agit d'apprendre à exister pour soi, à décider selon ses propres envies et non pour faire plaisir. Par exemple, choisir une activité sans demander l'avis de son partenaire, ou s'affirmer au travail.",
  2: "Dans quel domaine : l'argent et les compétences. Il s'agit de construire sa propre sécurité matérielle et de reconnaître ce qu'on vaut. Par exemple, gagner son propre revenu, apprendre à négocier son salaire, ou valoriser un savoir-faire.",
  3: "Dans quel domaine : les échanges du quotidien. Il s'agit d'apprendre à communiquer simplement, à écouter, à s'intéresser à son entourage proche. Par exemple, reprendre contact avec un frère ou une sœur, écrire, suivre une formation courte.",
  4: "Dans quel domaine : le foyer et la famille. Il s'agit de prendre soin de sa vie privée, de créer un chez-soi, de faire la paix avec ses racines. Par exemple, ralentir sa carrière pour passer plus de temps chez soi, ou explorer son histoire familiale.",
  5: "Dans quel domaine : la créativité, le plaisir et l'amour. Il s'agit d'oser s'amuser, créer, aimer sans tout calculer. Par exemple, se lancer dans une activité artistique, passer du temps avec des enfants, vivre une histoire d'amour pleinement.",
  6: "Dans quel domaine : le travail quotidien et la santé. Il s'agit de construire une routine saine et d'être utile concrètement. Par exemple, trouver un emploi qui a du sens, prendre soin de son hygiène de vie, organiser son temps.",
  7: "Dans quel domaine : le couple et les partenariats. Il s'agit d'apprendre à coopérer, à faire des compromis, à tenir compte de l'autre. Par exemple, s'engager dans une relation, s'associer, accepter qu'on avance mieux à deux.",
  8: "Dans quel domaine : l'intimité et les ressources partagées. Il s'agit d'apprendre à faire confiance, à partager et à accepter les transformations. Par exemple, s'engager pleinement dans une relation, ou faire un travail psychologique.",
  9: "Dans quel domaine : les voyages, les études et le sens de la vie. Il s'agit d'élargir son horizon et de construire sa propre vision du monde. Par exemple, partir à l'étranger, reprendre des études, s'intéresser à la philosophie.",
  10: "Dans quel domaine : la carrière et la vie publique. Il s'agit de prendre sa place dans la société et d'assumer des responsabilités. Par exemple, viser un poste à responsabilité, créer son entreprise, se faire connaître dans son domaine.",
  11: "Dans quel domaine : les amis et les projets collectifs. Il s'agit de s'ouvrir aux groupes et aux causes qui dépassent ses intérêts personnels. Par exemple, rejoindre une association, travailler en équipe, s'engager pour l'avenir.",
  12: "Dans quel domaine : la vie intérieure. Il s'agit d'apprendre à lâcher prise, à se ressourcer seul, à développer sa compassion. Par exemple, pratiquer la méditation, faire du bénévolat, ou prendre du temps pour soi loin du bruit.",
};

export const SOUTH_NODE_HOUSE_COMFORT: Record<number, string> = {
  1: "Le repli sur soi et l'auto-suffisance ne demandent aucun effort, à ne pas transformer en isolement relationnel.",
  2: "S'appuyer sur des ressources déjà acquises est un réflexe naturel, à ne pas transformer en dépendance à un confort déjà connu.",
  3: "Rester dans son cercle familier et ses habitudes de pensée ne coûte rien, à ne pas transformer en refus d'élargir sa perspective.",
  4: "Se réfugier dans la famille ou le passé est une pente facile, à ne pas transformer en incapacité à s'exposer au monde extérieur.",
  5: "Chercher la validation par la performance ou le plaisir immédiat vient sans effort, à ne pas transformer en fuite dans le divertissement.",
  6: "Se noyer dans le travail ou le contrôle du quotidien est un terrain connu, à ne pas transformer en oubli de soi.",
  7: "Se fondre dans une relation ou dépendre du regard d'autrui ne demande aucun effort, à ne pas transformer en perte d'identité propre.",
  8: "Le contrôle des ressources ou des émotions d'autrui est un réflexe acquis, à ne pas transformer en besoin permanent de maîtriser l'autre.",
  9: "La fuite dans les grandes idées ou l'ailleurs est une tentation facile, à ne pas transformer en évitement des responsabilités concrètes.",
  10: "Rechercher la reconnaissance sociale coule de source, à ne pas transformer en identité entièrement dépendante du statut.",
  11: "Se fondre dans un groupe ou une cause ne coûte aucun effort, à ne pas transformer en dilution de sa singularité.",
  12: "Le retrait et l'évasion sont un terrain bien connu, à ne pas transformer en fuite permanente hors des responsabilités du quotidien.",
};
