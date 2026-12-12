# Mi aula · Aplicaciones

Portal educativo autónomo para 2.º ciclo de Primaria (3.º y 4.º) adaptado y mejorado a partir del sitio original, con servidor propio en Node.js sin dependencias externas, registro docente con persistencia local, códigos cortos de sesión y códigos QR.

## Arranque rápido

```bash
node server.js
```

Por defecto se abre en `http://localhost:3000` (puedes cambiar el puerto con `PORT=8080 node server.js`).

## Estructura del proyecto

- `server.js` — Servidor HTTP y API REST sin dependencias externas (persistencia atómica en `data/aula-db.json`).
- `public/index.html` — Portal principal con buscador, filtros por área, favoritas, recientes y acceso por código corto.
- `public/abrir.html` — Selector de modo (*Práctica libre* vs. *Trabajo en el aula*) con filtro por curso, alumnos invitados, código corto y código QR SVG generado en local.
- `public/docente.html` — Panel docente protegido con PIN (PIN inicial: `1234`):
  - Resumen con métricas globales y tabla de sesiones con detalle actividad por actividad.
  - Gestión de la lista de clase (alta individual e importación en lote) e informes por alumno.
  - Control de visibilidad de aplicaciones y alta de recursos externos.
  - Exportación a CSV (compatible con Excel/LibreOffice) e impresión limpia.
- `public/registro.js` — Puente `window.Aula` compatible con todas las aplicaciones integradas, con barra superior de estado, cronómetro activo, contador de aciertos, pantalla completa y cola offline.
- `public/apps/` — Las 20 aplicaciones interactivas integradas, organizadas por bloques de contenido y limpias de scripts externos:
  1. `mercadito` — El mercadito
  2. `palabras` — Taller de palabras (prefijos, sufijos, polisémicas, sinónimos, aumentativos, diminutivos, compuestas y gentilicios)
  3. `ortografia` — Taller de ortografía (Ruta DUA, tildes, mayúsculas, puntos, letras dudosas y signos en listas)
  4. `calculadora` — Calculadora bloqueada
  5. `numero-protagonista` — El número protagonista
  6. `penaltis-tablas` — Penaltis de las tablas
  7. `taller-problemas` — Taller de problemas paso a paso (con filtro «Datos que sobran»)
  8. `clases-palabras` — Clases de palabras, verbos y oraciones (con taller unificado de conjugación, tiempos verbales y modalidad)
  9. `expresion-oral` — Taller de Expresión Oral
  10. `calculo-mental` — Cálculo mental exprés (con ×10/×100/×1.000 y propiedades asociativa y conmutativa)
  11. `operaciones-caja` — Operaciones y división en caja
  12. `dictados` — Taller de dictados con audio
  13. `reloj-medidas` — Taller de reloj y medidas
  14. `fracciones-decimales` — Fracciones, decimales y porcentajes
  15. `geometria-robot` — Geometría y el robot de las flechas
  16. `taller-escritura` — Taller de escritura guiada (conectores, lenguaje figurado y 8 tipologías)
  17. `graficos-datos` — Gráficos, tablas y probabilidad (barras, pictogramas, tablas, líneas/moda y azar)
  18. `lectura` — El club de lectura (8 lecturas, talleres de detectives, perfil lector y fichas)
  19. `pizarra-aula` — Pizarra de aula y estaciones (temporizador visual, semáforo de voz, equipos cooperativos y pizarra por turnos PDI)
  20. `logica-balanzas` — Club de lógica y balanzas (balanzas visuales, vitrinas con solución única y patrones/máquinas de reglas)
