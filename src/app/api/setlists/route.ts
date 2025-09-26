import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import type { SetListPayload } from "@/data/setList";
import { createSetList, getSetLists } from "@/lib/setListStorage";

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

export async function GET() {
    const setLists = await getSetLists();
    return NextResponse.json({ setLists });
}

export async function POST(request: Request) {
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
        const record = await createSetList(parsed);
        revalidatePath("/");
        return NextResponse.json(record, { status: 201 });
    } catch (error) {
        console.error("Failed to create set list", error);
        return NextResponse.json({ error: "Unable to create set list" }, { status: 500 });
    }
}
