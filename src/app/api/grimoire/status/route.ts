import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUserId } from "@/lib/auth/session";
import { isDeepSynthesisReady } from "@/lib/ai/deep-synthesis-cache";

const schema = z.object({
  type: z.enum(["natal", "synastry", "composite", "solarReturn", "lifeMission"]),
  profileId: z.string().min(1).max(64),
  secondaryProfileId: z.string().min(1).max(64).nullish(),
  year: z.number().int().nullish(),
  relationshipType: z.string().max(32).nullish(),
  locale: z.enum(["fr", "en"]),
});

/**
 * Indique si le grimoire rédigé par Claude est prêt (en cache). Interrogé
 * toutes les quelques secondes par GrimoireWriting tant que la page affiche
 * « en cours d'écriture ». Ne renvoie qu'un booléen, jamais le texte.
 */
export async function POST(request: Request) {
  if (!(await getCurrentUserId())) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  return NextResponse.json({ ready: await isDeepSynthesisReady(parsed.data) }, { headers: { "cache-control": "no-store" } });
}
