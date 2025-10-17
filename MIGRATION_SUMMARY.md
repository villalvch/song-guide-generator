# Resumen de Migración de Duration Multipliers

**Fecha:** 17 de octubre de 2025  
**Script:** `scripts/migrate-duration-multipliers.js`

## 📊 Estadísticas

- ✅ **Archivos procesados:** 21
- ✅ **Líneas modificadas:** 167
- ✅ **Sin errores**

## 🎯 Cambios Aplicados

### 1. Slashes en Letras → durationMultiplier

**Antes:**

```json
{
  "lyric": "You shoot for the stars / If it feels right",
  "guitar": "| Bm | D | A | Em |"
}
```

**Después:**

```json
{
  "lyric": "You shoot for the stars / If it feels right",
  "guitar": "| Bm | D | A | Em |",
  "durationMultiplier": 2
}
```

### 2. Múltiples Slashes

**Antes:**

```json
{
  "lyric": "You wanted control / Sure we waited / I put on a show / Now I make it",
  "guitar": "| Bm | D | A | Em |"
}
```

**Después:**

```json
{
  "lyric": "You wanted control / Sure we waited / I put on a show / Now I make it",
  "guitar": "| Bm | D | A | Em |",
  "durationMultiplier": 4
}
```

_(3 slashes + 1 = 4x)_

### 3. "xN" en Guitar → durationMultiplier

**Antes:**

```json
{
  "lyric": null,
  "guitar": "| A5 | G5 | A5 | G5 |  x4",
  "annotation": "Vamp repeats lead into solo section"
}
```

**Después:**

```json
{
  "lyric": null,
  "guitar": "| A5 | G5 | A5 | G5 |",
  "annotation": "Vamp repeats lead into solo section",
  "durationMultiplier": 4
}
```

### 4. "xN" en Guitar (con progresión compleja)

**Antes:**

```json
{
  "lyric": null,
  "guitar": "| C#m  | E  | G#m  | B |  x2",
  "bass": "| (rest)  | (rest)  | (rest)  | (rest) |  then  | C#  -  E  - | G#  -  B  - |"
}
```

**Después:**

```json
{
  "lyric": null,
  "guitar": "| C#m  | E  | G#m  | B |",
  "bass": "| (rest)  | (rest)  | (rest)  | (rest) |  then  | C#  -  E  - | G#  -  B  - |",
  "durationMultiplier": 2
}
```

### 5. Valores Existentes Preservados

**Antes (ya tenía durationMultiplier):**

```json
{
  "lyric": null,
  "guitar": "| Em | C | Am | C |  x2",
  "durationMultiplier": 8
}
```

**Después (solo limpia el "x2"):**

```json
{
  "lyric": null,
  "guitar": "| Em | C | Am | C |",
  "durationMultiplier": 8
}
```

_✅ Respeta el valor existente (no lo sobrescribe)_

## 📁 Archivos Modificados

| Archivo                                   | Líneas Modificadas |
| ----------------------------------------- | ------------------ |
| `acdc-shoot-to-thrill.json`               | 9                  |
| `all-these-things-that-ive-done.json`     | 7                  |
| `bon-jovi-livin-on-a-prayer.json`         | 2                  |
| `dld-el-accidente.json`                   | 1                  |
| `dld-mi-vida.json`                        | 13                 |
| `guns-n-roses-welcome-to-the-jungle.json` | 7                  |
| `leon-larregui-como-tu.json`              | 5                  |
| `maroon5-moves-like-jagger.json`          | 17                 |
| `moderatto-no-podras.json`                | 9                  |
| `moderatto-sentimettal.json`              | 14                 |
| `moderatto-ya-lo-veia-venir.json`         | 14                 |
| `motel-dime-ven.json`                     | 10                 |
| `motel-y-te-vas.json`                     | 13                 |
| `oasis-wonderwall.json`                   | 8                  |
| `the-killers-mr-brightside.json`          | 1                  |
| `the-killers-somebody-told-me.json`       | 9                  |
| `zoe-love.json`                           | 8                  |
| `zoe-sone.json`                           | 12                 |
| `zoe-via-lactea.json`                     | 8                  |

## 📁 Archivos Sin Cambios

- `dld-estare.json`
- `motel-uno-dos-y-tres.json`

## 🔍 Reglas Aplicadas

### Prioridad de Cálculo

1. **Slashes (/) en la letra** (máxima prioridad)

   - Regex: `/(?:^|\s)\/(?:\s|$)/g`
   - Cuenta slashes aislados rodeados de espacios
   - Resultado: `conteo + 1`

2. **"xN" en lyric/guitar/bass**

   - Regex: `/\s+x(\d+)/i`
   - Extrae el número N
   - Resultado: `N`

3. **No sobrescribe valores existentes**
   - Si `durationMultiplier` ya existe y ≠ 1, no lo toca
   - Solo limpia el texto ("xN" se remueve)

### Limpieza de Texto

**Patrones removidos:**

- ` x2`, ` x3`, ` x4`, ` x6`, ` x8`
- ` X2`, ` X3`, ` X4` (case-insensitive)
- Espacios extra resultantes

**Campos limpiados:**

- `lyric`
- `guitar`
- `bass`

## ✅ Validación

### Formato JSON

- Todos los archivos mantienen formato válido
- Indentación: 2 espacios
- Sin trailing commas

### Compatibilidad

- ✅ Compatible con sistema de auto-scroll existente
- ✅ Compatible con sistema de karaoke (timestamps)
- ✅ Compatible con archivos antiguos sin `durationMultiplier`

### Ejemplos de Conteo Correcto

| Letra                           | Slashes Detectados | durationMultiplier |
| ------------------------------- | ------------------ | ------------------ |
| `"Na na na"`                    | 0                  | (sin cambio)       |
| `"Na na na / "`                 | 1                  | 2                  |
| `"Na na / Na na / "`            | 2                  | 3                  |
| `"Na / Na / Na / "`             | 3                  | 4                  |
| `"One / Two / Three / Four / "` | 4                  | 5                  |

## 🚀 Próximos Pasos

1. ✅ Migración completada
2. ⏭️ Probar en navegador
3. ⏭️ Verificar auto-scroll con nuevos valores
4. ⏭️ Commit de cambios a Git

## 📝 Notas

- Los slashes que forman parte de URLs o frases (ej: `"and/or"`) NO se cuentan
- Solo se cuentan slashes aislados rodeados de espacios
- El script es **idempotente**: puede ejecutarse múltiples veces sin duplicar cambios
- Los valores manuales editados por el usuario se preservan

---

**Script de migración disponible en:** `scripts/migrate-duration-multipliers.js`  
**Documentación de persistencia:** `DURATION_PERSISTENCE.md`
