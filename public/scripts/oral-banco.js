(()=>{
 const B=window.BANCOS_ORAL;
 const svg=body=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 260"><rect width="360" height="260" rx="24" fill="#ecf7fb"/>'+body+'</svg>');
 const pic=(v,x=180,y=193,size=172)=>`<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" font-family="Apple Color Emoji, Segoe UI Emoji, Noto Color Emoji, sans-serif">${v}</text>`;
 const rows=str=>str.split('\n').map(line=>{const [icono,nombre,...tags]=line.split(' ');return {icono,nombre:nombre.replaceAll('_',' '),tags};});
 const things=rows(`🪑 Silla asiento patas respaldo sentar madera
🛋️ Sofá salón cojines descanso asiento blando
🪞 Espejo reflejo mirar cristal baño imagen
🧹 Escoba barrer suelo palo limpiar polvo
🧽 Esponja agua jabón frotar suave limpiar
🧺 Cesta asas guardar mimbre ropa llevar
🧻 Papel_higiénico rollo baño blanco suave limpiar
🪥 Cepillo_de_dientes boca pasta limpiar cerdas baño
🧼 Jabón espuma lavar manos agua olor
🛏️ Almohada cabeza dormir suave cama funda
🛁 Bañera baño agua ducha espuma lavar
🚪 Puerta abrir cerrar llave entrar madera
🧴 Champú pelo lavar ducha bote espuma
👕 Camiseta ropa vestir manga algodón cuello
🧦 Calcetines pies zapatos ropa par lana
🧣 Bufanda cuello frío invierno lana abrigo
🍴 Tenedor pinchar comer mesa dientes metal
🥄 Cuchara sopa comer mesa metal cubierto
🍽️ Plato comida mesa redondo servir vajilla
🥣 Cuenco desayuno cereales hondo sopa leche
🍳 Sartén freír cocina mango aceite huevo
🫖 Tetera té caliente agua servir asa
🥤 Pajita beber tubo vaso succionar refresco
🧂 Salero sal blanco comida agujeros cocina
🥢 Palillos comer dos madera arroz sujetar
🧊 Hielo frío agua cubito congelar derretir
🖊️ Bolígrafo tinta escribir papel azul punta
📏 Regla medir centímetros recta línea dibujar
🖍️ Cera color pintar dibujo papel trazo
🖌️ Pincel pintura pelo agua dibujo mango
📎 Clip papel juntar sujetar metal hojas
✉️ Sobre carta sello correo enviar papel
📐 Escuadra triángulo ángulo dibujo regla medir
📌 Chincheta pinchar pared punta papel corcho
🧮 Ábaco contar bolas números sumar madera
📒 Agenda tareas recordar deberes días escribir
🎒 Estuche lápices guardar cremallera bolígrafos colegio
📱 Móvil llamar pantalla teléfono mensajes bolsillo
💻 Portátil ordenador teclado pantalla internet trabajo
🖨️ Impresora papel tinta imprimir hojas ordenador
🎧 Auriculares música oídos escuchar sonido cables
🎤 Micrófono voz cantar sonido hablar escenario
🔋 Pila energía electricidad aparato carga batería
💡 Bombilla luz lámpara encender iluminar cristal
🔦 Linterna luz pilas noche oscuro alumbrar
🥁 Tambor golpear música baquetas ritmo sonido
🎻 Violín cuerda arco música tocar madera
🪁 Cometa viento volar hilo cielo papel
🛼 Patines ruedas pies deslizar pista equilibrio
🛹 Monopatín tabla ruedas parque pie equilibrio
⛺ Tienda_de_campaña dormir acampar tela campo noche
🥽 Gafas_de_buceo nadar ojos agua piscina ver`);
 const animals=rows(`🐘 Elefante trompa orejas gris grande colmillos
🦒 Jirafa cuello manchas alta árbol hojas
🦓 Cebra rayas blanco negro caballo sabana
🐅 Tigre rayas naranja felino selva garras
🦁 León melena rugir sabana felino rey
🐼 Panda oso bambú blanco negro China
🐨 Koala árbol Australia hojas dormir gris
🦘 Canguro saltar bolsa Australia patas cría
🐒 Mono árbol plátano cola trepar selva
🦊 Zorro bosque astuto cola naranja hocico
🐺 Lobo manada aullar luna bosque perro
🐻 Oso miel grande pelaje bosque invierno
🐿️ Ardilla nueces cola árbol bosque saltar
🦉 Búho noche ojos ave volar plumas
🦅 Águila volar garras pico montaña plumas
🦩 Flamenco rosa pata ave agua pico
🐧 Pingüino hielo blanco negro frío nadar
🐬 Delfín mar saltar nadar aletas mamífero
🐳 Ballena grande mar agua soplar mamífero
🐙 Pulpo ocho tentáculos mar tinta ventosas
🦀 Cangrejo pinzas lado mar playa patas
🐌 Caracol concha lento lluvia casa arrastrar
🦋 Mariposa alas colores volar oruga flores
🐞 Mariquita puntos rojo negro insecto alas`);
 const jobs=rows(`👩‍🌾 Agricultora campo sembrar plantas tractor cosecha
👷 Albañil ladrillos paredes construir obra cemento
🧑‍✈️ Piloto avión volar cielo aeropuerto viajar
👩‍🎨 Pintora cuadro pincel colores arte pintura
👨‍🔧 Mecánico coche arreglar motor taller herramientas
👩‍🔬 Científica laboratorio investigar experimento bata descubrir
🧑‍⚖️ Juez leyes tribunal justicia sentencia juicio
👩‍💻 Programadora ordenador código aplicación software teclado
🧑‍🚒 Socorrista piscina salvar nadar playa vigilar
🧑‍🍳 Panadera pan horno harina masa amasar
🧑‍🎤 Cantante canción voz escenario música micrófono
📸 Fotógrafa fotos cámara imagen retrato luz
📬 Cartero cartas buzón repartir correo sobres
🚌 Conductora autobús volante carretera pasajeros conducir
🪚 Carpintero madera muebles sierra taller cortar
🧵 Modista coser aguja tela ropa hilo`);
 const sites=rows(`🏟️ Estadio fútbol gradas partido público deporte
🎬 Cine película pantalla palomitas butacas sala
🎪 Circo carpa payaso trapecio espectáculo función
🏕️ Camping tienda dormir montaña vacaciones acampar
🏜️ Desierto arena seco calor cactus agua
🏝️ Isla mar tierra rodeada palmera agua
🌲 Bosque árboles hojas animales sendero verde
🏔️ Montaña cima subir alta nieve roca
🏙️ Ciudad edificios calles coches personas tiendas
🏫 Aula pupitres pizarra clase colegio aprender
🏊 Piscina agua nadar bañador verano cloro
🛫 Aeropuerto avión viajar maleta volar pista
🚉 Estación tren vías andén billete viaje
⚓ Puerto barcos mar muelle navegar agua
🍽️ Restaurante comer camarero mesa carta pedir
🏨 Hotel dormir habitación vacaciones recepción viaje
🏦 Banco dinero ahorrar billetes cuenta monedas
🏤 Correos cartas sellos enviar paquetes buzón`);
 const extra=rows(`🍓 Fresa roja fruta pequeña semillas dulce
🍉 Sandía verano verde roja fruta agua
🍐 Pera fruta árbol verde dulce semilla
🍒 Cereza roja pequeña fruta hueso pareja
🍊 Naranja zumo fruta gajos cítrico color
🍋 Limón ácido amarillo fruta zumo cítrico
🍇 Uva racimo fruta vino verde diciembre
🥕 Zanahoria naranja conejo verdura raíz comer
🥔 Patata frita tierra tortilla tubérculo comer
🍅 Tomate rojo ensalada salsa huerto fruta
🥦 Brócoli verde verdura árbol comer cocinar
🥬 Lechuga ensalada verde hojas huerto verdura
🧀 Queso leche ratón amarillo curado agujeros
🥚 Huevo gallina cáscara tortilla clara yema
🍕 Pizza queso redonda horno Italia tomate
🍪 Galleta dulce desayuno leche horno crujiente
🥛 Leche vaca blanca beber vaso desayuno
🍯 Miel abejas dulce flores tarro amarilla
🎂 Tarta cumpleaños velas dulce pastel celebrar
🍿 Palomitas cine maíz comer película sal
🌙 Luna noche cielo satélite estrellas blanca
⭐ Estrella cielo noche brillar luz punta
☁️ Nube cielo lluvia blanca agua gris
🌈 Arcoíris colores lluvia sol cielo siete
🌬️ Viento aire soplar mover hojas fuerte
🌊 Ola mar agua playa surf espuma
🌳 Árbol tronco ramas hojas bosque sombra
🌻 Girasol amarillo flor semillas planta sol
🌹 Rosa flor espinas pétalos roja jardín
🌵 Cactus pinchos desierto verde planta agua
🍂 Hoja árbol verde otoño planta rama
🍄 Seta bosque sombrero hongo otoño suelo
🪨 Piedra roca dura suelo montaña gris
🌍 Tierra mundo planeta azul suelo vivir
🔥 Fuego calor quemar rojo llama humo
💧 Agua beber líquido río lluvia vaso
🎹 Piano teclas blanco negro música tocar
🎺 Trompeta soplar metal sonido música viento
🎷 Saxofón viento soplar música metal jazz
⚽ Fútbol balón gol portería equipo campo
🏀 Baloncesto canasta pelota botar equipo puntos
🎾 Tenis raqueta pelota red pista jugar
🏓 Pimpón mesa pala pelota red jugar
🥅 Portería gol red balón fútbol marcar
🏆 Trofeo ganar premio copa campeón competición
🏅 Medalla ganar cuello oro premio plata
🎲 Dado puntos lanzar seis cubo juego
♟️ Ajedrez tablero piezas rey reina peón
🧩 Puzle piezas encajar imagen montar juego
🎨 Pintura color pincel cuadro dibujo arte
🎁 Regalo sorpresa cumpleaños caja dar lazo
🎈 Globo aire inflar volar fiesta colores
🎉 Fiesta celebrar música amigos baile cumpleaños
💌 Carta escribir sobre enviar mensaje correo
📅 Semana siete días lunes domingo tiempo
🌅 Amanecer mañana sol salir cielo día
🌇 Atardecer tarde sol noche cielo naranja
🛴 Patinete ruedas pie manillar calle deslizar
🚗 Coche ruedas carretera motor conducir viajar
🚢 Barco mar navegar agua puerto viajar
🚁 Helicóptero volar hélice aire cielo avión
🚀 Cohete espacio luna despegar astronauta volar
🚦 Paso_de_peatones cruzar calle rayas blanco coches
🚜 Tractor campo ruedas tierra motor granja
🚕 Taxi coche pagar viaje ciudad conductor
🛶 Canoa remar agua río barco madera
🛷 Trineo nieve deslizar invierno montaña bajar
🧤 Guantes manos frío dedos invierno lana
🧢 Gorra cabeza sol visera llevar verano
👑 Corona rey reina cabeza oro príncipe
💍 Anillo dedo joya oro mano redondo
👓 Gafas ojos ver lentes cara cristal
👢 Bota pie lluvia calzado barro invierno
🧥 Abrigo frío invierno ropa manga calor
🎭 Máscara cara disfraz carnaval ocultar teatro
🧸 Peluche juguete oso suave abrazar dormir`);
 things.forEach((v,i)=>B.OBJETOS.push({...v,id:'objx'+i,img:svg(pic(v.icono)),cat:i<16?'casa':i<26?'cocina':i<37?'colegio':i<45?'tecnologia':'aventura',pista:'Relaciona estas pistas: '+v.tags.slice(1,4).join(' · ')}));
 for(const [list,key] of [[animals,'ANIMALES'],[jobs,'PROFESIONES'],[sites,'LUGARES']]){
  list.forEach((v,i)=>B['CABEZA_'+key].push({...v,id:key+i,img:svg(pic(v.icono)),pistas:[v.tags.slice(2,4).join(' · '),v.tags.slice(0,2).join(' · ')]}));
 }
 [...sites,...jobs.slice(0,12)].forEach((v,i)=>B.GUIAS_DESCRIBE.push({titulo:v.nombre,tipo:i<18?'lugar':'persona',icono:v.icono,pasos:i<18?['¿Dónde está?','¿Qué ves cerca y lejos?','¿Qué se oye allí?','¿Qué harías en ese lugar?']:['¿Qué trabajo realiza?','¿Qué herramientas utiliza?','¿Dónde trabaja?','Cuenta un día en su trabajo.']}));
 const people=['👧🏻','👦🏽','👩🏿‍🦱','👨🏻‍🦰','👵🏼','👴🏾'],colors=['azul','verde','morado','naranja'];
 'Ada Ivo Luna Omar Rita Juan Inés Dani Iris Teo Eva Axel Amira Pau Ana Nico Sara Max Lila Tomás Alba Jorge Celia Enzo'.split(' ').forEach((nombre,i)=>{
  const j=Math.floor(i/6),prop=things[i];
  B.AVATARES.push({id:'persona'+i,nombre,img:svg(`<circle cx="180" cy="130" r="127" fill="${['#83c8ff','#91dc92','#ce99fb','#ffb663'][j]}"/>`+pic(people[i%6],168,190,170)+pic(prop.icono,270,240,82)),rasgos:['fondo '+colors[j],'lleva un objeto','se relaciona con '+prop.tags[1],'tiene '+prop.nombre.toLowerCase()]});
 });
 const all=[...things,...animals,...jobs,...sites,...extra];
 all.forEach((v,i)=>{
  v.category=i<52?'Objetos':i<76?'Animales':i<92?'Profesiones':i<110?'Lugares':i<130?'Alimentos':i<146?'Naturaleza':'Vida diaria';
 });
 const distributed=all.map((_,i)=>all[(i*29)%all.length]);
 distributed.forEach((v,i)=>{
  const level=i<75?0:i<114?1:i<147?2:3;
  (B.TABU[level]??=[]).push({...v,palabra:v.nombre.toUpperCase(),prohibidas:v.tags.slice(0,[0,1,3,5][level]),pista:level===3?'Prueba a contar una situación relacionada con '+v.category.toLowerCase()+'.':'Piensa en «'+v.tags[4]+'».'});
 });
 // Mantener también las tarjetas originales del docente.
 for(const level of [1,2,3])for(const v of B.TABU[level]){v.category??='Clásicas';v.prohibidas=v.prohibidas.slice(0,[0,1,3,5][level]);}
 const scenes=Array.from({length:50},(_,i)=>{
  const s=Escenas[i%30],prop=things[i],animal=animals[i%animals.length];
  const art=[s.site,s.icon,prop.icono,animal.icono,s.art[i%5],extra[i].icono];
  function draw(change=false){
   const parts=art.slice();
   if(change){parts[2]=things[(i+1)%52].icono;[parts[3],parts[5]]=[parts[5],parts[3]];}
   return svg('<path fill="#cfebc3" d="M0 120Q160 80 360 130V260H0Z"/>'+parts.map((v,k)=>pic(v,62+k%3*118,k<3?107:232,88)).join(''));
  }
  return {id:'mural'+i,titulo:s.name+' y '+animal.nombre.toLowerCase()+' · '+prop.nombre.toLowerCase(),cat:['escuela','familia','naturaleza','ciudad'][i%4],palabras:[s.name,prop.nombre,animal.nombre,extra[i].nombre],img:draw(),changed:draw(true),art};
 });
 B.ESCENAS.push(...scenes);
 const dice=[
  ['Personaje','🧙 Maga','🧑‍🚀 Astronauta','🐉 Dragón','🧑‍🌾 Agricultora','🤖 Robot','🕵️ Detective'],
  ['Lugar','🌲 Bosque','🏰 Castillo','🌋 Volcán','🏫 Escuela','🏝️ Isla','🚀 Nave'],
  ['Objeto','🗝️ Llave','📜 Mapa','🎒 Mochila','🔦 Linterna','🪞 Espejo','🧭 Brújula'],
  ['Problema','🌧️ Tormenta','🌀 Se pierde','⏳ Falta tiempo','🔒 Puerta cerrada','🕳️ Caída','🌑 Apagón'],
  ['Emoción','😟 Miedo','😄 Alegría','😮 Sorpresa','😠 Enfado','😢 Tristeza','😌 Calma'],
  ['Desenlace','🤝 Acuerdo','💎 Descubrimiento','🎉 Celebración','🛟 Rescate','🏠 Vuelta a casa','🌈 Nuevo comienzo']
 ].map(([nombre,...faces],i)=>({id:'tema'+i,nombre,color:'#435c88',bg:'#e6edff',caras:faces.map(v=>({img:svg(pic(v.split(' ')[0])),texto:v.slice(v.indexOf(' ')+1)}))}));
 window.OralBank={dice,scenes,things,animals,all,svg,pic};
})();
