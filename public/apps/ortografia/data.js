'use strict';
// Banco original de actividades. La tilde solo se elimina de las vocales, nunca de la ñ.
const WORDS = [
['canción','can-ción','aguda'],['camión','ca-mión','aguda'],['balón','ba-lón','aguda'],['ratón','ra-tón','aguda'],['limón','li-món','aguda'],['jardín','jar-dín','aguda'],['compás','com-pás','aguda'],['café','ca-fé','aguda'],['sofá','so-fá','aguda'],['bebé','be-bé','aguda'],['menú','me-nú','aguda'],['colibrí','co-li-brí','aguda'],['reloj','re-loj','aguda'],['papel','pa-pel','aguda'],['animal','a-ni-mal','aguda'],['color','co-lor','aguda'],['pared','pa-red','aguda'],['cantar','can-tar','aguda'],['ciudad','ciu-dad','aguda'],['azul','a-zul','aguda'],['doctor','doc-tor','aguda'],['amistad','a-mis-tad','aguda'],['nariz','na-riz','aguda'],['pincel','pin-cel','aguda'],
['casa','ca-sa','llana'],['mesa','me-sa','llana'],['libro','li-bro','llana'],['ventana','ven-ta-na','llana'],['zapato','za-pa-to','llana'],['camino','ca-mi-no','llana'],['bosque','bos-que','llana'],['lunes','lu-nes','llana'],['origen','o-ri-gen','llana'],['joven','jo-ven','llana'],['nubes','nu-bes','llana'],['cuaderno','cua-der-no','llana'],['árbol','ár-bol','llana'],['lápiz','lá-piz','llana'],['fácil','fá-cil','llana'],['difícil','di-fí-cil','llana'],['útil','ú-til','llana'],['césped','cés-ped','llana'],['mármol','már-mol','llana'],['álbum','ál-bum','llana'],['ángel','án-gel','llana'],['túnel','tú-nel','llana'],['móvil','mó-vil','llana'],['azúcar','a-zú-car','llana'],
['música','mú-si-ca','esdrújula'],['pájaro','pá-ja-ro','esdrújula'],['sábado','sá-ba-do','esdrújula'],['teléfono','te-lé-fo-no','esdrújula'],['médico','mé-di-co','esdrújula'],['rápido','rá-pi-do','esdrújula'],['mágico','má-gi-co','esdrújula'],['brújula','brú-ju-la','esdrújula'],['cámara','cá-ma-ra','esdrújula'],['número','nú-me-ro','esdrújula'],['plástico','plás-ti-co','esdrújula'],['lágrima','lá-gri-ma','esdrújula'],['murciélago','mur-cié-la-go','esdrújula'],['película','pe-lí-cu-la','esdrújula'],['príncipe','prín-ci-pe','esdrújula'],['cáscara','cás-ca-ra','esdrújula'],['máquina','má-qui-na','esdrújula'],['público','pú-bli-co','esdrújula'],['tímido','tí-mi-do','esdrújula'],['círculo','cír-cu-lo','esdrújula'],['último','úl-ti-mo','esdrújula'],['fantástico','fan-tás-ti-co','esdrújula'],['océano','o-cé-a-no','esdrújula'],['semáforo','se-má-fo-ro','esdrújula']
].map(([word,syllables,type])=>({word,syllables:syllables.split('-'),type}));
const CAPS=[
{level:'sentence',title:'Un paseo',text:'Marta pasea por Zaragoza con su perro Toby.'},
{level:'sentence',title:'La biblioteca',text:'Hoy Lucas visita la biblioteca. Allí encuentra un libro de aventuras.'},
{level:'sentence',title:'El calendario',text:'El lunes Sara viajará a Huesca. Volverá el viernes.'},
{level:'sentence',title:'Una nueva amiga',text:'Mi amiga se llama Ana Pérez y vive en Teruel.'},
{level:'sentence',title:'Un gato curioso',text:'El gato de Pablo se llama Nube. Le gusta dormir en el sofá.'},
{level:'sentence',title:'El mapa',text:'España está en Europa. En clase buscamos Aragón en el mapa.'},
{level:'sentence',title:'La calle',text:'Elena vive en la calle Mayor. Su casa tiene una puerta verde.'},
{level:'sentence',title:'Una visita',text:'En noviembre iremos a Madrid. Mi primo Daniel nos enseñará la ciudad.'},
{level:'sentence',title:'En bicicleta',text:'El domingo Luis irá en bicicleta hasta el parque. Después volverá a casa.'},
{level:'sentence',title:'De excursión',text:'Ayer Rosa visitó Mallén. Le gustaron sus calles y sus plazas.'},
{level:'sentence',title:'Una receta',text:'Mi abuelo Pedro prepara una sopa. Después añade las verduras.'},
{level:'sentence',title:'El cuento',text:'Alba lee un cuento sobre un dragón. Su hermana Clara escucha con atención.'},
{level:'text',title:'Ayudamos en el colegio',text:'El martes Marta y Lucas prepararon una caja solidaria. Dentro pusieron arroz y lentejas.\n\nDespués llevaron la caja al colegio. Su maestra Ana les explicó a quién ayudarían los alimentos.'},
{level:'text',title:'Una visita a Zaragoza',text:'Sara viajó a Zaragoza con su abuela Carmen. Pasearon por el centro y observaron el río Ebro.\n\nPor la tarde entraron en una librería. Sara eligió un cuento y su abuela compró un mapa.'},
{level:'text',title:'El perro perdido',text:'Ayer Pablo encontró un perro junto al parque. En su collar aparecía el nombre de Toby.\n\nSu vecina Elena conocía al dueño. Entre los dos lo acompañaron hasta su casa.'},
{level:'text',title:'Una carta especial',text:'Me llamo Daniel y vivo en Huesca. Hoy he escrito una carta a mi amiga Lucía.\n\nEn la carta le cuento cómo es mi colegio. También le explico que los viernes visitamos la biblioteca.'},
{level:'text',title:'El huerto',text:'En abril Ana y Leo plantaron tomates en el huerto. Cada lunes regaban las plantas.\n\nEn junio recogieron los primeros tomates. Después los compartieron con su vecina Marta.'},
{level:'text',title:'Vacaciones en familia',text:'En julio Clara viajó a Teruel con su familia. Su tío Miguel les enseñó la ciudad.\n\nEl sábado visitaron un museo. El domingo regresaron a casa muy contentos.'},
{level:'text',title:'Un animal de cuento',text:'El conejo de Julia se llama Copito. Tiene las orejas largas y el pelo blanco.\n\nCada mañana Julia le cambia el agua. Por la tarde su hermano Andrés limpia su casita.'},
{level:'text',title:'Un mural de clase',text:'Hoy nuestra maestra Rosa ha traído un mapa de España. Hemos localizado Madrid y Barcelona.\n\nDespués hemos preparado un mural. A Diego le ha tocado dibujar el título y a Sara escribir los nombres.'},
{level:'text',title:'Cuidamos los libros',text:'El viernes fuimos a la biblioteca con Óscar. Allí nos recibió una bibliotecaria llamada Isabel.\n\nIsabel explicó cómo cuidar los libros. Después elegimos una lectura para llevar a casa.'},
{level:'text',title:'Una mañana de juegos',text:'El domingo mi amiga Eva vino a Mallén. Trajo una pelota y un juego de cartas.\n\nPrimero jugamos en el patio. Más tarde mi padre Javier nos preparó la merienda.'}
];
const POINTS=[
{title:'La caja solidaria',topics:['Preparar la caja','Entregar los alimentos'],paras:[['En clase preparamos una caja solidaria','Guardamos arroz y lentejas en su interior'],['Al día siguiente llevamos la caja al colegio','La maestra nos dio las gracias']]},
{title:'Una tarde de lectura',topics:['Elegir un libro','Leer en casa'],paras:[['Hoy visitamos la biblioteca del pueblo','Cada persona eligió un libro'],['Por la tarde me senté en el sofá','Leí el primer capítulo con mi hermana']]},
{title:'El huerto escolar',topics:['Plantar las semillas','Cuidar las plantas'],paras:[['El lunes sembramos semillas en el huerto','Cada grupo preparó una pequeña parcela'],['Durante la semana regamos las plantas','También quitamos las hojas secas']]},
{title:'Un paseo por el bosque',topics:['El paseo','El regreso'],paras:[['Esta mañana caminamos por el bosque','Vimos ardillas entre los árboles'],['Al terminar regresamos al pueblo','En casa contamos nuestra aventura']]},
{title:'La excursión',topics:['Preparar la mochila','Visitar el museo'],paras:[['Ayer preparé la mochila para la excursión','Guardé agua y un bocadillo'],['Esta mañana visitamos un museo','Una guía nos explicó cómo vivían nuestros antepasados']]},
{title:'Una receta entre amigos',topics:['Preparar la comida','Compartir la mesa'],paras:[['Primero lavamos todas las verduras','Después las cortamos con ayuda de una persona adulta'],['Al mediodía nos sentamos a la mesa','Repartimos la ensalada entre los invitados']]},
{title:'Cuidamos el parque',topics:['Recoger los residuos','Terminar la actividad'],paras:[['El sábado recogimos residuos en el parque','Usamos guantes y varias bolsas'],['Al terminar dejamos las bolsas en los contenedores','El parque quedó limpio']]},
{title:'Nuestro cuento',topics:['Escribir','Ilustrar','Compartir'],paras:[['Inventamos un cuento de aventuras','La protagonista era una niña valiente'],['Después dibujamos las escenas','Elegimos colores para cada personaje'],['Por último leímos el cuento a otra clase','Todos escucharon con atención']]},
{title:'Un día de lluvia',topics:['La mañana','La tarde'],paras:[['Esta mañana llovía mucho','Miré las gotas desde la ventana'],['Por la tarde salió el sol','Me puse las botas para saltar en los charcos']]},
{title:'Una carta para la abuela',topics:['Escribir la carta','Enviarla'],paras:[['Escribí una carta para mi abuela','Le conté cómo había sido mi semana'],['Después guardé la carta en un sobre','Mi padre me acompañó al buzón']]},
{title:'La mascota',topics:['Toby'],paras:[['Mi perro se llama Toby','Le gusta correr por el parque']]},
{title:'En la biblioteca',topics:['La visita a la biblioteca'],paras:[['Entramos en la biblioteca en silencio','Elegimos un libro de animales']]},
{title:'Una pequeña semilla',topics:['La semilla'],paras:[['Planté una semilla en una maceta','Cada mañana le pongo un poco de agua']]},
{title:'La merienda',topics:['La merienda'],paras:[['Hoy merendamos en el patio','Compartimos una cesta de fruta']]}
];
const TYPES={aguda:'aguda',llana:'llana','esdrújula':'esdrújula'};
function bare(s){return s.replace(/[áéíóúÁÉÍÓÚ]/g,c=>({'á':'a','é':'e','í':'i','ó':'o','ú':'u','Á':'A','É':'E','Í':'I','Ó':'O','Ú':'U'})[c]);}
function expectedPoint(p,s,paras){return p===paras.length-1&&s===paras[p].length-1?'final':s===paras[p].length-1?'aparte':'seguido';}
function makePointModel(d){const tokens=[],slots=[],paragraphs=[];d.paras.forEach((para,p)=>{const start=tokens.length;para.forEach((sentence,s)=>{const words=sentence.replace(/,/g,'').trim().split(/\s+/);tokens.push(...words);slots.push({after:tokens.length-1,expected:expectedPoint(p,s,d.paras)});});paragraphs.push({start,end:tokens.length-1});});return {tokens,slots,paragraphs};}
const CONTEXT={
'canción':'Escuchamos una ____ en la radio.','camión':'El ____ transporta muebles.','balón':'Jugamos con un ____ nuevo.','ratón':'El ____ se escondió detrás del armario.','limón':'Añadimos un poco de ____ al agua.','jardín':'El ____ está lleno de flores.','compás':'Dibujo un círculo con el ____.','café':'Mi abuela toma ____ por la mañana.','sofá':'Nos sentamos en el ____ del salón.','bebé':'El ____ duerme en su cuna.','menú':'Leemos el ____ del restaurante.','colibrí':'El ____ es un pájaro muy pequeño.','reloj':'El ____ marca las cinco.','papel':'Necesito una hoja de ____.','animal':'El ciervo es un ____ del bosque.','color':'Mi ____ favorito es el verde.','pared':'El cuadro cuelga de la ____.','cantar':'Nos gusta ____ en clase de música.','ciudad':'Zaragoza es una ____ de Aragón.','azul':'El cielo está ____.','doctor':'El ____ atiende a sus pacientes.','amistad':'Cuidamos nuestra ____ cada día.','nariz':'Me pica la ____.','pincel':'Pinto las hojas con un ____.',
'casa':'La ____ tiene una puerta verde.','mesa':'El libro está sobre la ____.','libro':'Leo un ____ de aventuras.','ventana':'Abro la ____ para ventilar.','zapato':'Tengo una piedra en el ____.','camino':'El ____ del bosque es estrecho.','bosque':'Las ardillas viven en el ____.','lunes':'El ____ comienza la semana.','origen':'Buscamos el ____ de esta tradición.','joven':'Una persona ____ nos enseñó el museo.','nubes':'Las ____ cubren el cielo.','cuaderno':'Escribo la fecha en mi ____.','árbol':'El ____ da mucha sombra.','lápiz':'Escribo con un ____ nuevo.','fácil':'Este juego es muy ____.','difícil':'El problema era bastante ____.','útil':'El mapa nos resultó muy ____.','césped':'El ____ del parque está recién cortado.','mármol':'La estatua está hecha de ____.','álbum':'Guardamos las fotos en un ____.','ángel':'En el dibujo aparece un ____ con alas.','túnel':'El tren atraviesa un ____.','móvil':'Mi madre guarda su teléfono ____ en la mochila.','azúcar':'Añadimos una cucharada de ____ a la masa.',
'música':'En clase escuchamos ____ instrumental.','pájaro':'Un ____ canta en la rama.','sábado':'El ____ iremos de excursión.','teléfono':'El ____ está sonando.','médico':'Mi tío trabaja como ____ en el hospital.','rápido':'Este tren es muy ____.','mágico':'El cuento habla de un bosque ____.','brújula':'La ____ señala el norte.','cámara':'Hacemos una fotografía con la ____.','número':'Anota el ____ de tu mesa.','plástico':'Esta botella está hecha de ____.','lágrima':'Una ____ cayó por su mejilla.','murciélago':'El ____ sale de noche.','película':'Vimos una ____ de aventuras.','príncipe':'El ____ vivía en un castillo.','cáscara':'Retira la ____ del huevo.','máquina':'La ____ sirve para lavar la ropa.','público':'El ____ aplaudió al terminar la obra.','tímido':'Mi primo es muy ____ y habla poco.','círculo':'En el dibujo aparece un ____ con el compás.','último':'He leído el ____ capítulo del cuento.','fantástico':'Ha sido un día ____.','océano':'El barco navega por el ____.','semáforo':'El ____ está en rojo.'
};
const LETTERS=[
{word:'amabilidad',pre:'ama',suf:'ilidad',ans:'b',opts:['b','v'],group:'bv',sentence:'Nos atendió con mucha ____.',rule:'Las palabras terminadas en -bilidad se escriben con b (salvo movilidad y civilidad).'},
{word:'cantaba',pre:'canta',suf:'a',ans:'b',opts:['b','v'],group:'bv',sentence:'Marta ____ una canción alegre.',rule:'Las formas del pretérito imperfecto en -aba se escriben con b.'},
{word:'invierno',pre:'in',suf:'ierno',ans:'v',opts:['b','v'],group:'bv',sentence:'En ____ hace frío y nos abrigamos.',rule:'Después de n siempre se escribe v.'},
{word:'nuevo',pre:'nue',suf:'o',ans:'v',opts:['b','v'],group:'bv',sentence:'Estrené un cuaderno ____.',rule:'Los adjetivos terminados en -evo/-eva se escriben con v.'},
{word:'biblioteca',pre:'',suf:'iblioteca',ans:'b',opts:['b','v'],group:'bv',sentence:'Fuimos a la ____ del colegio.',rule:'Las palabras que empiezan por bibl- se escriben con b.'},
{word:'suave',pre:'sua',suf:'e',ans:'v',opts:['b','v'],group:'bv',sentence:'La manta tiene un tacto muy ____.',rule:'Los adjetivos terminados en -ave se escriben con v.'},
{word:'buscar',pre:'',suf:'uscar',ans:'b',opts:['b','v'],group:'bv',sentence:'Vamos a ____ información en el atlas.',rule:'Las palabras que empiezan por bus- se escriben con b.'},
{word:'enviar',pre:'en',suf:'iar',ans:'v',opts:['b','v'],group:'bv',sentence:'Voy a ____ una carta a mi abuela.',rule:'Después de la letra n se escribe v.'},
{word:'geografía',pre:'',suf:'eografía',ans:'g',opts:['g','j'],group:'gj',sentence:'En clase de ____ estudiamos los ríos.',rule:'Las palabras que empiezan por geo- se escriben con g.'},
{word:'relojería',pre:'relo',suf:'ería',ans:'j',opts:['g','j'],group:'gj',sentence:'Llevamos el reloj a la ____.',rule:'Las palabras terminadas en -jería se escriben con j.'},
{word:'proteger',pre:'prote',suf:'er',ans:'g',opts:['g','j'],group:'gj',sentence:'Debemos ____ la naturaleza.',rule:'Los verbos terminados en -ger se escriben con g (salvo tejer y crujir).'},
{word:'viaje',pre:'via',suf:'e',ans:'j',opts:['g','j'],group:'gj',sentence:'Preparamos la maleta para el ____.',rule:'Las palabras terminadas en -aje se escriben con j.'},
{word:'elegir',pre:'ele',suf:'ir',ans:'g',opts:['g','j'],group:'gj',sentence:'Puedes ____ el libro que prefieras.',rule:'Los verbos terminados en -gir se escriben con g (salvo crujir).'},
{word:'equipaje',pre:'equipa',suf:'e',ans:'j',opts:['g','j'],group:'gj',sentence:'Guardamos el ____ en el maletero.',rule:'Las palabras terminadas en -aje se escriben con j.'},
{word:'paisaje',pre:'paisa',suf:'e',ans:'j',opts:['g','j'],group:'gj',sentence:'Pintamos un ____ de montaña.',rule:'Las palabras terminadas en -aje se escriben con j.'},
{word:'dirigir',pre:'diri',suf:'ir',ans:'g',opts:['g','j'],group:'gj',sentence:'La maestra va a ____ la obra.',rule:'Los verbos terminados en -gir se escriben con g.'},
{word:'hueso',pre:'',suf:'ueso',ans:'h',opts:['h','∅'],group:'h',sentence:'El perro enterró su ____ en el jardín.',rule:'Las palabras que empiezan por hue- se escriben con h.'},
{word:'hierba',pre:'',suf:'ierba',ans:'h',opts:['h','∅'],group:'h',sentence:'El prado está cubierto de ____ verde.',rule:'Las palabras que empiezan por hie- se escriben con h.'},
{word:'huerto',pre:'',suf:'uerto',ans:'h',opts:['h','∅'],group:'h',sentence:'Plantamos tomates en el ____ escolar.',rule:'Las palabras que empiezan por hue- se escriben con h.'},
{word:'hielo',pre:'',suf:'ielo',ans:'h',opts:['h','∅'],group:'h',sentence:'El agua se convirtió en ____.',rule:'Las palabras que empiezan por hie- se escriben con h.'},
{word:'árbol',pre:'',suf:'árbol',ans:'∅',opts:['h','∅'],group:'h',sentence:'El ____ del patio da mucha sombra.',rule:'«Árbol» no lleva h inicial.'},
{word:'huella',pre:'',suf:'uella',ans:'h',opts:['h','∅'],group:'h',sentence:'Vimos una ____ de zorro en la nieve.',rule:'Las palabras que empiezan por hue- se escriben con h.'},
{word:'amigo',pre:'',suf:'amigo',ans:'∅',opts:['h','∅'],group:'h',sentence:'Mi ____ Daniel juega al ajedrez.',rule:'«Amigo» no lleva h inicial.'},
{word:'humo',pre:'',suf:'umo',ans:'h',opts:['h','∅'],group:'h',sentence:'Sale ____ de la chimenea.',rule:'Las palabras que empiezan por hum- seguido de vocal se escriben con h.'},
{word:'búho',pre:'bú',suf:'o',ans:'h',opts:['h','∅'],group:'h',sentence:'Un ____ vigilaba desde la rama del pino.',rule:'Algunas palabras llevan h intercalada entre vocales, como búho, zanahoria o almohada.'},
{word:'zanahoria',pre:'zana',suf:'oria',ans:'h',opts:['h','∅'],group:'h',sentence:'El conejo mordisqueó una ____ fresca.',rule:'«Zanahoria» lleva h intercalada entre vocales.'},
{word:'hacía',pre:'',suf:'acía',ans:'h',opts:['h','∅'],group:'h',sentence:'Ayer ____ mucho viento en el patio.',rule:'Todas las formas del verbo hacer se escriben con h.'},
{word:'había',pre:'',suf:'abía',ans:'h',opts:['h','∅'],group:'h',sentence:'En la cesta ____ cinco manzanas rojas.',rule:'Todas las formas del verbo haber se escriben con h.'},
{word:'perro',pre:'pe',suf:'o',ans:'rr',opts:['r','rr'],group:'rr',sentence:'El ____ corre feliz por el parque.',rule:'Se escribe rr para el sonido fuerte entre dos vocales.'},
{word:'alrededor',pre:'al',suf:'ededor',ans:'r',opts:['r','rr'],group:'rr',sentence:'Nos sentamos ____ de la mesa.',rule:'Después de l, n o s se escribe una sola r aunque suene fuerte.'},
{word:'sonrisa',pre:'son',suf:'isa',ans:'r',opts:['r','rr'],group:'rr',sentence:'Nos recibió con una gran ____.',rule:'Después de n se escribe una sola r aunque suene fuerte.'},
{word:'carretera',pre:'ca',suf:'etera',ans:'rr',opts:['r','rr'],group:'rr',sentence:'El autobús circula por la ____.',rule:'Se escribe rr para el sonido fuerte entre dos vocales.'},
{word:'enredar',pre:'en',suf:'edar',ans:'r',opts:['r','rr'],group:'rr',sentence:'Ten cuidado de no ____ el hilo.',rule:'Después de n se escribe una sola r aunque suene fuerte.'},
{word:'tierra',pre:'tie',suf:'a',ans:'rr',opts:['r','rr'],group:'rr',sentence:'Sembramos semillas en la ____ húmeda.',rule:'Se escribe rr para el sonido fuerte entre dos vocales.'},
{word:'castillo',pre:'casti',suf:'o',ans:'ll',opts:['ll','y'],group:'lly',sentence:'Subimos a la torre del antiguo ____.',rule:'Las palabras terminadas en -illo e -illa se escriben con ll.'},
{word:'ardilla',pre:'ardi',suf:'a',ans:'ll',opts:['ll','y'],group:'lly',sentence:'Una ____ saltó de pino en pino.',rule:'Las palabras terminadas en -illo e -illa se escriben con ll.'},
{word:'botella',pre:'bote',suf:'a',ans:'ll',opts:['ll','y'],group:'lly',sentence:'Llena tu ____ de agua antes de salir.',rule:'Las palabras terminadas en -ella/-ello se escriben con ll.'},
{word:'lluvia',pre:'',suf:'uvia',ans:'ll',opts:['ll','y'],group:'lly',sentence:'La ____ regó las plantas del huerto.',rule:'«Lluvia» y su familia (llover, lluvioso) se escriben con ll.'},
{word:'playa',pre:'pla',suf:'a',ans:'y',opts:['ll','y'],group:'lly',sentence:'En verano jugamos en la arena de la ____.',rule:'«Playa» se escribe con y.'},
{word:'desayuno',pre:'desa',suf:'uno',ans:'y',opts:['ll','y'],group:'lly',sentence:'El ____ nos da energía para la mañana.',rule:'«Desayuno» y desayunar se escriben con y.'},
{word:'proyecto',pre:'pro',suf:'ecto',ans:'y',opts:['ll','y'],group:'lly',sentence:'Presentamos nuestro ____ sobre el río Ebro.',rule:'La sílaba -yec- siempre se escribe con y (proyecto, trayecto).'},
{word:'rey',pre:'re',suf:'',ans:'y',opts:['ll','y'],group:'lly',sentence:'El ____ del cuento vivía en un palacio.',rule:'Al final de palabra se escribe y cuando forma diptongo (rey, ley, hoy).'},
{word:'pared',pre:'pare',suf:'',ans:'d',opts:['d','z'],group:'dz',sentence:'Colgamos el mural en la ____ de clase.',rule:'Se escribe -d al final porque su plural es «paredes».'},
{word:'ciudad',pre:'ciuda',suf:'',ans:'d',opts:['d','z'],group:'dz',sentence:'Zaragoza es una ____ muy animada.',rule:'Se escribe -d al final porque su plural es «ciudades».'},
{word:'amistad',pre:'amista',suf:'',ans:'d',opts:['d','z'],group:'dz',sentence:'Cuidamos nuestra ____ todos los días.',rule:'Se escribe -d al final porque su plural es «amistades».'},
{word:'red',pre:'re',suf:'',ans:'d',opts:['d','z'],group:'dz',sentence:'El balón tocó la ____ de la portería.',rule:'Se escribe -d al final porque su plural es «redes».'},
{word:'lápiz',pre:'lápi',suf:'',ans:'z',opts:['d','z'],group:'dz',sentence:'Escribo el título con un ____ azul.',rule:'Se escribe -z al final porque su plural termina en -ces («lápices»).'},
{word:'nariz',pre:'nari',suf:'',ans:'z',opts:['d','z'],group:'dz',sentence:'El frío del invierno me puso roja la ____.',rule:'Se escribe -z al final porque su plural termina en -ces («narices»).'},
{word:'luz',pre:'lu',suf:'',ans:'z',opts:['d','z'],group:'dz',sentence:'Abrimos la persiana para que entre la ____.',rule:'Se escribe -z al final porque su plural termina en -ces («luces»).'},
{word:'paz',pre:'pa',suf:'',ans:'z',opts:['d','z'],group:'dz',sentence:'Celebramos el día de la ____ en el patio.',rule:'Se escribe -z al final porque su plural termina en -ces («paces»).'},
{word:'responsabilidad',pre:'responsa',suf:'ilidad',ans:'b',opts:['b','v'],group:'bv',sentence:'Cuidar las plantas es una gran ____.',rule:'Las palabras terminadas en -bilidad se escriben con b.'},
{word:'paseaba',pre:'pasea',suf:'a',ans:'b',opts:['b','v'],group:'bv',sentence:'El abuelo ____ tranquilo por la plaza.',rule:'Las formas del pretérito imperfecto en -aba se escriben con b.'},
{word:'conversar',pre:'con',suf:'ersar',ans:'v',opts:['b','v'],group:'bv',sentence:'Nos gusta ____ sobre los cuentos leídos.',rule:'Después de n siempre se escribe v.'},
{word:'octavo',pre:'octa',suf:'o',ans:'v',opts:['b','v'],group:'bv',sentence:'Terminó la carrera en ____ lugar.',rule:'Los adjetivos terminados en -avo/-ava se escriben con v.'},
{word:'burlarse',pre:'',suf:'urlarse',ans:'b',opts:['b','v'],group:'bv',sentence:'En clase nunca debemos ____ de nadie.',rule:'Las palabras que empiezan por bur- se escriben con b.'},
{word:'creativo',pre:'creati',suf:'o',ans:'v',opts:['b','v'],group:'bv',sentence:'Han diseñado un mural muy ____.',rule:'Los adjetivos terminados en -ivo/-iva se escriben con v.'},
{word:'geometría',pre:'',suf:'eometría',ans:'g',opts:['g','j'],group:'gj',sentence:'Hoy medimos polígonos en clase de ____.',rule:'Las palabras que empiezan por geo- se escriben con g.'},
{word:'recoger',pre:'reco',suf:'er',ans:'g',opts:['g','j'],group:'gj',sentence:'Al terminar vamos a ____ los lápices.',rule:'Los verbos terminados en -ger se escriben con g (salvo tejer y crujir).'},
{word:'corregir',pre:'corre',suf:'ir',ans:'g',opts:['g','j'],group:'gj',sentence:'Conviene ____ las faltas antes de entregar.',rule:'Los verbos terminados en -gir se escriben con g (salvo crujir).'},
{word:'mensajería',pre:'mensa',suf:'ería',ans:'j',opts:['g','j'],group:'gj',sentence:'El paquete llegó por ____ esta mañana.',rule:'Las palabras terminadas en -jería se escriben con j.'},
{word:'garaje',pre:'gara',suf:'e',ans:'j',opts:['g','j'],group:'gj',sentence:'Guardamos las bicicletas dentro del ____.',rule:'Las palabras terminadas en -aje se escriben con j.'},
{word:'coraje',pre:'cora',suf:'e',ans:'j',opts:['g','j'],group:'gj',sentence:'La protagonista mostró mucho ____ en la historia.',rule:'Las palabras terminadas en -aje se escriben con j.'},
{word:'almohada',pre:'almo',suf:'ada',ans:'h',opts:['h','∅'],group:'h',sentence:'Apoyó la cabeza en la ____ blanda.',rule:'«Almohada» lleva h intercalada entre vocales.'},
{word:'ahorrar',pre:'a',suf:'orrar',ans:'h',opts:['h','∅'],group:'h',sentence:'Intenta ____ unas monedas en su hucha.',rule:'«Ahorrar» lleva h intercalada entre vocales.'},
{word:'húmedo',pre:'',suf:'úmedo',ans:'h',opts:['h','∅'],group:'h',sentence:'El suelo del patio estaba ____ tras la lluvia.',rule:'Las palabras que empiezan por hum- seguido de vocal se escriben con h.'},
{word:'orilla',pre:'',suf:'orilla',ans:'∅',opts:['h','∅'],group:'h',sentence:'Caminamos junto a la ____ del río Ebro.',rule:'«Orilla» no lleva h inicial.'},
{word:'enriquecer',pre:'en',suf:'iquecer',ans:'r',opts:['r','rr'],group:'rr',sentence:'Leer ayuda a ____ nuestro vocabulario.',rule:'Después de n se escribe una sola r aunque suene fuerte.'},
{word:'guitarra',pre:'guita',suf:'a',ans:'rr',opts:['r','rr'],group:'rr',sentence:'En música escuchamos el sonido de la ____.',rule:'Se escribe rr para el sonido fuerte entre dos vocales.'},
{word:'anillo',pre:'ani',suf:'o',ans:'ll',opts:['ll','y'],group:'lly',sentence:'Encontró un pequeño ____ dorado en el cajón.',rule:'Las palabras terminadas en -illo/-illa se escriben con ll.'},
{word:'trayecto',pre:'tra',suf:'ecto',ans:'y',opts:['ll','y'],group:'lly',sentence:'El ____ en autobús duró cuarenta minutos.',rule:'La sílaba -yec- siempre se escribe con y.'},
{word:'salud',pre:'salu',suf:'',ans:'d',opts:['d','z'],group:'dz',sentence:'Comer fruta y caminar cuida nuestra ____.',rule:'«Salud» se escribe con -d final (saludable).'},
{word:'verdad',pre:'verda',suf:'',ans:'d',opts:['d','z'],group:'dz',sentence:'Siempre es mejor contar la ____.',rule:'Se escribe -d al final porque su plural es «verdades».'},
{word:'disfraz',pre:'disfra',suf:'',ans:'z',opts:['d','z'],group:'dz',sentence:'Preparó un ____ de astronauta para carnaval.',rule:'Se escribe -z al final porque su plural termina en -ces («disfraces»).'},
{word:'avestruz',pre:'avestru',suf:'',ans:'z',opts:['d','z'],group:'dz',sentence:'El ____ es un ave que corre muy rápido.',rule:'Se escribe -z al final porque su plural termina en -ces («avestruces»).'}
];
const SIGNS=[
{id:'s1',group:'interrog',prompt:'¿Qué signos necesita esta oración?',before:'',middle:'A qué hora sale el autobús para Zaragoza',after:'',ans:'¿ ... ?',opts:['¿ ... ?','¡ ... !','.'],full:'¿A qué hora sale el autobús para Zaragoza?',rule:'Usamos signos de interrogación (¿ ?) al principio y al final de una pregunta.'},
{id:'s2',group:'interrog',prompt:'¿Qué signos necesita esta oración?',before:'',middle:'Qué sorpresa tan grande nos hemos llevado',after:'',ans:'¡ ... !',opts:['¿ ... ?','¡ ... !','.'],full:'¡Qué sorpresa tan grande nos hemos llevado!',rule:'Usamos signos de exclamación (¡ !) al principio y al final para expresar sorpresa o alegría.'},
{id:'s3',group:'interrog',prompt:'¿Qué signos necesita esta oración?',before:'',middle:'Dónde has guardado los lápices de colores',after:'',ans:'¿ ... ?',opts:['¿ ... ?','¡ ... !','.'],full:'¿Dónde has guardado los lápices de colores?',rule:'Al hacer una pregunta directa abrimos con ¿ y cerramos con ?.'},
{id:'s4',group:'interrog',prompt:'¿Qué signos necesita esta oración?',before:'',middle:'Enhorabuena, habéis terminado el mural',after:'',ans:'¡ ... !',opts:['¿ ... ?','¡ ... !','.'],full:'¡Enhorabuena, habéis terminado el mural!',rule:'Las felicitaciones y emociones fuertes se escriben entre signos de exclamación (¡ !).'},
{id:'s5',group:'interrog',prompt:'¿Qué signo cierra esta oración?',before:'',middle:'Mañana iremos a la biblioteca del pueblo',after:'',ans:'.',opts:['¿ ... ?','¡ ... !','.'],full:'Mañana iremos a la biblioteca del pueblo.',rule:'Esta oración solo informa de un hecho: termina con un punto.'},
{id:'s6',group:'interrog',prompt:'¿Qué signos necesita esta oración?',before:'',middle:'Cuántos capítulos tiene el libro de Vera',after:'',ans:'¿ ... ?',opts:['¿ ... ?','¡ ... !','.'],full:'¿Cuántos capítulos tiene el libro de Vera?',rule:'Toda pregunta en español lleva signo de apertura (¿) y de cierre (?).'},
{id:'s7',group:'coma',prompt:'Elige el signo que falta en el hueco.',before:'En la mochila llevo cuaderno',middle:'___',after:' estuche, regla y agua.',ans:',',opts:[',',':','.'],full:'En la mochila llevo cuaderno, estuche, regla y agua.',rule:'La coma (,) separa los elementos de una enumeración, salvo antes de la conjunción «y».'},
{id:'s8',group:'coma',prompt:'Elige el signo que falta antes de la lista.',before:'Necesitamos tres frutas',middle:'___',after:' manzana, plátano y pera.',ans:':',opts:[',',':','¿'],full:'Necesitamos tres frutas: manzana, plátano y pera.',rule:'Se escriben dos puntos (:) antes de anunciar una enumeración.'},
{id:'s9',group:'coma',prompt:'Elige el signo que falta en la lista.',before:'Vimos ardillas, ciervos',middle:'___',after:' zorros y águilas en el monte.',ans:',',opts:[',',':','!'],full:'Vimos ardillas, ciervos, zorros y águilas en el monte.',rule:'Usamos la coma (,) para separar cada elemento dentro de una enumeración.'},
{id:'s10',group:'coma',prompt:'Elige el signo que falta en el saludo de la carta.',before:'Querido abuelo',middle:'___',after:' te escribo desde Alhama.',ans:':',opts:[',',':','?'],full:'Querido abuelo: te escribo desde Alhama.',rule:'Después del saludo de una carta o correo se escriben dos puntos (:).'},
{id:'s11',group:'coma',prompt:'Elige el signo que falta antes de explicar.',before:'En clase tenemos un lema',middle:'___',after:' escuchar, ayudar y aprender.',ans:':',opts:[',',':','.'],full:'En clase tenemos un lema: escuchar, ayudar y aprender.',rule:'Los dos puntos (:) introducen una enumeración o explicación anunciada.'},
{id:'s12',group:'coma',prompt:'Elige el signo que falta en la enumeración.',before:'Pintamos con rojo, azul',middle:'___',after:' verde y amarillo.',ans:',',opts:[',',':','—'],full:'Pintamos con rojo, azul, verde y amarillo.',rule:'La coma (,) separa los colores de la lista.'},
{id:'s13',group:'raya',prompt:'¿Qué signo inicia la intervención de un personaje?',before:'',middle:'___',after:'¿Vienes al parque esta tarde? —preguntó Nora.',ans:'—',opts:['—',':',','],full:'—¿Vienes al parque esta tarde? —preguntó Nora.',rule:'En los diálogos, cada intervención de un personaje empieza con una raya (—).'},
{id:'s14',group:'raya',prompt:'¿Qué signo anuncia las palabras exactas de Hugo?',before:'Hugo dijo muy contento',middle:'___',after:' «Hoy estrenamos cuento nuevo».',ans:':',opts:['—',':',','],full:'Hugo dijo muy contento: «Hoy estrenamos cuento nuevo».',rule:'Se escriben dos puntos (:) antes de reproducir las palabras textuales de alguien.'},
{id:'s15',group:'raya',prompt:'¿Qué signo introduce la respuesta en el diálogo?',before:'',middle:'___',after:'Claro que sí, llevo la pelota —respondió Hugo.',ans:'—',opts:['—',',','.'],full:'—Claro que sí, llevo la pelota —respondió Hugo.',rule:'La raya (—) marca el inicio de lo que dice cada personaje en un diálogo.'},
{id:'s16',group:'raya',prompt:'¿Qué signo separa la aclaración del narrador?',before:'—Mira qué nube tan grande ',middle:'___',after:'señaló Vera.',ans:'—',opts:['—',':','?'],full:'—Mira qué nube tan grande —señaló Vera.',rule:'Se escribe una raya (—) delante de la aclaración del narrador («—señaló Vera»).'},
{id:'s17',group:'coma',prompt:'Elige el signo que abre la lista de materiales.',before:'Para el taller necesitamos',middle:'___',after:' tijeras, pegamento, cartulina y rotuladores.',ans:':',opts:[':',',','.'],full:'Para el taller necesitamos: tijeras, pegamento, cartulina y rotuladores.',rule:'Usamos dos puntos (:) para anunciar una lista o enumeración.'},
{id:'s18',group:'coma',prompt:'Elige el signo que separa los elementos de la lista.',before:'En la excursión visitamos Zaragoza, Huesca',middle:'___',after:' Calatayud y Alhama.',ans:',',opts:[',',':','¿'],full:'En la excursión visitamos Zaragoza, Huesca, Calatayud y Alhama.',rule:'La coma (,) separa cada elemento de la lista antes de llegar a «y».'},
{id:'s19',group:'interrog',prompt:'¿Qué signos necesita esta oración?',before:'',middle:'Te ha gustado el chiste del perro y el gato',after:'',ans:'¿ ... ?',opts:['¿ ... ?','¡ ... !','.'],full:'¿Te ha gustado el chiste del perro y el gato?',rule:'Las preguntas directas llevan signo de apertura (¿) al principio y de cierre (?) al final.'},
{id:'s20',group:'interrog',prompt:'¿Qué signos necesita esta oración?',before:'',middle:'Qué risa nos ha dado ese cuento tan disparatado',after:'',ans:'¡ ... !',opts:['¿ ... ?','¡ ... !','.'],full:'¡Qué risa nos ha dado ese cuento tan disparatado!',rule:'Las exclamaciones llevan ¡ al principio y ! al final para mostrar emoción o alegría.'},
{id:'s21',group:'puntoycoma',prompt:'Elige el signo para separar elementos largos que ya llevan coma.',before:'Vera eligió un cómic; Hugo, un libro de aventuras',middle:'___',after:' y Nora, un cuaderno de poemas.',ans:';',opts:[';',',',':'],full:'Vera eligió un cómic; Hugo, un libro de aventuras; y Nora, un cuaderno de poemas.',rule:'Usamos punto y coma (;) para separar elementos de una enumeración que ya contienen comas.'},
{id:'s22',group:'puntoycoma',prompt:'Elige el signo para separar estas dos oraciones muy relacionadas.',before:'Por la mañana leímos en la biblioteca',middle:'___',after:' por la tarde preparamos el cartel lector.',ans:';',opts:[';',':','¿'],full:'Por la mañana leímos en la biblioteca; por la tarde preparamos el cartel lector.',rule:'El punto y coma (;) separa dos oraciones que expresan ideas muy relacionadas entre sí.'},
{id:'s23',group:'puntoycoma',prompt:'Elige el signo que va delante de «sin embargo» en esta oración larga.',before:'Llovía mucho al salir del colegio',middle:'___',after:' sin embargo, pudimos hacer el taller en el aula.',ans:';',opts:[';',':','!'],full:'Llovía mucho al salir del colegio; sin embargo, pudimos hacer el taller en el aula.',rule:'Se escribe punto y coma (;) delante de conectores como «sin embargo» o «por tanto» en oraciones largas.'},
{id:'s24',group:'puntoycoma',prompt:'Elige el signo que falta en esta enumeración con comas internas.',before:'El lunes toca Lengua, Matemáticas y Música',middle:'___',after:' el martes, Ciencias, Plástica y Educación Física.',ans:';',opts:[';',',',':'],full:'El lunes toca Lengua, Matemáticas y Música; el martes, Ciencias, Plástica y Educación Física.',rule:'Cuando cada grupo de la lista ya lleva comas dentro, separamos los grupos con punto y coma (;).'}
];

