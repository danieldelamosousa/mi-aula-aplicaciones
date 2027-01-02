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
- `public/apps/` — Las aplicaciones interactivas integradas, organizadas por bloques de contenido y limpias de scripts externos:
  1. `mercadito` — El mercadito
  2. `palabras` — Taller de palabras (prefijos, sufijos, polisémicas, sinónimos, aumentativos, diminutivos, compuestas y gentilicios)
  3. `ortografia` — Taller de ortografía (tildes, mayúsculas, puntos, letras dudosas y signos en listas)
  4. `calculadora` — Calculadora bloqueada
  5. `numero-protagonista` — El número protagonista
  6. `penaltis-tablas` — Penaltis de las tablas
  7. `taller-problemas` — Taller de problemas paso a paso (con filtro «Datos que sobran»)
  8. `clases-palabras` — Clases de palabras, verbos y oraciones (con taller unificado de conjugación, tiempos verbales y modalidad)
  9. `expresion-oral` — Taller de Expresión Oral
  10. `calculo-mental` — Cálculo mental exprés (con cadenas de operaciones de 2 a 4 pasos, ×10/×100/×1.000 y propiedades asociativa y conmutativa)
  11. `operaciones-caja` — Operaciones y división en caja
  12. `dictados` — Taller de dictados con audio
  13. `reloj-medidas` — Taller de reloj y medidas
  14. `fracciones-decimales` — Fracciones, decimales y porcentajes
  15. `geometria-robot` — Geometría y el robot de las flechas
  16. `taller-escritura` — Taller de escritura guiada (conectores, lenguaje figurado y 8 tipologías)
  17. `graficos-datos` — Gráficos, tablas y probabilidad (barras, pictogramas, tablas, líneas/moda y azar)
  18. `lectura` — El club de lectura (80 lecturas, reto diario y perfil lector)
  19. `pizarra-aula` — Pizarra de aula y estaciones (temporizador visual, semáforo de voz, equipos cooperativos y pizarra por turnos PDI)
  20. `logica-balanzas` — Club de lógica y balanzas (balanzas visuales, vitrinas con solución única y patrones/máquinas de reglas)
  21. `matematicas-manipulativas` — Matemáticas manipulativas (Regletas, Ábaco y Bloques multibase)
  22. `detectives-error` — Detectives del error
  23. `misiones` — Misiones de la vida cotidiana
  24. `arquitectos` — Arquitectos
  25. `banco-aula` — El banco del aula
  26. `mi-agenda` — Mi agenda
  27. `numeros-romanos` — Números romanos
  28. `laboratorio-palabras` — Laboratorio de palabras
  29. `constructor-oraciones` — Constructor de oraciones
  30. `detectives-lengua` — Detectives de Lengua
  31. `de-palabras-a-texto` — De palabras a texto
  32. `detectives-lectura` — Detectives de lectura
  33. `ruta-acentuacion` — Ruta de acentuación
  34. `laboratorio-lectura` — Laboratorio de lectura
  35. `entrenamiento-tablas` — Entrenamiento de tablas (producto, factor oculto, división inversa y mezcla)
  36. `laboratorio-medidas` — Laboratorio de medidas (báscula, trasvases, regla, estimación y capacidad)
  37. `diccionario` — Detectives del diccionario (orden, palabras guía, entradas, lemas, contexto y abreviaturas)
  38. `operaciones-combinadas` — Operaciones combinadas en árbol o en línea
  39. `taller-division` — Taller de la división
  40. `comunicacion-lenguas` — Comunicación y lenguas
  41. `taller-poesia` — Taller de poesía

  42. `gimnasio` — Gimnasio de funciones ejecutivas. Recuerda secuencias, cambia de regla y organiza tareas con apoyos visuales y auditivos.

  43. `exploradores` — Exploradores y orientación. Busca tesoros, usa la brújula y crea recorridos con balizas para el patio.

  44. `prensa` — Detectives digitales. Contrasta fuentes y distingue noticias, opiniones, anuncios y mensajes engañosos.

  45. `mosaicos` — Puzles geométricos. Gira, voltea y encaja las piezas del tangram, los pentominós y los mosaicos.

  46. `argumenta` — ¿Siempre, a veces o nunca? Prueba afirmaciones con ejemplos y contraejemplos. Defiende tus ideas en equipo.

## Talleres interactivos y orientación

