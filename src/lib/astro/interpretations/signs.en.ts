import type { ZodiacSign } from "../types";
import type { SignMeta } from "./signs";

// English mirror of SIGN_META (signs.ts). The `element`/`modality` values
// are kept as the same internal tokens ("Feu", "Cardinal"...) used
// throughout the astro engine and the compatibility scoring tables — they
// are never rendered directly, only mapped to English labels in the pages
// that use this file.
export const SIGN_META_EN: Record<ZodiacSign, SignMeta> = {
  belier: {
    name: "Aries",
    symbol: "♈",
    element: "Feu",
    modality: "Cardinal",
    ruler: "Mars",
    dates: "March 21 – April 19",
    keyword: "impulse and beginnings",
    paragraph:
      "The first sign of the zodiac, Aries is the sign of beginnings: it likes to start, decide fast and say things to your face. Day to day, this brings drive, courage and frankness. The downside is impatience: routine quickly bores, and tempers flare when things drag.",
  },
  taureau: {
    name: "Taurus",
    symbol: "♉",
    element: "Terre",
    modality: "Fixe",
    ruler: "Venus",
    dates: "April 20 – May 20",
    keyword: "stability and sensory pleasure",
    paragraph:
      "Taurus seeks security and concrete comfort: a pleasant home, steady income, good meals, faithful relationships. Day to day, this brings patience, reliability and a taste for things done well. The downside is resistance to change: push too hard and it digs in.",
  },
  gemeaux: {
    name: "Gemini",
    symbol: "♊",
    element: "Air",
    modality: "Mutable",
    ruler: "Mercury",
    dates: "May 21 – June 20",
    keyword: "curiosity and communication",
    paragraph:
      "Gemini lives through curiosity and exchange: talking, reading, learning, jumping from topic to topic. Day to day, this brings a quick mind, humour and great ease in adapting to people. The downside is scattered attention: many projects started, fewer finished.",
  },
  cancer: {
    name: "Cancer",
    symbol: "♋",
    element: "Eau",
    modality: "Cardinal",
    ruler: "Moon",
    dates: "June 21 – July 22",
    keyword: "protection and emotional memory",
    paragraph:
      "Cancer is turned toward home, family and close bonds. Day to day, this brings sensitivity, a strong emotional memory and a real talent for caring for others. The downside is touchiness: feelings get hurt easily, and it withdraws rather than saying what is wrong.",
  },
  lion: {
    name: "Leo",
    symbol: "♌",
    element: "Feu",
    modality: "Fixe",
    ruler: "Sun",
    dates: "July 23 – August 22",
    keyword: "self-expression and radiance",
    paragraph:
      "Leo needs to express itself, create and be recognised. Day to day, this brings warmth, generosity, presence and a knack for rallying others. The downside is pride: being ignored or criticised is hard to take, and asking for help does not come easily.",
  },
  vierge: {
    name: "Virgo",
    symbol: "♍",
    element: "Terre",
    modality: "Mutable",
    ruler: "Mercury",
    dates: "August 23 – September 22",
    keyword: "analysis and refinement",
    paragraph:
      "Virgo loves what is useful, organised and well done. Day to day, this brings an eye for detail, method and a wish to help. The downside is perfectionism: it sees first what is wrong, in itself and in others, and worries easily.",
  },
  balance: {
    name: "Libra",
    symbol: "♎",
    element: "Air",
    modality: "Cardinal",
    ruler: "Venus",
    dates: "September 23 – October 22",
    keyword: "balance and relationship",
    paragraph:
      "Libra seeks harmony, balance and fairness in relationships. Day to day, this brings tact, charm, a sense of compromise and a taste for beauty. The downside is indecision: weighing pros and cons and wanting to please, it is slow to decide.",
  },
  scorpion: {
    name: "Scorpio",
    symbol: "♏",
    element: "Eau",
    modality: "Fixe",
    ruler: "Pluto (traditionally Mars)",
    dates: "October 23 – November 21",
    keyword: "intensity and transformation",
    paragraph:
      "Scorpio goes to the bottom of things: it wants truth, intensity and sincere bonds. Day to day, this brings clear-sightedness, loyalty and a great capacity to bounce back after a crisis. The downside is distrust: trust comes hard, and jealousy or grudges can follow.",
  },
  sagittaire: {
    name: "Sagittarius",
    symbol: "♐",
    element: "Feu",
    modality: "Mutable",
    ruler: "Jupiter",
    dates: "November 22 – December 21",
    keyword: "expansion and the search for meaning",
    paragraph:
      "Sagittarius needs a horizon: travel, study, ideas, meeting other cultures. Day to day, this brings optimism, frankness and enthusiasm. The downside is overconfidence: it promises a lot, gets bored with routine, and its frankness can hurt.",
  },
  capricorne: {
    name: "Capricorn",
    symbol: "♑",
    element: "Terre",
    modality: "Cardinal",
    ruler: "Saturn",
    dates: "December 22 – January 19",
    keyword: "ambition and structure",
    paragraph:
      "Capricorn builds for the long term: goals, responsibility, patient effort. Day to day, this brings seriousness, reliability and staying power. The downside is being hard on itself: resting is difficult, and it can seem cold when it is mostly reserved.",
  },
  verseau: {
    name: "Aquarius",
    symbol: "♒",
    element: "Air",
    modality: "Fixe",
    ruler: "Uranus (traditionally Saturn)",
    dates: "January 20 – February 18",
    keyword: "independence and collective spirit",
    paragraph:
      "Aquarius needs freedom and new ideas, often aimed at the collective. Day to day, this brings originality, open-mindedness and loyal friendship. The downside is emotional distance: it prefers analysing feelings to showing them.",
  },
  poissons: {
    name: "Pisces",
    symbol: "♓",
    element: "Eau",
    modality: "Mutable",
    ruler: "Neptune (traditionally Jupiter)",
    dates: "February 19 – March 20",
    keyword: "intuition and merging",
    paragraph:
      "Pisces lives largely through intuition, imagination and empathy. Day to day, this brings gentleness, compassion and a gift for art or listening. The downside is difficulty setting limits: it absorbs other people's emotions and may avoid hard situations.",
  },
};
