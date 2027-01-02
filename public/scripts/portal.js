(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const FAV_KEY = 'mi-aula:favoritas';
  const RECENT_KEY = 'mi-aula:recientes';
  const PDI_KEY = 'mi-aula:portal-pdi';
  const DARK_KEY = 'mi-aula-dark';

  // Restore PDI and dark-comfort preferences immediately
  try {
    if (localStorage.getItem(PDI_KEY) === '1') document.documentElement.classList.add('portal-pdi');
    if ((localStorage.getItem(DARK_KEY)??localStorage.getItem('mi-aula:portal-dark')) === '1') document.documentElement.classList.add('portal-dark');
  } catch {}

  let allApps = [];
  let selectedArea = '';
  let selectedCourse = '';
  let selectedUnit = '';
  let onlyFavorites = false;
  let favorites = new Set(loadJson(FAV_KEY, []));
  let recents = loadJson(RECENT_KEY, []);

  function loadJson(key, fallback) {
    try {
      const val = JSON.parse(localStorage.getItem(key) || 'null');
      return val ?? fallback;
    } catch {
      return fallback;
    }
  }

  function saveJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors
    }
  }

  function normalize(text) {
    return String(text || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLocaleLowerCase('es')
      .trim();
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = String(text ?? '');
    return div.innerHTML;
  }

  function areaSlug(area) {
    const a = normalize(area);
    if (a.includes('matem')) return 'mates';
    if (a.includes('lengua')) return 'lengua';
    return 'other';
  }

  // Miniaturas vectoriales. El título y el objetivo accesibles están en la tarjeta.
  function illustratedCover(type) {
    const ink = '#213954', gold = '#ffbf40', blue = '#3979de', pink = '#ff8170', teal = '#40c5ac', purple = '#8660cf';
    const group = (transform, body) => `<g transform="${transform}">${body}</g>`;
    const rect = (x,y,w,h,r,fill,stroke=ink) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}"/>`;
    const dot = (x,y,r,fill,stroke=ink) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}"/>`;
    const path = (d,fill='none',stroke=ink) => `<path d="${d}" fill="${fill}" stroke="${stroke}"/>`;
    const label = (x,y,t,size=24,color=ink) => `<text x="${x}" y="${y}" text-anchor="middle" stroke="none" fill="${color}" font-size="${size}" font-weight="900">${t}</text>`;
    const repeat = (n,draw) => Array.from({length:n},(_,i)=>draw(i)).join('');
    const paper = rect(0,5,111,118,10,'#b4a1ed')+rect(0,0,111,118,10,'#fffdf5')+
      repeat(5,i=>path('M'+(15+i*20)+' -5v13','none',ink));
    const pencil = group('translate(203 19) rotate(33)',rect(0,0,21,99,5,gold)+rect(0,0,21,16,4,pink)+
      path('M0 94h21l-10.5 24Z','#ffdeaf')+path('M8 111h5l-2.5 7Z',ink)+path('M7 25v60','none','#ffed95'));
    const bubble = (fill,body) => path('M23 0H98Q120 0 120 22V54Q120 76 98 76H52L26 95V76H23Q0 76 0 54V22Q0 0 23 0Z',fill)+body;
    const wave = (x,y) => [10,23,39,20,30,13].map((h,i)=>rect(x+i*10,y-h/2,4,h,2,ink,'none')).join('');
    const spark = (x,y) => group('translate('+x+' '+y+')',path('M0 -12Q1 -2 10 0Q1 2 0 12Q-2 2 -10 0Q-2 -2 0 -12Z',gold));
    let art, bg;
    const tile = (x,y,w,t,c,angle=0) => group('translate('+x+' '+y+') rotate('+angle+')',
      rect(0,5,w,54,10,c)+rect(0,0,w,54,10,'#fffdf7')+label(w/2,36,t,25));
    switch(type) {
      case 'banco-aula':
        bg='#d6f5e8';
        art=rect(61,56,148,13,4,'white')+path('M52 56L135 15L218 56Z',teal)+
          repeat(4,i=>rect(71+i*37,69,17,56,2,'white'))+rect(55,124,159,13,4,teal)+
          dot(135,40,9,gold)+dot(203,112,28,gold)+label(202,123,'€',32)+spark(225,35);break;
      case 'mi-agenda':
        bg='#e2edff';
        art=rect(60,30,159,105,14,'white')+rect(60,30,159,29,9,blue)+
          repeat(3,i=>rect(80+i*54,17,10,26,5,gold))+
          repeat(8,i=>rect(78+i%4*32,71+Math.floor(i/4)*29,18,16,4,i===6?teal:'#e7efff'))+
          group('translate(45 32) scale(.8)',pencil)+spark(39,70);break;
      case 'numeros-romanos':
        bg='#ffe9c9';
        art=rect(60,26,160,14,4,gold)+rect(60,119,160,14,4,gold)+
          repeat(3,i=>rect(69+i*61,40,20,79,3,'white'))+rect(52,54,177,49,10,'#fffdf4')+
          label(140,90,'X I V',37)+spark(235,31);break;
      case 'laboratorio-palabras':
        bg='#f0e5ff';
        art=path('M123 30H157V66L199 122Q207 138 188 138H92Q73 138 81 122L123 66Z','white')+
          path('M105 90Q123 76 144 87T175 90L199 122Q207 138 188 138H92Q73 138 81 122Z',teal)+
          rect(116,24,48,13,6,purple)+label(140,122,'Aa',29)+dot(113,64,7,gold)+dot(174,49,10,pink)+
          spark(72,73)+spark(211,81);break;
      case 'constructor-oraciones':
        bg='#e2efff';
        art=path('M33 127H247')+rect(36,58,66,47,8,gold)+rect(110,58,84,47,8,teal)+
          label(69,89,'El',22)+label(152,89,'tren',22)+rect(201,42,38,63,6,pink)+
          rect(195,35,50,12,5,'white')+repeat(5,i=>dot(50+43*i,115,10,'white'))+spark(110,31);break;
      case 'laboratorio-medidas':
        bg='#ddf7f2';art=rect(46,102,180,30,10,teal)+rect(72,34,48,68,8,'white')+rect(76,62,40,36,5,teal)+repeat(4,i=>rect(77,44+i*13,15,3,7,teal))+rect(145,66,54,34,6,gold)+label(172,90,'1 kg',17);break;
      case 'diccionario':
        bg='#f1e7ff';art=rect(34,33,210,96,10,purple)+rect(38,24,100,96,9,'white')+rect(139,24,100,96,9,'white')+label(87,82,'A',41)+label(187,82,'Z',41)+spark(223,35);break;
      case 'laboratorio-lectura':
        bg='#def6ec';
        art=rect(41,32,185,103,13,'white')+label(132,75,'La luna',29)+
          rect(70,89,126,21,9,gold)+repeat(5,i=>rect(83+i*20,94,12,10,3,teal))+spark(232,33);break;
      case 'detectives-lengua':
      case 'detectives-lectura': {
        const reading=type==='detectives-lectura';
        bg=reading?'#def6ec':'#ffead9';
        art=group('translate(64 20) rotate(-6 55 60)',paper+
          (reading?repeat(4,i=>path('M15 '+(30+18*i)+'h72')):label(44,71,'¿?',39)))+
          group('translate(180 81) rotate(-38)',rect(-8,26,16,57,7,reading?teal:pink)+dot(0,0,38,'white')+
          dot(0,0,29,'#c9eeff')+label(0,10,reading?'…':'A',29))+spark(222,31);break;
      }
      case 'de-palabras-a-texto':
        bg='#fff2cb';
        art=group('translate(72 19)',paper+label(32,42,'Aa',23)+repeat(3,i=>path('M16 '+(58+i*18)+'h77')))+pencil+spark(46,102);break;
      case 'ruta-acentuacion':
        bg='#e6e3ff';
        art=tile(31,83,60,'pá',purple,-6)+tile(103,56,60,'ja',teal,-3)+tile(175,28,60,'ro',gold,3)+spark(68,39)+spark(217,118);break;

      case 'misiones':
        bg='#ffe7c0';
        art=group('translate(67 22) rotate(-8 70 60)',rect(0,20,150,95,16,gold)+path('M52 20V4H98V20M26 20V115M124 20V115')+rect(48,40,58,51,7,'white')+dot(77,59,12,pink)+path('M70 69L77 80L84 69',pink))+spark(219,29);break;
      case 'arquitectos':
        bg='#d4edff';
        art=repeat(4,i=>group('translate('+[67,126,185,126][i]+' '+[81,104,81,39][i]+')',path('M-29 0L0 -16L29 0L0 16Z',i===3?gold:teal)+path('M-29 0V30L0 46V16Z',i===3?pink:blue)+path('M0 16V46L29 30V0Z',i===3?'#ed9236':'#429baf')))+spark(210,30);break;
      case 'matematicas-manipulativas':
        bg='#ddf2ea';
        art=rect(30,104,121,12,5,gold)+repeat(3,i=>path('M'+(54+i*37)+' 29v75')+repeat([3,5,2][i],j=>rect(39+i*37,90-j*13,30,13,6,[pink,teal,blue][i])))+
          rect(165,47,69,69,3,purple)+repeat(9,i=>path('M'+(172+i*6.9)+' 47v69 M165 '+(54+i*6.9)+'h69','none','#c9bcff'))+
          rect(48,123,53,18,4,teal)+rect(101,123,79,18,4,gold)+rect(180,123,39,18,4,pink)+spark(191,26);break;
      case 'detectives-error':
        bg='#eee4ff';art=group('translate(64 20) rotate(-6 55 60)',paper+label(54,39,'37')+label(48,68,'+ 15')+path('M12 77H95')+label(54,106,'42',25,'#b42523'))+path('M201 101L232 132Q239 147 224 145L190 111Z',blue)+dot(175,77,43,teal)+dot(175,77,35,'#f8ffff')+label(175,91,'?',42)+spark(223,31);break;
      case 'market':
        bg='#d4eee7';
        art=path('M84 62Q85 13 121 13Q157 13 158 62','none',ink)+
          rect(54,48,135,91,14,teal)+path('M54 76H189M95 77V139M147 77V139')+
          rect(70,43,103,20,10,gold)+dot(192,104,37,gold)+dot(192,104,28,'#ffde82')+label(192,116,'€',35)+spark(210,44);
        break;
      case 'words':
        bg='#f0e5ff';
        art=tile(37,54,76,'des',purple,-6)+tile(129,45,103,'orden',gold,5)+
          path('M76 120Q137 157 185 120M170 119L185 120L182 133')+spark(131,27);
        break;
      case 'lengua-u3':
        bg='#ffe7d4';
        art=group('translate(41 37)',bubble('#fffdf5',label(60,50,'casa',30)))+
          tile(152,74,78,'-ita',purple,-7)+spark(191,35);
        break;
      case 'number':
        bg='#dfedff';
        art=tile(33,61,45,'2',purple,-7)+tile(84,46,45,'4',blue,-3)+
          tile(139,44,45,'0',teal,3)+tile(195,53,45,'8',gold,7)+spark(74,29)+spark(182,130);
        break;
      case 'multiply':
        bg='#fff2cd';
        art=repeat(4,i=>rect(46+i*49,61,41,85,11,'#fffdf7')+
          repeat(3,j=>dot(66+i*49,78+j*25,9,[blue,pink,teal,gold][i])))+label(140,46,'3 × 4',34);
        break;
      case 'grammar':
        bg='#ede4ff';
        art=tile(44,37,48,'El',purple,-7)+tile(104,24,90,'gato',gold,4)+tile(108,91,98,'salta',teal,-4)+
          path('M74 107Q76 127 96 121M86 113L96 121L89 131')+spark(222,70);
        break;
      case 'ops-box':
        bg='#dceffa';
        art=group('translate(72 21) rotate(-5 55 60)',paper+label(37,52,'84',27)+
          path('M60 22V61H99')+label(80,52,'2',26)+label(80,87,'42',25,blue)+label(37,87,'0',25))+pencil;
        break;
      case 'reading':
        bg='#eee4ff';
        art=path('M42 43Q96 29 140 52Q189 29 238 43V139Q181 125 140 149Q95 125 42 139Z',purple)+
          path('M53 29Q99 19 140 43Q181 19 227 29V124Q181 114 140 137Q99 114 53 124Z','#fffdf4')+
          path('M140 43V137M70 54l48 7M70 73l48 7M70 92l34 5','none',ink)+
          path('M159 35V91L172 78L185 87V27Z',pink)+spark(213,73)+spark(120,20);
        break;
      case 'writing':
        bg='#f1e4ff';
        art=group('translate(74 24) rotate(-8 55 60)',paper+label(37,43,'Aa',28,purple)+path('M19 56h71M19 71h57M19 86h64','none','#99aad3')+
          path('M19 103q12 -16 13 -5t16 -2t18 2','none',purple))+pencil+spark(227,103);
        break;
      case 'dictation':
        bg='#eae6ff';
        art=path('M75 100V83a65 65 0 0 1 130 0v17h-13V83a52 52 0 0 0 -104 0v17Z',purple)+
          rect(62,78,27,48,13,gold)+rect(191,78,27,48,13,gold)+rect(79,70,20,62,9,purple)+rect(181,70,20,62,9,purple)+
          wave(113,94)+spark(55,51)+path('M226 81l9 -9M227 95h14M226 109l9 9');
        break;
      case 'oral':
        bg='#ffebd4';
        art=group('translate(45 26) rotate(-6 60 40)',bubble(purple,label(60,52,'¡Hola!',30,'white')))+
          group('translate(236 68) scale(-.87 .87)',bubble('white',wave(32,38)))+spark(199,37);
        break;
      case 'ortho':
        bg='#ffe4ef';
        art=group('translate(54 44) rotate(-10)',rect(0,5,82,89,13,purple)+rect(0,0,82,89,13,'#fffaf5')+label(41,64,'á',58,purple))+
          group('translate(146 34) rotate(9)',rect(0,5,82,89,13,gold)+rect(0,0,82,89,13,'#fffaf5')+label(41,61,'¿?',46))+spark(145,24);
        break;
      case 'charts':
        bg='#d8f3fa';
        art=repeat(3,i=>path('M50 '+(44+i*31)+'H225','none','#b2d8e6'))+
          [38,67,48,90].map((h,i)=>rect(61+41*i,132-h,28,h,5,[teal,blue,pink,gold][i])).join('')+
          path('M46 26V133H234M68 71L116 39L156 57L202 21M185 21h17v16');
        break;
      case 'geo-robot':
        bg='#d9f4ed';
        art=repeat(4,i=>rect(47+i*46,98,46,43,4,'#fffdf6','#94cfc6'))+
          path('M110 120h18m-8 -8 8 8-8 8M155 120h18m-8 -8 8 8-8 8')+
          path('M91 46V27')+dot(91,22,7,pink)+rect(49,44,84,54,17,blue)+rect(58,52,66,34,12,ink)+
          dot(76,67,4,'white','none')+dot(105,67,4,'white','none')+path('M85 74q6 6 12 0','none',teal)+
          rect(55,94,72,13,6,gold)+dot(68,109,9,ink)+dot(113,109,9,ink)+
          path('M207 120V53L174 65L207 78',pink)+spark(161,33);
        break;
      case 'tablas':
        bg='#d6f4ee';
        art=group('translate(16 18) rotate(-5 66 40)',bubble('#fffdf5',label(60,48,'7 × ?',28)))+
          group('translate(128 60) rotate(5 66 40)',bubble('#fffdf5',label(60,48,'42 ÷ 6',24)))+spark(184,25);
        break;
      case 'mental':
        bg='#fff0c8';
        art=group('translate(39 37) rotate(-6 66 40)',bubble('#fffdf5',label(60,48,'38 + 9',28)))+
          path('M193 18L142 92H176L162 142L231 61H193Z',gold)+spark(114,132)+path('M215 111l12 10m-3 -26 15 3');
        break;
      case 'fractions':
        bg='#d6edf9';
        art=dot(99,82,57,'#fffdf6')+path('M99 82V25A57 57 0 1 1 42 82Z',blue)+path('M99 82v57M99 82h57')+
          group('translate(175 39) rotate(6 25 43)',rect(0,0,54,87,11,'white')+label(27,34,'3',31)+path('M11 43H43')+label(27,76,'4',31))+spark(163,28);
        break;
      case 'calc':
        bg='#d4eee7';
        art=group('rotate(-8 125 82)',rect(72,20,105,131,13,ink)+rect(72,14,105,131,13,teal)+
          rect(83,25,83,33,5,'#fffdf5')+label(144,51,'42',25)+
          repeat(9,i=>rect(84+i%3*29,68+Math.floor(i/3)*24,23,18,4,i===8?gold:'white')))+
          path('M180 87V73a16 16 0 0 1 32 0v14','none',ink)+rect(169,83,54,46,9,gold)+dot(196,101,5,ink)+path('M196 101v13')+spark(205,32);
        break;
      case 'clock-measure':
        bg='#ffe8ce';
        art=dot(112,84,64,pink)+dot(112,84,54,'#fffdf4')+
          repeat(12,i=>group('rotate('+i*30+' 112 84)',path('M112 37v5')))+path('M91 68L112 84L142 60')+dot(112,84,5,pink)+
          group('translate(198 34) rotate(18)',rect(0,0,34,112,4,gold)+repeat(10,i=>path('M0 '+(11+i*10)+'h'+(i%2?9:17))));
        break;
      case 'problems':
        bg='#e2edff';
        art=group('translate(63 24) rotate(-7 55 60)',paper+path('M18 29H90M18 41H66','none','#94add8')+
          rect(17,58,39,20,2,teal)+rect(56,58,37,20,2,gold)+path('M18 88v6h75v-6'))+
          path('M199 101L230 134Q238 148 222 146L188 109Z',blue)+dot(174,77,43,teal)+dot(174,77,35,'#f8ffff')+label(174,94,'?',48)+spark(57,49);
        break;
      case 'penalty':
        bg='#bcebd7';
        art=rect(46,37,188,89,6,'#fff','none')+rect(55,46,170,80,2,'#88c9bc','none')+
          repeat(10,i=>path('M'+(63+i*17)+' 46v78','none','#dbfff2'))+repeat(4,i=>path('M55 '+(56+i*18)+'h170','none','#dbfff2'))+
          rect(88,19,104,42,12,gold)+label(140,49,'6 × 7',28)+
          dot(140,111,37,'white')+path('M140 96l15 11-6 17h-18l-6-17Z',ink)+
          repeat(5,i=>group('rotate('+i*72+' 140 111)',path('M140 96V82')+path('M130 76l10 8 10-8Q140 72 130 76',ink)));
        break;
      case 'pdi-board':
        bg='#dff2ea';
        art=rect(44,24,192,102,14,ink)+rect(52,32,176,86,9,'#fffdf6')+
          rect(64,44,84,32,8,teal)+label(106,67,'12:00',21,'white')+
          rect(158,44,58,13,6,gold)+rect(158,63,58,13,6,blue)+
          rect(64,86,44,22,7,'#f1eaff',purple)+rect(116,86,44,22,7,'#e6effe',blue)+rect(168,86,48,22,7,'#fdf3d7',gold)+
          path('M112 126l-10 18M168 126l10 18M92 144h96')+spark(236,30);
        break;
      case 'logic-scales':
        bg='#ddeafc';
        art=rect(96,126,88,12,6,ink)+path('M140 82L122 126H158Z',blue)+
          path('M58 84H222')+dot(140,84,8,gold)+
          rect(48,73,66,9,4,teal)+rect(166,73,66,9,4,teal)+
          dot(68,54,14,gold)+rect(86,40,26,26,6,purple)+
          rect(178,40,42,28,7,ink)+label(199,60,'14',18,'white')+spark(228,34);
        break;
      case 'combinadas':
        bg='#eae4ff';
        art=
          path('M76 58L102 82M128 58L102 82M102 110L140 124M196 58V110L140 124','none',purple)+
          rect(42,20,120,40,12,gold)+label(102,48,'(3 + 4)',24)+
          rect(170,20,66,40,12,'#fffdf7')+label(203,48,'× 2',23,teal)+
          rect(76,78,52,34,11,purple)+label(102,102,'7',22,'white')+
          rect(108,116,64,34,12,teal)+label(140,140,'= 14',21,'white')+
          spark(242,32)+spark(38,118);
        break;
      case 'division-share':
        bg='#d9f4eb';
        art=
          rect(62,16,156,42,14,'#fffdf6',teal)+
          repeat(4,i=>dot(92+i*32,37,13,gold)+dot(92+i*32,37,8,'#fff4c2',ink)+label(92+i*32,42,'€',12))+
          path('M102 58L74 80M140 58V80M178 58L206 80','none',teal)+
          repeat(3,i=>
            rect(34+i*76,82,60,60,13,'#fffdf7',[pink,blue,teal][i])+
            dot(64+i*76,100,11,[pink,blue,teal][i])+
            dot(52+i*76,125,8,gold)+dot(76+i*76,125,8,gold)
          )+
          dot(232,34,16,purple)+label(232,42,'÷',24,'white')+
          spark(44,32);
        break;
      case 'gimnasio':
        bg=['#e5e0ff','#ccf5ec','#ffedc8','#fbe1ed','#d5edff'][0];
        art=dot(140,83,62,'#fffdf5')+label(140,110,'🧠',76)+spark(55,54)+spark(226,103);
        break;
      case 'exploradores':
        bg=['#e5e0ff','#ccf5ec','#ffedc8','#fbe1ed','#d5edff'][1];
        art=dot(140,83,62,'#fffdf5')+label(140,110,'🧭',76)+spark(55,54)+spark(226,103);
        break;
      case 'prensa':
        bg=['#e5e0ff','#ccf5ec','#ffedc8','#fbe1ed','#d5edff'][2];
        art=dot(140,83,62,'#fffdf5')+label(140,110,'🔎',76)+spark(55,54)+spark(226,103);
        break;
      case 'mosaicos':
        bg=['#e5e0ff','#ccf5ec','#ffedc8','#fbe1ed','#d5edff'][3];
        art=dot(140,83,62,'#fffdf5')+label(140,110,'🧩',76)+spark(55,54)+spark(226,103);
        break;
      case 'argumenta':
        bg=['#e5e0ff','#ccf5ec','#ffedc8','#fbe1ed','#d5edff'][4];
        art=dot(140,83,62,'#fffdf5')+label(140,110,'💡',76)+spark(55,54)+spark(226,103);
        break;
      default: return '';
    }
    return `<div class="card-cover illustrated" style="background:${bg}" aria-hidden="true">
      <svg viewBox="0 0 280 166" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" focusable="false">
        <ellipse cx="140" cy="145" rx="97" ry="7" fill="#213954" opacity=".09"/>
        ${dot(32,85,5,'white','none')}${dot(245,122,4,'white','none')}${dot(65,23,4,'white','none')}
        ${art}
      </svg></div>`;
  }

  function renderCover(app) {
    const illustration = illustratedCover(app.coverType);
    if (illustration) return illustration;
    const initial = (app.title || 'A').trim().charAt(0).toUpperCase();
    return `<div class="card-cover cover-custom" aria-hidden="true">
      <span class="custom-initial">${escapeHtml(initial)}</span>
      <span class="cover-caption">Recurso del aula</span>
    </div>`;
  }

  function getAppHref(app) {
    if (!app.builtIn && app.externalUrl) return app.externalUrl;
    return `/abrir?app=${encodeURIComponent(app.id)}`;
  }

  function recordRecent(appId) {
    recents = [appId, ...recents.filter(id => id !== appId)].slice(0, 4);
    saveJson(RECENT_KEY, recents);
  }

  function renderRecents() {
    const valid = recents
      .map(id => allApps.find(a => a.id === id))
      .filter(Boolean);
    if (!valid.length) {
      $('recentStrip').hidden = true;
      return;
    }
    $('recentBtn').hidden = false;
    $('recentList').replaceChildren();
    for (const app of valid) {
      const link = document.createElement('a');
      link.className = 'recent-chip';
      link.href = getAppHref(app);
      if (!app.builtIn) {
        link.target = '_blank';
        link.rel = 'noopener';
      }
      link.textContent = app.title;
      link.addEventListener('click', () => recordRecent(app.id));
      $('recentList').append(link);
    }
  }

  function renderFilters() {
    const container = $('areaFilters');
    container.replaceChildren();

    const areas = [...new Set(allApps.map(a => a.area))].sort((a, b) => a.localeCompare(b, 'es'));

    for (const area of ['', ...areas]) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'filter-pill';
      btn.dataset.area = area;
      btn.setAttribute('aria-pressed', String(!onlyFavorites && selectedArea === area));

      const count = area ? allApps.filter(a => a.area === area).length : allApps.length;
      btn.innerHTML = `<span>${escapeHtml(area || 'Todas')}</span><span class="pill-count" aria-hidden="true">${count}</span>`;
      btn.addEventListener('click', () => {
        onlyFavorites = false;
        selectedArea = area;
        applyFilters();
      });
      container.append(btn);
    }

    {
      const divider = document.createElement('span');
      divider.className = 'filter-divider';
      divider.setAttribute('aria-hidden', 'true');
      container.append(divider);

      const favPill = document.createElement('button');
      favPill.type = 'button';
      favPill.className = 'filter-pill';
      favPill.id = 'favFilterPill';
      favPill.setAttribute('aria-pressed', String(onlyFavorites));
      const favCount = allApps.filter(a => favorites.has(a.id)).length;
      favPill.innerHTML = `<span>★ Favoritas</span><span class="pill-count" aria-hidden="true">${favCount}</span>`;
      favPill.addEventListener('click', () => {
        onlyFavorites = !onlyFavorites;
        if (onlyFavorites) selectedArea = '';
        applyFilters();
      });
      container.append(favPill);
    }

    // Course pills
    const courseContainer = $('courseFilters');
    if (courseContainer) {
      courseContainer.replaceChildren();
      for (const [val, label] of [['', 'Todos'], ['3', '3.º Primaria'], ['4', '4.º Primaria']]) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'filter-pill';
        btn.dataset.course = val;
        btn.setAttribute('aria-pressed', String(selectedCourse === val));
        btn.textContent = label;
        btn.addEventListener('click', () => {
          selectedCourse = val;
          applyFilters();
        });
        courseContainer.append(btn);
      }
    }

    // Unit select
    const unitSelect = $('unitSelect');
    if (unitSelect) {
      const units = [...new Set(allApps.map(a => (a.unit || '').trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es'));
      unitSelect.innerHTML = '<option value="">Todas</option>' +
        units.map(u => `<option value="${escapeHtml(u)}">${escapeHtml(u)}</option>`).join('');
      unitSelect.value = units.includes(selectedUnit) ? selectedUnit : '';
      selectedUnit = unitSelect.value;
    }
  }

  function matchesCourse(app, course) {
    if (!course) return true;
    const target = `${course}.º`;
    if (Array.isArray(app.courses) && app.courses.length) {
      return app.courses.some(c => {
        const clean = normalize(c).replace(/[º°o.]/g, '');
        return clean === String(course);
      });
    }
    const text = normalize([app.cycle, app.unit, app.title, app.description].join(' '));
    if (
      text.includes('2.º ciclo') ||
      text.includes('2.o ciclo') ||
      text.includes('2º ciclo') ||
      text.includes('3.º y 4.º') ||
      text.includes('3º y 4º') ||
      text.includes(normalize(target))
    ) {
      return true;
    }
    if (course === '3') return /\b3[.º°o]/.test(text) || !/\b4[.º°o]/.test(text);
    if (course === '4') return /\b4[.º°o]/.test(text) || !/\b3[.º°o]/.test(text);
    return true;
  }

  function syncUrlWithFilters() {
    const params = new URLSearchParams();
    const q = $('searchInput').value.trim();
    if (q) params.set('q', q);
    if (onlyFavorites) params.set('fav', '1');
    else if (selectedArea) params.set('area', selectedArea);
    if (selectedCourse) params.set('curso', selectedCourse);
    if (selectedUnit) params.set('unidad', selectedUnit);
    const qs = params.toString();
    const nextUrl = qs ? `/?${qs}` : '/';
    if (location.pathname + location.search !== nextUrl) {
      history.replaceState(null, '', nextUrl);
    }
  }

  function hydrateFiltersFromUrl() {
    const params = new URLSearchParams(location.search);
    const q = params.get('q');
    const area = params.get('area');
    const curso = params.get('curso');
    const unidad = params.get('unidad');
    const fav = params.get('fav');

    if (q) $('searchInput').value = q;
    if (fav === '1' && favorites.size > 0) {
      onlyFavorites = true;
      selectedArea = '';
    } else if (area && allApps.some(a => a.area === area)) {
      selectedArea = area;
    }
    if (curso === '3' || curso === '4') {
      selectedCourse = curso;
    }
    if (unidad && allApps.some(a => (a.unit || '').trim() === unidad)) {
      selectedUnit = unidad;
    }
  }

  const objectives = {
    diccionario:'Busca palabras y elige su significado por el contexto.',
    'laboratorio-medidas':'Mide, combina recipientes y equilibra la báscula.',
    lectura:'Lee, encuentra pistas y explica tus ideas.',
    mercadito: 'Compra, paga con monedas y billetes y devuelve el cambio.',
    calculadora: 'Llega al número con las teclas disponibles.',
    'numero-protagonista': 'Lee, descompón y redondea un número.',
    'entrenamiento-tablas': 'Escribe productos, factores ocultos y divisiones inversas.',
    'operaciones-combinadas': 'Elige qué operación va primero y resuelve paréntesis y jerarquía paso a paso.',
    'taller-division': 'Reparte entre personas, forma agrupamientos y domina los términos y el resto.',
    'penaltis-tablas': 'Practica las tablas o juega un duelo de penaltis en la PDI.',
    'taller-problemas': 'Elige los datos y resuelve el problema.',
    'calculo-mental': 'Calcula de cabeza paso a paso.',
    'operaciones-caja': 'Coloca las cifras y calcula en columna.',
    'reloj-medidas': 'Lee el reloj, calcula duraciones y convierte medidas.',
    'fracciones-decimales': 'Explora fracciones y números decimales.',
    'geometria-robot': 'Guía al robot y reconoce figuras.',
    'graficos-datos': 'Lee gráficos y compara datos.',
    palabras: 'Forma palabras con prefijos y sufijos. Practica sinónimos (también de la salud) y antónimos.',
    ortografia: 'Practica tildes, mayúsculas, letras y signos (¿?, ¡!, coma, punto y coma y punto).',
    'clases-palabras': 'Clasifica, analiza sustantivos (común/propio), determinantes (artículos y demostrativos) y concordancia.',
    'expresion-oral': 'Ordena tus ideas y cuéntalas en voz alta.',
    'comunicacion-lenguas': 'Elementos de la comunicación, coloquial y formal, gestos, LSE, Braille y dialectos.',
    'taller-poesia': 'Prosa y verso, rimas, sílabas, recursos literarios, creador de estrofas y antología infantil.',
    dictados: 'Escucha, escribe y revisa.',
    'taller-escritura': 'Ordena párrafos, enlaza ideas y escribe tus propios textos.',
    'pizarra-aula': 'Temporizador, semáforo, equipos y retos en gran grupo.',
    'matematicas-manipulativas': 'Elige regletas, ábaco o bloques multibase para construir números y calcular.',
    'misiones': 'Resuelve quince misiones con billetes, menús, recetas y presupuestos.',
    'arquitectos': 'Construye con cubos, descubre vistas y dibuja planos a escala.',
    'detectives-error': 'Decide si el cálculo está bien. Si hay un error, corrígelo y explica por qué.',
    'logica-balanzas': 'Equilibra balanzas, ordena pistas y descubre reglas.'
  };

  // Una tarjeta por objeto del catálogo. Al filtrar solo cambia su estado.
  const cardsByApp = new WeakMap();
  function createCard(app) {
    const slug = areaSlug(app.area);
    const article = document.createElement('article');
    article.className = `app-card area-${slug}`;
    article.dataset.app = app.id;

    const favBtn = document.createElement('button');
    favBtn.type = 'button';
    favBtn.className = 'fav-btn';
    favBtn.addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();
      if (favorites.has(app.id)) favorites.delete(app.id);
      else favorites.add(app.id);
      saveJson(FAV_KEY, [...favorites]);
      if (favorites.size === 0) onlyFavorites = false;
      renderFilters();
      applyFilters();
    });

    const link = document.createElement('a');
    link.className = 'card-link';
    link.href = getAppHref(app);
    if (!app.builtIn) {
      link.target = '_blank';
      link.rel = 'noopener';
    }
    link.addEventListener('click', () => recordRecent(app.id));

    const metaParts = Array.isArray(app.courses)&&app.courses.length ? app.courses.map(n=>String(n).match(/^[34]$/)?n+'.º':n).join(' y ') : app.cycle;
    const short=['calculo-mental','penaltis-tablas','calculadora','ortografia'].includes(app.id);
    const long=['lectura','taller-problemas','expresion-oral','operaciones-caja'].includes(app.id);
    const suggestion=short?'5–10 min':long?'15–20 min':'10–15 min';
    const actionLabel = app.builtIn ? 'Jugar' : 'Abrir recurso externo';
    const actionArrow = app.builtIn ? '→' : '↗';

    link.innerHTML = `
      ${renderCover(app)}
      <div class="card-details">
        <div class="card-meta">
          <span class="area-tag area-${slug}">${escapeHtml(app.area)}</span>
          ${metaParts ? `<span class="meta-sep" aria-hidden="true">·</span><span class="cycle-tag">${escapeHtml(metaParts)}</span>` : ''}
        </div>
        <h2>${escapeHtml(app.title)}</h2>
        <p class="card-desc">${escapeHtml((app.builtIn && objectives[app.id]) || app.description)}</p>
        <div class="card-action">
          ${app.builtIn?'<span class="duration-label" title="Duración aproximada">'+suggestion+'</span>':''}
          <span class="play-link">${actionLabel}
          <span class="card-arrow" aria-hidden="true">${actionArrow}</span></span>
        </div>
      </div>
    `;

    article.append(favBtn, link);
    return {article, favBtn, heading:link.querySelector('h2'), links:null};
  }

  function buildCard(app, grouped=false) {
    let card = cardsByApp.get(app);
    if (!card) {
      card = createCard(app);
      cardsByApp.set(app,card);
    }
    const {article,favBtn} = card;
    const tag = grouped ? 'H4' : 'H2';
    if (card.heading.tagName !== tag) {
      const next = document.createElement(tag);
      next.textContent = app.title;
      card.heading.replaceWith(next);
      card.heading = next;
    }
    const isFav = favorites.has(app.id);
    if (card.favorite !== isFav) {
      card.favorite = isFav;
      favBtn.setAttribute('aria-pressed', String(isFav));
      favBtn.setAttribute('aria-label', isFav ? `Quitar ${app.title} de favoritas` : `Marcar ${app.title} como favorita`);
      favBtn.title = isFav ? 'Quitar de favoritas' : 'Guardar en favoritas';
      favBtn.textContent = isFav ? '★' : '☆';
    }
    card.links?.remove();
    card.links = null;
    const matches = activityMatches.get(app.id) || [];
    if (matches.length) {
      const box = document.createElement('div');
      box.className = 'activity-links';
      for (const item of matches) {
        const a = document.createElement('a');
        a.href = getAppHref(app) + '&actividad=' + encodeURIComponent(item.key);
        a.textContent = item.label + ' →';
        a.addEventListener('click', () => recordRecent(app.id));
        box.append(a);
      }
      card.links = box;
      article.append(box);
    }
    return article;
  }

  // Una tarjeta de acceso por app, dentro del bloque pedagógico que le corresponde.
  const {blocks, keywords} = window.AulaCatalog || {blocks:{}, keywords:{}};
  const blockOf = app => app.builtIn && blocks[areaSlug(app.area)]?.find(block => block.ids.includes(app.id));
  function appendBlocks(container, apps, area){
    const layout=document.createElement('div');
    layout.className='subject-blocks '+area+'-blocks';
    const shortcuts=document.createElement('nav');
    shortcuts.className='block-shortcuts '+area+'-nav';
    shortcuts.setAttribute('aria-label','Ir a un bloque de '+(area==='mates'?'Matemáticas':'Lengua'));
    for (const [i,block] of blocks[area].entries()){
      const items=apps.filter(a=>blockOf(a)===block);
      if(!items.length)continue;
      const section=document.createElement('section');
      section.className='subject-block '+area+'-block'+(items.length>1?' paired':'')+(items.length>=3?' triple':'');
      if(area==='mates'||area==='lengua'){
        section.tabIndex=-1;
        const jump=document.createElement('button');
        jump.type='button';
        jump.textContent=block.name;
        jump.onclick=()=>{
          section.focus({preventScroll:true});
          section.scrollIntoView({block:'start'});
        };
        shortcuts.append(jump);
      }
      section.setAttribute('aria-label',block.name);
      const heading=document.createElement('h3');
      const badge=document.createElement('span');
      badge.textContent=String(i+1).padStart(2,'0');
      badge.setAttribute('aria-hidden','true');
      heading.append(badge,block.name);
      const cards=document.createElement('div');
      cards.className='block-activities';
      for(const app of items.sort((a,b)=>Number(favorites.has(b.id))-Number(favorites.has(a.id))||block.ids.indexOf(a.id)-block.ids.indexOf(b.id))){
        cards.append(buildCard(app,true));
      }
      if(items.length>3)cards.classList.add('many');
      section.append(heading,cards);layout.append(section);
    }
    if(shortcuts.children.length>2)container.append(shortcuts);
    if(layout.children.length)container.append(layout);
    const others=apps.filter(a=>!blockOf(a));
    if(others.length){
      const grid=document.createElement('div');grid.className='apps-grid';
      for(const app of others)grid.append(buildCard(app));
      container.append(grid);
    }
  }

  function renderCards(filtered) {
    const container = $('appsGrid');
    container.replaceChildren();
    if (!filtered.length) return;

    const sortFavFirst = list => [...list].sort((a, b) => {
      const fa = favorites.has(a.id) ? 0 : 1;
      const fb = favorites.has(b.id) ? 0 : 1;
      return fa - fb;
    });

    const hasQuery = $('searchInput').value.trim().length > 0;
    const shouldGroup = !selectedArea && !onlyFavorites && !hasQuery && !selectedUnit;

    const area=areaSlug(filtered[0].area);
    if (blocks[area] && filtered.every(a=>areaSlug(a.area)===area)){
      appendBlocks(container,sortFavFirst(filtered),area);return;
    }
    if (!shouldGroup) {
      const grid = document.createElement('div');
      grid.className = 'apps-grid';
      for (const app of sortFavFirst(filtered)) {
        grid.append(buildCard(app));
      }
      container.append(grid);
      return;
    }

    const groups = [
      {
        key: 'mates',
        title: 'Matemáticas',
        subtitle: 'Elige un bloque para ir directamente a sus actividades.',
        icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2"/><line x1="8" y1="8" x2="16" y2="8"/><line x1="8" y1="13" x2="10" y2="13"/><line x1="14" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="10" y2="17"/><line x1="14" y1="17" x2="16" y2="17"/></svg>',
        items: filtered.filter(a => areaSlug(a.area) === 'mates')
      },
      {
        key: 'lengua',
        title: 'Lengua Castellana',
        subtitle: 'Elige un bloque y abre el taller que quieras practicar.',
        icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
        items: filtered.filter(a => areaSlug(a.area) === 'lengua')
      },
      {
        key: 'other',
        title: 'Pizarra y recursos del aula',
        subtitle: 'Herramientas de PDI, estaciones multinivel y recursos complementarios del docente',
        icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.7 5.8 21 7 14.1 2 9.3 8.9 8.3 12 2"/></svg>',
        items: filtered.filter(a => areaSlug(a.area) === 'other')
      }
    ].filter(g => g.items.length > 0);

    for (const grp of groups) {
      const section = document.createElement('section');
      section.className = `area-section area-${grp.key}`;
      section.setAttribute('aria-label', grp.title);

      const head = document.createElement('div');
      head.className = 'area-section-head';
      head.innerHTML = `
        <span class="area-section-icon" aria-hidden="true">${grp.icon}</span>
        <div class="area-section-copy">
          <h2>${grp.title}</h2>
          <p>${grp.subtitle}</p>
        </div>
        <span class="area-section-count">${grp.items.length} ${grp.items.length === 1 ? 'app' : 'apps'}</span>
      `;

      if(blocks[grp.key]){
        section.append(head);appendBlocks(section,grp.items,grp.key);container.append(section);continue;
      }
      const grid = document.createElement('div');
      grid.className = 'apps-grid';
      for (const app of sortFavFirst(grp.items)) {
        grid.append(buildCard(app));
      }

      section.append(head, grid);
      container.append(section);
    }
  }

  const searchTerms = new WeakMap();
  const activityMatches = new Map();
  function applyFilters() {
    activityMatches.clear();
    const rawQuery = $('searchInput').value;
    $('clearSearchBtn').hidden = !rawQuery;
    const query = window.AulaCatalog.query(rawQuery);

    const filtered = allApps.filter(app => {
      if (onlyFavorites && !favorites.has(app.id)) return false;
      if (!onlyFavorites && selectedArea && app.area !== selectedArea) return false;
      if (selectedCourse && !matchesCourse(app, selectedCourse)) return false;
      if (selectedUnit && (app.unit || '').trim() !== selectedUnit) return false;
      if (!query.active) return true;
      if (!searchTerms.has(app)) {
        const text = normalize([app.title, app.description, app.area, app.cycle, app.unit,blockOf(app)?.name,app.builtIn?keywords[app.id]:''].join(' '));
        searchTerms.set(app, window.AulaCatalog.words ? window.AulaCatalog.words(text) : text);
      }
      if (app.builtIn) {
        const matches = query.activities(app.id,app.title);
        if (matches.length) {
          activityMatches.set(app.id, matches);
          return true;
        }
      }
      return (query.fitsWords || query.fits)(searchTerms.get(app));
    });

    const links=$('searchLinks');
    links.replaceChildren();
    if(query.active){
      const targets=[];
      for(const app of filtered){
        for(const item of activityMatches.get(app.id)||[])targets.push([app,item]);
      }
      if(!targets.length)for(const app of filtered)targets.push([app,null]);
      for(const [app,item] of targets.slice(0,4)){
        const link=document.createElement('a');
        link.href=getAppHref(app)+(item?'&actividad='+encodeURIComponent(item.key):'');
        link.textContent=(item?item.label:app.title)+' →';
        if(item)link.title=app.title;
        if(!app.builtIn)link.rel='noopener noreferrer';
        link.onclick=()=>recordRecent(app.id);
        links.append(link);
      }
    }
    links.hidden=!links.childElementCount;
    renderCards(filtered);

    document.querySelectorAll('#areaFilters .filter-pill[data-area]').forEach(btn => {
      btn.setAttribute('aria-pressed', String(!onlyFavorites && btn.dataset.area === selectedArea));
    });
    document.querySelectorAll('#courseFilters .filter-pill[data-course]').forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.course === selectedCourse));
    });
    const favPill = $('favFilterPill');
    if (favPill) favPill.setAttribute('aria-pressed', String(onlyFavorites));

    const n = filtered.length;
    const parts = [];
    if (onlyFavorites) parts.push('favoritas');
    else if (selectedArea) parts.push(`de ${selectedArea}`);
    if (selectedCourse) parts.push(`${selectedCourse}.º`);
    if (selectedUnit) parts.push(selectedUnit);
    const suffix = parts.length ? ' · ' + parts.join(' · ') : '';
    $('resultCount').textContent = `${n} ${n === 1 ? 'aplicación' : 'aplicaciones'}${suffix}`;
    $('emptyState').hidden = unavailable || n !== 0;
    const emptyFav=onlyFavorites&&!favorites.size;
    $('emptyState').querySelector('h2').textContent=emptyFav?'Tus favoritas aparecerán aquí':'No encontramos esa actividad';
    $('emptyState').querySelector('p').textContent=emptyFav?'Pulsa la estrella de una actividad para guardarla.':'Prueba con otras palabras o quita los filtros activos.';
    $('advanced').classList.toggle('has-filter',!!(selectedCourse||selectedUnit));
    $('resultCount').classList.toggle('sr-only',!suffix&&!$('searchInput').value);
    syncUrlWithFilters();
  }

  // Session Code Dialog
  const codeDialog = $('codeDialog');
  $('openCodeBtn').addEventListener('click', () => {
    $('codeError').hidden = true;
    $('sessionCodeInput').value = '';
    codeDialog.showModal();
    $('sessionCodeInput').focus();
  });

  function setPanel(id,open){
    const button=$(id);
    $(button.getAttribute('aria-controls')).hidden=!open;
    button.setAttribute('aria-expanded',String(open));
  }
  for(const id of ['advanced','tasksBtn','recentBtn']){
    $(id).onclick=()=>setPanel(id,$(id).getAttribute('aria-expanded')!=='true');
  }
  $('passportBtn').onclick=()=>$('passInfo').showModal();
  $('passCode').onclick=()=>{$('passInfo').close();$('openCodeBtn').click();};
  function pending(){
    const list=$('pendingItems');list.replaceChildren();
    let tasks=[];
    try{tasks=JSON.parse(sessionStorage.getItem('mis-tareas')||'[]').filter(t=>Date.parse(t.end)>Date.now());}catch{}
    const directed=tasks.some(t=>t.directed);
    document.body.classList.toggle('guidedOnly',directed);
    $('pendingBox').querySelector('strong').textContent=tasks.length?'Mi trabajo de hoy':'Mis tareas';
    $('pendingNumber').textContent=tasks.length?'· '+tasks.length:'';
    $('clearPending').hidden=!tasks.length;
    setPanel('tasksBtn',!!tasks.length);
    $('passTasks').replaceChildren();
    for(const t of tasks){
      const a=document.createElement('a');a.className='btn btn-sm';
      a.href=t.route?'/apps/ruta/#'+encodeURIComponent(t.route):'/codigo/'+encodeURIComponent(t.code);
      a.textContent=(Date.parse(t.start)>Date.now()?'Próximamente':t.review?'Repasar':'Continuar')+' · '+t.title;
      list.append(a);
      if(t.guided&&t.code&&!t.route)$('passTasks').append(a.cloneNode(true));
    }
  }
  $('newTaskCode').onclick=()=>$('openCodeBtn').click();
  $('clearPending').onclick=()=>{
    sessionStorage.removeItem('mis-tareas');
    for(const k of Object.keys(sessionStorage))if(k.startsWith('aula-token:'))sessionStorage.removeItem(k);
    pending();
  };
  window.addEventListener('pageshow',pending);pending();

  let qrStream = null;
  let qrRaf = 0;

  function stopQrScanner() {
    if (qrRaf) {
      cancelAnimationFrame(qrRaf);
      qrRaf = 0;
    }
    if (qrStream) {
      qrStream.getTracks().forEach(t => t.stop());
      qrStream = null;
    }
    const video = $('qrVideo');
    if (video) video.srcObject = null;
    if ($('qrScanWrap')) $('qrScanWrap').hidden = true;
    if ($('scanQrBtn')) $('scanQrBtn').textContent = '📷 Escanear QR';
  }

  function handleScannedPayload(raw) {
    const text = String(raw || '').trim();
    if (!text) return false;
    try {
      const parsed = new URL(text, location.origin);
      if (parsed.origin === location.origin && (parsed.pathname.startsWith('/codigo/') || parsed.pathname.startsWith('/apps/'))) {
        stopQrScanner();
        codeDialog.close();
        location.href = parsed.pathname + parsed.search + parsed.hash;
        return true;
      }
    } catch {}
    const cleaned = text.toUpperCase().replace(/[^A-Z0-9-]/g, '');
    const match = cleaned.match(/([A-Z0-9]{3})-?([A-Z0-9]{3})/);
    if (match) {
      stopQrScanner();
      $('sessionCodeInput').value = `${match[1]}-${match[2]}`;
      $('codeForm').requestSubmit();
      return true;
    }
    return false;
  }

  if ($('scanQrBtn')) {
    $('scanQrBtn').addEventListener('click', async () => {
      if (qrStream) {
        stopQrScanner();
        return;
      }
      $('codeError').hidden = true;
      if (!('BarcodeDetector' in window) || !navigator.mediaDevices?.getUserMedia) {
        $('codeError').textContent = 'Este navegador no admite escáner QR integrado. Puedes escanear con la cámara de la tablet o escribir el código arriba.';
        $('codeError').hidden = false;
        return;
      }
      try {
        const detector = new window.BarcodeDetector({ formats: ['qr_code'] });
        qrStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
        const video = $('qrVideo');
        video.srcObject = qrStream;
        await video.play();
        $('qrScanWrap').hidden = false;
        $('scanQrBtn').textContent = '⏹ Detener cámara';
        const tick = async () => {
          if (!qrStream) return;
          try {
            if (video.readyState >= 2) {
              const codes = await detector.detect(video);
              for (const c of codes) {
                if (handleScannedPayload(c.rawValue)) return;
              }
            }
          } catch {}
          qrRaf = requestAnimationFrame(tick);
        };
        qrRaf = requestAnimationFrame(tick);
      } catch {
        stopQrScanner();
        $('codeError').textContent = 'No se pudo abrir la cámara. Comprueba los permisos o escribe el código manualmente.';
        $('codeError').hidden = false;
      }
    });
  }

  codeDialog.addEventListener('close', stopQrScanner);
  $('closeCodeDialog').addEventListener('click', () => { stopQrScanner(); codeDialog.close(); });
  codeDialog.addEventListener('click', e => {
    if (e.target === codeDialog) { stopQrScanner(); codeDialog.close(); }
  });

  $('sessionCodeInput').addEventListener('input', e => {
    const raw = e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, '');
    const alnum = raw.replace(/-/g, '').slice(0, 6);
    e.target.value = alnum.length > 3 ? `${alnum.slice(0, 3)}-${alnum.slice(3)}` : alnum;
    $('codeError').hidden = true;
  });

  $('codeForm').addEventListener('submit', async e => {
    e.preventDefault();
    const code = $('sessionCodeInput').value.trim();
    if (!code) {
      $('codeError').textContent = 'Escribe el código de sesión.';
      $('codeError').hidden = false;
      return;
    }
    $('codeSubmitBtn').disabled = true;
    $('codeError').hidden = true;
    try {
      const res = await fetch(`/api/sessions/resolve?code=${encodeURIComponent(code)}`, { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Código no válido.');
      recordRecent(data.app);
      location.href = data.url;
    } catch (err) {
      $('codeError').textContent = err.message;
      $('codeError').hidden = false;
      $('codeSubmitBtn').disabled = false;
    }
  });

  // Search & extra filter controls
  $('searchInput').addEventListener('input', applyFilters);
  $('searchInput').addEventListener('keydown',e=>{
    if(e.isComposing)return;
    const links=$('searchLinks');
    if(e.key==='Escape')$('clearSearchBtn').click();
    if(e.key==='ArrowDown'&&links.firstChild){e.preventDefault();links.firstChild.focus();}
    if(e.key==='Enter'&&links.childElementCount===1)links.firstChild.click();
  });
  if ($('unitSelect')) {
    $('unitSelect').addEventListener('change', e => {
      selectedUnit = e.target.value;
      applyFilters();
    });
  }
  $('clearSearchBtn').addEventListener('click', () => {
    $('searchInput').value = '';
    applyFilters();
    $('searchInput').focus();
  });
  $('clearFiltersBtn').addEventListener('click', () => {
    selectedArea = '';
    selectedCourse = '';
    selectedUnit = '';
    onlyFavorites = false;
    $('searchInput').value = '';
    if ($('unitSelect')) $('unitSelect').value = '';
    renderFilters();
    applyFilters();
    $('searchInput').focus();
  });

  // PDI & Dark-comfort display toggles
  const pdiBtn = $('pdiModeBtn');
  if (pdiBtn) {
    pdiBtn.setAttribute('aria-pressed', String(document.documentElement.classList.contains('portal-pdi')));
    pdiBtn.addEventListener('click', () => {
      const next = !document.documentElement.classList.contains('portal-pdi');
      document.documentElement.classList.toggle('portal-pdi', next);
      pdiBtn.setAttribute('aria-pressed', String(next));
      try { localStorage.setItem(PDI_KEY, next ? '1' : '0'); } catch {}
    });
  }

  const darkBtn = $('darkModeBtn');
  if (darkBtn) {
    darkBtn.setAttribute('aria-pressed', String(document.documentElement.classList.contains('portal-dark')));
    darkBtn.addEventListener('click', () => {
      const next = !document.documentElement.classList.contains('portal-dark');
      document.documentElement.classList.toggle('portal-dark', next);
      darkBtn.setAttribute('aria-pressed', String(next));
      try { localStorage.setItem(DARK_KEY, next ? '1' : '0'); } catch {}
    });
  }

  // Invalid code alert
  if (new URLSearchParams(location.search).get('codigo_invalido') === '1') {
    $('codeAlert').hidden = false;
    history.replaceState(null, '', '/');
  }

  const outage = document.createElement('div');
  outage.setAttribute('role','status');
  outage.className='empty-state';
  outage.hidden=true;
  $('appsGrid').before(outage);
  function showOutage(saved) {
    outage.hidden=false;
    outage.textContent=saved?'Sin conexión con el catálogo. Estás viendo la última copia disponible. ':'No se ha podido cargar el catálogo. ';
    const retry=document.createElement('button');
    retry.className='btn btn-primary';
    retry.textContent='Reintentar';
    retry.onclick=()=>{ retry.disabled=true; init(); };
    outage.append(retry);
  }
  let unavailable=false;
  // Initial load
  async function init() {
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),10000);
    let data;
    try {
      const res=await fetch('/api/apps',{cache:'no-store',signal:controller.signal});
      if(!res.ok) throw Error();
      data=await res.json();
      if(!Array.isArray(data?.apps)) throw Error();
      outage.hidden=true;
      if(res.headers.get('X-Aula-Offline')) showOutage(true);
      try { localStorage.setItem('aula.publicCatalog',JSON.stringify(data)); } catch {}
    } catch {
      try { data=JSON.parse(localStorage.getItem('aula.publicCatalog')); } catch { data=null; }
      unavailable=!Array.isArray(data?.apps);
      showOutage(!unavailable);
      if(unavailable){
        $('resultCount').textContent='Catálogo no disponible';
        $('emptyState').hidden=true;
        return;
      }
    } finally { clearTimeout(timeout); }
    unavailable=false;
    try {
      if (data.aulaName) {
        $('aulaName').textContent = data.aulaName;
        document.title = `${data.aulaName} · Aplicaciones`;
      }
      if (data.subtitle) $('aulaSubtitle').textContent = data.subtitle;
      allApps = Array.isArray(data.apps) ? data.apps : [];
      hydrateFiltersFromUrl();
      if(selectedCourse||selectedUnit)setPanel('advanced',true);
      renderRecents();
      renderFilters();
      applyFilters();
    } catch {
      $('resultCount').textContent = 'Error al cargar';
      showOutage(false);
    }
  }

  init();

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    });
  }
})();
