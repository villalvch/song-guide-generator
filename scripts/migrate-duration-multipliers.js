#!/usr/bin/env node

/**
 * Script para migrar duraciones a durationMultiplier
 *
 * Este script:
 * 1. Remueve "x2", "x3", etc. de lyric/guitar/bass
 * 2. Agrega campo durationMultiplier correspondiente
 * 3. Cuenta slashes (/) en lyrics y calcula durationMultiplier
 *
 * Reglas:
 * - Prioridad 1: Slashes (/) en la letra
 * - Prioridad 2: "xN" en lyric/guitar/bass
 * - NO sobrescribe durationMultiplier existentes
 */

const fs = require("fs");
const path = require("path");

const SONGS_DIR = path.join(__dirname, "..", "src", "songs");

// Contar slashes aislados en una cadena
function countSlashes(text) {
  if (!text) return 0;
  // Busca slashes aislados: al inicio, entre espacios, o al final
  const matches = text.match(/(?:^|\s)\/(?:\s|$)/g);
  return matches ? matches.length : 0;
}

// Extraer número de "x2", "x3", etc.
function extractMultiplier(text) {
  if (!text) return null;
  const match = text.match(/\s+x(\d+)/i);
  return match ? parseInt(match[1], 10) : null;
}

// Remover "x2", "x3", etc. de una cadena
function removeMultiplierPattern(text) {
  if (!text) return text;
  return text.replace(/\s+x\d+/gi, "").trim();
}

// Procesar una línea
function processLine(line) {
  // Si ya tiene durationMultiplier, no tocar
  if (line.durationMultiplier && line.durationMultiplier !== 1) {
    console.log(`  ⏭️  Ya tiene durationMultiplier: ${line.durationMultiplier}`);

    // Pero sí limpiar los "xN" del texto
    if (line.lyric) line.lyric = removeMultiplierPattern(line.lyric);
    if (line.guitar) line.guitar = removeMultiplierPattern(line.guitar);
    if (line.bass) line.bass = removeMultiplierPattern(line.bass);

    return line;
  }

  let multiplier = null;
  let source = null;

  // PRIORIDAD 1: Contar slashes en la letra
  const slashCount = countSlashes(line.lyric);
  if (slashCount > 0) {
    multiplier = slashCount + 1; // El texto inicial + los slashes
    source = `${slashCount} slashes`;
  }

  // PRIORIDAD 2: Buscar "xN" en lyric, guitar, bass
  if (!multiplier) {
    const lyricMult = extractMultiplier(line.lyric);
    const guitarMult = extractMultiplier(line.guitar);
    const bassMult = extractMultiplier(line.bass);

    if (lyricMult) {
      multiplier = lyricMult;
      source = `lyric x${lyricMult}`;
    } else if (guitarMult) {
      multiplier = guitarMult;
      source = `guitar x${guitarMult}`;
    } else if (bassMult) {
      multiplier = bassMult;
      source = `bass x${bassMult}`;
    }
  }

  // Limpiar los "xN" del texto
  if (line.lyric) line.lyric = removeMultiplierPattern(line.lyric);
  if (line.guitar) line.guitar = removeMultiplierPattern(line.guitar);
  if (line.bass) line.bass = removeMultiplierPattern(line.bass);

  // Agregar durationMultiplier si se calculó
  if (multiplier && multiplier > 1) {
    line.durationMultiplier = multiplier;
    console.log(`  ✅ Agregado durationMultiplier: ${multiplier} (${source})`);
  }

  return line;
}

// Procesar un archivo de canción
function processSongFile(filePath) {
  console.log(`\n📄 Procesando: ${path.basename(filePath)}`);

  const content = fs.readFileSync(filePath, "utf-8");
  const song = JSON.parse(content);

  let changeCount = 0;

  // Procesar cada sección
  song.sections.forEach((section, sectionIndex) => {
    if (!section.lines) return;

    section.lines.forEach((line, lineIndex) => {
      const originalLine = JSON.stringify(line);
      const processedLine = processLine(line);

      if (JSON.stringify(processedLine) !== originalLine) {
        changeCount++;
      }

      section.lines[lineIndex] = processedLine;
    });
  });

  // Guardar el archivo con formato bonito
  const updatedContent = JSON.stringify(song, null, 2);
  fs.writeFileSync(filePath, updatedContent, "utf-8");

  if (changeCount > 0) {
    console.log(`✨ ${changeCount} líneas modificadas`);
  } else {
    console.log(`✓ Sin cambios`);
  }

  return changeCount;
}

// Main
function main() {
  console.log("🎵 Migrando durationMultipliers en archivos de canciones\n");
  console.log("Reglas:");
  console.log("  1. Prioridad: slashes (/) en la letra");
  console.log('  2. Si no hay slashes, usar "xN" en lyric/guitar/bass');
  console.log("  3. NO sobrescribir durationMultiplier existentes\n");

  const files = fs
    .readdirSync(SONGS_DIR)
    .filter((file) => file.endsWith(".json"))
    .map((file) => path.join(SONGS_DIR, file));

  console.log(`📁 Encontrados ${files.length} archivos JSON\n`);

  let totalChanges = 0;

  files.forEach((filePath) => {
    try {
      const changes = processSongFile(filePath);
      totalChanges += changes;
    } catch (error) {
      console.error(`❌ Error procesando ${path.basename(filePath)}:`, error.message);
    }
  });

  console.log(`\n${"=".repeat(50)}`);
  console.log(`✨ Migración completada`);
  console.log(`📊 Total de líneas modificadas: ${totalChanges}`);
  console.log(`📁 Archivos procesados: ${files.length}`);
}

main();
