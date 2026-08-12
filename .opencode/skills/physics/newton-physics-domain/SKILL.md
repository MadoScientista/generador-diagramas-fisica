---
name: newton-physics-domain
description: Dominio físico para problemas de las Tres Leyes de Newton. Contiene únicamente reglas físicas, relaciones matemáticas, restricciones, inferencias y validaciones necesarias para construir ecuaciones, realizar cálculos y verificar coherencia física. No contiene información pedagógica ni reglas de representación gráfica.
---

# Dominio: Tres Leyes de Newton

## Alcance

Aplicable únicamente a:

- Mecánica clásica.
- Marcos de referencia inerciales.
- Masa constante.
- Dinámica traslacional de cuerpos rígidos tratados como partículas.

---

# Magnitudes Fundamentales

## Fuerza

Símbolo:

F

Unidad SI:

N

Tipo:

Vector.

Restricciones:

- Puede ser positiva, negativa o nula según el sistema de referencia.
- Se suma vectorialmente.

Inferencias:

- La fuerza neta determina la aceleración.

---

## Masa

Símbolo:

m

Unidad SI:

kg

Tipo:

Escalar.

Restricciones:

- m ∈ ℝ
- m > 0

Validaciones:

- m ≤ 0 → dominio inválido.

---

## Aceleración

Símbolo:

a

Unidad:

m/s²

Tipo:

Vector.

Inferencias:

- Tiene la dirección y sentido de la fuerza neta cuando la masa es constante.

---

# Primera Ley de Newton

Condición:

ΣF = 0

Inferencias:

- a = 0
- El cuerpo permanece en reposo o en movimiento rectilíneo uniforme.

Validaciones:

- ΣF = 0 y a ≠ 0 → inconsistencia física.
- a = 0 no implica v = 0.
- v constante implica a = 0.

---

# Segunda Ley de Newton

Ecuación fundamental:

ΣF = m·a

Aplicabilidad:

- Masa constante.
- Marco de referencia inercial.

Despejes válidos:

F = m·a

a = ΣF / m

m = ΣF / a

Inferencias:

- ΣF = 0 ⇒ a = 0.
- ΣF ≠ 0 ⇒ a ≠ 0.

Validaciones:

- Toda aceleración calculada debe satisfacer ΣF = m·a.
- Si m es constante, fuerza y aceleración son colineales.

---

# Tercera Ley de Newton

Para toda interacción entre dos cuerpos A y B:

F(A→B) = −F(B→A)

Restricciones:

- Igual magnitud.
- Sentido opuesto.
- Misma línea de acción.
- Actúan sobre cuerpos distintos.
- Existen simultáneamente.

Validaciones:

- Nunca deben aparecer ambas fuerzas en el diagrama de un mismo cuerpo.
- No pueden cancelarse entre sí durante el análisis de un único cuerpo.

---

# Principio de Superposición

La fuerza neta es la suma vectorial de todas las fuerzas externas.

ΣF = ΣFi

Restricciones:

- No sumar magnitudes.
- Todas las operaciones son vectoriales.

---

# Fuerzas Habituales

## Peso

Variable:

P

Relación:

P = m·g

Dirección:

Campo gravitatorio.

Restricciones:

- Requiere existencia de campo gravitatorio.

Validaciones:

- Debe cumplir P = m·g.
- Magnitud ≥ 0.

---

## Fuerza Normal

Variable:

N

Restricciones:

- Solo existe con contacto.
- Es perpendicular a la superficie.

Validaciones:

- Sin contacto → N = 0.
- N < 0 → modelo físico inconsistente.

---

## Tensión

Variable:

T

Restricciones:

- Solo existe mediante cuerda, cable o elemento equivalente.
- Actúa en la dirección del elemento.
- Solo transmite tracción.

Validaciones:

- No puede existir sin elemento transmisor.
- No puede empujar.

---

## Fuerza Elástica

Variable:

Fe

Relación:

Fe = -k·x

Restricciones:

