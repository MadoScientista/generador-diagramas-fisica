# Plan: Segunda fuerza aplicada en el generador de fuerza

> **Alcance inicial:** escenario `superficie-horizontal` únicamente. Los demás escenarios (`cuerpo-colgado`, `plano-inclinado`) mantienen el modelo actual de una sola fuerza o sin fuerza aplicada.

---

## 1. Resumen del cambio

Generalizar la fuerza aplicada `F` (escalar único, firmado) para soportar **dos fuerzas aplicadas independientes**, cada una con magnitud y ángulo. El solver calcula la fuerza neta horizontal como la suma de componentes, la fricción se opone a la dirección de esa fuerza neta, y el DCL renderiza ambos vectores con encadenamiento por dirección.

### Decisión de diseño: magnitud + ángulo (no escalares firmados)

- **Razón física:** la skill `newton-physics-domain` define fuerza aplicada como vectorial: "dirección y sentido establecidos por la interacción". Escalares firmados solo cubren fuerzas colineales.
- **Formato de ángulo:** grados, medidos desde el eje +x (derecha), antihorario. `0°` = derecha, `90°` = arriba, `180°` = izquierda, `270°` = abajo.
- **Forma de onda:** el usuario ingresa `F1` + `ángulo1` y opcionalmente `F2` + `ángulo2`. Si `F2` está vacío, el comportamiento es idéntico al actual.

---

## 2. Archivos afectados y orden de implementación

| # | Archivo | Cambio | Complejidad |
|---|---------|--------|-------------|
| 1 | `src/modules/fuerza/types.ts` | Nuevo tipo `AppliedForce`, actualizar 4 interfaces + `FuerzaElementId` + controles + defaults | Media |
| 2 | `src/modules/fuerza/validation.ts` | Agregar `F2` y `alpha2` a campos validados | Baja |
| 3 | `src/modules/fuerza/physics.ts` | Suma vectorial en `superficie-horizontal`, fricción contra neta | **Alta** |
| 4 | `src/modules/fuerza/inference.ts` | Mapear `appliedForces` al modelo del diagrama | Baja |
| 5 | `src/modules/fuerza/scene-builder.ts` | Generar `vector-F1`, `vector-F2` dinámicos, actor condicional | Media |
| 6 | `src/modules/fuerza/dcl-renderer.ts` | Encadenar F1/F2 por dirección, escalar correctamente | Baja-Media |
| 7 | `src/hooks/useFuerzaDiagram.ts` | Estados `F2`, `alpha2`, pasar al engine | Baja |
| 8 | `src/app/engine-fuerza.ts` | Parsear `F2`/`alpha2` del `rawInput`, pasar al solver | Baja |
| 9 | `src/ui/components/form/DiagramDataCardFuerza.tsx` | Inputs `F2` (magnitud) + `ángulo2` condicionales | Baja |
| 10 | `src/ui/components/form/DiagramControlsCardFuerza.tsx` | Agregar fila `F2` en tabla de visibilidad | Baja |
| 11 | `src/ui/components/diagram/graphs/FrictionVsAppliedForceGraph.tsx` | Eje X = `F_aplicada_neta` (componente horizontal de F1+F2) | Media |
| 12 | `src/pages/FuerzaGeneratorPage.tsx` | Defaults `F2`/`alpha2`, `physicalZeros.F2` | Baja |

---

## 3. Cambios detallados por archivo

### 3.1 `src/modules/fuerza/types.ts`

**Nuevo tipo:**
```ts
export interface AppliedForce {
  magnitude: number;  // en unidades de display (N, kN)
  angle: number;      // grados, 0° = derecha, antihorario
}
```

**Cambios en `FuerzaFieldKey`:**
```ts
// Actual:
export type FuerzaFieldKey = 'm' | 'F' | 'muK' | 'muS' | 'theta' | 'a';
// Nuevo:
export type FuerzaFieldKey = 'm' | 'F' | 'F2' | 'alpha2' | 'muK' | 'muS' | 'theta' | 'a';
```