// Generadores procedurales para multiplicar las variantes realistas en Mayúsculas y Signos
function _pick(arr){return arr[Math.floor(Math.random()*arr.length)];}
function _pickMany(arr,n){const c=[...arr];for(let i=c.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[c[i],c[j]]=[c[j],c[i]];}return c.slice(0,n);}

const _NAMES=['Vera','Hugo','Nora','Lucía','Mateo','Sofía','Leo','Martina','Clara','Daniel'];
const _PLACES=['Zaragoza','Huesca','Teruel','Alhama','Calatayud','Madrid','Barcelona','Monzón'];
const _DAYS=['lunes','martes','miércoles','jueves','viernes','sábado','domingo'];
const _MONTHS=['enero','febrero','marzo','abril','mayo','junio','octubre','noviembre'];
const _PETS=['Toby','Nube','Copito','Chispa','Luna','Bimba'];

function generateCapsDynamic(count=12){
  const out=[], seen=new Set();
  const templates=[
    ()=>{const a=_pick(_NAMES),c=_pick(_PLACES),d=_pick(_DAYS);return {level:'sentence',title:'De viaje',text:`El ${d} ${a} viajará a ${c}. Allí visitará el museo.`};},
    ()=>{const a=_pick(_NAMES),p=_pick(_PETS),d=_pick(_DAYS);return {level:'sentence',title:'Mi mascota',text:`El perro de ${a} se llama ${p}. Cada ${d} pasean por el parque.`};},
    ()=>{const [a,b]=_pickMany(_NAMES,2),m=_pick(_MONTHS),c=_pick(_PLACES);return {level:'sentence',title:'Excursión escolar',text:`En ${m} ${a} y ${b} irán a ${c}. Llevarán un mapa de Aragón.`};},
    ()=>{const [a,b]=_pickMany(_NAMES,2),d=_pick(_DAYS);return {level:'sentence',title:'En la biblioteca',text:`El ${d} ${a} eligió un libro en la biblioteca. Su amiga ${b} leyó un cuento.`};},
    ()=>{const a=_pick(_NAMES),c=_pick(_PLACES),m=_pick(_MONTHS);return {level:'text',title:'Noticias desde Aragón',text:`En ${m} ${a} visitó ${c} con su familia. Pasearon por la plaza y entraron en una librería.\n\nAl volver al colegio enseñó sus fotos. Su maestra Rosa preparó un mural con ellas.`};}
  ];
  let guard=0;
  while(out.length<count && guard<80){
    guard++;
    const item=_pick(templates)();
    if(!seen.has(item.text)){seen.add(item.text);out.push(item);}
  }
  return out;
}

