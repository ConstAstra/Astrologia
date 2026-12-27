import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Card } from "@/components/ui/Card";
import { LEGAL_IDENTITY, legalAddress, legalValue } from "@/lib/legal-identity";

export const metadata: Metadata = { title: "Confidentialité — Astrologium" };

export default function ConfidentialitePage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <section className="mx-auto max-w-3xl px-6 py-16">
          <h1 className="font-display text-4xl">Politique de confidentialité</h1>
          <Card className="mt-8 space-y-6 p-8 text-sm leading-relaxed text-muted">
          {(LEGAL_IDENTITY.operatorFullName === null || LEGAL_IDENTITY.postalCodeAndCity === null) && (
            <p className="rounded-lg border border-terracotta/40 bg-terracotta/10 p-4 text-terracotta">
              Cette page décrit le traitement réel de vos données par Astrologium. Le nom complet de
              l&apos;exploitant et le code postal de l&apos;établissement restent à compléter, sans que
              cela affecte les engagements décrits ici.
            </p>
          )}

          <div>
            <h2 className="font-display text-xl text-foreground">Responsable du traitement</h2>
            <p className="mt-2">
              Le responsable du traitement de vos données personnelles est{" "}
              <strong className="text-foreground">{legalValue(LEGAL_IDENTITY.operatorFullName)}</strong>,
              entrepreneur individuel exerçant sous le nom commercial {LEGAL_IDENTITY.tradeName} (SIRET{" "}
              {LEGAL_IDENTITY.siret}), {legalAddress()}.
            </p>
            <p className="mt-2">
              Pour toute question relative à vos données personnelles ou pour exercer vos droits :{" "}
              <a className="text-foreground underline" href={`mailto:${LEGAL_IDENTITY.privacyEmail}`}>
                {LEGAL_IDENTITY.privacyEmail}
              </a>{" "}
              (objet conseillé : « Données personnelles »). Nous répondons dans un délai d&apos;un mois au
              plus, conformément à l&apos;article 12 du RGPD.
            </p>
          </div>

          <div>
            <h2 className="font-display text-xl text-foreground">Données collectées</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>Compte : e-mail, mot de passe (haché avec bcrypt, jamais stocké ni transmis en clair), prénom facultatif, langue préférée.</li>
              <li>Profils astrologiques : date, heure et lieu de naissance, et les coordonnées géographiques qui en sont dérivées (voir la section dédiée ci-dessous).</li>
              <li>Personnalisation : choix visuels d&apos;avatar enregistrés à votre initiative ; aucune information n&apos;est déduite au-delà de ce que vous avez sélectionné.</li>
              <li>Usage du service : série de connexions (« streak ») et date de votre dernière visite, pour le suivi de votre progression et l&apos;application des durées de conservation ; quelques événements d&apos;usage internes (inscription, création de profil, passage à l&apos;abonnement) pour mesurer le bon fonctionnement du service, sans outil tiers.</li>
              <li>Parrainage : code de parrainage associé à votre compte et lien avec les comptes parrainés, pour l&apos;attribution des crédits offerts.</li>
              <li>Notifications (seulement si vous les activez) : point de terminaison et clés de chiffrement de l&apos;abonnement aux notifications push de votre navigateur ; votre adresse e-mail pour l&apos;horoscope du jour.</li>
              <li>Facturation : gérée par Stripe ou Apple, qui traitent directement les moyens de paiement ; nous ne stockons aucune donnée de carte bancaire.</li>
              <li>Technique : adresse IP, utilisée brièvement en mémoire pour limiter les abus sur certaines fonctions sensibles (connexion, réinitialisation du mot de passe), jamais à des fins de profilage ou de publicité.</li>
            </ul>
          </div>

          <div>
            <h2 className="font-display text-xl text-foreground">Données de naissance : mesures de protection particulières</h2>
            <p className="mt-2">
              Votre date, votre heure et votre lieu de naissance ne sont pas des données « sensibles » au
              sens de l&apos;article 9 du RGPD. Ce sont en revanche des données identifiantes : associées à
              d&apos;autres informations, elles peuvent permettre de reconnaître une personne. Elles font donc
              l&apos;objet de mesures de protection particulières :
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>Accès réservé : elles ne sont accessibles qu&apos;au compte qui les a saisies. Chaque requête vérifie que le profil appartient bien au compte connecté.</li>
              <li>Jamais publiées : elles n&apos;apparaissent sur aucune page publique ni dans les liens d&apos;invitation. Vos amis dans l&apos;application voient vos signes solaire, lunaire et ascendant, et votre thème complet seulement si vous activez ce partage (désactivé par défaut) ; jamais votre date, votre heure ni votre lieu de naissance. La carte d&apos;identité astrale que vous pouvez créer pour la partager n&apos;affiche que le jour et le mois de naissance, sans l&apos;année, l&apos;heure ni le lieu.</li>
              <li>Jamais transmises à l&apos;intelligence artificielle : les textes rédigés par Anthropic sont produits à partir des seules positions astrologiques calculées (signes, maisons, aspects), sans date, heure, lieu, nom ni e-mail. Pour les lectures à deux, les prénoms sont remplacés par des prénoms fictifs avant l&apos;envoi.</li>
              <li>Géocodage minimal : seul le texte du lieu que vous tapez est envoyé au service de géocodage, sans la date ni l&apos;heure, ni aucune information sur votre compte.</li>
              <li>Chiffrement : elles circulent uniquement en HTTPS (TLS) et sont stockées dans une base de données chiffrée au repos, hébergée dans l&apos;Union européenne.</li>
              <li>Effacement : la suppression d&apos;un profil efface immédiatement ses données de naissance et tous les textes calculés à partir d&apos;elles.</li>
            </ul>
          </div>

          <div>
            <h2 className="font-display text-xl text-foreground">Finalités et base légale</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>Fournir les calculs et interprétations demandés, gérer vos profils : exécution du contrat qui vous lie à Astrologium.</li>
              <li>Gérer l&apos;abonnement, les crédits et la facturation : exécution du contrat ; conservation des pièces comptables : obligation légale.</li>
              <li>Sécuriser votre compte (hachage du mot de passe, limitation des abus, jetons de session) : intérêt légitime à protéger le service et ses utilisateurs.</li>
              <li>Vous envoyer l&apos;horoscope du jour par e-mail ou des notifications push : votre consentement uniquement (voir « Retrait du consentement »).</li>
              <li>Programme de parrainage : exécution du contrat et intérêt légitime à faire connaître le service.</li>
              <li>Rédiger par intelligence artificielle les lectures d&apos;événements astrologiques et les grimoires (thème natal, synastrie, composite, révolution solaire, mission de vie) : exécution du contrat, à partir des seules positions astrologiques calculées.</li>
              <li>Prévenir, puis supprimer les comptes inactifs : obligation légale de ne pas conserver les données au-delà du nécessaire (article 5 du RGPD).</li>
            </ul>
            <p className="mt-2">Aucune donnée n&apos;est vendue à des tiers, ni utilisée à des fins publicitaires.</p>
          </div>

          <div>
            <h2 className="font-display text-xl text-foreground">Retrait du consentement</h2>
            <p className="mt-2">
              L&apos;horoscope du jour par e-mail et chaque type de notification push (transit du jour,
              rappel de série, activité de vos amis, transit fort à venir) ne vous sont envoyés que si vous
              les avez activés vous-même : la case correspondante est décochée à l&apos;inscription et chaque
              notification push nécessite en plus l&apos;autorisation de votre navigateur.
            </p>
            <p className="mt-2">
              Vous pouvez retirer votre consentement à tout moment, gratuitement et sans justification :
              par le lien « Se désabonner » présent en bas de chaque e-mail (en un clic, sans connexion),
              depuis la page Abonnement de votre compte (un interrupteur par type d&apos;envoi), ou en
              révoquant l&apos;autorisation de notifications dans les réglages de votre navigateur. Le retrait
              prend effet immédiatement pour les envois suivants et ne remet pas en cause les envois faits
              auparavant. Il n&apos;a aucune conséquence sur le reste du service.
            </p>
          </div>

          <div>
            <h2 className="font-display text-xl text-foreground">Durées de conservation</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>Compte, profils et données de naissance : jusqu&apos;à la suppression du compte par vous, et au plus <strong className="text-foreground">3 ans après votre dernière connexion</strong>. Un e-mail vous prévient 30 jours avant la suppression ; il suffit de vous connecter pour conserver le compte. Un compte avec un abonnement en cours n&apos;est jamais supprimé pour inactivité.</li>
              <li>Suppression du compte : immédiate et irréversible pour le compte, les profils, les grimoires, l&apos;historique de lecture et vos préférences. Les sauvegardes techniques de la base de données sont écrasées automatiquement en 30 jours au plus.</li>
              <li>Grimoires et lectures rédigés par intelligence artificielle : conservés avec le profil concerné et supprimés avec lui.</li>
              <li>Événements d&apos;usage internes : 13 mois, puis suppression automatique.</li>
              <li>Abonnement aux notifications push : jusqu&apos;à leur désactivation, la révocation par votre navigateur ou la suppression du compte.</li>
              <li>Consentement à l&apos;horoscope du jour : jusqu&apos;à son retrait ou la suppression du compte.</li>
              <li>Cookie de session : 30 jours, renouvelé à chaque connexion ; supprimé à la déconnexion.</li>
              <li>Lien de réinitialisation du mot de passe : valable 1 heure, effacé au plus tard le lendemain de son expiration.</li>
              <li>Adresse IP utilisée contre les abus : gardée uniquement en mémoire, 1 heure au plus, jamais enregistrée en base.</li>
              <li>Pièces comptables liées aux paiements : 10 ans (article L123-22 du Code de commerce), conservées par Stripe ou Apple et dans la comptabilité de l&apos;entreprise.</li>
            </ul>
          </div>

          <div>
            <h2 className="font-display text-xl text-foreground">Sous-traitants</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>Vercel Inc. : hébergement de l&apos;application (États-Unis).</li>
              <li>Neon Inc. : hébergement de la base de données PostgreSQL, infrastructure exploitée dans l&apos;Union européenne.</li>
              <li>Stripe : traitement des paiements web.</li>
              <li>Apple : traitement des achats intégrés sur iOS.</li>
              <li>Resend : envoi des e-mails (réinitialisation du mot de passe, horoscope du jour, préavis d&apos;inactivité).</li>
              <li>Anthropic : rédaction des lectures d&apos;événements et des grimoires, à partir des seules positions astrologiques calculées, sans donnée d&apos;identification. Un grimoire est rédigé une fois puis conservé ; il n&apos;est pas régénéré à chaque consultation.</li>
              <li>LocationIQ (ou, à défaut, OpenStreetMap Nominatim) : conversion du lieu de naissance tapé en coordonnées géographiques.</li>
            </ul>
            <p className="mt-2">
              Certains de ces sous-traitants sont établis aux États-Unis. Ces transferts hors de l&apos;Union
              européenne sont encadrés par les clauses contractuelles types de la Commission européenne ou
              par le cadre de protection des données UE–États-Unis (Data Privacy Framework), selon le
              sous-traitant.
            </p>
          </div>

          <div>
            <h2 className="font-display text-xl text-foreground">Sécurité</h2>
            <p className="mt-2">
              Les mots de passe sont hachés avec bcrypt et ne sont jamais stockés ni transmis en clair. Les
              échanges entre votre navigateur et nos serveurs sont chiffrés (HTTPS/TLS). Le cookie de session
              est marqué <code>httpOnly</code> (inaccessible en JavaScript) et <code>secure</code> (transmis
              uniquement en HTTPS), afin de limiter les risques de vol de session.
            </p>
          </div>

          <div>
            <h2 className="font-display text-xl text-foreground">Cookies et traceurs</h2>
            <p className="mt-2">
              Astrologium utilise uniquement un cookie de session strictement nécessaire à
              l&apos;authentification. Aucun cookie publicitaire, aucun traceur de mesure d&apos;audience tiers
              n&apos;est déposé sur ce site.
            </p>
          </div>

          <div>
            <h2 className="font-display text-xl text-foreground">Vos droits</h2>
            <p className="mt-2">
              Vous disposez d&apos;un droit d&apos;accès, de rectification, d&apos;effacement, de limitation,
              de portabilité et d&apos;opposition, ainsi que du droit de retirer votre consentement à tout
              moment et de définir des directives sur le sort de vos données après votre décès. Vous pouvez
              exercer la plupart de ces droits directement depuis votre compte : modifier vos informations,
              supprimer un profil ou supprimer intégralement votre compte. Pour toute autre demande, écrivez
              à {LEGAL_IDENTITY.privacyEmail}.
            </p>
            <p className="mt-2">
              Vous pouvez aussi introduire une réclamation auprès de la Commission nationale de
              l&apos;informatique et des libertés (CNIL, www.cnil.fr) si vous estimez que le traitement de vos
              données n&apos;est pas conforme au RGPD.
            </p>
          </div>

          <div>
            <h2 className="font-display text-xl text-foreground">Mineurs</h2>
            <p className="mt-2">
              Astrologium ne s&apos;adresse pas spécifiquement aux mineurs de moins de 15 ans. Conformément au
              droit français, la création d&apos;un compte par un mineur de moins de 15 ans nécessite le
              consentement conjoint d&apos;un titulaire de l&apos;autorité parentale.
            </p>
          </div>
        </Card>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
