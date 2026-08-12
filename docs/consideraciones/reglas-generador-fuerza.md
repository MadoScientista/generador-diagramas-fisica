# Reglas del Generador Fuerza (Leyes de Newton)

> Las reglas de dominio físico (ecuaciones, validaciones, inferencias, coherencia) están en `.opencode/skills/physics/newton-physics-domain/SKILL.md`. Este documento define las reglas de implementación: arquitectura, escenarios, elementos del diagrama, controles de visibilidad y reglas de renderizado.

---

## 1. Objetivo y alcance

Generador de **diagramas de cuerpo libre (DCL)** y cálculo de fuerzas para problemas de las Tres Leyes de Newton en mecánica clásica (masa constante, marco inercial, partícula).

Escenarios soportados en v1:

1. **Superficie horizontal** (bloque en movimiento con rozamiento cinético opcional)
2. **Cuerpo colgado** (tensión, con aceleración vertical opcional)
3. **Plano inclinado** (con rozamiento cinético opcional)
4. **Equilibrio estático** (bloque en reposo sobre superficie horizontal)

La gravedad `g` es **configurable** en el formulario, con default `9.8 m/s²`.

---

## 2. Arquitectura

Un **solo módulo** `fuerza` con selector de escenario (el dominio de la skill es uno solo), registrado como `FuerzaModule` en `src/modules/fuerza/index.ts` (id `'fuerza'`).

Pipeline reutilizado: `validate → solve (por escenario) → infer → buildScene → layout → render(SVG)`.

- **Engine propio**: `PhysicsDiagramEngineFuerza` en `src/app/engine-fuerza.ts` (mismo patrón que `PhysicsDiagramEngineMRUV`: umbral de campos requeridos → `renderBase`; si no, valida → `resolveFuerza` → `infer` → `buildScene` → `layout` → `render`). Los engines no están unificados; esto respeta la convención existente.
- **Hooks**: `usePhysicsEngineFuerza.ts` y `useFuerzaDiagram.ts` (espejo de `useMRUVDiagram`).

Notación de variables (no se usan subíndices múltiples):

| Símbolo | Significado | Unidad SI |
|---------|-------------|-----------|
| `F` | Fuerza aplicada (horizontal o a lo largo del movimiento) | N |
| `fr` | Fuerza de rozamiento (cinético `fr = μk·N`; en equilibrio `fr = F`) | N |
| `N` | Fuerza normal | N |
| `P` | Peso (`P = m·g`) | N |
| `T` | Tensión | N |
| `ΣF` | Fuerza neta (`ΣF = ΣFi`, suma vectorial) | N |
| `a` | Aceleración (`ΣF = m·a`) | m/s² |
| `m` | Masa (escalar, no se dibuja) | kg |
| `g` | Gravedad (escalar, no se dibuja) | m/s² |
| `μk` / `μs` | Coef. de rozamiento cinético/estático (escalares, no se dibujan) | — |
| `θ` | Ángulo del plano inclinado (escalar, no se dibuja) | ° |
| `P∥` | Componente del peso paralela al plano (`m·g·sinθ`) | N |
| `P⊥` | Componente del peso perpendicular al plano (`m·g·cosθ`) | N |

---

## 3. Estructura de archivos

**Módulo `fuerza` (creado):**

- `src/modules/fuerza/types.ts`
- `src/modules/fuerza/errors.ts`
- `src/modules/fuerza/validation.ts`
- `src/modules/fuerza/physics.ts`
- `src/modules/fuerza/inference.ts`
- `src/modules/fuerza/scene-builder.ts`
- `src/modules/fuerza/index.ts`
- `src/app/engine-fuerza.ts`
- `src/hooks/usePhysicsEngineFuerza.ts`
- `src/hooks/useFuerzaDiagram.ts`
- `src/pages/FuerzaGeneratorPage.tsx`
- `src/ui/components/form/DiagramDataCardFuerza.tsx`
- `src/ui/components/form/DiagramControlsCardFuerza.tsx`
- `docs/consideraciones/reglas-diagramas-fuerza.md` (reglas de renderizado por escenario)

