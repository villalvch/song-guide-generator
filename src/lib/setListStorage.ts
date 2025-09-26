import "server-only";

import { randomUUID } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import type { SetListPayload, SetListRecord, SetListStore } from "@/data/setList";

const SETLISTS_PATH = path.join(process.cwd(), "src", "data", "setlists.json");

async function readStore(): Promise<SetListStore> {
    try {
        const raw = await fs.readFile(SETLISTS_PATH, "utf-8");
        const parsed = JSON.parse(raw) as SetListStore;
        if (!parsed || !Array.isArray(parsed.setLists)) {
            return { setLists: [] };
        }
        return parsed;
    } catch (error) {
        const err = error as NodeJS.ErrnoException;
        if (err.code === "ENOENT") {
            await writeStore({ setLists: [] });
            return { setLists: [] };
        }
        throw error;
    }
}

async function writeStore(store: SetListStore): Promise<void> {
    const payload = `${JSON.stringify(store, null, 2)}\n`;
    await fs.writeFile(SETLISTS_PATH, payload, "utf-8");
}

function sanitizePayload(payload: SetListPayload): SetListPayload {
    return {
        name: payload.name.trim() || "Untitled Set",
        songSlugs: Array.isArray(payload.songSlugs) ? [...payload.songSlugs] : [],
    };
}

function sortSetLists(setLists: SetListRecord[]): SetListRecord[] {
    return [...setLists].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
}

export async function getSetLists(): Promise<SetListRecord[]> {
    const store = await readStore();
    return sortSetLists(store.setLists);
}

export async function getSetList(id: string): Promise<SetListRecord | undefined> {
    const store = await readStore();
    return store.setLists.find((setList) => setList.id === id);
}

export async function createSetList(payload: SetListPayload): Promise<SetListRecord> {
    const store = await readStore();
    const sanitized = sanitizePayload(payload);
    const record: SetListRecord = {
        id: randomUUID(),
        name: sanitized.name,
        songSlugs: sanitized.songSlugs,
        updatedAt: new Date().toISOString(),
    };

    const nextStore: SetListStore = {
        setLists: sortSetLists([...store.setLists, record]),
    };

    await writeStore(nextStore);
    return record;
}

export async function updateSetList(id: string, payload: SetListPayload): Promise<SetListRecord> {
    const store = await readStore();
    const index = store.setLists.findIndex((setList) => setList.id === id);

    if (index === -1) {
        throw new Error(`Set list ${id} not found`);
    }

    const sanitized = sanitizePayload(payload);
    const updated: SetListRecord = {
        ...store.setLists[index],
        name: sanitized.name,
        songSlugs: sanitized.songSlugs,
        updatedAt: new Date().toISOString(),
    };

    const nextSetLists = [...store.setLists];
    nextSetLists[index] = updated;

    await writeStore({ setLists: sortSetLists(nextSetLists) });
    return updated;
}

export async function deleteSetList(id: string): Promise<void> {
    const store = await readStore();
    const nextSetLists = store.setLists.filter((setList) => setList.id !== id);
    await writeStore({ setLists: nextSetLists });
}
