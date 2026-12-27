import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminUser } from "@/lib/admin";
import { prisma } from "@/lib/db";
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

/**
 * Réservé aux admins : les dernières rédactions de grimoire (réussies avec
 * leur durée, ou échouées avec la cause exacte renvoyée par l'API), pour
 * diagnostiquer sans ouvrir les journaux Vercel.
 */
export async function GET() {
  const admin = await getAdminUser();
  if (!admin) return NextResponse.json({ error: "Introuvable." }, { status: 404 });

  const events = await prisma.productEvent.findMany({
    where: { name: { in: ["grimoire_generated", "grimoire_failed"] } },
    orderBy: { createdAt: "desc" },
    take: 6,
    select: { name: true, createdAt: true, metadata: true },
  });
  return NextResponse.json(
    {
      attempts: events.map((e) => ({
        ok: e.name === "grimoire_generated",
        at: e.createdAt.toISOString(),
        ...(e.metadata as { type?: string; seconds?: number; reason?: string } | null),
      })),
    },
    { headers: { "cache-control": "no-store" } }
  );
}