**Modificados (aditivos, no rompen generadores existentes):**

- `src/core/types.ts`
- `src/core/units.ts`
- `src/core/format.ts`
- `src/core/layout-engine.ts`
- `src/core/renderer.ts`
- `src/hooks/useDiagramControls.ts` (`resetControls(next?)` acepta defaults nuevos)
- `src/ui/components/diagram/DiagramSection.tsx` (estado vacío de gráficos)
- `src/router.tsx`
- `src/pages/HomePage.tsx`
- `src/ui/components/layout/NavBar.tsx`
- `src/App.css`

---

## 4. Extensiones del core (aditivas)

> Justificación de no-rompimiento: `Orientation` ya incluye `'up' | 'down'` (`types.ts:4`) y `VectorType` ya incluye `'force'` (`types.ts:22`). Todas las extensiones agregan ramas nuevas; las ramas horizontales existentes de `layout-engine.ts` y `renderer.ts` quedan intactas. Verificación de regresión: `npm run build` + smoke test manual de MRU, MRUV y Plano Cartesiano.

### 4.1 `core/units.ts`

Nuevos kinds y conversiones en `toSI`/`fromSI` (todo el cálculo en SI, conversiones en los límites):

- `ForceUnit = 'N' | 'kN'` → `FORCE_UNITS`. Factor: `N: 1`, `kN: 1000`.
- `MassUnit = 'kg' | 'g'` → `MASS_UNITS`. Factor: `kg: 1`, `g: 0.001`.
- `AngleUnit` (grados) → conversión `° → rad` para los cálculos del plano inclinado (`sin`/`cos`).

### 4.2 `core/format.ts`

- `parseIdentifier`: nuevos casos `P`, `N`, `F`, `fr`, `T`, `sumF` (→ segmento `ΣF`), `P∥` (`Px`/`sumPx` si se prefiere ASCII interno) y `P⊥`.
- `identToHTML`: casos equivalentes para placeholders de inputs y tabla de controles.

### 4.3 `core/types.ts`

- Nuevos `SemanticRole`: `label-P`, `label-N`, `label-F`, `label-fr`, `label-T`, `label-sumF`, `label-a` (ya existe), más los de componentes (`label-Px`, `label-Py`) si el escenario inclinado los expone.
- `VectorNode`: campos opcionales:
  - `angle?: number` (grados) — solo para vectores rotados del plano inclinado. `orientation` sigue siendo la fuente primaria para horizontales/verticales.
  - `anchor?: 'top' | 'bottom' | 'left' | 'right' | 'center'` — borde del bloque desde donde parte el vector (p. ej. `P` → `bottom`, `N`/`F`/`fr`/`T` → el borde correspondiente).
  - `free?: boolean` — vectores indicativos (`ΣF`, `a`) no anclados al bloque, dibujados como offset sobre la superficie o la rampa.
- Nuevo nodo `SurfaceNode` (`type: 'surface'`) con `angle: number` para la rampa del plano inclinado (en escenarios horizontales `angle: 0`). Es un miembro adicional del union `SceneGraphNode`; los generadores existentes no lo producen.

### 4.4 `core/layout-engine.ts`

