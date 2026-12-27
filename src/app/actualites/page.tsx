import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Card, Eyebrow } from "@/components/ui/Card";
import { SkyNowSection } from "@/components/news/SkyNowSection";

export const metadata: Metadata = {
  title: "Actualités — Astrologium",
  description:
    "Le ciel du moment (rétrogrades en cours, prochaines lunaisons, éclipses, changements de signe) et le journal des nouveautés d'Astrologium.",
};

// La section "Le ciel du moment" est recalculée à chaque régénération.
export const revalidate = 3600;

const ENTRIES = [
  {
    date: "Décembre 2026",
    title: "Calendrier des moments porteurs",
    body: [
      "Nouvel outil dans votre espace : choisissez un type de projet (lancer quelque chose, signer, passer un entretien, déménager, faire une rencontre, clore un chapitre…) et le calendrier repère, sur cinq semaines, les jours qui réunissent plutôt des facteurs favorables et ceux qui réunissent plutôt de la friction.",
      "Chaque jour affiche le détail de ce qui le porte et de ce qui demande de l'attention, plutôt qu'une note opaque : ce sont des repères pour choisir entre plusieurs dates, pas des verdicts. La version ciel collectif (phase lunaire, rétrogrades) est ouverte à tous ; avec Premium, le calendrier tient aussi compte de vos transits personnels.",
      "Cette page affiche désormais le ciel du moment, recalculé toutes les heures.",
    ],
  },
  {
    date: "Octobre 2026",
    title: "Modifier un profil",
    body: [
      "Une heure de naissance retrouvée sur un acte, un lieu mal saisi : un profil se corrige maintenant sans être supprimé, et garde son historique, son avatar et son partage avec vos amis. Les lectures approfondies déjà générées pour ce profil sont recalculées à partir de la nouvelle naissance.",
      "Synastrie et thème composite indiquent clairement quand l'heure de naissance de l'une des deux personnes est inconnue, et ce qui n'est pas utilisé dans le calcul en conséquence.",
    ],
  },
  {
    date: "Septembre 2026",
    title: "Le thème astral sans compte",
    body: [
      "Le thème natal complet se calcule désormais sans créer de compte : roue, planètes, aspects, dominantes. Le compte ne sert plus qu'à le garder, et il reprend vos informations de naissance sans rien vous faire ressaisir.",
      "Deux nouveaux guides : l'astrocartographie, pour comprendre ce que disent vraiment les lignes de la carte, et les éléments et modalités, la grille qui organise les douze signes.",
    ],
  },
  {
    date: "Août 2026",
    title: "Lancement d'Astrologium",
    body: [
      "Astrologium ouvre ses portes. Le thème natal complet (planètes, maisons, aspects, Ascendant) est gratuit et illimité, sans carte bancaire.",
      "Les autres outils sont disponibles dès l'inscription : synastrie et thème composite pour explorer une relation à deux, mission de vie (lecture de l'axe des Nœuds lunaires), cartographie astrale (vos lignes planétaires sur la carte du monde), et un horoscope du jour calculé pour chaque signe, pas un texte générique.",
      "Le parrainage permet d'inviter vos proches et de créer leur thème pour lire une synastrie ou un composite ensemble.",
    ],
  },
];

export default function ActualitesPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <section className="mx-auto max-w-3xl px-6 pb-2 pt-16 text-center">
          <Eyebrow>Actualités</Eyebrow>
          <h1 className="font-display mt-4 text-4xl sm:text-5xl">Le ciel et le journal</h1>
          <p className="mt-5 text-muted">
            Ce qui se passe dans le ciel en ce moment, et ce qui change sur Astrologium au fil du temps.
          </p>
        </section>

        <SkyNowSection locale="fr" />

        <section className="mx-auto max-w-3xl px-6 pb-16 pt-4">
          <div className="text-center">
            <Eyebrow>Journal</Eyebrow>
            <h2 className="font-display mt-3 text-3xl">Les nouveautés d&apos;Astrologium</h2>
          </div>
          <div className="mt-8 space-y-6">
            {ENTRIES.map((entry) => (
              <Card key={entry.title} className="p-7">
                <p className="text-xs uppercase tracking-wide text-gold-strong">{entry.date}</p>
                <h3 className="font-display mt-2 text-2xl">{entry.title}</h3>
                <div className="mt-4 space-y-3 text-sm leading-relaxed text-muted">
                  {entry.body.map((paragraph, i) => (
                    <p key={i}>{paragraph}</p>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