- k > 0
- Solo existe si existe deformación.

Validaciones:

- x = 0 ⇒ Fe = 0.

---

## Fricción Estática

Variable:

Fs

Relación:

0 ≤ Fs ≤ μs·N

Restricciones:

- Solo existe con contacto.
- Se opone a la tendencia de movimiento relativo.

Validaciones:

- Fs > μs·N → inconsistencia física.

---

## Fricción Cinética

Variable:

Fk

Relación:

Fk = μk·N

Restricciones:

- Solo existe durante deslizamiento.
- μk > 0

Validaciones:

- Sin contacto → Fk = 0.

---

# Sistemas de Fuerzas

## Fuerzas Externas

Contribuyen a ΣF.

---

## Fuerzas Internas

No modifican la fuerza neta del sistema completo.

---

# Descomposición Vectorial

Puede realizarse en cualquier sistema de coordenadas conveniente.

Restricciones:

- Todas las fuerzas deben expresarse en la misma base antes de sumarse.

Validaciones:

- No mezclar componentes pertenecientes a distintas bases.

---

# Equilibrio Mecánico

Condición:

ΣF = 0

Inferencias:

- a = 0

No implica:

- reposo.

Puede existir:

- movimiento con velocidad constante.

---

# Coherencia Física

## Relaciones obligatorias

Debe cumplirse simultáneamente:

- ΣF = m·a
- P = m·g (cuando corresponda)
- Fs ≤ μs·N
- Fk = μk·N

---

## Restricciones generales

- No existen fuerzas sin interacción física.
- Toda fuerza posee un agente que la ejerce.
- Toda interacción produce un par acción-reacción.
- La fuerza neta solo considera fuerzas aplicadas al mismo cuerpo.

---

# Validaciones Automáticas

## Masa

Error si:

- m ≤ 0

---

## Fuerza Neta

Error si:

- ΣF = 0 y a ≠ 0
- ΣF ≠ 0 y a = 0

---

## Acción-Reacción

Error si:

- Ambas fuerzas aparecen actuando sobre el mismo cuerpo.

---

## Fuerza Normal

Error si:

- N < 0 bajo el supuesto de contacto.

---

## Fricción Estática

Error si:

- Fs > μs·N

---

## Fricción Cinética

Error si:

- Existe Fk sin contacto.

---

## Tensión

Error si:

- Existe tensión sin cuerda.
- La tensión empuja.

---

## Fuerza Elástica

Error si:

- k ≤ 0
- Existe fuerza elástica sin deformación.

---

## Peso

Error si:

- P ≠ m·g cuando g es constante.

---

# Inferencias Permitidas

Puede inferirse:

- ΣF = 0 ⇒ a = 0.
- a ≠ 0 ⇒ ΣF ≠ 0.
- v constante ⇒ a = 0.
- a = 0 ⇏ v = 0.
- Sin contacto ⇒ N = 0.
- Sin contacto ⇒ Fricción = 0.
- Sin deformación ⇒ Fe = 0.
- Sin cuerda ⇒ T = 0.

---

# Errores Conceptuales

Detectar como error:

- Aplicar acción y reacción sobre el mismo cuerpo.
- Sumar fuerzas de cuerpos distintos.
- Aplicar ΣF = m·a a un sistema con masa variable.
- Modelar fricción sin contacto.
- Modelar tensión sin elemento transmisor.
- Modelar fuerza normal sin contacto.
- Permitir masa negativa o nula.
- Omitir fuerzas externas declaradas en el problema.
- Incluir fuerzas inexistentes según las condiciones físicas del problema.

---

# Supuestos del Dominio

Esta skill asume, salvo indicación explícita en el problema:

- Mecánica clásica.
- Masa constante.
- Campo gravitatorio uniforme.
- g constante.
- Cuerdas ideales.
- Poleas ideales.
- Resortes ideales.
- Sin efectos relativistas.
- Sin efectos cuánticos.
- Sin resistencia del aire.
- Sin fuerzas no especificadas.