**Cambios en `FuerzaElementId`:**
```ts
// Actual:
export type FuerzaElementId = 'P' | 'N' | 'F' | 'fr' | 'T' | 'sumF' | 'a' | 'Px' | 'Py';
// Nuevo: agregar 'F2'
export type FuerzaElementId = 'P' | 'N' | 'F' | 'F2' | 'fr' | 'T' | 'sumF' | 'a' | 'Px' | 'Py';
```

**Cambios en `FuerzaSolveInput`:**
```ts
// Reemplazar:
//   F?: number;
// Por:
  F?: number;       // F1: magnitud (mantener para retrocompatibilidad interna)
  alpha?: number;   // F1: ángulo en grados (default 0° = derecha)
  F2?: number;      // F2: magnitud (opcional)
  alpha2?: number;  // F2: ángulo en grados (default 180° = izquierda)
```

**Cambios en `FuerzaResolvedVars`, `FuerzaResult`, `FuerzaDiagramModel`:**
```ts
// Reemplazar:
//   F: number;
// Por:
  F1: AppliedForce;   // primera fuerza aplicada
  F2: AppliedForce;   // segunda fuerza aplicada (magnitude=0 si no existe)
  FNetX: number;      // componente horizontal neta de F1+F2 (para fricción)
```

**Cambios en `defaultControlsFor`:**
```ts
// Agregar F2 al registro, default: vector OFF, label/value ON
F2: { showLabel: true, showValue: true, showVector: false },
```

**Cambios en `FUERZA_SCENARIOS['superficie-horizontal']`:**
```ts
requiredFields: ['m', 'F'],  // F2 es opcional, no va en requiredFields
rows: ['P', 'N', 'F', 'F2', 'fr', 'sumF', 'a'],
```

### 3.2 `src/modules/fuerza/validation.ts`

```ts
// Agregar 'F2' y 'alpha2' al array FIELDS:
const FIELDS = ['m', 'F', 'F2', 'alpha2', 'muK', 'muS', 'theta', 'a'];
const LABELS: Record<string, string> = {
  // ...existentes...
  F2: 'F₂',
  alpha2: 'α₂',
};
```

### 3.3 `src/modules/fuerza/physics.ts` — El cambio más crítico

**Nuevo helper:**
```ts
function resolveAppliedForces(
  input: FuerzaSolveInput
): { f1: AppliedForce; f2: AppliedForce; netX: number } {
  const F1mag = toSI(input.F ?? 0, input.FUnit, 'force');
  const F1ang = input.alpha ?? 0;  // default: derecha
  const f1: AppliedForce = {
    magnitude: toDisplayN(F1mag, input.FUnit),
    angle: F1ang,
  };

  const F2mag = toSI(input.F2 ?? 0, input.FUnit, 'force');
  const F2ang = input.alpha2 ?? 180;  // default: izquierda
  const f2: AppliedForce = {
    magnitude: toDisplayN(F2mag, input.FUnit),
    angle: F2ang,
  };

  // Componente horizontal neta (para fricción y cinemática)
  const rad1 = (F1ang * Math.PI) / 180;
  const rad2 = (F2ang * Math.PI) / 180;
  const netX = F1mag * Math.cos(rad1) + F2mag * Math.cos(rad2);

  return { f1, f2, netX };
}
```

**Caso `superficie-horizontal` actualizado:**
```ts
case 'superficie-horizontal': {
  const { f1, f2, netX } = resolveAppliedForces(input);
  const N = P;
  const fsMax = muS * N;
  const absNetX = Math.abs(netX);
  let fr: number;
  let sumF: number;
  let a: number;
  if (absNetX <= fsMax) {
    fr = absNetX;
    sumF = 0;
    a = 0;
  } else {
    fr = muK * N;
    sumF = netX - Math.sign(netX) * fr;
    a = sumF / mKg;
  }
  return {
    scenario,
    m: input.m,
    g: input.g ?? DEFAULT_G,
    P: toDisplayN(P, input.FUnit),
    N: toDisplayN(N, input.FUnit),
    F1: f1,
    F2: f2,
    FNetX: toDisplayN(netX, input.FUnit),
    fr: toDisplayN(fr, input.FUnit),
    T: 0, Px: 0, Py: 0,
    sumF: toDisplayN(sumF, input.FUnit),
    a: fromSI(a, input.aUnit, 'acceleration'),
    theta: 0, muK, muS,
  };
}
```

