## Song Guide Generator

This project renders a monochrome Material UI guide that maps complete song lyrics to guitar and bass progressions. Sections (intro, verse, chorus, instrumental, etc.) are grouped visually, and the layout keeps chords and bass lines aligned to each lyric line—even when the section is instrumental.

The app is built with Next.js 15 (App Router), TypeScript, and Material UI 6 on top of a black/white theme.

## Quick start

```bash
npm install
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to open the VillApps Tabula dashboard. From there you can build a set list with the creator panel and jump straight into any arrangement guide.

## Project structure

- `src/app/page.tsx` renders the VillApps Tabula home with the set list creator and chooser.
- `src/app/songs/[slug]/page.tsx` loads an individual song guide based on its slug.
- `src/components/SongGuide.tsx` contains the responsive UI that lays out sections, lyrics, chord progressions, bass lines, and annotations.
- `src/components/SetListCreator.tsx` provides the interactive set list builder UI.
- `src/data/song.ts` holds the shared TypeScript types that power validation/intellisense.
- `src/lib/songLibrary.ts` reads the JSON files in `src/songs` and surfaces metadata and guides.
- `src/songs/` contains JSON arrangements (e.g. `the-killers-mr-brightside.json`).
- `src/theme.ts` and `src/components/ThemeRegistry.tsx` configure the monochrome Material UI theme and Next.js cache integration.

## Authoring guides

The `SongGuide` component expects data shaped like:

```ts
type GuideLine = {
  lyric?: string; // omit for instrumental bars
  guitar: string; // chord progression shown on the guitar lane
  bass?: string; // optional bass line when it diverges from guitar
  annotation?: string; // extra notes ("Hold last chord", etc.)
  repeat?: string; // textual repeat marker (e.g. "x2")
};

type SongSection = {
  id: string;
  name: string;
  description?: string;
  lines: GuideLine[];
};

type SongGuide = {
  title: string;
  artist: string;
  album?: string;
  tempo?: number;
  key?: string;
  timeSignature?: string;
  sections: SongSection[];
};
```

To add a new arrangement, drop a JSON file in `src/songs` that follows the `SongGuide` shape (see the existing file for reference). The library is scanned automatically, so new files appear on the home page with no extra wiring.

Because the JSON is type-checked through `resolveJsonModule`, TypeScript will alert you if a required property is missing or mis-typed when you build.

Instrumental stretches are handled automatically—just omit the `lyric` and optionally supply an `annotation` to explain what's played.

## Scripts

- `npm run dev` – start the development server with Turbopack.
- `npm run build` – create a production build.
- `npm run start` – run a production build locally.
- `npm run lint` – check lint rules (Next.js + TypeScript).

## Deployment

Any platform that supports Next.js 15 will work. Build with `npm run build` and deploy the `.next` output (Vercel is the quickest path).
