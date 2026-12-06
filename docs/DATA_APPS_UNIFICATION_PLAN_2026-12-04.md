# Unificar Echo, Lumina, Beacon y Tempo: estado y plan (2026-12-04)

Echo: aprobados y aplicados los puntos 1–3 de §4 (E92).

## 1. Hecho (Lumina, Beacon, Tempo; la barra de pestañas también en Echo)

| Área | Ahora |
|---|---|
| Barra de pestañas | pestañas · Setup · New analysis ··· **Analysis settings · Export** (al final, a la derecha). Beacon solo tiene Export |
| Export | mismo orden: Excel · tablas para pegar (Prism, Copy table) · ficheros · curvas · imagen · lo propio de cada app |
| Cabecera de la placa | nombre del análisis · resumen · tipo de ensayo · Clear all |
| Placa | la misma hoja de estilos (PlateKit): pestañas de placas, pasos, pocillos, panel de selección, leyenda |
| Gestos | clic, arrastrar, ⇧, ⌘, doble clic (toma la serie o el compuesto), flechas, Esc, Supr, clic derecho |
| Setup | Assay · Readings · Controls · Compounds · Review; pie con Clear all; el nombre es "Assay ID" |
| Clear all | la misma pregunta; ⌘Z lo deshace |
| Resultados de Lumina | fuera de rango se lee `> dosis máxima` (el número ajustado, en el tooltip); flags en palabras; columnas `Compound` y `Flags`. Excel, CSV y Labbook conservan número y código |

## 2. La norma para una app de datos

1. **Orden de trabajo:** Assay → Readings → Controls → Compounds → Review, en Setup y en la placa.
2. **Lo que afecta a todo el análisis** (ajustes, exportar) va al final de la barra de pestañas; lo que afecta a una vista, dentro de esa vista.
3. **Un pocillo** es un cuadrado redondeado; control verde, cero o fondo azul, compuesto en su color de paleta.
4. **Un valor fuera de las dosis** es una cota (`>` / `<`). Un flag en pantalla son palabras; en los ficheros, el código.
5. **Un número registrado no se reescribe:** cambia cómo se enseña, no lo que se exporta.
6. **Una cosa, un nombre:** Assay ID, Compound, Flags, Analysis settings, Clear all, Copy table.
7. **Un estilo, una fuente:** MenuKit (barra, menús), PlateKit (placa), SetupKit, ResultsKit, ChartKit.

## 3. Lo que aún difiere entre Lumina, Beacon y Tempo

| Fase | Qué | Hoy | Propuesta | Tamaño |
|---|---|---|---|---|
| A | Pasos sobre la placa | Lumina: Gradient · Compounds · Controls · Names · Readings. Beacon y Tempo: Readings · Controls · Compounds (+ Tracer) | Readings · Controls · Compounds en las tres; en Lumina, Gradient y Names pasan a ser modos dentro de Compounds | grande |
| B | Panel de selección | Lumina: Gradient / Compounds / Control. Beacon y Tempo: serie / compuesto / control | Series · Compound · Control · Normalise, mismos campos en el mismo orden | media |
| C | Página de resultados | tres disposiciones distintas | tabla a la izquierda, curva a la derecha, calidad de placa debajo | media |
| D | Unidades | Lumina tiene botón Units; Beacon y Tempo no | Units en las tres | media |
| E | Ajustes en Beacon | no tiene Analysis settings | añadirlo con sus límites de QC (R², SD) | pequeña |
| F | Export sin datos | Tempo abre el menú (Open project); Lumina y Beacon avisan | dejarlo así, o llevar "Open project" a las tres | pequeña |

Orden recomendado: B → A → C → E → D.

## 4. Echo: 1–3 hechos; 4–7 pendientes

| # | Echo hoy | Las otras tres | Propuesta | Riesgo |
|---|---|---|---|---|
| 1 ✔ | Setup y New analysis a la derecha de la barra | justo después de las pestañas | moverlos junto a las pestañas | bajo |
| 2 ✔ | Export dentro de la barra de Results (con Compare y Copy table) | al final de la barra de pestañas | subir Export; Compare y Copy table se quedan en Results | bajo |
| 3 ✔ | Ajustes dentro de Setup › Analysis | botón Analysis settings (Lumina, Tempo) | botón que abre ese paso de Setup | bajo |
| 4 ✔ | Columnas Flag (Yes/No) + Reason con códigos (`R2=0.73; SD=26.7`) | una columna Flags en palabras | una columna Flags en palabras; ficheros iguales | medio: cambia la tabla que lees a diario |
| 5 ✔ | DC50 ya sale como `> 1080` (cota); LogDC50 y pDC50 siguen con el número ajustado y el motivo dice `EC50>range` | `> dosis máxima` en todo | la cota también en LogDC50 y pDC50 y el motivo en palabras; ficheros iguales | medio |
| 6 | "Sample ID" | "Compound" | mantener Sample ID en Echo (viene del picklist) | — |
| 7 | Placa propia (source / destination, 384) | PlateKit | solo adoptar pocillo y colores de control | alto si se hace entero: no lo recomiendo |

Recomendación: 4 y 5 después de verlos en una copia con tus datos.

Vista previa de 4 y 5 (2026-12-06): copia fuera del repositorio, `~/Desktop/Echo_preview_flags/echo_preview.html`. Una columna Flags con un chip por motivo, en palabras; la cota en DC50, LogDC50 y pDC50. Copy table y los datos son idénticos a los de Echo (comprobado). Sin cubrir en la copia: la tabla de varios ensayos, el tooltip de la pestaña Plate y el informe.

Aplicado a Echo (2026-12-06, E93): `flagWords`/`flagChips`; tabla de Results, tarjeta de la curva, tabla Compare, tooltip de Plate y PDF de curvas dicen los motivos en palabras; Excel, CSV, Copy table, Labbook y Hit Finder siguen con `Flag` y `Flag_Reason` en códigos. Las casillas Flag y Reason de Setup › Output siguen mandando los ficheros; en pantalla cualquiera de las dos enciende la columna Flags.

## 5. Cómo no vuelve a separarse

- `tools/platekit/` + `tools/sync_platekit.py` (en `static_checks.sh`).
- `tools/platekit_invariants.mjs` (PK1–PK14, en CI): placa, gestos, barra, Export, Setup, Clear all, cotas.
- `tools/menu_invariants.mjs`: barra, menús, tema.
- `tools/menukit/tabend.css`: el final de la barra, una fuente para las cuatro apps. `echo_invariants.mjs` E92: la barra de Echo.
