// Una fila por situación. La primera alternativa es la solución antes de mezclar.
(() => {
  'use strict';
  const lines=s=>s.trim().split('\n').map(row=>row.split('|'));
  const questions=lines(`
El viernes Elena llevó una cometa al parque.|¿Cuándo llevó Elena la cometa?|El viernes|Al parque|Elena
Raúl guardó dos lupas en el cajón.|¿Dónde guardó las lupas?|En el cajón|Dos|Raúl
De madrugada, una gata despertó a Simón con un maullido.|¿Quién despertó a Simón?|Una gata|Simón|De madrugada
Por la lluvia, el equipo entrenó en el gimnasio.|¿Por qué entrenó allí?|Por la lluvia|En el gimnasio|El equipo
Inés usó una regla para trazar el borde.|¿Para qué usó la regla?|Para trazar el borde|Una regla|Inés
Cuatro vencejos volaron sobre la torre al amanecer.|¿Cuántos vencejos pasaron?|Cuatro|Sobre la torre|Al amanecer
Sara abrió la puerta despacio con una llave.|¿Cómo movió Sara la puerta?|Despacio|Sara|Una llave
Leo regaló una bufanda a su abuela en enero.|¿A quién regaló la bufanda?|A su abuela|Leo|En enero
Darío cortó la cartulina con unas tijeras en clase.|¿Con qué cortó Darío la cartulina?|Con unas tijeras|En clase|La cartulina
Mar se sentó entre Luis y Alba durante la función.|¿Entre quiénes se sentó Mar?|Luis y Alba|Mar y Luis|Durante la función
El tren viene de Soria y va a Zaragoza.|¿De dónde viene el tren?|De Soria|A Zaragoza|En tren
El río pasa bajo el puente y sigue hacia el valle.|¿Hacia dónde sigue el río?|Hacia el valle|Bajo el puente|El río
La mochila de Joel está junto a la de Rita.|¿De quién es la mochila que está junto a la de Rita?|De Joel|De Rita|De ambos
Entre dos helados, Amira eligió el de limón y dejó el de fresa.|¿Cuál descartó?|El de fresa|El de limón|Los dos
Hugo tardó diez minutos en llegar a la piscina a las cinco.|¿Cuánto duró el camino?|Diez minutos|A las cinco|Hasta la piscina
El taller abre los martes a las seis y dura una hora.|¿A qué hora abre?|A las seis|Una hora|Los martes
Elena viajó a Teruel con su tío para visitar el museo.|¿Con quién viajó?|Con su tío|A Teruel|Para visitar el museo
En el huerto faltan rastrillos, pero sobran palas.|¿Qué necesitan conseguir?|Rastrillos|Palas|Un huerto
Primero sonó un trueno y después cayó granizo.|¿Qué ocurrió antes?|Sonó un trueno|Cayó granizo|Ambas cosas a la vez
Al terminar el recreo, Pablo devolvió el balón a Nuria.|¿Qué hizo Pablo después del recreo?|Devolvió el balón|Recibió el balón|Salió al recreo
El autobús sale cada media hora desde la plaza.|¿Cada cuánto sale?|Cada media hora|Desde la plaza|A mediodía
En el cartel rojo se lee «Cerrado por obras».|¿Qué anuncia el cartel?|Un cierre por obras|El color rojo|Un horario de obras
Mi prima cose una bolsa para su vecina con tela de rayas.|¿Para quién es la bolsa?|Para su vecina|Para mi prima|Para guardar tela
Nico recorrió tres kilómetros en veinte minutos en bici.|¿Qué distancia recorrió?|Tres kilómetros|Veinte minutos|En bici
Lola llega el jueves y se queda tres días.|¿Cuándo empieza la visita?|El jueves|Tres días|Al irse
A Eva le dolía el pie porque estrenó zapatos.|¿Qué parte del cuerpo le dolía?|El pie|Los zapatos|Al estrenarlos
En la mesa hay una caja redonda y otra cuadrada. Tomás abre la redonda.|¿Qué forma tiene la caja cerrada?|Cuadrada|Redonda|Dos cajas
Un búho hizo su nido dentro del tronco hueco.|¿En qué lugar hizo el nido?|Dentro del tronco|Un búho|Un nido
Alicia pagó con una moneda de dos euros por un lápiz de un euro.|¿Cuánto costaba el lápiz?|Un euro|Dos euros|Una moneda de dos euros
Biel anotó la dirección en su mano para recordarla.|¿Qué anotó Biel?|La dirección|En su mano|Para recordarla
`).map(([text,q,...answers])=>({text,q,answers}));

  // Cada hueco se empareja con la ficha que ocupa su misma posición.
  const syntax=lines(`
A Celia la saludó Omar al salir.|¿Quién saludó?|Omar|¿A quién saludó?|Celia
La gorra que está encima del abrigo es verde. El abrigo es azul.|Verde|La gorra|Azul|El abrigo
A Vera le prestó su bici Candela.|Presta la bici|Candela|Recibe la bici|Vera
El zorro fue seguido por el tejón.|Va delante|El zorro|Va detrás|El tejón
Irene llegó después de Mario, pero antes de Luz.|Primero|Mario|En medio|Irene|Al final|Luz
El plato está debajo del vaso y encima del mantel.|Arriba|El vaso|En medio|El plato|Abajo|El mantel
Nora tiene menos cromos que Ana y más que Fran.|Más cromos|Ana|Cantidad intermedia|Nora|Menos cromos|Fran
La fotógrafa retrató al músico mientras él cantaba.|Hizo la foto|La fotógrafa|Cantó|El músico
La tía de Abel vino en tren. Él llegó a pie.|En tren|La tía|A pie|Abel
Sonia no pidió zumo, sino leche. El zumo era para Lía.|Leche|Sonia|Zumo|Lía
La carta la escribió Bruno y la recibió Iris.|Remitente|Bruno|Destinataria|Iris
El perro que persigue al gato lleva un lazo. El gato lleva un cascabel.|Con lazo|El perro|Con cascabel|El gato
Quien abrió la tienda fue Noa. Al cerrar la sustituyó Juan.|Abrió|Noa|Cerró|Juan
El dibujo de Amina fue elegido por Carlos.|Hizo el dibujo|Amina|Eligió el dibujo|Carlos
Junto al faro blanco hay una barca roja con un remo negro.|Roja|La barca|Blanco|El faro|Negro|El remo
A Saúl le ganó Lina en ajedrez, pero él venció en damas.|Ganó al ajedrez|Lina|Ganó a las damas|Saúl
La hermana de Teo, que se llama Abril, toca la flauta. Su hermano toca el violín.|Flauta|Abril|Violín|Teo
Antes de leer el cuento, Julia cerró la ventana. Después de leerlo, apagó la luz.|Primero|Cerró la ventana|Después|Leyó el cuento|Por último|Apagó la luz
El cuaderno no está en la caja, sino en la mochila. La caja contiene las tijeras.|En la mochila|El cuaderno|En la caja|Las tijeras
Aunque Julia corre más, Eva salta más alto.|Más rápida|Julia|Salta más alto|Eva
La entrenadora llamó a la capitana porque esta última tenía la llave.|Llamó|La entrenadora|Tenía la llave|La capitana
De los dos coches, el gris adelanta al rojo. Ahora el gris va primero.|Delante|El gris|Detrás|El rojo
Al panadero le entregó la harina la molinera.|Entrega|La molinera|Recibe|El panadero
Tanto Dani como Álex nadan, pero solo Dani bucea.|Nada y bucea|Dani|Solo nada|Álex
La lámpara ilumina el cuadro que pintó Elsa.|Da luz|La lámpara|Recibe luz|El cuadro|Pintó|Elsa
El árbol que da peras es más bajo que el que da manzanas.|Más alto|El manzano|Más bajo|El peral
La pelota la lanzó Luz y la atrapó Bea después de que botara.|Lanzó|Luz|Atrapó|Bea
El barco que remolca a la lancha es grande. La lancha es pequeña.|Tira de la otra embarcación|El barco|Es remolcada|La lancha
Detrás de Ana está Pol. Delante de Ana está Joana.|Primera persona|Joana|Segunda persona|Ana|Tercera persona|Pol
El cuento que leyó Irene lo escribió Joel y lo ilustró Luna.|Escribió|Joel|Dibujó|Luna|Leyó|Irene
`).map(([text,...pairs])=>({text,q:'Une cada pista con su respuesta.',slots:pairs.filter((_,i)=>!(i%2)),answers:pairs.filter((_,i)=>i%2)}));
  // Los asteriscos enmarcan las dos pistas del texto, nunca se muestran.
  function clues(source){
    return lines(source).map(([story,q,...answers])=>{
      const parts=story.split('*');
      return {text:parts.join(''),parts,q,answers};
    });
  }
  const logic=clues(`
En el portal, Lucas sacudió su *paraguas mojado* y dejó *huellas de agua* hasta el ascensor.|¿Qué tiempo hacía fuera probablemente?|Llovía|Nevaba sin parar|Hacía sol y estaba seco
La gata se sentó en la alfombra. Se *lamió los bigotes* junto al *cuenco de leche vacío*.|¿Qué acaba de hacer probablemente?|Beber leche|Dormir|Cazar un ratón
Al entrar en casa, olía a *tostado*. En la cocina, salía *humo del pan* y sonaba la radio.|¿Qué ha pasado?|Se ha quemado el pan|Se ha enfriado la leche|Se ha roto la radio
En la plaza, las *hojas volaban* y a Leo se le volvió el *paraguas del revés*.|¿Qué fenómeno explica ambas cosas?|Viento fuerte|Niebla|Calor
En el campo, el árbitro *pitó tres veces*. Los jugadores *se dieron la mano y se marcharon*.|¿En qué momento del partido están?|Al final del partido|En el calentamiento|Antes del sorteo
Al despertar, el *suelo estaba blanco*. Junto al banco, Paula hizo una *bola helada* con las manos.|¿Qué cayó por la noche?|Nieve|Arena|Hojas
En el salón, el *mando no encendía la tele*. Con *dos pilas nuevas* volvió a funcionar.|¿Qué fallaba probablemente?|Las pilas anteriores|La pantalla|La antena
A las ocho, el *despertador seguía sonando*. Bajo la manta, *Nico roncaba*.|¿Por qué no lo apaga?|Sigue dormido|Está en el patio|Ya se ha levantado
En el patio, una pelota salió *hacia el seto*. Al buscarla, las *ramas aún se movían*.|¿Dónde conviene mirar primero?|Entre las ramas|Dentro del aula|En la fuente
Sara llevaba las *manos manchadas de azul*. Sobre la mesa, una *acuarela seguía húmeda*.|¿Qué hacía hace un momento?|Pintaba|Cosía|Leía
En el camino, aparecieron marcas de *herraduras*. Al otro lado de la curva se oyó un *relincho*.|¿Qué animal estará cerca?|Un caballo|Un pato|Un perro
Durante la cena se *apagaron todas las luces*. Por la ventana se veía que las *farolas también estaban apagadas*.|¿Qué explicación encaja mejor?|Un corte de luz en la zona|Una bombilla fundida en casa|Alguien cerró las cortinas
En la excursión, la *botella de agua estaba vacía* y los *libros se habían empapado* dentro de la mochila.|¿Qué ha podido pasar?|El agua se ha derramado|Se han perdido los libros|Ha entrado arena
Ayer dejamos una cubitera en el congelador. Hoy *solo queda agua* y el *helado está blando*.|¿Qué sospechas?|El congelador enfría poco|Hace más frío dentro|Se ha roto la cubitera y nada más
En la biblioteca, todas las *sillas tenían mochilas* y *no quedaba ninguna mesa libre*.|¿Cómo estaba la sala?|Muy ocupada|Vacía|Cerrada por reformas
En el cine, se *apagaron las luces* y apareció el *título en la pantalla*.|¿Qué va a empezar?|La película|La limpieza de la sala|La venta de entradas
En el jardín, la tierra estaba *seca y agrietada*. Las plantas tenían las *hojas caídas*.|¿Qué necesitan probablemente?|Agua|Más sequedad|Un cartel
Al abrir la puerta se oyó un *ladrido*. En el suelo había *huellas de patas junto a una correa*.|¿Quién habrá entrado?|Un perro|Una gallina|Una tortuga
En la nieve, dos *líneas paralelas* bajaban por la ladera. A su lado se veían *marcas de dos bastones*.|¿Quién pudo pasar?|Una esquiadora|Un nadador|Una ciclista
En la panadería la *persiana estaba bajada* y el cartel decía «*Volvemos mañana*».|¿Podemos comprar ahora?|Habrá que esperar|Sí, ya están atendiendo|Solo venden pasteles
En clase, la maestra repartió *papeles con preguntas* y pidió responder *en silencio y sin mirar el libro*.|¿Qué actividad parece ser?|Una prueba individual|Una canción en grupo|Un debate
En la estación, la *vía estaba vacía*. La pantalla indicaba *veinte minutos de retraso*.|¿Por qué espera la gente?|El tren llega tarde|El tren ya está delante|La estación está cerrada
En la playa el *castillo de arena quedó cubierto de agua*. Cada minuto las *olas llegaban más arriba*.|¿Qué está ocurriendo?|Sube la marea|Se aleja el mar|Se seca la playa
En el establo, una *cáscara se abrió*. De pronto asomó un *pico diminuto* entre las pajas.|¿Qué sucede?|Nace un pollito|Un caballo come|Se planta una semilla
En el pasillo, el *suelo brillaba y estaba húmedo*. Al lado había un *cubo con una fregona*.|¿Qué acaban de hacer?|Fregar el suelo|Pintar la pared|Cambiar una puerta
En la pista, Vega *respiraba deprisa*. Llevaba un dorsal y acababa de *cruzar la meta*.|¿Por qué respira así probablemente?|Ha corrido|Ha dormido|Ha leído en silencio
En casa, la *maleta estaba abierta con ropa dentro*. Su madre guardó los *billetes de tren* junto al móvil.|¿Qué están preparando?|Un viaje|Una merienda en casa|Una clase de dibujo
A lo lejos se oyó un *trueno*. Sobre el pueblo se juntaron *nubes muy oscuras*.|¿Qué se acerca?|Una tormenta|Un día despejado|Una carrera de coches
En el aula, el reloj *marcaba las doce desde hacía una hora*. Su *segundero no se movía*.|¿Qué le pasa al reloj?|Está parado|Va demasiado rápido|Acaba de dar la hora
El sábado la *rueda se hundía* al apretarla. Al inflarla, se oía *escapar el aire*.|¿Qué le ocurre a la rueda?|Tiene una fuga|Está demasiado llena|Le falta pintura
`);
  const world=clues(`
En el pueblo, los vecinos llevan *libros para intercambiar*. Es abril y cada puesto regala un *marcapáginas*.|¿Qué celebran probablemente?|El Día del Libro|El Día del Agua|Una carrera
En la plaza, los puestos venden *figuras para el belén*. Sobre los tejados brillan *luces de Navidad*.|¿En qué época sucede?|Navidad|Carnaval|Inicio de curso
En el patio, todos llevan *disfraces*. Hay un desfile con *comparsas y máscaras* por las calles.|¿Qué fiesta parece ser?|Carnaval|El Día del Árbol|Una boda
En la escuela, se *plantan árboles* y cada clase *adopta un plantón* para cuidarlo.|¿Qué se celebra probablemente?|El Día del Árbol|El Día de la Música|Una graduación
En casa han encendido *ocho velas* sobre una tarta. Los amigos cantan «*Cumpleaños feliz*».|¿Qué edad cumple la protagonista?|Ocho años|Dieciocho años|Un año
En la plaza de Zaragoza, miles de personas *ofrecen flores a la Virgen*. Es octubre y se ve el manto floral junto a la *basílica del Pilar*.|¿Qué fiestas son?|Las del Pilar|Los Sanfermines|Las Fallas
En Valencia, hay enormes *figuras de cartón* en las calles. En marzo muchas *arden durante la cremà*.|¿Qué celebración es?|Las Fallas|La Feria del Libro|La Noche de Reyes
En Aragón, el *23 de abril* es festivo. En el colegio representan una leyenda con un *caballero y un dragón*.|¿Qué caballero es?|San Jorge|Don Quijote|El Cid
En la ciudad, *tres reyes* saludan desde carrozas. Es la tarde del *cinco de enero*.|¿Qué estamos viendo?|La cabalgata de Reyes|La vuelta ciclista|Una competición de baile
En la plaza, el reloj va a dar *doce campanadas*. La gente prepara *una uva por campanada* para despedir el año.|¿Qué noche es?|Nochevieja|Nochebuena|La noche de San Juan
En la sala, el público deja de hablar cuando se *abre el telón*. Después los *actores saludan en el escenario*.|¿Dónde estamos?|En un teatro|En un supermercado|En una piscina
En la entrada enseñamos el *carné de préstamo*. Antes de salir, nos recuerdan cuándo *devolver los libros*.|¿Qué lugar visitamos?|Una biblioteca|Una librería|Una imprenta
En un edificio, sacamos un número para *enviar un paquete*. En el mostrador compramos *sellos*.|¿Dónde estamos?|En Correos|En una farmacia|En un hotel
Durante la visita observamos *cuadros originales*. La guía nos explica *quién los pintó* y en qué siglo.|¿Dónde estamos probablemente?|En un museo de arte|En una frutería|En una estación
En la calle, hay *franjas blancas* sobre la calzada. Un grupo espera la *luz verde para peatones*.|¿Qué tienen delante?|Un paso de peatones|Una pista de tenis|Una parada de tren
En el campo, la familia corta *racimos de uvas*. Después los lleva a la *bodega*.|¿Cómo se llama esta cosecha?|Vendimia|Siega del trigo|Recogida de aceitunas
En el pueblo, los vecinos llevan *aceitunas* a la almazara. Allí se *prensan los frutos*.|¿Qué se obtiene?|Aceite de oliva|Zumo de naranja|Harina
En la panadería, mezclan *harina, agua y levadura*. Al rato meten *barras de masa en el horno*.|¿Qué están preparando?|Pan|Queso|Mermelada
En la costa los barcos regresan al puerto con *redes llenas*. En la lonja se vende la *captura del día*.|¿Qué oficio practican?|La pesca|La jardinería|La minería
En la plaza, varias personas *afinan violines*. Al fondo la directora levanta la *batuta*.|¿Qué va a comenzar?|Un concierto|Un partido|Una película muda
En el colegio hay una *urna* con una ranura. Los compañeros depositan *papeletas con el nombre de un candidato*.|¿Qué hacen?|Elegir representante|Prestar libros|Enviar postales
En la pista, hay dos *canastas altas*. Los jugadores *botan el balón* con la mano para avanzar.|¿Qué deporte practican?|Baloncesto|Voleibol|Fútbol
En el campo, una *red baja* divide la pista. Dos personas golpean una *pelota amarilla con raquetas*.|¿Qué deporte encaja mejor?|Tenis|Balonmano|Natación
En el viaje, las maletas pasan por una *cinta de facturación*. Buscamos la *puerta de embarque de nuestro vuelo*.|¿Dónde estamos?|En un aeropuerto|En un aparcamiento|En un mercado
En la excursión vemos *estalactitas* que cuelgan del techo. La guía enciende su linterna *bajo tierra*.|¿Dónde estamos?|En una cueva|En una playa|En una azotea
En la cocina apartan las *botellas y los tarros de vidrio*. Salen a buscar el *contenedor de vidrio* del barrio.|¿Qué color suele tener en España?|Verde|Azul|Amarillo
En la plaza, un *mapa* señala el norte con una flecha. Al lado, una *lista explica los símbolos del plano*.|¿Cómo se llama esa lista?|Leyenda|Portada|Calendario
En la montaña los árboles pierden las *hojas amarillas*. En el mercado venden *castañas recién recogidas*.|¿Qué estación parece ser en Aragón?|Otoño|Primavera|Verano
Al volver de vacaciones, *estrenamos cuadernos* y conocemos al tutor. Es *septiembre* en un colegio de Aragón.|¿Qué empieza?|El curso escolar|Las vacaciones de verano|El segundo trimestre
Junto al río encontramos señales con una *concha amarilla*. Un viajero sella su *credencial de peregrino*.|¿Qué ruta sigue probablemente?|El Camino de Santiago|Una pista de esquí|Un circuito de coches
`);
  const feelings=lines(`
Nora ensayó semanas. Al oír los aplausos sonrió y pensó «¡Lo he conseguido!».|¿Qué siente Nora?|Orgullo|Enfado|Aburrimiento
Al ver a su perro de vuelta en casa, Tomás dejó de temblar y respiró tranquilo.|¿Qué siente Tomás ahora?|Alivio|Envidia|Vergüenza
Celia había preparado la excursión con ilusión. Al leer «Cancelada», bajó la cabeza y suspiró.|¿Qué siente Celia?|Decepción|Orgullo|Diversión
Biel esconde un regalo al oír llegar a su hermana. Quiere dárselo mañana.|¿Por qué lo esconde?|Para mantener la sorpresa|Para tirarlo|Para castigarse
A Alba le toca actuar. Le sudan las manos y repite en voz baja su primera frase.|¿Cómo se siente antes de salir?|Nerviosa|Aburrida|Indiferente
Iván vio que una compañera nueva estaba sola y le hizo un hueco en su mesa.|¿Qué quiere conseguir?|Que se sienta acompañada|Que se marche|Que busque otra mesa
Leo dejó la pelota en el baúl. Sin que lo viera, Eva la pasó a la caja.|¿Dónde buscará primero Leo?|En el baúl|En la caja|En el jardín
Vera cree que hoy no hay clase. Nadie le ha contado que ha cambiado el calendario.|¿Qué piensa Vera al levantarse?|Que tiene el día libre|Que debe ir a clase|Que llega tarde al examen
Cada vez que el equipo rival marca, Mario aprieta los puños y protesta por el resultado.|¿Qué parece sentir?|Frustración|Alivio|Gratitud
Después de romper sin querer el dibujo de Luz, Ana pidió perdón y ofreció repararlo.|¿Qué muestra Ana?|Arrepentimiento|Envidia|Aburrimiento
Nico llevaba meses sin ver a su abuelo. Al verlo en el andén corrió a abrazarlo riendo.|¿Qué siente Nico?|Alegría|Miedo|Rabia
El grupo no deja participar a Saúl. Él se aparta con lágrimas en los ojos.|¿Cómo se siente Saúl?|Triste|Orgulloso|Divertido
Lina acertó una adivinanza difícil. Ahora quiere averiguar cómo funciona el truco del mago y no para de preguntar.|¿Qué muestra Lina?|Curiosidad|Indiferencia|Enfado
Un ruido despertó a Iria. Se escondió bajo la manta y pidió que encendieran la luz.|¿Qué parece sentir?|Miedo|Orgullo|Gratitud
A Joel le cantaron delante de toda la clase. Se sonrojó y se tapó la cara porque todos lo miraban.|¿Qué parece sentir?|Vergüenza|Hambre|Enfado
Mara vio que su amiga había olvidado el almuerzo y partió su bocadillo en dos para compartirlo.|¿Qué pretende?|Que su amiga pueda comer|Esconder la comida|Terminar antes
Lucas habla muy bajito junto al carrito donde duerme su primo.|¿Por qué baja la voz?|Para que siga dormido|Para que se despierte|Para llamar desde lejos
Rita sostiene la puerta mientras una vecina se acerca con las manos llenas de bolsas.|¿Qué quiere facilitar?|Que la vecina pase|Que se caigan las bolsas|Que nadie entre
Teo cree que dentro de la lata hay galletas. Su padre guardó botones allí cuando Teo estaba fuera.|¿Qué espera encontrar Teo?|Galletas|Botones|Monedas
Al salir del cine, Inés dice que le encantó la película. Su prima aún no la ha visto y le pide que no le cuente el final.|¿Qué desea su prima?|Descubrir el final por sí misma|Oír el desenlace ahora|Cambiar el final
Gael prometió guardar un secreto. Cuando le preguntaron por la fiesta sorpresa cambió de tema.|¿Por qué lo hizo?|Para cumplir su promesa|Para anunciar la fiesta|Para pedir regalos
Nadia preparó una nota de agradecimiento a quien encontró su mochila perdida.|¿Qué desea expresar?|Gratitud|Decepción|Temor
Hugo esperaba una postal. Al abrir el buzón encontró una invitación a viajar que nadie le había anunciado. Abrió mucho los ojos.|¿Qué sintió en ese instante?|Sorpresa|Aburrimiento|Cansancio
Faltan dos días para el campamento. Omar ya tiene la mochila lista y sonríe al contar las horas.|¿Qué siente?|Ilusión|Desinterés|Vergüenza
A Marta le han dado por error una medalla que ganó otra niña. Pide al jurado que la entregue a su dueña.|¿Qué quiere Marta?|Que se reconozca a la ganadora|Quedarse la medalla|Repetir la carrera
Pol sabe que Ana no oye bien desde el fondo y le ofrece cambiar de sitio con él en primera fila.|¿Qué intenta conseguir?|Que Ana escuche mejor|Que Ana se vaya|Que haya más ruido
Sara recibió una bici nueva. Al ver que la suya era más vieja, Luis pensó «¡Ojalá la suya fuese mía!» y se molestó.|¿Qué parece sentir Luis?|Envidia|Alivio|Gratitud
Dani leyó hasta tarde. En clase bosteza y apenas mantiene abiertos los ojos.|¿Cómo se encuentra?|Cansado|Sorprendido|Furioso
Carla vio que faltaba su nombre en el cartel del equipo. Ella había ayudado mucho y sintió que era injusto.|¿Qué explica su malestar?|No reconocieron su trabajo|No quería colaborar|Había demasiados carteles
Pau no sabe que el partido se ha trasladado al gimnasio. Ayer le dijeron que era en el patio.|¿Adónde irá primero si nadie se lo avisa?|Al patio|Al gimnasio|A la biblioteca
`).map(([text,q,...answers])=>({text,q,answers}));

  const order=lines(`
A Sara se le ha soltado un cordón y quiere seguir corriendo.|Se detiene|Ata el cordón|Vuelve a correr
El lápiz de Dani se queda sin punta a mitad de una frase.|Busca el sacapuntas|Afila el lápiz|Termina la frase
Nuria quiere enviar por correo una carta que aún no ha escrito.|Escribe la carta|La mete en el sobre|Deposita el sobre en el buzón
El libro que quiere Leo está en una vitrina cerrada con llave.|Pide la llave|Abre la vitrina|Saca el libro
Vera quiere beber agua de su botella cerrada y después guardarla.|Quita el tapón|Bebe agua|Vuelve a tapar la botella
El grupo quiere plantar una semilla y observar cómo brota.|Hace un hoyo|Coloca y cubre la semilla|Espera a que brote
La clase va a escuchar una grabación propia que todavía no existe.|Prepara el guion|Graba el programa|Escucha la grabación
Teo tiene una rueda pinchada y quiere seguir la ruta con ella.|Localiza el pinchazo|Repara la fuga|Reanuda la ruta
El dibujo está en blanco y Alma quiere colgarlo terminado.|Dibuja el contorno|Colorea el interior|Cuelga la obra
Mario quiere pedir prestado un cuento que aún no ha elegido.|Elige un cuento|Registra el préstamo|Se lo lleva a casa
Berta quiere enseñar a su familia una foto de la luna que va a hacer esta noche.|Enfoca la luna|Hace la foto|Enseña la imagen
Omar quiere ponerse los calcetines y los zapatos de cordones.|Se pone los calcetines|Se calza los zapatos|Ata los cordones
La banda aún no conoce la canción que tocará en la fiesta.|Recibe la partitura|Ensaya la canción|La interpreta en la fiesta
En el taller van a montar un puzle nuevo y enmarcarlo completo.|Abren la caja|Encajan las piezas|Enmarcan el puzle
Nora quiere hacer zumo con naranjas que siguen en el árbol.|Recoge las naranjas|Las exprime|Sirve el zumo
A Joel se le ha caído agua al suelo y quiere dejarlo seco con una bayeta del armario.|Saca la bayeta|Seca el charco|Escurre la bayeta mojada
El equipo quiere conocer al ganador de una votación secreta.|Cada persona vota|Cuentan los votos|Anuncian el resultado
Luna tiene que adivinar qué hay en una bolsa sin mirar y comprobar si acertó.|Palpa el objeto|Dice qué cree que es|Mira para comprobarlo
La clase quiere montar una exposición con fotos aún por hacer.|Toma fotografías|Imprime las fotos|Cuelga las copias
Ainara quiere devolver un monedero perdido sin abrirlo. Ve un puesto de objetos perdidos.|Recoge el monedero|Lo entrega en el puesto|El personal lo devuelve a su dueño
Hugo quiere ver crecer cristales en una mezcla que preparará siguiendo una receta.|Lee la receta|Prepara la mezcla|Observa los cristales formados
Celia necesita encontrar una palabra en un diccionario digital cerrado.|Abre el diccionario|Escribe la palabra|Lee la definición
Ivo quiere escribir una noticia sobre una entrevista que aún no ha realizado.|Hace las preguntas|Anota las respuestas|Redacta la noticia con ellas
El gato de Julia está tras una puerta cerrada y ella quiere dejarlo salir y cerrar después.|Abre la puerta|Deja salir al gato|Cierra la puerta
La familia quiere ver una función y debe enseñar la entrada para pasar.|Compra la entrada|La muestra en la puerta|Ve la función desde su butaca
Una ráfaga se lleva la gorra de Dani. Quiere volver a ponérsela.|Busca dónde cayó|La recoge|Se la pone
Alba va a preparar una ensalada con lechuga de su huerto.|Corta la lechuga del huerto|Lava las hojas recogidas|Sirve la ensalada
El equipo ha recibido una caja cerrada con las piezas de un robot y quiere probarlo.|Abre el paquete|Monta el robot|Prueba el robot terminado
La clase enviará a otra escuela un mural que todavía debe pintar.|Pinta el mural|Espera a que se seque la pintura|Enrolla el mural seco para enviarlo
En el refugio quieren conocer el peso de un cachorro con una báscula apagada.|Encienden la báscula|Colocan al cachorro encima|Leen su peso
`).map(([text,...answers])=>({text,q:'¿Qué pasará después? Ordena los tres pasos.',slots:['Primero','Después','Al final'],answers}));
  const idioms=lines(`
La noticia de la excursión nos pilló por sorpresa. Nadie la esperaba.|Pillar por sorpresa|Ocurrir sin que lo esperemos|Atrapar a alguien corriendo|Preparar un regalo
Cuando le preguntaron por la capital, a Irene se le quedó la mente en blanco.|Quedarse en blanco|No recordar nada en ese momento|Pintar de blanco|Contestar a la primera
No entendía las instrucciones, así que le pedí a mi hermano que me echara una mano.|Echar una mano|Ayudar|Aplaudir|Saludar
El viaje se me pasó volando porque iba jugando con mi prima.|Pasar volando|Parecer muy corto|Ir en avión|Durar demasiado
A Diego se le escapó el secreto y pensó que había metido la pata.|Meter la pata|Cometer un error|Correr deprisa|Ponerse un zapato
Cuando vio el precio de la bici, mi abuelo dijo que costaba un ojo de la cara.|Costar un ojo de la cara|Ser muy caro|Ser muy pequeño|Ser una ganga
A Paula le encanta leer. Siempre está con la nariz metida en un libro.|Tener la nariz metida en un libro|Estar muy pendiente de la lectura|Oler las páginas|Tener un resfriado
Deja de mirar por la ventana y atiende, que estás en las nubes.|Estar en las nubes|Estar distraído|Volar muy alto|Tener frío
Al ver la enorme tarta de chocolate se me hizo la boca agua.|Hacerse la boca agua|Tener muchas ganas de probar algo|Beber un vaso de agua|Quedarse sin voz
Nadie se atrevía a hablar hasta que Dani rompió el hielo con una broma.|Romper el hielo|Conseguir que empiece la conversación|Enfriar la bebida|Terminar la reunión
El acertijo parecía difícil, pero para Ada fue pan comido.|Ser pan comido|Resultar muy fácil|Ser un desayuno|Quedar sin resolver
Pablo dio en el clavo al descubrir quién escondió el tesoro.|Dar en el clavo|Acertar|Usar un martillo|Perder una pista
Quería rendirme cuando fallé, pero mi amiga me animó a no tirar la toalla.|Tirar la toalla|Abandonar|Secarse|Volver a intentarlo
Al escuchar el ruido en el pasillo, todos aguzaron el oído.|Aguzar el oído|Escuchar con mucha atención|Hablar más alto|Taparse las orejas
Nuestro equipo trabajó codo con codo para acabar el mural.|Codo con codo|Colaborando estrechamente|Empujándose|Cada uno por su cuenta
Aún no hemos empezado y ya quieres terminar. Hay que ir paso a paso.|Paso a paso|Poco a poco|A toda prisa|Sin moverse
Tras jugar dos partidos, Marina llegó a casa hecha polvo.|Estar hecho polvo|Estar muy cansado|Tener arena en la ropa|Querer correr más
El guía nos pidió abrir bien los ojos para descubrir animales entre las ramas.|Abrir bien los ojos|Fijarse con atención|Dormir un rato|Mirar hacia otro lado
Al enterarse de la victoria, Bruno se puso como unas castañuelas.|Estar como unas castañuelas|Estar muy contento|Saber tocar música|Estar disgustado
En el concurso las dos finalistas iban pisándose los talones.|Pisarse los talones|Estar muy igualadas|Tropezar adrede|Estar muy lejos una de otra
Cuando vio el desastre, mamá respiró hondo y se armó de paciencia.|Armarse de paciencia|Prepararse para mantener la calma|Salir corriendo|Protestar sin parar
Llevábamos horas buscando el tesoro y lo teníamos delante de las narices.|Delante de las narices|Muy cerca y a la vista|En otro país|Dentro del bolsillo
Al contar el cuento, Julia se fue por las ramas y acabó hablando de su gato.|Irse por las ramas|Apartarse del tema|Subir a un árbol|Resumir en una frase
Elena no dijo quién ganó. Nos dejó con la miel en los labios.|Dejar con la miel en los labios|Dejar con ganas de saber más|Dar una merienda|Contarlo todo
Al preguntarme por el regalo de mañana, cerré la boca para no estropear la sorpresa.|Cerrar la boca|Guardar silencio|Comer deprisa|Dar una pista
La tarde antes del estreno, Martín tenía mariposas en el estómago.|Tener mariposas en el estómago|Sentir nervios o emoción|Tener mucha hambre|Cuidar insectos
La noticia de que había nacido un potro corrió como la pólvora por el pueblo.|Correr como la pólvora|Difundirse muy rápido|Quedarse en secreto|Contarse al revés
Cuando el reloj marcó las ocho nos pusimos las pilas para llegar a tiempo.|Ponerse las pilas|Empezar a actuar con energía|Cambiar un mando|Echarse una siesta
Al terminar el libro, la última página me dejó con la boca abierta.|Quedarse con la boca abierta|Sorprenderse mucho|Tener sueño|Querer cantar
A Leo le costó decidirse. Cambió de idea en el último minuto.|En el último minuto|Justo antes de acabar el tiempo|Al principio del día|Una semana después
`).map(([text,term,...answers])=>({text,q:'¿Qué significa aquí «'+term+'»?',answers}));
  window.Detectives=[
    ['Entiendo la pregunta','Distingue quién, dónde, cuándo y por qué.',questions],
    ['Desmonto oraciones','Une cada personaje, objeto o acción con su pista.',syntax],
    ['Busco pistas','Deduce qué ha pasado y señala dos pruebas.',logic],
    ['Conozco mi entorno','Usa lo que sabes del mundo para entender la escena.',world],
    ['Me pongo en su lugar','Descubre qué siente, piensa o quiere otra persona.',feelings],
    ['¿Qué pasará después?','Ordena las acciones que resuelven cada situación.',order],
    ['Entre líneas','Averigua qué significan las expresiones en cada historia.',idioms]
  ].map(([name,description,items])=>({name,description,items}));
})();