**Casos `cuerpo-colgado` y `plano-inclinado`:** sin cambios significativos. `F1 = { magnitude: 0, angle: 0 }`, `F2 = { magnitude: 0, angle: 0 }`, `FNetX = 0`.

### 3.4 `src/modules/fuerza/inference.ts`

Mapeo directo: copiar `F1`, `F2`, `FNetX` del resultado al modelo. Sin lógica adicional.

### 3.5 `src/modules/fuerza/scene-builder.ts`

**Actor:** la regla actual es "actor visible cuando `F ≠ 0` en superficie-horizontal". Nuevo:
```ts
const showActor = hasAppliedForce && (model.F1.magnitude !== 0 || model.F2.magnitude !== 0);
```
El actor se posiciona según la dirección de la **fuerza neta horizontal** `FNetX`:
- `FNetX > 0` → actor a la izquierda, empujando a la derecha (como actual)
- `FNetX < 0` → actor a la derecha, empujando a la izquierda (`actorSide: 'right'`, `orientation: 'left'`)
- `FNetX = 0` → sin actor

**Vectores:** generar `vector-F1` y `vector-F2` dinámicamente:
```ts
// F1
if (model.F1.magnitude !== 0) {
  const f1Rad = (model.F1.angle * Math.PI) / 180;
  children.push({
    id: 'vector-F1',
    type: 'vector',
    visible: (controls.F.showVector ?? true),
    vectorType: 'force',
    angle: model.F1.angle,
    anchor: computeAnchor(model.F1.angle),
    magnitude: model.F1.magnitude,
  });
}

// F2
if (model.F2.magnitude !== 0) {
  children.push({
    id: 'vector-F2',
    type: 'vector',
    visible: (controls.F2?.showVector ?? false),
    vectorType: 'force',
    angle: model.F2.angle,
    anchor: computeAnchor(model.F2.angle),
    magnitude: model.F2.magnitude,
  });
}
```

**Helper `computeAnchor`:**
```ts
function computeAnchor(angleDeg: number): 'top' | 'bottom' | 'left' | 'right' {
  const norm = ((angleDeg % 360) + 360) % 360;
  if (norm >= 315 || norm < 45) return 'right';
  if (norm >= 45 && norm < 135) return 'top';
  if (norm >= 135 && norm < 225) return 'left';
  return 'bottom';
}
```

**Etiquetas:** `label-F1` (símbolo `F₁`) y `label-F2` (símbolo `F₂`). La etiqueta de `sumF` se mantiene.

### 3.6 `src/modules/fuerza/dcl-renderer.ts`

El encadenamiento actual agrupa vectores por ángulo. Con F1 y F2 teniendo ángulos independientes:

- Si `F1.angle == F2.angle` (mismo方向): se encadenan cabeza-cola (ya lo hace `chainGeometries`)
- Si `F1.angle != F2.angle`: cada uno se dibuja desde el borde del círculo en su dirección
- `sumF` sigue sin encadenarse (`resultant: true`)

**No hay cambios estructurales** en `chainGeometries` — el algoritmo actual ya maneja esto correctamente porque agrupa por ángulo redondeado a grados. Solo hay que asegurar que los IDs `vector-F1` y `vector-F2` se pasen correctamente.

**Cambio menor:** el label matching usa `vector-${label.id.replace('label-', '')}`. Con `label-F1` → `vector-F1` funciona correctamente.

### 3.7 `src/hooks/useFuerzaDiagram.ts`

```ts
// Nuevos estados:
const [F2, setF2] = useState('');
const [alpha2, setAlpha2] = useState('180');
const [alpha, setAlpha] = useState('0');

// fieldValues:
const fieldValues: Record<FuerzaFieldKey, string> = { m, F, F2, alpha2, muK, muS, theta, a };

// buildInput:
rawInput['F2'] = F2;
rawInput['alpha2'] = alpha2;
rawInput['alpha'] = alpha;

// clearAll:
setF2('');
setAlpha2('180');
setAlpha('0');

// handleChange: agregar casos para 'F2', 'alpha2', 'alpha'
```

