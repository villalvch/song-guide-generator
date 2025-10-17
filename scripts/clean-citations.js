#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

const songsDir = path.join(__dirname, "..", "src", "songs");
const files = fs.readdirSync(songsDir).filter((f) => f.endsWith(".json"));

console.log("🧹 Limpiando referencias de citas automáticas...\n");

let totalCleaned = 0;
let totalReferencesRemoved = 0;

files.forEach((file) => {
  const filePath = path.join(songsDir, file);
  let content = fs.readFileSync(filePath, "utf-8");
  const originalContent = content;

  // Contar cuántas referencias hay
  const matches = content.match(/\[oai_citation:\d+‡[^\]]+\]\([^)]+\)/g);
  const count = matches ? matches.length : 0;

  // Remover patrones de citas automáticas
  content = content.replace(/\s*\[oai_citation:\d+‡[^\]]+\]\([^)]+\)/g, "");

  if (content !== originalContent) {
    fs.writeFileSync(filePath, content, "utf-8");
    console.log(`✅ ${file}: ${count} referencia(s) removida(s)`);
    totalCleaned++;
    totalReferencesRemoved += count;
  }
});

console.log("\n" + "=".repeat(50));
console.log(`🎵 Archivos limpiados: ${totalCleaned}`);
console.log(`🗑️  Referencias removidas: ${totalReferencesRemoved}`);
console.log("✨ ¡Listo para ensayar sin distracciones!");
