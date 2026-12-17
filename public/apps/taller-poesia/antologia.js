// Antología infantil de poemas completos, poesía tradicional, guía rápida y laboratorio de rimas
// Módulo UMD: funciona en navegador (window.AntologiaPoesia) y en Node.js (tests/run.js).
(function () {
  const POETS = [
    {
      id: 'labordeta',
      name: 'José Antonio Labordeta',
      dates: '1935–2010',
      place: 'Zaragoza (Aragón)',
      bio: 'Poeta, profesor, escritor y cantautor aragonés muy querido. Sus versos cantan a la libertad, a la tierra de Aragón, a sus pueblos y a la amistad.',
      color: '#fde68a'
    },
    {
      id: 'becquer',
      name: 'Gustavo Adolfo Bécquer',
      dates: '1836–1870',
      place: 'Sevilla · Monasterio de Veruela (Zaragoza)',
      bio: 'Uno de los poetas más musicales en español. Escribió muchas de sus cartas y versos inspirado por el Moncayo y las tierras de Aragón.',
      color: '#bae6fd'
    },
    {
      id: 'gloria_fuertes',
      name: 'Gloria Fuertes',
      dates: '1917–1998',
      place: 'Madrid',
      bio: 'La poeta de los niños y las niñas. Escribió poemas divertidos, llenos de humor, animales y juegos de palabras.',
      color: '#fde68a'
    },
    {
      id: 'lorca',
      name: 'Federico García Lorca',
      dates: '1898–1936',
      place: 'Granada',
      bio: 'Poeta andaluz muy musical. Sus canciones infantiles hablan de mariposas, lagartos, la luna y el agua.',
      color: '#fed7aa'
    },
    {
      id: 'machado',
      name: 'Antonio Machado',
      dates: '1875–1939',
      place: 'Sevilla',
      bio: 'Maestro y poeta que amaba la naturaleza, las estaciones del año, los caminos y los recuerdos de la escuela.',
      color: '#bbf7d0'
    },
    {
      id: 'alberti',
      name: 'Rafael Alberti',
      dates: '1902–1999',
      place: 'El Puerto de Santa María (Cádiz)',
      bio: 'Poeta marinero y pintor. Llenó sus versos de olas, palomas, barquitos y canciones alegres del mar.',
      color: '#bae6fd'
    },
    {
      id: 'mistral',
      name: 'Gabriela Mistral',
      dates: '1889–1957',
      place: 'Chile',
      bio: 'Maestra y primera autora en español en ganar el Premio Nobel de Literatura. Escribió rondas y nanas muy tiernas.',
      color: '#fbcfe8'
    },
    {
      id: 'jr_jimenez',
      name: 'Juan Ramón Jiménez',
      dates: '1881–1958',
      place: 'Moguer (Huelva)',
      bio: 'Premio Nobel de Literatura y creador de Platero. Sus poemas pintan colores, pájaros, flores y luz.',
      color: '#d9f99d'
    },
    {
      id: 'rosalia',
      name: 'Rosalía de Castro',
      dates: '1837–1885',
      place: 'Galicia',
      bio: 'Gran poeta gallega que escribió en gallego y castellano sobre los ríos, las fuentes, los árboles y su tierra.',
      color: '#ddd6fe'
    },
    {
      id: 'ruben_dario',
      name: 'Rubén Darío',
      dates: '1867–1916',
      place: 'Nicaragua',
      bio: 'Poeta lleno de imaginación y música. Contó cuentos en verso con estrellas, princesas y paisajes fantásticos.',
      color: '#fef08a'
    },
    {
      id: 'miguel_hernandez',
      name: 'Miguel Hernández',
      dates: '1910–1942',
      place: 'Orihuela (Alicante)',
      bio: 'Poeta pastor que escribió versos llenos de cariño hacia la tierra, la luz y la risa de su hijo pequeño.',
      color: '#a7f3d0'
    },
    {
      id: 'samaniego',
      name: 'Félix María de Samaniego',
      dates: '1745–1801',
      place: 'Laguardia (Álava)',
      bio: 'Fabulista clásico que escribió historias divertidas en verso con animales para enseñarnos valores y consejos.',
      color: '#fde68a'
    },
    {
      id: 'iriarte',
      name: 'Tomás de Iriarte',
      dates: '1750–1791',
      place: 'Tenerife',
      bio: 'Autor de fábulas muy famosas en verso, como la del burro que tocó la flauta por casualidad.',
      color: '#fed7aa'
    },
    {
      id: 'popular',
      name: 'Poesía infantil tradicional',
      dates: 'Tradición popular',
      place: 'Cancionero en español',
      bio: 'Rimas, romances y canciones que pasan de abuelos a nietos para jugar en el patio, cantar y aprender el ritmo.',
      color: '#c7d2fe'
    }
  ];

  const POET_BY_ID = Object.fromEntries(POETS.map(p => [p.id, p]));

  const POEMS = [
    {
      id: 'canto-a-la-libertad',
      poetId: 'labordeta',
      title: 'Canto a la libertad',
      level: '3',
      rhymeType: 'Asonante y canto coral',
      theme: 'Esperanza, libertad y convivencia (Aragón)',
      note: 'El poema y canción más emblemático de José Antonio Labordeta, cantado en todo Aragón como himno de esperanza y alegría compartida.',
      stanzas: [
        [
          'Habrá un día en que todos',
          'al levantar la vista,',
          'veremos una tierra',
          'que ponga libertad.'
        ],
        [
          'Hermano, aquí mi mano,',
          'será tuya mi frente,',
          'y tu gesto de siempre',
          'caerá sin levantar',
          'huracanes de miedo',
          'ante la libertad.'
        ],
        [
          'Haremos el camino',
          'en un mismo trazado,',
          'uniendo nuestros hombros',
          'para así levantar',
          'a aquellos que cayeron',
          'gritando libertad.'
        ],
        [
          'Sonarán las campanas',
          'desde los campanarios,',
          'y los campos desiertos',
          'volverán a granar',
          'unas espigas altas',
          'dispuestas para el pan.'
        ],
        [
          'Para un pan que en los siglos',
          'nunca fue repartido',
          'entre todos aquellos',
          'que hicieron lo posible',
          'por empujar la historia',
          'hacia la libertad.'
        ],
        [
          'También será posible',
          'que esa hermosa mañana',
          'ni tú, ni yo, ni el otro',
          'la lleguemos a ver;',
          'pero habrá que forzarla',
          'para que pueda ser.'
        ],
        [
          'Que sea como un viento',
          'que arranque los barrotes',
          'estallando en el aire',
          'nuestro canto de paz.',
          'Habrá un día en que todos',
          'al levantar la vista,',
          'veremos una tierra',
          'que ponga libertad.'
        ]
      ]
    },
    {
      id: 'somos-labordeta',
      poetId: 'labordeta',
      title: 'Somos (versos de Aragón)',
      level: '4',
      rhymeType: 'Verso libre con anáfora',
      theme: 'Identidad, paisaje y pueblos de Aragón',
      note: 'Labordeta repite «Somos» y usa comparaciones con el paisaje aragonés (tierra, cielo, montes y aire).',
      stanzas: [
        [
          'Somos como esos viejos árboles',
          'batidos por el viento',
          'que azota desde el mar.'
        ],
        [
          'Hemos perdido compañeros,',
          'paisajes y esperanzas',
          'en nuestro caminar.'
        ],
        [
          'Vamos echando hacia delante',
          'la sombra de los montes,',
          'el aire y el cantar.'
        ],
        [
          'Somos la tierra y la memoria,',
          'un pueblo que camina',
          'buscando claridad.'
        ]
      ]
    },
    {
      id: 'rima-xxi-becquer',
      poetId: 'becquer',
      title: 'Rima XXI · ¿Qué es poesía?',
      level: 'inicial',
      rhymeType: 'Asonante (poema breve completo)',
      theme: 'Qué es la poesía',
      note: 'Una de las rimas más famosas y breves de Bécquer: solo cuatro versos llenos de ternura.',
      stanzas: [
        [
          '¿Qué es poesía?, dices mientras clavas',
          'en mi pupila tu pupila azul.',
          '¿Qué es poesía? ¿Y tú me lo preguntas?',
          'Poesía... eres tú.'
        ]
      ]
    },
    {
      id: 'volveran-golondrinas',
      poetId: 'becquer',
      title: 'Rima LIII · Volverán las oscuras golondrinas',
      level: '4',
      rhymeType: 'Asonante con paralelismo',
      theme: 'Naturaleza, estaciones y recuerdos',
      note: 'Famosa rima de Bécquer que repite «Volverán...» al principio de las estrofas para hablar del paso del tiempo y la primavera.',
      stanzas: [
        [
          'Volverán las oscuras golondrinas',
          'en tu balcón sus nidos a colgar,',
          'y otra vez con el ala a sus cristales',
          'jugando llamarán.'
        ],
        [
          'Pero aquellas que el vuelo refrenaban',
          'tu hermosura y mi dicha a contemplar,',
          'aquellas que aprendieron nuestros nombres...',
          '¡ésas... no volverán!'
        ],
        [
          'Volverán las tupidas madreselvas',
          'de tu jardín las tapias a escalar,',
          'y otra vez a la tarde aún más hermosas',
          'sus flores se abrirán.'
        ],
        [
          'Pero aquellas, cuajadas de rocío',
          'cuyas gotas mirábamos temblar',
          'y caer como lágrimas del día...',
          '¡ésas... no volverán!'
        ]
      ]
    },
    {
      id: 'senor-don-gato',
      poetId: 'popular',
      title: 'Estaba el señor don Gato',
      level: 'inicial',
      rhymeType: 'Asonante (romance infantil completo)',
      theme: 'Romance infantil con humor y final feliz',
      note: 'Romance tradicional completo: desde la carta de boda hasta que resucita con el olor a sardinas.',
      stanzas: [
        [
          'Estaba el señor don Gato',
          'sentadito en su tejado,',
          'marramamiau, miau, miau,',
          'sentadito en su tejado.'
        ],
        [
          'Ha recibido una carta',
          'por si quiere ser casado,',
          'marramamiau, miau, miau,',
          'por si quiere ser casado,'
        ],
        [
          'con una gatita blanca',
          'sobrina de un gato pardo,',
          'marramamiau, miau, miau,',
          'sobrina de un gato pardo.'
        ],
        [
          'El gato por ir a verla',
          'se ha caído del tejado,',
          'marramamiau, miau, miau,',
          'se ha caído del tejado.'
        ],
        [
          'Se ha roto seis costillas,',
          'el espinazo y el rabo,',
          'marramamiau, miau, miau,',
          'el espinazo y el rabo.'
        ],
        [
          'Ya lo llevan a enterrar',
          'por la calle del Pescado,',
          'marramamiau, miau, miau,',
          'por la calle del Pescado.'
        ],
        [
          'Al olor de las sardinas',
          'el gato ha resucitado,',
          'marramamiau, miau, miau,',
          'el gato ha resucitado.'
        ],
        [
          'Por eso dice la gente:',
          'siete vidas tiene un gato,',
          'marramamiau, miau, miau,',
          'siete vidas tiene un gato.'
        ]
      ]
    },
    {
      id: 'barquito-chiquitito',
      poetId: 'popular',
      title: 'Había una vez un barquito chiquitito',
      level: 'inicial',
      rhymeType: 'Consonante y repetición',
      theme: 'Aventura marina y constancia',
      note: 'Canción poética tradicional completa ideal para trabajar el ritmo y la repetición en voz alta.',
      stanzas: [
        [
          'Había una vez un barquito chiquitito,',
          'había una vez un barquito chiquitito,',
          'que no podía, que no podía,',
          'que no podía navegar.'
        ],
        [
          'Pasaron una, dos, tres, cuatro,',
          'cinco, seis, siete semanas,',
          'y aquel barquito, y aquel barquito,',
          'y aquel barquito navegó.'
        ],
        [
          'Y si esta historia parece corta,',
          'volveremos, volveremos a empezar:',
          'había una vez un barquito chiquitito',
          'que aprendió por fin a navegar.'
        ]
      ]
    },
    {
      id: 'debajo-un-boton',
      poetId: 'popular',
      title: 'Debajo un botón',
      level: 'inicial',
      rhymeType: 'Consonante con eco',
      theme: 'Juego rítmico y humor',
      note: 'Poema tradicional completo que juega con el eco de las últimas sílabas.',
      stanzas: [
        [
          'Debajo un botón, ton, ton,',
          'que encontró Martín, tín, tín,',
          'había un ratón, ton, ton,',
          '¡ay qué chiquitín, tín, tín!'
        ],
        [
          '¡Ay qué chiquitín, tín, tín,',
          'era aquel ratón, ton, ton,',
          'que encontró Martín, tín, tín,',
          'debajo un botón, ton, ton!'
        ]
      ]
    },
    {
      id: 'la-pajara-pinta',
      poetId: 'popular',
      title: 'Estaba la pájara pinta',
      level: '3',
      rhymeType: 'Consonante y canción popular',
      theme: 'Juego de corro y naturaleza',
      note: 'Canción infantil tradicional completa muy popular en los patios escolares.',
      stanzas: [
        [
          'Estaba la pájara pinta',
          'sentada en su verde limón.',
          'Con el pico cortaba la rama,',
          'con la rama cortaba la flor.'
        ],
        [
          '¡Ay, sí! ¡Cuándo la veré yo!',
          '¡Ay, sí! ¡Cuándo la veré yo!'
        ],
        [
          'Me arrodillo a los pies de mi amante,',
          'me levanto constante, constante.',
          'Dame la mano, dame la otra,',
          'dame un besito sobre la boca.'
        ],
        [
          'Daré la media vuelta,',
          'daré la vuelta entera,',
          'con un pasito atrás,',
          'haciendo la reverencia.'
        ]
      ]
    },
    {
      id: 'mariposa-del-aire',
      poetId: 'lorca',
      title: 'Mariposa del aire',
      level: 'inicial',
      rhymeType: 'Asonante y estribillo',
      theme: 'Naturaleza y admiración',
      note: 'Poema completo de Federico García Lorca, uno de los más queridos en Educación Primaria.',
      stanzas: [
        [
          'Mariposa del aire,',
          'qué hermosa eres,',
          'mariposa del aire',
          'dorada y verde.'
        ],
        [
          'Luz de candil,',
          'mariposa del aire,',
          '¡quédate ahí, ahí, ahí!'
        ],
        [
          'No te quieres parar,',
          'pararte no quieres.',
          'Mariposa del aire',
          'dorada y verde.'
        ],
        [
          'Luz de candil,',
          'mariposa del aire,',
          '¡quédate ahí, ahí, ahí!',
          '¡Quédate ahí!',
          'Mariposa, ¿estás ahí?'
        ]
      ]
    },
    {
      id: 'el-lagarto-esta-llorando',
      poetId: 'lorca',
      title: 'El lagarto está llorando',
      level: '3',
      rhymeType: 'Asonante',
      theme: 'Personificación y ternura',
      note: 'Poema completo de Lorca donde dos lagartos viejitos buscan su anillo perdido bajo el sol.',
      stanzas: [
        [
          'El lagarto está llorando.',
          'La lagarta está llorando.',
          'El lagarto y la lagarta',
          'con delantalitos blancos.'
        ],
        [
          'Han perdido sin querer',
          'su anillo de desposados.',
          '¡Ay, su anillito de plomo,',
          'ay, su anillito plomado!'
        ],
        [
          'Un cielo grande y sin gente',
          'monta en su globo a los pájaros.',
          'El sol, capitán redondo,',
          'lleva un chaleco de raso.'
        ],
        [
          '¡Miradlos qué viejos son!',
          '¡Qué viejos son los lagartos!',
          '¡Ay, cómo lloran y lloran,',
          '¡ay!, ¡ay!, cómo están llorando!'
        ]
      ]
    },
    {
      id: 'cancion-tonta',
      poetId: 'lorca',
      title: 'Canción tonta',
      level: 'inicial',
      rhymeType: 'Asonante y diálogo',
      theme: 'Diálogo divertido entre madre e hijo',
      note: 'Poema completo de Lorca ideal para leer a dos voces en clase.',
      stanzas: [
        [
          'Mamá.',
          'Yo quiero ser de plata.',
          'Hijo,',
          'tendrás mucho frío.'
        ],
        [
          'Mamá.',
          'Yo quiero ser de agua.',
          'Hijo,',
          'tendrás mucho frío.'
        ],
        [
          'Mamá.',
          'Bórdame en tu almohada.',
          '¡Eso sí!',
          '¡Ahora mismo!'
        ]
      ]
    },
    {
      id: 'la-primavera-ha-venido',
      poetId: 'machado',
      title: 'La primavera ha venido',
      level: 'inicial',
      rhymeType: 'Consonante (pareados)',
      theme: 'Primavera y naturaleza',
      note: 'Poema completo de Antonio Machado con versos breves, estribillo y la onomatopeya del grillo.',
      stanzas: [
        [
          'La primavera ha venido.',
          'Nadie sabe cómo ha sido.'
        ],
        [
          'Ha despertado la rama,',
          'el almendro ha florecido',
          'y en el campo se escuchaba',
          'el gri gri del grillo.'
        ],
        [
          'La primavera ha venido.',
          'Nadie sabe cómo ha sido.'
        ]
      ]
    },
    {
      id: 'pegasos-lindos-pegasos',
      poetId: 'machado',
      title: 'Pegasos, lindos pegasos',
      level: '4',
      rhymeType: 'Asonante en versos pares',
      theme: 'Recuerdos de la infancia y tiovivo',
      note: 'Poema completo de Machado recordando la alegría de montar en los caballitos de la feria.',
      stanzas: [
        [
          'Pegasos, lindos pegasos,',
          'caballitos de madera.',
          'Yo conocí siendo niño,',
          'la alegría de dar vueltas'
        ],
        [
          'sobre un corcel colorado,',
          'en una noche de fiesta.',
          'En el aire polvoriento',
          'chispeaban las candelas,'
        ],
        [
          'y la noche azul ardía',
          'toda sembrada de estrellas.',
          '¡Alegrías infantiles',
          'que cuestan una moneda'
        ],
        [
          'de cobre, lindos pegasos,',
          'caballitos de madera!'
        ]
      ]
    },
    {
      id: 'dame-la-mano',
      poetId: 'mistral',
      title: 'Dame la mano',
      level: 'inicial',
      rhymeType: 'Consonante',
      theme: 'Amistad y juego en corro',
      note: 'Ronda infantil completa de Gabriela Mistral para celebrar la amistad y el baile.',
      stanzas: [
        [
          'Dame la mano y danzaremos;',
          'dame la mano y me amarás.',
          'Como una sola flor seremos,',
          'como una flor, y nada más.'
        ],
        [
          'El mismo verso cantaremos,',
          'al mismo paso bailarás.',
          'Como una espiga ondularemos,',
          'como una espiga, y nada más.'
        ],
        [
          'Te llamas Rosa y yo Esperanza;',
          'pero tu nombre olvidarás,',
          'porque seremos una danza',
          'en la colina y nada más.'
        ]
      ]
    },
    {
      id: 'dona-primavera',
      poetId: 'mistral',
      title: 'Doña Primavera',
      level: '3',
      rhymeType: 'Consonante',
      theme: 'Personificación de la primavera',
      note: 'Poema completo de Gabriela Mistral con imágenes llenas de flores, colores y alegría.',
      stanzas: [
        [
          'Doña Primavera',
          'viste que es primor,',
          'viste en limonero',
          'y en naranjo en flor.'
        ],
        [
          'Lleva por sandalias',
          'unas anchas hojas,',
          'y por caravanas',
          'unas fucsias rojas.'
        ],
        [
          'Salid a encontrarla',
          'por esos caminos.',
          '¡Va loca de soles',
          'y loca de trinos!'
        ],
        [
          'Doña Primavera',
          'de aliento fecundo,',
          'se ríe de todas',
          'las penas del mundo.'
        ]
      ]
    },
    {
      id: 'verde-verderol',
      poetId: 'jr_jimenez',
      title: 'Verde verderol',
      level: '4',
      rhymeType: 'Consonante alterna (ABAB)',
      theme: 'Naturaleza y canto de pájaros',
      note: 'Poema completo de Juan Ramón Jiménez lleno de color y musicalidad al atardecer.',
      stanzas: [
        [
          'Verde verderol,',
          '¡endulza la puesta del sol!'
        ],
        [
          'Palacio de encanto,',
          'el pinar tardío',
          'arrulla con llanto',
          'la huida del río.'
        ],
        [
          'Allí el nido umbrío',
          'tiene el verderol.',
          'Verde verderol,',
          '¡endulza la puesta del sol!'
        ],
        [
          'La última brisa',
          'es suspiro suave;',
          'el campo divisa',
          'el volar del ave.'
        ],
        [
          'Verde verderol,',
          '¡endulza la puesta del sol!'
        ]
      ]
    },
    {
      id: 'dona-pito-piturra',
      poetId: 'gloria_fuertes',
      title: 'Doña Pito Piturra',
      level: 'inicial',
      rhymeType: 'Consonante y juegos de palabras',
      theme: 'Humor y personaje simpático',
      note: 'Estrofas clásicas de Gloria Fuertes: ritmo alegre, humor y rima fácil para disfrutar leyendo.',
      stanzas: [
        [
          'Doña Pito Piturra',
          'tiene unos guantes,',
          'Doña Pito Piturra',
          'muy elegantes.'
        ],
        [
          'Doña Pito Piturra',
          'tiene un sombrero,',
          'Doña Pito Piturra',
          'con un plumero.'
        ],
        [
          'Doña Pito Piturra',
          'tiene un zapato,',
          'Doña Pito Piturra',
          'le viene ancho.'
        ],
        [
          'Doña Pito Piturra',
          'tiene unos guantes,',
          'Doña Pito Piturra',
          'le están muy grandes.'
        ]
      ]
    },
    {
      id: 'como-se-dibuja-un-nino',
      poetId: 'gloria_fuertes',
      title: 'Cómo se dibuja un niño',
      level: '3',
      rhymeType: 'Consonante y libre',
      theme: 'Creatividad e imaginación',
      note: 'Poema escolar de Gloria Fuertes para leer mientras imaginamos o dibujamos al personaje.',
      stanzas: [
        [
          'Para dibujar un niño',
          'hay que hacerlo con cariño.',
          'Pintarle mucho flequillo,',
          'que esté comiendo un barquillo.'
        ],
        [
          'Muchas pecas en la cara',
          'que se note que es un pillo,',
          'pillo rima con flequillo',
          'y quiere decir travieso.'
        ],
        [
          'Continuemos el dibujo:',
          'redonda cara de queso.',
          'Como es un niño de moda,',
          'bebe jarabe con soda.'
        ]
      ]
    },
    {
      id: 'se-equivoco-la-paloma',
      poetId: 'alberti',
      title: 'Se equivocó la paloma',
      level: '3',
      rhymeType: 'Asonante con estribillo',
      theme: 'Despistes y fantasía',
      note: 'Poema completo de Rafael Alberti con su famoso estribillo musical.',
      stanzas: [
        [
          'Se equivocó la paloma.',
          'Se equivocaba.'
        ],
        [
          'Por ir al norte, fue al sur.',
          'Creyó que el trigo era agua.',
          'Se equivocaba.'
        ],
        [
          'Creyó que el mar era el cielo;',
          'que la noche, la mañana.',
          'Se equivocaba.'
        ],
        [
          'Que las estrellas, rocío;',
          'que la calor, la nevada.',
          'Se equivocaba.'
        ],
        [
          'Que tu falda era tu blusa;',
          'que tu corazón, su casa.',
          'Se equivocaba.'
        ],
        [
          '(Ella se durmió en la orilla.',
          'Tú, en la cumbre de una rama.)'
        ]
      ]
    },
    {
      id: 'el-mar-la-mar',
      poetId: 'alberti',
      title: 'El mar. La mar.',
      level: '3',
      rhymeType: 'Asonante y repetición',
      theme: 'Añoranza del mar',
      note: 'Poema completo de Rafael Alberti: breve, intenso y muy musical.',
      stanzas: [
        [
          'El mar. La mar.',
          'El mar. ¡Sólo la mar!'
        ],
        [
          '¿Por qué me trajiste, padre,',
          'a la ciudad?'
        ],
        [
          '¿Por qué me desenterraste',
          'del mar?'
        ],
        [
          'En sueños, la marejada',
          'me tira del corazón.',
          'Se lo quisiera llevar.'
        ],
        [
          'Padre, ¿por qué me trajiste',
          'acá?'
        ]
      ]
    },
    {
      id: 'adios-rios-adios-fuentes',
      poetId: 'rosalia',
      title: 'Adiós ríos, adiós fuentes',
      level: '4',
      rhymeType: 'Asonante y anáfora',
      theme: 'Cariño por la tierra natal',
      note: 'Versión castellana escolar del célebre poema gallego de Rosalía de Castro.',
      stanzas: [
        [
          'Adiós ríos, adiós fuentes,',
          'adiós regatos pequeños,',
          'adiós vista de mis ojos,',
          'no sé cuándo nos veremos.'
        ],
        [
          'Mi tierra, mi tierra,',
          'tierra donde me crié,',
          'huertecita que quiero tanto,',
          'higueritas que planté.'
        ],
        [
          'Prados, ríos, arboledas,',
          'pinares que mueve el viento,',
          'pajaritos piadores,',
          'casita de mi contento.'
        ],
        [
          'Adiós, gloria; adiós, contento;',
          'dejo la casa donde nací,',
          'dejo la aldea que conozco',
          'por un mundo que no vi.'
        ]
      ]
    },
    {
      id: 'margarita-debayle',
      poetId: 'ruben_dario',
      title: 'A Margarita Debayle (cuento de la estrella)',
      level: '4',
      rhymeType: 'Consonante',
      theme: 'Cuento en verso y fantasía',
      note: 'Las estrofas narrativas clave del famoso cuento en verso de Rubén Darío.',
      stanzas: [
        [
          'Margarita, está linda la mar,',
          'y el viento',
          'lleva esencia sutil de azahar;',
          'yo siento',
          'en el alma una alondra cantar:',
          'tu acento.',
          'Margarita, te voy a contar',
          'un cuento.'
        ],
        [
          'Éste era un rey que tenía',
          'un palacio de diamantes,',
          'una tienda hecha del día',
          'y un rebaño de elefantes.'
        ],
        [
          'Un kiosko de malaquita,',
          'un gran manto de tisú,',
          'y una gentil princesita,',
          'tan bonita,',
          'Margarita,',
          'tan bonita como tú.'
        ],
        [
          'Una tarde la princesa',
          'vio una estrella aparecer;',
          'la princesa era traviesa',
          'y la quiso ir a coger.'
        ],
        [
          'La quería para hacerla',
          'decorar un prendedor,',
          'con un verso y una perla,',
          'una pluma y una flor.'
        ]
      ]
    },
    {
      id: 'nanas-de-la-cebolla',
      poetId: 'miguel_hernandez',
      title: 'Nanas de la cebolla (estrofas de la risa)',
      level: '4',
      rhymeType: 'Asonante y metáfora',
      theme: 'Alegría y ternura',
      note: 'Estrofas más luminosas de las nanas que Miguel Hernández dedicó a la risa de su hijo.',
      stanzas: [
        [
          'Tu risa me hace libre,',
          'me pone alas.',
          'Soledades me quita,',
          'cárcel me arranca.'
        ],
        [
          'Boca que vuela,',
          'corazón que en tus labios',
          'relampaguea.'
        ],
        [
          'Es tu risa la espada',
          'más victoriosa,',
          'vencedor de las flores',
          'y las alondras.'
        ],
        [
          'Rival del sol.',
          'Porvenir de mis huesos',
          'y de mi amor.'
        ]
      ]
    },
    {
      id: 'la-cigarra-y-la-hormiga',
      poetId: 'samaniego',
      title: 'La cigarra y la hormiga',
      level: '3',
      rhymeType: 'Consonante',
      theme: 'Fábula en verso y previsión',
      note: 'Fábula completa de Félix María de Samaniego con su moraleja final.',
      stanzas: [
        [
          'Cantando la cigarra',
          'pasó el verano entero,',
          'sin hacer provisiones',
          'allá para el invierno.'
        ],
        [
          'Los fríos la obligaron',
          'a guardar el silencio',
          'y a acogerse al abrigo',
          'de su estrecho aposento.'
        ],
        [
          'Viose desproveída',
          'del precioso sustento:',
          'sin mosca, sin gusano,',
          'sin trigo y sin centeno.'
        ],
        [
          'Habitaba la hormiga',
          'allí tabique en medio,',
          'y con mil expresiones',
          'de atención y respeto,'
        ],
        [
          'la dijo: «Doña Hormiga,',
          'pues que en vuestro granero',
          'sobran las provisiones',
          'para vuestro alimento,'
        ],
        [
          'prestad alguna cosa',
          'con que viva este invierno',
          'esta triste cigarra,',
          'que alegre en otro tiempo,'
        ],
        [
          'nunca conoció el daño,',
          'nunca supo temerlo.»',
          'Respondió la hormiga:',
          '«¿Qué hacías tú en el verano?»'
        ],
        [
          '«Yo cantaba a la sombra',
          'sin pensar en mañana.»',
          '«¡Pues si entonces cantabas,',
          'ahora baila con ganas!»'
        ]
      ]
    },
    {
      id: 'el-burro-flautista',
      poetId: 'iriarte',
      title: 'El burro flautista',
      level: '3',
      rhymeType: 'Consonante',
      theme: 'Fábula completa con humor y moraleja',
      note: 'Fábula íntegra de Tomás de Iriarte de principio a fin, con su divertida moraleja.',
      stanzas: [
        [
          'Esta fabulilla,',
          'salga bien o mal,',
          'me ha ocurrido ahora',
          'por casualidad.'
        ],
        [
          'Cerca de unos prados',
          'que hay en mi lugar,',
          'pasaba un borrico',
          'por casualidad.'
        ],
        [
          'Una flauta en ellos',
          'halló, que un zagal',
          'se dejó olvidada',
          'por casualidad.'
        ],
        [
          'Acercose a olerla',
          'el dicho animal,',
          'y dio un resoplido',
          'por casualidad.'
        ],
        [
          'En la flauta el aire',
          'se hubo de colar,',
          'y sonó la flauta',
          'por casualidad.'
        ],
        [
          '«¡Oh! —dijo el borrico—,',
          '¡qué bien sé tocar!',
          '¡Y dirán que es mala',
          'la música asnal!»'
        ],
        [
          'Sin reglas del arte,',
          'borriquitos hay',
          'que una vez aciertan',
          'por casualidad.'
        ]
      ]
    }
  ];

  const POEM_BY_ID = Object.fromEntries(POEMS.map(p => [p.id, p]));

  const POETRY_GUIDE = [
    {
      title: 'Prosa y verso',
      badge: 'Estructura',
      summary: 'La prosa ocupa todo el renglón (como un cuento). El verso se escribe en líneas cortas con ritmo.',
      example: 'Verso: «Mariposa del aire, / qué hermosa eres.»'
    },
    {
      title: 'Verso y estrofa',
      badge: 'Estructura',
      summary: 'Cada línea del poema es un verso. Un grupo de versos separados por un espacio en blanco es una estrofa.',
      example: '4 versos juntos = 1 estrofa de cuatro versos.'
    },
    {
      title: 'Rima consonante',
      badge: 'Rimas',
      summary: 'Desde la última vocal tónica se repiten TODAS las letras: vocales y consonantes.',
      example: 'sombr-ERO / plum-ERO · bot-ÓN / rat-ÓN'
    },
    {
      title: 'Rima asonante',
      badge: 'Rimas',
      summary: 'Desde la última vocal tónica solo se repiten las VOCALES (las consonantes cambian).',
      example: 'g-A-t-O / tej-A-d-O · ll-O-r-A-nd-O / bl-A-nc-O-s'
    },
    {
      title: 'Comparación (símil)',
      badge: 'Recurso',
      summary: 'Compara dos cosas parecidas usando palabras como «como» o «parece».',
      example: '«Como una sola flor seremos.» (Gabriela Mistral)'
    },
    {
      title: 'Personificación',
      badge: 'Recurso',
      summary: 'Da acciones o sentimientos humanos a animales, objetos o elementos de la naturaleza.',
      example: '«El lagarto está llorando.» (Federico García Lorca)'
    },
    {
      title: 'Metáfora',
      badge: 'Recurso',
      summary: 'Llama a una cosa con el nombre de otra con la que se parece, SIN usar «como».',
      example: '«Tu risa me pone alas.» (Miguel Hernández)'
    },
    {
      title: 'Onomatopeya y repetición',
      badge: 'Recurso',
      summary: 'La onomatopeya imita sonidos reales («gri gri», «miau»). La repetición reitera palabras para dar música.',
      example: '«El gri gri del grillo» · «Adiós ríos, adiós fuentes...»'
    }
  ];

  const RHYME_FAMILIES = [
    { id: 'on', ending: '-ón', type: 'Consonante', words: ['botón', 'ratón', 'limón', 'canción', 'corazón', 'dragón', 'balcón', 'avión', 'melón', 'león'] },
    { id: 'ero', ending: '-ero', type: 'Consonante', words: ['sombrero', 'plumero', 'sendero', 'lucero', 'velero', 'jilguero', 'enero', 'viajero', 'cajero', 'tintero'] },
    { id: 'una', ending: '-una', type: 'Consonante', words: ['luna', 'cuna', 'laguna', 'aceituna', 'fortuna', 'duna', 'ninguna', 'tunas'] },
    { id: 'or', ending: '-or', type: 'Consonante', words: ['flor', 'primor', 'color', 'calor', 'amor', 'tambor', 'pintor', 'ruiseñor', 'sabor', 'humor'] },
    { id: 'ar', ending: '-ar', type: 'Consonante', words: ['mar', 'cantar', 'volar', 'soñar', 'jugar', 'lugar', 'azahar', 'brillar', 'nadar', 'caminar'] },
    { id: 'illo', ending: '-illo', type: 'Consonante', words: ['grillo', 'brillo', 'flequillo', 'barquillo', 'castillo', 'anillo', 'amarillo', 'bolsillo', 'pillo', 'cepillo'] },
    { id: 'ada', ending: '-ada', type: 'Consonante', words: ['hada', 'almohada', 'mirada', 'risotada', 'madrugada', 'cascada', 'estrellada', 'callada', 'enamorada'] },
    { id: 'ente', ending: '-ente', type: 'Consonante', words: ['fuente', 'puente', 'valiente', 'frente', 'sonriente', 'corriente', 'caliente', 'presente', 'diente'] },
    { id: 'ao', ending: 'a - o (asonante)', type: 'Asonante', words: ['gato', 'tejado', 'campo', 'pájaro', 'blanco', 'lagarto', 'verano', 'barco', 'árbol', 'paso'] },
    { id: 'ea', ending: 'e - a (asonante)', type: 'Asonante', words: ['estrella', 'primavera', 'madera', 'fiesta', 'sierra', 'tierra', 'arena', 'vela', 'escuela', 'cometa'] }
  ];

  const STANZA_TEMPLATES = [
    {
      id: 'naturaleza',
      label: 'Naturaleza y primavera',
      v1: ['En el jardín de mi pueblo', 'Bajo el cielo de primavera', 'Junto al río de mi valle'],
      v2: ['brilla alegre una flor,', 'canta un pequeño ruiseñor,', 'salta el agua con primor,'],
      v3: ['las nubes pintan el aire', 'el viento mueve las hojas', 'las mariposas despiertan'],
      v4: ['llenando todo de color.', 'con música, luz y calor.', 'cantando con mucho humor.']
    },
    {
      id: 'animales',
      label: 'Animales traviesos',
      v1: ['Debajo de un sombrero', 'Sentado en el balcón', 'En lo alto del tejado'],
      v2: ['se esconde un ratón,', 'toca el tambor un león,', 'juega alegre un dragón,'],
      v3: ['cuando escucha a sus amigos', 'al ver salir la luna', 'con pasos muy ligeros'],
      v4: ['inventa una canción.', 'salta sobre un botón.', 'alegra el corazón.']
    },
    {
      id: 'colegio',
      label: 'Colegio y lectura',
      v1: ['Cuando abro un libro nuevo', 'En el patio de mi escuela', 'Con mi lápiz y mi cuaderno'],
      v2: ['me pongo a soñar,', 'empiezo a jugar,', 'me pongo a cantar,'],
      v3: ['las palabras como barquitos', 'los versos llenos de magia', 'las rimas con alegría'],
      v4: ['me invitan a volar.', 'me llevan hacia el mar.', 'me hacen siempre brillar.']
    },
    {
      id: 'fantasia',
      label: 'Luna y fantasía',
      v1: ['Por la noche en el cielo', 'Sobre un barco de papel', 'En un castillo brillante'],
      v2: ['sonríe la luna,', 'duerme en su cuna,', 'mira la laguna,'],
      v3: ['y las estrellas doradas', 'mientras un hada viajera', 'y un caballito de viento'],
      v4: ['no se pierden ninguna.', 'nos regala fortuna.', 'salta por la duna.']
    }
  ];

  function portraitSrc(poetId) {
    if (typeof window !== 'undefined' && window.POESIA_INLINE_IMAGES && window.POESIA_INLINE_IMAGES[poetId]) {
      return window.POESIA_INLINE_IMAGES[poetId];
    }
    const base = (typeof window !== 'undefined' && window.POESIA_IMG_BASE) || '/apps/taller-poesia/img/';
    return `${base}${poetId}.webp`;
  }

  function renderPoetPortrait(poetId, size = 84) {
    const p = POET_BY_ID[poetId] || POET_BY_ID.popular;
    const src = portraitSrc(p.id);
    return `<img src="${src}" width="${size}" height="${size}" alt="Retrato en acuarela de ${p.name}" loading="lazy" style="width:${size}px;height:${size}px;object-fit:cover;border-radius:14px;background:#fff;border:2px solid #e2e8f0;display:block;flex-shrink:0;">`;
  }

  const api = {
    POETS,
    POET_BY_ID,
    POEMS,
    POEM_BY_ID,
    POETRY_GUIDE,
    RHYME_FAMILIES,
    STANZA_TEMPLATES,
    portraitSrc,
    renderPoetPortrait
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else window.AntologiaPoesia = api;
})();
