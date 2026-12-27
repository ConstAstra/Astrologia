import { describe, expect, it } from "vitest";
import {
  READABLE_PLANETS,
  composeAspectReading,
  composeOverlayReading,
  composePlacementReading,
} from "../interpretations/placement-reading";
import { describeAspect, describeDegree } from "../interpretations/compose";
import { ZODIAC_SIGNS } from "../types";

const LOCALES = ["fr", "en"] as const;
const HOUSES = [undefined, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const ASPECTS = ["conjunction", "opposition", "trine", "square", "sextile", "quincunx", "semi-sextile", "semi-square", "sesquiquadrate"];

function checkText(text: string) {
  expect(text).not.toMatch(/undefined|NaN|\[object/);
  expect(text).not.toMatch(/ {2}/);
  expect(text).not.toMatch(/(?<!\p{L})de [aeiouéèêh]/iu); // « de » non élidé devant une voyelle
  expect(text).not.toMatch(/\b(Le|le) (Jupiter|Saturne|Mercure|Vénus|Mars|Uranus|Neptune|Pluton)\b/);
  expect(text).not.toMatch(/\blui possédez|\bvous\b.*\bsa\b propre/);
  expect(text.trim()).toBe(text);
}

describe("composePlacementReading", () => {
  it("compose un texte propre pour chaque planète, signe et maison", () => {
    for (const locale of LOCALES)
      for (const planet of READABLE_PLANETS)
        for (const sign of ZODIAC_SIGNS)
          for (const house of HOUSES) {
            const r = composePlacementReading(planet, sign, house, locale);
            for (const part of [r.summary, r.dynamic, r.concrete, r.resource, r.trap, r.help, ...r.questions]) checkText(part);
            expect(r.questions).toHaveLength(2);
            expect(r.summary.endsWith(".")).toBe(true);
          }
  });

  it("relie la Lune en Scorpion à la maison VI : intensité, travail, corps", () => {
    const r = composePlacementReading("moon", "scorpion", 6, "fr");
    expect(r.summary).toBe("Votre sécurité affective passe par l'intensité et la profondeur, surtout au travail et dans votre quotidien.");
    expect(r.dynamic).toContain("c'est d'être trahi·e, ou de dépendre de quelqu'un");
    expect(r.dynamic).toContain("En maison VI, tout cela se joue dans le travail au quotidien, les routines, la santé et le corps.");
    expect(r.concrete).toContain("votre réflexe est d'encaisser en silence");
    expect(r.questions[0]).toBe("Qu'est-ce qui vous apaise vraiment quand ça se tend, au travail et dans vos routines ?");
  });

  it("signale que le signe des planètes lentes est générationnel", () => {
    expect(composePlacementReading("pluto", "scorpion", 4, "fr").dynamic).toContain("partagé par toute une génération");
    expect(composePlacementReading("venus", "scorpion", 4, "fr").dynamic).not.toContain("génération");
  });
});

describe("composeOverlayReading", () => {
  it("parle de la maison de l'autre à la 3e personne", () => {
    for (const locale of LOCALES)
      for (const planet of READABLE_PLANETS)
        for (const sign of ZODIAC_SIGNS)
          for (let house = 1; house <= 12; house++) {
            const r = composeOverlayReading(planet, sign, house, "Juliette", "Camille", locale);
            for (const part of Object.values(r)) {
              checkText(part);
              expect(part).not.toMatch(/\b(votre|vos|your)\b/i);
            }
          }
  });

  it("lit Vénus en Cancer de Juliette dans la maison VII de Camille", () => {
    const r = composeOverlayReading("venus", "cancer", 7, "Juliette", "Camille", "fr");
    expect(r.summary).toBe(
      "Chez Juliette, la façon d'aimer passe par la protection et l'attachement, et elle touche chez Camille la maison VII : le couple, les partenaires, les associations et les relations en face-à-face."
    );
    expect(r.dynamic).toContain("En Cancer, chez Juliette, cela veut dire prendre soin");
  });
});

describe("composeAspectReading", () => {
  const points = [...READABLE_PLANETS, "asc", "mc"] as const;
  it("compose un texte propre pour chaque paire et chaque aspect", () => {
    for (const locale of LOCALES)
      for (const a of points)
        for (const b of points) {
          if (a === b) continue;
          for (const aspect of ASPECTS)
            for (const [ha, hb] of [
              [1, 1],
              [6, 9],
              [undefined, undefined],
            ] as const) {
              const r = composeAspectReading(a, b, aspect, ha, hb, locale);
              for (const part of [r.summary, r.dynamic, ...r.questions]) checkText(part);
            }
        }
  });

  it("dit ce que Jupiter conjoint au Nœud Nord en maison I veut dire", () => {
    const r = composeAspectReading("jupiter", "northNode", "conjunction", 1, 1, "fr");
    expect(r.summary).toBe("Votre confiance et votre chemin de croissance ne font qu'un, surtout dans votre façon d'être et de vous présenter.");
    expect(r.dynamic.startsWith("Jupiter représente")).toBe(true);
    expect(r.dynamic).toContain("En maison I");
  });
});

describe("articles français", () => {
  it("n'écrit plus « Le Jupiter » dans un aspect natal", () => {
    const text = describeAspect(
      { a: "jupiter", b: "northNode", aspect: "conjunction", angle: 0, orb: 8, exact: 5.5, applying: false, major: true },
      "natal",
      undefined,
      "fr"
    );
    expect(text.startsWith("Jupiter ")).toBe(true);
  });

  it("met l'article devant la Lune dans le texte du degré", () => {
    expect(describeDegree(215, "moon", "fr")).toContain("la façon dont la Lune se vit");
    expect(describeDegree(215, "jupiter", "fr")).toContain("la façon dont Jupiter se vit");
    expect(describeDegree(215, "moon", "en")).toContain("how the Moon plays out");
  });
});
