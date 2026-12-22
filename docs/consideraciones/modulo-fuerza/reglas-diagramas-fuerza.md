# Reglas del Generador Fuerza (Leyes de Newton)

> Reglas de dominio físico (ecuaciones, validación, resolución, unidades, categorías de error): `.opencode/skills/physics/newton-physics-domain/SKILL.md`. Este documento define el estado actual del generador: arquitectura, escenarios, renderizado, controles de visibilidad y UI.

---

## 1. Objetivo y arquitectura

Generador de **diagramas de cuerpo libre (DCL)** y cálculo de fuerzas para las Tres Leyes de Newton (masa constante, marco inercial). **Un solo módulo** `fuerza` (id `'fuerza'`, `FuerzaModule` en `src/modules/fuerza/index.ts`) con selector de escenario.

Pipeline reutilizado: `validate → solve (por escenario) → infer → buildScene → layout → render(SVG)`.

- **Engine propio**: `PhysicsDiagramEngineFuerza` (`src/app/engine-fuerza.ts`). Mismo patrón que MRUV: si faltan campos requeridos → `renderBase`; si no → valida → `resolveFuerza` → `infer` → `buildScene` → `layout` → `render`. Los engines no están unificados.
- **Hooks**: `usePhysicsEngineFuerza.ts` y `useFuerzaDiagram.ts` (espejo de `useMRUVDiagram`). El motor corre automáticamente cuando hay suficientes campos (sin botón "Calcular").
- **Salida del engine**: devuelve **dos SVGs** (ver §7):
  - `svg` — diagrama combinado: escena + vectores + etiquetas (viewport 476×400). Se muestra en el panel izquierdo y es lo que exporta "Exportar Escenario".
  - `dclSvg` — diagrama de cuerpo libre.

---

## 2. Escenarios

| Escenario | Tab en UI | Campos requeridos | Opcionales (default) |
|-----------|-----------|-------------------|----------------------|
| superficie-horizontal | Suelo | `m`, `F` | `μs` (0.15), `μk` (0.1), `g` (9.8) |
| cuerpo-colgado | Vertical | `m` | `a` (0), `μs` (0.15, no se usa), `μk` (0.1, no se usa), `g` (9.8) |
| plano-inclinado | Plano inclinado | `m`, `theta` | `μs` (0.15), `μk` (0.1), `g` (9.8) |
| poleas | Poleas | — | — (placeholder: "en construccion") |

- `muS`/`muK` están **siempre visibles** en el formulario, sin unidad (`PlainInput`), en ese orden (primero **estático**, luego **cinético**), defaults `'0.15'`/`'0.1'`. `g` siempre visible con unidad fija `m/s²`.
- **Valores por defecto** del formulario al cargar y tras "Borrar datos": `m = 1`, `F = 1`, `muS = 0.15`, `muK = 0.1`, `g = 9.8`; `theta`/`a` vacíos.
- Con menos campos que los requeridos → diagrama base (§10). No hay despeje genérico de variable libre; cada escenario define qué se computa.
- **Nota:** `equilibrio-estatico` sigue declarado en `FUERZA_SCENARIOS` (`src/modules/fuerza/types.ts`) pero **no está implementado** (`resolveFuerza` no lo resuelve) ni expuesto en la UI (sin tab ni filas en la tabla de controles).

---

## 3. Física por escenario (todo en SI)

| Escenario | Cálculos |
|-----------|----------|
| superficie-horizontal | `P = m·g`; `N = P`. Si `|F| ≤ μs·N` → reposo: `fr = |F|` (estática), `ΣF = 0`, `a = 0`. Si `|F| > μs·N` → desliza: `fr = μk·N`, `ΣF = F − sign(F)·fr`, `a = ΣF/m`. `F` signada: `+` derecha / `−` izquierda; `fr` se opone a `F`. |
| cuerpo-colgado | `P = m·g`; `T = m·(g + a)`; `ΣF = m·a`. Si `a = 0` → `T = P` (equilibrio). Validación: `a ≥ −g` (la cuerda no puede empujar; `T ≥ 0`). |
| plano-inclinado | `P = m·g`; `P∥ = m·g·sinθ`; `P⊥ = m·g·cosθ`; `N = P⊥`. Si `P∥ ≤ μs·N` → reposo: `fr = P∥`, `ΣF = 0`, `a = 0`. Si `P∥ > μs·N` → desliza: `fr = μk·N`, `ΣF = P∥ − fr`, `a = ΣF/m`. |