- **Anclas** (`resolveFuerzaAnchor`): según `VectorNode.anchor` — `top` → borde superior del bloque, `bottom` → borde inferior, `left`/`right` → borde lateral a la altura del centro vertical, `center` → centro del bloque.
- **Vectores horizontales/verticales** (`orientation`): se reutiliza `PositionedNode.rotation` (`right` → 0°, `left` → 180°, `up` → 270°, `down` → 90°), con el ancla según el vector.
- **Vectores rotados** (plano inclinado): `computeFuerzaVectorGeometry` calcula el ángulo total por vector (`N = θ−90`, `P∥ = θ`, `P⊥ = θ+90`, `fr = θ+180`) y lo emite como `rotation`; el ancla es el borde del bloque.
- **Vectores libres** (`free: true`): offsets fijos — sobre superficie horizontal `FREE_FORCE_Y_OFFSET = 15` / `FREE_ACCEL_Y_OFFSET = 45`; perpendicular a la rampa `FREE_FORCE_PERP_OFFSET = 50` / `FREE_ACCEL_PERP_OFFSET = 90`.
- **Nodo superficie**: rampa de ancho `SURFACE_WIDTH = 760` centrada bajo el bloque, en la capa `'ground'`; `angle: 0` para escenarios horizontales.
- **Labels de fuerzas** (`isFuerzaScene`): para vectores horizontales (rotación 0°/180°) se ubica la etiqueta en el **centro de la flecha** 14px arriba; para vectores rotados, en la **punta** desplazada `(10, −10)`; fallback: centrado sobre el bloque. Aplica solo si la escena contiene `surface` o un vector con `anchor`.

### 4.5 `core/renderer.ts`

- `renderVector` generalizado: mantiene intacto el branch horizontal; agrega:
  - vertical (`height` ≠ 0 o `rotation` = 90/270): línea vertical + triángulo apuntando arriba/abajo.
  - rotado (`rotation` ≠ 0): extremo calculado con trigonometría (`x + L·cos`, `y + L·sin`) + punta rotada.
- `renderSurface`: línea con `angle` (rampa del plano inclinado).
- La línea siempre termina en la **base del triángulo**, no en la punta (consistente con MRU/MRUV).

---

## 5. Escenarios

### 5.1 Superficie horizontal

Cuerpo deslizándose sobre una superficie horizontal. Fricción **cinética** (`fr = μk·N`); si `μk = 0` → sin rozamiento. Se asume que `F` es la fuerza impulsora y `fr` se opone a `F`.

**Inputs:** `m` (requerido, > 0), `F` (requerido, signado: + derecha / − izquierda), `μk` (opcional, default 0), `g` (opcional, default 9.8).

**Cálculos (SI):**

- `P = m·g`
- `N = m·g` (superficie horizontal, `ΣF⊥ = 0`)
- `fr = μk·N`
- `ΣF = F − fr` (signado)
- `a = ΣF / m`

**Elementos del DCL:** bloque + línea de superficie, `N` (↑), `P` (↓), `F` (horizontal según signo), `fr` (horizontal opuesto a `F`, solo si `μk > 0`), `ΣF` y `a` opcionales.

### 5.2 Cuerpo colgado

Bloque suspendido de una cuerda vertical.

**Inputs:** `m` (requerido, > 0), `a` (opcional, aceleración vertical hacia arriba; default 0 → equilibrio), `g` (opcional, default 9.8).

**Cálculos (SI):**

- `P = m·g`
- `T = m·(g + a)`
- Si `a = 0` → `T = P` (equilibrio)

**Elementos del DCL:** bloque colgando; `T` (↑, desde el borde superior del bloque, actúa como la cuerda) y `P` (↓). Sin línea de superficie.

### 5.3 Plano inclinado

Bloque sobre un plano inclinado con ángulo `θ`.

**Inputs:** `m` (requerido, > 0), `θ` (requerido, en grados, `0 < θ < 90`), `μk` (opcional, default 0), `g` (opcional, default 9.8).

**Cálculos (SI):**

- `P = m·g`
- `P∥ = m·g·sinθ` (paralela al plano, hacia abajo de la pendiente)
- `P⊥ = m·g·cosθ` (perpendicular al plano)
- `N = P⊥`
- `fr = μk·N` (opuesta a `P∥`, hacia arriba de la pendiente)
- `ΣF = P∥ − fr`
- `a = ΣF / m`

