/* ==========================================================================
   Taller de Expresión Oral · Banco de recursos (Fase 1 · Edición ampliada)
   50 escenas ilustradas · 40 retos orales · 48 objetos · 16 personajes
   20 guías de lugares/personas · 114 tarjetas Tabú · 6 dados (36 caras)
   ========================================================================== */

window.BANCOS_ORAL = (() => {
  'use strict';

  // ---------------- MÓDULO 1A: 50 ESCENAS ILUSTRADAS ----------------
  const ESCENAS = [
    // 6 escenas nuevas contextualizadas (biblioteca, río, mercado, patio, cumpleaños, huerto)
    { id: 'new_01', img: 'assets/escenas/escena_new_01.webp', titulo: 'Tarde en la biblioteca escolar', cat: 'escuela', palabras: ['libros', 'estantería', 'globo terráqueo', 'cojines', 'compartir'] },
    { id: 'new_02', img: 'assets/escenas/escena_new_02.webp', titulo: 'Excursión junto al río y el puente', cat: 'naturaleza', palabras: ['río', 'puente', 'prismáticos', 'patos', 'mariposa', 'mochila'] },
    { id: 'new_03', img: 'assets/escenas/escena_new_03.webp', titulo: 'Comprando en el puesto de fruta', cat: 'ciudad', palabras: ['frutas', 'báscula', 'abuelo', 'cesta', 'manzanas', 'calabaza'] },
    { id: 'new_04', img: 'assets/escenas/escena_new_04.webp', titulo: 'El recreo en el patio del colegio', cat: 'escuela', palabras: ['comba', 'balón', 'bocadillo', 'banco', 'colegio', 'perrito'] },
    { id: 'new_05', img: 'assets/escenas/escena_new_05.webp', titulo: 'Fiesta de cumpleaños en el jardín', cat: 'familia', palabras: ['tarta', 'velas', 'globos', 'regalos', 'gato', 'aplaudir'] },
    { id: 'new_06', img: 'assets/escenas/escena_new_06.webp', titulo: 'Cuidando el huerto tras la lluvia', cat: 'naturaleza', palabras: ['arcoíris', 'regadera', 'tomates', 'girasoles', 'mariquita', 'botas'] },

    // 30 escenas del PDF 034 (@lapizarrapedagogica)
    { id: '034_01', img: 'assets/escenas/escena_034_01.webp', titulo: 'Jugando y ordenando juguetes', cat: 'familia', palabras: ['juguetes', 'osito', 'caja', 'bloques', 'compartir'] },
    { id: '034_02', img: 'assets/escenas/escena_034_02.webp', titulo: 'Explorando el espacio y el cielo', cat: 'escuela', palabras: ['telescopio', 'cohete', 'planetas', 'globo', 'investigar'] },
    { id: '034_03', img: 'assets/escenas/escena_034_03.webp', titulo: 'Cabaña gigante de lectura', cat: 'escuela', palabras: ['libro', 'leer', 'cabaña', 'amigos', 'imaginar'] },
    { id: '034_04', img: 'assets/escenas/escena_034_04.webp', titulo: 'Concierto con instrumentos musicales', cat: 'escuela', palabras: ['guitarra', 'flauta', 'pandereta', 'teclado', 'música'] },
    { id: '034_05', img: 'assets/escenas/escena_034_05.webp', titulo: 'Taller de pintura y dibujo', cat: 'escuela', palabras: ['caballete', 'pincel', 'colores', 'dibujar', 'suelo'] },
    { id: '034_06', img: 'assets/escenas/escena_034_06.webp', titulo: 'Foto de grupo de amigos', cat: 'ciudad', palabras: ['amigos', 'sonreír', 'saludar', 'diversidad', 'foto'] },
    { id: '034_07', img: 'assets/escenas/escena_034_07.webp', titulo: 'Cocinando juntas en casa', cat: 'familia', palabras: ['delantal', 'bol', 'mezclar', 'ayudar', 'cocina'] },
    { id: '034_08', img: 'assets/escenas/escena_034_08.webp', titulo: 'Construyendo un castillo de arena', cat: 'naturaleza', palabras: ['arena', 'castillo', 'pala', 'playa', 'construir'] },
    { id: '034_09', img: 'assets/escenas/escena_034_09.webp', titulo: 'Reciclando y limpiando en equipo', cat: 'ciudad', palabras: ['reciclar', 'contenedores', 'bolsa', 'guantes', 'cuidar'] },
    { id: '034_10', img: 'assets/escenas/escena_034_10.webp', titulo: 'Construyendo torres de piezas', cat: 'familia', palabras: ['bloques', 'mamá', 'construir', 'aprender', 'sonreír'] },
    { id: '034_11', img: 'assets/escenas/escena_034_11.webp', titulo: 'Estudiando con el portátil y el libro', cat: 'escuela', palabras: ['portátil', 'cuaderno', 'escritorio', 'estudiar', 'concentrarse'] },
    { id: '034_12', img: 'assets/escenas/escena_034_12.webp', titulo: 'Cuidando al bebé en familia', cat: 'familia', palabras: ['bebé', 'familia', 'cariño', 'dormir', 'abrazar'] },
    { id: '034_13', img: 'assets/escenas/escena_034_13.webp', titulo: 'Compartiendo la merienda', cat: 'escuela', palabras: ['merienda', 'bocadillo', 'amigas', 'compartir', 'sentadas'] },
    { id: '034_14', img: 'assets/escenas/escena_034_14.webp', titulo: 'Experimentos en el laboratorio', cat: 'escuela', palabras: ['laboratorio', 'experimento', 'tubos', 'bata', 'ciencia'] },
    { id: '034_15', img: 'assets/escenas/escena_034_15.webp', titulo: 'Presentando un cartel sobre energía', cat: 'escuela', palabras: ['cartel', 'exponer', 'energía', 'planeta', 'explicar'] },
    { id: '034_16', img: 'assets/escenas/escena_034_16.webp', titulo: 'De paseo con el carrito', cat: 'ciudad', palabras: ['pasear', 'carrito', 'bebé', 'sombrero', 'saludar'] },
    { id: '034_17', img: 'assets/escenas/escena_034_17.webp', titulo: 'Hora de comer en la trona', cat: 'familia', palabras: ['cuchara', 'trona', 'babero', 'comida', 'cuidar'] },
    { id: '034_18', img: 'assets/escenas/escena_034_18.webp', titulo: 'Jugando en el balancín', cat: 'naturaleza', palabras: ['balancín', 'parque', 'subir', 'bajar', 'equilibrio'] },
    { id: '034_19', img: 'assets/escenas/escena_034_19.webp', titulo: 'Jugando con peluches en casa', cat: 'familia', palabras: ['peluches', 'oso', 'perro', 'imaginar', 'hablar'] },
    { id: '034_20', img: 'assets/escenas/escena_034_20.webp', titulo: 'Dos actitudes diferentes en clase', cat: 'escuela', palabras: ['pupitre', 'cansado', 'atento', 'clase', 'esfuerzo'] },
    { id: '034_21', img: 'assets/escenas/escena_034_21.webp', titulo: 'Viaje familiar en coche', cat: 'ciudad', palabras: ['coche', 'maletas', 'viaje', 'vacaciones', 'familia'] },
    { id: '034_22', img: 'assets/escenas/escena_034_22.webp', titulo: 'Comiendo todos juntos en la mesa', cat: 'familia', palabras: ['mesa', 'familia', 'comida', 'conversar', 'platos'] },
    { id: '034_23', img: 'assets/escenas/escena_034_23.webp', titulo: 'Aprendiendo letras con cubos', cat: 'familia', palabras: ['letras', 'cubos', 'jugar', 'aprender', 'ayudar'] },
    { id: '034_24', img: 'assets/escenas/escena_034_24.webp', titulo: 'Jugando con números gigantes', cat: 'escuela', palabras: ['números', 'contar', 'jugar', 'equipo', 'matemáticas'] },
    { id: '034_25', img: 'assets/escenas/escena_034_25.webp', titulo: 'Corriendo y jugando con el perro', cat: 'naturaleza', palabras: ['perro', 'correr', 'parque', 'saltar', 'diversión'] },
    { id: '034_26', img: 'assets/escenas/escena_034_26.webp', titulo: 'Volando en un avión de aventuras', cat: 'ciudad', palabras: ['avión', 'nubes', 'piloto', 'volar', 'imaginación'] },
    { id: '034_27', img: 'assets/escenas/escena_034_27.webp', titulo: 'Acampada y picnic en el campo', cat: 'naturaleza', palabras: ['tienda de campaña', 'sandía', 'picnic', 'cazamariposas', 'campo'] },
    { id: '034_28', img: 'assets/escenas/escena_034_28.webp', titulo: 'Contando historias con papá', cat: 'familia', palabras: ['papá', 'hermanos', 'reír', 'gafas', 'conversar'] },
    { id: '034_29', img: 'assets/escenas/escena_034_29.webp', titulo: 'Visita a la consulta del médico', cat: 'ciudad', palabras: ['médico', 'consulta', 'bata', 'escuchar', 'salud'] },
    { id: '034_30', img: 'assets/escenas/escena_034_30.webp', titulo: 'Plantando y regando macetas', cat: 'naturaleza', palabras: ['macetas', 'regadera', 'plantas', 'tierra', 'colaborar'] },

    // 14 escenas del Dossier (@elpupitredemarta)
    { id: 'dos_01', img: 'assets/escenas/escena_dos_01.webp', titulo: 'Parque con tobogán y rayuela', cat: 'ciudad', palabras: ['tobogán', 'columpios', 'rayuela', 'carrusel', 'parque'] },
    { id: 'dos_02', img: 'assets/escenas/escena_dos_02.webp', titulo: 'Parque infantil con arenero', cat: 'naturaleza', palabras: ['arenero', 'árbol', 'columpios', 'tobogán', 'jugar'] },
    { id: 'dos_03', img: 'assets/escenas/escena_dos_03.webp', titulo: 'Calita tropical con palmeras', cat: 'naturaleza', palabras: ['palmeras', 'playa', 'agua', 'rocas', 'calma'] },
    { id: 'dos_04', img: 'assets/escenas/escena_dos_04.webp', titulo: 'Lago tranquilo en la naturaleza', cat: 'naturaleza', palabras: ['lago', 'montañas', 'plantas', 'agua', 'silencio'] },
    { id: 'dos_05', img: 'assets/escenas/escena_dos_05.webp', titulo: 'Trabajo en la granja con la vaca', cat: 'naturaleza', palabras: ['granjera', 'vaca', 'leche', 'establo', 'campo'] },
    { id: 'dos_06', img: 'assets/escenas/escena_dos_06.webp', titulo: 'Tractor cargando balas de paja', cat: 'naturaleza', palabras: ['tractor', 'paja', 'agricultor', 'cosecha', 'campo'] },
    { id: 'dos_07', img: 'assets/escenas/escena_dos_07.webp', titulo: 'Animales en el corral de la granja', cat: 'naturaleza', palabras: ['caballo', 'vaca', 'gallinas', 'gallo', 'granero'] },
    { id: 'dos_08', img: 'assets/escenas/escena_dos_08.webp', titulo: 'Feria con noria y carpa', cat: 'ciudad', palabras: ['noria', 'carpa', 'tiovivo', 'feria', 'fiesta'] },
    { id: 'dos_09', img: 'assets/escenas/escena_dos_09.webp', titulo: 'Tiovivo de caballitos', cat: 'ciudad', palabras: ['tiovivo', 'caballos', 'música', 'girar', 'colores'] },
    { id: 'dos_10', img: 'assets/escenas/escena_dos_10.webp', titulo: 'Saltando en la piscina de bolas', cat: 'ciudad', palabras: ['bolas', 'colores', 'niños', 'saltar', 'alegría'] },
    { id: 'dos_11', img: 'assets/escenas/escena_dos_11.webp', titulo: 'Castillo hinchable gigante', cat: 'ciudad', palabras: ['castillo', 'hinchable', 'tobogán', 'saltar', 'fiesta'] },
    { id: 'dos_12', img: 'assets/escenas/escena_dos_12.webp', titulo: 'Parque de bolas con casitas', cat: 'ciudad', palabras: ['casitas', 'tobogán', 'escaleras', 'jugar', 'amigos'] },
    { id: 'dos_13', img: 'assets/escenas/escena_dos_13.webp', titulo: 'Edificio del hospital', cat: 'ciudad', palabras: ['hospital', 'ventanas', 'salud', 'médicos', 'ayuda'] },
    { id: 'dos_14', img: 'assets/escenas/escena_dos_14.webp', titulo: 'Accidente entre dos coches', cat: 'ciudad', palabras: ['coches', 'choque', 'semáforo', 'precaución', '112'] }
  ];

  // ---------------- RULETA DE 40 RETOS PARA ESCENAS (inspirados en 034) ----------------
  const RETOS_ESCENAS = [
    // Expresión oral (10)
    { bloque: 'Expresión oral', nivel: 1, texto: 'Describe la imagen usando al menos 3 frases completas.' },
    { bloque: 'Expresión oral', nivel: 1, texto: 'Nombra quién aparece, dónde están y qué están haciendo.' },
    { bloque: 'Expresión oral', nivel: 1, texto: 'Di una palabra clave que resuma la imagen y explica por qué la elegiste.' },
    { bloque: 'Expresión oral', nivel: 2, texto: 'Cuenta la escena con inicio, desarrollo y cierre.' },
    { bloque: 'Expresión oral', nivel: 2, texto: 'Habla en primera persona como si fueras uno de los personajes.' },
    { bloque: 'Expresión oral', nivel: 2, texto: 'Explica qué crees que pasó 5 minutos antes de esta foto.' },
    { bloque: 'Expresión oral', nivel: 2, texto: 'Imagina qué va a pasar justo después de esta escena.' },
    { bloque: 'Expresión oral', nivel: 2, texto: 'Inventa un diálogo corto entre dos personajes de la imagen.' },
    { bloque: 'Expresión oral', nivel: 3, texto: 'Describe todo lo que ves durante 30 segundos sin repetir palabras.' },
    { bloque: 'Expresión oral', nivel: 3, texto: 'Explica la escena con todo detalle, pero sin usar la palabra «hay».' },
    // Vocabulario y lengua (8)
    { bloque: 'Vocabulario', nivel: 1, texto: 'Nombra 4 sustantivos (personas, animales o cosas) que veas.' },
    { bloque: 'Vocabulario', nivel: 1, texto: 'Di 3 verbos (acciones) que están ocurriendo o podrían ocurrir aquí.' },
    { bloque: 'Vocabulario', nivel: 1, texto: 'Inventa un título corto y bonito para esta imagen.' },
    { bloque: 'Vocabulario', nivel: 2, texto: 'Añade 4 adjetivos para describir cómo son las cosas o personas.' },
    { bloque: 'Vocabulario', nivel: 2, texto: 'Crea un banco oral de 5 palabras relacionadas con esta escena.' },
    { bloque: 'Vocabulario', nivel: 2, texto: 'Elige una acción de la imagen y busca un sinónimo para decirla de otra forma.' },
    { bloque: 'Vocabulario', nivel: 2, texto: 'Di 3 cosas de la imagen usando diminutivos (-ito / -ita).' },
    { bloque: 'Vocabulario', nivel: 3, texto: 'Elige una palabra de la escena e inventa una adivinanza oral para tu compañero.' },
    // Emociones y valores (8)
    { bloque: 'Emociones y valores', nivel: 1, texto: '¿Cómo se sienten los personajes? Di la emoción y cómo lo notas.' },
    { bloque: 'Emociones y valores', nivel: 1, texto: '¿Te gustaría estar en esta escena? Explica por qué sí o por qué no.' },
    { bloque: 'Emociones y valores', nivel: 1, texto: '¿Esta escena es tranquila o muy activa? Explica por qué.' },
    { bloque: 'Emociones y valores', nivel: 2, texto: 'Cuenta una experiencia tuya que te recuerde a esta imagen.' },
    { bloque: 'Emociones y valores', nivel: 2, texto: '¿Qué valores aparecen aquí (amistad, respeto, ayuda, cuidado)?' },
    { bloque: 'Emociones y valores', nivel: 2, texto: '¿Qué normas de convivencia o seguridad se respetan (o deberían respetarse)?' },
    { bloque: 'Emociones y valores', nivel: 2, texto: 'Dale un consejo amable a uno de los personajes.' },
    { bloque: 'Emociones y valores', nivel: 3, texto: 'Imagina que surge un pequeño problema en esta escena: explica cómo resolverlo hablando.' },
    // Creatividad y transformación (8)
    { bloque: 'Creatividad', nivel: 1, texto: 'Imagina que añade un nuevo personaje sorpresa: ¿quién entra y qué hace?' },
    { bloque: 'Creatividad', nivel: 2, texto: 'Cambia el lugar: cuenta esta misma escena en la playa, la selva o el espacio.' },
    { bloque: 'Creatividad', nivel: 2, texto: 'Versión nocturna: ¿cómo cambiaría esta escena si fuera de noche?' },
    { bloque: 'Creatividad', nivel: 2, texto: 'Conviértela en una historia divertida o con un toque de humor.' },
    { bloque: 'Creatividad', nivel: 2, texto: 'Cuenta la escena como si fuera un cuento mágico o fantástico.' },
    { bloque: 'Creatividad', nivel: 3, texto: 'Conviértela en una noticia de telediario: «¡Última hora desde...!».' },
    { bloque: 'Creatividad', nivel: 3, texto: 'Cuenta lo que pasa desde la voz de un objeto de la imagen.' },
    { bloque: 'Creatividad', nivel: 3, texto: 'Viaje en el tiempo: explica cómo sería esta escena dentro de 100 años.' },
    // Reflexión y preguntas (6)
    { bloque: 'Reflexión', nivel: 1, texto: 'Encuentra 3 detalles pequeños de la imagen y señálalos diciendo dónde están.' },
    { bloque: 'Reflexión', nivel: 1, texto: 'Haz 2 preguntas a un compañero sobre lo que se ve en la imagen.' },
    { bloque: 'Reflexión', nivel: 2, texto: '¿Qué es lo más importante de esta escena? Justifica tu respuesta.' },
    { bloque: 'Reflexión', nivel: 2, texto: '¿Qué cambiarías o añadirías tú si fueras el ilustrador?' },
    { bloque: 'Reflexión', nivel: 2, texto: 'Di un mensaje positivo o aprendizaje que nos deje esta imagen.' },
    { bloque: 'Reflexión', nivel: 3, texto: 'Resume toda la escena en una sola frase muy clara y precisa.' }
  ];

  // ---------------- MÓDULO 1B: 48 OBJETOS COTIDIANOS ILUSTRADOS ----------------
  const OBJETOS = [
    // Casa y hogar (1..9 del Dossier)
    { id: 'obj_01', img: 'assets/objetos/obj_01.webp', nombre: 'Abrelatas', cat: 'casa', pista: 'Es una herramienta de metal que abre latas.' },
    { id: 'obj_02', img: 'assets/objetos/obj_02.webp', nombre: 'Secador de pelo', cat: 'casa', pista: 'Saca aire caliente cuando se enchufa.' },
    { id: 'obj_03', img: 'assets/objetos/obj_03.webp', nombre: 'Plancha del pelo', cat: 'casa', pista: 'Se calienta para alisar el cabello.' },
    { id: 'obj_04', img: 'assets/objetos/obj_04.webp', nombre: 'Aspiradora', cat: 'casa', pista: 'Recoge el polvo y las migas del suelo.' },
    { id: 'obj_05', img: 'assets/objetos/obj_05.webp', nombre: 'Aire acondicionado', cat: 'casa', pista: 'Se coloca en la pared para refrescar la habitación.' },
    { id: 'obj_06', img: 'assets/objetos/obj_06.webp', nombre: 'Lavadora', cat: 'casa', pista: 'Limpia la ropa sucia con agua y jabón.' },
    { id: 'obj_07', img: 'assets/objetos/obj_07.webp', nombre: 'Ventilador', cat: 'casa', pista: 'Tiene aspas que giran para dar aire fresco.' },
    { id: 'obj_08', img: 'assets/objetos/obj_08.webp', nombre: 'Picadora de carne', cat: 'casa', pista: 'Tiene una manivela para triturar alimentos.' },
    { id: 'obj_09', img: 'assets/objetos/obj_09.webp', nombre: 'Batidora de varillas', cat: 'casa', pista: 'Mezcla masa para bizcochos y postres.' },
    // Cocina (10..18 del Dossier)
    { id: 'obj_10', img: 'assets/objetos/obj_10.webp', nombre: 'Vaso de cristal', cat: 'cocina', pista: 'Recipiente transparente para beber líquidos.' },
    { id: 'obj_11', img: 'assets/objetos/obj_11.webp', nombre: 'Molde de magdalenas', cat: 'cocina', pista: 'Bandeja con huecos redondos que va al horno.' },
    { id: 'obj_12', img: 'assets/objetos/obj_12.webp', nombre: 'Pelador', cat: 'cocina', pista: 'Quita la piel a patatas, zanahorias o manzanas.' },
    { id: 'obj_13', img: 'assets/objetos/obj_13.webp', nombre: 'Jarra medidora', cat: 'cocina', pista: 'Tiene marcas de mililitros para medir líquidos.' },
    { id: 'obj_14', img: 'assets/objetos/obj_14.webp', nombre: 'Rallador', cat: 'cocina', pista: 'Tiene agujeritos metálicos para rallar queso o pan.' },
    { id: 'obj_15', img: 'assets/objetos/obj_15.webp', nombre: 'Salero y pimentero', cat: 'cocina', pista: 'Dos botes pequeños con agujeros en la tapa.' },
    { id: 'obj_16', img: 'assets/objetos/obj_16.webp', nombre: 'Molde de bizcocho', cat: 'cocina', pista: 'Recipiente con forma ondulada para hornear tartas.' },
    { id: 'obj_17', img: 'assets/objetos/obj_17.webp', nombre: 'Comedero de mascota', cat: 'cocina', pista: 'Recipiente bajo para poner comida o agua a un animal.' },
    { id: 'obj_18', img: 'assets/objetos/obj_18.webp', nombre: 'Prensador de ajos', cat: 'cocina', pista: 'Se aprieta con la mano para machacar dientes de ajo.' },
    // Tecnología (19..27 del Dossier)
    { id: 'obj_19', img: 'assets/objetos/obj_19.webp', nombre: 'Ratón de ordenador', cat: 'tecnologia', pista: 'Se mueve con la mano para controlar el cursor.' },
    { id: 'obj_20', img: 'assets/objetos/obj_20.webp', nombre: 'Cámara de fotos', cat: 'tecnologia', pista: 'Tiene objetivo y flash para hacer fotografías.' },
    { id: 'obj_21', img: 'assets/objetos/obj_21.webp', nombre: 'Altavoz portátil', cat: 'tecnologia', pista: 'Reproduce música sin cables desde otro aparato.' },
    { id: 'obj_22', img: 'assets/objetos/obj_22.webp', nombre: 'Teclado', cat: 'tecnologia', pista: 'Tiene muchas teclas con letras y números para escribir.' },
    { id: 'obj_23', img: 'assets/objetos/obj_23.webp', nombre: 'Consola portátil', cat: 'tecnologia', pista: 'Tiene pantalla en medio y mandos a los lados.' },
    { id: 'obj_24', img: 'assets/objetos/obj_24.webp', nombre: 'Altavoces de mesa', cat: 'tecnologia', pista: 'Dos cajas negras que amplifican el sonido.' },
    { id: 'obj_25', img: 'assets/objetos/obj_25.webp', nombre: 'Equipo de fotografía', cat: 'tecnologia', pista: 'Cámara sobre trípode con foco de luz.' },
    { id: 'obj_26', img: 'assets/objetos/obj_26.webp', nombre: 'Megáfono', cat: 'tecnologia', pista: 'Hace que tu voz se escuche mucho más fuerte.' },
    { id: 'obj_27', img: 'assets/objetos/obj_27.webp', nombre: 'Dron', cat: 'tecnologia', pista: 'Aparato volador con cuatro hélices dirigido a distancia.' },
    // Colegio y oficina (28..36 del Dossier)
    { id: 'obj_28', img: 'assets/objetos/obj_28.webp', nombre: 'Grapadora', cat: 'colegio', pista: 'Une varios folios usando grapas metálicas.' },
    { id: 'obj_29', img: 'assets/objetos/obj_29.webp', nombre: 'Taladradora de papel', cat: 'colegio', pista: 'Hace agujeros redondos en las hojas para archivarlas.' },
    { id: 'obj_30', img: 'assets/objetos/obj_30.webp', nombre: 'Puntero láser', cat: 'colegio', pista: 'Proyecta un punto de luz roja para señalar en la pizarra.' },
    { id: 'obj_31', img: 'assets/objetos/obj_31.webp', nombre: 'Archivadores', cat: 'colegio', pista: 'Carpetas rígidas para guardar apuntes ordenados.' },
    { id: 'obj_32', img: 'assets/objetos/obj_32.webp', nombre: 'Cuadernos de espiral', cat: 'colegio', pista: 'Tienen hojas sujetas con un alambre en espiral.' },
    { id: 'obj_33', img: 'assets/objetos/obj_33.webp', nombre: 'Cúter', cat: 'colegio', pista: 'Herramienta con cuchilla retráctil para cortar cartón.' },
    { id: 'obj_34', img: 'assets/objetos/obj_34.webp', nombre: 'Carpeta con pinza', cat: 'colegio', pista: 'Tabla rígida para sujetar folios y escribir de pie.' },
    { id: 'obj_35', img: 'assets/objetos/obj_35.webp', nombre: 'Sacapuntas', cat: 'colegio', pista: 'Afila la punta de los lápices de madera.' },
    { id: 'obj_36', img: 'assets/objetos/obj_36.webp', nombre: 'Plastificadora', cat: 'colegio', pista: 'Protege tarjetas y fichas con una lámina transparente.' },
    // Música, ciencia y aventura (37..48 nuevos)
    { id: 'obj_37', img: 'assets/objetos/obj_37.webp', nombre: 'Guitarra acústica', cat: 'aventura', pista: 'Instrumento de madera con seis cuerdas.' },
    { id: 'obj_38', img: 'assets/objetos/obj_38.webp', nombre: 'Brújula', cat: 'aventura', pista: 'Tiene una aguja imantada que señala el norte.' },
    { id: 'obj_39', img: 'assets/objetos/obj_39.webp', nombre: 'Microscopio', cat: 'aventura', pista: 'Sirve para ver cosas diminutas en el laboratorio.' },
    { id: 'obj_40', img: 'assets/objetos/obj_40.webp', nombre: 'Bicicleta', cat: 'aventura', pista: 'Vehículo de dos ruedas que se mueve pedaleando.' },
    { id: 'obj_41', img: 'assets/objetos/obj_41.webp', nombre: 'Paraguas', cat: 'aventura', pista: 'Se abre por encima de la cabeza cuando llueve.' },
    { id: 'obj_42', img: 'assets/objetos/obj_42.webp', nombre: 'Despertador', cat: 'casa', pista: 'Reloj con campanas que suena por la mañana.' },
    { id: 'obj_43', img: 'assets/objetos/obj_43.webp', nombre: 'Telescopio', cat: 'aventura', pista: 'Instrumento sobre trípode para observar las estrellas.' },
    { id: 'obj_44', img: 'assets/objetos/obj_44.webp', nombre: 'Regadera', cat: 'aventura', pista: 'Recipiente con boquilla para echar agua a las plantas.' },
    { id: 'obj_45', img: 'assets/objetos/obj_45.webp', nombre: 'Maleta de viaje', cat: 'aventura', pista: 'Tiene ruedas y asa para guardar la ropa al viajar.' },
    { id: 'obj_46', img: 'assets/objetos/obj_46.webp', nombre: 'Prismáticos', cat: 'aventura', pista: 'Tienen dos lentes para ver animales y paisajes de lejos.' },
    { id: 'obj_47', img: 'assets/objetos/obj_47.webp', nombre: 'Varillas de batir', cat: 'cocina', pista: 'Utensilio manual con alambres para batir huevos o nata.' },
    { id: 'obj_48', img: 'assets/objetos/obj_48.webp', nombre: 'Paleta y pincel', cat: 'colegio', pista: 'Sirven para mezclar pinturas de colores y pintar.' }
  ];

  // ---------------- MÓDULO 1C: 16 PERSONAJES / AVATARES (¿QUIÉN ES QUIÉN?) ----------------
  const AVATARES = [
    { id: 'av_01', img: 'assets/avatares/avatar_01.webp', nombre: 'Noa', rasgos: ['pelo liso castaño con flequillo', 'sudadera morada', 'hace gesto de llamar', 'sonríe'] },
    { id: 'av_02', img: 'assets/avatares/avatar_02.webp', nombre: 'Zara', rasgos: ['pelo rizado largo y oscuro', 'gafas redondas doradas', 'pendientes verdes', 'sonríe'] },
    { id: 'av_03', img: 'assets/avatares/avatar_03.webp', nombre: 'Mateo', rasgos: ['pelo corto rizado negro', 'bigote oscuro', 'ojos marrones grandes', 'sin gafas'] },
    { id: 'av_04', img: 'assets/avatares/avatar_04.webp', nombre: 'Rosa', rasgos: ['pelo rizado con canas', 'gafas', 'chaqueta azul', 'gesto con los dedos'] },
    { id: 'av_05', img: 'assets/avatares/avatar_05.webp', nombre: 'Biel', rasgos: ['pelo recogido', 'jersey marrón', 'levanta la mano diciendo para', 'gesto serio'] },
    { id: 'av_06', img: 'assets/avatares/avatar_06.webp', nombre: 'Amina', rasgos: ['trenzas oscuras', 'pajaritos amarillos en la cabeza', 'expresión pensativa', 'sin gafas'] },
    { id: 'av_07', img: 'assets/avatares/avatar_07.webp', nombre: 'Clara', rasgos: ['pelo corto rizado pelirrojo', 'pecas', 'chaqueta rosa', 'apoya la barbilla en las manos'] },
    { id: 'av_08', img: 'assets/avatares/avatar_08.webp', nombre: 'Nadia', rasgos: ['pelo muy rizado en moño', 'pecas', 'pendientes dorados largos', 'auricular blanco'] },
    { id: 'av_09', img: 'assets/avatares/avatar_09.webp', nombre: 'Hugo', rasgos: ['pelo rizado pelirrojo', 'ojos verdes y pecas', 'camiseta verde', 'gran sonrisa'] },
    { id: 'av_10', img: 'assets/avatares/avatar_10.webp', nombre: 'Vera', rasgos: ['dos trenzas rubias', 'gafas redondas rosas', 'sudadera amarilla', 'ojos azules'] },
    { id: 'av_11', img: 'assets/avatares/avatar_11.webp', nombre: 'Abuelo Luis', rasgos: ['gorra azul marino', 'bigote blanco', 'camiseta de rayas azules', 'guiña un ojo'] },
    { id: 'av_12', img: 'assets/avatares/avatar_12.webp', nombre: 'Lía', rasgos: ['melena corta negra', 'lazo rojo de lunares', 'jersey naranja', 'saluda con la mano'] },
    { id: 'av_13', img: 'assets/avatares/avatar_13.webp', nombre: 'Leo', rasgos: ['pelo castaño de punta', 'auriculares azules al cuello', 'chaqueta morada', 'cara de sorpresa'] },
    { id: 'av_14', img: 'assets/avatares/avatar_14.webp', nombre: 'Elena', rasgos: ['pelo gris recogido en moño', 'bufanda verde', 'pendientes pequeños', 'sonrisa amable'] },
    { id: 'av_15', img: 'assets/avatares/avatar_15.webp', nombre: 'Marco', rasgos: ['pelo liso negro', 'gafas cuadradas negras', 'camiseta de rayas rojas', 'pensativo con la mano en la barbilla'] },
    { id: 'av_16', img: 'assets/avatares/avatar_16.webp', nombre: 'Sofía', rasgos: ['sombrero amarillo', 'pelo castaño ondulado', 'camiseta verde agua', 'hace el signo de la victoria'] }
  ];

  // ---------------- MÓDULO 1D: 20 GUÍAS DE LUGARES Y PERSONAS (036) ----------------
  const GUIAS_DESCRIBE = [
    // Lugares (10)
    { tipo: 'lugar', titulo: 'La biblioteca del colegio', icono: '📚', pasos: ['¿Dónde está y qué tiene alrededor?', '¿Qué ambiente se respira (silencio, calma, curiosidad)?', '¿Qué muebles, libros y colores ves allí?', '¿Qué te gusta hacer en ese lugar?'] },
    { tipo: 'lugar', titulo: 'El patio en la hora del recreo', icono: '⚽', pasos: ['¿Dónde está y cómo es de grande?', '¿Qué sonidos y ambiente hay?', '¿Qué zonas tiene (pista, bancos, árboles, fuente)?', '¿Cómo te sientes cuando sales al recreo?'] },
    { tipo: 'lugar', titulo: 'Tu habitación', icono: '🛏️', pasos: ['¿Cómo es de tamaño y qué luz entra?', '¿Qué ambiente tiene (ordenado, acogedor, tranquilo)?', '¿Qué muebles y objetos especiales hay?', '¿Cuál es tu rincón favorito y por qué?'] },
    { tipo: 'lugar', titulo: 'La ribera de un río en primavera', icono: '🌊', pasos: ['¿Dónde está el río y qué hay en sus orillas?', '¿Qué ambiente y sonidos escuchas?', '¿Qué plantas, piedras, puente o animales puedes ver?', '¿Qué te transmite pasear junto al agua?'] },
    { tipo: 'lugar', titulo: 'Una playa en verano', icono: '🏖️', pasos: ['¿Cómo es la arena, el mar y el cielo?', '¿Qué ambiente hay (olas, risas, calor)?', '¿Qué cosas suele llevar la gente a la playa?', '¿Te gusta más la playa o la montaña? ¿Por qué?'] },
    { tipo: 'lugar', titulo: 'La plaza de tu pueblo o ciudad', icono: '🏛️', pasos: ['¿Dónde está situada y qué edificios la rodean?', '¿Cómo cambia el ambiente por la mañana y por la tarde?', '¿Tiene bancos, árboles, fuente o tiendas?', '¿Qué recuerdos bonitos tienes allí?'] },
    { tipo: 'lugar', titulo: 'Una montaña nevada', icono: '🏔️', pasos: ['¿Dónde está y cómo es el paisaje alrededor?', '¿Qué temperatura y ambiente se nota?', '¿Qué elementos naturales ves (nieve, pinos, caminos)?', '¿Qué actividades te gustaría hacer allí?'] },
    { tipo: 'lugar', titulo: 'Una panadería por la mañana', icono: '🥐', pasos: ['¿Cómo es el local por dentro y por fuera?', '¿A qué huele y qué ambiente hay?', '¿Qué alimentos y muebles se ven en el mostrador?', '¿Qué te gusta comprar o comer allí?'] },
    { tipo: 'lugar', titulo: 'Un polideportivo o gimnasio', icono: '🏀', pasos: ['¿Cómo es el espacio y el suelo?', '¿Qué ambiente y sonidos hay durante un partido?', '¿Qué material deportivo se puede ver?', '¿Qué deporte disfrutas más allí?'] },
    { tipo: 'lugar', titulo: 'Un bosque en otoño', icono: '🍂', pasos: ['¿Cómo son los caminos y los árboles?', '¿Qué ambiente se respira entre las hojas?', '¿Qué colores, frutos o animales aparecen en otoño?', '¿Qué te hace sentir pasear por un bosque?'] },
    // Personas / personajes (10)
    { tipo: 'persona', titulo: 'Tu mejor amigo o amiga', icono: '🤝', pasos: ['¿Cómo es físicamente (pelo, ojos, estatura)?', '¿Cómo suele vestir o qué detalles lo distinguen?', '¿Cómo es su carácter (alegre, tranquilo, divertido)?', '¿Por qué te gusta pasar tiempo juntos?'] },
    { tipo: 'persona', titulo: 'Un abuelo o una abuela', icono: '👴', pasos: ['¿Cómo es su apariencia (pelo, sonrisa, manos)?', '¿Qué ropa, gafas o gestos tiene habitualmente?', '¿Cómo es su forma de hablar y de ser?', '¿Qué cosa especial has aprendido de esa persona?'] },
    { tipo: 'persona', titulo: 'Una maestra o un maestro', icono: '👩‍🏫', pasos: ['¿Cómo es físicamente y qué expresión suele tener?', '¿Qué gestos hace cuando explica algo en clase?', '¿Cómo es su carácter con el alumnado?', '¿Qué es lo que más valoras de su trabajo?'] },
    { tipo: 'persona', titulo: 'Un bombero o una bombera', icono: '🧑‍🚒', pasos: ['¿Cómo imaginas su aspecto físico y postura?', '¿Qué uniforme y herramientas lleva en su trabajo?', '¿Qué cualidades necesita tener (valentía, calma)?', '¿Qué te transmite esta profesión?'] },
    { tipo: 'persona', titulo: 'Una astronauta en el espacio', icono: '👩‍🚀', pasos: ['¿Cómo se ve dentro de su traje espacial?', '¿Qué accesorios lleva (casco, guantes, mochila)?', '¿Cómo crees que es su personalidad?', '¿Te gustaría viajar al espacio como ella?'] },
    { tipo: 'persona', titulo: 'Un cocinero o una cocinera', icono: '👨‍🍳', pasos: ['¿Cómo imaginas su rostro y expresión al cocinar?', '¿Qué ropa y utensilios lleva (gorro, delantal)?', '¿Qué carácter necesita en una cocina con prisa?', '¿Qué plato te gustaría que preparara?'] },
    { tipo: 'persona', titulo: 'Una veterinaria cuidando animales', icono: '🩺', pasos: ['¿Cómo es su postura cuando atiende a una mascota?', '¿Qué ropa y objetos utiliza en la clínica?', '¿Cómo es su trato (paciencia, cariño, atención)?', '¿Por qué es importante su trabajo?'] },
    { tipo: 'persona', titulo: 'Tu personaje de cuento favorito', icono: '📖', pasos: ['¿Cómo es físicamente ese personaje?', '¿Qué ropa o objeto mágico/especial lleva siempre?', '¿Cómo se comporta a lo largo de la historia?', '¿Por qué lo elegiste como favorito?'] },
    { tipo: 'persona', titulo: 'Un deportista que admires', icono: '🏅', pasos: ['¿Cómo es físicamente y qué deporte practica?', '¿Qué equipación usa para entrenar o competir?', '¿Qué valores demuestra (esfuerzo, compañerismo)?', '¿Qué te gustaría preguntarle si lo conocieras?'] },
    { tipo: 'persona', titulo: 'Un compañero misterioso de clase', icono: '🕵️', pasos: ['Describe su pelo, ojos y estatura sin decir su nombre.', 'Describe la ropa que lleva hoy o un accesorio.', 'Di dos cualidades positivas de su personalidad.', '¡Deja que el grupo adivine de quién hablas!'] }
  ];

  // ---------------- MÓDULO 2: 114 TARJETAS DE PALABRAS PROHIBIDAS (TABÚ) ----------------
  const TABU = {
    1: [
      // 18 tarjetas 1.er ciclo del Dossier
      { palabra: 'PERRO', prohibidas: ['ANIMAL', 'LADRAR', 'MASCOTA'], icono: '🐶', pista: 'Es un ser vivo de cuatro patas que vive con muchas familias.' },
      { palabra: 'COLEGIO', prohibidas: ['MAESTRO', 'ALUMNOS', 'ESTUDIAR'], icono: '🏫', pista: 'Es un edificio al que vas de lunes a viernes por la mañana.' },
      { palabra: 'PLÁTANO', prohibidas: ['FRUTA', 'AMARILLO', 'COMER'], icono: '🍌', pista: 'Es un alimento alargado al que le quitas la cáscara.' },
      { palabra: 'BICICLETA', prohibidas: ['RUEDAS', 'PEDALES', 'CASCO'], icono: '🚲', pista: 'Es un vehículo con manillar para pasear sin motor.' },
      { palabra: 'LLUVIA', prohibidas: ['AGUA', 'NUBES', 'PARAGUAS'], icono: '🌧️', pista: 'Cae del cielo en gotas cuando el día está gris.' },
      { palabra: 'GATO', prohibidas: ['BIGOTES', 'MAULLAR', 'RATÓN'], icono: '🐱', pista: 'Es un felino pequeño, suave y muy ágil que salta mucho.' },
      { palabra: 'MOCHILA', prohibidas: ['LIBROS', 'ESPALDA', 'COLEGIO'], icono: '🎒', pista: 'Tiene cremallera y asas para llevar tus cosas de un sitio a otro.' },
      { palabra: 'HELADO', prohibidas: ['FRÍO', 'VERANO', 'CUCURUCHO'], icono: '🍦', pista: 'Es un postre dulce que se derrite si hace mucho calor.' },
      { palabra: 'DENTISTA', prohibidas: ['DIENTES', 'BOCA', 'CLÍNICA'], icono: '🦷', pista: 'Es un profesional que revisa tu sonrisa y cuida tus muelas.' },
      { palabra: 'PLAYA', prohibidas: ['ARENA', 'MAR', 'TOALLA'], icono: '🏖️', pista: 'Es un lugar de la costa donde hay olas, conchas y sombrillas.' },
      { palabra: 'LLAVE', prohibidas: ['PUERTA', 'ABRIR', 'CERRADURA'], icono: '🔑', pista: 'Es un objeto pequeño de metal que guardas para entrar en casa.' },
      { palabra: 'FARMACIA', prohibidas: ['MEDICINAS', 'FARMACÉUTICO', 'COMPRAR'], icono: '💊', pista: 'Es una tienda con una cruz verde donde vas cuando estás enfermo.' },
      { palabra: 'BIBERÓN', prohibidas: ['BEBÉ', 'LECHE', 'TETINA'], icono: '🍼', pista: 'Es un botecito con tapa para dar de beber a los más pequeños.' },
      { palabra: 'BOMBERO', prohibidas: ['FUEGO', 'MANGUERA', 'INCENDIO'], icono: '🧑‍🚒', pista: 'Lleva casco, viaja en camión rojo y ayuda en emergencias.' },
      { palabra: 'CHOCOLATE', prohibidas: ['DULCE', 'CACAO', 'TABLETA'], icono: '🍫', pista: 'Es un alimento marrón que suele ir en onzas o en la merienda.' },
      { palabra: 'CAMA', prohibidas: ['DORMIR', 'ALMOHADA', 'SÁBANAS'], icono: '🛏️', pista: 'Es un mueble grande y blandito que está en tu dormitorio.' },
      { palabra: 'PELUQUERO', prohibidas: ['PELO', 'TIJERAS', 'CORTAR'], icono: '💇', pista: 'Usa peine y secador para cambiar el peinado de la gente.' },
      { palabra: 'TORTUGA', prohibidas: ['CAPARAZÓN', 'LENTA', 'REPTIL'], icono: '🐢', pista: 'Camina muy despacio y esconde la cabeza dentro de su casa.' },
      // 18 tarjetas nuevas Nivel 1 (ACS / 1.er ciclo)
      { palabra: 'LÁPIZ', prohibidas: ['ESCRIBIR', 'MADERA', 'BORRAR'], icono: '✏️', pista: 'Está en tu estuche, tiene punta gris y se afila con sacapuntas.' },
      { palabra: 'PELOTA', prohibidas: ['REDONDA', 'JUGAR', 'FÚTBOL'], icono: '⚽', pista: 'Es un juguete que bota y rueda por el suelo.' },
      { palabra: 'MANZANA', prohibidas: ['FRUTA', 'ROJA', 'COMER'], icono: '🍎', pista: 'Crece en un árbol, es crujiente y tiene semillas dentro.' },
      { palabra: 'AUTOBÚS', prohibidas: ['RUEDAS', 'CONDUCIR', 'VIAJAR'], icono: '🚌', pista: 'Es un vehículo muy grande con muchos asientos para llevar gente.' },
      { palabra: 'MÉDICO', prohibidas: ['HOSPITAL', 'ENFERMO', 'CURAR'], icono: '🩺', pista: 'Lleva bata blanca y escucha tu corazón cuando vas a consulta.' },
      { palabra: 'SOL', prohibidas: ['CALOR', 'CIELO', 'AMARILLO'], icono: '☀️', pista: 'Es la estrella gigante que ilumina la Tierra durante el día.' },
      { palabra: 'LIBRO', prohibidas: ['LEER', 'PÁGINAS', 'CUENTO'], icono: '📖', pista: 'Tiene portada, lomo y muchas hojas con historias o datos.' },
      { palabra: 'PARAGUAS', prohibidas: ['LLUVIA', 'MOJARSE', 'AGUA'], icono: '☂️', pista: 'Se abre con un botón y lo sujetas por el mango cuando hace mal tiempo.' },
      { palabra: 'RELOJ', prohibidas: ['HORA', 'TIEMPO', 'MINUTOS'], icono: '⏰', pista: 'Tiene números y agujas para saber cuándo toca hacer algo.' },
      { palabra: 'ZAPATO', prohibidas: ['PIE', 'CAMINAR', 'CORDONES'], icono: '👟', pista: 'Te lo pones por pares para protegerte al salir a la calle.' },
      { palabra: 'MESA', prohibidas: ['PATAS', 'COMER', 'SILLA'], icono: '🪑', pista: 'Es un mueble con superficie plana donde apoyas platos o cuadernos.' },
      { palabra: 'PEZ', prohibidas: ['AGUA', 'NADAR', 'MAR'], icono: '🐟', pista: 'Tiene escamas, aletas y respira por branquias.' },
      { palabra: 'PAN', prohibidas: ['HARINA', 'BOCADILLO', 'COMER'], icono: '🥖', pista: 'Se hornea en la panadería y tiene corteza crujiente y miga.' },
      { palabra: 'GUITARRA', prohibidas: ['MÚSICA', 'CUERDAS', 'TOCAR'], icono: '🎸', pista: 'Es un instrumento de madera con forma de ocho que suena al rasguear.' },
      { palabra: 'TREN', prohibidas: ['VÍAS', 'VAGONES', 'ESTACIÓN'], icono: '🚆', pista: 'Es un medio de transporte muy largo que circula sobre raíles.' },
      { palabra: 'TIJERAS', prohibidas: ['CORTAR', 'PAPEL', 'DEDOS'], icono: '✂️', pista: 'Herramienta del estuche con dos hojas metálicas que se abren y cierran.' },
      { palabra: 'NIEVE', prohibidas: ['FRÍO', 'BLANCA', 'INVIERNO'], icono: '❄️', pista: 'Cae en copos suaves en la montaña y sirve para hacer muñecos.' },
      { palabra: 'PARQUE', prohibidas: ['COLUMPIOS', 'JUGAR', 'ÁRBOLES'], icono: '🌳', pista: 'Es un lugar al aire libre con bancos, toboganes y caminos para pasear.' }
    ],
    2: [
      // 18 tarjetas 2.º ciclo del Dossier (corregidas sin erratas ni duplicados)
      { palabra: 'VOLCÁN', prohibidas: ['LAVA', 'ERUPCIÓN', 'MONTAÑA', 'FUEGO'], icono: '🌋', pista: 'Es una formación de la Tierra con un cráter en la cima.' },
      { palabra: 'BIBLIOTECA', prohibidas: ['LIBROS', 'LEER', 'SILENCIO', 'PRÉSTAMO'], icono: '📚', pista: 'Es un espacio público o escolar lleno de estanterías con historias.' },
      { palabra: 'DETECTIVE', prohibidas: ['PISTAS', 'INVESTIGAR', 'MISTERIO', 'POLICÍA'], icono: '🕵️', pista: 'Persona observadora que usa lupa para resolver casos difíciles.' },
      { palabra: 'BRÚJULA', prohibidas: ['NORTE', 'SUR', 'AGUJA', 'ORIENTACIÓN'], icono: '🧭', pista: 'Instrumento redondo que llevan los exploradores para no perderse.' },
      { palabra: 'ASTRONAUTA', prohibidas: ['ESPACIO', 'COHETE', 'LUNA', 'TRAJE'], icono: '👩‍🚀', pista: 'Persona que viaja fuera de la Tierra para estudiar el universo.' },
      { palabra: 'TERMÓMETRO', prohibidas: ['TEMPERATURA', 'GRADOS', 'FIEBRE', 'MERCURIO'], icono: '🌡️', pista: 'Aparato que indica si hace calor, frío o si estás malito.' },
      { palabra: 'ARQUITECTO', prohibidas: ['PLANOS', 'EDIFICIO', 'DISEÑAR', 'CONSTRUIR'], icono: '📐', pista: 'Profesional que dibuja y proyecta cómo serán las casas y puentes.' },
      { palabra: 'METAMORFOSIS', prohibidas: ['MARIPOSA', 'ORUGA', 'TRANSFORMACIÓN', 'CRISÁLIDA'], icono: '🦋', pista: 'Proceso natural por el que algunos insectos o ranas cambian de cuerpo.' },
      { palabra: 'HURACÁN', prohibidas: ['VIENTO', 'TORMENTA', 'CICLÓN', 'DESTRUCCIÓN'], icono: '🌀', pista: 'Fenómeno meteorológico gigante que gira con muchísima fuerza sobre el mar.' },
      { palabra: 'INVERNADERO', prohibidas: ['PLANTAS', 'CRISTAL', 'CULTIVAR', 'CALOR'], icono: '🌱', pista: 'Lugar cubierto y luminoso donde crecen flores y verduras protegidas.' },
      { palabra: 'ARQUEÓLOGO', prohibidas: ['EXCAVAR', 'FÓSILES', 'PASADO', 'RESTOS'], icono: '🏺', pista: 'Científico que busca objetos antiguos bajo tierra para conocer la historia.' },
      { palabra: 'RECICLAJE', prohibidas: ['BASURA', 'CONTENEDOR', 'REUTILIZAR', 'MEDIOAMBIENTE'], icono: '♻️', pista: 'Consiste en separar plástico, papel y vidrio para darles nueva vida.' },
      { palabra: 'LABERINTO', prohibidas: ['SALIDA', 'CAMINO', 'PASILLOS', 'PERDERSE'], icono: '🌀', pista: 'Recorrido lleno de curvas y paredes donde cuesta encontrar el final.' },
      { palabra: 'CÁMARA', prohibidas: ['FOTOGRAFÍA', 'FOTOS', 'OBJETIVO', 'RETRATAR'], icono: '📷', pista: 'Aparato con lente y botón que guarda recuerdos en imágenes.' },
      { palabra: 'ORQUESTA', prohibidas: ['MÚSICA', 'DIRECTOR', 'INSTRUMENTOS', 'CONCIERTO'], icono: '🎻', pista: 'Grupo numeroso de personas que tocan juntas violines, trompetas y tambores.' },
      { palabra: 'VOLUNTARIO', prohibidas: ['AYUDAR', 'SOLIDARIDAD', 'GRATIS', 'COLABORAR'], icono: '🤝', pista: 'Persona que dedica su tiempo libre a echar una mano sin cobrar.' },
      { palabra: 'SATÉLITE', prohibidas: ['ÓRBITA', 'ESPACIO', 'TIERRA', 'SEÑAL'], icono: '🛰️', pista: 'Objeto natural o artificial que da vueltas alrededor de un planeta.' },
      { palabra: 'IMÁN', prohibidas: ['METAL', 'ATRAER', 'HIERRO', 'PEGAR'], icono: '🧲', pista: 'Objeto con dos polos que sujeta papeles en la nevera sin pegamento.' },
      // 24 tarjetas nuevas Nivel 2 (3.º y 4.º EP)
      { palabra: 'DICCIONARIO', prohibidas: ['PALABRAS', 'SIGNIFICADO', 'ALFABÉTICO', 'LIBRO'], icono: '📕', pista: 'Se consulta en clase cuando no sabes qué quiere decir un término.' },
      { palabra: 'MICROSCOPIO', prohibidas: ['PEQUEÑO', 'LABORATORIO', 'LENTE', 'VER'], icono: '🔬', pista: 'Aparato científico que aumenta muchísimo cosas invisibles al ojo.' },
      { palabra: 'EXCURSIÓN', prohibidas: ['VIAJE', 'COLEGIO', 'AUTOBÚS', 'MOCHILA'], icono: '🥾', pista: 'Salida educativa de un día al campo, a un museo o a otra localidad.' },
      { palabra: 'PIRATA', prohibidas: ['BARCO', 'TESORO', 'PARCHE', 'MAR'], icono: '🏴‍☠️', pista: 'Personaje aventurero con sombrero que busca mapas secretos en islas.' },
      { palabra: 'FARO', prohibidas: ['LUZ', 'MAR', 'BARCOS', 'TORRE'], icono: '🗼', pista: 'Construcción muy alta en la costa que guía a los navegantes de noche.' },
      { palabra: 'CALENDARIO', prohibidas: ['DÍAS', 'MESES', 'AÑO', 'FECHAS'], icono: '📅', pista: 'Sirve para ver cuándo es tu cumpleaños o qué festivo cae en viernes.' },
      { palabra: 'SEMÁFORO', prohibidas: ['ROJO', 'VERDE', 'COCHES', 'CRUZAR'], icono: '🚦', pista: 'Poste en la calle con luces de colores que ordena el tráfico.' },
      { palabra: 'ACUARIO', prohibidas: ['PECES', 'AGUA', 'CRISTAL', 'MAR'], icono: '🐠', pista: 'Lugar con grandes tanques transparentes donde nadan animales marinos.' },
      { palabra: 'MUSEO', prohibidas: ['CUADROS', 'ARTE', 'HISTORIA', 'VISITAR'], icono: '🖼️', pista: 'Edificio con salas donde se exponen esculturas, pinturas o dinosaurios.' },
      { palabra: 'SUBMARINO', prohibidas: ['MAR', 'AGUA', 'DEBAJO', 'BARCO'], icono: '🤿', pista: 'Vehículo cerrado que se sumerge en las profundidades del océano.' },
      { palabra: 'RECETA', prohibidas: ['COCINAR', 'INGREDIENTES', 'COMIDA', 'PASOS'], icono: '🥗', pista: 'Texto con instrucciones ordenadas para preparar un plato rico.' },
      { palabra: 'TELESCOPIO', prohibidas: ['ESTRELLAS', 'CIELO', 'PLANETAS', 'MIRAR'], icono: '🔭', pista: 'Tubo óptico sobre patas para observar la Luna de noche.' },
      { palabra: 'MAPA', prohibidas: ['PAÍSES', 'CIUDADES', 'CAMINO', 'TIERRA'], icono: '🗺️', pista: 'Dibujo plano que representa ríos, montañas y carreteras de un territorio.' },
      { palabra: 'TEATRO', prohibidas: ['ACTORES', 'ESCENARIO', 'OBRA', 'PÚBLICO'], icono: '🎭', pista: 'Lugar con butacas y telón donde se representan historias en directo.' },
      { palabra: 'PERIÓDICO', prohibidas: ['NOTICIAS', 'LEER', 'PAPEL', 'PERIODISTA'], icono: '📰', pista: 'Publicación con titulares y fotos que cuenta lo que pasa cada día.' },
      { palabra: 'PUENTE', prohibidas: ['RÍO', 'CRUZAR', 'AGUA', 'CARRETERA'], icono: '🌉', pista: 'Construcción de piedra o metal que une dos orillas separadas.' },
      { palabra: 'HUERTO', prohibidas: ['VERDURAS', 'PLANTAR', 'TIERRA', 'REGAR'], icono: '🥕', pista: 'Terreno pequeño en el cole o el pueblo donde crecen tomates y lechugas.' },
      { palabra: 'CASTILLO', prohibidas: ['REY', 'TORRES', 'MEDIEVAL', 'MURALLA'], icono: '🏰', pista: 'Fortaleza antigua de piedra con almenas y puente levadizo.' },
      { palabra: 'CONCIERTO', prohibidas: ['MÚSICA', 'CANTAR', 'ESCENARIO', 'PÚBLICO'], icono: '🎤', pista: 'Espectáculo en vivo donde un grupo interpreta sus canciones.' },
      { palabra: 'RELÁMPAGO', prohibidas: ['TORMENTA', 'LUZ', 'TRUENO', 'RAYO'], icono: '⚡', pista: 'Resplandor muy rápido que ilumina el cielo nublado antes del estruendo.' },
      { palabra: 'ESQUELETO', prohibidas: ['HUESOS', 'CUERPO', 'CRÁNEO', 'COSTILLAS'], icono: '🦴', pista: 'Armazón duro que sostiene por dentro a los seres humanos y vertebrados.' },
      { palabra: 'PLANETA', prohibidas: ['TIERRA', 'SOL', 'ESPACIO', 'GIRAR'], icono: '🪐', pista: 'Cuerpo celeste redondo como Marte, Júpiter o Saturno.' },
      { palabra: 'LIBRERÍA', prohibidas: ['LIBROS', 'COMPRAR', 'TIENDA', 'CUENTOS'], icono: '🏪', pista: 'Comercio donde venden novelas, cómics, cuadernos y material escolar.' },
      { palabra: 'FÓSIL', prohibidas: ['DINOSAURIO', 'PIEDRA', 'ANTIGUO', 'HUESOS'], icono: '🐚', pista: 'Huella o resto de un ser vivo de hace millones de años conservado en roca.' }
    ],
    3: [
      // 18 tarjetas 3.er ciclo del Dossier
      { palabra: 'DEMOCRACIA', prohibidas: ['VOTAR', 'ELECCIONES', 'GOBIERNO', 'CIUDADANOS', 'LIBERTAD'], icono: '🗳️', pista: 'Sistema en el que todas las personas participan para tomar decisiones.' },
      { palabra: 'NOSTALGIA', prohibidas: ['PASADO', 'RECUERDOS', 'ECHAR DE MENOS', 'TRISTEZA', 'AÑORAR'], icono: '🕰️', pista: 'Sentimiento mezcla de cariño y pena al pensar en algo que ya pasó.' },
      { palabra: 'CONTAMINACIÓN', prohibidas: ['BASURA', 'POLUCIÓN', 'HUMO', 'MEDIOAMBIENTE', 'RESIDUOS'], icono: '🏭', pista: 'Suciedad que daña el aire, los ríos o el suelo del planeta.' },
      { palabra: 'GRAVEDAD', prohibidas: ['PESO', 'CAER', 'TIERRA', 'FUERZA', 'ATRACCIÓN'], icono: '🍎', pista: 'Fenómeno físico invisible que hace que no salgamos flotando.' },
      { palabra: 'RESPONSABILIDAD', prohibidas: ['OBLIGACIÓN', 'CUMPLIR', 'DEBER', 'CONSECUENCIAS', 'COMPROMISO'], icono: '✅', pista: 'Cualidad de quien hace bien sus tareas y responde por sus actos.' },
      { palabra: 'EMPATÍA', prohibidas: ['PONERSE EN EL LUGAR', 'SENTIMIENTOS', 'COMPRENDER', 'OTROS', 'EMOCIONES'], icono: '💛', pista: 'Capacidad de notar cómo lo está pasando un compañero y acompañarlo.' },
      { palabra: 'PREJUICIO', prohibidas: ['JUZGAR', 'OPINIÓN', 'APARIENCIA', 'ESTEREOTIPO', 'DISCRIMINAR'], icono: '⚖️', pista: 'Idea previa que alguien se forma sobre otra persona sin conocerla.' },
      { palabra: 'BIODIVERSIDAD', prohibidas: ['ESPECIES', 'ANIMALES', 'PLANTAS', 'VARIEDAD', 'ECOSISTEMA'], icono: '🌿', pista: 'Riqueza y gran cantidad de seres vivos distintos en la naturaleza.' },
      { palabra: 'PERSUADIR', prohibidas: ['CONVENCER', 'ARGUMENTOS', 'OPINIÓN', 'INFLUIR', 'RAZONES'], icono: '💬', pista: 'Verbo que significa lograr que alguien cambie de idea hablando bien.' },
      { palabra: 'FRUSTRACIÓN', prohibidas: ['ENFADO', 'OBJETIVO', 'CONSEGUIR', 'IMPOTENCIA', 'DECEPCIÓN'], icono: '😤', pista: 'Emoción difícil cuando intentas algo muchas veces y no te sale.' },
      { palabra: 'JUSTICIA', prohibidas: ['LEY', 'JUEZ', 'IGUALDAD', 'DERECHOS', 'INJUSTICIA'], icono: '⚖️', pista: 'Valor que busca repartir y tratar a cada persona como corresponde.' },
      { palabra: 'SOSTENIBILIDAD', prohibidas: ['RECURSOS', 'FUTURO', 'PLANETA', 'MEDIOAMBIENTE', 'CONSUMO'], icono: '🌍', pista: 'Forma de vivir cuidando la naturaleza para que dure muchas generaciones.' },
      { palabra: 'INFLACIÓN', prohibidas: ['PRECIOS', 'SUBIR', 'DINERO', 'ECONOMÍA', 'COMPRAR'], icono: '📈', pista: 'Cuando las cosas en las tiendas cuestan cada vez más euros.' },
      { palabra: 'INDEPENDENCIA', prohibidas: ['AUTONOMÍA', 'AYUDA', 'SOLO', 'LIBERTAD', 'DECIDIR'], icono: '🦅', pista: 'Capacidad de valerse por uno mismo sin depender siempre de otros.' },
      { palabra: 'HIPÓTESIS', prohibidas: ['EXPERIMENTO', 'CIENCIA', 'SUPOSICIÓN', 'COMPROBAR', 'TEORÍA'], icono: '🧪', pista: 'Idea inicial que propone un investigador antes de probar si es cierta.' },
      { palabra: 'EVOLUCIÓN', prohibidas: ['CAMBIO', 'TIEMPO', 'ESPECIES', 'DESARROLLO', 'ADAPTACIÓN'], icono: '🦎', pista: 'Transformación lenta de los seres vivos a lo largo de millones de años.' },
      { palabra: 'DISCRIMINACIÓN', prohibidas: ['TRATO', 'DIFERENCIA', 'RECHAZO', 'IGUALDAD', 'EXCLUSIÓN'], icono: '🚫', pista: 'Dejar de lado a alguien injustamente por ser diferente.' },
      { palabra: 'CREATIVIDAD', prohibidas: ['IMAGINACIÓN', 'IDEAS', 'INVENTAR', 'ORIGINAL', 'CREAR'], icono: '🎨', pista: 'Capacidad de encontrar soluciones nuevas y artísticas a un reto.' },
      // 18 tarjetas nuevas Nivel 3 (ampliación 4.º EP)
      { palabra: 'SOLIDARIDAD', prohibidas: ['AYUDAR', 'COMPARTIR', 'OTROS', 'GENEROSIDAD', 'APOYO'], icono: '🤲', pista: 'Unirse para echar una mano a quienes pasan un mal momento.' },
      { palabra: 'COOPERACIÓN', prohibidas: ['EQUIPO', 'JUNTOS', 'COLABORAR', 'TRABAJO', 'AYUDA'], icono: '🧩', pista: 'Unir esfuerzos entre varias personas para lograr una meta común.' },
      { palabra: 'CURIOSIDAD', prohibidas: ['PREGUNTAR', 'SABER', 'DESCUBRIR', 'INTERÉS', 'APRENDER'], icono: '🔎', pista: 'Ganas enormes de explorar cómo funcionan las cosas del mundo.' },
      { palabra: 'VALENTÍA', prohibidas: ['MIEDO', 'CORAJE', 'ATREVERSE', 'HÉROE', 'FUERZA'], icono: '🦁', pista: 'Actitud de afrontar una situación difícil aunque te tiemblen las piernas.' },
      { palabra: 'PACIENCIA', prohibidas: ['ESPERAR', 'CALMA', 'TIEMPO', 'TRANQUILO', 'PRISA'], icono: '⏳', pista: 'Saber aguardar sin enfadarte cuando algo tarda en llegar.' },
      { palabra: 'TRADICIÓN', prohibidas: ['COSTUMBRE', 'FIESTA', 'PASADO', 'PUEBLO', 'GENERACIÓN'], icono: '🥁', pista: 'Celebración o hábito antiguo que pasa de abuelos a nietos.' },
      { palabra: 'ECOSISTEMA', prohibidas: ['NATURALEZA', 'ANIMALES', 'PLANTAS', 'BOSQUE', 'VIDA'], icono: '🏞️', pista: 'Conjunto formado por un lugar natural y los seres que habitan en él.' },
      { palabra: 'ENERGÍA', prohibidas: ['LUZ', 'ELECTRICIDAD', 'SOL', 'FUERZA', 'MOVIMIENTO'], icono: '⚡', pista: 'Lo que permite que funcionen las máquinas, las bombillas y nuestro cuerpo.' },
      { palabra: 'INVENTO', prohibidas: ['CREAR', 'NUEVO', 'MÁQUINA', 'IDEA', 'CIENTÍFICO'], icono: '💡', pista: 'Objeto o solución que antes no existía y mejora la vida de la gente.' },
      { palabra: 'RESPETO', prohibidas: ['EDUCACIÓN', 'TRATAR', 'NORMAS', 'ESCUCHAR', 'OPINIÓN'], icono: '🙏', pista: 'Actitud amable y considerada hacia las personas, animales y cosas.' },
      { palabra: 'AMISTAD', prohibidas: ['AMIGO', 'CARIÑO', 'JUGAR', 'CONFIANZA', 'COMPAÑERO'], icono: '💞', pista: 'Vínculo especial entre dos personas que se aprecian y se apoyan.' },
      { palabra: 'MISTERIO', prohibidas: ['SECRETO', 'ENIGMA', 'OCULTO', 'DESCUBRIR', 'DETECTIVE'], icono: '❓', pista: 'Algo extraño y sin explicación clara que despierta intriga.' },
      { palabra: 'AVENTURA', prohibidas: ['VIAJE', 'EMOCIÓN', 'EXPLORAR', 'PELIGRO', 'HISTORIA'], icono: '🧭', pista: 'Experiencia sorprendente fuera de la rutina llena de descubrimientos.' },
      { palabra: 'IGUALDAD', prohibidas: ['MISMOS', 'DERECHOS', 'JUSTO', 'DIFERENTE', 'TRATO'], icono: '🟰', pista: 'Principio por el que todas las personas merecen las mismas oportunidades.' },
      { palabra: 'TECNOLOGÍA', prohibidas: ['ORDENADOR', 'MÓVIL', 'INTERNET', 'MÁQUINAS', 'DIGITAL'], icono: '💻', pista: 'Conjunto de herramientas modernas que facilitan comunicarse y trabajar.' },
      { palabra: 'LIDERAZGO', prohibidas: ['JEFE', 'GUIAR', 'GRUPO', 'DIRIGIR', 'EQUIPO'], icono: '🚩', pista: 'Habilidad de organizar y animar a varias personas para avanzar juntas.' },
      { palabra: 'HONESTIDAD', prohibidas: ['VERDAD', 'MENTIR', 'SINCERO', 'CONFIANZA', 'ENGAÑAR'], icono: '🌟', pista: 'Decir las cosas como ocurrieron realmente aunque cueste reconocer un error.' },
      { palabra: 'COMPROMISO', prohibidas: ['PROMESA', 'CUMPLIR', 'PALABRA', 'ACUERDO', 'OBLIGACIÓN'], icono: '✍️', pista: 'Decisión firme de mantener lo que has acordado con alguien.' }
    ]
  };

  // ---------------- MÓDULO 3: 6 DADOS STORY CUBES (36 CARAS ILUSTRADAS) ----------------
  const DADOS = [
    {
      id: 'd1', nombre: 'Vida y emociones', color: '#F97316', bg: '#FFF7ED',
      caras: [
        { img: 'assets/dados/dado_1_1.webp', texto: 'Familia paseando' },
        { img: 'assets/dados/dado_1_2.webp', texto: 'Niño llorando' },
        { img: 'assets/dados/dado_1_3.webp', texto: 'Coche rojo' },
        { img: 'assets/dados/dado_1_4.webp', texto: 'Muñeca de trapo' },
        { img: 'assets/dados/dado_1_5.webp', texto: 'Hospital' },
        { img: 'assets/dados/dado_1_6.webp', texto: 'Ambulancia' }
      ]
    },
    {
      id: 'd2', nombre: 'Colegio y amigos', color: '#9333EA', bg: '#FAF5FF',
      caras: [
        { img: 'assets/dados/dado_2_1.webp', texto: 'Flor dibujada' },
        { img: 'assets/dados/dado_2_2.webp', texto: 'Chocolate feliz' },
        { img: 'assets/dados/dado_2_3.webp', texto: 'Pelota de colores' },
        { img: 'assets/dados/dado_2_4.webp', texto: 'Autobús escolar' },
        { img: 'assets/dados/dado_2_5.webp', texto: 'Trabajo en equipo' },
        { img: 'assets/dados/dado_2_6.webp', texto: 'El colegio' }
      ]
    },
    {
      id: 'd3', nombre: 'Verano y personas', color: '#2563EB', bg: '#EFF6FF',
      caras: [
        { img: 'assets/dados/dado_3_1.webp', texto: 'Día de playa' },
        { img: 'assets/dados/dado_3_2.webp', texto: 'Medusa rosa' },
        { img: 'assets/dados/dado_3_3.webp', texto: 'Socorrista' },
        { img: 'assets/dados/dado_3_4.webp', texto: 'Niña en silla de ruedas' },
        { img: 'assets/dados/dado_3_5.webp', texto: 'Abuela sonriente' },
        { img: 'assets/dados/dado_3_6.webp', texto: 'Bocadillo gigante' }
      ]
    },
    {
      id: 'd4', nombre: 'Naturaleza y sorpresas', color: '#EA580C', bg: '#FFF1F2',
      caras: [
        { img: 'assets/dados/dado_4_1.webp', texto: 'Niña con una idea' },
        { img: 'assets/dados/dado_4_2.webp', texto: 'Árbol frondoso' },
        { img: 'assets/dados/dado_4_3.webp', texto: 'Perrito peludo' },
        { img: 'assets/dados/dado_4_4.webp', texto: 'Tormenta con rayos' },
        { img: 'assets/dados/dado_4_5.webp', texto: 'Perrito caliente' },
        { img: 'assets/dados/dado_4_6.webp', texto: '¡Qué asco / susto!' }
      ]
    },
    {
      id: 'd5', nombre: 'Lugares de aventura', color: '#0D9488', bg: '#F0FDFA',
      caras: [
        { img: 'assets/dados/dado_5_1.webp', texto: 'Castillo en la colina' },
        { img: 'assets/dados/dado_5_2.webp', texto: 'Cohete espacial' },
        { img: 'assets/dados/dado_5_3.webp', texto: 'Montaña nevada' },
        { img: 'assets/dados/dado_5_4.webp', texto: 'Isla del tesoro' },
        { img: 'assets/dados/dado_5_5.webp', texto: 'Biblioteca acogedora' },
        { img: 'assets/dados/dado_5_6.webp', texto: 'Autobús de excursión' }
      ]
    },
    {
      id: 'd6', nombre: 'Objetos y magia', color: '#B45309', bg: '#FFFBEB',
      caras: [
        { img: 'assets/dados/dado_6_1.webp', texto: 'Llave dorada antigua' },
        { img: 'assets/dados/dado_6_2.webp', texto: 'Lupa de detective' },
        { img: 'assets/dados/dado_6_3.webp', texto: 'Linterna encendida' },
        { img: 'assets/dados/dado_6_4.webp', texto: 'Cofre del tesoro' },
        { img: 'assets/dados/dado_6_5.webp', texto: 'Mochila roja' },
        { img: 'assets/dados/dado_6_6.webp', texto: 'Dragón simpático' }
      ]
    }
  ];

  const GIROS_HISTORIA = [
    '🌙 Todo ocurre durante una noche de verano.',
    '✨ Uno de los objetos cobra vida y empieza a hablar.',
    '😂 La historia tiene que acabar con algo muy divertido.',
    '🔍 Hay un pequeño misterio que los personajes resuelven juntos.',
    '🤝 Solo logran solucionarlo trabajando en equipo.',
    '⏰ Empieza diciendo: «Aquel viernes en Alhama pasó algo increíble...»',
    '🗣️ Incluye al menos una frase dicha por uno de los personajes.',
    '🚀 La historia sucede dentro de 50 años, en el futuro.',
    '🌧️ De repente empieza a llover y cambian todos los planes.',
    '🎁 Al final alguien descubre un secreto positivo o una sorpresa.',
    '🎤 Cuéntala como si tú fueras el protagonista (en primera persona).',
    '🐢 Uno de los personajes va muy despacio, pero resulta clave.',
    '📻 Cuéntala como si fuera una noticia en la radio del colegio.',
    '💛 Incluye cómo se sienten los personajes al principio y al final.',
    '🔄 Cambia el final clásico por uno totalmente inesperado.',
    '🗺️ Los personajes encuentran un mapa dibujado en un papel viejo.',
    '🐾 Un animal pequeño ayuda a resolver el problema principal.',
    '⏱️ ¡Reto exprés! Intenta contar la historia completa en menos de 1 minuto.',
    '🌈 Usa estos 3 conectores: «Primero...», «De repente...» y «Por suerte...».',
    '🎭 Ponle un título creativo a tu historia antes de empezar a contarla.'
  ];

  // ---------------- BANCOS DE ANDAMIAJE DUA / TEL / ÁLEX ----------------
  const AYUDAS = {
    escenas: {
      titulo: 'Guion para describir una imagen',
      pasos: [
        '1. ¿Dónde están? → «En esta imagen se ve... / Están en...»',
        '2. ¿Quién aparece y qué hace? → «A la izquierda hay... / En el centro...»',
        '3. ¿Cómo se sienten o qué pasará? → «Parecen... porque...»'
      ],
      conectores: ['En primer plano', 'Al fondo', 'A la izquierda', 'A la derecha', 'Primero', 'Después', 'Creo que', 'Porque']
    },
    objetos: {
      titulo: 'Guion en 3 pasos (sin decir el nombre)',
      pasos: [
        '1. ¿Qué es? → «Es un objeto / una herramienta / un aparato de...»',
        '2. ¿Para qué sirve? → «Sirve para...»',
        '3. ¿Cómo es y cómo se utiliza? → «Tiene forma de..., es de color... y se usa...»'
      ],
      conectores: ['Es un objeto de...', 'Está hecho de...', 'Sirve para...', 'Se encuentra en...', 'Se utiliza con...', 'Tiene...']
    },
    avatares: {
      titulo: 'Guion para describir a un personaje',
      pasos: [
        '1. Pelo → «Tiene el pelo corto / largo, liso / rizado, de color...»',
        '2. Cara y complementos → «Lleva gafas / gorra / lazo / auriculares / bigote...»',
        '3. Ropa y gesto → «Viste de color... y está sonriendo / saludando / sorprendido...»'
      ],
      conectores: ['Tiene el pelo...', 'Lleva...', 'No lleva...', 'Su camiseta es...', 'Tiene expresión de...', 'Está haciendo...']
    },
    tabu: {
      titulo: 'Trucos para explicar sin decir palabras prohibidas',
      pasos: [
        '1. Di de qué grupo es → «Es un animal / lugar / objeto / profesión / sentimiento...»',
        '2. Explica para qué sirve o dónde está → «Lo ves en... / Se usa cuando...»',
        '3. Pon un ejemplo o contrario → «Es lo contrario de... / Es parecido a...»'
      ],
      conectores: ['Es un tipo de...', 'Sirve para...', 'Suele estar en...', 'Es parecido a...', 'Lo contrario de...', 'Por ejemplo...']
    },
    dados: {
      titulo: 'Esquema de historia en 3 pasos',
      pasos: [
        '1. AL PRINCIPIO (¿Quién y dónde?) → «Había una vez... en...»',
        '2. DESPUÉS (¿Qué ocurre?) → «De repente... entonces...»',
        '3. AL FINAL (¿Cómo acaba?) → «Por suerte... y al final...»'
      ],
      conectores: ['Había una vez', 'Un día', 'De repente', 'Entonces', 'Después', 'Pero', 'Por suerte', 'Al final']
    }
  };

  return {
    ESCENAS,
    RETOS_ESCENAS,
    OBJETOS,
    AVATARES,
    GUIAS_DESCRIBE,
    TABU,
    DADOS,
    GIROS_HISTORIA,
    AYUDAS
  };
})();
