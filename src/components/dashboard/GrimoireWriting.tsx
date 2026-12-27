"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";

type Locale = "fr" | "en";

export interface GrimoireCacheKey {
  type: "natal" | "synastry" | "composite" | "solarReturn" | "lifeMission";
  profileId: string;
  secondaryProfileId?: string | null;
  year?: number | null;
  relationshipType?: string | null;
  locale: Locale;
}

const POLL_MS = 8000;
// Au-delà, la rédaction a échoué ou a été coupée : on cesse d'attendre et on
// propose la version de base (la prochaine visite relancera une rédaction).
const GIVE_UP_MS = 5 * 60 * 1000;

const T = {
  fr: {
    eyebrow: "Grimoire",
    writing: "Votre grimoire est en cours d'écriture",
    detail: "L'astrologue rédige une lecture complète de ce thème. Cela prend environ deux minutes, la page se mettra à jour toute seule.",
    peek: "Lire la version courte en attendant",
    hide: "Masquer la version courte",
    failed: "La rédaction prend plus de temps que prévu. Voici la version courte ; revenez un peu plus tard pour la lecture complète.",
    missionWriting: "La lecture complète de votre mission de vie est en cours d'écriture : la page se mettra à jour toute seule dans deux minutes environ. En attendant, voici la version courte.",
    missionFailed: "La lecture complète prend plus de temps que prévu : revenez un peu plus tard.",
  },
  en: {
    eyebrow: "Grimoire",
    writing: "Your grimoire is being written",
    detail: "The astrologer is writing a full reading of this chart. It takes about two minutes; the page will update by itself.",
    peek: "Read the short version meanwhile",
    hide: "Hide the short version",
    failed: "Writing is taking longer than expected. Here is the short version; come back a little later for the full reading.",
    missionWriting: "The full reading of your life mission is being written: the page will update by itself in about two minutes. Meanwhile, here is the short version.",
    missionFailed: "The full reading is taking longer than expected: come back a little later.",
  },
};

/** Interroge /api/grimoire/status jusqu'à ce que la version rédigée soit prête, puis recharge la page. */
function useGrimoireReady(cacheKey: GrimoireCacheKey, enabled: boolean): "waiting" | "failed" {
  const router = useRouter();
  const [state, setState] = useState<"waiting" | "failed">("waiting");
  const keyRef = useRef(JSON.stringify(cacheKey));

  useEffect(() => {
    if (!enabled) return;
    const started = Date.now();
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    async function check() {
      if (stopped) return;
      const res = await fetch("/api/grimoire/status", { method: "POST", headers: { "content-type": "application/json" }, body: keyRef.current }).catch(() => null);
      const data = res?.ok ? ((await res.json()) as { ready?: boolean }) : null;
      if (stopped) return;
      if (data?.ready) {
        router.refresh();
        return;
      }
      if (Date.now() - started > GIVE_UP_MS) {
        setState("failed");
        return;
      }
      timer = setTimeout(check, POLL_MS);
    }
    timer = setTimeout(check, POLL_MS);
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [enabled, router]);

  return state;
}

/**
 * Enveloppe du grimoire : tant que la version rédigée par Claude n'est pas
 * prête, affiche « en cours d'écriture » (la version courte reste lisible
 * sur demande) et recharge la page dès qu'elle l'est. Sinon, affiche le
 * grimoire tel quel.
 */
export function GrimoireWriting({
  pending,
  cacheKey,
  title,
  locale = "fr",
  children,
}: {
  pending: boolean;
  cacheKey: GrimoireCacheKey;
  title: string;
  locale?: Locale;
  children: ReactNode;
}) {
  const t = T[locale];
  const state = useGrimoireReady(cacheKey, pending);
  const [peek, setPeek] = useState(false);

  if (!pending) return <>{children}</>;
  if (state === "failed") {
    return (
      <div>
        <p role="status" className="mb-3 rounded-xl border border-gold/30 bg-gold/5 px-4 py-3 text-sm text-muted">
          {t.failed}
        </p>
        {children}
      </div>
    );
  }

  return (
    <div>
      <div role="status" aria-live="polite" className="grimoire-writing rounded-2xl border border-gold/30 px-6 py-10 text-center">
        <p className="text-[0.7rem] font-semibold uppercase tracking-[0.32em] text-gold-strong/90">{t.eyebrow}</p>
        <h2 className="mt-2 font-display text-3xl text-balance">{title}</h2>
        <div className="grimoire-writing-quill mx-auto mt-6" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <p className="mt-5 font-medium">{t.writing}</p>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted">{t.detail}</p>
        <button
          type="button"
          onClick={() => setPeek((v) => !v)}
          aria-expanded={peek}
          className="mt-5 rounded-full border border-gold/50 px-4 py-1.5 text-xs font-medium transition hover:bg-gold/10"
        >
          {peek ? t.hide : t.peek}
        </button>
      </div>
      {peek && <div className="mt-4">{children}</div>}
    </div>
  );
}

/** Variante courte (mission de vie) : un bandeau au-dessus des cartes, qui recharge la page une fois la lecture prête. */
export function GrimoireWritingNotice({ cacheKey, locale = "fr" }: { cacheKey: GrimoireCacheKey; locale?: Locale }) {
  const t = T[locale];
  const state = useGrimoireReady(cacheKey, true);
  return (
    <p role="status" aria-live="polite" className="rounded-xl border border-gold/30 bg-gold/5 px-4 py-3 text-sm text-muted">
      {state === "failed" ? t.missionFailed : t.missionWriting}
    </p>
  );
}
