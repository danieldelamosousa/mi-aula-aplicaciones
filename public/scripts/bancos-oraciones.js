(()=>{
const subjects=`La niña|👧|curiosa,alegre,tranquila
Los niños|👦👦|atentos,rápidos,alegres
La maestra|👩‍🏫|atenta,amable,creativa
Las amigas|👧👧|inquietas,divertidas,curiosas
El abuelo|👴|cariñoso,simpático
Mi hermana|👩|pequeña,valiente
El cocinero|👨‍🍳|experto,cuidadoso
La médica|👩‍⚕️|paciente,joven
Las vecinas|👩👩|amables,mayores
El jardinero|🧑‍🌾|trabajador,alegre
Los exploradores|🧭|valientes,prudentes
Mi primo|👦|travieso,pequeño
La deportista|🏃‍♀️|veloz,fuerte
El músico|🎻|talentoso,joven
Las científicas|🔬|ingeniosas,observadoras
La pintora|👩‍🎨|imaginativa,creativa
Los alumnos|🎒|nuevos,participativos
El turista|📷|despistado,viajero
La abuela|👵|simpática,cariñosa
El carpintero|🪚|hábil,experto
La veterinaria|🐾|cuidadosa,amable
Las primas|👭|pequeñas,traviesas
El escritor|📚|famoso,creativo
Los excursionistas|🥾|cansados,felices
La familia|🏡|numerosa,viajera
Mis amigos|🧑‍🤝‍🧑|generosos,aventureros
El equipo|⚽|local,visitante
El fotógrafo|📸|profesional,paciente
Las hermanas|👧👧|mayores,pequeñas
Los vecinos|🏘️|solidarios,alegres`.split('\n').map(s=>s.split('|'));
const actions=`Naturaleza|observa|una flor,un pájaro,una mariposa,un árbol
Naturaleza|busca|una flor,un pájaro,una mariposa,un árbol
Naturaleza|fotografía|un paisaje,una ardilla,un nido
Naturaleza|planta|una semilla,un rosal,un pino
Colegio|dibuja|una flor,un pájaro,una mariposa,un árbol
Colegio|lee|un cuento,un poema,una noticia
Colegio|escribe|una carta,una historia,una receta
Colegio|resuelve|un problema,un acertijo,una duda
Colegio|ordena|los libros,los lápices,las fichas
Colegio|prepara|una exposición,un mural,una maqueta
Deporte|lanza|una pelota,un disco,un balón
Deporte|golpea|la pelota,el volante,el balón
Deporte|practica|natación,atletismo,baloncesto
Deporte|organiza|un torneo,una carrera,un partido
Casa|cocina|una sopa,unas lentejas,una tortilla
Casa|lava|la fruta,la ropa,los platos
Casa|recoge|los juguetes,la mesa,la ropa
Casa|corta|el pan,las zanahorias,la tela
Viajes|visita|un museo,un castillo,un pueblo
Viajes|recorre|un sendero,una calle,el paseo
Viajes|consulta|un mapa,una guía,el horario
Viajes|cruza|el puente,la plaza,la calle
Arte|pinta|un retrato,un paisaje,un mural
Arte|toca|la guitarra,el piano,el tambor
Arte|canta|una canción,una nana,un villancico
Arte|ensaya|una obra,un baile,una canción
Animales|cuida|un gato,una tortuga,un conejo
Animales|alimenta|a los patos,al perro,a las gallinas
Animales|acaricia|al caballo,al conejo,al gato
Animales|rescata|a una ardilla,a un perro,a un gatito`.split('\n').map(s=>s.split('|'));
const places=['','en el parque','junto al río','en el jardín','en la escuela','en casa','en la biblioteca','en el patio','en el campo','en la playa','en el bosque','en el pueblo','en la ciudad','en el aula','en el polideportivo','en la plaza','junto al puente','en Zaragoza','en la montaña','cerca del colegio','en el huerto'];
const times=['','cada mañana','por la tarde','los domingos','al amanecer','a mediodía','durante el recreo','después de clase','cada noche','todos los días','los viernes','en primavera','durante las vacaciones','al anochecer','cada semana','antes de cenar'];
const goals=['','para un proyecto','para la exposición de clase','para aprender','para divertirse','para ayudar','para practicar','para investigar','para compartirlo con la clase','para mejorar','para una fiesta','para sorprender a su familia','para el concurso','para una excursión','para cuidar el entorno','para colaborar'];
window.Oraciones={subjects,actions,places,times,goals};
})();