Las diez ampliaciones se abren en las tarjetas de Matemáticas manipulativas (Geoplano y De un vistazo), El mercadito (Recuerda la compra), Gráficos y datos (Laboratorio de azar), Fracciones y decimales (Construye equivalencias), Geometría y robot (Transformaciones), Laboratorio de lectura (Juega con sonidos y Bingo), Taller de escritura (Estudio de cómic) y Expresión oral (Escucha y coloca). El buscador abre directamente cada taller.

En la práctica puedes ajustar el nivel o activar el modo adaptativo. Al pedir otro reto, tres éxitos seguidos sin ayuda permiten subir un nivel y un fallo facilita la ronda siguiente. Las consignas orales dependen de la voz española del dispositivo. Si falta, se ofrece texto. En tareas guiadas se usan preguntas breves del contenido. Para la actividad manipulativa completa, entra en la aplicación desde el catálogo y selecciona trabajo en el aula.

En Exploradores, Diseña genera un enlace y un QR de práctica libre con la secuencia de casillas. Plano del patio permite cargar una imagen local, marcar controles, guardar el plano numerado y descargar el QR de cada control. Distribuye los QR, pulsa Iniciar recorrido e introduce las claves leídas en orden. El plano y las claves de edición se guardan en esta pestaña (`sessionStorage`) y se pierden al cerrarla.

En el estudio de cómic guarda una copia local antes de cerrar. La sesión registrada recoge el guion para revisión docente. Los ejemplos y contraejemplos de razonamiento se revisan de forma separada del acierto en la clasificación.

## Fase 20.2 · Matemáticas competenciales

Misiones propone quince situaciones encadenadas con documentos simulados. Arquitectos permite apilar cubos, comparar vistas y dibujar sobre cuadrícula. El banco del aula y Mi agenda tienen tarjetas propias. Los marcadores antiguos con `?seccion=banco` o `?seccion=agenda` llevan a su práctica libre. La cuenta ficticia dura hasta recargar la página.

Los retos ofrecen cuatro ritmos, lectura y pistas. En sesión registrada se recogen las respuestas por paso. Construcción libre y Mi cuenta permiten experimentar sin calificación. En Tareas y apoyos y en Banco de ejercicios los 36 contenidos se trabajan mediante preguntas independientes, con tablas de alturas en los retos de cubos. El docente puede editar el criterio sugerido al generar ejercicios.

## Fases 18 y 19 · Trabajo personalizado

En **Panel docente → Tareas y apoyos**, elige una de estas opciones.

- **Entrena tu memoria** prepara una ronda individual al generar los QR del día. Elige el área, entre 1 y 10 ejercicios y cinco intervalos crecientes en días. Se usan hasta 1000 eventos de intento o solución por alumno, sin sesiones colectivas ni excluidas. Se priorizan errores y ayudas. Un acierto posterior en esa misma sesión no borra el fallo. Se recuperan preguntas del banco y multiplicaciones reconocidas, o se genera otro reto del mismo contenido. La práctica variada completa la ronda.
- **Banco de ejercicios** permite crear, duplicar, editar y eliminar preguntas de test, respuesta corta, problemas, lecturas, dictados y escritura abierta. Selecciona hasta 30 para una vista previa o una tarea con QR. Los textos abiertos se revisan en el detalle de sesión. En las respuestas cortas se respetan tildes, mayúsculas y signos. El dictado requiere síntesis de voz.
- **Importar desde Excel** descarga un modelo CSV para abrir en Excel. Conserva los encabezados, guarda como XLSX e importa la primera hoja o pega celdas. Hasta 100 filas por lote. El archivo se lee localmente. Las imágenes se añaden desde el editor. La copia integral JSON incluye el banco (900 kB). Cada tarea guarda una copia de sus preguntas.
- **Ajustar dificultad** actúa en tareas guiadas compatibles y repasos. Tras tres aciertos autónomos se puede subir de nivel en el contenido. Tras errores repetidos, se ofrecen apoyos si están habilitados. Las pruebas conservan su nivel. En el banco se conservan los enunciados. El Club de lectura sigue usando sus apoyos por párrafo.
- **Modo dirigido** oculta el catálogo al volver a la portada en la misma pestaña mientras haya tareas dirigidas abiertas. Es una ayuda de navegación. En dispositivos compartidos, limpia la lista al cambiar de alumno.

