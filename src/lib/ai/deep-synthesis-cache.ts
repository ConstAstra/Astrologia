import { after } from "next/server";
import { prisma } from "@/lib/db";
import {
  narrateDeepSynthesis,
  narrateSynastryDeepSynthesis,
  narrateLifeMissionSynthesis,
  type DeepSynthesisContext,
  type DeepSynthesisResult,
  type SynastryDeepSynthesisContext,
  type LifeMissionSynthesisResult,
} from "./deep-synthesis";
import type { ChartFacts } from "@/lib/astro/interpretations/chart-facts";
import type { SynastryFacts } from "@/lib/astro/interpretations/synastry-facts";
import type { LunarNodeFacts } from "@/lib/astro/interpretations/lunar-node-facts";
import type { Locale } from "@/lib/astro/interpretations/compose";

export type DeepSynthesisType = "natal" | "synastry" | "composite" | "solarReturn" | "lifeMission";

export interface DeepSynthesisCacheKey {
  type: DeepSynthesisType;
  profileId: string;
  secondaryProfileId?: string | null;
  year?: number | null;
  /** Synastrie/composite uniquement : le ton du texte en dépend, doit faire partie de la clé de cache. */
  relationshipType?: string | null;
  locale: Locale;
}

// Les synthèses rédigées avant cette date suivaient les anciennes consignes
// (liste de placements avec degrés et dignités) : on les ignore pour qu'elles
// soient réécrites dans le style « réflexion psychologique ». À avancer à
// chaque refonte des consignes de deep-synthesis.ts.
/** Prénoms fictifs envoyés à Claude à la place des vrais libellés (synastrie). */
export const ANON_LABEL_A = "Alix";
export const ANON_LABEL_B = "Sacha";

// Traces d'une anonymisation mal remplacée : un texte qui en contient n'est
// ni mis en cache ni servi, la page affiche alors la version gabarit.
const ANONYMIZATION_LEAK = /placeholder|libellés? (?:fourni|donné)|\bPersonnes? [AB]\b|\bPersons? [AB]\b|\bAlix\b|\bSacha\b/i;

export function hasAnonymizationLeak(value: unknown): boolean {
  return ANONYMIZATION_LEAK.test(JSON.stringify(value));
}

export const SYNTHESIS_STYLE_SINCE = new Date("2026-12-27T13:30:00Z");

async function getCachedRow<T>(key: DeepSynthesisCacheKey): Promise<T | null> {
  const row = await prisma.deepSynthesis.findFirst({
    where: {
      type: key.type,
      profileId: key.profileId,
      secondaryProfileId: key.secondaryProfileId ?? null,
      year: key.year ?? null,
      relationshipType: key.relationshipType ?? null,
      locale: key.locale,
      generatedAt: { gte: SYNTHESIS_STYLE_SINCE },
    },
    orderBy: { generatedAt: "desc" },
  });
  if (!row) return null;
  try {
    const parsed = JSON.parse(row.contentJson) as T;
    return hasAnonymizationLeak(parsed) ? null : parsed;
  } catch {
    return null;
  }
}

async function saveRow<T>(key: DeepSynthesisCacheKey, result: T): Promise<void> {
  await prisma.deepSynthesis.create({
    data: {
      type: key.type,
      profileId: key.profileId,
      secondaryProfileId: key.secondaryProfileId ?? null,
      year: key.year ?? null,
      relationshipType: key.relationshipType ?? null,
      locale: key.locale,
      contentJson: JSON.stringify(result),
    },
  });
}

// Une synthèse prend une à deux minutes à rédiger. L'attendre pendant le
// rendu bloquait la page entière (et Vercel la coupait avant la fin, si bien
// que rien n'était jamais mis en cache et que chaque visite recommençait).
// On renvoie donc tout de suite le gabarit, et la rédaction se fait après la
// réponse, via after() ; la visite suivante sert la version rédigée depuis
// le cache. `inFlight` évite de lancer deux rédactions du même texte quand
// la page est rechargée pendant que la première tourne sur cette instance.
const inFlight = new Set<string>();

function cacheKeyString(key: DeepSynthesisCacheKey): string {
  return [key.type, key.profileId, key.secondaryProfileId ?? "", key.year ?? "", key.relationshipType ?? "", key.locale].join("|");
}

function generateInBackground<T>(key: DeepSynthesisCacheKey, generate: () => Promise<T | null>): void {
  if (!process.env.ANTHROPIC_API_KEY) return;
  const id = cacheKeyString(key);
  if (inFlight.has(id)) return;
  inFlight.add(id);
  after(async () => {
    try {
      // Une autre instance a pu finir entre-temps.
      if (await getCachedRow<T>(key)) return;
      const result = await generate();
      if (result && hasAnonymizationLeak(result)) console.error(`[ai] Synthèse rejetée (${key.type}) : libellés anonymes non remplacés.`);
      else if (result) await saveRow(key, result);
      else console.error(`[ai] Synthèse non générée (${key.type}) : réponse vide ou appel en échec.`);
    } catch (error) {
      console.error(`[ai] Échec de la synthèse (${key.type}) :`, error);
    } finally {
      inFlight.delete(id);
    }
  });
}

