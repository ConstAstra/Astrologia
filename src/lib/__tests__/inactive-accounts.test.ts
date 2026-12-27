import { describe, expect, it } from "vitest";
import { inactivityAction, selectionCutoff } from "../inactive-accounts";

const now = new Date("2030-06-15T12:00:00Z");
const base = { createdAt: new Date("2020-01-01T00:00:00Z"), inactivityWarningSentAt: null, premiumActive: false };

describe("inactivityAction", () => {
  it("garde un compte actif récemment", () => {
    expect(inactivityAction({ ...base, lastActiveDate: "2029-01-01" }, now)).toBe("keep");
  });

  it("prévient 30 jours avant les 3 ans", () => {
    expect(inactivityAction({ ...base, lastActiveDate: "2027-07-01" }, now)).toBe("warn");
  });

  it("ne supprime pas avant la fin du préavis", () => {
    const warned = new Date("2030-06-01T00:00:00Z");
    expect(inactivityAction({ ...base, lastActiveDate: "2027-06-01", inactivityWarningSentAt: warned }, now)).toBe("keep");
  });

  it("supprime après 3 ans et un préavis de 30 jours", () => {
    const warned = new Date("2030-05-01T00:00:00Z");
    expect(inactivityAction({ ...base, lastActiveDate: "2027-05-20", inactivityWarningSentAt: warned }, now)).toBe("delete");
  });

  it("ne touche jamais un abonnement en cours", () => {
    expect(inactivityAction({ ...base, lastActiveDate: "2020-01-01", premiumActive: true }, now)).toBe("keep");
  });

  it("utilise la date de création quand aucune visite n'est enregistrée", () => {
    expect(inactivityAction({ ...base, createdAt: new Date("2026-01-01T00:00:00Z"), lastActiveDate: null }, now)).toBe("warn");
  });

  it("présélectionne les comptes dont la dernière activité date de plus de 3 ans moins 30 jours", () => {
    expect(selectionCutoff(now).toISOString().slice(0, 10)).toBe("2027-07-15");
  });
});
