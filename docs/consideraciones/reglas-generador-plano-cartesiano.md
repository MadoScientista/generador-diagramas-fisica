# Reglas del Generador Plano Cartesiano

## Componentes

Dos columnas con las proporciones del generador MRUV (`grid-template-columns: 320px 1fr`).

## Columna izquierda: Tarjetas de ajustes

Fila de **plantillas rápidas (presets)** sobre las tarjetas: Estándar, Solo ejes, Primer cuadrante, Solo cuadrícula. Cada botón aplica un conjunto completo de ajustes.

Tres tarjetas desplegables (patrón `CollapsibleCard`) con comportamiento de acordeón: al abrir una se cierra la anterior, igual que en el generador MRUV. **Ejes** se abre por defecto (`useState<SettingsCard | null>('ejes')`). Orden:

1. **Ejes** (contiene los subtítulos **Eje X** y **Eje Y**, cada uno en una fila `settings-subtitle-row`: título a la izquierda y toggle de visibilidad del eje a la derecha, con línea divisoria suave `border-top` en `--plano-line` encima)
2. **General** (contiene los subtítulos **Ejes** y **Cuadrícula**; cada subtítulo lleva la misma línea divisoria suave)
3. **Apariencia**

No hay botón "Borrar datos" (es exclusivo de los generadores de física).

Cada fila de ajuste usa `settings-row`: etiqueta a la izquierda y control alineado a la derecha (`justify-content: space-between`).

### General > Ejes
- Visibilidad: toggle
- Grosor: selector formato pill con 4 opciones (1–4, sin unidad); la opción activa se rellena en el azul de los toggles (`#2563eb`)
- Color: selector de 4 swatches (Negro, Gris, Azul, Rojo — azul y rojo desaturados, `PLANO_COLOR_OPTIONS` en `defaults.ts`: `#1f2430`, `#7a8595`, `#4a7ab8`, `#b05a55`). La selección se indica con un check blanco interno (`✓`), hover con anillo `--plano-line`

### General > Cuadrícula
- Visibilidad: toggle
- Grosor: selector formato pill con 4 opciones (1–4, sin unidad); la opción activa se rellena en el azul de los toggles (`#2563eb`)
- Estilo: selector formato pill con 3 opciones representadas simbólicamente (`—` Línea, `···` Puntos, `- -` Segmentada); la opción activa se rellena en el azul de los toggles (`#2563eb`). El nombre descriptivo se expone como `aria-label`
- Color: selector de 4 swatches

### Ejes > Eje X / Eje Y
- Visibilidad: toggle integrado en la fila del subtítulo **Eje X** / **Eje Y** (patrón `settings-subtitle-row`: título a la izquierda, toggle a la derecha). No hay fila "Visibilidad" separada en `AxisSection`
- Rango: grupo de 3 columnas con las etiquetas **Min** / **Max** / **Paso** encima de un **campo segmentado único** (`axis-range-group-fields`): los 3 inputs numéricos comparten un contenedor con borde `--plano-line`, `border-radius: 6px`, divisores internos (`border-left` entre inputs) y altura 2.25rem. Al enfocar cualquier input el contenedor se resalta en `--plano-accent` con anillo. Fuente mono (IBM Plex Mono) con `font-variant-numeric: tabular-nums`, textos centrados, sin botones `+`/`−` ni spinners nativos del navegador. Paso mayor a 0 y menor o igual al mayor valor absoluto entre el mínimo y el máximo del eje, admite decimales
- Etiqueta: un **único campo de texto** **Etiqueta del eje** (`axis-label-field`, altura 2.25rem y fuente mono) cuyo valor por defecto es `x(m)` / `y(m)`. La etiqueta se escribe completa, incluida la unidad entre paréntesis; ya no hay campo separado de unidad

### Apariencia
- Color de etiquetas: selector de 4 swatches (Negro, Gris, Azul, Rojo)
- Tamaño de etiquetas: stepper numérico (8–20 px, por defecto 11)
- Fondo del plano: selector Blanco / Transparente

