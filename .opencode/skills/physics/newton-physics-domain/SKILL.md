---

name: newton-physics-domain
description: Dominio físico para modelar problemas de las Tres Leyes de Newton y construir Diagramas de Cuerpo Libre (DCL). Contiene únicamente leyes, relaciones, restricciones y validaciones físicas necesarias para identificar fuerzas, construir DCL y formular ecuaciones de movimiento. No contiene reglas pedagógicas, de estilo visual ni de implementación.
----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

# Dominio: Tres Leyes de Newton y DCL

## Alcance

* Mecánica clásica.
* Marco de referencia inercial.
* Masa constante.
* Movimiento traslacional.
* Cuerpos tratados como partículas o cuerpos rígidos sin dinámica rotacional.

# Magnitudes

## Fuerza

* Símbolo: F.
* Unidad SI: N.
* Magnitud vectorial.
* Toda fuerza corresponde a una interacción física.
* La fuerza neta es la suma vectorial de las fuerzas externas.

## Masa

* Símbolo: m.
* Unidad SI: kg.
* Magnitud escalar.
* m > 0.

## Aceleración

* Símbolo: a.
* Unidad SI: m/s².
* Magnitud vectorial.

# Leyes de Newton

## Primera Ley

ΣF = 0 ⇒ a = 0.

* Si a = 0, la velocidad es constante.
* a = 0 no implica v = 0.

## Segunda Ley

ΣF = m·a

* Se aplica al cuerpo o sistema seleccionado.
* Todas las fuerzas deben expresarse en la misma base antes de sumar componentes.
* Con m > 0, ΣF y a tienen la misma dirección y sentido.

## Tercera Ley

Para una interacción entre A y B:

F(A→B) = −F(B→A)

* Igual magnitud.
* Sentido opuesto.
* Misma línea de acción.
* Actúan sobre cuerpos distintos.
* Ambas fuerzas corresponden a la misma interacción.

# Fuerzas

## Peso

P = m·g

* Requiere campo gravitatorio.
* Dirección: campo gravitatorio local.
* En un campo gravitatorio uniforme, g es constante.

## Normal

* Requiere contacto entre superficies.
* Es perpendicular a la superficie.
* Es ejercida por la superficie sobre el cuerpo.
* Para contacto unilateral: N ≥ 0.

## Tensión

* Requiere cuerda, cable o elemento transmisor equivalente.
* Actúa a lo largo del elemento.
* Solo transmite tracción.

## Fuerza elástica

Fe = −k·x

* k > 0.
* Requiere deformación respecto de la posición de referencia.
* Actúa a lo largo del elemento elástico.
* Su sentido es restaurador.

## Fricción estática

0 ≤ Fs ≤ μs·N

* Requiere contacto.
* Es paralela a la superficie.
* Se opone a la tendencia de movimiento relativo.
* No necesariamente Fs = μs·N.

## Fricción cinética

Fk = μk·N

* Requiere contacto y deslizamiento relativo.
* Es paralela a la superficie.
* Se opone al movimiento relativo.
* μk > 0.

# Sistemas de fuerzas

* Una fuerza es externa o interna según el sistema seleccionado.
* Para un cuerpo aislado, todas las fuerzas ejercidas por otros cuerpos son externas.
* Para un sistema compuesto, las interacciones entre sus componentes son internas.
* Las fuerzas internas no contribuyen a la fuerza neta del sistema completo.

# Construcción del DCL

## Selección del sistema

1. Determinar el cuerpo o sistema que será analizado.
2. Aislarlo conceptualmente de su entorno.
3. Definir el límite del sistema antes de clasificar las fuerzas.

## Identificación de fuerzas

Para cada interacción del cuerpo con su entorno:

1. Identificar el agente que ejerce la interacción.
2. Determinar si la interacción produce una fuerza sobre el cuerpo.
3. Determinar dirección y sentido según la naturaleza de la interacción.
4. Incluir la fuerza en el DCL.

Reglas:

* Incluir todas las fuerzas externas relevantes.
* No incluir fuerzas internas al sistema analizado.
* No incluir fuerzas que no correspondan a una interacción existente.
* Cada interacción debe representarse una sola vez.

## Reglas geométricas de las fuerzas