function generateSignsDynamic(group='all', count=18){
  const listPools=[
    {intro:'En la mochila llevo',items:['cuaderno','estuche','regla','goma','lápiz','carpeta','agua','agenda']},
    {intro:'Compramos varias frutas',items:['manzana','plátano','pera','naranja','fresa','melón','uva','sandía']},
    {intro:'En el bosque vimos',items:['ardillas','ciervos','zorros','búhos','águilas','conejos','erizos','abejas']},
    {intro:'Pintamos el mural con',items:['rojo','azul','verde','amarillo','naranja','morado','blanco','negro']},
    {intro:'En el patio jugamos a',items:['baloncesto','fútbol','comba','escondite','relevos','pañuelo','bolos']}
  ];
  const greetings=['Querido abuelo','Querida abuela','Querida Nora','Querido Hugo','Estimada maestra','Hola Vera'];
  const qLines=[
    ()=>`A qué hora sale el autobús hacia ${_pick(_PLACES)}`,
    ()=>`Dónde ha dejado ${_pick(_NAMES)} su cuaderno de dibujo`,
    ()=>`Cuántos libros hemos leído en ${_pick(_MONTHS)}`,
    ()=>`Quieres venir con ${_pick(_NAMES)} a la biblioteca`,
    ()=>`Qué cuentos nuevos han llegado al colegio`,
    ()=>`Cómo se titula el relato divertido que leyó ${_pick(_NAMES)}`,
    ()=>`Cuándo iremos de excursión al parque con la clase`,
    ()=>`Quién sabe contar un chiste sobre animales`
  ];
  const exLines=[
    ()=>`Qué dibujo tan bonito ha pintado ${_pick(_NAMES)}`,
    ()=>`Menuda sorpresa nos esperaba en ${_pick(_PLACES)}`,
    ()=>`Qué rápido habéis resuelto el reto de hoy`,
    ()=>`Cuánto ha crecido el huerto en ${_pick(_MONTHS)}`,
    ()=>`Enhorabuena, qué gran trabajo en equipo`,
    ()=>`Qué alegría volver a leer en la biblioteca`,
    ()=>`Cuánto nos hemos reído con la historia de ${_pick(_NAMES)}`,
    ()=>`Cuidado con el escalón al bajar al patio`
  ];
  const stLines=[
    ()=>`El próximo ${_pick(_DAYS)} iremos de paseo por el parque`,
    ()=>`${_pick(_NAMES)} ha preparado una lectura sobre el río Ebro`,
    ()=>`En ${_pick(_MONTHS)} celebraremos la semana del libro`,
    ()=>`La bicicleta de ${_pick(_NAMES)} tiene ruedas nuevas`
  ];
  const dlgLines=[
    {say:'¿Me prestas la regla un momento?',verb:'preguntó'},
    {say:'Claro, tómala cuando quieras',verb:'respondió'},
    {say:'¡Mira qué arcoíris sobre el patio!',verb:'exclamó'},
    {say:'Hoy toca taller de cuentos en la biblioteca',verb:'anunció'},
    {say:'Guarda bien el mapa en la mochila',verb:'recordó'}
  ];
  const semiRelated=[
    ['Por la mañana leímos poemas en el aula','por la tarde escribimos nuestra reseña.'],
    ['Unos alumnos prepararon el cartel lector','otros ordenaron los libros de la estantería.'],
    ['El río bajaba tranquilo por el valle','las nubes anunciaban lluvia para la noche.'],
    ['Primero escuchamos el anuncio de radio','después inventamos nuestro propio eslogan.'],
    ['En el taller de teatro ensayamos los gestos','en el de biblioteca practicamos la entonación.'],
    ['El equipo verde buscó los sinónimos','el equipo azul revisó las mayúsculas.'],
    ['En invierno los días son muy cortos','en verano la luz dura hasta tarde.'],
    ['Al principio el cuento parecía misterioso','al final nos hizo reír a todos.'],
    ['Nora dibujó el mapa de Aragón','Hugo escribió los nombres de los ríos.'],
    ['En 3.º practicaron los signos de pregunta','en 4.º trabajaron el punto y coma.']
  ];
  const semiConnectors=[
    ['Había muchas nubes al salir de clase','sin embargo, pudimos jugar en el patio.'],
    ['El libro era bastante largo','por tanto, decidimos leer un capítulo cada día.'],
    ['Revisamos todas las tildes del borrador','además, comprobamos los puntos y las comas.'],
    ['Faltaban diez minutos para el recreo','no obstante, terminamos el mural a tiempo.'],
    ['El sendero subía por una cuesta empinada','sin embargo, llegamos sin cansarnos.'],
    ['Faltaban algunos libros en la estantería','por tanto, fuimos a pedirlos a la biblioteca.'],
    ['La historia tenía personajes muy graciosos','además, el final sorprendió a toda la clase.'],
    ['El ensayo general duró más de lo previsto','no obstante, salió perfecto el día de la fiesta.'],
    ['Hoy hacía mucho viento en Alhama','por consiguiente, celebramos el taller dentro del aula.'],
    ['Habíamos practicado mucho la entonación','así pues, contamos los chistes con gran soltura.']
  ];
  const semiItems=['un cómic','una novela','un cuaderno de poemas','un atlas ilustrado','un libro de chistes','un diccionario','una enciclopedia','un álbum de animales'];
  const vocativeCmds=[
    'pásame el diccionario de la estantería.',
    'abre el libro por la página sesenta.',
    'escucha con atención esta adivinanza.',
    'cierra la ventana porque entra viento.',
    'guarda los rotuladores en la caja.',
    'enséñanos tu dibujo del río Ebro.'
  ];
  const appositions=[
    ['Zaragoza','capital de Aragón','celebra una gran feria del libro.'],
    ['El Ebro','el río más caudaloso','atraviesa nuestra comunidad.'],
    ['Alhama','nuestro pueblo','tiene un balneario muy conocido.'],
    ['Vera','la amiga de Hugo','inventó un relato muy divertido.'],
    ['El Moncayo','una montaña muy alta','se cubre de nieve en invierno.']
  ];
  const vocQ=[
    '¿has leído ya el cuento de la biblioteca?',
    '¿dónde has guardado el lápiz rojo?',
    '¿vienes al taller de poesía este viernes?',
    '¿sabes algún chiste sobre animales?'
  ];

  const builders={
    interrog:[
      ()=>{const mid=_pick(qLines)();return {id:'sg-q',group:'interrog',prompt:'¿Qué signos necesita esta oración?',before:'',middle:mid,after:'',ans:'¿ ... ?',opts:['¿ ... ?','¡ ... !','.'],full:`¿${mid}?`,rule:'Usamos signos de interrogación (¿ ?) al principio y al final de una pregunta.'};},
      ()=>{const mid=_pick(exLines)();return {id:'sg-e',group:'interrog',prompt:'¿Qué signos necesita esta oración?',before:'',middle:mid,after:'',ans:'¡ ... !',opts:['¿ ... ?','¡ ... !','.'],full:`¡${mid}!`,rule:'Usamos signos de exclamación (¡ !) al principio y al final para expresar sorpresa o alegría.'};},
      ()=>{const mid=_pick(stLines)();return {id:'sg-p',group:'interrog',prompt:'¿Qué signo cierra esta oración?',before:'',middle:mid,after:'',ans:'.',opts:['¿ ... ?','¡ ... !','.'],full:`${mid}.`,rule:'Esta oración solo informa de un hecho: termina con un punto.'};},
      ()=>{const n=_pick(_NAMES),q=_pick(vocQ);return {id:'sg-vq',group:'coma',prompt:'Elige el signo que separa el nombre de la persona a la que preguntas.',before:n,middle:'___',after:` ${q}`,ans:',',opts:[',',':','.'],full:`${n}, ${q}`,rule:'Antes de una pregunta dirigida a alguien se escribe coma (,) tras su nombre (vocativo).'};}
    ],
    coma:[
      ()=>{const p=_pick(listPools);const [a,b,c,d]=_pickMany(p.items,4);const pos=Math.random()<0.5?1:2;
        if(pos===1) return {id:'sg-c1',group:'coma',prompt:'Elige el signo que falta en la enumeración.',before:`${p.intro} ${a}`,middle:'___',after:` ${b}, ${c} y ${d}.`,ans:',',opts:[',',':','.'],full:`${p.intro} ${a}, ${b}, ${c} y ${d}.`,rule:'La coma (,) separa los elementos de una enumeración, salvo antes de la conjunción «y».'};
        return {id:'sg-c2',group:'coma',prompt:'Elige el signo que falta en la lista.',before:`${p.intro} ${a}, ${b}`,middle:'___',after:` ${c} y ${d}.`,ans:',',opts:[',',':','!'],full:`${p.intro} ${a}, ${b}, ${c} y ${d}.`,rule:'La coma (,) separa los elementos de una enumeración.'};
      },
      ()=>{const n=_pick(_NAMES),cmd=_pick(vocativeCmds);return {id:'sg-voc',group:'coma',prompt:'Elige el signo que separa el nombre de la persona a la que te diriges.',before:n,middle:'___',after:` ${cmd}`,ans:',',opts:[',',':',';'],full:`${n}, ${cmd}`,rule:'Usamos coma (,) para separar el nombre de la persona a la que nos dirigimos (vocativo).'};},
      ()=>{const [subj,clar,rest]=_pick(appositions);return {id:'sg-app',group:'coma',prompt:'Elige el signo que encierra esta aclaración.',before:`${subj}, ${clar}`,middle:'___',after:` ${rest}`,ans:',',opts:[',',':','.'],full:`${subj}, ${clar}, ${rest}`,rule:'Las aclaraciones o explicaciones intercaladas en una oración van entre comas (,).'};},
      ()=>{const p=_pick(listPools);const [a,b,c]=_pickMany(p.items,3);return {id:'sg-dp1',group:'coma',prompt:'Elige el signo que falta antes de anunciar la lista.',before:p.intro,middle:'___',after:` ${a}, ${b} y ${c}.`,ans:':',opts:[',',':','¿'],full:`${p.intro}: ${a}, ${b} y ${c}.`,rule:'Se escriben dos puntos (:) antes de anunciar una enumeración.'};},
      ()=>{const g=_pick(greetings),pl=_pick(_PLACES);return {id:'sg-dp2',group:'coma',prompt:'Elige el signo que falta tras el saludo de la carta.',before:g,middle:'___',after:` te escribo desde ${pl}.`,ans:':',opts:[',',':','?'],full:`${g}: te escribo desde ${pl}.`,rule:'Después del saludo de una carta o correo se escriben dos puntos (:).'};}
    ],
    puntoycoma:[
      ()=>{const [n1,n2,n3]=_pickMany(_NAMES,3);const [b1,b2,b3]=_pickMany(semiItems,3);return {id:'sg-sc1',group:'puntoycoma',prompt:'Elige el signo que separa grupos de una lista que ya llevan comas.',before:`En la biblioteca, ${n1} eligió ${b1}`,middle:'___',after:` ${n2}, ${b2}; y ${n3}, ${b3}.`,ans:';',opts:[';',',',':'],full:`En la biblioteca, ${n1} eligió ${b1}; ${n2}, ${b2}; y ${n3}, ${b3}.`,rule:'Usamos punto y coma (;) para separar elementos de una enumeración que ya incluyen comas.'};},
      ()=>{const [a,b]=_pick(semiRelated);return {id:'sg-sc2',group:'puntoycoma',prompt:'Elige el signo que separa estas dos oraciones muy relacionadas.',before:a,middle:'___',after:` ${b}`,ans:';',opts:[';',':','¿'],full:`${a}; ${b}`,rule:'El punto y coma (;) marca una pausa mayor que la coma y separa oraciones muy relacionadas entre sí.'};},
      ()=>{const [a,b]=_pick(semiConnectors);return {id:'sg-sc3',group:'puntoycoma',prompt:'Elige el signo que va antes del conector en esta oración larga.',before:a,middle:'___',after:` ${b}`,ans:';',opts:[';',':','!'],full:`${a}; ${b}`,rule:'Delante de conectores como «sin embargo», «por tanto» o «además» en oraciones largas usamos punto y coma (;).'};},
      ()=>{const p=_pick(listPools);const [a,b,c,d]=_pickMany(p.items,4);return {id:'sg-sc4',group:'puntoycoma',prompt:'¿Coma (,) o punto y coma (;)? Fíjate si es una lista sencilla.',before:`${p.intro} ${a}`,middle:'___',after:` ${b}, ${c} y ${d}.`,ans:',',opts:[',',';',':'],full:`${p.intro} ${a}, ${b}, ${c} y ${d}.`,rule:'Como es una enumeración sencilla sin comas internas, basta con una coma (,).'};}
    ],
    raya:[
      ()=>{const d=_pick(dlgLines),n=_pick(_NAMES);return {id:'sg-r1',group:'raya',prompt:'¿Qué signo inicia la intervención de un personaje?',before:'',middle:'___',after:`${d.say} —${d.verb} ${n}.`,ans:'—',opts:['—',':',','],full:`—${d.say} —${d.verb} ${n}.`,rule:'En los diálogos, cada intervención de un personaje empieza con una raya (—).'};},
      ()=>{const d=_pick(dlgLines),n=_pick(_NAMES);return {id:'sg-r2',group:'raya',prompt:'¿Qué signo separa la aclaración del narrador?',before:`—${d.say} `,middle:'___',after:`${d.verb} ${n}.`,ans:'—',opts:['—',':','?'],full:`—${d.say} —${d.verb} ${n}.`,rule:'Se escribe una raya (—) delante de la aclaración del narrador.'};},
      ()=>{const d=_pick(dlgLines),n=_pick(_NAMES);return {id:'sg-r3',group:'raya',prompt:'¿Qué signo anuncia las palabras exactas del personaje?',before:`${n} dijo en voz alta`,middle:'___',after:` «${d.say}».`,ans:':',opts:['—',':',','],full:`${n} dijo en voz alta: «${d.say}».`,rule:'Se escriben dos puntos (:) antes de reproducir las palabras textuales de alguien.'};}
    ]
  };

  const groups=group==='all'?['interrog','coma','puntoycoma','puntoycoma','raya']:[group];
  const out=[], seen=new Set();
  let guard=0;
  while(out.length<count && guard<120){
    guard++;
    const g=groups[out.length%groups.length];
    const item=_pick(builders[g])();
    if(!seen.has(item.full)){seen.add(item.full);out.push(item);}
  }
  return out;
}

