import { after } from "next/server";
import { prisma } from "@/lib/db";
import {
  narrateDeepSynthesis,
  narrateSynastryDeepSynthesis,
  narrateLifeMissionSynthesis,
  takeLastSynthesisFailure,
  synthesisPromptVersion,
  type ChapterProgress,
  type DeepSynthesisContext,
  type DeepSynthesisResult,
  type SynastryDeepSynthesisContext,
  type LifeMissionSynthesisResult,
} from "./deep-synthesis";
import type { ChartFacts } from "@/lib/astro/interpretations/chart-facts";
import type { SynastryFacts } from "@/lib/astro/interpretations/synastry-facts";
import type { LunarNodeFacts } from "@/lib/astro/interpretations/lunar-node-facts";
import type { Locale } from "@/lib/astro/interpretations/compose";
import { trackEvent } from "@/lib/analytics";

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

// Prénoms fictifs épicènes, rangés selon que le français élide devant eux
// (« d'Alix ») ou non (« de Sacha »). Le prénom fictif choisi commence comme
// le vrai : « d'Alix » remplacé par « Constance » donnait « d'Constance ».
const ANON_VOWEL = ["Alix", "Eden", "Ariel"];
const ANON_CONSONANT = ["Sacha", "Morgan", "Noa"];

function elides(name: string): boolean {
  return /^[aeiouhàâäéèêëîïôöùûü]/i.test(name.trim());
}

/** Deux prénoms fictifs distincts qui s'élident comme les vrais prénoms. */
export function anonLabelsFor(realA: string, realB: string): [string, string] {
  // Jamais un vrai prénom comme prénom fictif : le remplacement final
  // mélangerait les deux personnes.
  const taken = new Set([realA.trim().toLowerCase(), realB.trim().toLowerCase()]);
  const free = (pool: string[]) => pool.filter((name) => !taken.has(name.toLowerCase()));
  const a = free(elides(realA) ? ANON_VOWEL : ANON_CONSONANT)[0];
  const b = free(elides(realB) ? ANON_VOWEL : ANON_CONSONANT).find((name) => name !== a)!;
  return [a, b];
}

// Traces d'une anonymisation mal remplacée : un texte qui en contient n'est
// ni mis en cache ni servi, la page affiche alors la version gabarit. Les
// prénoms fictifs n'y figurent pas : le remplacement les couvre tous, et un
// vrai profil peut très bien s'appeler Sacha (le texte serait alors rejeté
// en boucle, chaque tentative étant facturée).
const ANONYMIZATION_LEAK = /placeholder|libellés? (?:fourni|donné)|\bPersonnes? [AB]\b|\bPersons? [AB]\b/i;

export function hasAnonymizationLeak(value: unknown): boolean {
  return ANONYMIZATION_LEAK.test(JSON.stringify(value));
}

export const SYNTHESIS_STYLE_SINCE = new Date("2026-12-27T14:53:00Z");

// Refonte propre à un type de lecture : seuls ces grimoires sont réécrits
// (inutile de refaire payer les thèmes natals déjà conformes).
const STYLE_SINCE_BY_TYPE: Partial<Record<DeepSynthesisType, Date>> = {
  synastry: new Date("2026-12-27T15:42:00Z"),
};