**Elementos del DCL:** rampa (superficie a `θ`), bloque sobre la rampa, `P` (↓, siempre vertical en el marco del mundo), `N` (⊥ a la rampa, hacia arriba), `P∥` (paralela, pendiente abajo), `fr` (paralela, pendiente arriba, solo si `μk > 0`), `P⊥` (opcional, componente), `ΣF` y `a`.

### 5.4 Equilibrio estático

Bloque en reposo sobre superficie horizontal.

**Inputs:** `m` (requerido, > 0), `F` (requerido), `μs` (requerido, > 0), `g` (opcional, default 9.8).

**Cálculos (SI):**

- `P = m·g`
- `N = m·g`
- `fr = F` (la fricción estática equilibra exactamente a la fuerza aplicada)
- `ΣF = 0`
- `a = 0`

**Validación física:** si `F > μs·N` → error `EQUILIBRIUM_VIOLATION` ("No puede haber equilibrio: F supera la fricción estática máxima").

### 5.5 Campos requeridos por escenario (cardinalidad)

Los inputs `μk` y `μs` están **siempre visibles** en el formulario con default `0` (ver §12). `μk` aplica solo en movimiento (superficie-horizontal, plano-inclinado); `μs` solo en equilibrio estático (debe ser `> 0`, el default `0` dispara `INVALID_DOMAIN` hasta ingresar un valor válido).

| Escenario | Campos requeridos | Opcionales (default) |
|-----------|-------------------|----------------------|
| superficie-horizontal | `m`, `F` | `μk` (0), `μs` (0, no se usa), `g` (9.8) |
| cuerpo-colgado | `m` | `a` (0), `μk` (0, no se usa), `μs` (0, no se usa), `g` (9.8) |
| plano-inclinado | `m`, `θ` | `μk` (0), `μs` (0, no se usa), `g` (9.8) |
| equilibrio-estatico | `m`, `F`, `μs` (> 0) | `μk` (0, no se usa), `g` (9.8) |

Con menos campos que los requeridos → se renderiza el diagrama base (§11). No hay despeje genérico de variable libre (como MRU); cada escenario define qué se computa.

---

## 6. Validaciones

Aplicando las reglas de la skill de Newton, por escenario:

| Regla | Categoría |
|-------|-----------|
| `m ≤ 0` | `INVALID_DOMAIN` |
| `g ≤ 0` | `INVALID_DOMAIN` |
| `μk < 0` | `INVALID_DOMAIN` |
| `μs ≤ 0` (equilibrio) | `INVALID_DOMAIN` |
| `θ` fuera de `(0, 90)` grados | `INVALID_DOMAIN` |
| equilibrio: `F > μs·N` | `EQUILIBRIUM_VIOLATION` |
| campos insuficientes | `INSUFFICIENT_INPUTS` |

Consistencia garantizada por construcción (y a validar en tests manuales):

- `P = m·g` siempre.
- `ΣF = m·a`.
- `ΣF = 0 ⇔ a = 0` (Primera ley).
- `fr = μk·N` solo con contacto; sin contacto no hay fricción.
- `N ≥ 0` (aquí nunca negativa: no hay fuerza vertical que levante el bloque).

`errors.ts` define `NewtonError` con `category` y `field`, espejo de `MruvError` (`src/modules/mruv/errors.ts`).

---

## 7. Elementos del diagrama

Todos los DCL comparten:

- **Bloque** (móvil): cuadrado 50×50, blanco con borde negro 2px, **sin** ojo/punto interior. Único por escena (no hay `xi`/`xf`).
- **Superficie**: línea horizontal (escenarios horizontal/equilibrio) o **rampa** a `θ` (inclinado). El cuerpo colgado no tiene superficie.
- **Vectores de fuerza** (`N`, `P`, `F`, `fr`, `T`, `ΣF`, `a`): flechas negras.
- **Etiquetas**: ver §10.

**Regla de la Tercera Ley:** en un DCL nunca aparecen ambas fuerzas de un par acción-reacción actuando sobre el mismo cuerpo. El diagrama muestra solo fuerzas aplicadas al bloque.