**Validaciones** (`NewtonError`, categorías `INVALID_DOMAIN` / `INSUFFICIENT_INPUTS` / `EQUILIBRIUM_VIOLATION` — esta última reservada, sin uso actual): `m > 0`, `g > 0`, `μk ≥ 0`, `μs ≥ 0`, `θ ∈ (0, 90)`, `a ≥ −g` (cuerpo-colgado). `validateFuerza` valida que los campos ingresados sean numéricos. Consistencia garantizada: `P = m·g`, `ΣF = m·a`, `ΣF = 0 ⇔ a = 0`.

**Notación de variables:** `F` (aplicada), `fr` (rozamiento), `N` (normal), `P` (peso), `T` (tensión), `ΣF` (neta), `a` (aceleración), `P∥`/`P⊥` (componentes del peso, internos `Px`/`Py`), `m`, `g`, `μk`, `μs`, `θ` son escalares y **no se dibujan**.

---

## 4. Elementos del diagrama (escena)

- **Masa (bloque)**: sprite configurable en "Apariencia" — **Masa** — (`caja_rectangular.svg` default, `refrigerador.svg`). Único por escena (no hay `xi`/`xf`), centrado sobre la superficie. Sus dimensiones definen los anclajes de los vectores.
- **Actor (persona empujando)**: sprite configurable en "Apariencia" — **Actor** — (`persona_empujando_1.svg` default). Solo en **superficie-horizontal** cuando `F ≠ 0`, siempre a la **izquierda** del bloque, **en contacto** (sin gap, `ACTOR_GAP 0`), empujando a la derecha (sprite sin voltear, orientación fija `'right'`, `actorSide: 'left'`).
- **Superficie**: línea horizontal (superficie-horizontal) o **rampa** a `θ` (`SurfaceNode`, `SURFACE_WIDTH 760`, rotada). El cuerpo colgado **no** tiene superficie.

**Reglas de escena:** el DCL no tiene eje x ni origen (no es un diagrama de movimiento). Regla de la Tercera Ley: nunca aparecen ambas fuerzas de un par acción-reacción sobre el mismo cuerpo. La cuerda en cuerpo-colgado se representa con el vector `T` (flecha hacia arriba desde el borde superior de la masa).

---

## 5. Vectores y etiquetas

**Vectores** (flechas negras; en la escena longitud fija 80px, no proporcional a la magnitud; en el DCL longitud proporcional a la magnitud, ver §7; la línea termina en la **base del triángulo**, no en la punta):

- `P` — vertical hacia abajo (marco del mundo), desde el borde inferior de la masa.
- `N` — `↑` en superficies planas; perpendicular a la rampa (`θ−90`) en el inclinado.
- `F` — horizontal según signo (`+` → derecha, `−` → izquierda); `fr` — opuesta a la fuerza impulsora.
- `T` — desde el borde superior hacia arriba.
- `ΣF` — flecha indicativa (`free: true`, `resultant: true`), visibles solo cuando `ΣF ≠ 0`; en el inclinado paralela al plano (`θ` si positiva, si no `θ+180`); en cuerpo-colgado **vertical** (`270` si positiva, `90` si negativa).
- **No se renderizan vectores que no sean fuerzas:** la aceleración `a` es una magnitud cinemática, no una fuerza, por lo que **no** se dibuja. `ΣF` es la **suma** de los vectores de fuerza; su vector se dibuja **solo** cuando el usuario lo activa, y al hacerlo apaga y deshabilita todos los demás vectores (ver §6).
- Plano inclinado (ángulos en grados): `N = θ−90`, `P∥ = θ`, `P⊥ = θ+90`, `fr = θ+180`.

