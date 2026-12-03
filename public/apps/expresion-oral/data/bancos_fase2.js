/* ==========================================================================
   Taller de Expresión Oral · Bancos Fase 2 (Módulos 4, 5 y 6)
   Módulo 4: ¿Qué tengo en la cabeza? (90 tarjetas · 84 ilustradas)
   Módulo 5: Role-play (20×20 = 400) · Retos (48) · Argumenta/Entrevista/Debate (54)
   Módulo 6: Trabalenguas (20) · Adivinanzas (24) · Poemas (12) · Cuenta (18)
   ========================================================================== */

(() => {
  'use strict';

  const B = window.BANCOS_ORAL;
  if (!B) return;

  // ---------------- MÓDULO 4: ¿QUÉ TENGO EN LA CABEZA? ----------------
  const CABEZA_ANIMALES = [
    { id: 'an_01', nombre: 'Pato', img: 'assets/cabeza/animal_01.webp', pistas: ['Tiene plumas y pico', 'Nada en el agua y puede volar'] },
    { id: 'an_02', nombre: 'Vaca', img: 'assets/cabeza/animal_02.webp', pistas: ['Vive en la granja y tiene manchas', 'Nos da leche y come hierba'] },
    { id: 'an_03', nombre: 'Cerdo', img: 'assets/cabeza/animal_03.webp', pistas: ['Es de color rosa y vive en la granja', 'Tiene hocico redondo y cola rizada'] },
    { id: 'an_04', nombre: 'Conejo', img: 'assets/cabeza/animal_04.webp', pistas: ['Tiene orejas muy largas y pelo suave', 'Da saltos y le encantan las zanahorias'] },
    { id: 'an_05', nombre: 'Perro', img: 'assets/cabeza/animal_05.webp', pistas: ['Es una mascota muy fiel de cuatro patas', 'Ladra y mueve la cola cuando está contento'] },
    { id: 'an_06', nombre: 'Caballo', img: 'assets/cabeza/animal_06.webp', pistas: ['Es grande, corre muy rápido y tiene crin', 'Vive en el campo o en establos'] },
    { id: 'an_07', nombre: 'Gato', img: 'assets/cabeza/animal_07.webp', pistas: ['Tiene bigotes, garras y salta muy bien', 'Maúlla y le gusta dormir al sol'] },
    { id: 'an_08', nombre: 'Ratón', img: 'assets/cabeza/animal_08.webp', pistas: ['Es muy pequeño con orejas redondas y cola larga', 'En los cuentos le encanta el queso'] },
    { id: 'an_09', nombre: 'Serpiente', img: 'assets/cabeza/animal_09.webp', pistas: ['Es un reptil largo que no tiene patas', 'Se arrastra por el suelo y saca la lengua'] },
    { id: 'an_10', nombre: 'Camaleón', img: 'assets/cabeza/animal_10.webp', pistas: ['Es un reptil que vive en las ramas', 'Puede cambiar de color para camuflarse'] },
    { id: 'an_11', nombre: 'Abeja', img: 'assets/cabeza/animal_11.webp', pistas: ['Es un insecto volador amarillo y negro', 'Visita las flores y fabrica miel'] },
    { id: 'an_12', nombre: 'Loro', img: 'assets/cabeza/animal_12.webp', pistas: ['Es un ave tropical de colores muy vivos', 'Puede imitar sonidos y palabras'] },
    { id: 'an_13', nombre: 'Perezoso', img: 'assets/cabeza/animal_13.webp', pistas: ['Se cuelga boca abajo de las ramas de los árboles', 'Se mueve muy, muy despacio'] },
    { id: 'an_14', nombre: 'Erizo', img: 'assets/cabeza/animal_14.webp', pistas: ['Es pequeño y tiene el cuerpo cubierto de púas', 'Cuando tiene miedo se hace una bolita'] },
    { id: 'an_15', nombre: 'Rana', img: 'assets/cabeza/animal_15.webp', pistas: ['Es verde, da grandes saltos y vive cerca del agua', 'Canta croac en charcas y ríos'] },
    { id: 'an_16', nombre: 'Foca', img: 'assets/cabeza/animal_16.webp', pistas: ['Es un animal marino con aletas y bigotes', 'Nada genial en aguas frías y aplaude'] }
  ];

  const CABEZA_PROFESIONES = [
    { id: 'pr_01', nombre: 'Bombero o bombera', img: 'assets/cabeza/prof_01.webp', pistas: ['Lleva casco y traje resistente', 'Apaga incendios y rescata en emergencias'] },
    { id: 'pr_02', nombre: 'Astronauta', img: 'assets/cabeza/prof_02.webp', pistas: ['Lleva traje espacial y casco cerrado', 'Viaja en cohete fuera de la Tierra'] },
    { id: 'pr_03', nombre: 'Cocinero o cocinera', img: 'assets/cabeza/prof_03.webp', pistas: ['Lleva gorro blanco y delantal', 'Prepara comidas ricas en un restaurante'] },
    { id: 'pr_04', nombre: 'Veterinario o veterinaria', img: 'assets/cabeza/prof_04.webp', pistas: ['Usa fonendoscopio y cuida la salud', 'Atiende a perros, gatos y otros animales'] },
    { id: 'pr_05', nombre: 'Maestra o maestro', img: 'assets/cabeza/prof_05.webp', pistas: ['Trabaja en un colegio con niños y niñas', 'Usa libros, pizarra y ayuda a aprender'] },
    { id: 'pr_06', nombre: 'Jardinero o jardinera', img: 'assets/cabeza/prof_06.webp', pistas: ['Trabaja al aire libre con plantas y tierra', 'Usa regadera, macetas y sombrero'] },
    { id: 'pr_07', nombre: 'Médico o médica', icono: '🩺', pistas: ['Trabaja en un centro de salud u hospital', 'Cura a las personas cuando están enfermas'] },
    { id: 'pr_08', nombre: 'Deportista', icono: '🏅', pistas: ['Entrena todos los días y lleva equipación', 'Participa en partidos o competiciones'] },
    { id: 'pr_09', nombre: 'Músico o cantante', icono: '🎸', pistas: ['Trabaja con melodías, ritmo o instrumentos', 'Actúa en conciertos y escenarios'] },
    { id: 'pr_10', nombre: 'Policía', icono: '👮', pistas: ['Lleva uniforme y ayuda a la seguridad en la calle', 'Dirige el tráfico y protege a las personas'] },
    { id: 'pr_11', nombre: 'Dentista', icono: '🦷', pistas: ['Trabaja en una clínica con mascarilla y luz', 'Cuida las muelas y enseña a cepillarse bien'] },
    { id: 'pr_12', nombre: 'Bibliotecario o bibliotecaria', icono: '📚', pistas: ['Trabaja rodeado de estanterías y cuentos', 'Recomienda lecturas y presta libros'] }
  ];

  const CABEZA_LUGARES = [
    { id: 'lu_01', nombre: 'Biblioteca escolar', img: 'assets/escenas/escena_new_01.webp', pistas: ['Está en el colegio o en el pueblo', 'Hay estanterías llenas de libros y calma'] },
    { id: 'lu_02', nombre: 'Río y puente', img: 'assets/escenas/escena_new_02.webp', pistas: ['Es un lugar natural al aire libre', 'Corre el agua y viven patos y peces'] },
    { id: 'lu_03', nombre: 'Mercado de frutas', img: 'assets/escenas/escena_new_03.webp', pistas: ['Es un sitio para comprar alimentos', 'Hay cajas de manzanas, naranjas y báscula'] },
    { id: 'lu_04', nombre: 'Patio del colegio', img: 'assets/escenas/escena_new_04.webp', pistas: ['Salimos aquí a la hora del recreo', 'Jugamos al balón, a la comba y almorzamos'] },
    { id: 'lu_05', nombre: 'Huerto escolar', img: 'assets/escenas/escena_new_06.webp', pistas: ['Hay tierra, regaderas y plantas', 'Se cultivan tomates, lechugas y flores'] },
    { id: 'lu_06', nombre: 'Parque con columpios', img: 'assets/escenas/escena_dos_01.webp', pistas: ['Es un sitio de ocio al aire libre', 'Tiene tobogán, columpios y rayuela'] },
    { id: 'lu_07', nombre: 'Playa', img: 'assets/escenas/escena_dos_03.webp', pistas: ['Está en la costa y hace calor en verano', 'Tiene arena, agua salada y palmeras o sombrillas'] },
    { id: 'lu_08', nombre: 'Lago tranquilo', img: 'assets/escenas/escena_dos_04.webp', pistas: ['Es una gran extensión de agua dulce', 'Está rodeado de naturaleza y montañas'] },
    { id: 'lu_09', nombre: 'Granja', img: 'assets/escenas/escena_dos_07.webp', pistas: ['Está en el campo y tiene un establo', 'Viven vacas, caballos y gallinas'] },
    { id: 'lu_10', nombre: 'Feria', img: 'assets/escenas/escena_dos_08.webp', pistas: ['Se monta en fiestas con luces y música', 'Tiene noria, tiovivo y puestos'] },
    { id: 'lu_11', nombre: 'Piscina de bolas', img: 'assets/escenas/escena_dos_10.webp', pistas: ['Es una zona de juegos infantil', 'Está llena de bolitas de colores para saltar'] },
    { id: 'lu_12', nombre: 'Castillo hinchable', img: 'assets/escenas/escena_dos_11.webp', pistas: ['Se infla con aire para fiestas', 'Los niños saltan y bajan por toboganes blandos'] },
    { id: 'lu_13', nombre: 'Hospital', img: 'assets/escenas/escena_dos_13.webp', pistas: ['Es un edificio grande con una cruz roja', 'Allí trabajan médicos y enfermeras'] },
    { id: 'lu_14', nombre: 'Zona de acampada', img: 'assets/escenas/escena_034_27.webp', pistas: ['Se duerme en tienda de campaña', 'Está en el campo y se hace picnic'] }
  ];

  const CABEZA_PREGUNTAS = {
    animales: [
      '🐾 ¿Tiene cuatro patas?',
      '🪽 ¿Puede volar o tiene alas?',
      '🌊 ¿Vive en el agua o cerca de ella?',
      '🏠 ¿Puede ser una mascota o vivir en una granja?',
      '📏 ¿Es más grande que una mochila del colegio?',
      '🎨 ¿Tiene pelo, plumas o escamas?',
      '🥕 ¿Come plantas o come otros animales?'
    ],
    profesiones: [
      '🧥 ¿Lleva uniforme o ropa especial?',
      '🏢 ¿Trabaja dentro de un edificio o al aire libre?',
      '🏥 ¿Cuida la salud de personas o animales?',
      '🏫 ¿Trabaja habitualmente con niños y niñas?',
      '🔧 ¿Usa alguna herramienta o vehículo especial?',
      '🚨 ¿Ayuda en situaciones de emergencia?'
    ],
    objetos: [
      '🏠 ¿Se encuentra en casa o en el colegio?',
      '🔌 ¿Necesita electricidad o pilas para funcionar?',
      '🍳 ¿Sirve para cocinar o comer?',
      '🎒 ¿Cabe dentro de una mochila?',
      '⚙️ ¿Está hecho de metal, plástico o madera?',
      '🖐️ ¿Lo usamos todos los días?'
    ],
    lugares: [
      '🌳 ¿Está al aire libre o bajo techo?',
      '🏫 ¿Está dentro del colegio o en el pueblo/ciudad?',
      '🐾 ¿Suele haber animales allí?',
      '🎉 ¿Vamos allí principalmente para jugar o divertirnos?',
      '💧 ¿Hay agua (río, mar o lago) en este lugar?',
      '🛒 ¿Se compra algo o se va a aprender?'
    ]
  };

  // ---------------- MÓDULO 5A: ROLE-PLAY (20 PERSONAJES × 20 METAS = 400) ----------------
  const ROLEPLAY_PERSONAJES = [
    // 16 del Dossier
    { id: 'rp_01', nombre: 'Dependiente de una tienda de juguetes', icono: '🧸', formalidad: 3, trato: 'tú o usted educado' },
    { id: 'rp_02', nombre: 'Director o directora del colegio', icono: '🏫', formalidad: 4, trato: 'respetuoso / formal' },
    { id: 'rp_03', nombre: 'Un médico o médica en su consulta', icono: '🩺', formalidad: 4, trato: 'usted / formal amable' },
    { id: 'rp_04', nombre: 'Tu mejor amigo o amiga en el parque', icono: '🤝', formalidad: 1, trato: 'tú cercano' },
    { id: 'rp_05', nombre: 'Una persona mayor en la calle que no conoces', icono: '👴', formalidad: 5, trato: 'usted muy respetuoso' },
    { id: 'rp_06', nombre: 'El conserje del colegio', icono: '🔑', formalidad: 3, trato: 'educado y cercano' },
    { id: 'rp_07', nombre: 'Un policía en la calle', icono: '👮', formalidad: 4, trato: 'usted / formal claro' },
    { id: 'rp_08', nombre: 'Un profesor o profesora', icono: '👩‍🏫', formalidad: 3, trato: 'respetuoso' },
    { id: 'rp_09', nombre: 'El bibliotecario o la bibliotecaria', icono: '📚', formalidad: 3, trato: 'educado y en voz baja' },
    { id: 'rp_10', nombre: 'Un vecino o vecina de tu edificio o calle', icono: '🏡', formalidad: 3, trato: 'educado y amable' },
    { id: 'rp_11', nombre: 'Un familiar lejano al que ves poco', icono: '💐', formalidad: 3, trato: 'cariñoso pero educado' },
    { id: 'rp_12', nombre: 'El conductor o conductora del autobús', icono: '🚌', formalidad: 4, trato: 'usted / breve y claro' },
    { id: 'rp_13', nombre: 'Un monitor o monitora de campamento', icono: '⛺', formalidad: 2, trato: 'tú respetuoso' },
    { id: 'rp_14', nombre: 'Un niño o niña más pequeño que tú', icono: '🧒', formalidad: 1, trato: 'tú suave y paciente' },
    { id: 'rp_15', nombre: 'Un desconocido en el supermercado', icono: '🛒', formalidad: 4, trato: 'usted / disculpe' },
    { id: 'rp_16', nombre: 'El entrenador o entrenadora de deporte', icono: '⚽', formalidad: 2, trato: 'tú respetuoso' },
    // 4 nuevos cercanos
    { id: 'rp_17', nombre: 'Un compañero o compañera nueva que acaba de llegar a clase', icono: '🎒', formalidad: 2, trato: 'tú acogedor y amable' },
    { id: 'rp_18', nombre: 'La panadera o panadero del pueblo', icono: '🥐', formalidad: 3, trato: 'educado y cercano' },
    { id: 'rp_19', nombre: 'Tu abuelo o tu abuela en casa', icono: '💛', formalidad: 1, trato: 'tú cariñoso' },
    { id: 'rp_20', nombre: 'Un veterinario atendiendo a tu mascota', icono: '🐶', formalidad: 4, trato: 'educado y atento' }
  ];

  const ROLEPLAY_METAS = [
    // 16 del Dossier
    { id: 'rm_01', texto: 'Pedir ayuda porque no encuentras algo o no sabes cómo funciona.', frases: ['Perdone / Oye, ¿me podrías ayudar con...?', 'Es que no encuentro...'] },
    { id: 'rm_02', texto: 'Disculparte porque sin querer has roto o manchado algo suyo.', frases: ['Lo siento muchísimo, ha sido sin querer.', '¿Cómo puedo ayudarte a arreglarlo?'] },
    { id: 'rm_03', texto: 'Reclamar con educación algo que está mal (un objeto defectuoso o el cambio mal dado).', frases: ['Disculpe, creo que ha habido un pequeño error...', '¿Podríamos comprobarlo, por favor?'] },
    { id: 'rm_04', texto: 'Dar las gracias con sinceridad porque te han hecho un favor o un regalo.', frases: ['Muchas gracias por...', 'Me ha hecho mucha ilusión porque...'] },
    { id: 'rm_05', texto: 'Aceptar o rechazar una propuesta de manera educada.', frases: ['Muchas gracias por invitarme, pero hoy no puedo porque...', '¡Qué buena idea! Me apunto.'] },
    { id: 'rm_06', texto: 'Interrumpir de forma educada a alguien ocupado para una pregunta urgente.', frases: ['Perdone que le interrumpa un segundo...', '¿Podría hacerle una pregunta rápida?'] },
    { id: 'rm_07', texto: 'Negociar o proponer un cambio de planes para llegar a un acuerdo.', frases: ['¿Qué te parece si primero hacemos... y después...?', 'Así nos gusta a los dos.'] },
    { id: 'rm_08', texto: 'Excusarte porque no has podido hacer una tarea o traer un material.', frases: ['Quería avisarte de que hoy no he traído...', 'Mañana me comprometo a traerlo.'] },
    { id: 'rm_09', texto: 'Expresar una opinión diferente sin enfadarte ni ofender.', frases: ['Entiendo que a ti te guste, aunque yo prefiero...', 'Podemos buscar un punto medio.'] },
    { id: 'rm_10', texto: 'Pedir turno para participar en una conversación sin acaparar la atención.', frases: ['Perdonad, ¿puedo añadir una idea?', 'Cuando termines, me gustaría comentar algo.'] },
    { id: 'rm_11', texto: 'Hacer un cumplido sincero (por su esfuerzo, dibujo o amabilidad) y seguir la charla.', frases: ['Me ha encantado cómo has hecho...', 'Se nota que le has puesto mucho cuidado.'] },
    { id: 'rm_12', texto: 'Decir «no» con firmeza pero sin gritar porque insisten en algo que no quieres.', frases: ['No quiero hacer eso, por favor respeta mi decisión.', 'Prefiero que hagamos otra cosa.'] },
    { id: 'rm_13', texto: 'Expresar con calma cómo te sientes ante una injusticia (p. ej., alguien se coló en la fila).', frases: ['Me molesta cuando pasa esto porque todos estamos esperando.', 'Por favor, ponte en tu sitio.'] },
    { id: 'rm_14', texto: 'Aclarar con calma un rumor falso sin montar un escándalo.', frases: ['Quería hablar contigo tranquilo para aclararlo.', 'Lo que pasó en realidad fue...'] },
    { id: 'rm_15', texto: 'Pedir que te repitan una explicación rápida o larga sin sentir vergüenza.', frases: ['Perdone, ¿me podría explicar otra vez el segundo paso?', 'Quiero asegurarme de hacerlo bien.'] },
    { id: 'rm_16', texto: 'Acercarte a decir algo empático a alguien frustrado porque perdió un partido o le salió mal un examen.', frases: ['Siento que estés triste, sé que te esforzaste mucho.', '¿Quieres que hablemos o demos un paseo?'] },
    // 4 nuevas
    { id: 'rm_17', texto: 'Invitar a jugar o a unirse al grupo a alguien que está solo en el recreo.', frases: ['¡Hola! ¿Quieres venir a jugar con nosotros?', 'Te explicamos las reglas en un minuto.'] },
    { id: 'rm_18', texto: 'Pedir prestado un libro, lápiz o material prometiendo cuidarlo y devolverlo.', frases: ['¿Me podrías prestar... un momento?', 'Te prometo cuidarlo bien y devolvértelo luego.'] },
    { id: 'rm_19', texto: 'Explicar las normas básicas de un juego de forma clara y ordenada.', frases: ['Primero se reparten..., después por turnos...', 'Y gana quien consiga...'] },
    { id: 'rm_20', texto: 'Felicitar a alguien por un logro o pedir permiso para hacer algo importante.', frases: ['¡Enhorabuena! Te ha salido genial.', '¿Tendría permiso para...?'] }
  ];

  // ---------------- MÓDULO 5B: 48 RETOS POR BLOQUES (Dossier #5 + 036 Define) ----------------
  const RETOS_BLOQUES = {
    vocabulario: [
      // 4 del Dossier
      { nivel: 1, texto: 'Adivina el objeto: describe un objeto que haya ahora en la clase sin decir su nombre para que lo adivinemos.' },
      { nivel: 1, texto: 'Piensa en un alimento que te guste mucho y di 3 adjetivos para describirlo (por ejemplo: dulce, crujiente, frío).' },
      { nivel: 1, texto: 'Nombra 5 cosas que llevas a la playa en verano y 5 cosas que usas cuando hace frío en invierno.' },
      { nivel: 1, texto: 'Escucha estas 4 palabras: manzana, plátano, cuchara, fresa. ¿Cuál no encaja y por qué?' },
      // 8 nuevos
      { nivel: 1, texto: 'Escucha estas 4 palabras: perro, gato, bicicleta, conejo. ¿Cuál es la intrusa y por qué?' },
      { nivel: 2, texto: 'Di 4 palabras de la misma familia que «pan» o «mar» y explica qué significa una de ellas.' },
      { nivel: 2, texto: 'Elige una profesión (bombero, maestra, médico...) y nombra 5 palabras relacionadas con su trabajo.' },
      { nivel: 2, texto: 'Di un sinónimo (palabra parecida) y un antónimo (contrario) de: rápido, alegre y grande.' },
      { nivel: 2, texto: 'Escucha estas 4 palabras: río, montaña, cuaderno, bosque. ¿Cuál sobra y qué tienen en común las otras tres?' },
      { nivel: 2, texto: 'Nombra 6 objetos que quepan en tu mochila y clasifícalos en dos grupos.' },
      { nivel: 3, texto: 'Piensa en un animal salvaje y descríbelo usando al menos 4 adjetivos sin decir su nombre.' },
      { nivel: 3, texto: 'Inventa una palabra nueva para un robot que ordena habitaciones y explica qué significa.' }
    ],
    secuencias: [
      // 4 del Dossier
      { nivel: 1, texto: 'Explica paso a paso todo lo que haces desde que suena el despertador hasta que llegas al colegio.' },
      { nivel: 1, texto: 'Cuéntame en detalle qué cenaste anoche y qué hiciste justo antes de irte a dormir.' },
      { nivel: 2, texto: '¿Qué planes te gustaría hacer el próximo fin de semana si hace buen tiempo?' },
      { nivel: 2, texto: 'Explica cómo se prepara tu bocadillo o sándwich favorito usando: primero, después, luego y finalmente.' },
      // 8 nuevos
      { nivel: 1, texto: 'Explica paso a paso cómo te lavas los dientes correctamente.' },
      { nivel: 1, texto: 'Cuenta en orden qué haces al volver del colegio por la tarde hasta la hora de cenar.' },
      { nivel: 2, texto: 'Explica paso a paso cómo se juega a tu juego de patio o de mesa favorito.' },
      { nivel: 2, texto: 'Indica paso a paso cómo ir desde la puerta del colegio hasta tu clase o la biblioteca.' },
      { nivel: 2, texto: 'Explica cómo cuidar una planta desde que pones la semilla en la maceta hasta que crece.' },
      { nivel: 2, texto: 'Cuenta en 4 pasos cómo preparar la mochila para una excursión al campo.' },
      { nivel: 3, texto: 'Explica paso a paso cómo buscar una palabra en el diccionario usando conectores de orden.' },
      { nivel: 3, texto: 'Cuenta cómo organizarías una fiesta sorpresa de cumpleaños en 4 fases ordenadas.' }
    ],
    sociales: [
      // 4 del Dossier
      { nivel: 1, texto: 'Si ves a un compañero o compañera llorando solo en un banco del patio, ¿qué le dirías?' },
      { nivel: 1, texto: 'Imagina que no entiendes un ejercicio en clase. ¿Cómo se lo pedirías al profesor o profesora con educación?' },
      { nivel: 2, texto: 'Estás jugando a un juego de mesa y un amigo hace trampas. ¿Cómo se lo dices sin enfadarte ni gritar?' },
      { nivel: 2, texto: 'Estás jugando a un deporte y pierde tu equipo. ¿Qué es lo correcto decir al equipo contrario al terminar?' },
      // 8 nuevos
      { nivel: 1, texto: 'Un compañero nuevo no conoce a nadie en el recreo. ¿Cómo te acercarías para presentarte?' },
      { nivel: 1, texto: 'Sin querer derramas agua encima del cuaderno de tu compañero de mesa. ¿Qué dices y haces?' },
      { nivel: 2, texto: 'Dos amigos quieren jugar a juegos distintos y empiezan a discutir. ¿Qué solución propondrías?' },
      { nivel: 2, texto: 'Un amigo te presta su cuento favorito y se dobla una esquina sin querer. ¿Cómo se lo explicas?' },
      { nivel: 2, texto: 'En la biblioteca alguien habla muy alto y no deja leer. ¿Cómo se lo pides con respeto?' },
      { nivel: 2, texto: 'Te han regalado algo que ya tenías repetido. ¿Cómo das las gracias sin hacer sentir mal a la persona?' },
      { nivel: 3, texto: 'Ves que un grupo se ríe de un compañero por equivocarse leyendo en voz alta. ¿Qué dirías para ayudarle?' },
      { nivel: 3, texto: 'En un trabajo en equipo una persona quiere hacerlo todo sola y no escucha. ¿Cómo hablarías con ella?' }
    ],
    define: [
      // 10 de 036 Define + 2 nuevos
      { nivel: 1, texto: '¿Qué es la amistad y qué características tiene un buen amigo o una buena amiga?' },
      { nivel: 1, texto: '¿Qué significa ser respetuoso y cómo se demuestra el respeto en casa y en clase?' },
      { nivel: 1, texto: '¿Qué significa tener una alimentación variada y equilibrada, y por qué ayuda a nuestra salud?' },
      { nivel: 2, texto: '¿Qué es la empatía y por qué es importante ponerse en el lugar de los demás?' },
      { nivel: 2, texto: '¿Qué es la honestidad y por qué es valioso decir la verdad incluso cuando cuesta?' },
      { nivel: 2, texto: '¿Qué es el acoso escolar (bullying) y qué podemos hacer entre todos para prevenirlo?' },
      { nivel: 2, texto: '¿Qué significa cuidar el medio ambiente y qué 3 acciones concretas puedes hacer tú cada día?' },
      { nivel: 2, texto: '¿Qué es la cooperación y en qué se nota cuando un equipo coopera bien?' },
      { nivel: 2, texto: '¿Qué es la gratitud y de qué formas podemos dar las gracias en el día a día?' },
      { nivel: 3, texto: '¿Qué es la diversidad cultural y por qué nos enriquece respetar y valorar las diferencias?' },
      { nivel: 3, texto: '¿Qué es el cambio climático y qué consecuencias tiene para los ríos, bosques y animales?' },
      { nivel: 3, texto: '¿Qué es el ciberacoso y qué normas de seguridad debemos seguir al usar pantallas o internet?' }
    ]
  };

  // ---------------- MÓDULO 5C: ARGUMENTA, ENTREVISTA/CONVERSA Y DEBATE (036 + Dossier) ----------------
  const ARGUMENTA = [
    // 10 de 036 + 4 del Dossier + 2 nuevos
    { nivel: 1, pregunta: '¿Prefieres vivir en una casa cerca de la playa o en una cabaña en la montaña? Da dos razones.' },
    { nivel: 1, pregunta: '¿Crees que debería haber más tiempo de recreo en el colegio? Defiende tu respuesta.' },
    { nivel: 1, pregunta: 'Encuentras un estuche lleno de colores en el pasillo sin nombre. ¿Qué debes hacer con él y por qué?' },
    { nivel: 1, pregunta: '¿Por qué crees que es importante reciclar la basura en casa y en el colegio?' },
    { nivel: 2, pregunta: '¿Deberían las mascotas estar permitidas en más espacios públicos? Justifica con ejemplos.' },
    { nivel: 2, pregunta: '¿Deberían los estudiantes llevar uniforme escolar o ropa libre? Explica tus razones.' },
    { nivel: 2, pregunta: '¿Es necesario tener deberes escolares durante las vacaciones de verano?' },
    { nivel: 2, pregunta: '¿Es mejor estudiar con libros en papel o usando tablets y formato digital?' },
    { nivel: 2, pregunta: '¿Deberían prohibirse los videojuegos violentos para niños y niñas?' },
    { nivel: 2, pregunta: '¿Es mejor aprender en clases presenciales en el aula o en clases virtuales desde casa?' },
    { nivel: 2, pregunta: '¿Qué es más importante en un deporte de equipo: ganar o pasarlo bien y jugar limpio?' },
    { nivel: 2, pregunta: '¿Deberían tener todos los colegios un huerto escolar cuidado por los alumnos?' },
    { nivel: 3, pregunta: '¿Deberían los niños y niñas poder votar en asuntos del pueblo o del colegio que les afecten?' },
    { nivel: 3, pregunta: '¿Deberían recibir los niños una pequeña paga semanal para aprender a ahorrar?' },
    { nivel: 3, pregunta: '¿Es ético utilizar animales para pruebas científicas si existen otras alternativas?' },
    { nivel: 3, pregunta: '¿Crees que el uso excesivo de pantallas afecta a nuestra forma de jugar y conversar?' }
  ];

  const ENTREVISTAS = [
    // 10 entrevistas de 036 + 4 nuevas
    { tipo: 'entrevista', icono: '🏅', titulo: 'Entrevista a un deportista famoso', pista: 'Pregunta por sus entrenamientos, nervios antes de competir y consejos para niños.' },
    { tipo: 'entrevista', icono: '🎤', titulo: 'Entrevista a un o una cantante', pista: 'Pregunta cómo compone canciones, su primer concierto y qué música escucha.' },
    { tipo: 'entrevista', icono: '👩‍🏫', titulo: 'Entrevista a tu maestra o maestro', pista: 'Pregunta por qué eligió ser docente, su asignatura favorita y una anécdota de clase.' },
    { tipo: 'entrevista', icono: '👩‍🚀', titulo: 'Entrevista a una astronauta que vuelve de la Luna', pista: 'Pregunta cómo se siente flotar, qué se ve desde el espacio y qué comía en el cohete.' },
    { tipo: 'entrevista', icono: '🔬', titulo: 'Entrevista a una científica histórica (Hedy Lamarr / Marie Curie)', pista: 'Pregunta por su gran descubrimiento, las dificultades que superó y su mensaje a jóvenes.' },
    { tipo: 'entrevista', icono: '🔮', titulo: 'Entrevista a mi «yo» del futuro (dentro de 15 años)', pista: 'Pregunta a qué te dedicas, dónde vives, qué recuerdos guardas del cole y qué consejo te das.' },
    { tipo: 'entrevista', icono: '🩺', titulo: 'Entrevista a un médico o una médica', pista: 'Pregunta cómo cuidar la salud, cuál es el momento más bonito de su trabajo y hábitos sanos.' },
    { tipo: 'entrevista', icono: '📹', titulo: 'Entrevista a un creador de vídeos educativos', pista: 'Pregunta cómo elige los temas, cuánto tarda en grabar y cómo usa internet con responsabilidad.' },
    { tipo: 'entrevista', icono: '🏛️', titulo: 'Entrevista al alcalde o alcaldesa de tu localidad', pista: 'Pregunta cómo mejorar los parques, la biblioteca y las actividades para los niños del pueblo.' },
    { tipo: 'entrevista', icono: '🧑‍🚒', titulo: 'Entrevista a una bombera tras un rescate', pista: 'Pregunta cómo mantienen la calma, qué entrenan cada día y cómo prevenir incendios.' },
    { tipo: 'entrevista', icono: '🐾', titulo: 'Entrevista a un veterinario de animales exóticos', pista: 'Pregunta cuál fue el animal más curioso que atendió y cómo cuidar bien una mascota.' },
    { tipo: 'entrevista', icono: '🤖', titulo: 'Entrevista a una inventora de robots ecológicos', pista: 'Pregunta qué hace su robot para limpiar ríos y qué inventará el año que viene.' },
    // 8 situaciones de conversación cotidiana en pareja (036 Conversa)
    { tipo: 'conversa', icono: '🥗', titulo: 'Dos amigos charlan en el parque sobre cómo comer más sano', pista: 'Hablad de frutas, meriendas favoritas y recetas ricas.' },
    { tipo: 'conversa', icono: '🏖️', titulo: 'Dos compañeros se cuentan sus vacaciones al volver al cole', pista: 'Turnaos para hacer preguntas y mostrar interés por lo que cuenta el otro.' },
    { tipo: 'conversa', icono: '🛍️', titulo: 'Pedir ayuda a un dependiente en una tienda de deportes', pista: 'Saluda, explica qué buscas (talla, color, uso) y despídete con educación.' },
    { tipo: 'conversa', icono: '🗺️', titulo: 'Dar instrucciones claras para llegar desde la plaza hasta el colegio', pista: 'Usa referencias claras: gira a la derecha, sigue recto, al lado de...' },
    { tipo: 'conversa', icono: '📞', titulo: 'Simular una llamada telefónica para quedar a merendar', pista: 'Identifícate al empezar, acuerda día y hora, y despídete.' },
    { tipo: 'conversa', icono: '🚑', titulo: 'Simular una llamada de emergencia al 112 (alguien se ha caído en bici)', pista: 'Mantén la calma: di quién eres, qué ha pasado y el lugar exacto.' },
    { tipo: 'conversa', icono: '🎮', titulo: 'Dos amigos hablan sobre un videojuego o juego de mesa que les gusta', pista: 'Explicad cómo se juega y pactad cuánto tiempo es sano jugar.' },
    { tipo: 'conversa', icono: '🏫', titulo: 'Dos estudiantes conversan sobre qué mejorarían en su colegio', pista: 'Escuchad las ideas del otro y elegid una propuesta común.' }
  ];

  const DEBATES = [
    // 3 de 036 + 11 escolares
    { tema: 'Energías renovables frente a energías tradicionales', si: 'A favor de impulsar 100 % energías renovables', no: 'Explicar retos o dificultades de cambiarlo todo rápido' },
    { tema: 'Comida precocinada frente a comida casera', si: 'A favor de la comida precocinada en el día a día', no: 'En contra de la comida precocinada (mejor casera)' },
    { tema: 'Uso del teléfono móvil en el colegio', si: 'A favor de permitir el móvil en el colegio con normas', no: 'En contra del móvil en el colegio' },
    { tema: 'Deberes escolares los fines de semana', si: 'A favor de mandar deberes el fin de semana', no: 'En contra de mandar deberes el fin de semana' },
    { tema: 'Llevar uniforme obligatorio en Primaria', si: 'A favor del uniforme escolar', no: 'En contra del uniforme escolar (ropa libre)' },
    { tema: 'Leer en papel frente a leer en tablet', si: 'Mejor leer libros en papel', no: 'Mejor leer en formato digital / tablet' },
    { tema: 'Alargar el recreo 15 minutos cada día', si: 'A favor de alargar el recreo', no: 'Mantener el tiempo actual de recreo' },
    { tema: 'Hacer más clases al aire libre', si: 'A favor de dar clase fuera del aula con frecuencia', no: 'Mejor dar la mayoría de clases dentro del aula' },
    { tema: 'Tener una mascota en el aula (pez o tortuga)', si: 'A favor de cuidar una mascota en clase', no: 'En contra de tener animales en el aula' },
    { tema: 'Practicar un deporte de equipo obligatorio', si: 'A favor de que todos practiquen deporte de equipo', no: 'Cada persona debe elegir libremente su actividad' },
    { tema: 'Prohibir todos los plásticos de un solo uso', si: 'A favor de prohibirlos totalmente', no: 'Reducirlos poco a poco con excepciones prácticas' },
    { tema: 'Cambiar el horario de colegio para empezar más tarde', si: 'A favor de empezar las clases más tarde', no: 'Mantener el horario de mañana habitual' },
    { tema: 'Elegir los temas de los proyectos entre toda la clase', si: 'A favor de votar los temas entre todos', no: 'Mejor que los proponga el profesorado según el curso' },
    { tema: 'Viajar en tren frente a viajar en coche particular', si: 'Mejor viajar siempre en tren o transporte público', no: 'Mejor viajar en coche propio por flexibilidad' }
  ];

  // ---------------- MÓDULO 6: CUENTA Y RECITA ----------------
  const TRABALENGUAS = [
    // 8 de 036
    { nivel: 1, fonema: '/c/ · /p/', texto: 'Como poco coco como, poco coco compro.' },
    { nivel: 1, fonema: '/tr/', texto: 'Tres tristes tigres comen trigo en un trigal; un tigre, dos tigres, tres tigres.' },
    { nivel: 1, fonema: '/r/ · /rr/', texto: 'El perrito de Rita me irrita; dile a Rita que cambie el perrito por una perrita.' },
    { nivel: 2, fonema: '/c/ · /z/', texto: 'Cerezas comí, cerezas cené, y de tanto comer cerezas me encerecé.' },
    { nivel: 2, fonema: '/c/ · /st/', texto: 'A Cuesta le cuesta subir la cuesta, y en medio de la cuesta va y se acuesta.' },
    { nivel: 2, fonema: '/p/ · /c/', texto: 'El que compra pocas capas, pocas capas paga; como yo compré pocas capas, pocas capas pago.' },
    { nivel: 3, fonema: '/dr/ · /ll/', texto: 'El cielo está enladrillado, ¿quién lo desenladrillará? El que lo desenladrille, buen desenladrillador será.' },
    { nivel: 3, fonema: '/qu/ · /r/', texto: '¿Cómo quieres que te quiera si el que quiero que me quiera no me quiere como quiero que me quiera?' },
    // 12 nuevos clásicos infantiles (muy útiles para AL)
    { nivel: 1, fonema: '/p/', texto: 'Pepe pecas pica papas con un pico; con un pico pica papas Pepe pecas.' },
    { nivel: 1, fonema: '/r/ · /rr/', texto: 'Erre con erre cigarro, erre con erre barril; rápido corren los carros cargados de azúcar al ferrocarril.' },
    { nivel: 1, fonema: '/pl/ · /cl/', texto: 'Pablito clavó un clavito en la calva de un calvito; en la calva de un calvito un clavito clavó Pablito.' },
    { nivel: 1, fonema: '/l/ · /ch/', texto: 'Pancha plancha con cuatro planchas. ¿Con cuántas planchas plancha Pancha?' },
    { nivel: 2, fonema: '/dr/ · /gr/', texto: 'Un dragón madrugador se duerme de madrugada; madruga, dragón, madruga, que ya dormirás mañana.' },
    { nivel: 2, fonema: '/r/ · /rr/', texto: 'El perro de San Roque no tiene rabo porque Ramón Ramírez se lo ha robado.' },
    { nivel: 2, fonema: '/z/ · /s/', texto: 'Zorro, zorro, pide socorro con un gorro.' },
    { nivel: 2, fonema: '/bl/ · /br/', texto: 'La bruja piruja prepara un brebaje con cera de abeja, dos dientes de ajo y cuatro lentejas.' },
    { nivel: 2, fonema: '/t/ · /tr/', texto: 'Cuando cuentes cuentos, cuenta cuántos cuentos cuentas, porque si no cuentas cuántos cuentos cuentas, nunca sabrás cuántos cuentos sabes contar.' },
    { nivel: 3, fonema: '/gr/ · /tr/', texto: 'El hipopótamo Hipo está con hipo. ¿Quién le quita el hipo al hipopótamo Hipo?' },
    { nivel: 3, fonema: '/fr/ · /fl/', texto: 'Flavio infla flautas flojas con fuerza y frescura frente a la fuente fría.' },
    { nivel: 3, fonema: '/st/ · /sp/', texto: 'El rey de Constantinopla se quiere descontantinopolizar; el que lo descontantinopolice, buen descontantinopolizador será.' }
  ];

  const ADIVINANZAS = [
    // 4 de 036
    { nivel: 1, texto: 'Todo cubierto con traje blanco, cuando aparezco a todos espanto.', pista: 'Sale en cuentos de misterio y dice ¡buuu!', solucion: 'El fantasma' },
    { nivel: 1, texto: 'Lleva la cara pintada y unos grandes zapatones; ríen los chicos y grandes con sus chistes y canciones.', pista: 'Trabaja en el circo haciendo reír.', solucion: 'El payaso' },
    { nivel: 2, texto: 'Era un animal feroz hasta pintarlo de rosa; ahora nos divierte mucho; lo feroz ya es otra cosa.', pista: 'Es un famoso personaje de dibujos animados.', solucion: 'La Pantera Rosa' },
    { nivel: 3, texto: '¿Quién fue aquel genial marino que de pie mantuvo un huevo y descubrió un mundo nuevo por acortar un camino?', pista: 'Navegó en 1492 con tres barcos.', solucion: 'Cristóbal Colón' },
    // 20 tradicionales infantiles
    { nivel: 1, texto: 'Blanca por dentro, verde por fuera; si quieres que te lo diga, espera.', pista: 'La respuesta está escondida en la última palabra.', solucion: 'La pera' },
    { nivel: 1, texto: 'Oro parece, plata no es; quien no lo adivine, bien tonto es.', pista: 'Es una fruta amarilla alargada.', solucion: 'El plátano' },
    { nivel: 1, texto: 'Salgo todas las mañanas, por la tarde me escondo; doy siempre luz y calor y soy redondo, redondo.', pista: 'Brilla en el cielo durante el día.', solucion: 'El Sol' },
    { nivel: 1, texto: 'Tengo hojas sin ser árbol, te hablo sin tener voz; si me abres no me quejo, adivina quién soy yo.', pista: 'Está en tu mochila y en la biblioteca.', solucion: 'El libro' },
    { nivel: 1, texto: 'Llevo mi casa al hombro, camino sin una pata y voy dejando mi huella con un hilito de plata.', pista: 'Sale después de llover y va muy despacio.', solucion: 'El caracol' },
    { nivel: 1, texto: 'Tengo agujas pero no sé coser, tengo números pero no sé leer, las horas te doy sin parar de correr.', pista: 'Lo miras para saber cuándo toca el recreo.', solucion: 'El reloj' },
    { nivel: 1, texto: 'Vuelo de noche, duermo en el día y nunca verás plumas en ala mía.', pista: 'Vive en cuevas y duerme boca abajo.', solucion: 'El murciélago' },
    { nivel: 1, texto: 'Soy chiquito, puedo nadar, vivo en los ríos y en alta mar.', pista: 'Tiene escamas y aletas.', solucion: 'El pez' },
    { nivel: 2, texto: 'Cuando llueve y sale el sol, todos los colores los tengo yo.', pista: 'Forma un puente gigante en el cielo.', solucion: 'El arcoíris' },
    { nivel: 2, texto: 'Te la digo y no me entiendes, te la repito y no me comprendes.', pista: 'Escucha bien las dos primeras palabras.', solucion: 'La tela' },
    { nivel: 2, texto: 'Sin ser rico tengo cuartos y sin morir nazco nuevo; y a pesar de que no como, hay noches en que estoy lleno.', pista: 'Se ve por la noche en el cielo.', solucion: 'La Luna' },
    { nivel: 2, texto: 'Tiene dientes y no come, tiene cabeza y no es hombre.', pista: 'Se usa en la cocina y tiene mucho sabor.', solucion: 'El ajo' },
    { nivel: 2, texto: 'Es larga y delgada, de madera o color; si le sacas punta dibuja mejor.', pista: 'Lo guardas siempre en tu estuche.', solucion: 'El lápiz' },
    { nivel: 2, texto: 'Subo llena y bajo vacía, y si no me doy prisa la sopa se enfría.', pista: 'Es un cubierto de la mesa.', solucion: 'La cuchara' },
    { nivel: 2, texto: 'Si me nombras desaparezco. ¿Qué soy?', pista: 'Hace falta en la biblioteca para leer concentrado.', solucion: 'El silencio' },
    { nivel: 2, texto: 'Cuanto más seca, más se moja. ¿Qué es?', pista: 'La usas al salir de la ducha o la piscina.', solucion: 'La toalla' },
    { nivel: 3, texto: 'Tengo ciudades pero no casas, montañas pero no árboles, agua pero no peces.', pista: 'Sirve para estudiar geografía y viajar.', solucion: 'El mapa' },
    { nivel: 3, texto: 'Vuela sin alas, silba sin boca, azota sin manos y tú ni lo ves ni lo tocas.', pista: 'Mueve las hojas de los árboles y los molinos.', solucion: 'El viento' },
    { nivel: 3, texto: 'Dos hermanas, mentira no es, la una es mi tía, la otra no lo es. ¿Quién es la otra?', pista: 'Piensa en tu familia más cercana.', solucion: 'Mi madre' },
    { nivel: 3, texto: 'En el agua siempre vivo, en el agua suelo estar; si me sacan a la tierra, me derrito sin tardar.', pista: 'Está muy frío y flota en el vaso.', solucion: 'El hielo' }
  ];

  const POEMAS = [
    // 8 de 036
    {
      titulo: 'La escuela', autor: 'Eduardo Soler Fiérrez', consejo: 'Marca el ritmo alegre de cada verso y haz una pausa breve al final de cada pareja de versos.',
      versos: [
        'Clases de pequeños, / clases de mayores,',
        'pupitres y sillas, / pizarras y flores, //',
        'libros y cuadernos, / tizas, borradores,',
        'lápices y gomas / de muchos colores. //',
        'Tiene un patio grande, / jardín, corredores,',
        'y niños y niñas / con sus profesores.'
      ]
    },
    {
      titulo: 'La primavera ha venido', autor: 'Antonio Machado', consejo: 'Empieza suave y con asombro; al decir «el gri gri del grillo» juega con la entonación.',
      versos: [
        'La primavera ha venido, / nadie sabe cómo ha sido. //',
        'Ha despertado la rama / y el almendro ha florecido,',
        'y en el campo se escuchaba / el gri gri del grillo. //',
        'La primavera ha venido, / nadie sabe cómo ha sido.'
      ]
    },
    {
      titulo: 'En mi cara redondita', autor: 'Gloria Fuertes', consejo: 'Acompaña el recital señalando ojos, nariz y boca, y haz gracia en «achís».',
      versos: [
        'En mi cara redondita / tengo ojos y nariz,',
        'y también una boquita / para hablar y para reír. //',
        'Con mis ojos veo todo, / con la nariz hago ¡achís!,',
        'con mi boca como, como / palomitas de maíz.'
      ]
    },
    {
      titulo: 'Mariposa del aire', autor: 'Federico García Lorca', consejo: 'Recítalo ligero y musical, bajando la voz en la pregunta final.',
      versos: [
        'Mariposa del aire, / qué hermosa eres,',
        'mariposa del aire, / dorada y verde. //',
        'Luz del candil, / mariposa del aire,',
        '¡quédate ahí, ahí, ahí!... //',
        'No te quieres parar, / pararte no quieres.',
        'Mariposa del aire, / dorada y verde. //',
        '¡Quédate ahí! / Mariposa, ¿estás ahí?'
      ]
    },
    {
      titulo: 'El lagarto está llorando', autor: 'Federico García Lorca', consejo: 'Pon tono de cuento antiguo y mucha expresividad en las exclamaciones «¡Ay!».',
      versos: [
        'El lagarto está llorando. / La lagarta está llorando.',
        'El lagarto y la lagarta / con delantalitos blancos. //',
        'Han perdido sin querer / su anillo de desposados.',
        '¡Ay, su anillito de plomo, / ay, su anillito plomado! //',
        'Un cielo grande y sin gente / monta en su globo a los pájaros.',
        'El sol, capitán redondo, / lleva un chaleco de raso. //',
        '¡Miradlos qué viejos son! / ¡Qué viejos son los lagartos!',
        '¡Ay cómo lloran y lloran, / ¡ay!, ¡ay!, cómo están llorando!'
      ]
    },
    {
      titulo: 'Agua, ¿dónde vas?', autor: 'Federico García Lorca', consejo: 'Cambia ligeramente la voz para cada personaje: agua, mar y chopo.',
      versos: [
        'Agua, ¿dónde vas? / Riendo voy por el río / a las orillas del mar. //',
        'Mar, ¿adónde vas? / Río arriba voy buscando / fuente donde descansar. //',
        'Chopo, y tú ¿qué harás? / No quiero decirte nada. / Yo..., ¡temblar! //',
        '¿Qué deseo, qué no deseo, / por el río y por la mar?',
        'Cuatro pájaros sin rumbo / en el alto chopo están.'
      ]
    },
    {
      titulo: 'Llega el invierno', autor: 'Marisol Perales', consejo: 'Haz una pequeña pausa antes de llamar al sol y dale fuerza a «¡Ven amigo sol!».',
      versos: [
        'El señor invierno / se viste de blanco,',
        'se pone el abrigo / porque está temblando. //',
        'Se va a la montaña, / se mete en el río,',
        'y el parque y la calle / se llenan de frío. //',
        'Se encuentra a la lluvia / llorando, llorando,',
        'y también al viento / que viene soplando. //',
        '¡Ven amigo sol! / Grita en el camino,',
        'pero el sol no viene / porque se ha dormido.'
      ]
    },
    {
      titulo: 'Las cinco vocales', autor: 'Carlos Reviejo', consejo: 'Vocaliza muy bien cada letra (A, E, I, O, U) con el gesto de la emoción que tiene.',
      versos: [
        'Con saltos y brincos, / del brazo las cinco,',
        'muy poco formales / vienen las vocales: / a, e, i, o, u. //',
        'A, grita que grita, / se va al teatro. / Solo quedan cuatro.',
        'E, llama que llama, / se marcha a la cama. / Solo quedan tres. //',
        'I, chilla que chilla, / se sube a una silla. / Solo quedan dos.',
        'O, rueda que rueda, / rodando se esfuma. / Solo queda una. //',
        'U, muy asustada, / se va a la luna. / No queda ninguna.',
        '¿Las recuerdas tú?: / a, e, i, o, u.'
      ]
    },
    // 4 poemas cortos adicionales (tradición escolar)
    {
      titulo: 'El barquito de papel', autor: 'Amado Nervo', consejo: 'Recita con tono ilusionado, imaginando un viaje alrededor del mundo.',
      versos: [
        'Con la mitad de un periódico / hice un barco de papel,',
        'en la fuente de mi casa / le hice navegar muy bien. //',
        'Mi hermana con su abanico / sopla, y sopla sobre él.',
        '¡Buen viaje, muy buen viaje, / barquichuelo de papel!'
      ]
    },
    {
      titulo: 'Doña Primavera', autor: 'Gabriela Mistral (fragmento)', consejo: 'Pronuncia con suavidad y ritmo luminoso, mirando al grupo.',
      versos: [
        'Doña Primavera / viste que es primor,',
        'viste en limonero / y en naranjo en flor. //',
        'Lleva por sandalias / unas anchas hojas,',
        'y por caravanas / unas fucsias rojas. //',
        'Salid a encontrarla / por esos caminos.',
        '¡Va loca de soles / y loca de trinos!'
      ]
    },
    {
      titulo: 'Canción del pirata (estribillo)', autor: 'José de Espronceda', consejo: 'Usa una voz firme y aventurera, marcando bien las pausas.',
      versos: [
        'Que es mi barco mi tesoro, / que es mi dios la libertad,',
        'mi ley, la fuerza y el viento, / mi única patria, la mar. //',
        'Con diez cañones por banda, / viento en popa, a toda vela,',
        'no corta el mar, sino vuela, / un velero bergantín.'
      ]
    },
    {
      titulo: 'Pegasos, lindos pegasos', autor: 'Antonio Machado', consejo: 'Imagina el giro suave del tiovivo y recita con musicalidad.',
      versos: [
        'Pegasos, lindos pegasos, / caballitos de madera. //',
        'Yo conocí siendo niño / la alegría de dar vueltas',
        'sobre un corcel colorado, / en una noche de fiesta. //',
        'En el aire polvoriento / chispeaban las candelas,',
        'y la noche azul ardía / toda sembrada de estrellas.'
      ]
    }
  ];

  const CUENTA_HISTORIAS = [
    // Anécdotas (6)
    { tipo: 'anecdota', icono: '😄', titulo: 'Una vez en que me reí muchísimo', preguntas: ['¿Dónde estabas y con quién?', '¿Qué ocurrió exactamente?', '¿Cómo terminó el momento?'] },
    { tipo: 'anecdota', icono: '🎒', titulo: 'Un despiste divertido en casa o en el colegio', preguntas: ['¿Qué olvidaste o confundiste?', '¿Cuándo te diste cuenta?', '¿Cómo lo solucionaste?'] },
    { tipo: 'anecdota', icono: '🐾', titulo: 'Una anécdota con un animal', preguntas: ['¿Qué animal era y dónde lo viste?', '¿Qué hizo que te sorprendió?', '¿Cómo reaccionaste tú?'] },
    { tipo: 'anecdota', icono: '🌧️', titulo: 'Un día en que el tiempo cambió nuestros planes', preguntas: ['¿Qué pensabas hacer ese día?', '¿Qué pasó con la lluvia, el viento o el calor?', '¿Qué hicisteis al final?'] },
    { tipo: 'anecdota', icono: '🏆', titulo: 'Un día en que conseguí algo que me costaba', preguntas: ['¿Qué reto era?', '¿Cuántas veces lo intentaste o quién te ayudó?', '¿Cómo te sentiste al lograrlo?'] },
    { tipo: 'anecdota', icono: '🍳', titulo: 'Algo curioso que pasó cocinando o comiendo', preguntas: ['¿Qué plato estabais preparando o probando?', '¿Cuál fue la sorpresa?', '¿Lo volverías a repetir?'] },
    // Recuerdos (6)
    { tipo: 'recuerdo', icono: '🏖️', titulo: 'Un día inolvidable de vacaciones', preguntas: ['¿A qué lugar fuiste y en qué época?', '¿Qué actividad fue la mejor del día?', '¿Por qué lo recuerdas con tanto cariño?'] },
    { tipo: 'recuerdo', icono: '🎂', titulo: 'El cumpleaños que mejor recuerdo', preguntas: ['¿Cuántos años cumplías y quién vino?', '¿Cuál fue el mejor momento o regalo?', '¿Qué emoción sentías?'] },
    { tipo: 'recuerdo', icono: '🚌', titulo: 'Una excursión especial con el colegio', preguntas: ['¿Adónde fuisteis?', '¿Qué aprendiste o viste allí?', '¿Qué te gustó más compartir con tus compañeros?'] },
    { tipo: 'recuerdo', icono: '📚', titulo: 'Un cuento o película que me encantó', preguntas: ['¿De qué trataba sin contar el final?', '¿Cuál era tu personaje favorito?', '¿Por qué se lo recomendarías a la clase?'] },
    { tipo: 'recuerdo', icono: '🎁', titulo: 'Un buen gesto que alguien tuvo conmigo', preguntas: ['¿Quién te ayudó o te sorprendió?', '¿Qué hizo por ti?', '¿Cómo se lo agradeciste?'] },
    { tipo: 'recuerdo', icono: '🚲', titulo: 'El día en que aprendí a hacer algo nuevo', preguntas: ['¿Qué aprendiste (bici, nadar, patinar, un juego...)?', '¿Quién estuvo contigo?', '¿Qué consejo darías a alguien que empieza ahora?'] },
    // Chistes respetuosos (6)
    { tipo: 'chiste', icono: '🤡', titulo: 'Chiste: El pez aburrido', texto: '— ¿Qué hace un pez en el agua? — ¡Nada!', preguntas: ['Haz una pequeña pausa antes del remate.', 'Pon cara de sorpresa al decir «¡Nada!»', 'Si sabes otro chiste respetuoso, ¡cuéntalo también!'] },
    { tipo: 'chiste', icono: '🍅', titulo: 'Chiste: Los dos tomates', texto: 'Van dos tomates por la carretera y uno le dice al otro: — ¡Cuidado con el camión! — ¿Qué cami... ¡CHOF! — ¿Qué... ¡CHOF!', preguntas: ['Cambia la voz para cada tomate.', 'Vocaliza muy claro para que se entienda el final.', 'Cuéntalo mirando a tus compañeros.'] },
    { tipo: 'chiste', icono: '🦖', titulo: 'Chiste: El perro en el cine', texto: '— Mamá, en el colegio me dicen distraído. — Juanito, que yo no soy tu mamá y esta no es tu casa.', preguntas: ['Marca bien las dos voces.', 'Haz una pausa breve antes de la respuesta.', 'Recuerda: para hacer reír nunca hace falta ofender a nadie.'] },
    { tipo: 'chiste', icono: '✏️', titulo: 'Chiste: El lápiz y la goma', texto: '¿Qué le dice un techo a otro techo? — ¡Techo de menos!', preguntas: ['Pronuncia despacio la respuesta para que pillen el juego de palabras.', 'Sonríe al contarlo.', '¿Qué doble sentido tiene la palabra «techo»?'] },
    { tipo: 'chiste', icono: '🐙', titulo: 'Chiste: El colmo de un libro', texto: '¿Cuál es el colmo de un libro? — Que en otoño se le caigan las hojas.', preguntas: ['Pregunta primero al grupo y espera dos segundos.', 'Explica por qué hace gracia (hojas de árbol / hojas de papel).', 'Inventa o cuenta otro colmo respetuoso.'] },
    { tipo: 'chiste', icono: '🎭', titulo: '¡Chiste libre respetuoso!', texto: 'Piensa en un chiste blanco que conozcas y prepáralo durante 30 segundos antes de contarlo.', preguntas: ['¿Se entiende bien el principio?', '¿Es respetuoso con todo el mundo?', 'Haz una pausa antes del final gracioso.'] }
  ];

  // ---------------- AYUDAS DUA PARA MÓDULOS 4, 5 Y 6 ----------------
  B.AYUDAS.cabeza = {
    titulo: 'Cómo hacer buenas preguntas de SÍ o NO',
    pasos: [
      '1. Empieza por lo grande → «¿Es un animal / objeto / lugar / profesión?»',
      '2. Pregunta dónde está o cómo es → «¿Vive en...? / ¿Es grande? / ¿Tiene...?»',
      '3. Usa tus pistas antes de arriesgar → «Como SÍ tiene... y NO es..., ¿soy...?»'
    ],
    conectores: ['¿Es un...?', '¿Tiene...?', '¿Vive en...?', '¿Sirve para...?', '¿Es más grande que...?', '¿Puede...?']
  };

  B.AYUDAS.roleplay = {
    titulo: 'Guion para hablar según con quién estás',
    pasos: [
      '1. Saluda según la formalidad → «¡Hola!» (cercano) o «Buenos días, perdone...» (formal).',
      '2. Explica tu mensaje claro y sin gritar → «Quería pedirle / decirte...»',
      '3. Escucha la respuesta y despídete → «Muchas gracias, hasta luego.»'
    ],
    conectores: ['Buenos días', 'Perdone', 'Por favor', '¿Podría...?', 'Me gustaría...', 'Lo siento', 'Muchas gracias']
  };

  B.AYUDAS.debate = {
    titulo: 'Cómo dar tu opinión y argumentar',
    pasos: [
      '1. Di tu postura clara → «En mi opinión... / Creo que sí / no...»',
      '2. Da al menos dos motivos → «En primer lugar, porque... Además...»',
      '3. Pon un ejemplo y escucha al otro → «Por ejemplo... / Entiendo tu idea, pero...»'
    ],
    conectores: ['En mi opinión', 'Creo que', 'Porque', 'En primer lugar', 'Además', 'Por ejemplo', 'Sin embargo', 'En conclusión']
  };

  B.AYUDAS.recita = {
    titulo: 'Consejos para leer, contar y recitar bien',
    pasos: [
      '1. Respira tranquilo antes de empezar y mira al grupo.',
      '2. Habla despacio y abre bien la boca para vocalizar cada sílaba.',
      '3. Haz una pausa corta en / y una pausa más larga en // o punto.'
    ],
    conectores: ['Volumen claro', 'Sin correr', 'Pausa en coma', 'Mirar al público', 'Expresividad', 'Buena postura']
  };

  // Exportar todo dentro de window.BANCOS_ORAL
  Object.assign(B, {
    CABEZA_ANIMALES,
    CABEZA_PROFESIONES,
    CABEZA_LUGARES,
    CABEZA_PREGUNTAS,
    ROLEPLAY_PERSONAJES,
    ROLEPLAY_METAS,
    RETOS_BLOQUES,
    ARGUMENTA,
    ENTREVISTAS,
    DEBATES,
    TRABALENGUAS,
    ADIVINANZAS,
    POEMAS,
    CUENTA_HISTORIAS
  });
})();