El único stepper numérico con forma `[- input +]` restante es el de tamaño de etiquetas (Apariencia); los groscores se eligen con selectores formato pill. Los inputs del rango de los ejes (Min/Max/Paso) son un campo segmentado único con inputs numéricos planos, centrados y sin botones, con los spinners nativos del navegador ocultos.

## Columna derecha: Tarjeta Plano Cartesiano

- Canvas 500 x 500 pixeles donde se renderiza el plano cartesiano
- Botones de exportar: **Exportar SVG** (descarga `plano-cartesiano.svg`) y **Exportar PNG** (descarga `plano-cartesiano.png` a 1000×1000, escala 2×)
- Estética "cuaderno": tarjeta con sombra suave; el lienzo `.plano-canvas` es **fondo blanco liso** (`background: white`) con borde `--plano-line` y `border-radius: 8px` — ya no tiene trama de puntos. El título de la tarjeta usa Inter (como el resto de las tarjetas); los números del plano usan fuente mono (IBM Plex Mono)
- **Vista única, sin subpestañas**: a diferencia de `DiagramSection` (la tarjeta SVG compartida de los generadores de física MRUV y Fuerza), `PlanoCartesianoCard` no tiene el pill **Diagrama / Gráficos** ni subpestañas secundarias de escenario o tipo de gráfico. El SVG se renderiza en una sola vista, en vivo ante cada cambio de ajustes. En `DiagramSection`, el pill de la cabecera alterna entre la pestaña **Diagrama** (con subpestañas de escenario si el generador las define, o el rótulo "Vista previa") y la pestaña **Gráficos** (con subpestañas por tipo de gráfico); los botones de exportar exportan el SVG de la vista activa.

> El export PNG es 100% client-side (canvas + `toBlob`, sin dependencias ni backend) por lo que funciona igual en GitHub Pages. Espera `document.fonts.ready` antes de dibujar para incluir IBM Plex Mono. Si el fondo del plano es transparente, el PNG también lo es.

## Reglas de renderizado

- El plano se re-renderiza en vivo ante cada cambio de ajustes (no hay botón "Calcular").
- **Colores**: los colores de ejes, cuadrícula y etiquetas son configurables (`settings.axes.color`, `settings.grid.color`, `settings.appearance.labelColor`). Por defecto tinta `#1f2430` y cuadrícula azul "papel milimetrado" `#4a7ab8`.
- **Fondo**: `appearance.background` es `white` (rect blanco) o `transparent` (rect sin relleno, deja ver el fondo blanco liso del contenedor).
- **Tipografía**: los números de tick y las etiquetas de los ejes usan IBM Plex Mono (`--plano-mono`). El título de la tarjeta usa Inter, igual que las tarjetas de ajustes. El exportado SVG referencia la familia por nombre con fallback a `monospace`.
- **Animación**: las tarjetas y presets entran con stagger al cargar la página (sin animación en la re-renderización del plano). Todo respeta `prefers-reduced-motion`.
- **Ticks** = múltiplos del **Paso** desde 0 dentro del rango `[min, max]`, más el mínimo y el máximo siempre (aunque no sean múltiplos del paso). Ej: Min -10, Max 10, Paso 3 → ticks -10, -9, -6, -3, 0, 3, 6, 9, 10.
- **Cuadrícula** limitada al rectángulo delimitado por los rangos de los ejes (`[xMin, xMax] × [yMin, yMax]`). Estilo "Puntos" dibuja solo puntos en las intersecciones (sin líneas).
- **Ejes**: cada eje se dibuja en la posición del 0; si 0 queda fuera del rango, el eje se ajusta al borde del área de trazado. La línea del eje se extiende un paso de tick más allá del último tick hacia el extremo positivo (donde termina la flecha). Además, si el mínimo del eje es menor a 0, el inicio de la línea también se extiende un paso de tick hacia el lado negativo (solo en el eje cuyo min sea < 0). Ambas extensiones se limitan para que no salgan del lienzo de 500 px. La línea termina en la base del triángulo de la flecha (`endX - ARROW_DEPTH` en el eje X, `endY + ARROW_DEPTH` en el eje Y), de modo que la punta de la flecha coincide con el extremo del segmento. El triángulo es isósceles: la base mide `2 × ARROW_HALF_WIDTH` (igual al ancho de un tick, `ARROW_HALF_WIDTH = TICK_SIZE`) y su profundidad `ARROW_DEPTH = 2 × TICK_SIZE`. Marca de tick con etiquetas numéricas (máx. 3 decimales) en cada división, salvo el cero del origen que sigue las reglas siguientes.
- **Etiquetas de los ejes**: la etiqueta del eje X (por defecto `x(m)`) se dibuja horizontal, centrada bajo la flecha del eje horizontal. La etiqueta del eje Y (por defecto `y(m)`) se dibuja horizontal, a la izquierda de la flecha del eje vertical (sin rotación). Es una cadena única configurable (`settings.xAxis.label` / `settings.yAxis.label`) que se renderiza tal cual, incluida la unidad entre paréntesis.
- **Cero del origen**: cuando el 0 coincide con una posición de tick y **ambos ejes son visibles**, se renderiza solo el/los cero(s) correspondientes según los mínimos de los ejes:
  1. Si `min X < 0` y `min Y < 0`: un único cero a la altura de los números del eje X, a la izquierda del eje vertical.
  2. Si `min X ≥ 0` (y `min Y < 0`): solo se renderiza el cero del eje Y.
  3. Si `min Y ≥ 0` (y `min X < 0`): solo se renderiza el cero del eje X.
  4. Si `min X ≥ 0` y `min Y ≥ 0`: se renderizan ambos ceros.

  Si un eje individual no es visible (`Eje X` o `Eje Y` desactivado), el otro eje renderiza su propio cero (siempre que 0 esté dentro de su rango) como una etiqueta de tick normal: si el eje X no es visible, el eje Y renderiza su 0 a la izquierda de su línea; si el eje Y no es visible, el eje X renderiza su 0 centrado bajo su tick. El caso 1 (cero a la izquierda del eje vertical) solo aplica cuando ambos ejes son visibles. Si la visibilidad global "Ejes" está desactivada, no se renderiza ningún cero.
