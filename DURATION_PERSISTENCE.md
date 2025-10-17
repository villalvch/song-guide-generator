# Persistencia de Multiplicadores de Duración

## ¿Qué es esto?

Ahora los cambios que hagas en los multiplicadores de duración (1x, 2x, 3x, 4x, 6x, 8x) se **guardan automáticamente** en el archivo JSON de la canción.

## Cómo Funciona

### 1. Editar Duración

- Haz clic en cualquier botón (1x, 2x, 3x, etc.) en una línea de letra
- El cambio se aplica inmediatamente al auto-scroll
- Se guarda automáticamente en el archivo JSON

### 2. Persistencia

- Los cambios se guardan en `src/songs/[nombre-cancion].json`
- Se agregan como campo `durationMultiplier` en cada línea
- Los cambios persisten entre sesiones y recargas

### 3. Feedback Visual

- Aparece un mensaje en la parte inferior:
  - ✅ "Duration saved successfully" (verde) - guardado exitoso
  - ❌ "Failed to save duration changes" (rojo) - error al guardar

## Estructura JSON

### Antes (sin multiplicador personalizado)

```json
{
  "lyric": "Coming out of my cage",
  "guitar": "| C#m | E | G#m | B |"
}
```

### Después (con multiplicador x4)

```json
{
  "lyric": "Coming out of my cage",
  "guitar": "| C#m | E | G#m | B |",
  "durationMultiplier": 4
}
```

## Prioridad de Cálculo

El sistema usa este orden de prioridad para calcular la duración:

1. **`durationMultiplier`** (campo en JSON) - **MÁXIMA PRIORIDAD**
2. Slashes en la lírica (ej: `"Na na na / / / /"`)
3. Valor por defecto: 1x

### Ejemplo:

```json
{
  "lyric": "Na na na / / /",
  "guitar": "| A | A | A | A |",
  "durationMultiplier": 6
}
```

- Sin `durationMultiplier`: Se calcula 4x (3 slashes + 1)
- Con `durationMultiplier: 6`: Se usa **6x** (ignora los slashes)

## Casos de Uso

### 1. Ajuste Fino

```json
// Canción tiene una pausa larga que no está en los slashes
{
  "lyric": "Wait for it",
  "guitar": "| Am | Am |",
  "durationMultiplier": 8 // ← Ajuste manual para pausa
}
```

### 2. Override de Slashes

```json
// Los slashes no representan exactamente la duración
{
  "lyric": "Yeah / / /",
  "guitar": "| G | D | Em | C |",
  "durationMultiplier": 6 // ← Sobreescribe el cálculo de slashes (4x)
}
```

### 3. Instrumental Extendido

```json
{
  "lyric": null, // Instrumental
  "guitar": "| C | G | Am | F |",
  "durationMultiplier": 4 // ← Se repite 4 veces
}
```

## API Endpoint

### POST `/api/songs/[slug]/save`

Guarda los multiplicadores en el archivo JSON.

**Request Body:**

```json
{
  "lineRepeatMultipliers": {
    "verse-1-0": 2,
    "verse-1-1": 4,
    "chorus-0": 8
  }
}
```

**Response (éxito):**

```json
{
  "success": true,
  "message": "Song updated successfully"
}
```

**Response (error):**

```json
{
  "error": "Song file not found"
}
```

## Notas Técnicas

### Guardado Automático

- Se ejecuta cada vez que cambias un multiplicador
- No hay botón "Guardar" - es automático
- Usa debouncing interno para evitar múltiples guardados

### Carga Automática

- Al abrir una canción, se cargan los `durationMultiplier` del JSON
- Los botones muestran el valor guardado automáticamente
- Si no hay `durationMultiplier`, calcula basándose en slashes

### Compatibilidad

- ✅ Archivos antiguos sin `durationMultiplier` funcionan perfectamente
- ✅ Puedes mezclar líneas con y sin `durationMultiplier`
- ✅ No rompe el formato LRC con timestamps

## Ventajas

1. **Precisión Ajustable**: Afina manualmente cada línea
2. **Persistente**: Los cambios no se pierden
3. **Compartible**: Commit el JSON y todos usan los mismos ajustes
4. **Versionable**: Los cambios quedan en Git

## Comandos Git

### Guardar Cambios

```bash
git add src/songs/nombre-cancion.json
git commit -m "Ajustar multiplicadores de duración para [nombre-cancion]"
git push
```

### Ver Cambios

```bash
git diff src/songs/nombre-cancion.json
```

### Revertir Cambios

```bash
git checkout src/songs/nombre-cancion.json
```

## Troubleshooting

### El cambio no se guarda

- Verifica que aparezca el mensaje de éxito
- Revisa la consola del navegador (F12)
- Verifica permisos de escritura en `src/songs/`

### El valor no persiste al recargar

- Verifica que el JSON tenga el campo `durationMultiplier`
- Revisa que el archivo se guardó correctamente
- Asegúrate de estar en modo desarrollo (npm run dev)

### Mensaje de error al guardar

- Error 404: El archivo de la canción no existe
- Error 500: Problema de permisos o formato JSON corrupto

## Ejemplo Completo

```json
{
  "title": "Mr. Brightside",
  "artist": "The Killers",
  "tempo": 147,
  "sections": [
    {
      "id": "verse-1",
      "name": "Verse 1",
      "lines": [
        {
          "lyric": "Coming out of my cage",
          "guitar": "| C#m | E | G#m | B |",
          "durationMultiplier": 2
        },
        {
          "lyric": "And I've been doing just fine",
          "guitar": "| C#m | E | G#m | B |",
          "durationMultiplier": 2
        },
        {
          "lyric": "Instrumental break / / / / / / /",
          "guitar": "| C#m | E | G#m | B |",
          "durationMultiplier": 8
        }
      ]
    }
  ]
}
```

---

**Recuerda:** Cada vez que editas un multiplicador, se guarda automáticamente. ¡No olvides hacer commit de tus cambios! 🎵
