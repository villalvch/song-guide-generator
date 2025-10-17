# Sistema de Sincronización Karaoke

## ¿Qué es esto?

El sistema ahora soporta **sincronización precisa tipo karaoke** usando timestamps exactos, similar al formato LRC usado en reproductores de música.

## Dos Modos Disponibles

### 🎸 Modo Automático (Default)

- **NO requiere timestamps**
- Calcula duración basándose en:
  - BPM y compases de guitarra
  - Slashes (`/`) en las letras
  - Multiplicadores editables (1x, 2x, 3x, etc.)
- Es una **aproximación**, puede variar ±1-2 segundos

### 🎤 Modo Karaoke Preciso

- **Requiere timestamps en TODAS las líneas**
- Sincronización perfecta con la música real
- Basado en formato estándar LRC
- Precisión de centésimas de segundo

## Cómo Usar Timestamps

### 1. Agregar timestamps a tu canción JSON

```json
{
  "lines": [
    {
      "lyric": "Coming out of my cage",
      "guitar": "| C#m | E | G#m | B |",
      "timestamp": "00:08.50"
    },
    {
      "lyric": "And I've been doing just fine",
      "guitar": "| C#m | E | G#m | B |",
      "timestamp": "00:12.75"
    }
  ]
}
```

### 2. Formato del timestamp

```
"mm:ss.xx"
```

- **mm**: minutos (00, 01, 02, etc.)
- **ss**: segundos (00-59)
- **xx**: centésimas de segundo (00-99) - opcional

**Ejemplos:**

- `"00:12.50"` = 12.5 segundos
- `"01:23.00"` = 1 minuto 23 segundos
- `"02:45"` = 2 minutos 45 segundos (sin centésimas)

### 3. Activación automática

El sistema detecta automáticamente:

- ✅ Si **todas** las líneas tienen `timestamp` → **Modo Karaoke**
- ❌ Si **alguna** línea no tiene `timestamp` → **Modo Automático**

## Cómo Obtener Timestamps

### Opción 1: Herramienta Online (más fácil)

1. Ve a https://lrc-maker.github.io/
2. Carga la canción en MP3
3. Presiona espacio cuando comience cada línea
4. Exporta y copia los timestamps

### Opción 2: Manualmente

1. Reproduce la canción
2. Anota el tiempo exacto de cada línea
3. Convierte a formato `mm:ss.xx`

### Opción 3: Buscar archivo LRC

1. Busca "[nombre de la canción] LRC" en Google
2. Descarga el archivo `.lrc`
3. Copia los timestamps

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
          "timestamp": "00:08.50"
        },
        {
          "lyric": "And I've been doing just fine",
          "guitar": "| C#m | E | G#m | B |",
          "timestamp": "00:12.75"
        }
      ]
    }
  ]
}
```

## Ventajas

### Modo Automático

✅ No requiere trabajo extra
✅ Funcional para ensayos
✅ Editable en tiempo real (botones 1x-8x)

### Modo Karaoke

✅ Precisión absoluta
✅ Perfecto para presentaciones
✅ Funciona con tempos variables
✅ Soporta pausas y cambios de ritmo

## Decisión: ¿Cuándo usar cada modo?

| Situación                    | Modo Recomendado |
| ---------------------------- | ---------------- |
| Ensayo casual                | 🎸 Automático    |
| Primera vez tocando          | 🎸 Automático    |
| Presentación en vivo         | 🎤 Karaoke       |
| Canción con cambios de tempo | 🎤 Karaoke       |
| Quieres editar duraciones    | 🎸 Automático    |
| Máxima precisión             | 🎤 Karaoke       |

## Nota Importante

⚠️ **No puedes mezclar modos**: O todas las líneas tienen timestamps o ninguna.

Si quieres usar modo karaoke en solo algunas secciones, tendrás que agregar timestamps a TODA la canción (incluso secciones instrumentales).

## Próximos Pasos

1. ✅ Lee `KARAOKE_TIMESTAMPS_GUIDE.md` para detalles técnicos
2. ✅ Prueba agregando timestamps a una canción
3. ✅ Usa herramientas LRC online para facilitar el proceso

---

¿Preguntas? Revisa la guía detallada en `KARAOKE_TIMESTAMPS_GUIDE.md`
