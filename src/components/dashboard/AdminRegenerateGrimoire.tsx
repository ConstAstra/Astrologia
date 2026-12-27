"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Locale = "fr" | "en";

interface Attempt {
  ok: boolean;
  at: string;
  type?: string;
  seconds?: number;
  reason?: string;
}

const T = {
  fr: {
    label: "Admin",
    button: "Régénérer le grimoire",
    busy: "Effacement…",
    done: "Grimoire effacé. Claude le réécrit en arrière-plan : la page se met à jour toute seule.",
    error: "Échec de l'effacement. Vérifiez que ce compte figure dans ADMIN_EMAILS.",
    history: "Dernières rédactions (tous grimoires)",
    none: "Aucune rédaction enregistrée pour l'instant.",
    ok: (s: number) => `rédigé en ${s} s`,
    failed: "échec",
  },
  en: {
    label: "Admin",
    button: "Regenerate grimoire",
    busy: "Clearing…",
    done: "Grimoire cleared. Claude is rewriting it in the background: the page updates by itself.",
    error: "Could not clear it. Check that this account is listed in ADMIN_EMAILS.",
    history: "Latest write-ups (all grimoires)",
    none: "No write-up recorded yet.",
    ok: (s: number) => `written in ${s} s`,
    failed: "failed",
  },
};

/** Bouton visible des seuls comptes admin : efface le grimoire en cache pour le faire réécrire. */
export function AdminRegenerateGrimoire({ profileIds, locale = "fr" }: { profileIds: string[]; locale?: Locale }) {
  const t = T[locale];
  const router = useRouter();
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [attempts, setAttempts] = useState<Attempt[] | null>(null);

  const loadAttempts = useCallback(async () => {
    const res = await fetch("/api/admin/grimoire", { cache: "no-store" }).catch(() => null);
    if (res?.ok) setAttempts(((await res.json()) as { attempts: Attempt[] }).attempts);
  }, []);

  // Rafraîchi toutes les 20 s : on voit l'issue d'une rédaction sans recharger.
  useEffect(() => {
    const first = setTimeout(loadAttempts, 0);
    const timer = setInterval(loadAttempts, 20_000);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [loadAttempts]);

  async function regenerate() {
    setState("busy");
    const res = await fetch("/api/admin/grimoire", {
      method: "DELETE",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ profileIds }),
    }).catch(() => null);
    if (!res?.ok) return setState("error");
    setState("done");
    // Relance le rendu : la page affiche le gabarit et déclenche la réécriture.
    router.refresh();
  }

  return (
    <div className="mt-3 flex flex-wrap items-center gap-3 rounded-xl border border-dashed border-gold/40 px-4 py-3 text-xs text-muted">
      <span className="rounded-full bg-gold/15 px-2 py-0.5 font-semibold uppercase tracking-[0.14em] text-gold-strong">{t.label}</span>
      <button
        type="button"
        onClick={regenerate}
        disabled={state === "busy"}
        className="rounded-full border border-gold/50 px-3 py-1 font-medium text-foreground transition hover:bg-gold/10 disabled:opacity-60"
      >
        {state === "busy" ? t.busy : t.button}
      </button>
      {state === "done" && <span role="status">{t.done}</span>}
      {state === "error" && <span role="alert" className="text-terracotta">{t.error}</span>}
      {attempts && (
        <div className="w-full">
          <p className="mb-1 font-semibold text-foreground/80">{t.history}</p>
          {attempts.length === 0 ? (
            <p>{t.none}</p>
          ) : (
            <ul className="space-y-0.5">
              {attempts.map((a) => (
                <li key={a.at} className={a.ok ? "" : "text-terracotta"}>
                  {new Date(a.at).toLocaleString(locale === "en" ? "en-GB" : "fr-FR", { dateStyle: "short", timeStyle: "short" })}
                  {" · "}
                  {a.type}
                  {" · "}
                  {a.ok ? t.ok(a.seconds ?? 0) : `${t.failed}${a.seconds !== undefined ? ` (${a.seconds} s)` : ""} : ${a.reason ?? ""}`}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
