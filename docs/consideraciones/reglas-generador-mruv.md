# Reglas del Generador MRUV

> Unifica las reglas de UI y de gráficos del generador. La física (ecuaciones, validación, resolución, signos) está en `.opencode/skills/physics/mruv-physics-domain/SKILL.md`; aquí solo se define cómo se muestra y cómo funciona el generador, no cómo se calcula.

## Motor y flujo

- El motor resuelve automáticamente al completar los 4 campos visibles (`xi`, `vi`, `a`, `t`); `xf` y `vf` son siempre calculados — sus campos están ocultos pero la lógica (estados, toggles) se conserva.
- El valor calculado se auto-rellena y se marca como computado; si el usuario lo edita, pasa a considerarse ingresado manualmente.
- Cambiar una unidad con campos llenos limpia el campo afectado y el motor lo re-computa en la nueva unidad; Enter fuerza re-evaluación.
- Toda la física se calcula en SI; las conversiones ocurren en la frontera de entrada/salida.
- Con menos de 4 campos llenos se muestra el diagrama base: eje, origen `x = 0` y una caja centrada con mirada neutra (no hay ceros físicos que deshabiliten filas).

## Diagrama

- Elementos: eje X principal sin punta de flecha, origen (tick + etiqueta `x = 0`), ticks de `xi`/`xf`, móvil(es), vectores `vi`/`vf`/`a`, flecha de `Δx` y etiquetas.
- Móvil: cuadrado 50×50 blanco con borde negro 2px, sin ojo interior; personaje configurable (cuadrado, persona, bicicleta, automóvil); hasta 2 simultáneos (uno en `xi`, otro en `xf`).
- Orientación del móvil según el signo de su velocidad (`v > 0` → derecha, `v < 0` → izquierda, `v = 0` → derecha, sin datos → neutra).
- Vectores `vi`/`vf`: longitud fija 80px, anclados al borde frontal del móvil, centrados verticalmente, dirección según el signo; la línea termina en la base del triángulo.
- Vector `a`: centrado en el eje del viewport (no entre `xi` y `xf`), debajo de la etiqueta `t`, dirección según el signo.
- Flecha `Δx`: eje secundario continuo (no dashed) bajo el principal, de `xi` a `xf`, punta según el signo de `Δx`.
- El origen no está fijo al centro: se reubica según el rango (`xi,xf > 0` → izquierda; ambos `< 0` → derecha; signos opuestos → entre ambos según sus distancias).
- Distancia mínima entre posiciones: 130px base (mitad móvil + 80px vector + mitad móvil), crece con la longitud de las etiquetas de velocidad; si no cabe, se redistribuye el sobrante proporcionalmente a las diferencias físicas.
- Posiciones de igual valor físico comparten punto en pantalla (ej. `xi = 0` coincide con el origen).
- Etiquetas: formato `{id} = {valor} {unidad}` (máx 3 decimales); `xi`/`xf` se dibujan sobre el móvil si están a < 50px del origen (subiendo 18px extra si ambos lo están), debajo del tick en caso contrario.
- Pila vertical centrada sobre el eje (arriba → abajo): `t` → `a` → vector `a` → eje.
- Caso cruce del origen (`xi < 0 < xf`): el origen permanece visible entre ambos ticks.

## Visibilidad (tabla de controles)

- Tabla de 7 filas (`xi`, `xf`, `vi`, `vf`, `a`, `t`, `Δx`) × columnas Var/Símbolo/Valor/Vector/Móvil; las columnas no aplicables muestran "—".
- Las filas se agrupan por física: Posición y Desplazamiento (xi/xf/Δx), Velocidad (vi/vf) y Aceleración y Tiempo (a/t); cada grupo repite la fila de nombres de columnas encima de sus toggles (sin subtítulos de grupo), separados por líneas divisorias.
- La etiqueta se compone de dos partes independientes: **Símbolo** (`xi`) y **Valor** (`{valor} {unidad}`), unidas por ` = ` solo cuando ambas están activas.
- El toggle Símbolo solo quita el símbolo y el signo de igual; el toggle Valor solo quita el valor.
- El tick del eje (xi/xf) se dibuja mientras al menos una de las dos partes (Símbolo o Valor) esté activa; con ambas apagadas se quita el tick y la etiqueta.
- Vector y Móvil son AND entre el toggle y la condición física (`vi ≠ 0`, `vf ≠ 0`, `a ≠ 0`, `Δx ≠ 0`).
- El vector y la etiqueta de `vi`/`vf` se ocultan si su móvil (xi/xf) está desactivado, pero los toggles de `vf` nunca se deshabilitan por el estado del móvil de `xf`.
- Filas con magnitud física 0 se deshabilitan con tooltip `"{id} = 0: este elemento no se dibuja"`; sin datos resueltos no hay ceros físicos.
- Todos los toggles por defecto ON, excepto `Δx` (símbolo, valor y vector apagados por defecto).