Geometría en `src/core/layout-engine.ts`: anclas según `VectorNode.anchor` (`top`/`bottom`/`left`/`right`/`center`); vectores libres con offsets (`FREE_FORCE_Y_OFFSET 15`, `FREE_ACCEL_Y_OFFSET 45`; perpendiculares a la rampa `50`/`90`).

**Etiquetas en el DCL**: muestran **solo el símbolo** (ej. `P`, `N`, `F`, `fr`, `T`, `ΣF`, `P∥`, `P⊥`), sin valor ni unidad. `ΣF` = `Σ`+`F` (sin subíndice); `P∥`/`P⊥` con subíndice `∥`/`⊥`. Posición:
- **Horizontales** (sinR ≈ 0): centradas sobre la flecha, 14px arriba del vector.
- **Verticales con componente ascendente** (sinR < 0): a la **derecha** del vector (`tip.x + 10`), alineación superior con la base del triángulo de la punta (`dominant-baseline="hanging"`, `y = tip.y + ARROW_SIZE`).
- **Verticales con componente descendente** (sinR > 0): a la **izquierda** del vector (`tip.x − 10`), alineación inferior con la base del triángulo de la punta (`text-anchor="end"`, `y = tip.y − ARROW_SIZE`).

---

## 6. Control de visualización de elementos

Tarjeta **"Elementos del diagrama"** (`DiagramControlsCardFuerza`): tabla de **3 columnas** (Var / Vector / Símbolo), sin columna "Móvil" (la masa es única y siempre visible). Filas **planas** por escenario, sin subtítulos de grupo ni líneas separadoras. Interruptores `role="switch"` con `aria-label`.

Filas por escenario:
- **superficie-horizontal**: `P`, `N`, `F`, `F2`, `fr`, `ΣF`
- **cuerpo-colgado**: `P`, `T`, `ΣF`
- **plano-inclinado**: `P`, `P∥`, `P⊥`, `N`, `fr`, `ΣF`

Reglas de visibilidad:
- **Vector**: visibilidad final = AND entre el toggle y la condición física (`ΣF ≠ 0`, `fr ≠ 0`). En el DCL, un vector oculto por el toggle conserva su etiqueta (geometría individual).
- **ΣF cascading**: cuando el vector de `ΣF` se activa, se guarda snapshot del estado de Vector y Símbolo de todos los demás elementos (`OTHER_VECTOR_KEYS`), ambos se apagan y la fila se deshabilita con tooltip `"ΣF activo: solo se muestra el vector resultante"`. Al desactivar `ΣF`, se restauran los estados previos de Vector y Símbolo. `ΣF` **siempre es seleccionable** (no tiene `zeroKey`).
- **Símbolo**: se dibuja solo si Vector está activo. Si Vector se apaga, Símbolo se apaga automáticamente (recuerda el estado previo). Si Vector se reenciende, Símbolo vuelve a encenderse solo si estaba activo antes de que Vector se apagara. Cuando `ΣF` está activo, el toggle de Símbolo de las demás filas se muestra en OFF y deshabilitado (independientemente de su estado interno real).
- Fila deshabilitada cuando la magnitud es 0 (tooltip `"{id} = 0: este elemento no se dibuja"`): `fr` con `μk = 0`, `ΣF = 0`, `F = 0`.
- Al cambiar de escenario, los controles se reinician a los defaults del nuevo escenario (`defaultControlsFor` → todos activos).

---

## 7. Renderizado: dos subsecciones

La tarjeta donde se renderiza el diagrama muestra **dos SVG lado a lado** (`DiagramSection`, props `svg`/`dclSvg`; el resto de generadores sigue usando solo `svg`):

