import Link from "next/link";
import type { ComponentType } from "react";
import { Eyebrow } from "@/components/ui/Card";
import { ButtonLink } from "@/components/ui/Button";

// Blocs partagés par l'accueil français et anglais : la mise en page vit
// ici, les textes restent dans chaque page.

type Icon = ComponentType<{ className?: string }>;

export interface HomeTool {
  title: string;
  description: string;
  href: string;
  cta: string;
  icon: Icon;
  /** Teinte du halo propre à la carte. */
  glow: string;
}

export function ToolGrid({ tools }: { tools: HomeTool[] }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      {tools.map((tool) => (
        <Link
          key={tool.title}
          href={tool.href}
          style={{ ["--card-glow" as string]: tool.glow }}
          className="feature-card group flex flex-col rounded-2xl border border-border-soft bg-surface p-7 shadow-[inset_0_1px_0_0_#ffffff14,0_12px_32px_-20px_#00000080] backdrop-blur-sm"
        >
          <span
            className="flex h-12 w-12 items-center justify-center rounded-2xl border"
            style={{
              borderColor: `color-mix(in srgb, ${tool.glow} 40%, transparent)`,
              background: `color-mix(in srgb, ${tool.glow} 14%, transparent)`,
              color: tool.glow,
            }}
          >
            <tool.icon className="h-6 w-6" />
          </span>
          <h2 className="font-display mt-5 text-2xl">{tool.title}</h2>
          <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">{tool.description}</p>
          <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-gold-strong">
            {tool.cta}
            <span className="feature-arrow" aria-hidden="true">
              →
            </span>
          </span>
        </Link>
      ))}
    </div>
  );
}

export interface HomeEngagement {
  title: string;
  description: string;
  icon: Icon;
}

export function Engagements({ eyebrow, heading, items }: { eyebrow: string; heading: string; items: HomeEngagement[] }) {
  return (
    <section className="mx-auto max-w-5xl px-6 py-20 text-center">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className="font-display mt-4 text-balance text-3xl sm:text-4xl">{heading}</h2>
      <div className="mt-12 grid gap-8 text-left sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-border-soft">
        {items.map((item) => (
          <div key={item.title} className="sm:px-7 first:sm:pl-0 last:sm:pr-0">
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/35 bg-gold/10 text-gold-strong">
              <item.icon className="h-5 w-5" />
            </span>
            <p className="font-display mt-4 text-lg text-foreground">{item.title}</p>
            <p className="mt-2 text-sm leading-relaxed text-muted">{item.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/** Petite constellation décorative pour l'encart final. */
function Constellation({ className = "" }: { className?: string }) {
  const stars = [
    [12, 60],
    [48, 28],
    [90, 44],
    [128, 14],
    [160, 52],
    [196, 34],
  ];
  return (
    <svg viewBox="0 0 208 72" className={className} aria-hidden="true">
      <polyline
        points={stars.map(([x, y]) => `${x},${y}`).join(" ")}
        fill="none"
        stroke="var(--gold-strong)"
        strokeOpacity="0.55"
        strokeWidth="1"
        strokeDasharray="2 4"
      />
      {stars.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i % 2 === 0 ? 2.6 : 1.8} fill="var(--gold-strong)" className="twinkle" style={{ animationDelay: `${i * 0.4}s` }} />
      ))}
    </svg>
  );
}

export function FinalCta({
  heading,
  body,
  primary,
  secondary,
}: {
  heading: string;
  body: string;
  primary: { href: string; label: string };
  secondary: { href: string; label: string };
}) {
  return (
    <section className="mx-auto max-w-4xl px-6 pb-24 text-center">
      <div className="relative overflow-hidden rounded-3xl border border-gold/25 bg-surface px-6 py-12 shadow-[inset_0_1px_0_0_#ffffff1a,0_30px_60px_-30px_#00000099] backdrop-blur-sm sm:px-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 60% 80% at 50% 0%, color-mix(in srgb, var(--gold) 22%, transparent), transparent 70%), radial-gradient(ellipse 40% 60% at 100% 100%, color-mix(in srgb, var(--violet) 18%, transparent), transparent 70%)",
          }}
        />
        <div className="relative">
          <Constellation className="mx-auto h-12 w-auto" />
          <h2 className="font-display mt-5 text-balance text-3xl sm:text-4xl">{heading}</h2>
          <p className="mx-auto mt-4 max-w-md text-muted">{body}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <ButtonLink href={primary.href} size="lg">
              {primary.label}
            </ButtonLink>
            <ButtonLink href={secondary.href} variant="secondary" size="lg">
              {secondary.label}
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
