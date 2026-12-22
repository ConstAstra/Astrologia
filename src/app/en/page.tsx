import type { Metadata } from "next";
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

export const metadata: Metadata = {
  title: "Astrologium · Natal Chart, Synastry, Composite & Astrocartography",
  description:
    "Create your natal chart, synastry, composite chart and astrocartography. Precise calculations, method fully explained, in English.",
};

export const revalidate = 3600;

const TOOLS: HomeTool[] = [
  {
    title: "Natal chart",
    description:
      "Precise positions of the planets, houses and aspects at the exact moment of your birth, with a detailed reading sign by sign, house by house.",
    href: "/en/natal-chart",
    cta: "Try my full chart, no account needed",
    icon: SunIcon,
    glow: "#ef9a5c",
  },
  {
    title: "Synastry",
    description:
      "Overlay two charts to understand the dynamics of a couple or a relationship: cross-aspects, overlapping houses, strengths and friction points.",
    href: "/en/guides/synastrie-vs-composite",
    cta: "See how it works",
    icon: OverlapIcon,
    glow: "#e07aa9",
  },
  {
    title: "Composite chart",
    description:
      "The chart \"of the couple\" itself, calculated with the midpoint method, a third entity, beyond the two individuals.",
    href: "/en/guides/composite-vs-davison",
    cta: "See how it works",
    icon: MergeIcon,
    glow: "#8fcb9e",
  },
  {
    title: "Astrocartography",
    description:
      "Your planetary lines projected on a world map: where does your Sun shine, where does your Venus soften life, where does Saturn bring structure?",
    href: "/en/map",
    cta: "Try the interactive map, no account",
    icon: MapPinIcon,
    glow: "#8aa6d9",
  },
];

const ENGAGEMENTS = [
  {
    title: "Precise ephemerides",
    description: "Apparent geocentric planetary positions, accurate to within an arcsecond.",
    icon: OrbitIcon,
  },
  {
    title: "Transparent houses",
    description: "Placidus, whole sign, equal houses or Porphyry, you choose, we explain the difference.",
    icon: WheelIcon,
  },
  {
    title: "Honest limits",
    description: "Unknown birth time? We tell you, instead of inventing an Ascendant. See our method page.",
    icon: EyeIcon,
  },
];

export default function HomeEn() {
  const sky = computeLiveSky(new Date());
  return (
    <>
      <SiteHeader locale="en" />
      <main className="flex-1">
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-6 pb-16 pt-16 sm:pt-24 lg:grid-cols-[1.05fr_0.95fr] lg:gap-6">
          <div className="text-center lg:text-left">
            <Eyebrow>Western astrology</Eyebrow>
            <h1 className="font-display mx-auto mt-5 max-w-xl text-balance text-4xl font-semibold leading-[1.1] sm:text-5xl lg:mx-0">
              Discover <em className="hero-gradient-text not-italic">yourself and others</em> through astrology.
            </h1>
            <p className="mx-auto mt-5 max-w-lg text-balance text-xl text-foreground/90 lg:mx-0">
              Your chart, your relationships, your partnership, your places to live: each with its own reading.
            </p>
            <p className="mx-auto mt-4 max-w-lg text-balance text-base text-muted lg:mx-0">
              Every calculation, every house system, every orb is documented: you always know what you&apos;re
              reading and why.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4 lg:justify-start">
              <ButtonLink href="/en/natal-chart" size="lg" className="cta-glow">
                Create my natal chart
              </ButtonLink>
              <ButtonLink href="/en/method" variant="secondary" size="lg">
                Understand the method
              </ButtonLink>
            </div>
            <p className="mt-4 text-xs text-muted/70">Full natal chart, free and unlimited, no account or card required.</p>
          </div>
          <div className="mx-auto w-full max-w-[26rem] lg:max-w-md">
            <LiveSkyWheel initial={sky} labels={liveSkyLabels("en")} />
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-6 py-12">
          <ToolGrid tools={TOOLS} />
        </section>

        <Engagements eyebrow="Our commitment" heading="Rigor over showmanship" items={ENGAGEMENTS} />

        <FinalCta
          heading="Ready to see your sky?"
          body="The full natal chart is free. Synastry, composite and astrocartography unlock one at a time, or unlimited with Premium."
          primary={{ href: "/en/natal-chart", label: "Start for free" }}
          secondary={{ href: "/en/pricing", label: "See pricing" }}
        />
      </main>
      <SiteFooter locale="en" />
    </>
  );
}
