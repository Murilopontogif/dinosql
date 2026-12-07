import { NextResponse } from "next/server";
import {
  createServerSession,
  getServerSession,
  markDinoAwakenedInServerSession,
  resetServerSession,
  setAllTagsInServerSession,
  unlockAllDinosAndFossilsInServerSession,
  unlockTagInServerSession,
} from "@/lib/supabase/serverState";
import { getFossilByTag } from "@/lib/dinosData";
import { DinoCode } from "@/types/dino.types";

const VALID_DINOS: DinoCode[] = ["TRIC", "SPIN", "PTER", "MOSA", "BRON"];

export const dynamic = "force-dynamic";

export async function GET() {
  const session = getServerSession();
  return NextResponse.json({ session });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    // Ações unificadas no mesmo endpoint para compartilhar instância em serverless (Vercel)
    if (body?.action === "scan") {
      const rawTag =
        typeof body?.tagUid === "string" ? body.tagUid.trim().toUpperCase() : "";
      const fossil = getFossilByTag(rawTag);
      if (!fossil) {
        return NextResponse.json(
          { error: "Código de tag NFC não reconhecido no catálogo DinoSQL." },
          { status: 400 }
        );
      }
      const { session, newlyUnlocked } = unlockTagInServerSession(fossil.tagUid);
      return NextResponse.json({
        session,
        fossil,
        newlyUnlocked,
      });
    }

    if (body?.action === "unlock_all") {
      const session = setAllTagsInServerSession(true);
      return NextResponse.json({ session, action: "unlock_all" });
    }

    if (body?.action === "unlock_all_dinos_test") {
      const session = unlockAllDinosAndFossilsInServerSession();
      return NextResponse.json({ session, action: "unlock_all_dinos_test" });
    }

    if (body?.action === "reset_fossils") {
      const session = setAllTagsInServerSession(false);
      return NextResponse.json({ session, action: "reset_fossils" });
    }

    if (body?.action === "awaken_dino") {
      const code = body?.dinoCode as DinoCode;
      const prevList: DinoCode[] = Array.isArray(body?.awakenedDinos)
        ? body.awakenedDinos.filter((c: DinoCode) => VALID_DINOS.includes(c))
        : [];
      if (VALID_DINOS.includes(code)) {
        const session = markDinoAwakenedInServerSession(code, prevList);
        return NextResponse.json({ session, action: "awaken_dino" });
      }
      return NextResponse.json({ error: "Dino inválido." }, { status: 400 });
    }

    const nome =
      typeof body?.nomePaleontologo === "string"
        ? body.nomePaleontologo.trim()
        : "";
    if (!nome || nome.length < 2) {
      return NextResponse.json(
        { error: "Digite um nome com pelo menos 2 letras para começar!" },
        { status: 400 }
      );
    }

    const companheiro: DinoCode = VALID_DINOS.includes(body?.companheiroDino)
      ? body.companheiroDino
      : "BRON";

    const session = createServerSession(nome, companheiro);
    return NextResponse.json({ session }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Não foi possível processar a requisição da sessão no momento." },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  resetServerSession();
  return NextResponse.json({ ok: true, reset: true });
}
