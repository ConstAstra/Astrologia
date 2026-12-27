import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/db", () => ({ prisma: {} }));

import { hasAnonymizationLeak } from "../deep-synthesis-cache";

describe("hasAnonymizationLeak", () => {
  it("repère un libellé anonyme resté dans le texte", () => {
    expect(hasAnonymizationLeak({ general: "Placeholder A aime…" })).toBe(true);
    expect(hasAnonymizationLeak({ general: "Personne B ressent…" })).toBe(true);
    expect(hasAnonymizationLeak({ general: "Alix et Camille…" })).toBe(true);
  });

  it("laisse passer un texte avec les vrais prénoms", () => {
    expect(hasAnonymizationLeak({ general: "Camille et Juliette se soutiennent." })).toBe(false);
  });
});
