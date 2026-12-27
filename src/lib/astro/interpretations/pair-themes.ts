import type { PointKey } from "../types";

/**
 * Thème de fond d'une paire de points, indépendant du type d'aspect exact :
 * l'aspect (conjonction, carré, trigone...) dit COMMENT ça se joue (voir
 * `aspects.ts`), la paire dit DE QUOI ça parle. Combiner les deux évite de
 * republier presque le même texte générique pour chaque aspect d'une même
 * paire, et donne une lecture plus riche qu'un simple "planète A + planète B".
 *
 * Clé : les deux identifiants de points triés alphabétiquement et joints
 * par un tiret — voir `getPairTheme`, qui gère les deux ordres possibles.
 */
const PAIR_THEMES: Partial<Record<string, string>> = {
  "moon-sun":
    "Le lien entre ce qu'on veut devenir (Soleil) et ce dont on a besoin pour se sentir bien (Lune). Concrètement, c'est l'accord ou le désaccord entre ses ambitions et son confort émotionnel : vouloir une carrière exigeante mais avoir besoin de beaucoup de temps en famille, par exemple. Quand les deux s'entendent, on se sent cohérent ; quand ils se contrarient, on a l'impression de devoir choisir entre réussir et être bien.",
  "mercury-sun":
    "Le lien entre qui l'on est et sa façon de penser et de parler. Mercure restant toujours proche du Soleil dans le ciel, ce contact est presque toujours une conjonction : la façon de s'exprimer colle de près à la personnalité. Concrètement, on parle beaucoup de ce qui nous tient à cœur, et l'on prend facilement une critique de ses idées pour une critique de soi.",
  "sun-venus":
    "Le lien entre l'affirmation de soi et le plaisir, le goût, la façon d'aimer. Vénus restant proche du Soleil, ce contact est presque toujours une conjonction ou un aspect mineur. Concrètement, il dit si l'on se sent aimable en étant soi-même : on peut avoir du charme naturel, aimer les belles choses, mais aussi chercher à plaire au point d'éviter les conflits.",
  "mars-sun":
    "Le lien entre ce qu'on veut et sa capacité à passer à l'action. Concrètement, c'est la différence entre avoir un projet et le mener vraiment : quand ces deux planètes s'entendent, vouloir et agir vont ensemble ; quand elles se contrarient, on peut être impatient, s'énerver vite, ou au contraire savoir ce qu'on veut sans réussir à se lancer.",
  "jupiter-sun":
    "Le lien entre la personnalité et la confiance en soi, la chance, l'envie de voir grand. Concrètement, ce contact donne souvent de l'optimisme et de la générosité. En tension, il peut pousser à trop promettre, à surestimer ses forces ou à en faire trop ; en harmonie, il aide à saisir les occasions au bon moment.",
  "saturn-sun":
    "Le lien entre la personnalité et le sens des limites, du devoir, de l'autorité. Concrètement, ce contact parle souvent du rapport au père ou aux figures d'autorité, et de la vitesse à laquelle la confiance en soi se construit. En tension, on peut se sentir jamais assez bien et travailler très dur pour le prouver ; en harmonie, on a du sérieux, de la fiabilité et une réussite durable.",
  "asc-sun":
    "Le lien entre qui l'on est au fond (Soleil) et l'image qu'on donne au premier abord (Ascendant). Concrètement, quand ces deux points s'accordent, les gens nous perçoivent comme on se sent ; quand ils se contrarient, on peut avoir l'impression d'être mal compris, ou de jouer un rôle au premier contact avant de se montrer vraiment.",
  "mc-sun":
    "Le lien entre la personnalité et la carrière, la direction de vie, la réputation. Concrètement, ce contact dit si son métier permet d'exprimer qui l'on est. En harmonie, la vocation coule de source ; en tension, on peut se sentir à l'étroit dans son rôle professionnel ou devoir faire des choix difficiles entre vie publique et besoins personnels.",
  "mercury-moon":
    "Le lien entre les émotions et la pensée. Concrètement, ce contact dit si l'on parle facilement de ce qu'on ressent, et à quel point l'humeur influence le raisonnement. En harmonie, on sait mettre des mots justes sur les émotions ; en tension, on peut ruminer, réagir à chaud, ou au contraire tout analyser pour ne pas ressentir.",
  "moon-venus":
    "Le lien entre le besoin de sécurité affective et la façon d'aimer et de se faire plaisir. Concrètement, ce contact donne souvent de la douceur, du goût pour le confort et un besoin de tendresse. En tension, on peut confondre amour et besoin d'être rassuré, ou chercher du réconfort dans la nourriture ou les achats ; en harmonie, on sait créer une ambiance chaleureuse.",
  "mars-moon":
    "Le lien entre les émotions et la façon de réagir. Concrètement, ce contact dit si l'on agit tout de suite sous le coup de l'émotion. En tension, on peut s'emporter vite, être irritable quand on est fatigué, ou avoir du mal à garder son calme en famille ; en harmonie, on a du courage émotionnel et l'on défend ses proches avec énergie.",
  "jupiter-moon":
    "Le lien entre le besoin de sécurité et la confiance dans la vie. Concrètement, ce contact donne souvent de la générosité, un bon moral et une capacité à se sentir bien entouré. En tension, on peut en faire trop, dans la nourriture, les promesses ou les émotions ; en harmonie, on sait se rassurer et rassurer les autres.",
  "moon-saturn":
    "Le lien entre les besoins affectifs et la retenue, le contrôle, la peur de manquer. Concrètement, ce contact parle souvent de ce qu'on a appris enfant : avait-on le droit d'avoir besoin des autres ? En tension, on peut cacher ses émotions, avoir du mal à demander de l'aide ou se sentir seul même entouré ; en harmonie, on est stable, fiable et mûr émotionnellement.",
  "asc-moon":
    "Le lien entre ce qu'on ressent et l'image qu'on donne au premier contact. Concrètement, en harmonie, on montre facilement ses émotions et l'on paraît accessible ; en tension, on peut avoir une façade différente de son ressenti, sembler distant alors qu'on est touché, ou laisser voir son humeur plus qu'on ne le voudrait.",
  "mercury-venus":
    "Le lien entre la pensée et le goût, la façon de parler et la douceur. Ces deux planètes restant proches dans le ciel, le contact est presque toujours harmonieux ou discret. Concrètement, on parle souvent avec tact, on a le sens des mots, et l'on peut être doué pour l'écriture, la vente, la négociation ou tout ce qui demande de convaincre avec élégance.",
  "mars-mercury":
    "Le lien entre la pensée et l'action, entre parler et agir. Concrètement, ce contact donne un esprit rapide, une parole directe, et l'envie de débattre. En tension, on peut être cassant, couper la parole, se disputer facilement ou parler avant de réfléchir ; en harmonie, on décide vite et l'on défend ses idées avec efficacité.",
  "jupiter-mercury":
    "Le lien entre le détail et la vue d'ensemble. Concrètement, ce contact dit si l'on sait passer du concret aux grandes idées. En harmonie, on apprend facilement, on transmet bien et l'on a l'esprit ouvert ; en tension, on peut généraliser trop vite, promettre sans vérifier, ou se perdre dans trop de projets à la fois.",
  "mercury-saturn":
    "Le lien entre la pensée et la rigueur. Concrètement, ce contact donne un esprit sérieux, structuré, capable de concentration. En tension, on peut douter de son intelligence, avoir peur de mal s'exprimer ou ruminer des pensées négatives ; en harmonie, on est précis, méthodique et l'on réfléchit avant de parler.",
  "mars-venus":
    "Le lien entre l'amour et le désir, entre ce qui plaît et ce qu'on poursuit. Concrètement, ce contact parle de séduction, de sensualité et de la façon dont on vit l'attirance. En harmonie, désir et tendresse vont ensemble ; en tension, on peut vivre des relations passionnées mais conflictuelles, ou être attiré par des personnes qui ne conviennent pas.",
  "jupiter-venus":
    "Le lien entre le plaisir et l'abondance. Concrètement, ce contact donne souvent de la générosité, du goût pour la fête et la bonne vie, et une certaine chance en amour ou en argent. En tension, on peut faire des excès, dépenser trop ou idéaliser une relation ; en harmonie, on sait profiter de la vie sans culpabilité.",
  "saturn-venus":
    "Le lien entre l'envie d'aimer et la peur de ne pas être aimé. Concrètement, ce contact rend souvent prudent en amour : on prend son temps, on teste la relation, on peut se sentir pas assez bien. En tension, cela peut freiner la tendresse ou attirer des relations froides ; en harmonie, l'amour est sérieux, fidèle et solide dans la durée.",
  "jupiter-mars":
    "Le lien entre l'action et l'ambition. Concrètement, ce contact donne de l'énergie, de l'enthousiasme, le goût de l'entrepreneuriat ou du sport. En tension, on peut se précipiter, prendre trop de risques ou se surestimer ; en harmonie, on transforme facilement ses idées en résultats concrets.",
  "mars-saturn":
    "Le lien entre l'élan et les limites. Concrètement, c'est comme appuyer sur l'accélérateur et le frein en même temps. En tension, on peut ressentir de la frustration, de la colère rentrée ou un sentiment de blocage ; en harmonie, on a une endurance et une discipline remarquables, capables de mener un effort long jusqu'au bout.",
  "jupiter-saturn":
    "Le lien entre l'envie de grandir et le besoin de sécurité. Ces deux planètes forment un cycle d'environ vingt ans, partagé par toute une génération. Concrètement, ce contact dit comment on équilibre prise de risque et prudence : en tension, on alterne entre élans et freins ; en harmonie, on sait construire de façon ambitieuse mais réaliste.",

  // Paires impliquant Uranus, Neptune ou Pluton — les "planètes générationnelles".
  // Leur lenteur les rend rares en thème natal individuel (souvent un simple
  // aspect large, voire une conjonction de génération), mais elles reviennent
  // sans cesse en TRANSIT sur les points personnels : sans thème de fond ici,
  // la lecture d'un transit de Neptune, Uranus ou Pluton restait un texte
  // d'aspect générique, coupé de ce que la planète en question représente
  // vraiment (rupture, dissolution, transformation).
  "jupiter-neptune":
    "Le lien entre la confiance et l'idéal. Ce contact concerne une génération entière ; il devient personnel s'il touche un point important du thème. Concrètement, il donne de l'imagination, de la compassion, un intérêt pour la spiritualité ou l'art. En tension, on peut être trop crédule ou trop idéaliste ; en harmonie, on sait inspirer les autres.",
  "jupiter-pluto":
    "Le lien entre l'ambition et le pouvoir. Ce contact concerne une génération entière ; il devient personnel s'il touche un point important du thème. Concrètement, il peut donner une forte volonté de réussir et d'avoir de l'influence. En tension, on peut vouloir trop contrôler ; en harmonie, on sait mener de grands projets de transformation.",
  "jupiter-uranus":
    "Le lien entre la chance et le changement. Ce contact concerne une génération entière ; il devient personnel s'il touche un point important du thème. Concrètement, il donne le goût de l'innovation, des opportunités soudaines et des idées originales. En tension, on peut prendre des décisions trop brusques ; en harmonie, on saisit vite les occasions nouvelles.",
  "mars-neptune":
    "Le lien entre l'action et l'idéal, ou l'imaginaire. Concrètement, ce contact peut donner une grande capacité à agir pour une cause, ou pour aider les autres. En tension, on peut manquer d'énergie, se décourager vite, agir de façon floue ou se laisser manipuler ; en harmonie, on met son énergie au service d'un rêve ou d'une création.",
  "mars-pluto":
    "Le lien entre l'action et le pouvoir, l'intensité. Concrètement, ce contact donne une volonté très forte et une grande résistance. En tension, il peut y avoir des colères intenses, des luttes de pouvoir ou une tendance à tout ou rien ; en harmonie, on a une force de caractère capable de surmonter de grandes difficultés.",
  "mars-uranus":
    "Le lien entre l'action et le besoin de liberté. Concrètement, ce contact donne des réactions rapides, de l'audace et le goût de l'innovation. En tension, on peut être impulsif, nerveux, imprévisible, et avoir des petits accidents par précipitation ; en harmonie, on sait réagir vite et trouver des solutions originales.",
  "mercury-neptune":
    "Le lien entre la pensée et l'imaginaire. Concrètement, ce contact donne de l'intuition, de l'imagination, un talent pour la poésie, la musique ou les histoires. En tension, on peut être distrait, confus, oublier des détails ou croire de fausses informations ; en harmonie, on sait exprimer ce qui ne se dit pas facilement.",
  "mercury-pluto":
    "Le lien entre la pensée et la profondeur. Concrètement, ce contact donne un esprit perçant, capable de comprendre ce qui est caché, et une grande force de persuasion. En tension, on peut devenir obsédé par une idée, soupçonneux ou blessant avec les mots ; en harmonie, on est un excellent enquêteur, chercheur ou psychologue.",
  "mercury-uranus":
    "Le lien entre la pensée et l'originalité. Concrètement, ce contact donne un esprit vif, inventif, qui a des idées soudaines et aime les nouvelles technologies. En tension, on peut être nerveux, dispersé, ou avoir du mal à suivre les méthodes classiques ; en harmonie, on pense vite et différemment des autres.",
  "moon-neptune":
    "Le lien entre les émotions et l'imaginaire. Concrètement, ce contact donne une grande sensibilité, de l'empathie et une imagination riche. En tension, on peut absorber les émotions des autres, idéaliser ses proches ou fuir dans le rêve quand ça va mal ; en harmonie, on a une intuition forte et une grande compassion.",
  "moon-pluto":
    "Le lien entre les émotions et l'intensité. Concrètement, ce contact donne des émotions très fortes et une grande capacité à traverser les crises. En tension, on peut vivre de la jalousie, de la peur de perdre, ou un lien très intense à sa mère ; en harmonie, on a une force émotionnelle qui aide les autres à se relever.",
  "moon-uranus":
    "Le lien entre les émotions et le besoin de liberté. Concrètement, ce contact donne des changements d'humeur soudains et un besoin d'indépendance dans la vie affective. En tension, on peut se sentir mal à l'aise avec l'attachement ou vivre des ruptures brusques ; en harmonie, on est ouvert, tolérant et l'on s'adapte vite aux changements.",
  "neptune-saturn":
    "Le lien entre le rêve et la réalité. Ce contact concerne une génération entière ; il devient personnel s'il touche un point important du thème. Concrètement, il dit comment on donne une forme concrète à ses idéaux. En tension, on peut être déçu par la réalité ou douter de ses rêves ; en harmonie, on sait construire quelque chose de solide à partir d'une inspiration.",
  "neptune-sun":
    "Le lien entre la personnalité et l'imaginaire, la sensibilité. Concrètement, ce contact donne de l'imagination, de la compassion, un attrait pour l'art ou la spiritualité. En tension, on peut avoir du mal à savoir qui l'on est, manquer d'énergie, ou idéaliser son père ou une figure d'autorité ; en harmonie, on inspire les autres et l'on sait se mettre à leur place.",
  "neptune-venus":
    "Le lien entre l'amour et l'idéal. Concrètement, ce contact donne un romantisme fort, un grand sens artistique et beaucoup de compassion. En tension, on peut idéaliser un partenaire, se sacrifier en amour ou être attiré par des relations impossibles ; en harmonie, on vit un amour tendre et l'on a un vrai talent pour l'art ou la musique.",
  "pluto-saturn":
    "Le lien entre la structure et la transformation. Ce contact concerne une génération entière ; il devient personnel s'il touche un point important du thème. Concrètement, il touche la façon dont on vit l'autorité, les règles et les crises collectives. En tension, on peut ressentir une forte pression ou des peurs ; en harmonie, on a une grande capacité à reconstruire après une crise.",
  "pluto-sun":
    "Le lien entre la personnalité et le pouvoir, l'intensité. Concrètement, ce contact donne une forte volonté, une présence magnétique et une capacité à se transformer. En tension, on peut vivre des luttes de pouvoir, avec une figure d'autorité notamment, ou vouloir tout contrôler ; en harmonie, on a une grande force de caractère et l'on se relève de tout.",
  "pluto-venus":
    "Le lien entre l'amour et l'intensité. Concrètement, ce contact donne des relations passionnées, profondes, qui transforment. En tension, on peut vivre de la jalousie, de la possessivité ou des relations où l'un domine l'autre ; en harmonie, on vit un amour intense et sincère, capable de traverser les épreuves.",
  "saturn-uranus":
    "Le lien entre la tradition et le changement. Ce contact concerne une génération entière ; il devient personnel s'il touche un point important du thème. Concrètement, il dit comment on concilie sécurité et liberté. En tension, on peut se sentir tiraillé entre l'envie de tout changer et la peur de perdre ce qu'on a ; en harmonie, on sait moderniser sans tout casser.",
  "sun-uranus":
    "Le lien entre la personnalité et le besoin de liberté. Concrètement, ce contact donne de l'originalité, de l'indépendance et le goût du changement. En tension, on peut être rebelle, imprévisible ou avoir du mal avec l'autorité ; en harmonie, on assume sa différence et l'on apporte des idées nouvelles.",
  "uranus-venus":
    "Le lien entre l'amour et la liberté. Concrètement, ce contact donne un besoin d'indépendance dans les relations, des coups de foudre soudains et des goûts originaux. En tension, on peut avoir du mal à s'engager ou vivre des relations instables ; en harmonie, on vit des relations libres et respectueuses de chacun.",
  "asc-neptune":
    "Le lien entre l'image qu'on donne et l'imaginaire. Concrètement, on dégage une douceur, une sensibilité ou un mystère, et les autres projettent facilement leurs rêves sur nous. En tension, on peut avoir une image floue ou être mal compris ; en harmonie, on a un charme artistique et une grande empathie.",
  "asc-pluto":
    "Le lien entre l'image qu'on donne et l'intensité. Concrètement, on dégage une présence forte, magnétique, parfois intimidante. En tension, on peut inspirer de la méfiance ou vouloir contrôler son image ; en harmonie, on impressionne et l'on a une grande capacité à se réinventer.",
  "asc-uranus":
    "Le lien entre l'image qu'on donne et l'originalité. Concrètement, on paraît différent, indépendant, parfois surprenant. En tension, on peut être imprévisible ou nerveux au contact des autres ; en harmonie, on assume sa singularité et l'on attire les gens qui aiment la nouveauté.",
  "mc-neptune":
    "Le lien entre la carrière et l'idéal. Concrètement, on cherche un métier qui a du sens, souvent lié à l'art, au soin, à la spiritualité ou aux médias. En tension, la direction professionnelle peut rester floue longtemps ou l'on peut être déçu par son métier ; en harmonie, on inspire les autres par son travail.",
  "mc-pluto":
    "Le lien entre la carrière et le pouvoir. Concrètement, on peut avoir une forte ambition, une influence dans son milieu, et vivre des transformations professionnelles importantes. En tension, il peut y avoir des conflits avec l'autorité ; en harmonie, on sait mener de grands changements dans son domaine.",
  "mc-uranus":
    "Le lien entre la carrière et la liberté. Concrètement, on a besoin d'autonomie dans son travail, et la carrière peut connaître des changements soudains. En tension, on peut avoir du mal avec la hiérarchie ; en harmonie, on réussit dans des métiers innovants ou indépendants.",
  "neptune-uranus":
    "Le lien entre l'innovation et l'idéal. Ce contact concerne une génération entière ; il devient personnel s'il touche un point important du thème. Concrètement, il donne à cette génération une sensibilité aux nouvelles technologies, aux mondes virtuels et aux idéaux collectifs. Il ne se lit de façon personnelle que s'il touche un point important du thème.",
  "neptune-pluto":
    "Le lien entre l'idéal et la transformation profonde. Ce contact est très lent et concerne des générations entières, voire plusieurs siècles. Il ne se lit de façon personnelle que s'il touche un point important du thème.",
  "pluto-uranus":
    "Le lien entre le changement brusque et la transformation profonde. Ce contact concerne une génération entière ; il devient personnel s'il touche un point important du thème. Concrètement, il marque des périodes de bouleversements sociaux. Il ne se lit de façon personnelle que s'il touche un point important du thème.",

  // Paires impliquant le Nœud Nord — jusqu'ici absentes, ce qui privait
  // chaque aspect reçu par le Nœud Nord (donc toute la section "aspects"
  // de la Mission de vie) du thème de fond que tous les autres points ont
  // déjà. Ici, la "planète familière" rencontre la direction de croissance
  // plutôt qu'un autre trait de caractère : la tension type n'est donc pas
  // "qui l'emporte" mais "cette énergie sert-elle l'évolution, ou la retient-elle".
  "northNode-sun":
    "Le Nœud Nord indique une direction de vie à développer, ce qui demande souvent de sortir de ses habitudes. Avec le Soleil, cette direction passe par l'affirmation de soi : oser être pleinement soi-même, prendre sa place, exprimer sa personnalité. En tension, on peut hésiter entre ce qu'on est et ce qu'on doit devenir ; en harmonie, on avance naturellement dans la bonne direction.",
  "moon-northNode":
    "Le Nœud Nord indique une direction de vie à développer, ce qui demande souvent de sortir de ses habitudes. Avec la Lune, cette direction passe par les émotions et les liens proches : apprendre à écouter ses besoins, à créer un foyer, à prendre soin. En tension, on peut rester accroché à des habitudes rassurantes ; en harmonie, la sensibilité aide à avancer.",
  "mercury-northNode":
    "Le Nœud Nord indique une direction de vie à développer, ce qui demande souvent de sortir de ses habitudes. Avec Mercure, cette direction passe par l'apprentissage, la parole, l'écriture ou l'enseignement. En tension, on peut douter de ses idées ou rester dans des façons de penser anciennes ; en harmonie, apprendre et communiquer font avancer.",
  "northNode-venus":
    "Le Nœud Nord indique une direction de vie à développer, ce qui demande souvent de sortir de ses habitudes. Avec Vénus, cette direction passe par les relations, l'amour, l'art ou le rapport aux plaisirs. En tension, on peut répéter des schémas amoureux anciens ; en harmonie, les relations et la créativité aident à grandir.",
  "mars-northNode":
    "Le Nœud Nord indique une direction de vie à développer, ce qui demande souvent de sortir de ses habitudes. Avec Mars, cette direction passe par le courage et l'action : oser se lancer, défendre ses envies. En tension, on peut agir de façon impulsive ou se bloquer ; en harmonie, l'action met sur le bon chemin.",
  "jupiter-northNode":
    "Le Nœud Nord indique une direction de vie à développer, ce qui demande souvent de sortir de ses habitudes. Avec Jupiter, cette direction passe par l'ouverture : voyages, études, confiance en soi, générosité. En tension, on peut se disperser ; en harmonie, les occasions arrivent au bon moment.",
  "northNode-saturn":
    "Le Nœud Nord indique une direction de vie à développer, ce qui demande souvent de sortir de ses habitudes. Avec Saturne, cette direction passe par l'effort, la discipline et les responsabilités. En tension, on peut avoir peur de ne pas être à la hauteur ; en harmonie, la persévérance construit une réussite solide.",
  "northNode-uranus":
    "Le Nœud Nord indique une direction de vie à développer, ce qui demande souvent de sortir de ses habitudes. Avec Uranus, cette direction passe par le changement, l'originalité et la liberté. En tension, on peut vivre des bouleversements soudains ; en harmonie, on ose sortir des sentiers battus.",
  "neptune-northNode":
    "Le Nœud Nord indique une direction de vie à développer, ce qui demande souvent de sortir de ses habitudes. Avec Neptune, cette direction passe par l'intuition, la compassion, l'art ou la spiritualité. En tension, on peut manquer de clarté sur ce qu'on veut ; en harmonie, l'inspiration guide.",
  "northNode-pluto":
    "Le Nœud Nord indique une direction de vie à développer, ce qui demande souvent de sortir de ses habitudes. Avec Pluton, cette direction passe par des transformations profondes, parfois après des crises. En tension, on peut vouloir tout contrôler ; en harmonie, on se reconstruit plus fort.",
  "asc-northNode":
    "Le Nœud Nord indique une direction de vie à développer, ce qui demande souvent de sortir de ses habitudes. Avec l'Ascendant, cette direction passe par la façon de se présenter et d'agir face au monde. En tension, on peut se sentir partagé entre soi et les autres ; en harmonie, on avance en étant simplement soi.",
  "mc-northNode":
    "Le Nœud Nord indique une direction de vie à développer, ce qui demande souvent de sortir de ses habitudes. Avec le Milieu du Ciel, cette direction passe par la carrière et la vie publique. En tension, on peut hésiter entre vie privée et vocation ; en harmonie, le métier aide à grandir.",

  // Paires impliquant l'Ascendant ou le Milieu du Ciel non couvertes
  // ci-dessus — deux angles omniprésents (toujours présents dès qu'une
  // heure de naissance est connue) qui, sans thème de fond dédié, laissaient
  // beaucoup d'aspects réels (natal, synastrie, composite, transit) sans
  // cette couche de lecture alors que la quasi-totalité des paires
  // planète-planète l'ont déjà.
  "asc-mercury":
    "Le lien entre l'image qu'on donne et la façon de penser et de parler. Concrètement, on se présente souvent par ses idées : on paraît curieux, vif, bavard. En tension, on peut sembler nerveux ou trop rationnel ; en harmonie, on communique facilement dès le premier contact.",
  "mc-mercury":
    "Le lien entre la carrière et la pensée, la parole. Concrètement, le métier passe souvent par la communication, l'écriture, l'enseignement, le commerce ou l'analyse. En tension, on peut se disperser professionnellement ; en harmonie, on est reconnu pour ses idées.",
  "asc-venus":
    "Le lien entre l'image qu'on donne et le charme. Concrètement, on paraît agréable, souriant, soigné, et l'on met les autres à l'aise. En tension, on peut chercher à plaire au point de s'oublier ; en harmonie, on a un charme naturel qui ouvre des portes.",
  "mc-venus":
    "Le lien entre la carrière et le goût, les relations. Concrètement, on peut réussir dans l'art, la beauté, la mode, la diplomatie ou les relations publiques, et l'on est souvent apprécié au travail. En tension, on peut privilégier l'image au contenu ; en harmonie, on réussit grâce à son sens relationnel.",
  "asc-mars":
    "Le lien entre l'image qu'on donne et l'énergie, le courage. Concrètement, on paraît direct, dynamique, sportif, parfois impatient. En tension, on peut sembler agressif ou réagir trop vite ; en harmonie, on inspire confiance par son courage.",
  "mars-mc":
    "Le lien entre la carrière et l'action. Concrètement, on est ambitieux, on aime les défis professionnels et l'on peut réussir dans des métiers qui demandent du courage ou de l'initiative. En tension, il peut y avoir des conflits avec la hiérarchie ; en harmonie, on fait avancer sa carrière avec énergie.",
  "asc-jupiter":
    "Le lien entre l'image qu'on donne et la générosité, l'optimisme. Concrètement, on paraît ouvert, chaleureux, confiant. En tension, on peut en faire trop ou promettre sans tenir ; en harmonie, on attire facilement la sympathie et les occasions.",
  "jupiter-mc":
    "Le lien entre la carrière et l'expansion. Concrètement, la carrière a tendance à bien se développer, avec des occasions de progresser, d'enseigner ou de travailler à l'international. En tension, on peut viser trop haut trop vite ; en harmonie, on réussit grâce à sa confiance et sa réputation.",
  "asc-saturn":
    "Le lien entre l'image qu'on donne et le sérieux. Concrètement, on paraît responsable, réservé, plus mûr que son âge. En tension, on peut sembler froid ou manquer de confiance au premier contact ; en harmonie, on inspire confiance par sa fiabilité.",
  "mc-saturn":
    "Le lien entre la carrière et la discipline. Concrètement, la carrière se construit lentement mais solidement, avec des responsabilités importantes. En tension, on peut ressentir une forte pression ou des retards ; en harmonie, on atteint une réussite durable grâce à sa persévérance.",
  "mc-moon":
    "Le lien entre la carrière et les émotions. Concrètement, on peut choisir un métier lié au soin, à la famille, au public ou à l'alimentation, et la vie professionnelle influence beaucoup l'humeur. En tension, on peut avoir du mal à concilier vie de famille et carrière ; en harmonie, on est apprécié pour sa sensibilité.",
  "asc-mc":
    "Le lien entre l'image qu'on donne et la direction de vie. Ces deux points sont liés au calcul des maisons, donc leur relation dépend surtout du lieu de naissance. Concrètement, ils disent si la façon spontanée d'agir sert bien les objectifs de carrière.",
};

// Thèmes de fond formulés en langage de couple (désir, séduction,
// attachement amoureux) — à ne jamais afficher tels quels pour une
// synastrie ou un composite cadré famille/amitié/professionnel : le texte
// générique reste pertinent en lecture natale (auto-description) ou en
// cadrage romantique uniquement.
const ROMANTIC_CODED_PAIRS = new Set([
  "mars-venus",
  "sun-venus",
  "moon-venus",
  "saturn-venus",
  "mercury-venus",
  "neptune-venus",
  "pluto-venus",
  "uranus-venus",
]);

function pairKey(a: PointKey, b: PointKey): string {
  return [a, b].sort().join("-");
}

export function getPairTheme(a: PointKey, b: PointKey): string | undefined {
  return PAIR_THEMES[pairKey(a, b)];
}

export function isRomanticCodedPair(a: PointKey, b: PointKey): boolean {
  return ROMANTIC_CODED_PAIRS.has(pairKey(a, b));
}
