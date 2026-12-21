import type { HouseMeta } from "./houses";

export const HOUSE_META_EN: HouseMeta[] = [
  {
    number: 1,
    name: "House I: Identity",
    keyword: "the self, the body, the image projected",
    paragraph:
      "The 1st house describes your spontaneous way of meeting the world: bearing, body, first reactions to a new situation. A planet here shows immediately in your personality, for example in how you speak, move or take your place in a group.",
  },
  {
    number: 2,
    name: "House II: Resources",
    keyword: "money, values, material security",
    paragraph:
      "The 2nd house covers the money you earn, what you own and your practical skills, as well as your sense of self-worth. A planet here shows how you earn a living, how you spend, and what gives you a sense of material security.",
  },
  {
    number: 3,
    name: "House III: Communication",
    keyword: "speech, siblings, close surroundings",
    paragraph:
      "The 3rd house covers everyday life close to home: talking, writing, learning, short trips, siblings, neighbours. A planet here shows how you communicate and learn, at school or in daily exchanges.",
  },
  {
    number: 4,
    name: "House IV: Roots",
    keyword: "home, family, foundations",
    paragraph:
      "The 4th house covers family, home, roots and private life. A planet here shows what you need to feel at home, what you received from childhood, and often how you live the second half of life.",
  },
  {
    number: 5,
    name: "House V: Creation",
    keyword: "pleasure, creativity, children, playful love",
    paragraph:
      "The 5th house covers pleasure, creativity, love, leisure and children. A planet here shows what brings you joy, how you flirt, how you create, and the place of play and risk-taking in your life.",
  },
  {
    number: 6,
    name: "House VI: Daily life",
    keyword: "work, health, routines",
    paragraph:
      "The 6th house covers daily work, organisation, health and habits. A planet here shows how you work, what setting you can bear, how your body reacts to stress, and how you help others.",
  },
  {
    number: 7,
    name: "House VII: Relationships",
    keyword: "partnership, others faced as equals",
    paragraph:
      "The 7th house covers partnership, business associations and all one-to-one relationships, including open adversaries. A planet here shows what you look for in a partner and how you experience commitment.",
  },
  {
    number: 8,
    name: "House VIII: Transformation",
    keyword: "intimacy, shared resources, crises",
    paragraph:
      "The 8th house covers intimacy, sexuality, shared money (inheritance, credit, a spouse) and life-changing crises. A planet here shows how you experience trust, loss and major change.",
  },
  {
    number: 9,
    name: "House IX: Horizons",
    keyword: "higher education, travel, philosophy",
    paragraph:
      "The 9th house covers long journeys, higher education, beliefs and the search for meaning. A planet here shows what widens your horizon: travelling, learning, teaching, or building your own view of the world.",
  },
  {
    number: 10,
    name: "House X: Vocation",
    keyword: "career, reputation, social status",
    paragraph:
      "The 10th house covers career, reputation and your place in society. A planet here shows the kind of work or public role that suits you, and how you experience ambition and authority.",
  },
  {
    number: 11,
    name: "House XI: Network",
    keyword: "friends, collective projects, ideals",
    paragraph:
      "The 11th house covers friends, groups, networks and plans for the future. A planet here shows the kind of friendships you seek, the role you take in a group, and the causes that drive you.",
  },
  {
    number: 12,
    name: "House XII: Inner world",
    keyword: "the unconscious, withdrawal, what escapes control",
    paragraph:
      "The 12th house covers inner life, the need for solitude, hidden fears and helping others. A planet here acts mostly behind the scenes: in dreams, intuition, care, spirituality or moments of retreat.",
  },
];

// See ASCENDANT_RULER_HOUSE_LINE in houses.ts for the rationale.
export const ASCENDANT_RULER_HOUSE_LINE_EN: Record<number, string> = {
  1: "Here, it nearly merges with your image and your first instincts: you exist largely through the way you show up in the world, from the very first moment.",
  2: "Here, it's built through what you own and your relationship to material security: what you build concretely matters a great deal for your sense of self.",
  3: "Here, it's built through speech, learning, and everyday exchange: you exist largely through what you say, hear, and learn.",
  4: "Here, it's built through home and family inheritance: your sense of self stays closely tied to your roots and to what was passed down before you.",
  5: "Here, it's built through creative expression and unguarded pleasure: you feel most yourself when creating, playing, or asserting yourself without holding back.",
  6: "Here, it's built through what's useful and concrete: work well done, health, and daily habits matter a great deal for your sense of self.",
  7: "Here, it's built largely through contact with others: it's often through the mirror of a partner or a close relationship that you learn who you really are.",
  8: "Here, it's built through what escapes direct control: crises, deep intimacy, and major transformations are often what reveal you to yourself.",
  9: "Here, it's built through the search for meaning and the pull toward somewhere else: you feel most yourself while widening your horizon, through study, travel, or a philosophy of life that's genuinely your own.",
  10: "Here, it's built through visible achievement and the place you take in the world: what you want to be recognized for matters a great deal for your sense of self.",
  11: "Here, it's built through the circles you choose and the projects you share: you exist largely through what you build with a group, with friends, or for a cause bigger than yourself.",
  12: "Here, it's built largely in the shadows: inner life, withdrawal, and whatever stays private or invisible to others matter more than usual for your sense of self.",
};
