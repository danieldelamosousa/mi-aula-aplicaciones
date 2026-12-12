# Tareas y apoyos de Mi aula

## Uso en clase

1. Abre **Panel docente → Tareas y apoyos**. En la parte inferior, elige un alumno y guarda sus preferencias. Un valor de cero en cantidad conserva la propuesta de la tarea.
2. Crea una plantilla o elige una existente. El botón Duplicar prepara una copia editable. Pulsa Guardar plantilla para conservarla.
3. Marca a un participante y pulsa **Probar sin registrar** para comprobar cómo verá la tarea con sus apoyos. Sin una única selección se muestra el modelo general.
4. Selecciona un curso, varios alumnos o toda la clase. **Guardar y generar QR individuales** crea una sesión por persona. Imprime los códigos antes de cambiar de pestaña. También se puede introducir el código en la portada.
5. En Resumen y sesiones, **Ver detalle** muestra los ejercicios separados por contenido y nivel. **Excluir** aparta una sesión de las estadísticas y del CSV de Additio, conservando el detalle. **Incluir** revierte el cambio. El CSV general conserva las respuestas originales.

La página /demostracion usa ejemplos ficticios. El perfil y las plantillas de demostración se pierden al recargar. Los códigos de muestra son ilustrativos.

## Alcance

- Dos contenidos guiados por aplicación. Son actividades de elección de respuesta, independientes de los juegos completos. En expresión oral se puntúa el inicio elegido y en dictado se reconoce una palabra escuchada. El docente debe valorar por separado la producción oral o escrita.
- El máximo de alternativas depende de las opciones válidas disponibles. El nivel modifica los generadores que admiten dificultad variable. Algunas listas de Lengua comparten ejemplos. La lectura requiere una voz disponible en el dispositivo.
- La fecha final es el cierre de recepción. Deja un margen para sincronizar. El límite en minutos empieza al pulsar Empezar y se comprueba en el navegador. La continuación se guarda en el mismo navegador. La primera apertura de un código requiere conexión.
- Los ajustes de lectura compatibles también se aplican en sesiones individuales originales. El resto de apoyos se aplica al emitir nuevas tareas guiadas. La selección por curso emite códigos individuales.
- La matriz, el informe personal y Additio se calculan con sesiones individuales. Las cifras de clase incluyen cooperativas. La precisión general continúa siendo por intento. El detalle separa acierto inicial autónomo, autocorrección, resolución con ayuda y solución consultada. El tiempo medio usa el último tiempo activo por ejercicio registrado.
- La tabla adicional planning conserva plantillas, perfiles por nombre, exclusiones y la configuración de cada tarea emitida. Evita reutilizar un nombre para alumnos diferentes. No se requieren cambios manuales de esquema.

## Copias y pruebas

En Tareas y apoyos se puede descargar una copia privada JSON y recuperar los elementos ausentes sin sobrescribir los actuales. La recuperación de perfiles requiere nombres coincidentes. Esta copia no contiene la base completa. Guarda el histórico de respuestas desde Exportar CSV. El servidor local conserva la versión anterior como data/aula-db.json.bak en la ruta predeterminada. Si el archivo original no se puede leer, detén el servidor, conserva una copia del original y verifica la copia de respaldo en una carpeta separada antes de restaurar. La recuperación integral de D1 corresponde al administrador de Cloudflare.

Ejecuta `node tests/run.js` y `node tests/plans.mjs` con Node 24 o superior. La segunda prueba usa SQLite en memoria y los controladores de Pages. No escribe en D1. Evita introducir datos de prueba en despliegues que compartan la base de producción.
