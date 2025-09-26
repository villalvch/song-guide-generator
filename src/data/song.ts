export type GuideLine = {
    lyric?: string;
    guitar: string;
    bass?: string;
    annotation?: string;
    repeat?: string;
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
