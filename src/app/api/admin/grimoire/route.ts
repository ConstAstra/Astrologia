import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminUser } from "@/lib/admin";
import { invalidateDeepSynthesisForProfile } from "@/lib/ai/deep-synthesis-cache";

const schema = z.object({ profileIds: z.array(z.string().min(1).max(64)).min(1).max(2) });

/**
 * Réservé aux comptes admin (ADMIN_EMAILS) : efface les grimoires en cache
 * des profils donnés, pour vérifier une mise à jour des consignes sans
 * attendre. Le grimoire est réécrit en arrière-plan à la visite suivante.
 */
export async function DELETE(request: Request) {
  const admin = await getAdminUser();
  if (!admin) return NextResponse.json({ error: "Introuvable." }, { status: 404 });

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Requête invalide." }, { status: 400 });

  for (const id of parsed.data.profileIds) await invalidateDeepSynthesisForProfile(id);
  return NextResponse.json({ ok: true });
}