**Nota sobre `alpha` (ángulo de F1):** actualmente F1 siempre es horizontal (0°). Para mantener retrocompatibilidad, `alpha` se agrega como campo opcional con default `0`. No se muestra en UI todavía — F1 sigue siendo horizontal por defecto. Si en el futuro se quiere permitir ángulo a F1, se agrega un input.

### 3.8 `src/app/engine-fuerza.ts`

```ts
// En generate(), parseOptional:
F2: parseOptional('F2'),
alpha2: parseOptional('alpha2'),
alpha: parseOptional('alpha'),
```

### 3.9 `src/ui/components/form/DiagramDataCardFuerza.tsx`

**Inputs condicionales para F2** (solo `superficie-horizontal`):
```tsx
{requiredFields.includes('F') && (
  <>
    <InputWithUnit
      id="fuerza-F"
      label="Fuerza aplicada"
      value={values.F}
      placeholder="F₁"
      unit={units.FUnit}
      units={FORCE_UNITS}
      onChange={(val) => onValueChange('F', val)}
      onUnitChange={(unit) => onUnitChange('FUnit', unit)}
    />
    <InputWithUnit
      id="fuerza-F2"
      label="Segunda fuerza aplicada"
      value={values.F2}
      placeholder="F₂"
      unit={units.FUnit}
      units={FORCE_UNITS}
      onChange={(val) => onValueChange('F2', val)}
      onUnitChange={(unit) => onUnitChange('FUnit', unit)}
    />
    {values.F2.trim() !== '' && (
      <InputWithUnit
        id="fuerza-alpha2"
        label="Ángulo de F₂"
        value={values.alpha2}
        placeholder="α₂"
        unit="deg"
        units={ANGLE_UNITS}
        onChange={(val) => onValueChange('alpha2', val)}
        onUnitChange={() => {}}
      />
    )}
  </>
)}
```

**F2 solo aparece** cuando `requiredFields.includes('F')` (solo `superficie-horizontal`). El ángulo de F2 solo aparece cuando F2 tiene valor.

### 3.10 `src/ui/components/form/DiagramControlsCardFuerza.tsx`

```ts
// Agregar F2 al registro ROW:
F2: { id: 'F2', label: 'F₂', hasVector: true, zeroKey: 'F2' },

// Agregar F2 a PhysicalZeros:
interface PhysicalZeros {
  // ...existentes...
  F2: boolean;
}

// ROWS_BY_SCENARIOS['superficie-horizontal']:
[ROW.P, ROW.N, ROW.F, ROW.F2, ROW.fr, ROW.sumF],
```

### 3.11 `src/ui/components/diagram/graphs/FrictionVsAppliedForceGraph.tsx`

El eje X actual es `F` (fuerza aplicada escalar). Con dos fuerzas, el eje X debe ser `FNetX` (componente horizontal neta):

```ts
// Interface FrictionGraphData:
interface FrictionGraphData {
  // Reemplazar F por:
  FNetX: number | null;  // fuerza neta horizontal (para el eje X)
  // El resto igual
}

// En el render, el punto rojo se dibuja en (FNetX, fr) en lugar de (F, fr)
```

**Nota:** el gráfico pierde sentido si las fuerzas tienen componente vertical significativa. Se podría agregar una nota, pero por ahora el gráfico se mantiene con `FNetX`.

### 3.12 `src/pages/FuerzaGeneratorPage.tsx`

```ts
// physicalZeros: agregar F2
const physicalZeros = useMemo(() => {
  if (!resolvedValues) return undefined;
  return {
    // ...existentes...
    F2: resolvedValues.F2.magnitude === 0,
  };
}, [resolvedValues]);
```

---

## 4. Validaciones físicas (según newton-physics-domain)