// ---- RUTA DE ACENTUACIÓN DUA (etapas progresivas, diptongos/hiatos y tildes diacríticas) ----
const WORD_ICONS={
  'canción':'🎵','camión':'🚚','balón':'⚽','ratón':'🐭','limón':'🍋','jardín':'🌷','compás':'🧭','café':'☕','sofá':'🛋️','bebé':'👶','menú':'📋','colibrí':'🐦',
  'reloj':'⌚','papel':'📄','animal':'🐾','color':'🎨','pared':'🧱','cantar':'🎤','ciudad':'🏙️','azul':'🔵','doctor':'🩺','amistad':'🤝','nariz':'👃','pincel':'🖌️',
  'casa':'🏠','mesa':'🪑','libro':'📖','ventana':'🪟','zapato':'👟','camino':'🛤️','bosque':'🌲','lunes':'📅','origen':'🌱','joven':'🧑','nubes':'☁️','cuaderno':'📓',
  'árbol':'🌳','lápiz':'✏️','fácil':'👍','difícil':'🧩','útil':'🛠️','césped':'🌿','mármol':'🏛️','álbum':'🖼️','ángel':'👼','túnel':'🚇','móvil':'📱','azúcar':'🧂',
  'música':'🎼','pájaro':'🐤','sábado':'🗓️','teléfono':'☎️','médico':'👨‍⚕️','rápido':'⚡','mágico':'✨','brújula':'🧭','cámara':'📷','número':'🔢','plástico':'♻️','lágrima':'💧',
  'murciélago':'🦇','película':'🎬','príncipe':'👑','cáscara':'🥜','máquina':'⚙️','público':'👏','tímido':'🙈','círculo':'⭕','último':'🏁','fantástico':'🌟','océano':'🌊','semáforo':'🚦'
};

