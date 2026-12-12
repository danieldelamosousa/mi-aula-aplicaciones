# Cuaderno, refuerzo y pasaporte

En /demostracion se pueden probar las pantallas con datos ficticios. El panel docente carga el banco curricular privado desde planning, con dos áreas y cinco grupos de rúbricas bajo curriculum, claves 2627-0 a 2627-6. No se distribuye con el repositorio. Una instalación sin ese banco conserva la demostración.

## Evaluación por PCC

El cuaderno docente recibe los dos PCC de ciclo desde la entrada privada curriculum / pcc-2627-v1. Los documentos no forman parte del código. En el referente ordinario se aplican los pesos de los criterios si coinciden los códigos del área con el banco. Los referentes adaptados conservan su propio reparto. La demostración contiene porcentajes ficticios.

Cada criterio utiliza la media ponderada de las evidencias confirmadas y, cuando existen, las puntuaciones de rúbrica específicas. Cada porcentaje se aplica una sola vez. La nota de competencia es una media de sus criterios con datos. La cobertura mide el porcentaje del área que tiene calificación. Con cobertura parcial se muestra una media orientativa normalizada por el peso evaluado. La nota ponderada queda pendiente hasta completar el 100 %. El informe sin filtro de unidad incluye el curso completo a partir de las evidencias de los tres trimestres.

Los instrumentos disponibles son los comunes a los criterios seleccionados. Se conservan las evidencias anteriores y sus etiquetas originales. Si se edita una de ellas, se debe elegir el instrumento del PCC.

## Evaluar

1. En Evaluación y refuerzo, elegir alumno y área. Revisar curso, trimestre y unidad. En Referentes y rúbricas se puede escoger un referente individual por área, revisar los pesos o crear una escala. Los cambios de peso recalculan los periodos del área. Cada evidencia conserva su referente al guardarse.
2. En Tareas y apoyos seleccionar la finalidad. La práctica libre permanece sin registro. Las plantillas antiguas se tratan como entrenamiento. Entrenamiento y refuerzo son seguimiento. Inicial, formativa y prueba requieren selección y puntuación docente para computar.
3. En Evidencias, elegir origen, revisar criterios, puntuar y guardar. Los vínculos son sugerencias editables. Una rúbrica usa la media de ítems valorados y para cada criterio se toman sus ítems y los transversales. El nivel cualitativo no se convierte en nota. El registro es una instantánea. Al reabrir el cuaderno, las evidencias vinculadas a sesiones excluidas o eliminadas dejan de computar.
4. La matriz presenta la media de cada criterio según pesos de evidencias. En los perfiles por instrumentos, la ponderada combina las medias de instrumentos y queda pendiente si falta un bloque con peso. Usar Matriz y CSV para descargar notas o detalle en UTF-8 con separador punto y coma. Revisar la correspondencia de columnas antes de importar en Additio. El CSV histórico de práctica es independiente. Informe individual permite imprimir a PDF.

## Repasar

Errores y retos consulta hasta 300 sesiones individuales recientes por persona. Se agrupa por aplicación, contenido, nivel y tablas. Acertar al primer intento sin ayudas en días de revisión permite espaciar la siguiente serie. Revisar el tema ofrecido, sobre todo para actividades libres con registro que no coincidan con un generador. El docente asigna cada serie por código o QR. Los ajustes individuales de tarea prevalecen.

En una tarea individual guiada activa, Mi pasaporte muestra monedas, avatares, insignias, retos personales y objetivo compartido. Se recalcula sobre el historial disponible. No influye en la evaluación.

## Comprobaciones

Ejecutar node tests/run.js y node tests/plans.mjs con Node moderno y node:sqlite. Los ensayos emplean datos de prueba.
