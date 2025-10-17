import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function POST(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
    try {
        const { slug } = await params;
        const body = await request.json();
        const { lineRepeatMultipliers, lineAnnotations, lineProgressions } = body;

        // Construir la ruta al archivo JSON
        const songsDirectory = path.join(process.cwd(), "src", "songs");
        const filePath = path.join(songsDirectory, `${slug}.json`);

        // Verificar que el archivo existe
        if (!fs.existsSync(filePath)) {
            return NextResponse.json({ error: "Song file not found" }, { status: 404 });
        }

        // Leer el archivo JSON actual
        const fileContent = fs.readFileSync(filePath, "utf-8");
        const songData = JSON.parse(fileContent);

        // Actualizar las duraciones, anotaciones y progresiones en el JSON
        if (songData.sections && Array.isArray(songData.sections)) {
            songData.sections.forEach((section: { id: string; lines?: Array<Record<string, unknown>> }) => {
                if (section.lines && Array.isArray(section.lines)) {
                    section.lines.forEach((line: Record<string, unknown>, index: number) => {
                        const key = `${section.id}-${index}`;

                        // Actualizar durationMultiplier si está presente
                        if (lineRepeatMultipliers && lineRepeatMultipliers[key]) {
                            line.durationMultiplier = lineRepeatMultipliers[key];
                        }

                        // Actualizar o eliminar annotation
                        if (lineAnnotations && key in lineAnnotations) {
                            if (lineAnnotations[key]) {
                                line.annotation = lineAnnotations[key];
                            } else {
                                delete line.annotation;
                            }
                        }

                        // Actualizar progresiones (guitar y bass)
                        if (lineProgressions && key in lineProgressions) {
                            const progression = lineProgressions[key];
                            if (progression.guitar !== undefined) {
                                if (progression.guitar) {
                                    line.guitar = progression.guitar;
                                } else {
                                    delete line.guitar;
                                }
                            }
                            if (progression.bass !== undefined) {
                                if (progression.bass) {
                                    line.bass = progression.bass;
                                } else {
                                    delete line.bass;
                                }
                            }
                        }
                    });
                }
            });
        }

        // Guardar el archivo actualizado
        fs.writeFileSync(filePath, JSON.stringify(songData, null, 2), "utf-8");

        return NextResponse.json({ success: true, message: "Song updated successfully" });
    } catch (error) {
        console.error("Error saving song:", error);
        return NextResponse.json({ error: "Failed to save song" }, { status: 500 });
    }
}