const DIPTONGOS_HIATOS=[
  {word:'cielo',syllables:['cie','lo'],type:'llana',vocalKind:'diptongo',emoji:'🌤️',why:'«ie» (cerrada + abierta) van juntas en la misma sílaba: diptongo. Es llana acabada en vocal, sin tilde.'},
  {word:'puerta',syllables:['puer','ta'],type:'llana',vocalKind:'diptongo',emoji:'🚪',why:'«ue» (cerrada + abierta) forman diptongo en una sola sílaba. Llana acabada en vocal, sin tilde.'},
  {word:'rueda',syllables:['rue','da'],type:'llana',vocalKind:'diptongo',emoji:'🛞',why:'«ue» van unidas en la sílaba «rue»: diptongo. Llana acabada en vocal, sin tilde.'},
  {word:'ciudad',syllables:['ciu','dad'],type:'aguda',vocalKind:'diptongo',emoji:'🏙️',why:'«iu» (dos vocales cerradas distintas) siempre forman diptongo. Aguda acabada en d, sin tilde.'},
  {word:'cuidado',syllables:['cui','da','do'],type:'llana',vocalKind:'diptongo',emoji:'⚠️',why:'«ui» (dos vocales cerradas) van juntas en «cui»: diptongo. Llana acabada en vocal, sin tilde.'},
  {word:'peine',syllables:['pei','ne'],type:'llana',vocalKind:'diptongo',emoji:'🪮',why:'«ei» (abierta + cerrada átona) forman diptongo. Llana acabada en vocal, sin tilde.'},
  {word:'jaula',syllables:['jau','la'],type:'llana',vocalKind:'diptongo',emoji:'🐦',why:'«au» (abierta + cerrada átona) van juntas en «jau»: diptongo.'},
  {word:'agua',syllables:['a','gua'],type:'llana',vocalKind:'diptongo',emoji:'💧',why:'«ua» (cerrada + abierta) van juntas en «gua»: diptongo.'},
  {word:'suave',syllables:['sua','ve'],type:'llana',vocalKind:'diptongo',emoji:'☁️',why:'«ua» forman diptongo en la sílaba «sua».'},
  {word:'bailar',syllables:['bai','lar'],type:'aguda',vocalKind:'diptongo',emoji:'💃',why:'«ai» (abierta + cerrada átona) forman diptongo. Aguda acabada en r, sin tilde.'},
  {word:'camión',syllables:['ca','mión'],type:'aguda',vocalKind:'diptongo',emoji:'🚚',why:'«ió» es diptongo; es aguda acabada en n, así que lleva tilde en la vocal abierta (o).'},
  {word:'canción',syllables:['can','ción'],type:'aguda',vocalKind:'diptongo',emoji:'🎵',why:'«ió» es diptongo; al ser aguda acabada en n, la tilde va en la vocal abierta (o).'},
  {word:'murciélago',syllables:['mur','cié','la','go'],type:'esdrújula',vocalKind:'diptongo',emoji:'🦇',why:'«ié» es diptongo; como es esdrújula, siempre lleva tilde sobre la vocal abierta (e).'},
  {word:'acuático',syllables:['a','cuá','ti','co'],type:'esdrújula',vocalKind:'diptongo',emoji:'🏊',why:'«uá» es diptongo; al ser esdrújula lleva tilde en la vocal abierta (a).'},
  {word:'país',syllables:['pa','ís'],type:'aguda',vocalKind:'hiato',emoji:'🗺️',why:'La vocal cerrada «í» suena fuerte junto a «a»: se separan (hiato) y ¡siempre lleva tilde en la í!'},
  {word:'baúl',syllables:['ba','úl'],type:'aguda',vocalKind:'hiato',emoji:'🧳',why:'La cerrada «ú» suena fuerte junto a «a»: hiato, se separan y lleva tilde en la ú.'},
  {word:'maíz',syllables:['ma','íz'],type:'aguda',vocalKind:'hiato',emoji:'🌽',why:'La cerrada «í» es tónica junto a «a»: hiato con tilde obligatoria en la í.'},
  {word:'raíz',syllables:['ra','íz'],type:'aguda',vocalKind:'hiato',emoji:'🌱',why:'La cerrada «í» suena fuerte junto a «a»: hiato, siempre con tilde en la í.'},
  {word:'río',syllables:['rí','o'],type:'llana',vocalKind:'hiato',emoji:'🏞️',why:'La cerrada «í» suena fuerte junto a «o»: hiato (rí-o), siempre con tilde en la í.'},
  {word:'frío',syllables:['frí','o'],type:'llana',vocalKind:'hiato',emoji:'❄️',why:'La cerrada «í» es tónica junto a «o»: hiato (frí-o), lleva tilde obligatoria.'},
  {word:'día',syllables:['dí','a'],type:'llana',vocalKind:'hiato',emoji:'☀️',why:'La cerrada «í» suena fuerte junto a «a»: hiato (dí-a), siempre con tilde.'},
  {word:'grúa',syllables:['grú','a'],type:'llana',vocalKind:'hiato',emoji:'🏗️',why:'La cerrada «ú» suena fuerte junto a «a»: hiato (grú-a), siempre con tilde.'},
  {word:'búho',syllables:['bú','ho'],type:'llana',vocalKind:'hiato',emoji:'🦉',why:'La h intercalada no impide el hiato: la «ú» suena fuerte junto a «o» y lleva tilde.'},
  {word:'poeta',syllables:['po','e','ta'],type:'llana',vocalKind:'hiato',emoji:'🪶',why:'Dos vocales abiertas (o + e) siempre se separan en hiato (po-e-ta). Llana acabada en vocal, sin tilde.'},
  {word:'teatro',syllables:['te','a','tro'],type:'llana',vocalKind:'hiato',emoji:'🎭',why:'Dos vocales abiertas (e + a) forman hiato (te-a-tro). Llana acabada en vocal, sin tilde.'},
  {word:'toalla',syllables:['to','a','lla'],type:'llana',vocalKind:'hiato',emoji:'🏖️',why:'Dos vocales abiertas (o + a) forman hiato (to-a-lla). Llana acabada en vocal, sin tilde.'},
  {word:'león',syllables:['le','ón'],type:'aguda',vocalKind:'hiato',emoji:'🦁',why:'Dos vocales abiertas (e + o) forman hiato (le-ón). Como es aguda acabada en n, lleva tilde.'},
  {word:'océano',syllables:['o','cé','a','no'],type:'esdrújula',vocalKind:'hiato',emoji:'🌊',why:'Dos vocales abiertas (e + a) forman hiato (o-cé-a-no). Al ser esdrújula siempre lleva tilde.'}
];

