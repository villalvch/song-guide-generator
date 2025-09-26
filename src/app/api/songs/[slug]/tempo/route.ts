import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { updateSongTempo } from "@/lib/songLibrary";

type TempoRequestPayload = {
    tempo?: unknown;
};

type RouteContext = { params: Promise<{ slug: string }> };

export async function PATCH(request: NextRequest, { params }: RouteContext) {
    const { slug } = await params;

    let payload: TempoRequestPayload;
    try {
        payload = (await request.json()) as TempoRequestPayload;
    } catch {
        return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
    }

    const numericTempo = Number(payload.tempo);
    if (!Number.isFinite(numericTempo) || numericTempo <= 0) {
        return NextResponse.json({ error: "Tempo must be a positive number" }, { status: 400 });
    }

    try {
        const updatedGuide = await updateSongTempo(slug, numericTempo);
        revalidatePath(`/songs/${slug}`);
        return NextResponse.json({ slug, tempo: updatedGuide.tempo });
    } catch (error) {
        const err = error as NodeJS.ErrnoException;
        if (err.code === "ENOENT") {
            return NextResponse.json({ error: "Song not found" }, { status: 404 });
        }

        return NextResponse.json({ error: "Unable to update tempo" }, { status: 500 });
    }
}
