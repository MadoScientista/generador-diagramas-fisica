# Reglas de UI — Generador Fuerza (Leyes de Newton)

> Las reglas de dominio físico (ecuaciones, validación, resolución, unidades, categorías de error) están en `.opencode/skills/physics/newton-physics-domain/SKILL.md`.

---

## 1. Elementos del diagrama

Todo diagrama de Fuerza (diagrama de cuerpo libre, DCL) contiene:

- **Bloque (móvil)**: cuadrado 50×50, blanco con borde negro 2px, **sin** ojo/punto interior. Único por escena (no hay `xi`/`xf`). El tipo de personaje es configurable (cuadrado, persona, bicicleta, automóvil), pero siempre se dibuja un solo móvil.
- **Superficie**: línea horizontal (escenarios horizontal/equilibrio) o **rampa** a `θ` (plano inclinado). El cuerpo colgado **no** tiene superficie.
- **Vectores de fuerza** (`P`, `N`, `F`, `fr`, `T`, `ΣF`, `a`): flechas negras, longitud fija 80px (no proporcional a la magnitud).
- **Etiquetas**: ver §4.

**Regla de la Tercera Ley:** en un DCL nunca aparecen ambas fuerzas de un par acción-reacción sobre el mismo cuerpo. El diagrama muestra solo las fuerzas aplicadas al bloque.

**Cuerpo colgado:** la cuerda se representa con el vector `T` (flecha hacia arriba desde el borde superior del bloque). No requiere nodo nuevo.

**Sin eje ni origen:** a diferencia de MRU/MRUV, el DCL no tiene eje x ni origen — es un diagrama de cuerpo libre, no de movimiento.

---

## 2. Escenarios

Un solo módulo `fuerza` con 4 escenarios (`FuerzaScenarioInfo` en `src/modules/fuerza/types.ts`, indexado por id en `FUERZA_SCENARIOS`):

| Escenario | Campos requeridos | Filas en tabla de visibilidad |
|-----------|-------------------|-------------------------------|
| superficie-horizontal | `m`, `F` | `P`, `N`, `F`, `fr`, `ΣF`, `a` |
| cuerpo-colgado | `m` | `P`, `T`, `ΣF`, `a` |
| equilibrio-estatico | `m`, `F`, `muS` | `P`, `N`, `F`, `fr`, `ΣF` |
| plano-inclinado | `m`, `theta` | `P`, `N`, `P∥`, `P⊥`, `fr`, `ΣF`, `a` |

- `g` es opcional (default `9.8 m/s²`), visible en el formulario con unidad fija.
- `muK` es opcional (default 0) en superficie-horizontal y plano-inclinado.
- `a` es opcional (default 0 → equilibrio) en cuerpo-colgado.
- Con menos campos que los requeridos se renderiza el diagrama base (§5). No hay despeje genérico de variable libre; cada escenario define qué se computa.

---

## 3. Control de visualización de elementos

Tarjeta **"Elementos del diagrama"** (`DiagramControlsCardFuerza`) con tabla de **4 columnas** (Var / Etiqueta / Valor / Vector). No hay columna "Móvil": el bloque es único y siempre visible. Interruptores `role="switch"` con `aria-label`, estilo de `DiagramControlsCardMRUV`.

Filas visibles según escenario (agrupadas por física):
- superficie-horizontal: **Peso y normal** (`P`, `N`), **Fuerza aplicada y rozamiento** (`F`, `fr`), **Resultante y aceleración** (`ΣF`, `a`)
- cuerpo-colgado: **Peso y tensión** (`P`, `T`), **Resultante y aceleración** (`ΣF`, `a`)
- equilibrio-estatico: **Peso y normal** (`P`, `N`), **Fuerza aplicada y rozamiento** (`F`, `fr`), **Resultante** (`ΣF`)
- plano-inclinado: **Peso y componentes** (`P`, `P∥`, `P⊥`), **Normal y rozamiento** (`N`, `fr`), **Resultante y aceleración** (`ΣF`, `a`)

Reglas de visibilidad (heredadas del patrón MRUV):
- **Etiqueta** controla si el nodo se dibuja; **Valor** añade `= {valor} {unidad}`.
- **Valor → Etiqueta**: activar Valor con Etiqueta apagada enciende Etiqueta; apagar Etiqueta apaga Valor.
- **Vector**: visibilidad final = AND entre el toggle y la condición física (`ΣF ≠ 0`, `a ≠ 0`, `fr ≠ 0`).
- Fila deshabilitada cuando la magnitud es 0 (tooltip `"{id} = 0: este elemento no se dibuja"`): `fr` con `muK = 0`, `a = 0`/`ΣF = 0` en equilibrio, `F = 0` ingresada por el usuario.
- Celdas no aplicables → raya "—" con `aria-hidden`.
- Al cambiar de escenario, los controles se reinician a los defaults del nuevo escenario (`defaultControlsFor(scenario)` → todos los elementos con Etiqueta/Valor/Vector activos).

