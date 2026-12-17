// Los corchetes delimitan la pieza que se revisa. Forma propuesta | corrección.
(()=>{
const cases=[];
function push(area,grade,topic,line,why,picture=''){
 cases.push({id:cases.length,area,grade,topic,line,why,picture});
}
const rows=s=>s.trim().split('\n').map(l=>l.split('|'));
const nouns=rows(`El|gato|negro|duerme|en el sofá
La|rana|verde|salta|en la charca
El|niño|pequeño|lee|en la biblioteca
La|niña|alta|juega|en el patio
El|perro|blanco|corre|por el parque
La|tortuga|lenta|camina|por la arena
El|pájaro|amarillo|canta|en el árbol
La|abeja|pequeña|vuela|entre las flores
El|caballo|negro|galopa|por el campo
La|maestra|atenta|escribe|en la pizarra
El|alumno|nuevo|dibuja|en la libreta
La|vecina|simpática|compra|en el mercado
El|patito|amarillo|nada|en el estanque
La|ardilla|roja|trepa|por el tronco
El|conejo|blanco|come|en el huerto`);
for(let g=1;g<=4;g++){
 for(let i=0;i<10+5*g;i++){
  const [det,n,adj,v,place]=nouns[i%15],female=det==='La',plural=i>=15;
  const article=plural?(female?'Las':'Los'):det;
  const tail=plural?'s':'',subject=n+tail,verb=v+(plural?'n':'');
  const pattern=(i+g)%(g===1?2:g===2?3:4);
  const adjective=g>1?adj+tail+' ':'';
  const end=(g>2?' '+place:'')+'.';
  if(pattern===0)push(0,g,'Género','['+(female?(plural?'Los':'El'):(plural?'Las':'La'))+'|'+article+'] '+subject+' '+adjective+verb+end,'El artículo debe tener el mismo género que «'+subject+'».');
  if(pattern===1)push(0,g,'Concordancia verbal',article+' '+subject+' '+adjective+'['+v+(plural?'':'n')+'|'+verb+']'+end,'El verbo concuerda con el sujeto en número.');
  if(pattern===2)push(0,g,'Adjetivos',article+' '+subject+' ['+adj+(plural?'':'s')+'|'+adj+tail+'] '+verb+end,'El adjetivo concuerda en número con «'+subject+'».');
  if(pattern===3)push(0,g,'Determinantes','['+(female?(plural?'Esta':'Estas'):(plural?'Este':'Estos'))+'|'+(female?(plural?'Estas':'Esta'):(plural?'Estos':'Este'))+'] '+subject+' '+adjective+verb+end,'El demostrativo debe tener el mismo número que el sustantivo.');
 }
}
const spell=rows(`Mi [gatoo|gato] duerme.|Letras
La [zopa|sopa] está fría.|Letras
Ana bebe [aua|agua].|Letras
El pato [nadaa|nada].|Letras
La luna [briya|brilla].|LL e Y
La [yave|llave] abre la puerta.|LL e Y
Mi amiga [ana|Ana] canta.|Mayúsculas
El perro se llama [toby|Toby].|Mayúsculas
[mi|Mi] casa es azul.|Mayúsculas
[el|El] sol calienta.|Mayúsculas
Veo una [vacae|vaca].|Letras
La [pelotaa|pelota] rueda.|Letras
Leo un [libo|libro].|Letras
Pinto una [for|flor].|Letras
[la|La] niña juega.|Mayúsculas
El [pero|perro] ladra.|R y RR
El [buro|burro] rebuzna.|R y RR
La [tore|torre] es alta.|R y RR
El [caro|carro] lleva heno.|R y RR
El [canpo|campo] está verde.|M antes de P y B
Toco el [tanbor|tambor].|M antes de P y B
Suena la [canpana|campana].|M antes de P y B
La [sonbra|sombra] es larga.|M antes de P y B
Mi [anbiente|ambiente] es tranquilo.|M antes de P y B
Vamos de [canpamento|campamento].|M antes de P y B
Vivo en [aragón|Aragón].|Mayúsculas
El río [ebro|Ebro] pasa por Zaragoza.|Mayúsculas
El [ueco|hueco] es pequeño.|H
La [oja|hoja] es verde.|H
El [uevo|huevo] se rompe.|H
Mi [ermano|hermano] lee.|H
La [vota|bota] es de cuero.|B y V
El [varco|barco] navega.|B y V
El [biento|viento] sopla.|B y V
Salta la [rrana|rana].|R y RR
El [arbol|árbol] da sombra.|Tildes
El [pajaro|pájaro] canta.|Tildes
Uso un [lapiz|lápiz] azul.|Tildes
El [camion|camión] llegó temprano.|Tildes
El [avion|avión] aterriza.|Tildes
Tengo un [balon|balón] rojo.|Tildes
La [musica|música] suena.|Tildes
Mi [medico|médico] trabaja aquí.|Tildes
La [brujula|brújula] indica el norte.|Tildes
Reparamos la [maquina|máquina].|Tildes
El [jato|gato] bebe leche.|G y J
La [girafa|jirafa] tiene el cuello largo.|G y J
La [jente|gente] espera.|G y J
Me gusta el [agedrez|ajedrez].|G y J
El [relog|reloj] marca las seis.|G y J
Vimos una [ovega|oveja].|G y J
Guardo el [jugete|juguete] en la caja.|G y J
Suena la [gitarra|guitarra].|G y J
La [vienvenida|bienvenida] fue alegre.|B y V
El [biajero|viajero] descansa.|B y V
La [vufanda|bufanda] abriga.|B y V
Leo una [abentura|aventura].|B y V
El [vibliotecario|bibliotecario] ordenó los libros.|B y V
La [conpra|compra] pesa mucho.|M antes de P y B
El [onbligo|ombligo] está en el abdomen.|M antes de P y B
Viajamos a [huesca|Huesca].|Mayúsculas
Mi amiga [irene|Irene] juega al tenis.|Mayúsculas
La montaña está [elada|helada].|H
El [ielo|hielo] se derrite.|H
Hoy [ay|hay] tres libros.|H
Ayer [ubo|hubo] tormenta.|H
He [echo|hecho] un dibujo.|H
María [a|ha] venido.|H
El río [a|ha] crecido mucho.|H
Los niños [an|han] terminado.|H
El [ospital|hospital] abre todo el día.|H
La [istoria|historia] termina bien.|H
Nosotros [emos|hemos] viajado juntos.|H
El [rio|río] baja lleno.|Tildes
El [buho|búho] caza de noche.|Tildes
Este [pais|país] es grande.|Tildes
La [sandia|sandía] es dulce.|Tildes
La [raiz|raíz] absorbe agua.|Tildes
El [maiz|maíz] es amarillo.|Tildes
La [viblioteca|biblioteca] abre pronto.|B y V
El [murcielago|murciélago] sale de noche.|Tildes
El [telefono|teléfono] sonó.|Tildes
Estudio [matematicas|matemáticas] cada día.|Tildes
La calle está [vacia|vacía].|Tildes
El [autobus|autobús] llega tarde.|Tildes
El niño [cantava|cantaba] muy bien.|B y V
La gata [saltava|saltaba] por el jardín.|B y V
Mi primo [dibujava|dibujaba] coches.|B y V
Yo [jugava|jugaba] en el patio.|B y V
Ellas [bailavan|bailaban] juntas.|B y V
Vamos a [escrivir|escribir] un cuento.|B y V
Debemos [recivir|recibir] a las visitas.|B y V
Mi [equipage|equipaje] pesa poco.|G y J
El [paisage|paisaje] es precioso.|G y J
Leí un [mensage|mensaje] de Ana.|G y J
El [viage|viaje] fue corto.|G y J
Vimos un [pinguino|pingüino] en el zoo.|G y J
La [cigueña|cigüeña] hizo su nido.|G y J
El [ferrocaril|ferrocarril] cruza la ciudad.|R y RR
Caminamos [alrrededor|alrededor] de la casa.|R y RR`);
spell.forEach(([start,right,topic],i)=>{
 const why={'Mayúsculas':'Los nombres propios y el inicio de oración llevan mayúscula.','M antes de P y B':'Delante de p y b se escribe m.','R y RR':'El sonido fuerte entre vocales se escribe rr. Al principio y después de l se escribe r.','H':'La h no suena, pero forma parte de esta palabra.','Tildes':'La sílaba tónica y las reglas de acentuación indican dónde poner la tilde.','B y V':'La escritura correcta de esta palabra distingue la b de la v.','G y J':'Comprueba cómo se representa el sonido con g, gu, gü o j.','LL e Y':'Aunque suenen igual, esta palabra lleva ll.','Letras':'Todas las letras de la palabra deben aparecer en orden.'};
 const word=right.split(']')[0];
 let reason=why[topic];
 if(topic==='Tildes'){
   if(['árbol','lápiz'].includes(word))reason='Es llana y termina en consonante distinta de n o s.';
   else if(['camión','avión','balón','autobús'].includes(word))reason='Es aguda y termina en n o s.';
   else if(['río','búho','país','sandía','raíz','maíz','vacía'].includes(word))reason='La vocal cerrada tónica lleva tilde y forma un hiato.';
   else reason='Todas las palabras esdrújulas llevan tilde.';
 }
 if(/aba(n)?$/.test(word))reason='Las terminaciones -aba y -aban del imperfecto se escriben con b.';
 if(/aje$/.test(word))reason='Las palabras terminadas en -aje se escriben con j.';
 if(word.includes('ü'))reason='La diéresis indica que la u suena en güe o güi.';
 if(['ha','han','hemos','hecho','hubo','hay'].includes(word))reason=word==='hecho'?'El participio de hacer lleva h.':'Es una forma del verbo haber y se escribe con h.';
 push(1,i<15?1:i<35?2:i<65?3:4,topic,start+'|'+right,reason);
});

const senses=rows(`🐈|El gato [ladra|maúlla].
🐕|El perro [maúlla|ladra].
👂|Oigo con los [ojos|oídos].
👁️|Veo con los [pies|ojos].
🦶|Camino con los [oídos|pies].
☀️|El sol da [oscuridad|luz].
🍋|Este limón es [azul|amarillo].
🍓|Esta fresa es [verde|roja].
🐟|El pez [vuela|nada].
🧊|El hielo está [caliente|frío].
🌧️ ☂️|Si llueve, me protejo con un [tenedor|paraguas].
🐝 🍯|Las abejas hacen [pan|miel].
📖|Un libro sirve para [beber|leer].
🖍️|Uso la cera para [correr|pintar].
🥄|Como la sopa con una [tijera|cuchara].
🎂 🕯️|Para apagar las velas tengo que [aplaudir|soplar].
🚲|Una bicicleta tiene dos [alas|ruedas].
❄️ ☃️|Para hacer un muñeco de nieve necesito [arena|nieve].
🛌 🌙|Cuando tengo sueño, voy a [nadar|dormir].
👟|Los zapatos se ponen en los [codos|pies].
🔑 🚪|La llave sirve para [coser|abrir] la puerta.
✂️ 📄|Uso las tijeras para [pegar|cortar] papel.
🪥|Me cepillo los [ojos|dientes].
🔴 🔵|El círculo rojo está a la [derecha|izquierda] del azul.
🐘 🐁|El elefante es más [pequeño|grande] que el ratón.
🌱 🌳|La semilla germina [después|antes] de que crezca el árbol.
🧊 ☀️ 💧|Con el calor el hielo se [congela|derrite].
📅|El lunes va [después|antes] del martes.
🏁|Para acabar una carrera debo cruzar la [salida|meta].
🟢 🟨 🟣|El amarillo está en el [extremo|centro].
☀️ 🌙|Anochece cuando se [levanta|oculta] el sol.
📚|En la biblioteca pido un libro [cocinado|prestado].
✉️|Pegué un sello en el [zapato|sobre] para enviar la carta.
🎒|Guardo mis libros de clase en la [sartén|mochila].
🧭|La brújula sirve para [calentarme|orientarme].
🚦 🔴|Con el semáforo en rojo el coche debe [acelerar|parar].
🥶 🧥|Para abrigarme, me [quito|pongo] el abrigo.
🦉|Un búho es un ave de hábitos [acuáticos|nocturnos].
🐬|El delfín es un [insecto|mamífero].
🍂|En otoño muchos árboles pierden las [raíces|hojas].
🌳 🐦|El pájaro construye un [panal|nido].
🐟 🐟 🐟|Un banco de peces es un [asiento|grupo].
🐭 🧀|El ratón que come queso es un [aparato|animal].
🌡️|El termómetro mide la [distancia|temperatura].
🕰️|Para consultar la hora miro el [mapa|reloj].
📕 📗 📘|El libro verde está [fuera|entre] los otros dos.
🗺️|En un mapa, la leyenda explica los [cuentos|símbolos].
📝|Si reviso mi borrador puedo [multiplicar|corregir] errores.
🧺|Una cesta vacía está [llena|sin objetos].
🔇|Silenciar un altavoz significa [subir|quitar] el sonido.
🛑|Si el tren se detiene, deja de [parar|avanzar].
📰|Una noticia falsa es [verdadera|incorrecta].
🚪|Si la puerta está abierta, lo contrario es [abierta|cerrada].
🧊|Si el agua se congela pasa de líquido a [gas|sólido].
🔬|El microscopio permite observar cosas muy [lejanas|pequeñas].
📆|Si aplazo una reunión, la celebro más [pronto|tarde].
🧯|El extintor sirve para [encender|apagar] incendios.
📚|El índice permite [borrar|localizar] capítulos.
📖|El prólogo se encuentra al [final|principio] del libro.
🌧️ 🌈|Si deja de llover, la lluvia [continúa|cesa].
🌳|La copa de un árbol está en la parte [inferior|superior].
🦅|El pico del águila es una parte de su [cola|cabeza].
✉️|En una carta, el destinatario es quien la [envía|recibe].
🚢|La vela de un barco aprovecha el [fuego|viento].
🌡️ ⬇️|Si la temperatura desciende, el aire se [calienta|enfría].
🚫|Prohibir una acción significa que [sí|no] se permite.
🔋|Una batería descargada necesita [vaciarse|recargarse].
🎭|El público de una obra está formado por los [actores|espectadores].
🏆|Si dos equipos empatan, tienen puntuaciones [distintas|iguales].
🔎|Una lupa permite ver un objeto más [pequeño|grande].`);
senses.forEach(([picture,a,b],i)=>{
 const topic=i<10?'Vocabulario':i<25?'Escenas':i<45?'Coherencia':'Significado en contexto';
 push(2,i<10?1:i<25?2:i<45?3:4,topic,a+'|'+b,'La palabra debe encajar con el sentido de toda la frase y con la imagen.',picture);
});
const punctuation=[
 ['Punto','Cierra la oración que cuenta un hecho con un punto.',[
 'Ana lee','El gato duerme','Hoy hace sol','Luis salta','Mi perro juega','Eva canta','Juan pinta','El pez nada','Veo una casa','Mi amigo corre']],
 ['Interrogación','Las preguntas directas llevan un signo al principio y otro al final.',[
 'Cómo te llamas','Dónde está Sara','Qué hora es','Vienes conmigo','Quién llama']],
 ['Exclamación','Las exclamaciones se abren y se cierran con sus signos.',[
 'Qué frío hace','Qué sorpresa','Qué alegría','Qué bonito','Cuánto ruido']],
 ['Enumeración','Separa los elementos de la lista con comas.',[
 'Traigo pan leche y peras.','Compré lápices gomas y reglas.','Veo nubes lluvia y viento.','Pinté casas árboles y flores.','Llevo botas guantes y bufanda.','Necesito cartón tijeras y pegamento.','Encontré piedras hojas y ramas.','Comemos arroz pescado y fruta.','Visité Zaragoza Huesca y Teruel.','Preparo zumo tostadas y cereales.']],
 ['Vocativo','Separa con una coma el nombre de la persona a la que te diriges.',[
 'Ana ven aquí.','Luis cierra la ventana.','Sara recoge el libro.','Leo pásame la sal.','Elena escucha esta canción.','Mario lávate las manos.','Clara mira ese avión.','Julia ponte el abrigo.','Daniel abre la puerta.','Diego siéntate aquí.']],
 ['Sujeto y verbo','No separes con coma el sujeto de su verbo.',[
 'El perro de mi tía duerme.','Mis mejores amigos llegaron.','Los árboles del parque florecen.','La hermana de Pedro canta.','Los libros del aula desaparecieron.','El tren de Madrid salió.','Los niños de tercero leen.','La última alumna terminó.','Las flores del jardín crecieron.','La maestra de música sonríe.']],
 ['Dos puntos','Usa dos puntos para presentar esta lista.',[
 'Necesito tres materiales papel, lápiz y goma.','Trae dos prendas gorro y bufanda.','Hay dos turnos mañana y tarde.','Prefiero estos colores azul y verde.','Tenemos tres mascotas un perro, un gato y un pez.']],
 ['Cierre de signos','Después del signo final de interrogación o exclamación no se añade punto.',[
 '¿Quién viene hoy?','¡Qué alegría verte!','¿Dónde está el mapa?','¡Cuidado con el escalón!','¿A qué hora salimos?']]
];
punctuation.forEach(([topic,why,lines],k)=>lines.forEach(line=>{
 const w=line.split(' ');
 const idx=[w.length-1,0,w.length-1,1,0,w.length-2,2,w.length-1][k];
 const token=w[idx];
 if(k===1)w[w.length-1]+='?';
 if(k===2)w[0]='¡'+w[0];
 w[idx]=['['+token+'∅|'+token+'.]','['+token+'|¿'+token+']','['+token+'|'+token+'!]','['+token+'|'+token+',]','['+token+'|'+token+',]','['+token+',|'+token+']','['+token+'|'+token+':]','['+token+'.|'+token+']'][k].replace('∅','');
 push(3,[1,2,2,3,3,4,4,4][k],topic,w.join(' '),why);
}));
// Refuerzo U4: signos de apertura/cierre (3.º) y punto y coma (4.º).
[
 [3,'Interrogación','[Cuándo|¿Cuándo] empieza el taller de cuentos?','Las preguntas directas llevan signo de apertura (¿) al principio y de cierre (?) al final.'],
 [3,'Interrogación','¿Te ha gustado ese [chiste|chiste?]','Las preguntas se cierran siempre con el signo final (?).'],
 [3,'Exclamación','[Qué|¡Qué] divertida fue la anécdota de Hugo!','Las exclamaciones llevan signo de apertura (¡) al principio y de cierre (!) al final.'],
 [3,'Exclamación','¡Enhorabuena por ese [mural|mural!]','Las exclamaciones se cierran con el signo final (!).'],
 [4,'Punto y coma','Vera eligió un [cómic,|cómic;] Hugo, una novela; y Nora, un poemario.','Se usa punto y coma (;) para separar elementos de una lista que ya contienen comas.'],
 [4,'Punto y coma','El lunes toca Lengua y [Música,|Música;] el martes, Ciencias y Plástica.','Cuando los grupos de una enumeración ya tienen comas o subgrupos, se separan con punto y coma (;).'],
 [4,'Punto y coma','Por la mañana leímos en el [aula,|aula;] por la tarde preparamos el cartel lector.','El punto y coma (;) separa dos oraciones muy relacionadas entre sí.'],
 [4,'Punto y coma','Llovía mucho al salir de [clase,|clase;] sin embargo, jugamos en el gimnasio.','Delante de conectores como «sin embargo» en oraciones largas se escribe punto y coma (;).'],
 [4,'Punto y coma','El libro era muy [largo,|largo;] por tanto, leímos un capítulo cada día.','Delante de «por tanto» en una oración larga se escribe punto y coma (;).'],
 [4,'Punto y coma','Unos alumnos trajeron [cuentos,|cuentos;] otros ordenaron la estantería.','El punto y coma (;) marca una pausa mayor que la coma entre dos oraciones relacionadas.']
].forEach(([grade,topic,line,why])=>push(3,grade,topic,line,why));
window.CasosLengua=cases;
})();