**Cuerpo colgado:** la cuerda se representa con el vector `T` (flecha hacia arriba desde el borde superior del bloque). No requiere nodo nuevo.

---

## 8. Control de visualización de elementos

Tarjeta "Elementos del diagrama" con tabla de **4 columnas** (sin columna "Móvil": el bloque es único y siempre visible): **Var / Etiqueta / Valor / Vector**. Interruptores `role="switch"` con `aria-label`, estilo de `DiagramControlsCardMRUV`.

Filas visibles según escenario (agrupadas por física):

| Escenario | Filas |
|-----------|-------|
| superficie-horizontal | `P`, `N`, `F`, `fr`, `ΣF`, `a` |
| cuerpo-colgado | `P`, `T`, `ΣF`, `a` |
| plano-inclinado | `P`, `N`, `P∥`, `P⊥`, `fr`, `ΣF`, `a` |
| equilibrio-estatico | `P`, `N`, `F`, `fr`, `ΣF` |

Reglas de visibilidad (heredadas del patrón MRUV):

- **Etiqueta** controla si el nodo se dibuja; **Valor** añade `= {valor} {unidad}`.
- **Valor → Etiqueta**: activar Valor con Etiqueta apagada enciende Etiqueta; apagar Etiqueta apaga Valor.
- **Vector**: la visibilidad final es AND entre el toggle y la condición física (`ΣF ≠ 0`, `a ≠ 0`, `fr ≠ 0`, `P⊥` visible solo si se decide exponerla, etc.).
- Fila deshabilitada cuando la magnitud es 0 (tooltip `"{id} = 0: este elemento no se dibuja"`): p. ej. `fr` con `μk = 0`, `a = 0` en equilibrio, `ΣF = 0` en equilibrio.
- Celdas no aplicables → raya "—" con `aria-hidden`.

---

## 9. Renderizado de vectores

- Longitud de flecha **fija** (constante del layout, 80px), no proporcional a la magnitud (consistente con MRU/MRUV).
- La línea termina en la **base del triángulo**, no en la punta.
- **`P`** (peso): siempre vertical hacia abajo (marco del mundo), desde el borde inferior del bloque.
- **`N`**: perpendicular a la superficie; horizontal `↑` en superficies planas, perpendicular a la rampa en el inclinado.
- **`F`** (aplicada horizontal): borde del bloque según signo (`+` → derecha, `−` → izquierda).
- **`fr`**: opuesta a la fuerza impulsora (horizontal: opuesta a `F`; inclinado: pendiente arriba).
- **`T`**: desde el borde superior del bloque hacia arriba.
- **`ΣF`** y **`a`**: flechas indicativas cerca del bloque (en el inclinado, paralelas al plano), visibles solo cuando `ΣF ≠ 0` / `a ≠ 0` respectivamente.

---

## 10. Etiquetas

Formato estándar: `{id} = {valor} {unidad}` (ej. `P = 98 N`, `ΣF = 12.5 N`). Máx. 3 decimales (`formatValue`). Estilo Inter/Roboto, sin itálica.

| Etiqueta | Posición |
|----------|----------|
| `P` | Sobre el vector peso (o a un lado, sin superponerse al bloque) |
| `N` | Sobre el vector normal |
| `F` | Encima del vector fuerza aplicada |
| `fr` | Encima del vector de rozamiento |
| `T` | Sobre el vector tensión (arriba del bloque) |
| `ΣF` | Junto al vector fuerza neta |
| `a` | Junto al vector aceleración |
| `P∥` / `P⊥` | Sobre sus vectores de componente |

Los identificadores se renderizan con la estrategia unificada de segmentos (`renderSegments` → `<tspan>`, `identToHTML` → `<sub>` en inputs). `ΣF` se compone como texto `Σ` + `F` (o un solo segmento `ΣF`, sin subíndice).

---

## 11. Diagrama base (estado vacío)

Cuando faltan campos requeridos se renderiza únicamente:

- Superficie (línea horizontal; sin rampa)
- Bloque centrado, sin orientación (mirada neutra)
- Sin vectores ni etiquetas

A diferencia de MRU/MRUV, el DCL **no tiene eje x ni origen** — es un diagrama de cuerpo libre, no un diagrama de movimiento.

---

## 12. Página y UI

- Ruta `/generador/fuerza` (`src/router.tsx`), tarjeta en `HomePage` y link en `NavBar`. A diferencia de MRU v2, **sí** se expone en navegación.
- Layout: `grid-template-columns: 320px 1fr`, gap `1rem`, padding `2rem` (AGENTS.md > UI Conventions).
- **Card "Datos del diagrama"** (`DiagramDataCardFuerza`): selector de escenario (radio) + `InputWithUnit` por escenario. Los inputs `μk` (cinético) y `μs` (estático) se muestran **siempre** (sin leyenda "opcional"), con default `'0'` y **sin unidad** (`PlainInput`: son adimensionales). `g` visible con default 9.8 y unidad `m/s²`. Sin botón "Calcular": el motor corre automáticamente cuando hay suficientes campos. Botón "Borrar datos". Al cambiar de escenario, los inputs del escenario anterior se reinician a sus defaults.
- **Card "Elementos del diagrama"** (`DiagramControlsCardFuerza`): tabla §8. Al cambiar de escenario, los controles se reinician a los defaults del nuevo escenario.
- **Card "Apariencia"**: selector de móvil (cuadrado, persona, bicicleta, automóvil) reutilizando el patrón existente. Tipo de suelo no aplica al DCL (la superficie es línea o rampa).
- Diagrama: `DiagramSection` con pill **Diagrama / Gráficos** (estilo MRUV) y botones **Exportar SVG** / **Exportar PNG**; la pestaña "Gráficos" no tiene datos en este generador y muestra el placeholder "No hay graficos disponibles" (estado vacío en `DiagramSection`).
- **Borrar datos** resetea inputs (incluidos `μk`/`μs` a `'0'`), unidades, visibilidad, escenario y salida a defaults.

---

## 13. Verificación

- `npm run build` (typecheck + bundle, obligatorio) y `npm run lint`.
- Smoke test manual de regresión: MRU, MRUV, Plano Cartesiano.
- Smoke test por escenario de Fuerza, incluyendo: `m ≤ 0`, `μk < 0`, `θ` fuera de rango, equilibrio con `F > μs·N`, `μk = 0` (sin `fr`), `a = 0` / `ΣF = 0` (sin vectores).

---

## 14. Decisiones y supuestos

- `g` configurable (default 9.8), campo en el formulario.
- Los inputs `μk`/`μs` están **siempre visibles** en el formulario (sin leyenda "opcional"), con default `0`, aunque su escenario no los use. Esto mantiene el formulario estable al alternar escenarios; la física ignora el coeficiente que no aplica. En equilibrio estático, `μs` debe ser `> 0`, por lo que el default `0` muestra `INVALID_DOMAIN` ("El coeficiente de rozamiento estatico debe ser estrictamente mayor que 0") hasta ingresar un valor válido.
- Fricción v1: **cinética** en movimiento (`fr = μk·N`); **estática** solo en el escenario de equilibrio (`fr = F`, validado con `μs`). El caso estático del escenario horizontal (bloque que no arranca) queda fuera de v1.
- `m`, `g`, `μk`, `μs`, `θ` son escalares y **no se dibujan**; solo las fuerzas son elementos del diagrama.
- Longitud de flechas fija, no proporcional a la magnitud.
- Los escenarios se implementan en orden: superficie-horizontal → cuerpo-colgado → equilibrio-estático → plano-inclinado (el más complejo por la rotación de vectores y la rampa). El plano inclinado no debe bloquear la entrega de los demás.
- Notación de labels: `F` (aplicada), `fr` (rozamiento), `N` (normal), `P` (peso), `T` (tensión), `ΣF` (neta).