Se reutiliza la tabla de planificación existente. El lector local de XLSX se generó con read-excel-file 9.3.26 (exportación readSheet de universal-single-thread) y esbuild 0.28.2 con --bundle --format=esm --minify. Licencias en public/scripts/excel-LICENSE.txt.

## Fase 20.1 · Matemáticas manipulativas

Dentro de Matemáticas manipulativas puedes cambiar de material sin perder el reto durante la sesión. Detectives del error tiene su propia tarjeta. Ambas aplicaciones incluyen cuatro ritmos, pistas, reinicio y solución después de un intento. En el portal se puede elegir práctica libre o trabajo registrado. El perfil individual ajusta el ritmo inicial. Las actividades comparten los contenidos con el repaso diario.

- En Regletas se puede tocar o arrastrar cada pieza hasta la fila. Tocar una pieza colocada la retira.
- El ábaco permite tocar cuentas o modificar cada columna de una en una. Al cruzar una decena se hace el intercambio.
- Los bloques permiten representar números y cambiar diez piezas por una mayor o al revés. Se comprueba tanto el valor como la composición.
- En Detectives se decide si la operación está bien. En cada bloque de diez casos se incluyen cuatro correctos en posiciones variables. Si hay un error, se señala una posición, se corrige el resultado completo y se elige una explicación. La comprobación final usa la operación inversa. El modo Mixto alterna las cuatro operaciones. En el banco y las tareas guiadas se responde con el resultado correcto, aunque coincida con el propuesto.

En Tareas y apoyos hay 13 contenidos de opción múltiple. Desde Banco de ejercicios → Crear ejercicios de Matemáticas manipulativas se generan preguntas de respuesta corta para asignar. El criterio sugerido es editable. El acceso desde la tarjeta del portal permite usar las piezas interactivas.

## Fases 20.3 a 20.7

- En **Herramientas** se activa el cambio de ritmo para las rondas siguientes. Tres aciertos seguidos al primer intento sin ayuda suben un nivel y dos pasos fallados al primer intento lo reducen. En pareja se alternan los roles dentro de la misma sesión. El cuaderno de operaciones se usa en pantalla. El último reto ordinario y las maquetas guardadas se pueden recuperar en la misma pestaña.
- En **Banco de ejercicios** se puede personalizar el enunciado, las opciones, la solución y el criterio de una pregunta generada antes de guardarla. Tras un intento fallido el alumno puede indicar lo que ha revisado. La indicación se incorpora a la siguiente respuesta registrada.
- **Arquitectos** incorpora giros de 90 grados, colocación directa de cubos, tres ranuras de guardado para construcción libre y cuatro talleres. En Diseña tu ciudad se aceptan diferentes planos si cumplen las condiciones de superficie y conexión.
- **Misiones** permite comparar dos planes en las ocho situaciones nuevas hasta pedir una pista o enviar la primera respuesta. Las distancias, precios y horarios son simulados.
- **Mi agenda** combina relojes, cambios de año, años bisiestos y un horario diario con vista semanal. El calendario de práctica solo descuenta fines de semana y los días que se marquen expresamente. Los extremos del intervalo cuentan.
- En **El banco del aula**, Mi cuenta, Cajero y huchas y Sobrevive al mes son simulaciones independientes. El cajero conserva el total entre cuatro depósitos. El simulador puntúa el cálculo semanal y deja las elecciones de consumo para la reflexión final. Los saldos se reinician al recargar.

## Fase 21 · Lengua por bloques

El portal presenta catorce aplicaciones en cinco bloques. Cada una conserva su identificador, enlace de entrada, favoritos e historial. Los enlaces de la antigua unidad 3 muestran un selector por contenido.

| Bloque | Aplicaciones | Actividades |
| --- | --- | --- |
| Palabras y gramática | Taller de palabras, Laboratorio de palabras, Clases de palabras, Constructor de oraciones y Detectives de Lengua | Letras, sílabas, familias, antónimos, compuestas, raíces y afijos. Oraciones por colores y Detectives gramaticales con casos correctos e incorrectos. |
| Ortografía y dictados | Taller de ortografía, Ruta de acentuación y Taller de dictados | Ruta de acentuación, reconstrucción con piezas, diptongos e hiatos y práctica con audio. |
| Lectura | El club de lectura, Detectives de lectura y Laboratorio de lectura | Biblioteca y talleres de comprensión. |
| Escritura | Taller de escritura guiada y De palabras a texto | Ordenar fragmentos, usar conectores y redactar. |
| Expresión oral | Taller de Expresión Oral | Ocho estaciones y tarjetas de oralidad. |