- **Izquierda — Escena (`svg`)**: la escena física **con sus vectores de fuerza y etiquetas dibujados encima** (superficie/rampa, masa (sprite), actores, vectores P/N/F/fr/T/P∥/P⊥/ΣF y etiquetas, incluidos μs/μk). Viewport compacto: **476×400** y superficie/rampa de **450px** (medida fija del generador de fuerza, más corta que la usada en MRUV), ya que solo representa los elementos gráficos, no movimiento. La visibilidad de estos vectores/etiquetas se controla desde la tarjeta "Elementos Escenario" (`scenarioControls`).
- **Derecha — DCL (`dclSvg`)**: diagrama de cuerpo libre. Círculo **negro** (diámetro **10 px**) centrado en un viewport **600×600**; los vectores de fuerza y sus etiquetas parten del círculo. Renderizador propio `renderFuerzaDCL` (`src/modules/fuerza/dcl-renderer.ts`). Las flechas usan un **algoritmo de pseudo-escalado por dirección de referencia** (ver abajo), por lo que el DCL refleja las proporciones reales entre fuerzas (p. ej. `N = Py < P`).

**Pseudo-escalado por dirección de referencia** (`findReferenceDirection` + `lengthOf`):

1. Se agrupan las fuerzas visibles **no resultantes** por ángulo (redondeado a grados). La **dirección de referencia** es el grupo con más fuerzas; empate: mayor suma de magnitudes. Se excluye `ΣF` (resultante) de este cálculo.
2. **Cadena de referencia**: se distribuye `referenceLength` proporcionalmente entre las fuerzas de la dirección de referencia, cada una con mínimo `MIN_VECTOR_LENGTH` (50px). `referenceLength = max(50, 80 × totalMagnitude / maxMagnitude)` — **sin tope superior** (para preservar proporciones cuando el mínimo infla la cadena).
3. **Otras fuerzas** (no resultantes): si su magnitud > `refDir.totalMagnitude` → `min(160, refChainTotal × 1.2)`; si es igual → `refChainTotal`; si es menor → fallback `clamp(magnitude × scale, 50, 80)`.
4. `ΣF` (resultante): siempre usa fallback estándar `clamp(|ΣF| × scale, 50, 80)`, dibujada **solo** desde el borde del círculo (`resultant: true`).

**Encadenamiento:** fuerzas con **igual dirección y sentido** se agrupan por ángulo (normalizado a `[0, 360)` y redondeado a grados) y se dibujan **una después de la otra**: la primera parte del borde del círculo y cada siguiente parte de la punta de la anterior (cabeza-cola). El orden dentro de un grupo sigue el de la escena (`P`, `N`, `F`, `fr`, `T`, `P∥`, `P⊥`, `ΣF`). **`ΣF` (resultante) nunca se encadena**: como es la suma del resto, se dibuja **solo** (desde el borde del círculo, `resultant: true`), para no parecer una fuerza adicional. Ejemplo: en superficie-horizontal, `F` (a la derecha) se dibuja sola; en cuerpo-colgado con `a > 0`, `T` (hacia arriba) se dibuja sola.

**Exportación:** en la pestaña **Diagrama**, los botones son **"Exportar Escenario"** (exporta `svg` — la escena con vectores y etiquetas, tal como se ve en pantalla — como PNG, `diagrama-fuerza.png`) y **"Exportar DCL"** (exporta `dclSvg` como PNG, `dcl-fuerza.png`), ambos vía `useExportPNG` (canvas, escala 2×). En la pestaña **Gráficos** se mantienen los botones genéricos **"Exportar SVG"/"Exportar PNG"** para el gráfico activo. Los botones personalizados se inyectan con la prop `exportButtons` de `DiagramSection` (solo el generador de fuerza la usa).

---

## 8. Diagrama base (estado vacío)

Cuando faltan campos requeridos: superficie (línea horizontal, sin rampa) + masa con el sprite seleccionado, **sin actor**, sin vectores ni etiquetas. En el DCL se muestra únicamente el círculo negro.

---

## 9. Página y UI

