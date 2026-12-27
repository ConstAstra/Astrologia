// Identité de l'éditeur et du responsable de traitement, en un seul endroit
// pour les mentions légales et la politique de confidentialité (FR et EN).
// Un champ à null s'affiche comme « à compléter » plutôt que d'inventer une
// information d'identité.

export const LEGAL_IDENTITY = {
  tradeName: "ConstAstra",
  /** Nom et prénom de l'exploitant de l'entreprise individuelle (responsable du traitement). */
  operatorFullName: null as string | null,
  street: "8bis Rue Abel",
  postalCodeAndCity: null as string | null,
  siret: "108 585 415 00012",
  contactEmail: "constastra25@gmail.com",
  /** Adresse dédiée aux questions sur les données personnelles. */
  privacyEmail: "constastra25@gmail.com",
};

export function legalValue(value: string | null, locale: "fr" | "en" = "fr"): string {
  return value ?? (locale === "en" ? "[to be completed]" : "[à compléter]");
}

export function legalAddress(locale: "fr" | "en" = "fr"): string {
  return `${LEGAL_IDENTITY.street}, ${legalValue(LEGAL_IDENTITY.postalCodeAndCity, locale)}`;
}
