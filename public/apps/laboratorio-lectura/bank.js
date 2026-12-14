// Cada línea contiene una escena, sus alternativas, tres ampliaciones y una pregunta.
// "/" separa grupos de lectura. El asterisco sitúa la respuesta dentro del texto.
(() => {
'use strict';
const decoded = [
  "ca-sa ma-no pa-to pe-lo te-la so-pa ga-to lu-na pe-ra bo-ta ma-pa va-so me-sa pi-so ta-za va-ca mo-to ra-na fo-ca sa-la la-na do-ce ca-ma cu-na pi-la pi-no to-ro pu-ma da-do de-do al-to al-ma an-tes ar-co ar-te is-la on-ce an-te es-te es-ta es-to al-go am-bos ar-ma as-no en-tra al-ba al-za an-da an-cho es-pi-na es-pe-jo es-pa-da es-cu-do es-co-ba es-qui-na an-te-na en-ci-ma ar-di-lla al-me-ja pan sol sal mar dos luz pez mes fin voz son ten con por ver mil ven cal tal más dar pul-po bar-co bol-sa car-ta mon-te tor-ta can-to sal-to mos-ca pla-to bra-zo tri-go flo-res cre-ma gru-po pra-do tra-je fru-ta pla-ya gra-no bri-sa fle-cha glo-bo cla-se plo-mo bro-ma gra-do cla-vo li-bro pri-mo dra-gón pie-dra tren flor gris tres plan cruz gran rue-da tie-rra sie-te fue-go nie-ve mie-do rui-do hue-vo llu-via ca-lle pe-rro po-llo ca-rro chi-co ni-ña ni-ño le-che ro-jo que-so ga-llo gui-so ta-rro sie-rra pe-ña lla-ve hie-lo ai-re rey piel miel",
  "pa-lo-ma co-mi-da ca-mi-sa to-ma-te pe-lo-ta ma-le-ta co-ne-jo ca-mi-no ma-ri-do mo-ne-da sa-la-do be-bi-da ca-be-za ma-de-ra pá-ja-ro ma-ña-na za-pa-to a-mi-go a-re-na ve-ra-no a-be-ja mú-si-ca ca-ne-la so-ni-do pi-ra-ta rá-pi-do na-ve-ga lá-pi-ces sá-ba-do ca-ba-llo al-fom-bra es-ta-ba es-cue-la en-tre en-fer-mo in-vier-no en-sa-la-da on-da ur-na es-ca-la es-pe-ra ar-tes al-men-dra al-de-a es-tre-lla ár-bol or-den ar-dor ar-pa al-te-ra an-cla es-ca-pa al-ta ar-te-ro es-pa-cio es-ca-le-ra es-ta-do ar-ma-rio al-mo-ha-da or-ques-ta pas-ta bos-que cam-po puer-ta puer-to man-ta men-ta man-za-na cin-ta ven-ta-na tar-de pin-tor can-ción car-bón cas-co bom-ba cam-pa-na len-to dul-ce mar-tes sal-sa cor-to tam-bor mos-qui-to ta-piz ba-lón pa-pel lá-piz re-loj ra-tón tre-pa pla-za bra-sa blan-co ce-bra cla-ro fri-to co-fre a-bre tiem-bla flo-ta bro-te bri-llo pre-mio tra-go fra-se o-tro vi-drio fla-co plu-ma tro-zo fre-sa brin-co es-cri-be som-bra com-pra si-glo re-gla a-le-gre a-bri-go cho-que chu-rro ca-ña sue-lo fue-ra cue-va cie-lo vien-to vie-jo jue-go cam-bio sue-ño ciu-dad a-gua que-ri-do gue-rra pe-que-ño pi-ña ce-bo-lla ca-rre-ra cá-ña-mo hie-rro ca-cha-rro co-che pe-lu-che go-rra le-ña cas-ti-llo va-lle chu-le-ta",
  "ca-ra-me-lo ma-ri-po-sa ca-mi-se-ta za-pa-te-ro te-lé-fo-no pe-lí-cu-la he-la-do bi-ci-cle-ta to-bo-gán to-ma-te-ra ma-ri-ne-ro di-bu-jo mo-chi-la co-ci-na bo-te-lla ve-lo-ci-dad go-lo-si-na se-ma-na co-le-gio a-ma-ri-llo ca-mi-ne-ro di-ne-ro a-ve-ni-da mi-nu-to ve-ci-no do-min-go cor-ti-na pá-gi-na ca-ba-ña mú-si-co a-ven-tu-ra es-cri-to-rio in-ven-to al-ba-ñil es-pan-ta al-muer-zo en-tra-da ar-tis-ta es-tu-dio en-cen-der es-pal-da o-ri-lla an-ti-guo ál-bum en-cuen-tro os-cu-ro in-ten-to es-qui-mal es-tu-che en-sa-yo ar-chi-vo en-ví-o es-ca-ma a-gos-to es-ta-ción em-pa-te om-bli-go an-te-rior am-bien-te em-pie-zo co-ra-zón can-tan-te mar-ti-llo al-men-dro ter-mi-nar her-ma-no car-pe-ta ser-pien-te co-lor jar-dín pes-ca-do mon-ta-ña car-tel par-ti-do pin-tu-ra sem-bra-do ven-ti-la-dor ár-bo-les ba-lan-za par-que cán-ta-ro puer-co ver-du-ra mon-ta-je miér-co-les cuen-to lin-ter-na tor-men-ta bol-si-llo car-te-ro co-co-dri-lo pri-ma-ve-ra ca-bras bi-blio-te-ca flo-re-ro ca-bra prin-ce-sa trans-por-te pla-ne-a-dor trom-pe-ta cró-ni-ca es-cri-tor po-bla-do pro-fe-sor a-pren-der a-le-grí-a pe-li-gro cua-dro cris-tal cua-der-no ba-lon-ces-to pla-ne-ta pla-ti-llo fe-bre-ro pre-gun-ta de-por-te gri-llo bró-co-li sa-la-man-dra a-bra-zo ba-hí-a a-po-yo pa-ya-so ca-ba-lle-ro á-gui-la pa-e-lla ca-rri-to chi-me-ne-a pa-ñue-lo be-lle-za mo-li-no hie-na ca-lle-jón en-sa-ya pie-dre-ci-ta que-ma-do gue-rre-ro pa-ra-guas es-tre-llas ce-pi-llo to-a-lla cha-que-ta mu-ñe-co pe-que-ña ga-lle-ta ca-mión bo-ca-di-llo za-na-ho-ria dí-a ra-íz",
  "a-ni-ma-les mo-ne-de-ro pa-pe-le-ra ma-yo-ne-sa pe-lí-ca-no te-le-no-ve-la pa-na-de-ro li-mo-na-da po-si-ti-vo se-má-fo-ro pe-lo-ti-ta za-pa-te-ra ma-le-te-ro me-di-ci-na fo-to-co-pia ji-ra-fi-ta ma-ri-po-si-ta re-mo-li-no pa-sa-je-ro mo-ni-to-ra pi-rá-mi-de re-ga-de-ra bo-ca-na-da ve-lo-cí-me-tro bo-lí-gra-fo na-tu-ra-le-za pa-ra-ca-í-das no-ti-cia ca-mi-na-ta e-di-fi-cio in-ves-ti-gar es-pec-tá-cu-lo as-tro-nau-ta es-ta-dio en-cues-ta ins-tru-men-to in-for-ma-ción es-cul-tu-ra ex-cur-sión en-tre-vis-ta a-yun-ta-mien-to al-re-de-dor ar-qui-tec-to e-jer-ci-cio en-fer-me-rí-a es-pe-ran-za al-ma-cén es-tan-te-rí-a al-ter-na-ti-va ex-pe-ri-men-to es-pe-cial en-ci-clo-pe-dia es-cri-tu-ra es-ce-na-rio es-que-le-to es-qui-a-dor al-ca-cho-fa im-por-tan-te es-pon-ja or-ga-ni-zar des-per-ta-dor con-ver-sa-ción fer-ro-ca-rril pers-pec-ti-va pen-sa-mien-to mer-ca-do cen-tí-me-tro mon-ta-ñe-ro cons-truc-ción con-ti-nen-te cam-pe-o-na-to de-par-ta-men-to a-par-ta-men-to tem-pe-ra-tu-ra di-ver-ti-do ba-lon-ma-no bal-co-nes di-fe-ren-cia con-duc-tor a-pren-di-za-je pes-ca-de-rí-a sen-ti-mien-to trans-for-mar com-pa-ñe-ro fun-cio-na-mien-to or-de-na-dor des-cu-brir sol-da-do res-pi-rar com-par-tir he-li-cóp-te-ro bi-blio-te-ca-rio cro-nó-me-tro pro-gra-ma-ción trans-por-tis-ta o-pe-ra-ción re-fres-co a-gri-cul-tu-ra es-plén-di-do a-tra-ve-sar im-pre-so-ra ex-plo-ra-dor es-cri-to-ra pa-la-bra pro-duc-to pre-his-to-ria a-som-bro-so flo-re-cer pre-pa-ra-ción de-mos-tra-ción pu-bli-ci-dad des-cu-bri-mien-to pro-fun-di-dad com-pren-der a-pren-diz des-pla-za-mien-to tra-ba-ja-dor cro-que-ta es-tra-te-gia tri-ci-clo ci-güe-ña ver-güen-za bi-lin-güe pa-ra-güe-ro a-rro-yo ga-lli-ne-ro gui-ta-rra he-rra-mien-ta ca-rre-te-ra ma-qui-na-ria chi-ri-mo-ya gue-par-do de-sa-yu-no bo-te-llín a-e-ro-puer-to ve-hí-cu-lo co-he-te hi-po-pó-ta-mo co-ci-ne-ro pi-za-rra ma-es-tro pa-e-llas e-qui-pa-je cha-le-co mi-cro-on-das pa-se-o co-rre-o su-per-hé-ro-e za-pa-ti-lla a-cua-rio"
];
const common = [
  "el la los las un una unos unas ese esa eso mi mis tu tus su sus yo me te se él ella tú nos os de a en que para y o si sí no le les del al lo es hay fue va ir da di ha ya muy bien mal tan hoy ayer voy vas van soy eres sin qué aquí allí así hola adiós año ojo pie boca cara mamá papá tío tía bebé abuelo abuela zumo arroz uva rosa azul oro oso lobo mono topo loro pala cubo tapa foto bici silla caja patio cole baño río hoja rama nube fila ropa risa lado paso nada todo uno diez poco otra mío mía mí ti aún luego don doña menos sabe sube baja mira come bebe oye vive toma ama salta lee pinta corre sale lava pela mueve pon haz dame dime trae canta cae",
  "nosotros vosotros ellos ellas usted ustedes alguien nadie ningún ninguna algún algunos primero segundo tercero cuatro cinco seis ocho nueve veinte cien parte todas todos ambas muchas mucho poca pocos tanta porque pues pero aunque desde hasta ahora también solo juntos durante cuando donde cómo quién cuál dónde cuándo después pronto todavía entonces mientras mejor peor dentro arriba cerca debajo delante detrás junto siempre nunca final principio vez tampoco además había era tiene tengo hemos tienen hizo quiere puedes gusta veo dijeron dijo hace hacemos piensa lleva vienen llega ayuda busca encuentra cierra duerme aprende dibuja puede pasa pone juega vuelve enseña escucha habla cuenta dice siente noche lunes jueves viernes otoño goma punta nota letra nombre gente amiga equipo chica persona familia madre padre hermana prima vecina pueblo país mundo animal oveja insecto cine viaje limón naranja patata cuerpo nariz rodilla falda cuesta fútbol calor frío grande bonito fuerte",
  "aquellos aquellas conmigo contigo cualquiera ninguno mismo misma diferente distinto través bastante adelante atención pasado presente futuro quizás demasiado jamás cuanto cuánto quiénes adónde incluso solamente abajo siguiente último tercera mitad doble pareja ejemplo oración respuesta problema número cantidad cálculo suma resta división medida hora fecha mediodía cumpleaños fiesta curso alumno alumna profesora maestra compañeros lectura texto título historia poesía poema teatro portada capítulo revista personajes autobús billete salida regreso puente tienda precio cajero menú restaurante merienda cena lechuga azúcar harina receta aceite cuchara tenedor cuchillo nevera planta semilla hojas pájaros tortuga caracol granja huerto hierba nubes lugar tiempo sentido vista oído lengua manos piernas brazos dientes ojos frente cuello hombro huesos salud médico hospital abuelos padres hermanos amigas barrio habitación pared techo descanso recreo piscina fuerza sonrisa respeto acuerdo esfuerzo trabajo conocer recordar imaginar pensar empezar acabar decidir elegir explicar seguir buscar encontrar llevar esperar caminar comprar escuchar escribir",
  "especialmente probablemente normalmente realmente precisamente generalmente aproximadamente finalmente según mediante excepto hacia enfrente cualquier suficiente varios mejores últimos distintos siguientes primeras personas población territorio localidad provincia municipio capital distancia kilómetro recorrido dirección trayecto museo cordillera paisaje llanura océano universo superficie energía movimiento materia electricidad observación investigación explicación resultado conclusión consecuencia solución actividad multiplicación unidades centenas decenas milésima fracción decimal perímetro figura rectángulo cuadrado triángulo círculo longitud kilogramo gráfico tabla comparación estimación época cultura tradición costumbre sociedad convivencia libertad igualdad derecho responsabilidad participación colaboración compañía compañera confianza emoción interesante necesario posible imposible increíble sorprendente curioso agradable tranquila fácilmente lentamente rápidamente exactamente librería diccionario reportaje mensaje comunicación diálogo opinión argumento exposición resumen descripción narración protagonista desarrollo desenlace párrafo significado expresión sinónimo antónimo adjetivo sustantivo verbo acento sílaba ortografía vocabulario experiencia habilidad imaginación memoria creatividad reflexión instrucciones material máquina pantalla teclado tecnología internet concierto alimentación equilibrio comercio presupuesto oferta ahorro vendedor horario temporada"
];
const scenes={
crece:`
Ana/dibuja/*|un pez;una casa;un árbol;una nube|con tiza|en el patio|antes de que suene el timbre|¿Qué dibuja Ana?
El gato/se esconde/*|bajo la cama;en la caja;tras el sofá;en el armario|cada noche|cuando oye pasos|al otro lado de la puerta|¿Dónde se esconde el gato?
Mi tía/lee/*|un cuento;un poema;una carta;una noticia|en voz alta|para toda la familia|mientras termina de hacerse la cena|¿Qué lee mi tía?
La rana/salta/*|al río;al lago;al charco;al estanque|desde una roca|con un gran impulso|y aterriza junto a dos renacuajos|¿Adónde salta la rana?
Luis/busca/*|su gorra;su balón;su reloj;su bufanda|por toda la casa|con ayuda de su padre|porque el autobús está a punto de salir|¿Qué busca Luis?
La niña/lleva/*|una flor;una postal;una tarta;una libreta|a su vecina|por su cumpleaños|para darle una sorpresa al salir de casa|¿Qué lleva la niña?
La abuela/corta/*|una pera;una manzana;un melón;una piña|en trozos|con mucho cuidado|para preparar una ensalada de frutas|¿Qué fruta corta la abuela?
El perro/corre/*|por el patio;por la playa;por el parque;por el campo|detrás de una pelota|que rebota sin parar|hasta que se queda atrapada entre unas ramas|¿Por dónde corre el perro?
Pilar/toca/*|el piano;el tambor;la flauta;la guitarra|en la escuela|con sus amigos|cuando se reúnen para ensayar el concierto|¿Qué instrumento toca Pilar?
Mi primo/construye/*|un barco;un avión;un coche;un cohete|con cartón|y un poco de cola|siguiendo las instrucciones de una revista|¿Qué construye mi primo?
Una abeja/vuela/*|sobre el rosal;sobre la hierba;sobre la fuente;sobre el huerto|al amanecer|en busca de flores|que se abren con los primeros rayos de sol|¿Sobre qué vuela la abeja?
Sara/guarda/*|una llave;un botón;una moneda;una canica|en una lata|junto a sus tesoros|para mostrar su colección a su hermano al volver del colegio|¿Qué guarda Sara?
El bebé/mira/*|la luna;la lámpara;el espejo;el techo|desde su cuna|con los ojos muy abiertos|mientras su madre le canta una canción|¿Qué mira el bebé?
Leo/compra/*|pan;leche;queso;arroz|en la tienda|de la esquina|con las monedas que encontró en su hucha|¿Qué compra Leo?
La clase/visita/*|un museo;una granja;una fábrica;un castillo|por la mañana|con una guía|que responde a todas nuestras preguntas|¿Qué lugar visita la clase?
Nora/planta/*|guisantes;habas;lechugas;tomates|en el huerto|al lado del pozo|para aprovechar el agua de la lluvia|¿Qué planta Nora?
El tren/llega/*|el lunes;el martes;el jueves;el sábado|por la tarde|a la estación del pueblo|tras atravesar las montañas nevadas|¿Qué día llega el tren?
Tomás/pinta/*|una silla;una mesa;una puerta;una caja|de color verde|con una brocha pequeña|para llegar bien a todas las esquinas|¿Qué pinta Tomás?
La ardilla/recoge/*|nueces;piñas;bellotas;avellanas|al pie del árbol|durante el otoño|y las esconde para los meses de frío|¿Qué recoge la ardilla?
Marta/practica/*|natación;tenis;patinaje;baloncesto|cada viernes|con su equipo|desde que abrieron el nuevo centro deportivo|¿Qué deporte practica Marta?
El cartero/entrega/*|un paquete;una carta;una revista;un sobre|en la escuela|a primera hora|antes de empezar su ruta por las aldeas|¿Qué entrega el cartero?
Mi padre/cocina/*|sopa;pasta;pescado;verdura|para cenar|en una olla grande|porque esta noche vienen nuestros vecinos|¿Qué cocina mi padre?
El sol/ilumina/*|la torre;el puente;la plaza;el camino|cada mañana|durante unos minutos|antes de ocultarse detrás de las nubes|¿Qué ilumina el sol?
La panadera/prepara/*|dos tartas;tres tartas;cuatro tartas;seis tartas|de chocolate|para una fiesta|que se celebra en la plaza del pueblo|¿Cuántas tartas prepara?
Bruno/viaja/*|en tren;en barco;en avión;en autobús|con su hermana|durante las vacaciones|para reunirse con sus abuelos en la costa|¿Cómo viaja Bruno?`,
grupos:`
Por la tarde,/jugamos/*|al escondite;al fútbol;a la rayuela;a las cartas|en el patio|con los vecinos|hasta que se encienden las farolas|¿A qué jugamos?
En el río,/nadan/*|dos patos;tres patos;cinco patos;ocho patos|en fila|cerca de la orilla|sin perder de vista a su madre|¿Cuántos patos nadan?
Al salir,/vi/*|un zorro;un conejo;una liebre;un ciervo|entre los árboles|al borde del sendero|que baja desde el pueblo hasta el molino|¿Qué animal vi?
Con su lupa,/Eva observa/*|una hoja;una piedra;una pluma;una hormiga|de cerca|y dibuja los detalles|que no conseguía distinguir a simple vista|¿Qué observa Eva?
En la plaza,/hay/*|un mercado;una fuente;un reloj;un banco|junto al quiosco|frente al edificio|donde antes estaba la biblioteca|¿Qué hay en la plaza?
Tras la lluvia,/aparece/*|un arcoíris;un caracol;un charco;una rana|en el jardín|y todos nos acercamos|para hacer una foto desde la verja|¿Qué aparece tras la lluvia?
Al fondo,/se ve/*|una isla;un faro;un velero;una gaviota|desde el puerto|entre la niebla|que cubre la entrada del puerto|¿Qué se ve al fondo?
En mi mochila,/llevo/*|un mapa;una brújula;una linterna;un silbato|para la excursión|de este fin de semana|por los senderos del Pirineo|¿Qué llevo en la mochila?
Antes de dormir,/preparo/*|la ropa;la mochila;la cama;la cartera|sin hacer ruido|para evitar que se despierte|mi hermano pequeño|¿Qué preparo antes de dormir?
Desde el balcón,/oigo/*|música;voces;risas;aplausos|en la calle|al caer la noche|cuando empieza la función de la plaza|¿Qué oigo desde el balcón?
En el recreo,/como/*|una pera;un plátano;un bocadillo;una manzana|con mis amigos|a la sombra del árbol|que plantamos el curso pasado|¿Qué como en el recreo?
Junto al mar,/encontramos/*|una concha;una botella;una red;una piedra|entre las algas|que habían quedado allí|después de bajar la marea|¿Qué encontramos junto al mar?
Al llegar,/dejamos/*|los abrigos;las botas;los paraguas;las mochilas|en la entrada|para no mojar el suelo|que acaban de limpiar|¿Qué dejamos en la entrada?
En la pista,/entrena/*|el equipo rojo;el equipo verde;el equipo azul;el equipo blanco|cada miércoles|con una nueva entrenadora|que prepara juegos de coordinación|¿Qué equipo entrena?
Cada verano,/vamos/*|al pueblo;a la playa;al campamento;a la montaña|en agosto|con nuestros primos|para disfrutar de unos días al aire libre|¿Adónde vamos en verano?
Sobre la mesa,/quedan/*|tres vasos;dos vasos;seis vasos;nueve vasos|de cristal|que brillan al sol|junto a una jarra llena de agua|¿Cuántos vasos quedan?
Mientras leo,/mi hermana/*|canta;dibuja;escribe;baila|en su cuarto|con la ventana abierta|para que entre la brisa del jardín|¿Qué hace mi hermana?
Al otro lado,/nos espera/*|la guía;el monitor;la maestra;el abuelo|con un cartel|de letras grandes|para que podamos reconocerlo desde el autobús|¿Quién nos espera?
Dentro del sobre,/hay/*|una entrada;una foto;un dibujo;un plano|con mi nombre|escrito a mano|en una esquina del papel|¿Qué hay dentro del sobre?
Cuando nieva,/usamos/*|guantes;gorros;bufandas;botas|de color rojo|para ir a la escuela|por el camino más corto|¿Qué usamos cuando nieva?
Al abrir la caja,/sale/*|una mariposa;un globo;una paloma;una cinta|de color azul|y todos se preguntan|cómo ha podido caber dentro|¿Qué sale de la caja?
En el bosque,/crecen/*|pinos;robles;abetos;encinas|junto al río|que cruza el valle|y riega los campos de los alrededores|¿Qué árboles crecen allí?
A primera hora,/tenemos/*|Música;Lengua;Plástica;Matemáticas|los viernes|en el aula grande|que compartimos con la otra clase|¿Qué asignatura tenemos?
Cuando amanece,/el gallo canta/*|en el corral;en el tejado;en la valla;en el camino|con mucha fuerza|y despierta a las gallinas|que descansan junto al granero|¿Dónde canta el gallo?
Al terminar,/recogemos/*|los pinceles;los dados;los libros;los aros|entre todos|para dejar sitio|al grupo que viene después|¿Qué recogemos?`,
voz:`
Ha llegado/*|la carta;el paquete;la invitación;el regalo|esta mañana|mucho antes de lo previsto|a pesar de la tormenta|¿Qué ha llegado?
Podemos ir/*|al cine;al circo;al parque;al teatro|esta tarde|con toda la clase|si conseguimos suficientes entradas para el grupo|¿Adónde podemos ir?
Han nacido/*|dos pollitos;cuatro pollitos;seis pollitos;tres pollitos|en la granja|de nuestra vecina|durante la noche más fría del invierno|¿Cuántos pollitos han nacido?
Has visto/*|un delfín;una ballena;un tiburón;una foca|desde el barco|sin usar los prismáticos|que guardábamos en la cubierta|¿Qué animal has visto?
Nos toca/*|cantar;bailar;leer;actuar|en la fiesta|del colegio|justo después de la actuación de los mayores|¿Qué nos toca hacer?
El tesoro está/*|en la cueva;en el pozo;en la torre;en el bosque|cerca de aquí|a diez pasos de la señal|que aparece marcada en el mapa|¿Dónde está el tesoro?
Sabes hacer/*|un avión;un barco;una rana;una flor|de papel|con una sola hoja|sin usar tijeras ni pegamento|¿Qué sabes hacer?
La bici es/*|azul;roja;verde;amarilla|como mi casco|y tiene una cesta|para llevar la merienda al parque|¿De qué color es la bici?
Hoy viene/*|mi abuela;mi prima;mi tío;mi amiga|a comer|por primera vez|desde que vivimos en esta casa|¿Quién viene hoy?
Tenemos/*|pan;leche;queso;yogur|para todos|en la cocina|aunque olvidamos hacer la compra ayer|¿Qué tenemos para todos?
La cometa vuela/*|sobre el río;sobre la casa;sobre el camino;sobre el prado|cada vez más alto|empujada por el viento|que sopla desde las montañas|¿Sobre qué vuela?
El tren sale/*|a las dos;a las tres;a las cinco;a las ocho|en punto|desde la vía nueve|aunque el panel todavía indica otra cosa|¿A qué hora sale?
Han abierto/*|una piscina;una tienda;una escuela;una pista|en mi barrio|al lado de la plaza|donde celebramos las fiestas de verano|¿Qué han abierto?
Hemos ganado/*|una copa;una medalla;un diploma;un trofeo|en el concurso|que organizó la biblioteca|para animar a escribir cuentos|¿Qué hemos ganado?
El loro dice/*|hola;adiós;gracias;bravo|cada día|cuando alguien pasa|por delante de la ventana del salón|¿Qué dice el loro?
Quieres probar/*|la sopa;el pastel;el helado;la tortilla|que hice ayer|con mi hermano|siguiendo la receta de la abuela|¿Qué te ofrecen?
Faltan/*|dos días;tres días;cinco días;siete días|para la carrera|que organiza el club|a beneficio de la protectora de animales|¿Cuántos días faltan?
La llave abre/*|el cofre;la puerta;el cajón;el candado|sin esfuerzo|después de tantos años|en el fondo de un viejo armario|¿Qué abre la llave?
El mago lleva/*|una capa;una flor;una corona;una mochila|de color violeta|y cambia de postura|cuando se apagan las luces del teatro|¿Qué lleva el mago?
Ya se ve/*|la torre;el castillo;la ciudad;el molino|desde aquí|entre las ramas|de los árboles que bordean el sendero|¿Qué se ve?
Tú conoces/*|Zaragoza;Huesca;Teruel;Madrid|muy bien|porque has estado allí|durante las últimas vacaciones de verano|¿Qué ciudad conoces?
La pelota cayó/*|en el agua;en la arena;en el barro;en la hierba|de un salto|después de rebotar|contra el muro de la pista|¿Dónde cayó la pelota?
Mañana habrá/*|teatro;música;magia;baile|en el patio|durante el recreo|si la lluvia nos permite salir|¿Qué habrá mañana?
El pan huele/*|a limón;a canela;a naranja;a coco|desde lejos|incluso con la puerta cerrada|y las ventanas de la cocina entornadas|¿A qué huele el pan?
Has traído/*|las gafas;el cuaderno;la mochila;el estuche|esta vez|sin que nadie te lo recuerde|antes de salir de casa|¿Qué has traído?`,
eco:`
Oigo/*|un tambor;una campana;una flauta|en la plaza|. La música se acerca|. Me asomo a la ventana/y veo pasar el desfile|¿Qué suena?
Mi sombra/*|baila;salta;gira|en la pared|. Copia todos mis gestos|. Al apagar la luz,/desaparece sin despedirse|¿Qué hace la sombra?
Sube/*|la marea;la niebla;la luna|poco a poco|. El puerto está en silencio|. Solo se oye el golpe del agua/contra los barcos amarrados|¿Qué sube?
Voy/*|al norte;al sur;al este|con mi mapa|. Sigo la flecha roja|. En cada cruce me detengo/para comprobar que voy por buen camino|¿En qué dirección voy?
Sopla el viento/*|en el valle;en la cima;en el pueblo|desde ayer|. Las hojas dan vueltas|. Una de ellas entra por mi ventana/y aterriza encima del libro|¿Dónde sopla el viento?
Una voz dice/*|«Hola»;«Ven»;«Vamos»|desde la cueva|. Repito la palabra|. La montaña me la devuelve/cada vez un poco más suave|¿Qué dice la voz?
Muevo/*|las manos;los pies;los brazos|al ritmo del tambor|. Mi pareja me imita|. Cuando cambia la música,/intercambiamos los papeles|¿Qué muevo?
Suena/*|el timbre;el teléfono;la alarma|dos veces|. Todos nos miramos|. Nadie recuerda quién tenía que encargarse/de apagar el sonido|¿Qué suena?
Veo/*|una huella;una pluma;una rama|en la nieve|. Me agacho para observarla|. Dibujo su forma en mi cuaderno/antes de que vuelva a nevar|¿Qué veo?
Rueda/*|una canica;una naranja;una pelota|por el suelo|. Rebota contra una pata de la mesa|. La sigo de rodillas/hasta que se detiene bajo el sofá|¿Qué rueda?
Caen/*|gotas;hojas;pétalos|sobre mi pelo|. Levanto la cabeza|. Mi hermana se ríe/y me presta su sombrero de paja|¿Qué cae?
Mi cometa es/*|verde;rosa;azul|como la tuya|. Las dos suben juntas|. Desde abajo parecen dos pájaros/que aprenden a volar|¿De qué color es mi cometa?
Toco/*|la arena;la nieve;la hierba|con los dedos|. Cierro los ojos|. Intento explicar a mis compañeros/lo que siento sin decir su nombre|¿Qué toco?
El río pasa/*|junto al puente;junto al molino;junto al camping|sin hacer ruido|. Una barca cruza despacio|. Al alejarse deja unas ondas/que se abren como un abanico|¿Junto a qué pasa el río?
Dame/*|un lápiz;un pincel;una tiza|con la punta fina|. Quiero dibujar el cielo|. Después podemos añadir entre los dos/las estrellas que vimos anoche|¿Qué pido?
Me llamo/*|Lola;Pablo;Rita|y vivo aquí|. Conozco todas las calles|. Si quieres llegar a la fuente,/puedo enseñarte un atajo|¿Cómo me llamo?
Salta/*|el conejo;la rana;el grillo|sobre la hierba|. Salto yo también|. Al caer descubro un pequeño charco/que me salpica hasta las rodillas|¿Qué animal salta?
Canta/*|un mirlo;un canario;un gorrión|cada mañana|. Intento seguir su melodía|. Aunque ensayo todos los días,/su última nota se me resiste|¿Qué pájaro canta?
Traigo/*|uvas;fresas;cerezas|en una cesta|. Las lavamos con agua|. Repartimos la fruta en tres cuencos/para compartirla durante el recreo|¿Qué fruta traigo?
Se apaga/*|la vela;la linterna;la lámpara|de repente|. Todo queda a oscuras|. Esperamos unos instantes/y descubrimos que entra luz por una rendija|¿Qué se apaga?
Corre/*|una hormiga;una araña;una lagartija|por la piedra|. Me quedo sin moverme|. Después de dar varias vueltas,/se esconde en una grieta|¿Qué animal corre?
Pasan/*|dos trenes;tres trenes;cuatro trenes|por el túnel|. Los cuento en voz alta|. Mi amigo apunta en una tabla/la hora a la que pasa cada uno|¿Cuántos trenes pasan?
Busco/*|mi calcetín;mi zapato;mi guante|por todas partes|. Solo encuentro uno|. Cuando ya voy a rendirme,/descubro el otro en la cama del perro|¿Qué busco?
La lluvia golpea/*|el cristal;el tejado;la puerta|con fuerza|. Escucho su ritmo|. Con las puntas de los dedos,/intento repetirlo sobre la mesa|¿Qué golpea la lluvia?
Nos vemos/*|el lunes;el jueves;el domingo|a las diez|. Te esperaré junto al reloj|. Si llegas antes que yo,/reserva un sitio en el banco de madera|¿Qué día quedamos?`,
repite:`
Mara perdió/*|un guante;un pañuelo;un gorro|en la plaza|. Volvió sobre sus pasos/y miró bajo los bancos|. Un vecino había dejado la prenda en la fuente. Mara la reconoció por las iniciales que había bordado su abuela|¿Qué perdió Mara?|¿Cómo supo Mara que era suyo?;Por las iniciales;Por el olor;Por una foto
En la caja había/*|un mapa;una postal;una foto|de una isla|. En el reverso aparecía una fecha/y una firma diminuta|. Buscamos esa fecha en el diario de la abuela. Aquel día había viajado en barco por primera vez|¿Qué había en la caja?|¿Dónde buscaron la fecha?;En un diario;En un periódico;En una agenda escolar
Elena plantó/*|un haba;una lenteja;una judía|en un vaso|. Cada mañana medía el tallo/y anotaba su altura|. Un lunes descubrió que se inclinaba hacia la ventana. Giró el vaso para comprobar si la planta seguía la luz|¿Qué plantó Elena?|¿Por qué giró el vaso?;Para comprobar si la planta seguía la luz;Para sacar la planta;Para vaciar el agua
Hugo encontró/*|un erizo;un sapo;un ratón|en el jardín|. Se alejó un poco/para observarlo sin asustarlo|. El animal salió de entre las hojas y cruzó el camino. Hugo lo dibujó al volver a casa|¿Qué encontró Hugo?|¿Por qué se alejó?;Para no asustar al animal;Para buscar comida;Para llamar al perro
La clase eligió/*|un roble;un pino;un olivo|para su mural|. Cada equipo pintó una parte/y después juntamos las piezas|. Vistas de cerca, las manchas parecían desordenadas. Desde la puerta se distinguía la forma completa del árbol|¿Qué árbol eligieron?|¿Desde dónde se veía mejor el árbol entero?;Desde la puerta;Desde debajo de la mesa;Desde muy cerca
El barco llevaba/*|naranjas;manzanas;peras|en cajas|. Una caja cayó al agua/y la corriente se la llevó|. Al día siguiente apareció en la orilla, junto al faro. El nombre pintado en la madera permitió devolverla al barco|¿Qué transportaba el barco?|¿Qué ayudó a devolver la caja?;El nombre pintado;El color de la fruta;La hora de llegada
Inés quería/*|patinar;correr;saltar|en el patio|. La lluvia dejó el suelo mojado/y hubo que esperar|. Mientras tanto, preparó un circuito en un plano de papel. En cuanto salió el sol, sus amigos le ayudaron a montarlo|¿Qué quería hacer Inés?|¿Qué hizo mientras esperaba?;Diseñó un circuito;Se marchó a casa;Secó el suelo con una toalla
El reloj marcaba/*|las cinco;las seis;las siete|en la estación|. El tren no llegaba/y las agujas no se movían|. Miramos la hora en el teléfono y descubrimos que el reloj estaba parado. Todavía faltaban veinte minutos para salir|¿Qué hora marcaba el reloj?|¿Por qué no se movían las agujas?;El reloj estaba parado;Ya era de noche;El tren había salido
Pau preparó/*|una tarta;una pizza;una tortilla|para la cena|. Cortó ocho porciones iguales/y colocó cuatro platos|. Al final llegaron cuatro invitados más. Repartió una porción a cada persona y no sobró ninguna|¿Qué preparó Pau?|¿Cuántas personas cenaron?;Ocho;Cuatro;Doce
Una nota decía/*|«Busca»;«Mira»;«Sigue»|en letras rojas|. Debajo había una flecha/que apuntaba al jardín|. Seguimos las señales hasta un macizo de flores. Allí encontramos un libro envuelto en papel de colores|¿Qué decía la nota?|¿Qué encontraron al final?;Un libro;Un ramo;Un lápiz
El viento movía/*|las cortinas;las hojas;las banderas|sin parar|. En la plaza,/una niña sujetaba su sombrero|. De pronto se quedó todo quieto. La niña soltó el sombrero y comprobó que ya no hacía falta sujetarlo|¿Qué movía el viento?|¿Qué cambió en la plaza?;Dejó de soplar el viento;Empezó a nevar;Se hizo de noche
Lucas fabricó/*|un tambor;una maraca;una guitarra|con material usado|. Probó varios sonidos/hasta dar con el que buscaba|. El viernes lo llevó todo al colegio. Sus compañeros añadieron palmas y convirtieron el ensayo en un concierto|¿Qué fabricó Lucas?|¿Cómo acompañaron la música?;Con palmas;Con silbatos;Con campanas
La perra olió/*|pan;queso;pescado|junto a la puerta|. Movió la cola/y esperó sentada|. La puerta se abrió y apareció la vecina con la compra. La perra la saludó y volvió a su manta|¿Qué olió la perra?|¿Quién apareció con la compra?;La vecina;La maestra;El panadero
En el huerto faltaba/*|una pala;una regadera;una cesta|desde el martes|. Buscamos en la caseta/y detrás del depósito|. Al revisar el diario del huerto vimos que la otra clase la había pedido prestada. Nos la devolvieron después del recreo|¿Qué faltaba?|¿Qué aclaró el misterio?;El diario del huerto;Una llamada del jardinero;Un cartel de la calle
Sofía dibujó/*|una montaña;una playa;una cascada|en su libreta|. Al llegar a casa,/añadió los colores de memoria|. Después comparó el dibujo con una fotografía. Había acertado con el cielo, pero recordaba el agua mucho más oscura|¿Qué dibujó Sofía?|¿Qué elemento recordaba de un tono más oscuro?;El agua;El cielo;El papel
En el desván dormía/*|un gato;un cachorro;un conejo|sobre una manta|. Al oír un ruido,/levantó las orejas|. Una manzana había caído del cesto y rodaba por el suelo. Tras olfatearla, el animal volvió a dormirse|¿Quién dormía en el desván?|¿Qué provocó el ruido?;Una manzana al caer;Una ventana abierta;Un trueno
Carla pidió/*|un cuento;un cómic;un atlas|en la biblioteca|. En una página encontró/una hoja seca de color rojo|. La bibliotecaria explicó que alguien la había usado para marcar la lectura. Carla decidió hacer un marcapáginas de cartulina|¿Qué pidió Carla?|¿Para qué se usaba la hoja seca?;Para recordar la página;Para limpiar la mesa;Para escribir una carta
El equipo llevaba/*|camisetas;gorras;bufandas|de color naranja|. Las familias agitaban pañuelos/al comenzar la carrera|. A mitad del recorrido un corredor se detuvo para ayudar a otro. Ambos cruzaron la meta entre aplausos|¿Qué prenda llevaba el equipo?|¿Por qué se detuvo un corredor?;Para ayudar a otro;Para cambiarse de ropa;Para beber en la fuente
El autobús iba/*|a Huesca;a Zaragoza;a Teruel|por la mañana|. Una obra cortaba la carretera/y tuvimos que dar un rodeo|. Aunque llegamos más tarde, el museo seguía abierto. Entramos justo a tiempo de escuchar a la guía|¿Adónde iba el autobús?|¿Por qué dieron un rodeo?;Había obras;Se acabó el combustible;Se olvidaron las entradas
Daniel llenó/*|un cubo;un vaso;un cuenco|con agua|. Marcó el nivel/y lo dejó al sol|. Dos días después, el agua ya no alcanzaba la marca. Buscó grietas sin encontrar ninguna y pensó en la evaporación|¿Qué llenó Daniel?|¿Qué observó dos días después?;Había menos agua;El agua se había helado;El recipiente estaba roto
Un dibujo mostraba/*|un dragón;un gigante;un mago|junto a un puente|. Parecía enfadado,/pero en realidad tenía miedo|. Nunca había cruzado un río tan ancho. Una niña le ofreció la mano y juntos llegaron a la otra orilla|¿Quién aparecía en el dibujo?|¿Qué sentía en realidad?;Miedo;Enfado;Aburrimiento
Julia oyó/*|un silbido;un golpe;un chasquido|en la cocina|. Siguió el sonido/hasta la ventana|. Una rama rozaba el cristal cada vez que soplaba el viento. Al cesar la brisa, la casa volvió a quedar en silencio|¿Qué oyó Julia?|¿Qué rozaba el cristal?;Una rama;Una cortina;Una cuchara
El premio era/*|un libro;un balón;una mochila|para la clase|. Teníamos que resolver tres pistas/antes del mediodía|. Nos dividimos en tres grupos y cada uno resolvió una. Al juntar las respuestas descubrimos la palabra secreta|¿Cuál era el premio?|¿Cómo se organizaron?;Cada grupo resolvió una pista;Una sola persona hizo todo;Esperaron hasta la tarde
En la playa vimos/*|un cangrejo;un pez;un pulpo|entre las rocas|. La marea empezó a subir/y volvimos al camino|. Desde allí observamos cómo el agua cubría las piedras. El lugar donde habíamos estado ya no se veía|¿Qué vimos en la playa?|¿Por qué volvieron al camino?;Subía la marea;Se hizo de noche;Empezó a llover
El mensaje llegó/*|el lunes;el martes;el viernes|después de clase|. La excursión cambiaba de fecha/porque se esperaba lluvia|. Anotamos el nuevo día en el calendario y avisamos a las familias. Esta vez revisamos el pronóstico antes de preparar las mochilas|¿Cuándo llegó el mensaje?|¿Qué motivo había para cambiar la fecha?;La previsión de lluvia;Una avería;La falta de mochilas`
};
const patterns={
  directa:/^[bcdfgjklmnñprstvyz][aeiouáéíóú]$/,
  inversa:/^[aeiouáéíóú][lnrsxmz]$/,
  mixta:/^[^aeiouáéíóú][aeiouáéíóú][lnrsxmzdt]$/,
  trabada:/^[bcdfgpt][lr][aeiouáéíóú]/
};

// Se combinan sílabas pronunciables, sin usar el sintetizador como evaluador.
function pseudo(level){
  const starts=[
    'mi fe nu po ta zo du le ñi mo',
    'al es or in ar ul en is an os',
    'fel nis tur mol pes zan dop lus tin mus',
    'bru fli glo dre pri blu fra tro cra plu',
    'ñe pi lo de fu ro tu ja va si'
  ];
  const ends=['pu fi nu','bu fo mi','da fu pe','si mu fe','vu ñe po'];
  const middle=['na','vi','so','bu','te','ru','za','fo','mi','pe'];
  return starts.flatMap((row,g)=>row.split(' ').flatMap((start,i)=>
    ends[g].split(' ').map((end,j)=>{
      const parts=[start];
      for(let k=1;k<level;k++)parts.push(middle[(i*3+j+g+2*k)%10]);
      parts.push(end);
      const word=parts.join('-');
      const corrections={'in-fo':'in-zu','is-bu':'is-du','os-mi':'os-vi','si-po':'si-zu','pi-po':'pi-zu','ro-po':'ro-vi','an-mi':'an-zi','mi-fi':'mi-zu','po-pu':'po-zu','mol-pe':'mol-zu'};
      return corrections[word]||word;
    })
  ));
}

function readingBank(mode,level,focus=''){
  if(scenes[mode]){
    return scenes[mode].trim().split('\n').flatMap((line,family)=>{
      const [base,choices,a,b,c,question,deeper]=line.split('|');
      const variants=choices.split(';');
      return variants.map((answer,id)=>{
        const text=[base.replace('*',answer),a,b,c].slice(0,level)
          .join('/').replaceAll('/. ', './');
        const parts=text.split('/');
        const check=level===4 && deeper ? deeper.split(';') :
          [question,answer,variants[(id+1)%variants.length],variants[(id+2)%variants.length]];
        return {parts,check,family,id:family+'-'+id};
      });
    });
  }
  const split=decoded[level-1].split(' ');
  const raw=mode==='inventadas'?pseudo(level):mode==='palabras'?[...split,...common[level-1].split(' ')]:split;
  return raw.filter(word=>{
    if(!focus)return true;
    const chunks=word.split('-');
    if(focus==='directa')return chunks.every(x=>patterns.directa.test(x));
    return chunks.some(x=>patterns[focus].test(x));
  })
    .map(word=>{
      const id=word.replaceAll('-','');
      return {id,family:id,parts:mode==='silabas'?word.split('-'):[id],check:[]};
    });
}

// Rotación por antigüedad. Solo se consumen las fichas terminadas.
// Espaciar las escenas evita juntar textos que cambian en una sola palabra.
function draw(bank,history,size,random=Math.random){
  const seen=new Map(history.map((id,i)=>[id,i]));
  const last=new Map(), completed=new Map();
  for(const item of bank)if(seen.has(item.id)){
    completed.set(item.family,(completed.get(item.family)||0)+1);
    last.set(item.family,Math.max(last.get(item.family)??-1,seen.get(item.id)));
  }
  const ranked=bank.map(item=>({item,used:completed.get(item.family)||0,age:seen.get(item.id)??-1,
    familyAge:last.get(item.family)??-1,noise:random()}))
    .sort((a,b)=>a.used-b.used || a.age-b.age || a.familyAge-b.familyAge || a.noise-b.noise);
  const families=new Set(), picked=[];
  for(const {item} of ranked){
    if(families.has(item.family))continue;
    picked.push(item);
    families.add(item.family);
    if(picked.length===size)break;
  }
  // Avanzar desde secuencias cortas hasta las más complejas de la tanda.
  const complexity=item=>item.parts.join('').length+2*item.parts.length;
  return picked.sort((a,b)=>complexity(a)-complexity(b));
}
const api={readingBank,draw,patterns};
if(typeof module!=='undefined' && module.exports)module.exports=api;
else window.Fluidez=api;
})();
