import { NextResponse } from "next/server";
import {
  createServerSession,
  getServerSession,
  resetServerSession,
} from "@/lib/supabase/serverState";
import { DinoCode } from "@/types/dino.types";

const VALID_DINOS: DinoCode[] = ["TRIC", "SPIN", "PTER", "MOSA", "BRON"];

export async function GET() {
  const session = getServerSession();
  return NextResponse.json({ session });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const nome = typeof body?.nomePaleontologo === "string" ? body.nomePaleontologo.trim() : "";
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
      { error: "Não foi possível iniciar a sessão no momento." },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  resetServerSession();
  return NextResponse.json({ ok: true, reset: true });
}