## Gráficos (x-t, v-t, a-t)

- Contrato de entrada: la tupla resuelta `{xi, xf, vi, vf, a, t}`; si el dominio devolvió error no se grafica nada.
- El eje X es siempre el tiempo `t` en los tres gráficos (directamente alineables entre sí); `ti = 0`, `tf = t`.
- La curva se grafica sobre `[0, t]` sin margen; el eje se extiende hasta el último tick "bonito" (5–10 ticks) y la flecha queda un paso de ticks después del último.
- Ticks "bonitos" `{1, 2, 2.5, 5, 10} × 10^n`, minimizando el overshoot sobre el máximo de datos; la geometría se deriva del nº real de ticks (`n`).
- Eje Y caso mixto (ventana que cruza 0): espaciado `340/n`, línea de 340px con tramo bajo el 0.
- Eje Y caso `y ≥ 0`: espaciado `340/(n+1)`, línea acortada una distancia de tick, gráfico centrado verticalmente.
- Serie horizontal constante `c ≠ 0`: la ventana se expande a `[0, 2c]` (o `[2c, 0]`) para dejar ≥ 2 ticks por encima de la curva; `c = 0` no se expande.
- Los ticks se recalculan sobre los valores convertidos a la unidad de visualización (unidades del formulario); cambiar de unidad re-genera los ticks.
- Sin puntos de interés marcados (`τ*` se devuelve `null`); decisión reversible calculando `-vi/a`.
- SVG fijo 400×400 con fondo blanco (`<rect fill="white">`); curva = polyline de 100 puntos, stroke `#2563eb` 2px; ejes negros con flecha.
- Etiquetas de eje: símbolo + unidad entre corchetes (`x[m]`, `v[m/s]`, `a[m/s²]`, `t[s]`) renderizadas con `<tspan>` para superíndices.
- Los 3 gráficos se proveen siempre (sin estado disabled); sin datos cada uno es un plano vacío: ejes + flechas + símbolo + unidad + títulos, sin ticks ni curva.
- La vista (Diagrama/Gráficos) y el gráfico activo se recuerdan aunque se borren datos.

## Página y UI

- Dos columnas (`320px | 1fr`) con clase de alcance `mruv-page` (estética cuaderno, tokens `--plano-*`).
- 3 cards en acordeón controlado (una abierta a la vez): "Datos del diagrama" (abierta por defecto, sin botón Calcular), "Elementos del diagrama", "Apariencia del diagrama".
- Apariencia: selector de móvil (Persona por defecto) y suelo (Pasto por defecto); con "Línea" el móvil toca el eje, con el resto el eje baja 10px y se dibuja la banda.
- `DiagramSection`: pill Diagrama/Gráficos (`role="tablist"`, vista activa predeterminada "Diagrama"), sub-tabs interactivos en Gráficos (Posición/Velocidad/Aceleración), botones "Exportar SVG"/"Exportar PNG" del elemento activo.
- Defaults: `xi = 10`, `vi = 10`, `a = 1`, `t = 10` (→ `xf = 160`, `vf = 20`); "Borrar datos" restaura inputs, unidades, toggles, apariencia y salida.
- Subíndices/superíndices por contexto: SVG con `TextSegment[]` → `<tspan>`; placeholders con `<sub>`; dropdown de unidades con `<sup>` (nunca en contextos flex).
- `a = 0` se muestra igual (curvas lineales/constantes).

## Fuera de alcance

- Escalas no lineales, auto-zoom, muestreo temporal configurable y movimiento por tramos.
- Comportamiento ante signo ambiguo (`AMBIGUOUS_SIGN`): lo resuelve la capa de dominio antes de graficar.
- Estilo visual (colores, tipografía) — pertenece a un sistema de diseño aparte.
- Un caso no cubierto aquí debe reportarse, no resolverse por inferencia.
