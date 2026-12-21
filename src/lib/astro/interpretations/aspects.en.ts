import type { AspectKey } from "../types";
import type { AspectMeta } from "./aspects";

export const ASPECT_META_EN: Record<AspectKey, AspectMeta> = {
  conjunction: {
    name: "Conjunction",
    symbol: "☌",
    tone: "neutre",
    genderFr: "f",
    connector: "merge closely with",
    transitConnector: "merges closely with",
    description:
      "The two planets sit at the same spot in the sky. Their functions blend and always act together. For example, with Venus and Mars conjunct, loving and desiring go hand in hand. It is a strong point of the chart, easy or hard depending on the planets involved, but never unnoticed.",
  },
  opposition: {
    name: "Opposition",
    symbol: "☍",
    tone: "tendu",
    genderFr: "f",
    connector: "pull against",
    transitConnector: "pulls against",
    description:
      "The two planets face each other across the sky. You feel pulled between two needs that seem incompatible, and often swing from one to the other. Sometimes one side is lived through other people, for example a partner who expresses what you do not dare to. The goal is not to pick a side but to find a balance between the two.",
  },
  square: {
    name: "Square",
    symbol: "□",
    tone: "tendu",
    genderFr: "m",
    connector: "rub against",
    transitConnector: "rubs against",
    description:
      "The two planets form a 90-degree angle. Their needs clash, creating a tension often felt as a block, a frustration or a recurring conflict. It is also the strongest drive to act and grow: what you work through here often becomes a real skill over time.",
  },
  trine: {
    name: "Trine",
    symbol: "△",
    tone: "harmonieux",
    genderFr: "m",
    connector: "flow easily with",
    transitConnector: "flows easily with",
    description:
      "The two planets form a 120-degree angle. They get along naturally, and what they represent works without effort, like a talent. The downside is that you may not notice it, or never develop it because it all feels given.",
  },
  sextile: {
    name: "Sextile",
    symbol: "⚹",
    tone: "harmonieux",
    genderFr: "m",
    connector: "harmonize with",
    transitConnector: "harmonizes with",
    description:
      "The two planets form a 60-degree angle. They can work well together, provided you make a small effort to seize the opportunity. It is an ease that needs a nudge: a talent you have to choose to cultivate.",
  },
  quincunx: {
    name: "Quincunx",
    symbol: "⚻",
    tone: "tendu",
    genderFr: "m",
    connector: "struggle to adjust to",
    transitConnector: "struggles to adjust to",
    description:
      "The two planets form a 150-degree angle. They speak two different languages and do not understand each other spontaneously. You must keep adjusting between them, which can bring fatigue or a vague unease, until you find a practical arrangement that suits both.",
  },
  "semi-sextile": {
    name: "Semi-sextile",
    symbol: "⚺",
    tone: "neutre",
    genderFr: "m",
    connector: "brush against",
    transitConnector: "brushes against",
    description:
      "The two planets form a 30-degree angle. It is a discreet link between two neighbouring areas, neither really easy nor really hard. It is a nuance of the chart rather than a major point.",
  },
  "semi-square": {
    name: "Semi-square",
    symbol: "∠",
    tone: "tendu",
    genderFr: "m",
    connector: "mildly irritate",
    transitConnector: "mildly irritates",
    description:
      "The two planets form a 45-degree angle. It is a small irritation, like a pebble in your shoe. On its own it weighs little; it matters mostly when it joins other tensions in the chart.",
  },
  sesquiquadrate: {
    name: "Sesquiquadrate",
    symbol: "⚼",
    tone: "tendu",
    genderFr: "m",
    connector: "create a low-grade friction with",
    transitConnector: "creates a low-grade friction with",
    description:
      "The two planets form a 135-degree angle. It is a background tension, less visible than a square but persistent. It often takes several attempts to find the right way to handle it.",
  },
};