const DIACRITICAS=[
  {before:'',after:' hermano llegó temprano al colegio.',ans:'Tu',opts:['Tu','Tú'],full:'Tu hermano llegó temprano al colegio.',emoji:'👦',rule:'«Tu» sin tilde acompaña al sustantivo (posesivo: tu hermano).'},
  {before:'',after:' sabes resolver muy bien los problemas.',ans:'Tú',opts:['Tu','Tú'],full:'Tú sabes resolver muy bien los problemas.',emoji:'🙋',rule:'«Tú» con tilde es pronombre personal (se refiere a una persona).'},
  {before:'Guarda ',after:' cuaderno dentro de la mochila.',ans:'tu',opts:['tu','tú'],full:'Guarda tu cuaderno dentro de la mochila.',emoji:'📓',rule:'«tu» sin tilde acompaña a «cuaderno» (posesivo).'},
  {before:'Si ',after:' quieres, podemos repasar juntos.',ans:'tú',opts:['tu','tú'],full:'Si tú quieres, podemos repasar juntos.',emoji:'🤝',rule:'«tú» con tilde sustituye a la persona que escucha.'},
  {before:'',after:' perro corre feliz por el parque.',ans:'El',opts:['El','Él'],full:'El perro corre feliz por el parque.',emoji:'🐶',rule:'«El» sin tilde es artículo: acompaña al sustantivo «perro».'},
  {before:'',after:' trajo los lápices de colores para el mural.',ans:'Él',opts:['El','Él'],full:'Él trajo los lápices de colores para el mural.',emoji:'🖍️',rule:'«Él» con tilde es pronombre personal (nombra a una persona).'},
  {before:'A ',after:' me encanta leer cuentos de aventuras.',ans:'mí',opts:['mi','mí'],full:'A mí me encanta leer cuentos de aventuras.',emoji:'📖',rule:'«mí» con tilde es pronombre personal (va detrás de preposición: a mí, para mí).'},
  {before:'Esta es ',after:' bicicleta nueva de color verde.',ans:'mi',opts:['mi','mí'],full:'Esta es mi bicicleta nueva de color verde.',emoji:'🚲',rule:'«mi» sin tilde es posesivo y acompaña a «bicicleta».'},
  {before:'¿Quieres venir al huerto? —',after:', claro que voy.',ans:'Sí',opts:['Si','Sí'],full:'¿Quieres venir al huerto? —Sí, claro que voy.',emoji:'✅',rule:'«Sí» con tilde indica afirmación.'},
  {before:'',after:' llueve esta tarde, jugaremos en el gimnasio.',ans:'Si',opts:['Si','Sí'],full:'Si llueve esta tarde, jugaremos en el gimnasio.',emoji:'🌧️',rule:'«Si» sin tilde expresa una condición.'},
  {before:'Mi abuela prepara un ',after:' calentito con limón.',ans:'té',opts:['te','té'],full:'Mi abuela prepara un té calentito con limón.',emoji:'🍵',rule:'«té» con tilde es el sustantivo (la bebida).'},
  {before:'Mañana ',after:' prestaré mi libro favorito.',ans:'te',opts:['te','té'],full:'Mañana te prestaré mi libro favorito.',emoji:'📚',rule:'«te» sin tilde es pronombre personal (te prestaré).'},
  {before:'Yo ya ',after:' todas las tablas de multiplicar.',ans:'sé',opts:['se','sé'],full:'Yo ya sé todas las tablas de multiplicar.',emoji:'💡',rule:'«sé» con tilde viene del verbo saber.'},
  {before:'La puerta ',after:' abrió con el viento.',ans:'se',opts:['se','sé'],full:'La puerta se abrió con el viento.',emoji:'🚪',rule:'«se» sin tilde es pronombre (se abrió).'},
  {before:'Necesitamos ',after:' tiempo para terminar el dibujo.',ans:'más',opts:['mas','más'],full:'Necesitamos más tiempo para terminar el dibujo.',emoji:'➕',rule:'«más» con tilde indica cantidad.'},
  {before:'Estudié mucho, ',after:' olvidé repasar el último tema.',ans:'mas',opts:['mas','más'],full:'Estudié mucho, mas olvidé repasar el último tema.',emoji:'📝',rule:'«mas» sin tilde equivale a «pero».'},
  {before:'¿',after:' libro has elegido en la biblioteca?',ans:'Qué',opts:['Que','Qué'],full:'¿Qué libro has elegido en la biblioteca?',emoji:'❓',rule:'«Qué» con tilde se usa en preguntas y exclamaciones.'},
  {before:'El cuento ',after:' leímos ayer era muy divertido.',ans:'que',opts:['que','qué'],full:'El cuento que leímos ayer era muy divertido.',emoji:'📘',rule:'«que» sin tilde une dos partes de la oración (no pregunta ni exclama).'},
  {before:'¿',after:' se llega hasta el museo del pueblo?',ans:'Cómo',opts:['Como','Cómo'],full:'¿Cómo se llega hasta el museo del pueblo?',emoji:'🧭',rule:'«Cómo» con tilde se usa para preguntar el modo.'},
  {before:'Corría rápido ',after:' una gacela.',ans:'como',opts:['como','cómo'],full:'Corría rápido como una gacela.',emoji:'🦌',rule:'«como» sin tilde sirve para comparar.'},
  {before:'¿',after:' dejaste el estuche rojo?',ans:'Dónde',opts:['Donde','Dónde'],full:'¿Dónde dejaste el estuche rojo?',emoji:'📍',rule:'«Dónde» con tilde pregunta por un lugar.'},
  {before:'El parque ',after:' jugamos está cerca del río.',ans:'donde',opts:['donde','dónde'],full:'El parque donde jugamos está cerca del río.',emoji:'🌳',rule:'«donde» sin tilde indica lugar sin preguntar.'}
];

const RUTA_STAGES=[
  {
    id:'silabas',num:1,title:'1. Separar sílabas',short:'Sílabas',
    theoryTitle:'¿Qué es una sílaba?',
    theoryPoints:[
      'Cada golpe de voz de una palabra es una <b>sílaba</b> (ej. <b>man · za · na</b>).',
      'Arrastra sobre las letras (o tócalas una a una y pulsa <b>Cortar sílaba</b>) para formar cada sílaba.'
    ],
    theorySpeech:'Cada golpe de voz de una palabra es una sílaba, como man, za, na. Arrastra o toca las letras para agrupar cada sílaba.'
  },
  {
    id:'tonica',num:2,title:'2. Sílaba tónica',short:'Tónica',
    theoryTitle:'Encontrar la sílaba fuerte',
    theoryPoints:[
      'En cada palabra hay una sílaba que suena <b>más fuerte</b>: la <b>sílaba tónica</b>.',
      'Paso 1: separa la palabra en sílabas. Paso 2: escúchala y toca la sílaba fuerte.'
    ],
    theorySpeech:'En cada palabra hay una sílaba que suena más fuerte, llamada sílaba tónica. Primero separa en sílabas y luego toca la que suena más fuerte.'
  },
  {
    id:'clasificar',num:3,title:'3. Clasificar palabras',short:'Clasificar',
    theoryTitle:'Esdrújula · Llana · Aguda',
    theoryPoints:[
      '<span class="r-chip r-esd">Esdrújula</span> antepenúltima sílaba · <span class="r-chip r-lla">Llana</span> penúltima · <span class="r-chip r-agu">Aguda</span> última.',
      'Fíjate en que los botones siguen el mismo orden que las sílabas de izquierda a derecha.'
    ],
    theorySpeech:'Si la sílaba tónica es la última, la palabra es aguda. Si es la penúltima, es llana. Si es la antepenúltima, es esdrújula.'
  },
  {
    id:'reglas',num:4,title:'4. Ruta completa (5 pasos)',short:'Reglas',
    theoryTitle:'Reglas generales paso a paso',
    theoryPoints:[
      '<span class="r-chip r-agu">Agudas</span> llevan tilde si terminan en <b>n, s o vocal</b>.',
      '<span class="r-chip r-lla">Llanas</span> llevan tilde si <b>no</b> terminan en n, s ni vocal.',
      '<span class="r-chip r-esd">Esdrújulas</span> llevan tilde <b>siempre</b>.'
    ],
    theorySpeech:'Las agudas llevan tilde si terminan en ene, ese o vocal. Las llanas llevan tilde si no terminan en ene, ese ni vocal. Las esdrújulas siempre llevan tilde.'
  },
  {
    id:'diptongos',num:5,title:'5. Diptongos e hiatos',short:'Diptongos',
    theoryTitle:'Vocales juntas o separadas (4.º)',
    theoryPoints:[
      '<b>Vocales abiertas:</b> a, e, o · <b>Vocales cerradas:</b> i, u.',
      '<b>Diptongo:</b> dos vocales en la <b>misma sílaba</b> (cie-lo, ciu-dad, ca-mión).',
      '<b>Hiato:</b> dos vocales en <b>sílabas distintas</b>: dos abiertas (po-e-ta, le-ón) o <b>í / ú fuerte ¡tilde siempre!</b> (pa-ís, rí-o, ba-úl).'
    ],
    theorySpeech:'Las vocales abiertas son a, e, o y las cerradas son i, u. En un diptongo van juntas en la misma sílaba. En un hiato se separan. Cuando i o u suenan fuerte junto a una abierta, siempre llevan tilde.'
  },
  {
    id:'diacriticas',num:6,title:'6. Tildes diacríticas',short:'Diacríticas',
    theoryTitle:'Palabras que se diferencian por la tilde (4.º)',
    theoryPoints:[
      '🔴 <b>Sin tilde</b> suelen acompañar a otra palabra (<b>tu</b> libro, <b>el</b> perro, <b>mi</b> casa) o unir frases (<b>si</b> llueve, <b>que</b> leímos).',
      '🟢 <b>Con tilde</b> nombran a una persona (<b>tú, él, mí</b>), afirman (<b>sí</b>), indican cantidad (<b>más</b>), verbo saber (<b>sé</b>), bebida (<b>té</b>) o pregunta (<b>qué, cómo, dónde</b>).'
    ],
    theorySpeech:'La tilde diacrítica distingue palabras que se escriben igual. Sin tilde suelen acompañar a un sustantivo, como tu libro o el perro. Con tilde nombran a una persona, afirman o preguntan, como tú, él, sí o qué.'
  }
];





