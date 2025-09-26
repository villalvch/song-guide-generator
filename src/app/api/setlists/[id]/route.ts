import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import type { SetListPayload } from "@/data/setList";
import { deleteSetList, getSetList, updateSetList } from "@/lib/setListStorage";

type RouteParams = { params: Promise<{ id: string }> };

function parsePayload(payload: unknown): SetListPayload | null {
    if (!payload || typeof payload !== "object") {
        return null;
    }

    const { name, songSlugs } = payload as Record<string, unknown>;
    if (!Array.isArray(songSlugs)) {
        return null;
    }

    return {
        name: typeof name === "string" ? name : "Untitled Set",
        songSlugs: songSlugs.filter((value): value is string => typeof value === "string"),
    };
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
    const { id } = await params;

    let payload: unknown;
    try {
        payload = await request.json();
    } catch {
        return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
    }

    const parsed = parsePayload(payload);
    if (!parsed) {
        return NextResponse.json({ error: "Set list payload requires an array of song slugs" }, { status: 400 });
    }

    try {
        const updated = await updateSetList(id, parsed);
        revalidatePath("/");
        return NextResponse.json(updated);
    } catch (error) {
        if (error instanceof Error && /not found/i.test(error.message)) {
            return NextResponse.json({ error: "Set list not found" }, { status: 404 });
        }
        console.error("Failed to update set list", error);
        return NextResponse.json({ error: "Unable to update set list" }, { status: 500 });
    }
}

export async function DELETE(_: NextRequest, { params }: RouteParams) {
    const { id } = await params;

    const existing = await getSetList(id);
    if (!existing) {
        return NextResponse.json({ error: "Set list not found" }, { status: 404 });
    }

    try {
        await deleteSetList(id);
        revalidatePath("/");
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Failed to delete set list", error);
        return NextResponse.json({ error: "Unable to delete set list" }, { status: 500 });
    }
}
