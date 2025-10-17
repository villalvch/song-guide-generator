# Guía de Timestamps para Modo Karaoke Preciso

## Descripción

El sistema ahora soporta **dos modos** de sincronización:

### 1. Modo Automático (actual)

- Calcula la duración basándose en BPM, compases de guitarra y slashes en las letras
- No requiere timestamps
- Es una aproximación, puede no ser 100% preciso

### 2. Modo Karaoke Preciso (nuevo)

- Usa timestamps exactos para cada línea
- Sincronización perfecta con la música
- Basado en el formato estándar LRC (Lyrics)

## Formato de Timestamps

Los timestamps se pueden especificar en **dos formatos**:

### Formato LRC (recomendado)

```
"timestamp": "mm:ss.xx"
```

- `mm`: minutos
- `ss`: segundos
- `xx`: centésimas de segundo (opcional)

**Ejemplos:**

- `"00:12.50"` = 12.5 segundos
- `"01:23.00"` = 1 minuto 23 segundos
- `"02:45.75"` = 2 minutos 45.75 segundos

### Formato Milisegundos

```
"timestamp": "12500"
```

- Valor numérico en milisegundos
- `"12500"` = 12.5 segundos

## Cómo Activar el Modo Karaoke

El modo karaoke se activa **automáticamente** cuando **TODAS** las líneas de la canción tienen el campo `timestamp` definido.

## Ejemplo de Canción con Timestamps

```json
{
  "title": "Example Song",
  "artist": "Example Artist",
  "tempo": 120,
  "key": "C",
  "timeSignature": "4/4",
  "sections": [
    {
      "id": "verse-1",
      "name": "Verse 1",
      "lines": [
        {
          "lyric": "First line of the song",
          "guitar": "| C | G | Am | F |",
          "bass": "| C - | G - | Am - | F - |",
          "timestamp": "00:05.00"
        },
        {
          "lyric": "Second line continues",
          "guitar": "| C | G | Am | F |",
          "bass": "| C - | G - | Am - | F - |",
          "timestamp": "00:10.50"
        },
        {
          "lyric": "Third line ends the verse",
          "guitar": "| C | G | Am | F |",
          "bass": "| C - | G - | Am - | F - |",
          "timestamp": "00:16.00",
          "duration": 5500
        }
      ]
    },
    {
      "id": "chorus",
      "name": "Chorus",
      "lines": [
        {
          "lyric": "This is the chorus",
          "guitar": "| F | C | G | Am |",
          "timestamp": "00:21.50"
        }
      ]
    }
  ]
}
```

## Campos Opcionales

### `timestamp` (string)

- **Obligatorio para modo karaoke**
- Momento exacto en que comienza la línea
- Formato: `"mm:ss.xx"` o milisegundos

### `duration` (number, opcional)

- Duración exacta de la línea en milisegundos
- Si no se especifica, se calcula automáticamente como la diferencia hasta el siguiente timestamp
- Útil para la última línea de la canción

## Cómo Obtener Timestamps

### Opción 1: Manualmente

1. Reproduce la canción en un reproductor que muestre el tiempo
2. Anota el momento exacto en que comienza cada línea de letra
3. Convierte a formato `mm:ss.xx`

### Opción 2: Herramientas Online

- **LRC Maker**: https://lrc-maker.github.io/
- **Akari's LRC Maker**: https://lrc-maker.akr.moe/
- **Sylt Editor**: Diversas herramientas de edición LRC

### Opción 3: Archivos LRC Existentes

- Busca archivos `.lrc` para la canción en sitios como:
  - Genius.com
  - MiniLyrics
  - LRCGET
- Convierte los timestamps del formato LRC al formato JSON

## Conversión de Formato LRC a JSON

**Archivo LRC:**

```
[00:12.00]Line 1 lyrics
[00:17.20]Line 2 lyrics
[00:21.10]Line 3 lyrics
```

**Equivalente JSON:**

```json
{
  "lines": [
    {
      "lyric": "Line 1 lyrics",
      "guitar": "...",
      "timestamp": "00:12.00"
    },
    {
      "lyric": "Line 2 lyrics",
      "guitar": "...",
      "timestamp": "00:17.20"
    },
    {
      "lyric": "Line 3 lyrics",
      "guitar": "...",
      "timestamp": "00:21.10"
    }
  ]
}
```

## Ventajas del Modo Karaoke

✅ **Precisión absoluta**: Sincronización perfecta con la música real
✅ **No depende de BPM**: Funciona incluso con cambios de tempo
✅ **Flexible**: Soporta tiempos irregulares, pausas, y variaciones
✅ **Estándar**: Basado en el formato LRC usado mundialmente

## Recomendaciones

1. **Usa timestamps solo si necesitas precisión máxima**

   - Para ensayos casuales, el modo automático es suficiente
   - Para presentaciones en vivo, usa timestamps

2. **Agrega timestamps gradualmente**

   - Puedes empezar con el modo automático
   - Agrega timestamps solo a las secciones problemáticas

3. **Verifica la sincronización**

   - Reproduce la canción mientras ejecutas el auto-scroll
   - Ajusta los timestamps si es necesario

4. **Documenta la fuente**
   - Si usas timestamps de archivos LRC externos, documenta la fuente en las anotaciones

## Modo Híbrido (Futuro)

En futuras versiones, se podría implementar:

- Mezclar líneas con timestamps y sin timestamps
- Timestamps solo para secciones críticas (coros, puentes)
- Ajuste de offset global para compensar latencia

## Soporte Técnico

- El sistema detecta automáticamente qué modo usar
- Si alguna línea no tiene timestamp, usa el modo automático
- Los timestamps se convierten internamente a milisegundos
- La barra de progreso funciona en ambos modos