// El guion separa sílabas, nunca forma parte de la palabra mostrada.
(()=>{
 const sets={
 aguda:`a-vión me-lón ja-món car-tón bo-tón le-ón es-ta-ción pan-ta-lón ca-jón ca-pi-tán
 a-le-mán fran-cés in-glés ja-po-nés a-diós de-trás des-pués tam-bién ba-lón a-vión
 pa-tín a-quí al-lí a-sí a-yu-dó can-tó be-bió sa-lió na-ció su-bió
 co-ra-zón ti-bu-rón o-pe-ra-ción co-mi-té co-li-flor re-ga-liz ca-ra-col al-go-dón a-via-ción di-rec-ción
 pas-tel pa-nel a-tril ba-lar sal-tar co-rrer es-cri-bir co-mer dor-mir le-er
 re-ga-lar a-ma-ne-cer a-no-che-cer mi-rar ha-blar pin-tar sa-ber a-pren-der es-cu-char ca-mi-nar
 na-dar via-jar vo-lar a-brir so-ñar co-ci-nar a-zul ma-rrón ver-dad sa-lud
 fe-liz ca-lor a-mor re-loj mo-tor na-tu-ral pa-red a-rroz ca-fé ca-nal pa-pel na-cio-nal ho-tel hos-pi-tal a-yer a-bril a-vión a-bri-gar`,
 llana:`ga-to pe-rro a-mi-go ra-na lu-na co-che si-lla ca-ma re-lo-jes bo-te-lla
 pla-ya a-re-na he-la-do pa-lo-ma e-le-fan-te tor-tu-ga ji-ra-fa ma-ri-po-sa ca-ba-llo pe-lo-ta
 ma-es-tra pi-za-rra go-ma car-pe-ta mo-chi-la re-gla ti-je-ras li-bre-ta co-le-gio au-la
 co-ci-na cu-cha-ra cu-chi-llo pla-to va-so fru-ta man-za-na na-ran-ja pe-ra u-va
 ca-mi-sa ves-ti-do fal-da go-rra guan-te ca-lle pla-za par-que ban-co mon-ta-ña
 co-li-na la-go is-la nu-be llu-via vien-to nie-ve es-tre-lla cie-lo cam-po
 cár-cel há-bil dé-bil tré-bol có-mic fó-sil ár-bol lá-ser án-gel dó-lar
 cón-dor cés-ped tác-til dá-til pó-ster ní-quel crá-ter fút-bol vo-lu-men e-xa-men re-su-men o-ri-lla a-be-ja se-mi-lla`,
 esdrújula:`lá-mi-na sá-ba-na pá-gi-na cá-li-do pá-li-do có-mo-do in-có-mo-do prác-ti-co e-léc-tri-co cien-tí-fi-co
 pe-lí-ca-no hi-po-pó-ta-mo á-gui-la pá-ja-ros ví-bo-ra lu-ciér-na-ga li-bé-lu-la ma-mí-fe-ro car-ní-vo-ro her-bí-vo-ro
 bró-co-li plá-ta-no rá-ba-no o-ré-ga-no a-zú-ca-res ár-bo-les tré-bo-les pé-ta-lo a-ro-má-ti-co o-xí-ge-no
 má-xi-mo mí-ni-mo miér-co-les sép-ti-mo dé-ci-mo cen-tí-me-tro ki-ló-me-tro tri-án-gu-lo rec-tán-gu-lo án-gu-lo
 nú-cle-o sín-ta-xis sí-la-ba tó-ni-ca á-to-na es-drú-ju-la grá-fi-co his-tó-ri-co ge-o-grá-fi-co ma-te-má-ti-cas
 e-jér-ci-to te-lé-gra-fo mi-cró-fo-no es-pá-tu-la o-lím-pi-co plás-ti-ca re-lám-pa-go cán-ta-ro lám-pa-ra fá-bri-ca
 e-lás-ti-co só-ta-no ú-ni-co sim-pá-ti-co ar-tís-ti-co a-tlé-ti-co es-tó-ma-go hí-ga-do mús-cu-lo mé-to-do
 i-má-ge-nes jó-ve-nes e-xá-me-nes o-rí-ge-nes cás-ca-ra ós-cu-lo e-nér-gi-co tér-mi-no pró-xi-mo lí-qui-do mú-si-co cé-le-bre`
 };
 for(const [type,raw] of Object.entries(sets)){
   for(const parts of raw.trim().split(/\s+/)){
     if(WORDS.filter(x=>x.type===type).length>=100)break;
     const word=parts.replaceAll('-','');
     if(WORDS.some(x=>x.word===word))continue;
     WORDS.push({word,syllables:parts.split('-'),type});
     CONTEXT[word]='Escucha la palabra y piensa en su sílaba fuerte.';
   }
 }
 const pairs={
 diptongo:`tie-rra fue-go ai-re vien-to hue-vo hue-so a-bue-lo a-bue-la pue-blo fue-ra
 cui-dar rui-do jui-cio via-je pia-no cie-go pie-dra hie-lo nie-ve sie-te
 cuen-to dien-te puen-te bue-no nue-ve sua-ve cue-va cua-dro cua-tro cuo-ta
 o-fi-cio a-vión rei-na rei-no boi-na pau-sa au-la cau-sa au-to eu-ro
 deu-da ai-ro-so pai-sa-je vio-le-ta fies-ta siem-pre mie-do tiem-po an-ti-guo lim-pio cie-rre`,
 hiato:`rí-a tí-a tí-o pú-a pa-ís ma-rí-a a-le-grí-a dí-as rí-os frí-a
 o-í-do grú-as ma-íz son-re-ír o-ír ba-úl a-ún ca-í-da sa-lí-a le-í-a
 va-cí-o va-cí-a ro-cí-o en-ví-o e-ner-gí-a ra-íz fo-to-gra-fí-a re-ír san-dí-a se-quí-a
 ma-re-a pe-le-a al-de-a ta-re-a i-de-a le-er cre-er o-es-te ca-no-a ca-ca-o
 po-e-ma le-o-par-do a-é-re-o co-he-te a-ho-ra pa-se-o mu-se-o de-se-o to-re-o a-se-o
 a-ho-rro te-a-tros lí-ne-a ca-no-a hé-ro-e o-a-sis ba-ca-la-o pe-ón bo-a o-le-a-je pa-e-lla`
 };
 for(const [vocalKind,raw] of Object.entries(pairs)){
   for(const parts of raw.trim().split(/\s+/)){
     if(DIPTONGOS_HIATOS.filter(x=>x.vocalKind===vocalKind).length>=60)break;
     const syllables=parts.split('-'),word=syllables.join('');
     if(DIPTONGOS_HIATOS.some(x=>x.word===word))continue;
     const stress=syllables.findIndex(x=>/[áéíóú]/.test(x));
     const distance=stress<0?(/[aeiouns]$/.test(word)?2:1):syllables.length-stress;
     const type=['','aguda','llana','esdrújula'][distance];
     const why=vocalKind==='hiato'?'Las vocales se pronuncian en sílabas diferentes.':'Las vocales se pronuncian en la misma sílaba.';
     DIPTONGOS_HIATOS.push({word,syllables,type,vocalKind,why});
   }
 }
 const lines=[
 ['él','el','El pronombre lleva tilde. El artículo acompaña al nombre.', 'Voy con # al cine.|Canta mejor que #.|Mi amiga juega con #.|Este dibujo es para #.|Lava # plato azul.|Recoge # pañuelo.|En # campo hay flores.|Hoy sale # tren.'],
 ['tú','tu','El pronombre personal lleva tilde. El posesivo acompaña al nombre.', '¿Vienes # también?|Solo # conoces el camino.|¿Eres # quien llama?|Puedes hacerlo #.|Busca # chaqueta.|Enséñame # dibujo.|Me gusta # canción.|¿Dónde está # prima?'],
 ['mí','mi','El pronombre lleva tilde. El posesivo y la nota musical se escriben sin tilde.', 'Es un regalo para #.|Ven junto a #.|Hablan de #.|Confía en #.|Quiero a # perro.|Hoy llega # amigo.|Toca la nota #.|Esta es # casa.'],
 ['té','te','La bebida lleva tilde. El pronombre va sin tilde.', 'Quiero una taza de #.|Prefiero el # con limón.|¿Tomamos un #?|El # está caliente.|¿Cómo # llamas?|Hoy # toca salir.|¿Quién # acompaña?|Yo # escucho.'],
 ['dé','de','Dar lleva tilde en esta forma. La preposición no la lleva.', 'Pide que te # pan.|Espero que me # tiempo.|Dile que te # paso.|Cuando me # permiso, iré.|La caja es # madera.|Vengo # Madrid.|Un vaso # agua.|La mesa # Ana es alta.'],
 ['sé','se','La forma de saber o ser lleva tilde. El pronombre no la lleva.', 'Yo # nadar.|Ya # la respuesta.|No # su nombre.|Ahora # tocar la flauta.|Ana # lava las manos.|El gato # esconde.|La nieve # derrite.|El niño # peina.'],
 ['sí','si','La afirmación lleva tilde. La condición se escribe sin tilde.', 'Esta vez # iré.|Dijo que # con la cabeza.|Creo que # puedo.|Hoy # hay clase.|Vamos # no llueve.|Llama # necesitas ayuda.|Ven # tienes tiempo.|Salta # puedes.'],
 ['más','mas','La cantidad lleva tilde. Cuando equivale a «pero» no la lleva.', 'Necesito # papel.|Quiero # sopa.|Corre # rápido.|Lee un poco #.|Quise ir, # no pude.|Busqué, # no encontré nada.|Llovía, # salimos igual.|Lo intentó, # no llegó.']
 ];
 for(const [first,second,rule,examples] of lines){
   examples.split('|').forEach((sample,i)=>{
     const [before,after]=sample.split('#'),ans=i<4?first:second,full=before+ans+after;
     if(!DIACRITICAS.some(x=>x.full===full))DIACRITICAS.push({before,after,ans,full,rule,opts:[second,first]});
   });
 }
 DIACRITICAS.splice(80);
})();