---

## 4. Renderizado de vectores y etiquetas

### 4.1 Vectores

- Longitud de flecha **fija** (constante del layout, 80px). La línea termina en la **base del triángulo**, no en la punta.
- **`P`** (peso): vertical hacia abajo (marco del mundo), desde el borde inferior del bloque.
- **`N`**: perpendicular a la superficie; `↑` en superficies planas, perpendicular a la rampa en el inclinado.
- **`F`** (aplicada horizontal): borde del bloque según signo (`+` → derecha, `−` → izquierda).
- **`fr`**: opuesta a la fuerza impulsora (horizontal: opuesta a `F`; inclinado: pendiente arriba).
- **`T`**: desde el borde superior del bloque hacia arriba.
- **`ΣF`** y **`a`**: flechas indicativas cerca del bloque (en el inclinado, paralelas al plano), visibles solo cuando `ΣF ≠ 0` / `a ≠ 0` respectivamente.

### 4.2 Geometría en el layout

- Vectores anclados (`P`, `N`, `F`, `fr`, `T`) parten del borde del bloque según `anchor` (`top`/`bottom`/`left`/`right`); `F`/`fr` se centran verticalmente en el borde del bloque, `P`/`N` desde el borde inferior, `T` desde el superior.
- Vectores libres (`ΣF`, `a`) se offsetean verticalmente sobre la superficie (`FREE_FORCE_Y_OFFSET 15` / `FREE_ACCEL_Y_OFFSET 45`) o perpendicularmente a la rampa (`FREE_FORCE_PERP_OFFSET 50` / `FREE_ACCEL_PERP_OFFSET 90`).
- En el plano inclinado el bloque rota junto con la rampa: los vectores anclados usan `angle` (grados): `N = θ−90`, `P∥ = θ`, `P⊥ = θ+90`, `fr = θ+180`, `ΣF = θ` (si positiva) o `θ+180`, `a` igual que `ΣF`.
- El nodo `SurfaceNode` posiciona la rampa (ancho `SURFACE_WIDTH 760`) en la base del bloque, rotada `θ`.

### 4.3 Etiquetas

Formato estándar `{id} = {valor} {unidad}` (ej. `P = 98 N`, `ΣF = 12.5 N`). Máx. 3 decimales (`formatValue`). Estilo Inter/Roboto, sin itálica.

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

Identificadores con la estrategia unificada de segmentos (`renderSegments` → `<tspan>`, `identToHTML` → `<sub>` en inputs). `ΣF` se compone como `Σ` + `F` (sin subíndice); `P∥`/`P⊥` usan subíndice `∥`/`⊥`.

---

## 5. Diagrama base (estado vacío)

Cuando faltan campos requeridos se renderiza únicamente:
- Superficie (línea horizontal; sin rampa)
- Bloque centrado, sin orientación (mirada neutra)
- Sin vectores ni etiquetas

---

## 6. Página y UI

- Ruta `/generador/fuerza` (`src/router.tsx`), tarjeta en `HomePage` y link en `NavBar`. **Sí** se expone en navegación.
- Layout: `grid-template-columns: 320px 1fr`, gap `1rem`, padding `2rem` (AGENTS.md > UI Conventions).
- **Card "Datos del diagrama"** (`DiagramDataCardFuerza`): selector de escenario (radio) + `InputWithUnit` por escenario según `requiredFields`. `g` visible con default 9.8 y unidad fija `m/s²`. Los campos opcionales se marcan con "opcional". Sin botón "Calcular": el motor corre automáticamente cuando hay suficientes campos. Botón "Borrar datos".
- **Card "Elementos del diagrama"** (`DiagramControlsCardFuerza`): tabla §3. Al cambiar de escenario, los controles se reinician a los defaults del nuevo escenario.
- **Card "Apariencia"** (`DiagramAppearanceCard`): selector de móvil (cuadrado, persona, bicicleta, automóvil) reutilizando el patrón existente. Tipo de suelo no aplica al DCL (la superficie es línea o rampa).
- Diagrama: `DiagramContainer` (svg/error/errorDetail).
- **Borrar datos** resetea inputs, unidades, visibilidad, escenario y salida a defaults.

---

## 7. Notas de implementación

- `useFuerzaDiagram` recibe `scenario` como prop (lo maneja la página); al cambiar de escenario no se borran los campos, solo se reinician los controles.
- `useDiagramControls.resetControls(next?)` acepta un objeto opcional: la página lo usa para reiniciar los controles del nuevo escenario.
- El engine (`PhysicsDiagramEngineFuerza`) valida los campos requeridos del escenario; con menos de los requeridos devuelve el diagrama base sin errores.
- El campo `a` en cuerpo-colgado se convierte con `aUnit`; la aceleración resultante y las fuerzas siempre se calculan en SI.