| Regla | Implementación |
|-------|---------------|
| Fricción se opone a la tendencia de movimiento | `fr` se opone a `sign(FNetX)`, no a `sign(F1)` ni `sign(F2)` individualmente |
| `0 ≤ fs ≤ μs·N` | `|FNetX| ≤ μs·N` → reposo, `fr = |FNetX|` |
| `fk = μk·N` | Solo cuando `|FNetX| > μs·N` |
| `ΣF = m·a` | `sumF = FNetX − sign(FNetX)·fr` (solo componente horizontal en superficie plana) |
| `N ≥ 0` | En superficie horizontal `N = P = m·g` siempre (las fuerzas aplicadas son paralelas a la superficie por convención de escenario) |
| Cada interacción una sola vez | F1 y F2 son interacciones distintas (agentes distintos), ambas legítimas en el DCL |

---

## 5. Casos edge a considerar

| Caso | Comportamiento esperado |
|------|------------------------|
| `F1 = 0, F2 = 0` | Sin fuerzas aplicadas, sin actor, `fr = 0`, `sumF = 0`, `a = 0` |
| `F1 > 0, F2 = 0` | Comportamiento idéntico al actual (retrocompatibilidad) |
| `F1 = 0, F2 > 0` | Solo F2 visible, actor según dirección de F2 |
| `F1 = F2, ángulos opuestos (0° y 180°)` | `FNetX = 0`, sin movimiento, `fr = 0` |
| `F1 = 5N derecha, F2 = 3N derecha (0° y 0°)` | Se encadenan en DCL, `FNetX = 8N` |
| `F1 = 5N derecha, F2 = 3N arriba (0° y 90°)` | F1 horizontal, F2 vertical. `FNetX = 5N`. En DCL: F1 a la derecha, F2 hacia arriba, no se encadenan (ángulos distintos) |
| `F1 = 5N derecha, F2 = 8N izquierda (0° y 180°)` | `FNetX = -3N`, actor a la derecha empujando a la izquierda |

---

## 6. Orden de implementación recomendado

1. **Tipos** (`types.ts`) — definir `AppliedForce`, actualizar interfaces. Esto genera errores TS en todos los archivos afectados.
2. **Validación** (`validation.ts`) — agregar campos.
3. **Solver** (`physics.ts`) — lógica central. Verificar con casos manualmente.
4. **Inference** (`inference.ts`) — mapeo directo.
5. **Scene builder** (`scene-builder.ts`) — vectores dinámicos + actor.
6. **DCL renderer** (`dcl-renderer.ts`) — verificar encadenamiento (probablemente sin cambios estructurales).
7. **Hook** (`useFuerzaDiagram.ts`) — estados y handlers.
8. **Engine** (`engine-fuerza.ts`) — parseo de inputs.
9. **UI formulario** (`DiagramDataCardFuerza.tsx`) — inputs F2/α₂.
10. **UI controles** (`DiagramControlsCardFuerza.tsx`) — fila F₂.
11. **Gráfico** (`FrictionVsAppliedForceGraph.tsx`) — eje X = FNetX.
12. **Página** (`FuerzaGeneratorPage.tsx`) — defaults y physicalZeros.

---

## 7. Verificación

- `npm run build` (typecheck + bundle) — obligatorio tras cada cambio.
- `npm run lint`.
- **Smoke test de regresión:** verificar que `F2 = vacío` produce exactamente el mismo resultado que el comportamiento actual.
- **Casos de prueba manuales:**
  - F1=5, F2=0 → mismo que actual
  - F1=5 (0°), F2=3 (0°) → FNetX=8, fr se opone a 8
  - F1=5 (0°), F2=3 (180°) → FNetX=2, fr se opone a 2
  - F1=5 (0°), F2=8 (180°) → FNetX=-3, actor cambia de lado
  - F1=5 (0°), F2=3 (90°) → FNetX=5, F2 vector hacia arriba en DCL
  - F1=0, F2=0 → diagrama base sin actor
  - Transición estático→cinético con FNetX vs μs·N
- **Verificar DCL:** encadenamiento por dirección, F1 y F2 con ángulos distintos no se encadenan, sumF sola.

---

## 8. Estimación de tiempo

| Fase | Tiempo estimado |
|------|----------------|
| Tipos + validación | 30 min |
| Solver (phys.ts) | 45 min |
| Scene builder + DCL | 45 min |
| Hook + engine | 20 min |
| UI (formulario + controles) | 30 min |
| Gráfico | 15 min |
| Verificación + fixes | 30 min |
| **Total** | **~3.5 horas** |
