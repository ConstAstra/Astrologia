// Emblèmes dessinés à la main pour les cinq chapitres du grimoire : traits
// fins dorés qui se tracent à l'ouverture du chapitre (pathLength=1, voir
// .grimoire-emblem dans globals.css). Purement décoratifs.

export type GrimoireChapter = "general" | "love" | "money" | "career" | "spiritual";

const COMMON = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.4,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  pathLength: 1,
};

function Rays({ r1, r2, count, offset = 0 }: { r1: number; r2: number; count: number; offset?: number }) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const a = ((i * 360) / count + offset) * (Math.PI / 180);
        return (
          <line
            key={i}
            x1={40 + r1 * Math.cos(a)}
            y1={40 + r1 * Math.sin(a)}
            x2={40 + r2 * Math.cos(a)}
            y2={40 + r2 * Math.sin(a)}
            {...COMMON}
            strokeWidth={i % 2 === 0 ? 1.4 : 0.9}
          />
        );
      })}
    </>
  );
}

export function GrimoireEmblem({ chapter, className = "" }: { chapter: GrimoireChapter; className?: string }) {
  return (
    <svg viewBox="0 0 80 80" className={`grimoire-emblem ${className}`} aria-hidden="true" focusable="false">
      <circle cx="40" cy="40" r="37" {...COMMON} strokeWidth={0.8} opacity={0.5} />
      {chapter === "general" && (
        <>
          <circle cx="40" cy="40" r="11" {...COMMON} />
          <circle cx="40" cy="40" r="2.6" fill="currentColor" />
          <Rays r1={16} r2={27} count={16} />
          <circle cx="40" cy="40" r="31" {...COMMON} strokeWidth={0.8} strokeDasharray="0.02 0.03" />
        </>
      )}
      {chapter === "love" && (
        <>
          <circle cx="32" cy="40" r="15" {...COMMON} />
          <circle cx="48" cy="40" r="15" {...COMMON} />
          <path d="M40 31.5 L42 38 L48.5 40 L42 42 L40 48.5 L38 42 L31.5 40 L38 38 Z" {...COMMON} strokeWidth={1} />
          <path d="M20 22 q4 -6 8 0 M52 22 q4 -6 8 0" {...COMMON} strokeWidth={0.9} opacity={0.7} />
        </>
      )}
      {chapter === "money" && (
        <>
          <path d="M40 14 L58 30 L40 66 L22 30 Z" {...COMMON} />
          <path d="M22 30 H58 M31 30 L40 14 L49 30 M31 30 L40 66 L49 30" {...COMMON} strokeWidth={0.9} />
          <path d="M14 20 v6 M11 23 h6 M66 52 v6 M63 55 h6" {...COMMON} strokeWidth={0.9} />
        </>
      )}
      {chapter === "career" && (
        <>
          <path d="M12 60 L32 30 L40 40 L50 22 L68 60 Z" {...COMMON} />
          <path d="M44 33 L50 22 L56 33" {...COMMON} strokeWidth={0.9} />
          <path d="M50 22 V10 L58 13 L50 16" {...COMMON} strokeWidth={1.1} />
          <path d="M22 60 q10 -8 18 -2 t20 -4" {...COMMON} strokeWidth={0.9} strokeDasharray="0.03 0.03" />
        </>
      )}
      {chapter === "spiritual" && (
        <>
          <path d="M46 16 A24 24 0 1 0 46 64 A19 19 0 1 1 46 16 Z" {...COMMON} />
          <path d="M57 24 l1.6 4 4 1.6 -4 1.6 -1.6 4 -1.6 -4 -4 -1.6 4 -1.6 Z" {...COMMON} strokeWidth={1} />
          <path d="M60 46 l1 2.5 2.5 1 -2.5 1 -1 2.5 -1 -2.5 -2.5 -1 2.5 -1 Z" {...COMMON} strokeWidth={0.9} />
          <circle cx="52" cy="57" r="1.2" fill="currentColor" />
        </>
      )}
    </svg>
  );
}

/** Filet ornemental : trait, losange, trait. */
export function GrimoireDivider({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 14" className={className} aria-hidden="true" focusable="false">
      <line x1="0" y1="7" x2="102" y2="7" stroke="currentColor" strokeWidth="0.8" opacity="0.6" />
      <path d="M112 7 L120 1 L128 7 L120 13 Z" fill="none" stroke="currentColor" strokeWidth="1" />
      <circle cx="120" cy="7" r="1.6" fill="currentColor" />
      <circle cx="106" cy="7" r="1" fill="currentColor" />
      <circle cx="134" cy="7" r="1" fill="currentColor" />
      <line x1="138" y1="7" x2="240" y2="7" stroke="currentColor" strokeWidth="0.8" opacity="0.6" />
    </svg>
  );
}

/** Coin ornemental doré pour le cadre du livre (à faire pivoter pour les quatre coins). */
export function GrimoireCorner({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true" focusable="false">
      <path d="M2 38 V10 Q2 2 10 2 H38" fill="none" stroke="currentColor" strokeWidth="1.1" />
      <path d="M7 38 V14 Q7 7 14 7 H38" fill="none" stroke="currentColor" strokeWidth="0.6" opacity="0.6" />
      <circle cx="10" cy="10" r="2.2" fill="currentColor" />
      <path d="M16 12 q4 -6 10 -4 M12 16 q-6 4 -4 10" fill="none" stroke="currentColor" strokeWidth="0.7" opacity="0.8" />
    </svg>
  );
}
