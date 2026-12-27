// Clés conservées en français (tokens internes retournés par computeMoonPhase) ;
// seul le texte associé est traduit. Voir MOON_PHASE_LABEL_EN pour le libellé affiché.
export const MOON_PHASE_TEXT_EN: Record<string, string> = {
  "Nouvelle Lune":
    "A new cycle begins. Traditionally, this is a time to set an intention rather than expect results: write down a project, make a resolution, take a quiet first step. The effects will show later in the month.",
  "Premier croissant":
    "The intention takes shape. This is often a time of first steps, with some doubts or obstacles: sending a first message, laying a first brick, testing an idea on a small scale.",
  "Premier quartier":
    "A moment of decision. The difficulties of the project begun at the new Moon show up, and you often need to choose or adjust: pick between two options, correct course, speed up.",
  "Lune gibbeuse croissante":
    "A finishing phase. The essentials are in place; what remains is polishing: rereading, checking, improving details before presenting the result.",
  "Pleine Lune":
    "A peak. What was launched about two weeks earlier comes to fruition, is revealed or resolves. Emotions are often stronger: a good time to see a situation clearly, less so for deciding in the heat of the moment.",
  "Lune gibbeuse décroissante":
    "A phase of review and sharing. You draw lessons from what has just ended, give thanks, and pass on what you learned.",
  "Dernier quartier":
    "A sorting phase. Time to let go of what no longer serves: tidying up, closing a file, ending a commitment that weighs on you.",
  "Dernier croissant":
    "A phase of rest, just before the next cycle. It is the least suitable time to start something new, and the best one to recover, reflect and prepare what comes next.",
};

export const MOON_PHASE_LABEL_EN: Record<string, string> = {
  "Nouvelle Lune": "New Moon",
  "Premier croissant": "Waxing Crescent",
  "Premier quartier": "First Quarter",
  "Lune gibbeuse croissante": "Waxing Gibbous",
  "Pleine Lune": "Full Moon",
  "Lune gibbeuse décroissante": "Waning Gibbous",
  "Dernier quartier": "Last Quarter",
  "Dernier croissant": "Waning Crescent",
};
