"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Locale = "fr" | "en";

const T = {
  fr: {
    label: "Admin",
    button: "Régénérer le grimoire",
    busy: "Effacement…",
    done: "Grimoire effacé. Claude le réécrit en arrière-plan : rechargez la page dans deux minutes environ.",
    error: "Échec de l'effacement. Vérifiez que ce compte figure dans ADMIN_EMAILS.",
  },
  en: {
    label: "Admin",
    button: "Regenerate grimoire",
    busy: "Clearing…",
    done: "Grimoire cleared. Claude is rewriting it in the background: reload the page in about two minutes.",
    error: "Could not clear it. Check that this account is listed in ADMIN_EMAILS.",
  },
};

/** Bouton visible des seuls comptes admin : efface le grimoire en cache pour le faire réécrire. */
export function AdminRegenerateGrimoire({ profileIds, locale = "fr" }: { profileIds: string[]; locale?: Locale }) {
  const t = T[locale];
  const router = useRouter();
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");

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
    </div>
  );
}
