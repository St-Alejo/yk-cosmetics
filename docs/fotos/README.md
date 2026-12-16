# Fotos de estudio (R8-A)

Orden de trabajo en `data/fotos-plan.json` (lo arma `scripts/plan_fotos.py`) y revisión una por una en
`data/fotos-estudio.json`. Cada foto se genera en ChatGPT a partir de la foto del catálogo, con el prompt
del plan (`/STUDIO /SOFTLIGHTING /ULTRAREALISTIC /4K`, fondo transparente), y se compara contra la real
antes de montarla con `scripts/fotos_estudio.py` y `scripts/enriquecer.py`.

Estados:

- **aprobada**: misma pieza, mismos colores y mismo texto que la real; se monta primero en la ficha.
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

Conteo total en `data/fotos-plan.json`: 56 aprobadas, 22 directas, 3 descartadas y 572 pendientes de
653. De prioridad 1 quedan 18 pendientes.