En Palabras, Clases de palabras, Ortografía y Escritura, Piezas permite escoger una actividad y escucharla. Se puede tocar cada pieza en orden o arrastrarla. El modo automático ajusta el ritmo. Los cuatro ritmos manuales son apoyos de práctica, sin equivalencia fija con cursos. En práctica libre no se envían respuestas. En sesión registrada, al cerrar Piezas se vuelve a la actividad anterior.

## Fase 22 · Matemáticas por bloques

Las 20 apps de Matemáticas conservan sus identificadores y sus enlaces. Los botones del catálogo permiten saltar a cada bloque y el buscador admite el nombre del bloque. El portal y la versión sin conexión comparten la clasificación de `public/scripts/catalogo.js`.

| Bloque | Aplicaciones |
| --- | --- |
| Numeración y fracciones | El número protagonista, Números romanos, Matemáticas manipulativas y Fracciones, decimales y porcentajes |
| Cálculo mental y tablas | Cálculo mental exprés, Penaltis de las tablas, Entrenamiento de tablas y Calculadora bloqueada |
| Operaciones y problemas | Operaciones y división en caja, Detectives del error y Taller de problemas paso a paso |
| Medidas, dinero y vida cotidiana | Taller de reloj y medidas, Mi agenda, El mercadito, El banco del aula y Misiones de la vida cotidiana |
| Geometría y espacio | Geometría y el robot de las flechas y Arquitectos |
| Lógica, datos y probabilidad | Club de lógica y balanzas y Gráficos, tablas y probabilidad |

## Fase 21.1 · Talleres de Lengua

En Piezas, dentro de Palabras, Clases de palabras, Ortografía y Escritura, se puede elegir un curso de práctica de 1.º a 4.º. El ritmo regula las ayudas y los distractores de los retos sin cambiar el curso elegido. En «Curso automático» se mantiene la progresión según el ritmo. Los cursos son una orientación didáctica interna y no cambian el perfil del alumno ni el filtro de 3.º y 4.º del catálogo.

- **Laboratorio de palabras** permite combinar bases y afijos. Si una construcción no está en el banco, invita a consultarla. En 1.º se trabaja primero con sufijos.
- **Constructor de oraciones** combina sujeto, adjetivo, verbo y complementos. A partir de 2.º añade lugar, en 3.º tiempo y en 4.º finalidad.
- **Detectives** combina ejercicios de concordancia con tres modalidades de revisión de ortografía, significado y puntuación. En todas puede aparecer una frase correcta.
- **De palabras a texto** permite añadir oraciones a párrafos editables, escuchar el borrador e imprimirlo. La guía pasa de dos partes en 1.º a cuatro en 4.º.

Las creaciones abiertas se mantienen en memoria por curso mientras la página sigue abierta. Se puede imprimir antes de salir. En De palabras a texto se puede enviar el texto voluntariamente al docente. La creación libre utiliza 3.º por defecto. Los retos cerrados en sesión registrada conservan el seguimiento de intentos y pistas. El audio requiere síntesis de voz del dispositivo.

## Tarjetas independientes de la fase 21.1

El directorio usa el catálogo de `functions/_lib/core.mjs`. Cada tarjeta dispone de su propio identificador para enlaces, favoritos, sesiones y QR. Las plantillas antiguas de banco, agenda y talleres de detectives se actualizan al usarlas. Las sesiones ya emitidas mantienen su identificador. Los sellos del pasaporte corresponden a las 34 apps curriculares. Pizarra es de uso colectivo.

| Bloque | Tarjetas añadidas |
| --- | --- |
| Numeración y fracciones | Números romanos |
| Medidas, dinero y vida cotidiana | El banco del aula y Mi agenda |
| Palabras y gramática | Laboratorio de palabras, Constructor de oraciones y Detectives de Lengua |
| Ortografía y dictados | Ruta de acentuación |
| Lectura | Detectives de lectura |
| Escritura | De palabras a texto |

Grupos iguales y sumas repetidas se mantiene en Penaltis de las tablas. Las creaciones libres no reciben puntuación automática. En Mejora este texto se registran las respuestas cerradas y el envío de reescrituras es voluntario. Sus sesiones de aula identifican la tarjeta utilizada. En las tareas dirigidas se ofrecen ejercicios cerrados de práctica relacionados con cada tarjeta.

