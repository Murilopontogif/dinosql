import { NextResponse } from "next/server";
import {
  setAllTagsInServerSession,
  unlockTagInServerSession,
} from "@/lib/supabase/serverState";
import { getFossilByTag } from "@/lib/dinosData";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    if (body?.action === "unlock_all") {
      const session = setAllTagsInServerSession(true);
      return NextResponse.json({ session, action: "unlock_all" });
    }

    if (body?.action === "reset_fossils") {
      const session = setAllTagsInServerSession(false);
      return NextResponse.json({ session, action: "reset_fossils" });
    }

    const rawTag = typeof body?.tagUid === "string" ? body.tagUid.trim().toUpperCase() : "";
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
  } catch {
    return NextResponse.json(
      { error: "Falha ao processar leitura da tag NFC." },
      { status: 500 }
    );
  }
}
