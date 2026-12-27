import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Card } from "@/components/ui/Card";
import { LEGAL_IDENTITY, legalAddress, legalValue } from "@/lib/legal-identity";

export const metadata: Metadata = { title: "Privacy — Astrologium" };

export default function PrivacyEnPage() {
  return (
    <>
      <SiteHeader locale="en" />
      <main className="flex-1">
        <section className="mx-auto max-w-3xl px-6 py-16">
          <h1 className="font-display text-4xl">Privacy policy</h1>
          <Card className="mt-8 space-y-6 p-8 text-sm leading-relaxed text-muted">
          {(LEGAL_IDENTITY.operatorFullName === null || LEGAL_IDENTITY.postalCodeAndCity === null) && (
            <p className="rounded-lg border border-terracotta/40 bg-terracotta/10 p-4 text-terracotta">
              This page describes how Astrologium actually processes your data. The operator&apos;s full
              name and the postal code of the registered address remain to be filled in, which does not
              affect the commitments described here.
            </p>
          )}

          <div>
            <h2 className="font-display text-xl text-foreground">Data controller</h2>
            <p className="mt-2">
              The controller of your personal data is{" "}
              <strong className="text-foreground">{legalValue(LEGAL_IDENTITY.operatorFullName, "en")}</strong>,
              sole trader operating under the trade name {LEGAL_IDENTITY.tradeName} (SIRET{" "}
              {LEGAL_IDENTITY.siret}), {legalAddress("en")}, France.
            </p>
            <p className="mt-2">
              For any question about your personal data, or to exercise your rights:{" "}
              <a className="text-foreground underline" href={`mailto:${LEGAL_IDENTITY.privacyEmail}`}>
                {LEGAL_IDENTITY.privacyEmail}
              </a>{" "}
              (suggested subject: &quot;Personal data&quot;). We reply within one month at most, as required by
              Article 12 GDPR.
            </p>
          </div>

          <div>
            <h2 className="font-display text-xl text-foreground">Data collected</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>Account: e-mail, password (hashed with bcrypt, never stored or transmitted in plain text), optional first name, preferred language.</li>
              <li>Astrological profiles: date, time and place of birth, and the geographic coordinates derived from them (see the dedicated section below).</li>
              <li>Personalization: avatar visual choices you save yourself; nothing is inferred beyond what you selected.</li>
              <li>Usage: login streak and date of your last visit, to track your own progress and apply the retention periods; a few internal usage events (sign-up, profile created, subscription) to monitor the service, without any third-party tool.</li>
              <li>Referrals: the referral code linked to your account and its association with referred accounts, used to attribute earned credits.</li>
              <li>Notifications (only if you enable them): your browser&apos;s push subscription endpoint and encryption keys; your e-mail address for the daily horoscope.</li>
              <li>Billing: handled by Stripe or Apple, which process payment details directly; we never store any card data.</li>
              <li>Technical: IP address, held briefly in memory to prevent abuse of sensitive features (login, password reset), never for profiling or advertising.</li>
            </ul>
          </div>

          <div>
            <h2 className="font-display text-xl text-foreground">Birth data: specific protection measures</h2>
            <p className="mt-2">
              Your date, time and place of birth are not &quot;special category&quot; data under Article 9
              GDPR. They are, however, identifying data: combined with other information, they can make a
              person recognizable. They are therefore subject to specific protection measures:
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>Restricted access: only the account that entered them can access them. Every request checks that the profile belongs to the logged-in account.</li>
              <li>Never published: they appear on no public page and in no invitation link. Your friends in the app see your Sun, Moon and rising signs, and your full chart only if you turn sharing on (off by default); never your birth date, time or place. The astral ID card you can create to share shows only your day and month of birth, without the year, time or place.</li>
              <li>Never sent to artificial intelligence: texts written by Anthropic are produced from the calculated astrological positions only (signs, houses, aspects), without date, time, place, name or e-mail. For readings about two people, first names are replaced by fictitious ones before sending.</li>
              <li>Minimal geocoding: only the place text you type is sent to the geocoding service, without the date or time, or any information about your account.</li>
              <li>Encryption: they travel only over HTTPS (TLS) and are stored in a database encrypted at rest, hosted in the European Union.</li>
              <li>Erasure: deleting a profile immediately erases its birth data and every text calculated from it.</li>
            </ul>
          </div>

          <div>
            <h2 className="font-display text-xl text-foreground">Purposes and legal basis</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>Providing the requested calculations and interpretations, managing your profiles: performance of the contract between you and Astrologium.</li>
              <li>Managing subscriptions, credits and billing: performance of the contract; keeping accounting records: legal obligation.</li>
              <li>Securing your account (password hashing, abuse prevention, session tokens): legitimate interest in protecting the service and its users.</li>
              <li>Sending you the daily horoscope by e-mail or push notifications: your consent only (see &quot;Withdrawing consent&quot;).</li>
              <li>Referral program: performance of the contract and legitimate interest in making the service known.</li>
              <li>Writing event readings and grimoires (natal chart, synastry, composite, solar return, life mission) with artificial intelligence: performance of the contract, from the calculated astrological positions only.</li>
              <li>Warning, then deleting inactive accounts: legal obligation not to keep data longer than necessary (Article 5 GDPR).</li>
            </ul>
            <p className="mt-2">No data is sold to third parties or used for advertising purposes.</p>
          </div>

          <div>
            <h2 className="font-display text-xl text-foreground">Withdrawing consent</h2>
            <p className="mt-2">
              The daily horoscope e-mail and each type of push notification (daily transit, streak
              reminder, friend activity, upcoming strong transit) are sent only if you turned them on
              yourself: the corresponding box is unchecked at sign-up, and each push notification also
              requires your browser&apos;s permission.
            </p>
            <p className="mt-2">
              You can withdraw your consent at any time, free of charge and without giving a reason: with
              the &quot;Unsubscribe&quot; link at the bottom of every e-mail (one click, no login needed), from
              the Subscription page of your account (one switch per type of message), or by revoking
              notification permission in your browser settings. Withdrawal takes effect immediately for
              future messages and does not affect messages sent before. It has no consequence on the rest
              of the service.
            </p>
          </div>

          <div>
            <h2 className="font-display text-xl text-foreground">Retention periods</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>Account, profiles and birth data: until you delete your account, and at most <strong className="text-foreground">3 years after your last login</strong>. An e-mail warns you 30 days before deletion; simply logging in keeps the account. An account with an ongoing subscription is never deleted for inactivity.</li>
              <li>Account deletion: immediate and irreversible for the account, profiles, grimoires, reading history and preferences. Technical database backups are overwritten automatically within 30 days at most.</li>
              <li>Grimoires and readings written by artificial intelligence: kept with the profile concerned and deleted with it.</li>
              <li>Internal usage events: 13 months, then automatic deletion.</li>
              <li>Push notification subscription: until you turn it off, your browser revokes it, or the account is deleted.</li>
              <li>Consent to the daily horoscope: until withdrawn or the account is deleted.</li>
              <li>Session cookie: 30 days, renewed at each login; removed at logout.</li>
              <li>Password reset link: valid for 1 hour, erased at the latest the day after it expires.</li>
              <li>IP address used against abuse: kept in memory only, 1 hour at most, never stored in the database.</li>
              <li>Accounting records related to payments: 10 years (Article L123-22 of the French Commercial Code), kept by Stripe or Apple and in the business&apos;s accounts.</li>
            </ul>
          </div>

          <div>
            <h2 className="font-display text-xl text-foreground">Processors</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>Vercel Inc.: application hosting (United States).</li>
              <li>Neon Inc.: PostgreSQL database hosting, infrastructure operated in the European Union.</li>
              <li>Stripe: web payment processing.</li>
              <li>Apple: in-app purchase processing on iOS.</li>
              <li>Resend: e-mail delivery (password reset, daily horoscope, inactivity notice).</li>
              <li>Anthropic: writing event readings and grimoires, from the calculated astrological positions only, without identifying data. A grimoire is written once and then kept; it is not regenerated at each visit.</li>
              <li>LocationIQ (or, failing that, OpenStreetMap Nominatim): converting the birth place you type into geographic coordinates.</li>
            </ul>
            <p className="mt-2">
              Some of these processors are based in the United States. These transfers outside the
              European Union are governed by the European Commission&apos;s standard contractual clauses or by
              the EU–US Data Privacy Framework, depending on the processor.
            </p>
          </div>

          <div>
            <h2 className="font-display text-xl text-foreground">Security</h2>
            <p className="mt-2">
              Passwords are hashed with bcrypt and never stored or transmitted in plain text. Exchanges
              between your browser and our servers are encrypted (HTTPS/TLS). The session cookie is marked{" "}
              <code>httpOnly</code> (inaccessible to JavaScript) and <code>secure</code> (sent over HTTPS
              only), to limit the risk of session theft.
            </p>
          </div>

          <div>
            <h2 className="font-display text-xl text-foreground">Cookies and trackers</h2>
            <p className="mt-2">
              Astrologium uses only one session cookie, strictly necessary for authentication. No
              advertising cookie and no third-party audience-measurement tracker is set on this site.
            </p>
          </div>

          <div>
            <h2 className="font-display text-xl text-foreground">Your rights</h2>
            <p className="mt-2">
              You have the right of access, rectification, erasure, restriction, portability and
              objection, the right to withdraw your consent at any time, and the right to set instructions
              on what happens to your data after your death. You can exercise most of these rights directly
              from your account: edit your information, delete a profile, or delete your account entirely.
              For any other request, write to {LEGAL_IDENTITY.privacyEmail}.
            </p>
            <p className="mt-2">
              You may also lodge a complaint with the French data protection authority (CNIL, www.cnil.fr)
              or the authority of your country of residence if you believe the processing of your data
              does not comply with the GDPR.
            </p>
          </div>

          <div>
            <h2 className="font-display text-xl text-foreground">Minors</h2>
            <p className="mt-2">
              Astrologium is not specifically aimed at children under 15. Under French law, an account
              created by a child under 15 requires the joint consent of a holder of parental authority.
            </p>
          </div>
        </Card>
        </section>
      </main>
      <SiteFooter locale="en" />
    </>
  );
}