## Buscar una actividad concreta

Las tarjetas muestran accesos internos cuando la consulta coincide con una actividad o sus sinónimos. Prueba «grupos iguales», «perímetro», «poesía» o «lectura eco». El nombre de la tarjeta abre la app como siempre. El enlace inferior selecciona el taller tras elegir cómo trabajar. Si la app requiere elegir nivel, la selección se mantiene al entrar.

Los enlaces y los QR generados desde esa pantalla conservan el parámetro `actividad`. Introducir solo el código de sesión abre la aplicación general. El HTML autónomo incluye los términos de búsqueda y abre la aplicación general. Para añadir un acceso, declara la clave, el texto, los sinónimos y el control correspondiente en `public/scripts/catalogo.js`.

## Laboratorio de lectura

En Lengua → Lectura hay ocho talleres con cuatro niveles y rondas de 5, 10, 15 o 20 ejercicios. Se puede escuchar el modelo con la síntesis de voz del dispositivo o leerlo en pareja. La ventana destaca una parte del texto y permite avanzar sin límite de tiempo.

En una sesión de aula, la autoevaluación o valoración acompañada se consulta en el detalle de respuestas. Las preguntas de comprensión registran sus intentos aparte. No se graba audio ni se califica automáticamente la lectura oral. Las tareas dirigidas ofrecen ejercicios cerrados de sílabas y entonación. En práctica libre el resumen corresponde únicamente a la ronda actual.

Cada nivel contiene 150 palabras separadas en sílabas, 300 palabras de uso escolar (incluyen las 150 anteriores sin separar) y 150 pseudopalabras. Se presentan tres palabras por ejercicio en Palabras frecuentes y en Pseudopalabras sin filtro. Sílabas y Pseudopalabras admiten filtros de directas, inversas, mixtas y trabadas.

Las cinco modalidades de lectura tienen 25 escenas propias cada una. Cada escena combina tres o cuatro variantes con cuatro grados de extensión. Por nivel hay 100 versiones en Frases progresivas, Grupos de palabras y Entonación y 75 en Lectura eco y Lectura repetida. Las rondas no repiten escena y ordenan las lecturas por complejidad aproximada.

El historial local prioriza entradas pendientes y luego recupera las menos recientes. Solo se marca una lectura al avanzar. El navegador separa práctica libre y sesiones de aula identificadas por participante o grupo. El historial de selección no se sincroniza entre dispositivos. Los resultados del aula se siguen enviando al registro docente.

## Duelo de penaltis en la PDI

Desde Penaltis de las tablas, elige **Duelo PDI · 2 a 4 jugadores**. Selecciona el número de participantes. Cada color identifica una portería y su marcador. En una PDI multitáctil se puede jugar a la vez.

Elige una o varias tablas y pulsa «Empezar duelo». El grupo empieza tras la misma cuenta atrás. Cada gol suma un punto y cada fallo resta uno, incluso por debajo de cero.

- **Tanda clásica**. Todos reciben las mismas multiplicaciones en distinto orden y disponen de 5, 10 o 20 tiros sin límite de tiempo.
- **Contrarreloj**. Dura 30, 60 o 90 segundos. Gana la puntuación más alta cuando acaba el tiempo. Los aciertos y los errores se muestran durante el mismo intervalo.
- **Pausa**. Detiene el juego para todos y permite continuar tras otra cuenta atrás o abandonar la partida. Se activa también si se oculta la página.

El resumen muestra goles, fallos, puntos, mejor racha y una lista desplegable de operaciones falladas con sus soluciones. Si hay empate en cabeza, solo quienes comparten el primer puesto disputan la tanda extra de tres tiros por persona. La revancha recupera la configuración inicial. Los resultados son locales y no se añaden a los informes individuales.

### Mapa de aprendizaje

En el panel docente, abre **Mapa de aprendizaje** y elige alumno, área, aplicación, contenido y periodo. Pulsa una celda para revisar ejercicios e indicar ayuda docente. La demostración usa datos ficticios y los cambios de ayuda se pierden al recargar.

