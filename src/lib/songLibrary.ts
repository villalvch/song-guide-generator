import "server-only";

import { promises as fs } from "fs";
import path from "path";
import type { SongGuide, SongLibraryEntry, SongSummary } from "@/data/song";

const SONGS_DIRECTORY = path.join(process.cwd(), "src", "songs");

async function readSongFile(slug: string): Promise<SongGuide> {
    const filePath = path.join(SONGS_DIRECTORY, `${slug}.json`);
    const file = await fs.readFile(filePath, "utf-8");
    const parsed = JSON.parse(file) as SongGuide;
    return parsed;
}

export async function getSongSummaries(): Promise<SongSummary[]> {
    const entries = await fs.readdir(SONGS_DIRECTORY, { withFileTypes: true });
    const summaries: SongSummary[] = [];

    for (const entry of entries) {
        if (!entry.isFile() || !entry.name.endsWith(".json")) {
            continue;
        }

        const slug = entry.name.replace(/\.json$/, "");
        const guide = await readSongFile(slug);
        summaries.push({
            slug,
            title: guide.title,
            artist: guide.artist,
            album: guide.album,
        });
    }

    summaries.sort((a, b) => a.title.localeCompare(b.title, undefined, { sensitivity: "base" }));
    return summaries;
}

export async function getSongGuide(slug: string): Promise<SongLibraryEntry> {
    const summaries = await getSongSummaries();
    const index = summaries.findIndex((song) => song.slug === slug);

    if (index === -1) {
        throw new Error(`Song ${slug} not found`);
    }

    const guide = await readSongFile(slug);

    return {
        slug,
        guide,
        previous: index > 0 ? summaries[index - 1] : undefined,
        next: index < summaries.length - 1 ? summaries[index + 1] : undefined,
    };
}

export async function updateSongTempo(slug: string, tempo: number): Promise<SongGuide> {
    if (!Number.isFinite(tempo) || tempo <= 0) {
        throw new Error("Tempo must be a positive number");
    }

    const filePath = path.join(SONGS_DIRECTORY, `${slug}.json`);
    const guide = await readSongFile(slug);
    const updatedGuide: SongGuide = {
        ...guide,
        tempo: Math.round(tempo),
    };


    await fs.writeFile(filePath, `${JSON.stringify(updatedGuide, null, 2)}\n`);

    return updatedGuide;
}

export async function getAllSongs(): Promise<SongLibraryEntry[]> {
    const summaries = await getSongSummaries();
    const songs: SongLibraryEntry[] = [];

    for (const summary of summaries) {
        const guide = await readSongFile(summary.slug);
        songs.push({ slug: summary.slug, guide });
    }

    return songs;
}

export type { SongSummary } from "@/data/song";
