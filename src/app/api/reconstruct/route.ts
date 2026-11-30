import { NextResponse } from "next/server";
import { getServerSession, markDinoAwakenedInServerSession } from "@/lib/supabase/serverState";
import { DinoCode } from "@/types/dino.types";
import { DINOS_CATALOG, getDinoFossils } from "@/lib/dinosData";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const dinoCode = body?.dinoCode as DinoCode;

    if (!dinoCode || !DINOS_CATALOG[dinoCode]) {
      return NextResponse.json({ error: "Dinossauro inválido." }, { status: 400 });
    }

    const session = getServerSession();
    const unlockedTags: string[] = Array.isArray(body?.unlockedTags)
      ? body.unlockedTags
      : session?.unlockedTags ?? [];

    const required = getDinoFossils(dinoCode);
    const missing = required.filter((f) => !unlockedTags.includes(f.tagUid));

    if (missing.length > 0) {
      return NextResponse.json(
        {
          success: false,
          missing: missing.map((m) => m.tipoParte),
          error: "Ainda faltam fósseis desbloqueados para completar a junção.",
        },
        { status: 422 }
      );
    }

    const updated = markDinoAwakenedInServerSession(dinoCode);
    return NextResponse.json({
      success: true,
      dino: DINOS_CATALOG[dinoCode],
      session: updated,
    });
  } catch {
    return NextResponse.json(
      { error: "Erro ao validar a reconstrução paleontológica." },
      { status: 500 }
    );
  }
}