async function getCachedRow<T>(key: DeepSynthesisCacheKey): Promise<T | null> {
  const row = await prisma.deepSynthesis.findFirst({
    where: {
      type: key.type,
      profileId: key.profileId,
      secondaryProfileId: key.secondaryProfileId ?? null,
      year: key.year ?? null,
      relationshipType: key.relationshipType ?? null,
      locale: key.locale,
      generatedAt: { gte: STYLE_SINCE_BY_TYPE[key.type] ?? SYNTHESIS_STYLE_SINCE },
    },
    orderBy: { generatedAt: "desc" },
  });
  if (!row) return null;
  try {
    const { _v, ...parsed } = JSON.parse(row.contentJson) as T & { _v?: string };
    // Écrit avec d'autres consignes : à réécrire.
    if (_v !== undefined && _v !== synthesisPromptVersion(key.type)) return null;
    return hasAnonymizationLeak(parsed) ? null : (parsed as T);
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
      contentJson: JSON.stringify({ ...result, _v: synthesisPromptVersion(key.type) }),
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

// Brouillon d'une rédaction en cours, rangé dans la même table sous le type
// « natal:draft » (jamais servi comme grimoire) :
// - verrou : `generatedAt` récent = une rédaction tourne déjà, sur cette
//   instance ou une autre. Sans lui, chaque rechargement de page sur une
//   autre instance relançait une rédaction complète, payée en double ;
// - chapitres déjà écrits : une tentative qui échoue sur un seul chapitre
//   ne jette plus les autres, la suivante ne rédige que ce qui manque.
const DRAFT_LOCK_MS = 6 * 60 * 1000;
const DRAFT_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

interface DraftContent {
  savedAt?: string;
  /** Version des consignes : des chapitres écrits avec d'autres consignes ne sont pas repris. */
  v?: string;
  chapters?: ChapterProgress["existing"];
}

function draftWhere(key: DeepSynthesisCacheKey) {
  return {
    type: `${key.type}:draft`,
    profileId: key.profileId,
    secondaryProfileId: key.secondaryProfileId ?? null,
    year: key.year ?? null,
    relationshipType: key.relationshipType ?? null,
    locale: key.locale,
  };
}

/** Prend le verrou de rédaction. Renvoie l'id du brouillon et ses chapitres, ou null si une rédaction tourne déjà. */
async function claimDraft(key: DeepSynthesisCacheKey): Promise<{ id: string; chapters: ChapterProgress["existing"] } | null> {
  const now = new Date();
  const draft = await prisma.deepSynthesis.findFirst({ where: draftWhere(key) });
  if (!draft) {
    const created = await prisma.deepSynthesis.create({ data: { ...draftWhere(key), contentJson: "{}", generatedAt: now } });
    return { id: created.id, chapters: {} };
  }
  const claimed = await prisma.deepSynthesis.updateMany({
    where: { id: draft.id, generatedAt: { lt: new Date(now.getTime() - DRAFT_LOCK_MS) } },
    data: { generatedAt: now },
  });
  if (claimed.count === 0) return null;
  try {
    const content = JSON.parse(draft.contentJson) as DraftContent;
    const fresh =
      content.v === synthesisPromptVersion(key.type) &&
      content.savedAt &&
      now.getTime() - new Date(content.savedAt).getTime() < DRAFT_MAX_AGE_MS;
    return { id: draft.id, chapters: fresh ? (content.chapters ?? {}) : {} };
  } catch {
    return { id: draft.id, chapters: {} };
  }
}

function generateInBackground<T>(key: DeepSynthesisCacheKey, generate: (progress: ChapterProgress) => Promise<T | null>): void {
  if (!process.env.ANTHROPIC_API_KEY) return;
  const id = cacheKeyString(key);
  if (inFlight.has(id)) return;
  inFlight.add(id);
  after(async () => {
    let draftId: string | null = null;
    try {
      // Une autre instance a pu finir entre-temps.
      if (await getCachedRow<T>(key)) return;
      const draft = await claimDraft(key);
      if (!draft) return;
      draftId = draft.id;
      const chapters = { ...draft.chapters };
      let writes = Promise.resolve();
      const progress: ChapterProgress = {
        existing: draft.chapters,
        onChapter: (chapter, text) => {
          chapters[chapter] = text;
          const contentJson = JSON.stringify({
            savedAt: new Date().toISOString(),
            v: synthesisPromptVersion(key.type),
            chapters,
          } satisfies DraftContent);
          writes = writes.then(() => prisma.deepSynthesis.update({ where: { id: draft.id }, data: { contentJson } }).then(() => undefined));
        },
      };
      const started = Date.now();
      const result = await generate(progress);
      await writes.catch(() => undefined);
      const seconds = Math.round((Date.now() - started) / 1000);
      if (result && hasAnonymizationLeak(result)) {
        console.error(`[ai] Synthèse rejetée (${key.type}) : libellés anonymes non remplacés.`);
        await trackEvent("grimoire_failed", null, { type: key.type, seconds, reason: "libellés anonymes non remplacés" });
      } else if (result) {
        await saveRow(key, result);
        await prisma.deepSynthesis.delete({ where: { id: draft.id } }).catch(() => undefined);
        draftId = null;
        await trackEvent("grimoire_generated", null, { type: key.type, seconds });
      } else {
        const reason = takeLastSynthesisFailure() ?? "réponse vide";
        console.error(`[ai] Synthèse non générée (${key.type}) après ${seconds} s : ${reason}`);
        await trackEvent("grimoire_failed", null, { type: key.type, seconds, reason });
      }
    } catch (error) {
      console.error(`[ai] Échec de la synthèse (${key.type}) :`, error);
      await trackEvent("grimoire_failed", null, { type: key.type, reason: error instanceof Error ? error.message : String(error) });
    } finally {
      inFlight.delete(id);
      // Échec : libère le verrou pour que la prochaine visite puisse reprendre
      // les chapitres manquants sans attendre 6 minutes.
      if (draftId) {
        await prisma.deepSynthesis
          .updateMany({ where: { id: draftId }, data: { generatedAt: new Date(0) } })
          .catch(() => undefined);
      }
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

  generateInBackground(key, (progress) => narrateDeepSynthesis(facts, context, key.locale, progress));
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

  generateInBackground(key, async (progress) => {
    const generated = await narrateSynastryDeepSynthesis(facts, context, key.locale, progress);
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