/** Vrai si le grimoire sera rédigé par Claude (clé configurée) : la page peut alors annoncer qu'il est en cours d'écriture. */
export function canNarrateDeepSynthesis(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

/** Vrai dès qu'une version rédigée est en cache pour cette clé (utilisé par /api/grimoire/status). */
export async function isDeepSynthesisReady(key: DeepSynthesisCacheKey): Promise<boolean> {
  return (await getCachedRow<object>(key)) !== null;
}

export async function getCachedDeepSynthesis(key: DeepSynthesisCacheKey): Promise<DeepSynthesisResult | null> {
  return getCachedRow<DeepSynthesisResult>(key);
}

/**
 * À appeler chaque fois que la date, l'heure, le lieu ou le fuseau d'un
 * profil changent (voir PUT /api/profiles/[id]) : une synthèse mise en
 * cache décrit le thème calculé à partir de l'ancienne naissance, elle
 * deviendrait fausse mais resterait servie indéfiniment sans cette purge.
 * Couvre aussi bien les synthèses où ce profil est le principal (thème
 * natal, révolution solaire, mission de vie) que secondaire (synastrie,
 * composite avec un autre profil).
 */
export async function invalidateDeepSynthesisForProfile(profileId: string): Promise<void> {
  await prisma.deepSynthesis.deleteMany({
    where: { OR: [{ profileId }, { secondaryProfileId: profileId }] },
  });
}

function substituteLabels(result: DeepSynthesisResult, replacements: [string, string][]): DeepSynthesisResult {
  const escape = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const apply = (text: string) =>
    replacements.reduce((acc, [from, to]) => acc.replace(new RegExp(`(?<![\\p{L}])${escape(from)}(?![\\p{L}])`, "gu"), to), text);
  return {
    general: apply(result.general),
    love: apply(result.love),
    money: apply(result.money),
    career: apply(result.career),
    spiritual: apply(result.spiritual),
  };
}

/**
 * Renvoie la synthèse profonde en cache si elle existe déjà (jamais
 * régénérée à chaque visite). Sinon, lance sa rédaction en arrière-plan
 * (voir generateInBackground) et renvoie null tout de suite : l'appelant
 * affiche alors son repli gabarit (composeChartDomains et consorts), et la
 * version rédigée apparaît à la visite suivante.
 */
export async function getOrGenerateDeepSynthesis(
  key: DeepSynthesisCacheKey,
  facts: ChartFacts,
  context: DeepSynthesisContext
): Promise<DeepSynthesisResult | null> {
  const cached = await getCachedDeepSynthesis(key);
  if (cached) return cached;

  generateInBackground(key, () => narrateDeepSynthesis(facts, context, key.locale));
  return null;
}

/**
 * Variante synastrie : `facts` doit avoir été construit avec des placeholders
 * anonymisés (voir buildSynastryFacts) — jamais un nom réel envoyé à l'API.
 * Une fois la synthèse reçue, remplace ces placeholders par les vrais
 * libellés de profil (`realLabelA`/`realLabelB`) avant mise en cache : le
 * texte stocké et affiché porte les vrais libellés, l'API n'en a jamais vu.
 */
export async function getOrGenerateSynastryDeepSynthesis(
  key: DeepSynthesisCacheKey,
  facts: SynastryFacts,
  context: SynastryDeepSynthesisContext,
  realLabelA: string,
  realLabelB: string
): Promise<DeepSynthesisResult | null> {
  const cached = await getCachedDeepSynthesis(key);
  if (cached) return cached;

  generateInBackground(key, async () => {
    const generated = await narrateSynastryDeepSynthesis(facts, context, key.locale);
    return generated
      ? substituteLabels(generated, [
          [facts.personA.label, realLabelA],
          [facts.personB.label, realLabelB],
        ])
      : null;
  });
  return null;
}

/**
 * Variante Mission de vie : clé de cache sans profil secondaire/année/type de
 * relation, une seule synthèse par profil et par langue, jamais régénérée.
 */
export async function getOrGenerateLifeMissionSynthesis(
  key: DeepSynthesisCacheKey,
  facts: LunarNodeFacts
): Promise<LifeMissionSynthesisResult | null> {
  const cached = await getCachedRow<LifeMissionSynthesisResult>(key);
  if (cached) return cached;

  generateInBackground(key, () => narrateLifeMissionSynthesis(facts, key.locale));
  return null;
}
