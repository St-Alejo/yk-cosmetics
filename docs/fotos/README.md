# Fotos de estudio (R8-A)

Orden de trabajo en `data/fotos-plan.json` (lo arma `scripts/plan_fotos.py`) y revisión una por una en
`data/fotos-estudio.json`. Cada foto se genera en ChatGPT a partir de la foto del catálogo, con el prompt
del plan (`/STUDIO /SOFTLIGHTING /ULTRAREALISTIC /4K`, fondo transparente), y se compara contra la real
antes de montarla con `scripts/fotos_estudio.py` y `scripts/enriquecer.py`.

Estados:

- **aprobada**: misma pieza, mismos colores y mismo texto que la real; se monta primero en la ficha.
  Un texto que en la real no se lee (cortado, tapado o borroso) no se inventa: el reintento lo quita
  y la nota de la ficha lo dice.
- **directa**: la del catálogo ya está bien (nivel 1, nítida, completa y de frente); no se regenera.
- **descartada**: el texto o el empaque no coinciden después de un reintento, o la real no deja
  comprobarlo; se queda la real.
- **pendiente**: todavía no se ha hecho.

## Tanda 1 · prioridad 1

Hoja: [tanda-01.jpg](tanda-01.jpg) (real a la izquierda, estudio a la derecha).

- **18 aprobadas:** P010, S007, P037, T004, S002, S005, S008, S004, P001, P003, L003, L008, R002, R004,
  R006, R008, C004 y C005. Cuatro necesitaron el único reintento: P010 (marca y WATERPROOF), S004 (sello
  «The Mii's»), P001 (AQUA RESIST completo) y C004 (etiquetas ESSENCE, TONER y CREAM). S007 y T004
  estaban descartadas de la ronda con Codex y ahora salieron bien a la primera.
- **3 descartadas:** P005 (la banda y la cursiva del tubo no se leen en la real), L005 (el chorro tapa el
  texto chino del cartón y ChatGPT lo completó) y C003 (el globo de texto siguió distinto tras el
  reintento).
- **22 directas:** P089, L018, L021, R018, R047, R056, C006, S006, P002, P007, P008, L001, L004, L006,
  L007, R001, R003, R005, R007, C002, C007 y C008.

Conteo al cerrar la tanda 1: 56 aprobadas, 22 directas, 3 descartadas y 572 pendientes de 653.

## Tanda 2 · cierre de prioridad 1

Hoja: [tanda-02.jpg](tanda-02.jpg).

- **14 aprobadas:** B003, B005, B008, A004, A005, A008, N002, S009, S011, S014, S018, S028, S030 y S031.
  Cinco necesitaron el único reintento, y en todas el fallo fue el mismo: ChatGPT completó un texto que
  en la real no se lee o cambió el interior de la tapa:
  - S009: escribió «Paiilis BEAUTY». La flor es el logo de Paulis (comprobado en paulismakeup.co), así
    que queda «Paulis», sin la palabra pequeña que en la real no se lee.
  - S014: puso el tigre dentro de la tapa. Ahora la tapa lleva su espejo entero.
  - S018: cambió el espejo por la portada con «KALIYABEAUTY®». Ahora el espejo va en el marco azul con
    los monstruos.
  - S028: escribió «MIRANDA», pero en la real ese nombre sale cortado. Ahora la tapa queda transparente
    y lisa.
  - A005: añadió una línea al pie de la bolsa. Ahora el pie queda liso.
- **0 descartadas.**
- **11 directas:** B001, B004, A001, A002, A003, A007, N001, N003, N006, N007 y N008.

Conteo total en `data/fotos-plan.json`: 70 aprobadas, 33 directas, 3 descartadas y 547 pendientes de
653. La prioridad 1 (99 referencias) queda completa. Desde la tanda 3 sigue la prioridad 2.
