# Mi Aula · Estaciones y seguimiento

## Preparar una clase

1. Guarda una plantilla digital en **Tareas y apoyos**. Las estaciones reutilizan sus contenidos, ayudas y cantidad. La duración y la disponibilidad las marca la rotación.
2. En **Estaciones** elige de 2 a 6 puestos, de 1 a 60 minutos cada uno. Puedes combinar tareas digitales, escritas y manipulativas.
3. Pulsa **Mezclar** para distribuir a la clase en grupos equilibrados. También puedes agrupar de forma individual, por parejas o tríos y ajustar manualmente cada nombre. Si hay más grupos que puestos compartirán estación. La lista se limita a 32 participantes.
4. Prepara la rotación, espera a que se generen todos los códigos e imprime el informe con los QR. Cada alumno usa el mismo QR durante las rondas. Los códigos duran 24 horas desde su preparación. Una rotación preparada se puede abrir desde el selector.
5. Pulsa **Empezar** y **Proyectar**. La pizarra solo muestra los números de grupo y las consignas. El sonido es opcional. Con la pestaña abierta, el reloj cambia de ronda automáticamente. También puedes pausar, avanzar y terminar. Las pantallas del alumnado consultan la ronda cada cuatro segundos.
6. En el informe conjunto, las actividades en papel y con materiales se marcan por declaración del participante. En digital verás los aciertos sobre intentos. El resumen de resultados se actualiza cada 20 segundos con la pestaña visible.

## Seguimiento

- Activa **En directo** para actualizar cada 15 segundos. El dispositivo consulta órdenes cada nueve segundos mientras está conectado. Los botones de ayuda, pausa y reanudación requieren conexión. Una señal de inactividad representa dos minutos sin interacción registrada. Tres errores consecutivos generan aviso.
- **Atender ayuda** confirma la recepción. **Anotar** guarda una observación privada visible en el detalle. **+5 min** amplía la caducidad de la sesión y el límite individual de una tarea guiada cronometrada. No modifica la duración común de una estación ni el reloj interno de un juego original.
- **Finalizar** cierra la sesión en el servidor. No lo uses si quedan respuestas sin sincronizar. La pausa evita interacción y detiene el tiempo activo del registro. Las animaciones y relojes propios de cada juego pueden seguir funcionando.
- Elige el periodo del informe en **Alumnado e informes**. Las gráficas diarias agrupan por aplicación, contenido y nivel. Los periodos son móviles de 7 o 90 días. La fecha corresponde al inicio de cada sesión.

## Uso del alumnado

**Mis tareas** conserva accesos abiertos en esta pestaña hasta que se terminan, caducan o se limpia la lista. Las tareas guiadas recuperan el avance en el mismo navegador. Los juegos originales pueden generar un nuevo reto al abrirse. En equipos compartidos, limpia la lista al cambiar de alumno.

Los tiempos del catálogo son orientativos. La barra común incluye concentración y lectura. En sesiones individuales originales, los perfiles pueden seleccionar niveles compatibles, destacar pistas disponibles, ofrecer un contador manipulativo y terminar tras el número de aciertos indicado. Los juegos conservan sus propios teclados y alternativas. Las restricciones del número de respuestas se aplican en tareas guiadas.

## Comprobaciones

Ejecuta `node tests/run.js` y `node tests/plans.mjs` en Node 24 o superior. Las pruebas utilizan datos temporales e incluyen rutas individuales, QR, rotación por reloj, pausa, ayuda, cierre, contenido y observaciones. En /demostracion puedes probar el tablero con siete participantes ficticios. La simulación no genera enlaces de alumnado reales. Los despliegues de vista previa y producción pueden compartir D1. No introduzcas datos de prueba en el panel conectado.
