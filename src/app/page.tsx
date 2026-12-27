import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Eyebrow } from "@/components/ui/Card";
import { ButtonLink } from "@/components/ui/Button";
import { LiveSkyWheel } from "@/components/sky/LiveSkyWheel";
import { Engagements, FinalCta, ToolGrid } from "@/components/home/HomeSections";
import type { HomeTool } from "@/components/home/HomeSections";
import { computeLiveSky } from "@/lib/astro/live-sky";
import { liveSkyLabels } from "@/lib/astro/live-sky-labels";
import { SunIcon, OverlapIcon, MergeIcon, MapPinIcon, OrbitIcon, WheelIcon, EyeIcon } from "@/components/icons/FeatureIcons";

// Le ciel affiché dans le hero est recalculé à chaque régénération (puis
// recalé sur l'heure du visiteur dans le navigateur).
export const revalidate = 3600;

const TOOLS: HomeTool[] = [
  {
    title: "Thème astral",
    description:
      "Positions précises des planètes, des maisons et des aspects au moment exact de votre naissance, avec une lecture détaillée signe par signe, maison par maison.",
    href: "/theme-astral",
    cta: "Essayer mon thème complet, sans compte",
    icon: SunIcon,
    glow: "#ef9a5c",
  },
  {
    title: "Synastrie",
    description:
      "Superposez deux thèmes pour comprendre la dynamique d'un couple ou d'une relation : aspects croisés, maisons superposées, forces et frictions.",
    href: "/guides/synastrie-vs-composite",
    cta: "Comprendre comment ça marche",
    icon: OverlapIcon,
    glow: "#e07aa9",
  },
  {
    title: "Thème composite",
    description:
      "Le thème \"du couple\" lui-même, calculé par la méthode des points médians, une troisième entité, au-delà des deux personnes.",
    href: "/guides/composite-vs-davison",
    cta: "Comprendre comment ça marche",
    icon: MergeIcon,
    glow: "#8fcb9e",
  },
  {
    title: "Cartographie astrologique",
    description:
      "Vos lignes planétaires projetées sur une carte du monde : où votre Soleil brille-t-il, où votre Vénus adoucit-elle la vie, où Saturne structure-t-il ?",
    href: "/carte",
    cta: "Essayer la carte interactive, sans compte",
    icon: MapPinIcon,
    glow: "#8aa6d9",
  },
];

const ENGAGEMENTS = [
  {
    title: "Éphémérides précises",
    description: "Positions planétaires géocentriques apparentes, précision de l'ordre de la seconde d'arc.",
    icon: OrbitIcon,
  },
  {
    title: "Maisons transparentes",
    description: "Placidus, signes entiers, maisons égales ou Porphyre, vous choisissez, on vous explique la différence.",
    icon: WheelIcon,
  },
  {
    title: "Limites assumées",
    description: "Heure inconnue ? On vous le dit plutôt que d'inventer un Ascendant. Voir la page méthode.",
    icon: EyeIcon,
  },
];

export default function Home() {
  const sky = computeLiveSky(new Date());
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-6 pb-16 pt-14 sm:pt-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
          <div className="text-center lg:text-left">
            <Eyebrow>Astrologie occidentale</Eyebrow>
            <h1 className="font-display mx-auto mt-5 max-w-xl text-balance text-4xl font-semibold leading-[1.08] sm:text-5xl lg:mx-0">
              Partez à la découverte de <em className="hero-gradient-text not-italic">vous-même et des autres</em>
              {" "}grâce à l&apos;astrologie.
            </h1>
            <p className="mx-auto mt-6 max-w-lg text-balance text-xl text-foreground/90 lg:mx-0">
              Votre thème, vos relations, votre couple, vos lieux de vie : à chacun sa lecture.
            </p>
            <p className="mx-auto mt-4 max-w-lg text-balance text-base text-muted lg:mx-0">
              Chaque calcul, chaque système de maisons, chaque orbe est documenté : vous savez toujours ce que
              vous lisez et pourquoi.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4 lg:justify-start">
              <ButtonLink href="/theme-astral" size="lg" className="cta-glow">
                Créer mon thème astral
              </ButtonLink>
              <ButtonLink href="/methode" variant="secondary" size="lg">
                Comprendre la méthode
              </ButtonLink>
            </div>
            <p className="mt-4 text-xs text-muted/80">Thème natal complet, gratuit et illimité, sans compte ni carte bancaire.</p>
          </div>
          <div className="mx-auto w-full max-w-[26rem] lg:max-w-md">
            <LiveSkyWheel initial={sky} labels={liveSkyLabels("fr")} />
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-6 py-12">
          <ToolGrid tools={TOOLS} />
        </section>

        <Engagements eyebrow="Notre engagement" heading="La rigueur plutôt que le spectacle" items={ENGAGEMENTS} />

        <FinalCta
          heading="Prêt(e) à voir votre ciel ?"
          body="Le thème natal complet est gratuit. La synastrie, le composite et la cartographie se débloquent à l'unité ou en illimité avec Premium."
          primary={{ href: "/theme-astral", label: "Commencer gratuitement" }}
          secondary={{ href: "/tarifs", label: "Voir les tarifs" }}
        />
      </main>
      <SiteFooter />
    </>
  );
}
