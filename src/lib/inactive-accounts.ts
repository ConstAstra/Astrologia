// Durées de conservation des comptes inactifs, annoncées dans la politique
// de confidentialité : un compte sans aucune visite depuis 3 ans est
// supprimé, après un préavis par e-mail envoyé 30 jours avant. Les comptes
// avec un abonnement en cours ne sont jamais concernés.

export const INACTIVITY_YEARS = 3;
export const WARNING_NOTICE_DAYS = 30;

const DAY_MS = 24 * 60 * 60 * 1000;

export interface InactivityCandidate {
  createdAt: Date;
  lastActiveDate: string | null;
  inactivityWarningSentAt: Date | null;
  premiumActive: boolean;
}

/** Date de la dernière activité connue : dernière visite comptée, sinon la création du compte. */
export function lastActivityOf(user: Pick<InactivityCandidate, "createdAt" | "lastActiveDate">): Date {
  return user.lastActiveDate ? new Date(`${user.lastActiveDate}T00:00:00Z`) : user.createdAt;
}

export function inactivityDeadline(lastActivity: Date): Date {
  const d = new Date(lastActivity);
  d.setUTCFullYear(d.getUTCFullYear() + INACTIVITY_YEARS);
  return d;
}

/**
 * Ce qu'il faut faire d'un compte aujourd'hui :
 * - "warn" : l'échéance des 3 ans tombe dans moins de 30 jours et aucun préavis n'a été envoyé ;
 * - "delete" : l'échéance est passée ET le préavis date d'au moins 30 jours ;
 * - "keep" sinon (abonnement actif, compte encore actif, ou préavis trop récent).
 */
export function inactivityAction(user: InactivityCandidate, now: Date = new Date()): "keep" | "warn" | "delete" {
  if (user.premiumActive) return "keep";
  const deadline = inactivityDeadline(lastActivityOf(user));
  if (now.getTime() < deadline.getTime() - WARNING_NOTICE_DAYS * DAY_MS) return "keep";
  if (!user.inactivityWarningSentAt) return "warn";
  const noticeServed = now.getTime() - user.inactivityWarningSentAt.getTime() >= WARNING_NOTICE_DAYS * DAY_MS;
  return now.getTime() >= deadline.getTime() && noticeServed ? "delete" : "keep";
}

/** Seuil de pré-sélection en base : tout compte dont la dernière activité est antérieure peut être concerné. */
export function selectionCutoff(now: Date = new Date()): Date {
  const d = new Date(now.getTime() + WARNING_NOTICE_DAYS * DAY_MS);
  d.setUTCFullYear(d.getUTCFullYear() - INACTIVITY_YEARS);
  return d;
}