- **Validación**: Min debe ser menor que Max; Paso debe ser un número mayor que 0 y menor o igual al mayor valor absoluto entre el mínimo y el máximo del eje (ej: min -50, max 20 → paso máximo 50; min -10, max 100 → paso máximo 100). Si falla, se muestra un mensaje de error en español en la tarjeta del plano.

## Navegación

- Ruta: `/generador/plano-cartesiano`
- Visible en la NavBar y en la HomePage.

## Implementación

- `src/modules/plano-cartesiano/` — `types.ts`, `defaults.ts`, `presets.ts`, `render.ts` (renderizador SVG puro, no es un `PhysicsModule`).
- `src/hooks/usePlanoCartesiano.ts` — estado de ajustes, `update` por sección, `applySettings` para presets, y generación del SVG.
- `src/hooks/useExportSVG.ts` / `src/hooks/useExportPNG.ts` — exportación SVG (Blob directo) y PNG (canvas a escala 2×).
- `src/ui/components/form/PlanoCartesianoSettingsSections.tsx` — secciones `GeneralSection` (compone `AxesSection` + `GridSection`), `AxisSection` (compone `AxisRangeFields` + `AxisLabelField`, sin fila de visibilidad), `AxesCardSection` (compone los subtítulos **Eje X** / **Eje Y** con su toggle de visibilidad en `settings-subtitle-row` y dos `AxisSection`), `AppearanceSection`, y los controles compartidos `SettingRow`, `ColorField` (swatches con check), `PillSelector` (con opción `symbolic` para el estilo de cuadrícula), `NumberStepper`, `AxisRangeFields` (grupo Min/Max/Paso segmentado) y `AxisLabelField` (campo único **Etiqueta del eje**).
- `src/ui/components/diagram/PlanoCartesianoCard.tsx` — tarjeta del plano con exportación.
- `src/pages/PlanoCartesianoGeneratorPage.tsx` — presets, composición de las tarjetas colapsables y stagger de entrada.
- Estilos: tokens de diseño (`--plano-*`) y animaciones en `src/App.css`.