- Ruta `/generador/fuerza` (`src/router.tsx`), tarjeta en `HomePage` y link en `NavBar`. **Sí** se expone en navegación.
- Layout: `grid-template-columns: 320px 1fr`, gap `1rem`, padding `2rem`.
- **Tabs de escenario** (sub-tabs en `DiagramSection`): Suelo / Vertical / Plano inclinado / Poleas.
- **Card "Datos del diagrama"** (`DiagramDataCardFuerza`): inputs por escenario (`m`, `F`, `θ`, `a` con `InputWithUnit`; `μs`/`μk` siempre con `PlainInput` sin unidad, en ese orden; `g` fija). Sin botón "Calcular". Botón "Borrar datos".
- **Card "Elementos del diagrama"** (§6).
- **Card "Apariencia del diagrama"** (`DiagramAppearanceCardFuerza`): selectores **Masa** y **Actor** (estilos `appearance-card`/`appearance-field`, labels con `htmlFor`/`id`). Reemplaza al selector "Móvil" de `DiagramAppearanceCard` (que sigue usándose en MRU/MRUV).
- **`DiagramSection`**: pill **Diagrama / Gráficos** y, en la pestaña Diagrama, botones **Exportar Escenario** / **Exportar DCL** (ambos PNG). En "Gráficos", solo superficie-horizontal tiene datos: "Fuerza de roce vs Fuerza aplicada" (`FrictionVsAppliedForceGraph`); los demás muestran "No hay graficos disponibles para este escenario".
- **Borrar datos** resetea inputs (a defaults `m = 1`, `F = 1`, `μs = 0.15`, `μk = 0.1`, `g = 9.8`), unidades, visibilidad, escenario (Suelo), masa/actor y salida a defaults.

---

## 10. Archivos

**Módulo `fuerza`:** `types.ts`, `errors.ts`, `validation.ts`, `physics.ts`, `inference.ts`, `scene-builder.ts`, `dcl-renderer.ts`, `index.ts`.

**App / hooks / UI:** `src/app/engine-fuerza.ts` · `src/hooks/usePhysicsEngineFuerza.ts` · `useFuerzaDiagram.ts` · `src/pages/FuerzaGeneratorPage.tsx` · `DiagramDataCardFuerza.tsx` · `DiagramControlsCardFuerza.tsx` · `DiagramAppearanceCardFuerza.tsx`.

**Core extendido (aditivo, no rompe MRU/MRUV/Plano Cartesiano):**
- `types.ts` — `CharacterType` nuevos (caja/refrigerador/personas empujando), `VectorNode.angle`/`anchor`/`free`, nodo `SurfaceNode`, `actorSide`.
- `units.ts` — `N`/`kN`, `kg`/`g`, `deg`.
- `format.ts` — `parseIdentifier`/`identToHTML` para `P`, `N`, `F`, `fr`, `T`, `sumF`, `Px`, `Py`.
- `layout-engine.ts` — anclas de vectores, vectores rotados/libres, superficie/rampa, actor (`ACTOR_GAP 0`).
- `renderer.ts` — `renderVector` vertical/rotado, `renderSurface`.
- `sprite-registry.ts` — sprites de masa y actores (raw SVG → data URI).
- `DiagramSection.tsx` — vista dividida `svg`/`dclSvg` y prop `exportButtons` (botones PNG personalizados); `App.css` — `.diagram-section-split` (dos paneles, apilado en responsive).

---

## 11. Verificación

- `npm run build` (typecheck + bundle, obligatorio) y `npm run lint`.
- Smoke test de regresión: MRU, MRUV, Plano Cartesiano.
- Smoke por escenario de Fuerza: `m ≤ 0`, `μk < 0`, `μs < 0`, `θ` fuera de rango, `a < −g` (cuerpo-colgado), transición estático→cinético en Suelo (`|F|` vs `μs·N`) y Plano (`P∥` vs `μs·N`), `ΣF = 0` (sin vector), `a` no se dibuja, encadenamiento de fuerzas en DCL (resultante nunca encadenada), pseudo-escalado por dirección de referencia y cascading de `ΣF` (activar vector apaga y deshabilita los demás, desactivar restaura).
