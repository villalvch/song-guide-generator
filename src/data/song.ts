export type GuideLine = {
    lyric?: string;
    guitar: string;
    bass?: string;
    annotation?: string;
    repeat?: string;
    timestamp?: string; // Optional timestamp in format "mm:ss.xx" or milliseconds for precise karaoke timing
    duration?: number; // Optional duration in milliseconds for precise karaoke timing
    durationMultiplier?: number; // Manual duration multiplier (1x, 2x, 3x, etc.) saved in JSON
};

export type SongSection = {
    id: string;
    name: string;
    description?: string;
    lines?: GuideLine[]; // Some sections can be summary-only (no lines)
};

export type SongGuide = {
    title: string;
    artist: string;
    album?: string;
    tempo?: number;
    key?: string;
    timeSignature?: string;
    sections: SongSection[];
};

export type SongLibraryEntry = {
    slug: string;
    guide: SongGuide;
    previous?: SongSummary;
    next?: SongSummary;
};

export type SongSummary = {
    slug: string;
    title: string;
    artist: string;
    album?: string;
};