* Peso: dirección del campo gravitatorio.
* Normal: perpendicular a la superficie de contacto.
* Fricción: paralela a la superficie de contacto.
* Tensión: dirección de la cuerda o cable.
* Fuerza elástica: dirección del eje del elemento elástico.
* Fuerza aplicada: dirección y sentido establecidos por la interacción.

## Acción-reacción en el DCL

* Un DCL individual contiene únicamente la fuerza del par acción-reacción que actúa sobre el cuerpo analizado.
* La fuerza de reacción pertenece al DCL del otro cuerpo.
* Las fuerzas de un par acción-reacción nunca se cancelan dentro del DCL de un único cuerpo.

## Contactos múltiples

* Cada contacto independiente puede producir su propia normal.
* Cada contacto independiente puede producir su propia fricción.
* La normal de cada contacto es perpendicular a su superficie.
* La fricción de cada contacto depende del movimiento relativo en ese contacto.

## Sistemas de varios cuerpos

* Para cada cuerpo individual se construye su propio DCL.
* Para el sistema completo se excluyen las fuerzas internas.
* Una fuerza puede ser externa para un cuerpo e interna para un sistema que lo contiene.
* No mezclar en un mismo DCL fuerzas correspondientes a cuerpos distintos.

# Ejes y componentes

* Los ejes de coordenadas deben definirse antes de formular las ecuaciones de componentes.
* Pueden elegirse según la geometría del problema.
* Todas las fuerzas deben expresarse en la misma base.
* La elección de ejes no modifica las fuerzas físicas.
* La aceleración debe expresarse en la misma base que las fuerzas.

# Reglas de modelado

* La velocidad no es una fuerza.
* La aceleración no es una fuerza.
* La fuerza neta no es una interacción adicional.
* No se agrega ΣF como fuerza independiente cuando ya están representadas las fuerzas que la componen.
* El movimiento del cuerpo no constituye una fuerza.
* ΣF = 0 no implica que el cuerpo esté en reposo.
* La normal no es necesariamente igual al peso.
* La fricción estática no es necesariamente μsN.
* Acción y reacción no actúan sobre el mismo cuerpo.

# Validaciones

## General

Error si:

* m ≤ 0.
* Una fuerza no tiene interacción física asociada.
* Una fuerza externa relevante fue omitida.
* Una fuerza actúa sobre otro cuerpo distinto del analizado.
* Una fuerza aparece duplicada.
* Una fuerza interna fue incluida en el DCL de un cuerpo donde no corresponde.

## Newton

Error si:

* ΣF = 0 y a ≠ 0.
* ΣF ≠ 0 y a = 0.
* Las fuerzas de acción-reacción se cancelan en el DCL de un único cuerpo.

## Normal

Error si:

* Existe N sin contacto.
* N < 0 bajo contacto unilateral.
* N no es perpendicular a la superficie.

## Fricción

Error si:

* Existe fricción sin contacto.
* Fs > μsN.
* La fricción estática no se opone a la tendencia de movimiento relativo.
* Existe fricción cinética sin deslizamiento.
* La fricción cinética no se opone al movimiento relativo.

## Tensión

Error si:

* Existe tensión sin elemento transmisor.
* La tensión actúa fuera de la dirección del elemento.
* La tensión representa compresión.

## Fuerza elástica

Error si:

* k ≤ 0.
* Existe fuerza elástica sin deformación.
* La fuerza no actúa a lo largo del elemento.
* La fuerza no tiene sentido restaurador.

# Inferencias permitidas

* ΣF = 0 ⇒ a = 0.
* a = 0 ⇒ v constante.
* a ≠ 0 ⇒ ΣF ≠ 0.
* Sin contacto ⇒ N = 0.
* Sin contacto ⇒ fricción = 0.
* Sin cuerda o elemento transmisor ⇒ T = 0.
* Sin deformación ⇒ Fe = 0.
* Las fuerzas de acción-reacción tienen igual magnitud y sentido opuesto, pero actúan sobre cuerpos distintos.

# Supuestos

Salvo indicación explícita del problema:

* Mecánica clásica.
* Marco de referencia inercial.
* Masa constante.
* Campo gravitatorio uniforme.
* g constante.
* Cuerdas ideales.
* Poleas ideales.
* Resortes ideales.
* Sin resistencia del aire.
* Sin efectos relativistas.
* Sin efectos cuánticos.
* Sin dinámica rotacional.