// El asterisco identifica la palabra que se completa dentro de cada escena.
(()=>{
 const blocks=[
 ['bv',60,['b','v'],'Recuerda la familia de palabras. Los grupos br y bl se escriben con b.',`una *barca de pesca|un *balón rojo|una *botella vacía|un *burro gris|una *bicicleta azul|una *bandera al viento|un *bosque verde|un *barco pirata|una *bola de nieve|una *bota de agua|un *banco de madera|un *bolso nuevo|un *baúl antiguo|una *bandeja de fruta|un *bocadillo de queso|un *brazo roto|un *bloque de hielo|una *bruja buena|una *blusa blanca|un *brote verde|una *brújula de viaje|una *boca abierta|un *bolígrafo azul|una *bufanda roja|una *vaca lechera|un *vaso de agua|una *vela encendida|un *vestido de flores|un *vecino amable|el *viento del norte|un *volcán activo|una *ventana abierta|un *violín pequeño|una *verdura fresca|una *vuelta entera|un *verano caluroso|un *viernes de lluvia|una *valla alta|una *vista preciosa|un *vuelo largo|un *vagón de tren|un *valle verde|un *ventilador de techo|una *visita al museo|una *voz suave|un *virus nuevo|un *vasito de leche|una *vitrina de cristal`],
 ['gj',60,['g','j'],'Fíjate en la escritura de la familia. Las palabras acabadas en -aje llevan j.',`un *gato negro|un *gallo rojo|una *gallina blanca|una *goma de borrar|un *gorila enorme|una *gorra azul|una *gota de agua|una *galleta dulce|un *girasol amarillo|un *gigante amable|una *gimnasta ágil|un *guisante verde|una *gaviota blanca|una *gelatina roja|un *gorro de lana|un *globo amarillo|un *grillo pequeño|una *granja cercana|una *grúa alta|un *geranio rojo|un *genio de la lámpara|un *gol de cabeza|un *gesto amable|un *gimnasio nuevo|una *jirafa alta|un *jardín con flores|una *juguetería nueva|un *jarrón de cristal|una *jaula abierta|un *jabón azul|una *joya brillante|un *juego divertido|un *jueves lluvioso|un *joven alegre|un *jabalí salvaje|un *juguete de madera|un *jarabe dulce|una *jarra de agua|un *juez atento|una *jefa de equipo|un *jardinero experto|un *jersey verde|un *jinete veloz|un *jilguero amarillo|un *jornal de trabajo|una *jornada deportiva|un *jugador rápido|una *jeringa vacía|una *joyería pequeña|una *judía verde`],
 ['h',60,['h','∅'],'Escucha y recuerda la escritura. La h de estas palabras no se pronuncia.',`una *hoja seca|un *huevo frito|un *hilo rojo|una *hormiga pequeña|un *helado de limón|un *hermano mayor|un *hospital nuevo|una *hora de clase|un *hada madrina|un *hacha afilada|una *habitación azul|una *hamburguesa casera|un *hombro fuerte|una *historia de miedo|un *hotel de montaña|una *hamaca de tela|un *horno caliente|una *herramienta útil|un *hipopótamo grande|una *higuera alta|una *hucha de barro|un *héroe valiente|un *helicóptero rojo|una *harina fina|un *higo dulce|un *hogar tranquilo|una *herida pequeña|una *hija pequeña|un *oso pardo|un *avión azul|un *elefante gris|un *espejo redondo|un *ojo verde|una *ola gigante|un *abrigo de lana|una *oreja grande|una *estrella fugaz|una *abeja obrera|un *animal marino|una *isla desierta|un *erizo pequeño|un *arco de colores|una *araña diminuta|un *imán rojo|un *oso blanco|una *alfombra roja`],
 ['rr',40,['r','rr'],'Entre vocales, el sonido fuerte se escribe rr y el suave r. Al empezar una palabra se usa r.',`un *carro de madera|una *torre alta|una *jarra grande|un *zorro rojo|una *sierra nevada|una *gorra roja|una *pizarra verde|una *burra blanca|una *carrera larga|un *barrio tranquilo|un *barro oscuro|una *barrera cerrada|una *guerra antigua|un *corral vacío|una *parrilla caliente|una *torreta verde|una *pera madura|una *cara alegre|un *loro verde|un *toro negro|una *sirena azul|una *corona dorada|un *pirata valiente|una *mariposa azul|un *caracol lento|una *rana verde|un *río largo|una *roca enorme|una *rosa roja|una *ratita gris|un *ratón pequeño|una *rueda nueva|un *reloj de pared|una *regla larga|una *rama seca`],
 ['lly',40,['ll','y'],'Recuerda que en muchas zonas ll e y se pronuncian igual. Los diminutivos en -illo e -illa llevan ll.',`una *llave grande|un *llavero rojo|una *llama de fuego|un *caballo blanco|un *pollo asado|una *silla alta|una *calle estrecha|una *estrella azul|una *ventanilla abierta|un *cepillo de dientes|un *martillo nuevo|un *pasillo largo|un *tornillo suelto|una *semilla de girasol|un *rollo de papel|un *muelle de madera|una *toalla seca|un *valle verde|un *yate blanco|un *yogur natural|una *yema de huevo|un *rayo de luz|una *raya azul|una *joya antigua|un *payaso alegre|un *arroyo limpio|un *ensayo corto|una *mayonesa casera|una *ayuda extra|un *hoyo profundo|un *yunque pesado|una *yegua rápida`],
 ['dz',40,['d','z'],'Piensa en el plural. Si termina en -ces, el singular acaba en z. Si termina en -des, acaba en d.',`una *nuez grande|un *pez dorado|una *voz suave|una *cruz roja|un *arroz blanco|una *raíz profunda|una *lombriz pequeña|una *perdiz gris|un *maíz amarillo|un *juez justo|un *antifaz negro|un *barniz claro|una *cicatriz pequeña|una *actriz famosa|una *mitad exacta|una *unidad completa|una *cantidad enorme|una *actividad divertida|una *edad temprana|una *sociedad justa|una *comunidad unida|una *enfermedad leve|una *universidad nueva|una *oportunidad única|una *dificultad pequeña|una *habilidad especial|una *necesidad urgente|una *curiosidad sobre gatos|una *variedad de fruta|una *velocidad alta`],
 ['mp',40,['m','n'],'Ante p y b se escribe m. Antes de t o d se escribe n.',`una *campana dorada|un *campo verde|un *tambor rojo|un *bombero valiente|una *sombra alargada|un *sombrero negro|una *lámpara encendida|una *alfombra suave|un *columpio azul|un *campamento de verano|una *trompeta dorada|una *compra pequeña|una *compañera alegre|un *tiempo soleado|una *bombilla nueva|una *ambulancia blanca|una *empresa grande|una *empanada casera|una *campeona olímpica|una *trampa escondida|un *ejemplo fácil|una *tumba antigua|un *cambio de hora|una *hombrera azul|una *pompa de jabón|un *puente de piedra|un *diente blanco|un *cuento corto|una *ventana abierta|una *fuente de agua|una *planta verde|una *montaña nevada|una *bandera roja|una *tienda abierta|una *senda estrecha|una *cinta azul|un *pantalón corto|un *punto final|una *manta suave|un *duende verde|un *canto alegre`],
 ['cq',40,['qu','c','k'],'El sonido de casa suele escribirse con c ante a, o, u y con qu ante e, i. Algunas palabras llevan k.',`una *cama blanda|una *casa azul|una *caja verde|una *camisa roja|una *carpeta nueva|una *carta urgente|un *coche eléctrico|una *colina verde|un *conejo blanco|una *cometa roja|una *cuchara de plata|un *cubo de agua|una *cuna de madera|una *cuerda larga|un *cuadro moderno|una *copa de cristal|un *queso curado|un *quesito blanco|un *equipo de fútbol|un *barquito de papel|una *raqueta de tenis|una *chaqueta de lana|un *bosque verde|un *tanque de agua|un *paquete rojo|un *mosquito pequeño|una *esquina oscura|un *parque nuevo|una *máquina de fotos|una *orquesta escolar|un *esqueleto humano|una *etiqueta verde|un *kiwi maduro|un *koala dormido|un *kilo de arroz|un *kilómetro de camino|un *karateca experto|un *kayak amarillo|un *kilovatio de potencia|un *kilogramo de harina|un *quinto puesto`],
 ['cz',40,['c','z'],'En estas palabras se escribe c ante e, i y z ante a, o, u.',`una *cebra rayada|una *cena ligera|un *cepillo nuevo|una *cesta llena|una *cebolla roja|una *cereza madura|un *cerdo rosa|una *cera amarilla|una *cinta blanca|un *circo ambulante|una *ciudad grande|un *cine antiguo|una *cima nevada|un *círculo rojo|un *cielo despejado|un *cisne blanco|un *cinturón negro|una *ciclista rápida|un *centro deportivo|un *cero redondo|un *zapato grande|una *zanahoria naranja|un *zorro veloz|un *zumo natural|un *zoológico abierto|un *zueco de madera|una *zapatilla nueva|una *zona tranquila|una *zarza espinosa|un *zumbido extraño|un *lazo rojo|un *pozo profundo|una *taza de leche|una *pieza de madera|un *buzón amarillo|una *manzana verde|una *azucena blanca|una *plaza nueva|una *pinza azul|un *abrazo fuerte|un *trozo de papel`],
 ['gu',40,['gü','gu','g'],'Para el sonido suave de gato, escribe gu ante e o i. Si suena la u en güe o güi, pon diéresis.',`un *gato gris|una *gallina roja|una *gota pequeña|un *gusano verde|una *goma elástica|un *gorrión pequeño|una *gaviota blanca|una *galleta crujiente|una *garganta profunda|una *gasolina cara|un *garaje vacío|una *guitarra española|un *guisante verde|un *guiso casero|una *guerra antigua|un *juguete nuevo|una *manguera de jardín|un *águila real|una *hoguera apagada|un *hormiguero enorme|una *guinda roja|un *guerrero valiente|una *guía turística|un *guion de cine|una *higuera alta|una *espiga dorada|un *pingüino pequeño|una *cigüeña blanca|una *piragüista rápida|un *paragüero de metal|una *vergüenza enorme|un *desagüe limpio|un *bilingüismo temprano|una *antigüedad valiosa|un *ungüento natural|una *lengüeta roja|una *yegüita blanca|un *ganso blanco|una *laguna azul|un *regalo sorpresa|un *bigote largo`]
 ];
 for(const [group,limit,opts,rule,raw] of blocks){
   const seen=new Set(LETTERS.filter(x=>x.group===group).map(x=>x.word));
   for(const scene of raw.split('|')){
     if(seen.size===limit)break;
     const word=scene.match(/\*(\S+)/)[1];
     if(seen.has(word))continue;
     const m=word.match(({cz:/[cz](?=[aeiouíóú])/,dz:/[dz]$/,mp:/[mn](?=[pbtd])/,gu:/gü|gu(?=[eiíé])|g/,cq:/qu|c|k/,rr:/rr|r/,lly:/ll|y/})[group]||new RegExp(opts[0]+'|'+opts[1]));
     if(!m&&group!=='h')continue;
     const i=m?.index||0,ans=m?.[0]||'∅';
     LETTERS.push({word,pre:word.slice(0,i),suf:word.slice(i+(m?.[0].length||0)),ans,opts,group,rule,sentence:'En mi cuento aparece '+scene.replace('*'+word,'____')+'.'});
     seen.add(word);
   }
 }
})();

// Documentos de aula con cambios de párrafo y nombres propios.
for(const [title,first,last] of [
 ['Correo de excursión','Hola, Paula. El martes iremos a Teruel con Carlos','Lleva una gorra. Nos veremos en la plaza del Torico'],
 ['Nota familiar','Abuela, hoy salgo con Luis. Volveremos a las seis','He dejado el pan en la cocina. Guarda una barra para Eva'],
 ['Noticia del colegio','La biblioteca de Mallén estrena una sala. La inauguró ayer la escritora Ana Gil','El jueves habrá un recital. El coro cantará dos canciones'],
 ['Invitación al teatro','Te invito al estreno de nuestra obra. Será el sábado en Zaragoza','La función empieza a las cinco. En la puerta te espera Sara'],
 ['Relato de viaje','Martín bajó del tren en Barcelona. No encontraba a su prima','De pronto oyó un silbido. Era Julia con su perro Toby'],
 ['Carta a un amigo','Querido Pedro, hoy hemos visitado el río Ebro. Hemos visto un pato con sus crías','Mañana iremos a Huesca. Te enviaré una postal'],
 ['Diálogo en el patio','—La pelota está en el árbol. Voy a avisar a Ismael','—Buena idea, María. Él tiene una pértiga']
]){
 CAPS.push({title,level:'text',text:first+'.\n\n'+last+'.'});
 POINTS.push({title,topics:['Inicio','Continuación'],paras:[first.split('. '),last.split('. ')]});
}
