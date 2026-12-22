# Reglas del submódulo vertical

1. Diagrama

- Solo trabaja con cuerpos "colgados" por cables, cuerdas, cadenas o similares
- Los cables, cuerdas, cadenas, etc, deben ser dibujadas con elementos svg como líneas u otros elementos útiles
- Los vectores de fuerza se dibujan en los bordes superior e inferior del cuerpo
- Los valores e unidades de medida van a la derecha del vector cuando este apunta hacia arriba, y a la izquierda cuando este apunta hacia abajo.
- Debe existir un gap mínimo de 30px entre el grupo valor-unidad-de-medida y el vector
- Cuando solo existe una cuerda/cadena/cable/etc, la masa cuelga directamente desde él
- La base en la que se encuentra la tabla en caso de tener dos o más cuerdas/cables/... se ubica justo debajo de la masa, y su ancho es 30px más grande hacia ambos extremos horizontales.
- Cuando hay dos o más cuerdas/cables/cadenas/etc la masa se ecuentra sobre una base que puede ser una tabla y las cuerdas se posicionan espaciadas de igual manera tomando como referencia los extremos de la tabla o base en la que se encuentra la masa.

2. Datos del diagrama

- Peso 1 P1, Peso 2, P2, Peso 3 P3. 
- Tensión 1 T1, Tensión 2 T2, Tensión 3 T3
- Masa 1 m1, Masa 2 m2, Masa 3 m3
- Aceleración a
- Sumatoria de fuerzas - Fuerza neta ΣF

Por defecto para los Datos de Peso, Tensión y Masa debe aparecer un único campo para casda uno P1, T1 y M1, y debe aparecer un botón + Agregar Peso, + Agregar Tensión y + Agregar Masa donde corresponda

3. Elementos del escenario

- Var, Símbolo, Valor, Vector para cada uno de los datos del diagrama según corresponda. Deben generarse dinámicamente según los elementos que el usuario haya agregado (P2, T3, M2, etc)

4. Elementos del diagrama

- La masa puntual representa la suma de todas las masas del ejercicio. 
- Los vectores se encadenan cola-flecha-cola-flecha en el sentido que corresponda.
- La única fuerza que no se encadena es la fuerza neta - sumatoria de fuerza ΣF
- Al mostrar la fuerza neta, se quitan todas las otras fuerzas.

5. Cálculos

- Los cálculos siguen la skill de Newton
