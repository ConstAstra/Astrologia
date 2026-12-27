import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { isAuthorizedCronRequest } from "@/lib/cron-auth";
import { sendEmail } from "@/lib/email";
import { escapeHtml } from "@/lib/html";
import { isPremiumActive } from "@/lib/billing/entitlements";
import { inactivityAction, inactivityDeadline, lastActivityOf, selectionCutoff } from "@/lib/inactive-accounts";

export const runtime = "nodejs";

const EMAIL = {
  fr: {
    subject: "Votre compte Astrologium sera supprimé dans 30 jours",
    body: (date: string, url: string) => `
      <p>Bonjour,</p>
      <p>Vous ne vous êtes pas connecté·e à Astrologium depuis bientôt trois ans. Comme annoncé dans notre politique de confidentialité, nous ne conservons pas indéfiniment les comptes inactifs : votre compte, vos profils et vos données de naissance seront supprimés définitivement le <strong>${date}</strong>.</p>
      <p>Pour garder votre compte, il suffit de vous connecter avant cette date : <a href="${url}">${url}</a>.</p>
      <p>Si vous ne souhaitez plus utiliser Astrologium, vous n'avez rien à faire.</p>`,
  },
  en: {
    subject: "Your Astrologium account will be deleted in 30 days",
    body: (date: string, url: string) => `
      <p>Hello,</p>
      <p>You haven't logged in to Astrologium for nearly three years. As stated in our privacy policy, we do not keep inactive accounts indefinitely: your account, your profiles and your birth data will be permanently deleted on <strong>${date}</strong>.</p>
      <p>To keep your account, simply log in before that date: <a href="${url}">${url}</a>.</p>
      <p>If you no longer wish to use Astrologium, there is nothing to do.</p>`,
  },
};

/**
 * Tâche quotidienne de conservation : prévient puis supprime les comptes sans aucune visite
 * depuis 3 ans (voir src/lib/inactive-accounts.ts et la politique de
 * confidentialité). Un compte avec un abonnement en cours n'est jamais
 * concerné ; une visite remet le compteur et le préavis à zéro.
 */
async function run(request: Request) {
  if (!isAuthorizedCronRequest(request)) return NextResponse.json({ error: "Non autorisé." }, { status: 401 });

  const now = new Date();
  const cutoff = selectionCutoff(now);
  const cutoffDay = cutoff.toISOString().slice(0, 10);
  const candidates = await prisma.user.findMany({
    where: {
      OR: [{ lastActiveDate: { lt: cutoffDay } }, { lastActiveDate: null, createdAt: { lt: cutoff } }],
    },
    select: {
      id: true,
      email: true,
      locale: true,
      createdAt: true,
      lastActiveDate: true,
      inactivityWarningSentAt: true,
      subscriptionStatus: true,
      currentPeriodEnd: true,
    },
    take: 500,
  });

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  let warned = 0;
  let deleted = 0;
  for (const user of candidates) {
    const action = inactivityAction({ ...user, premiumActive: isPremiumActive(user) }, now);
    if (action === "warn") {
      const locale = user.locale === "en" ? "en" : "fr";
      const deadline = new Date(Math.max(inactivityDeadline(lastActivityOf(user)).getTime(), now.getTime() + 30 * 24 * 3600 * 1000));
      const date = new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "fr-FR", { dateStyle: "long" }).format(deadline);
      try {
        await sendEmail({ to: user.email, subject: EMAIL[locale].subject, html: EMAIL[locale].body(escapeHtml(date), `${siteUrl}/connexion`) });
        await prisma.user.update({ where: { id: user.id }, data: { inactivityWarningSentAt: now } });
        warned++;
      } catch (error) {
        console.error(`[inactive-accounts] Préavis non envoyé (${user.id}) :`, error);
      }
    } else if (action === "delete") {
      await prisma.user.delete({ where: { id: user.id } });
      deleted++;
    }
  }

  // Autres durées annoncées dans la politique de confidentialité :
  // statistiques d'usage internes 13 mois, liens de réinitialisation du mot
  // de passe (valables 1 heure) effacés au plus tard le lendemain.
  const thirteenMonthsAgo = new Date(now);
  thirteenMonthsAgo.setUTCMonth(thirteenMonthsAgo.getUTCMonth() - 13);
  const { count: purgedEvents } = await prisma.productEvent.deleteMany({ where: { createdAt: { lt: thirteenMonthsAgo } } });
  const { count: purgedTokens } = await prisma.passwordResetToken.deleteMany({
    where: { expiresAt: { lt: new Date(now.getTime() - 24 * 3600 * 1000) } },
  });

  return NextResponse.json({ checked: candidates.length, warned, deleted, purgedEvents, purgedTokens });
}

export const GET = run;
export const POST = run;
