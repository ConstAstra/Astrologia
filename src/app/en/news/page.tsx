import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Card, Eyebrow } from "@/components/ui/Card";
import { SkyNowSection } from "@/components/news/SkyNowSection";

export const metadata: Metadata = {
  title: "News — Astrologium",
  description:
    "The sky right now (retrogrades in progress, next lunations, eclipses, sign changes) and the log of what's new at Astrologium.",
};

// The "sky right now" section is recalculated on every regeneration.
export const revalidate = 3600;

const ENTRIES = [
  {
    date: "December 2026",
    title: "Calendar of supportive days",
    body: [
      "A new tool in your space: pick a type of project (launching something, signing, a job interview, moving, meeting someone, closing a chapter…) and over five weeks the calendar spots the days that gather mostly supportive factors and those that gather mostly friction.",
      "Each day shows what helps and what needs care, rather than an opaque rating: these are pointers for choosing between several dates, not verdicts. The shared-sky version (Moon phase, retrogrades) is open to everyone; with Premium, the calendar also takes your personal transits into account.",
      "This page now also shows the sky right now, recalculated every hour.",
    ],
  },
  {
    date: "October 2026",
    title: "Edit a profile",
    body: [
      "A birth time found on a certificate, a mistyped place: a profile can now be corrected without being deleted, and keeps its history, its avatar and its sharing with your friends. In-depth readings already generated for that profile are recalculated from the new birth data.",
      "Synastry and composite charts now say clearly when one of the two people's birth time is unknown, and what is left out of the calculation as a result.",
    ],
  },
  {
    date: "September 2026",
    title: "Your natal chart, no account needed",
    body: [
      "The full natal chart can now be calculated without creating an account: wheel, planets, aspects, dominants. The account is only there to keep it, and it picks up your birth details without making you type them again.",
      "Two new guides: astrocartography, to understand what the lines on the map actually mean, and elements and modalities, the grid behind the twelve signs.",
    ],
  },
  {
    date: "August 2026",
    title: "Astrologium launches",
    body: [
      "Astrologium is live. The full natal chart (planets, houses, aspects, Ascendant) is free and unlimited, no card required.",
      "Every other tool is available right after signup: synastry and composite chart to explore a relationship between two people, life mission (a reading of the lunar Nodes axis), astrocartography (your planetary lines on the world map), and a daily horoscope that's actually calculated for every sign, not generic text.",
      "Referrals let you invite people close to you and build their chart to read a synastry or composite together.",
    ],
  },
];

export default function NewsEnPage() {
  return (
    <>
      <SiteHeader locale="en" />
      <main className="flex-1">
        <section className="mx-auto max-w-3xl px-6 pb-2 pt-16 text-center">
          <Eyebrow>News</Eyebrow>
          <h1 className="font-display mt-4 text-4xl sm:text-5xl">The sky and the log</h1>
          <p className="mt-5 text-muted">What&apos;s happening in the sky right now, and what&apos;s changing at Astrologium over time.</p>
        </section>

        <SkyNowSection locale="en" />

        <section className="mx-auto max-w-3xl px-6 pb-16 pt-4">
          <div className="text-center">
            <Eyebrow>Log</Eyebrow>
            <h2 className="font-display mt-3 text-3xl">What&apos;s new at Astrologium</h2>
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
      <SiteFooter locale="en" />
    </>
  );
}