- El mapa consulta hasta 300 sesiones individuales por estudiante. Excluye sesiones descartadas y de grupo. Solo cuenta omisiones si la aplicación registra el salto. Las respuestas escritas se muestran aparte.
- La autonomía mide aciertos al primer intento sin ayuda. Los límites se toman del cuaderno. Las propuestas de grupos son orientativas. La evolución por criterio utiliza solo evidencias docentes evaluables. Los CSV requieren asignar columnas al importar en Additio.

### Buscar, practicar y repasar

En la portada, escribe «tabla del 7», «devolver el cambio», «diptongos» o «qué hora es». Las sugerencias conservan los filtros activos. Usa la flecha hacia abajo para llegar a los enlaces. Intro abre una sugerencia única y Escape borra la búsqueda. El buscador admite tildes, plurales y una errata en palabras de cinco o más letras.

En práctica libre, abre **Ajustes → Mi progreso**. Puedes volver a intentar hasta 40 ejercicios con errores sin cambiar la puntuación. El repaso compara tu respuesta con una respuesta correcta anterior o con el resultado del penalti. Si falta una referencia, el ejercicio queda para revisión personal. Tras recargar la misma pestaña en menos de una hora, se recuperan los contadores y los retos aritméticos compatibles. El estado visual de cada juego depende de la aplicación.

**Ayuda paso a paso** ofrece tres orientaciones por área. En una sesión registrada, pedir esta ayuda en un ejercicio activo cuenta como una pista. El repaso final está desactivado en pruebas y rotaciones. Para proteger la privacidad al proyectar, la barra y el resumen común no muestran los nombres.

Antes de restaurar, comprueba los recuentos y la fecha de la copia. Las copias parciales solo se pueden fusionar. Guarda los archivos de respaldo en un lugar privado. La sincronización de respuestas pendientes requiere abrir una sesión registrada en el mismo navegador y que la sesión anterior siga siendo válida.

### Sesiones en redes compartidas

Por red y ventana de 10 minutos se admiten 90 solicitudes individuales y 15 solicitudes de lotes, con contadores independientes. Una petición fallida tras el control de acceso también puede consumir cuota. Al agotarla, la API devuelve HTTP 429 y comunica los segundos de espera en `Retry-After`. Las sesiones abiertas siguen funcionando. La práctica libre no consume estas cuotas. Node y Pages usan `SESSION_LIMITS` en `functions/_lib/core.mjs`.

### Comprobaciones

Usa Node 22 actualizado o superior y Python 3.12. Desde la raíz del proyecto, en un entorno virtual de Python, ejecuta

```sh
npm test
python3 -m pip install -r tests/requirements.txt
python3 -m playwright install chromium
npm run test:browser
```

Puedes definir `CHROMIUM` con la ruta de un ejecutable local. GitHub Actions ejecuta las pruebas generales y cuatro grupos de Chromium independientes en las PR hacia `main` y en cada actualización de esa rama.

- Navegación comprueba cuatro anchos, el registro, la recuperación de envíos pendientes y la apertura de cada aplicación sin red tras la primera carga. Las sesiones nuevas requieren conexión.
- Recorridos comprueba tareas, historial, QR y una interacción de práctica libre por aplicación.
- Talleres comprueba materiales, lectura y evidencias con datos temporales.

### Incorporar una aplicación

Registra su ID en `BUILT_IN_APPS`, crea su carpeta en `public/apps/` y añade su ficha a esta lista. Integra el acceso en el catálogo, los temas y los retos. Actualiza la precarga y la versión de `public/sw.js`. Añade una interacción real a `actions` en `tests/recorridos.py`. Los controles detectan automáticamente carpetas sin registrar, IDs repetidos, diferencias con la API y acciones ausentes. Solo las rutas auxiliares o de compatibilidad se declaran en `extra` de `tests/run.js`.

## Actividades de razonamiento y comprensión

El Taller de problemas reúne los retos en **Tipo de problema**. Se puede practicar con ayuda paso a paso o en modo directo. En el Club de lectura, las opciones se activan al entrar en un libro o al preparar la tarea. Las explicaciones abiertas se guardan para revisión docente en las sesiones registradas. En el diccionario, la lista de palabras se conserva solo mientras la página está abierta.

La práctica libre de las apps nuevas utiliza los instrumentos y el diccionario interactivo. Las tareas guiadas usan preguntas breves del mismo banco. Para verificar los recorridos con Chromium, ejecuta `python tests/talleres.py` con Playwright instalado y la variable `CHROMIUM` apuntando al navegador.
