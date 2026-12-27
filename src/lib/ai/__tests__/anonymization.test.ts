import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/db", () => ({ prisma: {} }));

import { anonLabelsFor, hasAnonymizationLeak } from "../deep-synthesis-cache";

describe("hasAnonymizationLeak", () => {
  it("repère un libellé anonyme resté dans le texte", () => {
    expect(hasAnonymizationLeak({ general: "Placeholder A aime…" })).toBe(true);
    expect(hasAnonymizationLeak({ general: "Personne B ressent…" })).toBe(true);
  });

  it("laisse passer un texte avec les vrais prénoms", () => {
    expect(hasAnonymizationLeak({ general: "Camille et Juliette se soutiennent." })).toBe(false);
    // Un vrai profil peut porter un des prénoms fictifs : jamais rejeté pour ça.
    expect(hasAnonymizationLeak({ general: "Sacha et Alix se soutiennent." })).toBe(false);
  });
});

describe("anonLabelsFor", () => {
  it("choisit des prénoms fictifs qui s'élident comme les vrais", () => {
    expect(anonLabelsFor("Constance", "Juliette")).toEqual(["Sacha", "Morgan"]);
    expect(anonLabelsFor("Emma", "Hélène")).toEqual(["Alix", "Eden"]);
    expect(anonLabelsFor("Constance", "Inès")).toEqual(["Sacha", "Alix"]);
  });

  it("n'emprunte jamais un vrai prénom", () => {
    const [a, b] = anonLabelsFor("Sacha", "Morgan");
    expect([a, b]).not.toContain("Sacha");
    expect([a, b]).not.toContain("Morgan");
    expect(a).not.toBe(b);
  });
});
