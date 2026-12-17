// Repertorio visual preciso (SVG) de Abecedario LSE (A-Z + Ñ), Signos habituales LSE y Abecedario Braille español (ONCE).
(() => {
  'use strict';

  const VOWELS = new Set(['A', 'E', 'I', 'O', 'U', 'Á', 'É', 'Í', 'Ó', 'Ú']);

  // Braille español (ONCE): cuadrícula 2x3 en orden [1,4, 2,5, 3,6]
  const BRAILLE_ENTRIES = [
    { ch: 'A', dots: [1,0,0,0,0,0], nums: '1' },
    { ch: 'B', dots: [1,0,1,0,0,0], nums: '1, 2' },
    { ch: 'C', dots: [1,1,0,0,0,0], nums: '1, 4' },
    { ch: 'D', dots: [1,1,0,1,0,0], nums: '1, 4, 5' },
    { ch: 'E', dots: [1,0,0,1,0,0], nums: '1, 5' },
    { ch: 'F', dots: [1,1,1,0,0,0], nums: '1, 2, 4' },
    { ch: 'G', dots: [1,1,1,1,0,0], nums: '1, 2, 4, 5' },
    { ch: 'H', dots: [1,0,1,1,0,0], nums: '1, 2, 5' },
    { ch: 'I', dots: [0,1,1,0,0,0], nums: '2, 4' },
    { ch: 'J', dots: [0,1,1,1,0,0], nums: '2, 4, 5' },
    { ch: 'K', dots: [1,0,0,0,1,0], nums: '1, 3' },
    { ch: 'L', dots: [1,0,1,0,1,0], nums: '1, 2, 3' },
    { ch: 'M', dots: [1,1,0,0,1,0], nums: '1, 3, 4' },
    { ch: 'N', dots: [1,1,0,1,1,0], nums: '1, 3, 4, 5' },
    { ch: 'Ñ', dots: [1,1,1,1,0,1], nums: '1, 2, 4, 5, 6' },
    { ch: 'O', dots: [1,0,0,1,1,0], nums: '1, 3, 5' },
    { ch: 'P', dots: [1,1,1,0,1,0], nums: '1, 2, 3, 4' },
    { ch: 'Q', dots: [1,1,1,1,1,0], nums: '1, 2, 3, 4, 5' },
    { ch: 'R', dots: [1,0,1,1,1,0], nums: '1, 2, 3, 5' },
    { ch: 'S', dots: [0,1,1,0,1,0], nums: '2, 3, 4' },
    { ch: 'T', dots: [0,1,1,1,1,0], nums: '2, 3, 4, 5' },
    { ch: 'U', dots: [1,0,0,0,1,1], nums: '1, 3, 6' },
    { ch: 'V', dots: [1,0,1,0,1,1], nums: '1, 2, 3, 6' },
    { ch: 'W', dots: [0,1,1,1,0,1], nums: '2, 4, 5, 6' },
    { ch: 'X', dots: [1,1,0,0,1,1], nums: '1, 3, 4, 6' },
    { ch: 'Y', dots: [1,1,0,1,1,1], nums: '1, 3, 4, 5, 6' },
    { ch: 'Z', dots: [1,0,0,1,1,1], nums: '1, 3, 5, 6' },
    { ch: 'Á', dots: [1,0,1,1,1,1], nums: '1, 2, 3, 5, 6', accented: true },
    { ch: 'É', dots: [0,1,1,0,1,1], nums: '2, 3, 4, 6', accented: true },
    { ch: 'Í', dots: [0,1,0,0,1,0], nums: '3, 4', accented: true },
    { ch: 'Ó', dots: [0,1,0,0,1,1], nums: '3, 4, 6', accented: true },
    { ch: 'Ú', dots: [0,1,1,1,1,1], nums: '2, 3, 4, 5, 6', accented: true }
  ].map(e => ({ ...e, vowel: VOWELS.has(e.ch) }));

  const BRAILLE_BY_CHAR = Object.fromEntries(BRAILLE_ENTRIES.map(e => [e.ch, e]));

  // Abecedario dactilológico LSE (A-Z + Ñ) con configuración precisa de mano para diagrama SVG
  const LSE_ENTRIES = [
    { ch: 'A', shape: 'fist_thumb_side', desc: 'Puño cerrado con el pulgar estirado al lado.' },
    { ch: 'B', shape: 'four_up_thumb_in', desc: 'Cuatro dedos juntos hacia arriba y pulgar sobre la palma.' },
    { ch: 'C', shape: 'curve_c', desc: 'Mano de perfil curvada formando una C.' },
    { ch: 'D', shape: 'index_up_circle', desc: 'Índice estirado arriba; el pulgar toca los otros dedos en círculo.' },
    { ch: 'E', shape: 'claw_e', desc: 'Los cuatro dedos doblados en arco sobre el pulgar.' },
    { ch: 'F', shape: 'pinch_three_up', desc: 'En LSE: índice doblado apoyado sobre el pulgar, con el resto de dedos cerrados.' },
    { ch: 'G', shape: 'horiz_pinch', desc: 'En LSE: pulgar hacia arriba e índice curvado hacia delante en pequeño gancho.' },
    { ch: 'H', shape: 'horiz_two', desc: 'En LSE: índice y corazón estirados hacia arriba con el pulgar en medio.' },
    { ch: 'I', shape: 'pinky_up', desc: 'Meñique estirado hacia arriba y resto en puño.' },
    { ch: 'J', shape: 'pinky_up', motion: 'j_curve', desc: 'Meñique arriba dibujando una curva en forma de J.' },
    { ch: 'K', shape: 'k_shape', desc: 'En LSE: índice y corazón abiertos hacia arriba con el pulgar apoyado entre ambos.' },
    { ch: 'L', shape: 'l_shape', desc: 'Índice arriba y pulgar horizontal formando una L.' },
    { ch: 'M', shape: 'three_down', desc: 'En LSE: índice, corazón y anular estirados hacia abajo.' },
    { ch: 'N', shape: 'two_down', desc: 'En LSE: índice y corazón estirados hacia abajo.' },
    { ch: 'Ñ', shape: 'two_down', motion: 'wave', desc: 'En LSE: como la N (dos dedos abajo) con un suave balanceo lateral.' },
    { ch: 'O', shape: 'circle_o', desc: 'Todos los dedos curvados tocando el pulgar formando una O.' },
    { ch: 'P', shape: 'p_down', desc: 'En LSE: índice curvado hacia delante formando pinza vertical con el pulgar.' },
    { ch: 'Q', shape: 'q_pinch_down', desc: 'En LSE: índice y pulgar unidos en círculo vertical al frente; resto doblados.' },
    { ch: 'R', shape: 'crossed_r', desc: 'Índice y corazón cruzados hacia arriba.' },
    { ch: 'S', shape: 'fist_thumb_front', desc: 'En LSE: índice y pulgar curvados formando un pequeño gancho en forma de S.' },
    { ch: 'T', shape: 'thumb_between', desc: 'En LSE: índice doblado horizontalmente sobre el pulgar erguido formando una T.' },
    { ch: 'U', shape: 'two_up_closed', desc: 'En LSE: índice y meñique estirados hacia arriba formando una U.' },
    { ch: 'V', shape: 'two_up_v', desc: 'Índice y corazón abiertos hacia arriba en forma de V.' },
    { ch: 'W', shape: 'three_up_w', desc: 'Índice, corazón y anular abiertos en forma de W.' },
    { ch: 'X', shape: 'hook_x', desc: 'Dedo índice doblado en forma de gancho.' },
    { ch: 'Y', shape: 'shaka_y', desc: 'Pulgar y meñique estirados hacia fuera; tres dedos centrales doblados.' },
    { ch: 'Z', shape: 'index_up', motion: 'zigzag', desc: 'Índice estirado dibujando una Z en zigzag en el aire.' }
  ].map(e => ({ ...e, vowel: VOWELS.has(e.ch) }));

  const LSE_BY_CHAR = Object.fromEntries(LSE_ENTRIES.map(e => [e.ch, e]));

  function imgSrc(key) {
    if (typeof window !== 'undefined' && window.LSE_INLINE_IMAGES && window.LSE_INLINE_IMAGES[key]) {
      return window.LSE_INLINE_IMAGES[key];
    }
    const base = (typeof window !== 'undefined' && window.LSE_IMG_BASE) || '/apps/comunicacion-lenguas/img/';
    return `${base}${key}.webp`;
  }

  function lseKey(letter) {
    const up = String(letter || '').toUpperCase();
    return up === 'Ñ' ? 'lse_ny' : 'lse_' + up.toLowerCase();
  }

  // Ilustración realista de mano para el dactilológico LSE (WebP optimizada)
  function renderLseHandSvg(letter, size = 84) {
    const entry = LSE_BY_CHAR[String(letter || '').toUpperCase()];
    if (!entry) return '';
    const src = imgSrc(lseKey(entry.ch));
    const border = entry.vowel ? '#eab308' : '#e5e7eb';
    return `<img src="${src}" width="${size}" height="${size}" alt="Letra ${entry.ch} en dactilológico LSE" loading="lazy" style="width:${size}px;height:${size}px;object-fit:contain;border-radius:10px;background:#fff;border:1.5px solid ${border};display:block;">`;
  }

  // Fallback legacy SVG conservado por compatibilidad si se llamara sin DOM
  function _legacyUnusedSvg(letter, size = 76) {
    const entry = LSE_BY_CHAR[String(letter || '').toUpperCase()];
    if (!entry) return '';
    const fill = entry.vowel ? '#fef08a' : '#fde6d2';
    const palmStroke = '#1f2937';
    const foldFill = entry.vowel ? '#fde047' : '#f3cfa9';
    const accent = '#6d28d9';

    // Base palma estándar (vertical)
    const stdPalm = `<rect x="24" y="42" width="32" height="30" rx="10" fill="${fill}" stroke="${palmStroke}" stroke-width="2.2"/>
      <path d="M31 72 L31 82 Q40 85 49 82 L49 72" fill="${fill}" stroke="${palmStroke}" stroke-width="2"/>`;
    const folded = (x) => `<rect x="${x}" y="40" width="7.5" height="12" rx="3.5" fill="${foldFill}" stroke="${palmStroke}" stroke-width="2"/>`;
    const up = (x, y = 14, h = 30, w = 7.5) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3.7" fill="${fill}" stroke="${palmStroke}" stroke-width="2"/>`;

    let body = '';
    switch (entry.shape) {
      case 'fist_thumb_side':
        body = `${stdPalm}${folded(25)}${folded(33)}${folded(41)}${folded(49)}
          <path d="M24 54 L14 40 Q12 36 16 34 Q20 33 23 39 L26 48" fill="${fill}" stroke="${palmStroke}" stroke-width="2.2"/>`;
        break;
      case 'four_up_thumb_in':
        body = `${stdPalm}${up(25,13,31)}${up(33,10,34)}${up(41,12,32)}${up(49,17,27)}
          <path d="M24 56 Q34 50 43 56 Q38 63 26 62 Z" fill="${foldFill}" stroke="${palmStroke}" stroke-width="2"/>`;
        break;
      case 'curve_c':
        body = `<path d="M52 20 C24 14, 14 34, 16 50 C18 68, 34 74, 52 68 L52 58 C38 62, 28 57, 27 48 C26 36, 35 28, 52 30 Z" fill="${fill}" stroke="${palmStroke}" stroke-width="2.2"/>
          <path d="M46 66 L55 76" stroke="${palmStroke}" stroke-width="2.2" stroke-linecap="round"/>`;
        break;
      case 'index_up_circle':
        body = `${stdPalm}${up(26,11,33)}
          <circle cx="43" cy="48" r="10" fill="${foldFill}" stroke="${palmStroke}" stroke-width="2.2"/>
          <circle cx="43" cy="48" r="4" fill="#fff" stroke="${palmStroke}" stroke-width="1.6"/>`;
        break;
      case 'claw_e':
        body = `${stdPalm}
          <path d="M25 44 C25 28, 32 28, 32 42 M33 44 C33 26, 40 26, 40 42 M41 44 C41 27, 48 27, 48 42 M49 45 C49 31, 55 31, 55 43" fill="${foldFill}" stroke="${palmStroke}" stroke-width="2.1"/>
          <path d="M25 56 Q40 50 53 56 Q48 63 28 62 Z" fill="${foldFill}" stroke="${palmStroke}" stroke-width="2"/>`;
        break;
      case 'pinch_three_up':
        body = `${stdPalm}${up(34,11,33)}${up(42,13,31)}${up(50,18,26)}
          <circle cx="26" cy="44" r="7.5" fill="${foldFill}" stroke="${palmStroke}" stroke-width="2.2"/>
          <circle cx="26" cy="44" r="3" fill="#fff" stroke="${palmStroke}" stroke-width="1.6"/>`;
        break;
      case 'horiz_pinch':
        body = `<rect x="40" y="34" width="26" height="30" rx="9" fill="${fill}" stroke="${palmStroke}" stroke-width="2.2"/>
          <rect x="12" y="35" width="30" height="8" rx="4" fill="${fill}" stroke="${palmStroke}" stroke-width="2"/>
          <rect x="15" y="48" width="27" height="8" rx="4" fill="${fill}" stroke="${palmStroke}" stroke-width="2"/>
          <rect x="44" y="52" width="16" height="9" rx="4" fill="${foldFill}" stroke="${palmStroke}" stroke-width="1.8"/>`;
        break;
      case 'horiz_two':
        body = `<rect x="42" y="34" width="24" height="30" rx="9" fill="${fill}" stroke="${palmStroke}" stroke-width="2.2"/>
          <rect x="10" y="36" width="34" height="8" rx="4" fill="${fill}" stroke="${palmStroke}" stroke-width="2"/>
          <rect x="12" y="45" width="32" height="8" rx="4" fill="${fill}" stroke="${palmStroke}" stroke-width="2"/>
          <rect x="45" y="54" width="15" height="8" rx="4" fill="${foldFill}" stroke="${palmStroke}" stroke-width="1.8"/>`;
        break;
      case 'pinky_up':
        body = `${stdPalm}${folded(25)}${folded(33)}${folded(41)}${up(49,15,29)}
          <path d="M24 55 Q33 50 42 54 Q39 60 26 60 Z" fill="${foldFill}" stroke="${palmStroke}" stroke-width="2"/>`;
        break;
      case 'k_shape':
        body = `${stdPalm}${up(26,11,33)}
          <path d="M35 44 L47 18 Q50 15 53 18 Q55 21 52 25 L41 46 Z" fill="${fill}" stroke="${palmStroke}" stroke-width="2"/>
          ${folded(43)}${folded(50)}
          <path d="M26 52 L38 36 Q41 34 42 38 L34 55 Z" fill="${foldFill}" stroke="${palmStroke}" stroke-width="2"/>`;
        break;
      case 'l_shape':
        body = `${stdPalm}${up(26,11,33)}${folded(34)}${folded(42)}${folded(50)}
          <rect x="8" y="48" width="20" height="8.5" rx="4" fill="${fill}" stroke="${palmStroke}" stroke-width="2.2"/>`;
        break;
      case 'three_down':
        body = `<rect x="24" y="18" width="32" height="26" rx="9" fill="${fill}" stroke="${palmStroke}" stroke-width="2.2"/>
          <rect x="26" y="42" width="7.5" height="31" rx="3.7" fill="${fill}" stroke="${palmStroke}" stroke-width="2"/>
          <rect x="35" y="42" width="7.5" height="34" rx="3.7" fill="${fill}" stroke="${palmStroke}" stroke-width="2"/>
          <rect x="44" y="42" width="7.5" height="30" rx="3.7" fill="${fill}" stroke="${palmStroke}" stroke-width="2"/>`;
        break;
      case 'two_down':
        body = `<rect x="24" y="18" width="32" height="26" rx="9" fill="${fill}" stroke="${palmStroke}" stroke-width="2.2"/>
          <rect x="29" y="42" width="8" height="33" rx="4" fill="${fill}" stroke="${palmStroke}" stroke-width="2"/>
          <rect x="40" y="42" width="8" height="33" rx="4" fill="${fill}" stroke="${palmStroke}" stroke-width="2"/>`;
        break;
      case 'circle_o':
        body = `<circle cx="40" cy="44" r="22" fill="${fill}" stroke="${palmStroke}" stroke-width="2.3"/>
          <circle cx="40" cy="44" r="9.5" fill="#fff" stroke="${palmStroke}" stroke-width="2.2"/>
          <path d="M31 66 L31 78 Q40 82 49 78 L49 66" fill="${fill}" stroke="${palmStroke}" stroke-width="2"/>`;
        break;
      case 'p_down':
        body = `<rect x="24" y="16" width="30" height="24" rx="9" fill="${fill}" stroke="${palmStroke}" stroke-width="2.2"/>
          <rect x="27" y="38" width="7.5" height="33" rx="3.7" fill="${fill}" stroke="${palmStroke}" stroke-width="2"/>
          <path d="M37 38 L52 60 Q54 64 50 66 Q47 68 44 64 L34 42 Z" fill="${fill}" stroke="${palmStroke}" stroke-width="2"/>
          <circle cx="38" cy="48" r="5" fill="${foldFill}" stroke="${palmStroke}" stroke-width="1.8"/>`;
        break;
      case 'q_pinch_down':
        body = `<rect x="26" y="16" width="28" height="24" rx="9" fill="${fill}" stroke="${palmStroke}" stroke-width="2.2"/>
          <path d="M31 38 L26 65 Q26 70 31 70 Q35 70 36 64 L38 40 Z" fill="${fill}" stroke="${palmStroke}" stroke-width="2"/>
          <path d="M45 38 L50 63 Q50 68 45 68 Q41 68 40 62 L39 40 Z" fill="${fill}" stroke="${palmStroke}" stroke-width="2"/>`;
        break;
      case 'crossed_r':
        body = `${stdPalm}${folded(42)}${folded(50)}
          <path d="M27 44 L36 14 Q38 11 42 13 Q44 15 42 19 L34 45 Z" fill="${fill}" stroke="${palmStroke}" stroke-width="2"/>
          <path d="M39 44 L28 14 Q26 11 23 13 Q21 15 23 19 L32 45 Z" fill="${fill}" stroke="${palmStroke}" stroke-width="2"/>`;
        break;
      case 'fist_thumb_front':
        body = `${stdPalm}${folded(25)}${folded(33)}${folded(41)}${folded(49)}
          <rect x="22" y="48" width="28" height="9" rx="4.5" fill="${foldFill}" stroke="${palmStroke}" stroke-width="2.2"/>`;
        break;
      case 'thumb_between':
        body = `${stdPalm}${folded(25)}${folded(33)}${folded(41)}${folded(49)}
          <ellipse cx="33" cy="45" rx="4.5" ry="7.5" fill="${fill}" stroke="${palmStroke}" stroke-width="2.2"/>`;
        break;
      case 'two_up_closed':
        body = `${stdPalm}${up(31,11,33)}${up(39,11,33)}${folded(47)}${folded(24)}
          <path d="M24 55 Q34 51 44 55 Q40 61 26 60 Z" fill="${foldFill}" stroke="${palmStroke}" stroke-width="2"/>`;
        break;
      case 'two_up_v':
        body = `${stdPalm}${folded(42)}${folded(50)}
          <path d="M32 45 L21 15 Q20 11 24 11 Q28 11 29 15 L37 44 Z" fill="${fill}" stroke="${palmStroke}" stroke-width="2"/>
          <path d="M37 44 L47 15 Q49 11 53 12 Q56 13 54 17 L43 45 Z" fill="${fill}" stroke="${palmStroke}" stroke-width="2"/>`;
        break;
      case 'three_up_w':
        body = `${stdPalm}${folded(50)}
          <path d="M29 45 L18 17 Q17 13 21 13 Q25 13 26 17 L34 44 Z" fill="${fill}" stroke="${palmStroke}" stroke-width="2"/>
          ${up(35,11,33)}
          <path d="M43 44 L53 17 Q55 13 58 14 Q61 15 59 19 L49 45 Z" fill="${fill}" stroke="${palmStroke}" stroke-width="2"/>`;
        break;
      case 'hook_x':
        body = `${stdPalm}${folded(33)}${folded(41)}${folded(49)}
          <path d="M27 44 L27 22 Q27 14 36 16 Q42 18 40 24 Q38 28 34 25 L33 44 Z" fill="${fill}" stroke="${palmStroke}" stroke-width="2.2"/>`;
        break;
      case 'shaka_y':
        body = `${stdPalm}${folded(28)}${folded(36)}${folded(44)}
          <path d="M24 52 L10 38 Q7 35 10 32 Q13 29 16 32 L26 44 Z" fill="${fill}" stroke="${palmStroke}" stroke-width="2.2"/>
          <path d="M54 46 L66 28 Q69 25 72 28 Q74 31 71 35 L56 54 Z" fill="${fill}" stroke="${palmStroke}" stroke-width="2.2"/>`;
        break;
      case 'index_up':
      default:
        body = `${stdPalm}${up(34,11,33)}${folded(42)}${folded(49)}${folded(26)}`;
        break;
    }

    let motionSvg = '';
    if (entry.motion === 'j_curve') {
      motionSvg = `<path d="M58 26 Q66 48 54 62" fill="none" stroke="${accent}" stroke-width="2.6" stroke-dasharray="3 2" stroke-linecap="round"/>
        <path d="M51 57 L53 64 L60 61" fill="none" stroke="${accent}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
    } else if (entry.motion === 'wave') {
      motionSvg = `<path d="M18 78 Q30 72 40 78 T62 78" fill="none" stroke="${accent}" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M58 74 L63 78 L58 82" fill="none" stroke="${accent}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
    } else if (entry.motion === 'zigzag') {
      motionSvg = `<path d="M50 16 L68 16 L52 32 L68 32" fill="none" stroke="${accent}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M64 28 L69 32 L64 36" fill="none" stroke="${accent}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
    }

    return `<svg viewBox="0 0 80 88" width="${size}" height="${Math.round(size * 1.1)}" role="img" aria-label="Letra ${entry.ch} en dactilológico LSE">${body}${motionSvg}</svg>`;
  }

  // Repertorio de 20 signos habituales reales en LSE (Lengua de Signos Española)
  const LSE_COMMON_SIGNS = [
    {
      id: 'hola', word: 'Hola', cat: 'Saludos y cortesía',
      how: 'Mano abierta junto a la frente/sien moviéndose suavemente hacia fuera con una sonrisa.',
      usage: 'Saludo cotidiano al llegar al aula o saludar a un compañero.',
      svg: 'salute_out'
    },
    {
      id: 'gracias', word: 'Gracias', cat: 'Saludos y cortesía',
      how: 'Yemas de la mano plana tocando la barbilla y desplazándose hacia delante hacia la otra persona.',
      usage: 'Para agradecer un favor o un préstamo en clase.',
      svg: 'chin_out'
    },
    {
      id: 'por_favor', word: 'Por favor', cat: 'Saludos y cortesía',
      how: 'En LSE se unen las dos palmas delante del pecho (como pidiendo con amabilidad) con un suave movimiento.',
      usage: 'Fórmula de cortesía al pedir algo.',
      svg: 'chest_circle'
    },
    {
      id: 'buenos_dias', word: 'Buenos días', cat: 'Saludos y cortesía',
      how: 'Mano saliendo desde la barbilla («bueno») y brazos abriéndose hacia arriba como el amanecer («día»).',
      usage: 'Saludo de la mañana al entrar en el colegio.',
      svg: 'sunrise_open'
    },
    {
      id: 'perdon', word: 'Perdón', cat: 'Saludos y cortesía',
      how: 'Mano cerrada tocando suavemente la barbilla con un pequeño giro y expresión de disculpa.',
      usage: 'Para pedir disculpas con respeto en el aula o el patio.',
      svg: 'chin_sorry'
    },
    {
      id: 'si', word: 'Sí', cat: 'Respuestas básicas',
      how: 'En LSE se dobla el dedo índice hacia abajo con un gesto firme mientras asientes con la cabeza.',
      usage: 'Para confirmar o estar de acuerdo.',
      svg: 'fist_nod'
    },
    {
      id: 'no', word: 'No', cat: 'Respuestas básicas',
      how: 'Dedo índice estirado moviéndose de izquierda a derecha mientras niegas con la cabeza.',
      usage: 'Para negar con claridad.',
      svg: 'index_shake'
    },
    {
      id: 'amigo', word: 'Amigo / Amiga', cat: 'En el aula',
      how: 'En LSE se estrechan o agarran las dos manos juntas frente al pecho moviéndolas suavemente.',
      usage: 'Para hablar de compañeros y amistades.',
      svg: 'link_fingers'
    },
    {
      id: 'libro', word: 'Libro', cat: 'En el aula',
      how: 'Las dos palmas unidas frente al pecho se abren hacia los lados como las tapas de un libro.',
      usage: 'Imprescindible en el rincón de lectura y biblioteca.',
      svg: 'open_book'
    },
    {
      id: 'leer', word: 'Leer', cat: 'En el aula',
      how: 'Una palma abierta hace de página y los dedos índice y corazón de la otra mano recorren las líneas.',
      usage: 'Para indicar la actividad de lectura.',
      svg: 'read_palm'
    },
    {
      id: 'silencio', word: 'Silencio', cat: 'En el aula',
      how: 'Dedo índice vertical apoyado suavemente sobre los labios cerrados.',
      usage: 'En la biblioteca o antes de empezar una explicación.',
      svg: 'finger_lips'
    },
    {
      id: 'ayuda', word: 'Ayuda', cat: 'Necesidades y emociones',
      how: 'En LSE una mano abierta empuja suavemente hacia delante el antebrazo o codo del otro brazo.',
      usage: 'Para pedir u ofrecer ayuda a un compañero.',
      svg: 'lift_help'
    },
    {
      id: 'socorro', word: 'Socorro', cat: 'Necesidades y emociones',
      how: 'Las dos manos se elevan abiertas al frente con movimiento rápido y expresión facial de alerta.',
      usage: 'Para pedir auxilio urgente ante una emergencia o peligro.',
      svg: 'hands_urgent'
    },
    {
      id: 'bano', word: 'Baño / Servicio', cat: 'Necesidades y emociones',
      how: 'En LSE se eleva el puño junto al lado de la cabeza y se baja dos veces (como tirando de la cadena de la cisterna).',
      usage: 'Para pedir permiso para ir al baño en clase.',
      svg: 'side_shake'
    },
    {
      id: 'agua', word: 'Agua', cat: 'Necesidades y emociones',
      how: 'En LSE el dedo índice estirado da dos toques suaves en la barbilla o bajo el labio inferior.',
      usage: 'Para pedir agua en clase o en el patio.',
      svg: 'w_chin'
    },
    {
      id: 'beber', word: 'Beber', cat: 'Necesidades y emociones',
      how: 'Mano curvada en forma de C (como sujetando un vaso) inclinándose suavemente hacia la boca.',
      usage: 'Acción cotidiana para pedir o indicar bebida.',
      svg: 'w_chin'
    },
    {
      id: 'comer', word: 'Comer', cat: 'Necesidades y emociones',
      how: 'Las yemas de los dedos reunidas en pinza se acercan dos veces hacia la boca.',
      usage: 'Acción cotidiana para el almuerzo o el comedor escolar.',
      svg: 'w_chin'
    },
    {
      id: 'dormir', word: 'Dormir', cat: 'Necesidades y emociones',
      how: 'Las dos palmas juntas apoyadas en la mejilla mientras ladeas la cabeza y cierras los ojos.',
      usage: 'Para hablar de descanso o rutinas diarias.',
      svg: 'w_chin'
    },
    {
      id: 'me_gusta', word: 'Me gusta', cat: 'Necesidades y emociones',
      how: 'Palma abierta sobre el pecho deslizándose suavemente hacia delante con expresión alegre.',
      usage: 'Para expresar agrado por un cuento, juego o actividad.',
      svg: 'chest_smile'
    },
    {
      id: 'aplauso', word: 'Aplauso visual', cat: 'Saludos y cortesía',
      how: 'Las dos manos abiertas levantadas arriba agitándose con giros rápidos de muñeca.',
      usage: 'Para felicitar en exposiciones y obras de teatro de forma inclusiva.',
      svg: 'hands_wave_up'
    }
  ];

  const LSE_SIGN_BY_ID = Object.fromEntries(LSE_COMMON_SIGNS.map(s => [s.id, s]));

  // Ilustración realista de persona realizando el signo habitual en LSE (WebP optimizada)
  function renderLseSignSvg(signId, size = 128) {
    const s = LSE_SIGN_BY_ID[signId];
    if (!s) return '';
    const src = imgSrc('sign_' + s.id);
    return `<img src="${src}" width="${size}" height="${size}" alt="Ilustración del signo ${s.word} en LSE" loading="lazy" style="width:${size}px;height:${size}px;object-fit:contain;border-radius:12px;background:#fff;border:1.5px solid #ddd6fe;display:block;">`;
  }

  function _legacyUnusedSignSvg(signId, size = 112) {
    const s = LSE_SIGN_BY_ID[signId];
    if (!s) return '';
    const skin = '#fde6d2';
    const line = '#1f2937';
    const shirt = '#e0f2fe';
    const arrow = '#6d28d9';

    // Silueta humana limpia (viewBox 0 0 120 104)
    const figure = `
      <circle cx="60" cy="28" r="16" fill="${skin}" stroke="${line}" stroke-width="2"/>
      <circle cx="54" cy="26" r="1.6" fill="${line}"/><circle cx="66" cy="26" r="1.6" fill="${line}"/>
      <path d="M55 34 Q60 38 65 34" fill="none" stroke="${line}" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M32 96 C32 62, 42 52, 60 52 C78 52, 88 62, 88 96 Z" fill="${shirt}" stroke="${line}" stroke-width="2"/>`;

    let overlay = '';
    switch (s.svg) {
      case 'salute_out':
        overlay = `<rect x="76" y="14" width="14" height="20" rx="5" fill="${skin}" stroke="${line}" stroke-width="2"/>
          <path d="M93 22 L109 16" stroke="${arrow}" stroke-width="3" stroke-linecap="round"/>
          <path d="M104 13 L110 16 L106 21" fill="none" stroke="${arrow}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`;
        break;
      case 'chin_out':
        overlay = `<rect x="53" y="42" width="16" height="10" rx="4" fill="${skin}" stroke="${line}" stroke-width="2"/>
          <path d="M68 48 Q84 52 96 62" fill="none" stroke="${arrow}" stroke-width="3" stroke-linecap="round"/>
          <path d="M90 63 L97 63 L95 56" fill="none" stroke="${arrow}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`;
        break;
      case 'chest_circle':
        overlay = `<rect x="52" y="64" width="16" height="16" rx="5" fill="${skin}" stroke="${line}" stroke-width="2"/>
          <path d="M46 72 A14 14 0 1 1 62 86" fill="none" stroke="${arrow}" stroke-width="2.8" stroke-linecap="round"/>
          <path d="M57 88 L63 86 L60 80" fill="none" stroke="${arrow}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>`;
        break;
      case 'sunrise_open':
        overlay = `<rect x="20" y="54" width="14" height="18" rx="5" fill="${skin}" stroke="${line}" stroke-width="2"/>
          <rect x="86" y="54" width="14" height="18" rx="5" fill="${skin}" stroke="${line}" stroke-width="2"/>
          <path d="M44 68 Q34 52 24 44 M76 68 Q86 52 96 44" fill="none" stroke="${arrow}" stroke-width="2.8" stroke-linecap="round"/>
          <path d="M24 50 L23 43 L30 45 M96 50 L97 43 L90 45" fill="none" stroke="${arrow}" stroke-width="2.3" stroke-linecap="round"/>`;
        break;
      case 'fist_nod':
        overlay = `<circle cx="88" cy="56" r="10" fill="${skin}" stroke="${line}" stroke-width="2"/>
          <path d="M104 44 L104 68" stroke="${arrow}" stroke-width="3" stroke-linecap="round"/>
          <path d="M100 48 L104 43 L108 48 M100 64 L104 69 L108 64" fill="none" stroke="${arrow}" stroke-width="2.3" stroke-linecap="round"/>`;
        break;
      case 'index_shake':
        overlay = `<rect x="84" y="42" width="7" height="22" rx="3.5" fill="${skin}" stroke="${line}" stroke-width="2"/>
          <circle cx="88" cy="64" r="8" fill="${skin}" stroke="${line}" stroke-width="2"/>
          <path d="M72 48 L104 48" stroke="${arrow}" stroke-width="2.8" stroke-linecap="round"/>
          <path d="M76 44 L71 48 L76 52 M100 44 L105 48 L100 52" fill="none" stroke="${arrow}" stroke-width="2.2" stroke-linecap="round"/>`;
        break;
      case 'link_fingers':
        overlay = `<path d="M36 68 L56 68 Q62 68 62 74 Q62 79 56 79" fill="none" stroke="${line}" stroke-width="5" stroke-linecap="round"/>
          <path d="M84 76 L64 76 Q58 76 58 70 Q58 65 64 65" fill="none" stroke="${arrow}" stroke-width="5" stroke-linecap="round"/>`;
        break;
      case 'open_book':
        overlay = `<path d="M60 66 L36 60 L36 82 L60 86 Z" fill="#fff" stroke="${line}" stroke-width="2"/>
          <path d="M60 66 L84 60 L84 82 L60 86 Z" fill="#fff" stroke="${line}" stroke-width="2"/>
          <path d="M44 54 Q34 54 28 60 M76 54 Q86 54 92 60" fill="none" stroke="${arrow}" stroke-width="2.6" stroke-linecap="round"/>`;
        break;
      case 'read_palm':
        overlay = `<rect x="34" y="64" width="24" height="20" rx="5" fill="#fff" stroke="${line}" stroke-width="2"/>
          <line x1="39" y1="70" x2="53" y2="70" stroke="#94a3b8" stroke-width="1.8"/>
          <line x1="39" y1="76" x2="53" y2="76" stroke="#94a3b8" stroke-width="1.8"/>
          <path d="M74 62 L62 72 M78 68 L64 78" stroke="${line}" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M64 86 L82 86" stroke="${arrow}" stroke-width="2.6" stroke-linecap="round"/>
          <path d="M78 82 L83 86 L78 90" fill="none" stroke="${arrow}" stroke-width="2.2" stroke-linecap="round"/>`;
        break;
      case 'finger_lips':
        overlay = `<rect x="57" y="28" width="6" height="24" rx="3" fill="${skin}" stroke="${line}" stroke-width="2"/>
          <circle cx="60" cy="54" r="7" fill="${skin}" stroke="${line}" stroke-width="2"/>`;
        break;
      case 'lift_help':
        overlay = `<rect x="44" y="76" width="32" height="7" rx="3.5" fill="${skin}" stroke="${line}" stroke-width="2"/>
          <circle cx="60" cy="68" r="8" fill="${skin}" stroke="${line}" stroke-width="2"/>
          <rect x="57" y="55" width="6" height="10" rx="3" fill="${skin}" stroke="${line}" stroke-width="1.8"/>
          <path d="M90 80 L90 56" stroke="${arrow}" stroke-width="3" stroke-linecap="round"/>
          <path d="M85 61 L90 55 L95 61" fill="none" stroke="${arrow}" stroke-width="2.4" stroke-linecap="round"/>`;
        break;
      case 'hands_urgent':
        overlay = `<rect x="16" y="26" width="14" height="22" rx="5" fill="${skin}" stroke="${line}" stroke-width="2"/>
          <rect x="90" y="26" width="14" height="22" rx="5" fill="${skin}" stroke="${line}" stroke-width="2"/>
          <path d="M23 56 L23 16 M97 56 L97 16" stroke="${arrow}" stroke-width="3" stroke-linecap="round"/>
          <path d="M18 21 L23 15 L28 21 M92 21 L97 15 L102 21" fill="none" stroke="${arrow}" stroke-width="2.4" stroke-linecap="round"/>`;
        break;
      case 'chin_sorry':
        overlay = `<circle cx="60" cy="44" r="8" fill="${skin}" stroke="${line}" stroke-width="2"/>
          <path d="M48 44 A12 12 0 1 1 70 50" fill="none" stroke="${arrow}" stroke-width="2.6" stroke-linecap="round"/>
          <path d="M66 52 L71 50 L69 45" fill="none" stroke="${arrow}" stroke-width="2.2" stroke-linecap="round"/>`;
        break;
      case 'side_shake':
        overlay = `<rect x="86" y="48" width="14" height="20" rx="5" fill="${skin}" stroke="${line}" stroke-width="2"/>
          <path d="M76 42 Q93 36 108 42" fill="none" stroke="${arrow}" stroke-width="2.6" stroke-linecap="round"/>
          <path d="M80 39 L75 42 L80 45 M104 39 L109 42 L104 45" fill="none" stroke="${arrow}" stroke-width="2.2" stroke-linecap="round"/>`;
        break;
      case 'w_chin':
        overlay = `<path d="M56 44 L52 34 M60 44 L60 33 M64 44 L68 34" stroke="${line}" stroke-width="3" stroke-linecap="round"/>
          <circle cx="60" cy="48" r="7" fill="${skin}" stroke="${line}" stroke-width="2"/>
          <path d="M74 44 L86 44" stroke="${arrow}" stroke-width="2.6" stroke-dasharray="3 2" stroke-linecap="round"/>`;
        break;
      case 'chest_smile':
        overlay = `<rect x="52" y="64" width="16" height="15" rx="5" fill="${skin}" stroke="${line}" stroke-width="2"/>
          <path d="M72 72 L94 72" stroke="${arrow}" stroke-width="3" stroke-linecap="round"/>
          <path d="M89 67 L95 72 L89 77" fill="none" stroke="${arrow}" stroke-width="2.4" stroke-linecap="round"/>`;
        break;
      case 'hands_wave_up':
        overlay = `<rect x="14" y="16" width="14" height="22" rx="5" fill="${skin}" stroke="${line}" stroke-width="2"/>
          <rect x="92" y="16" width="14" height="22" rx="5" fill="${skin}" stroke="${line}" stroke-width="2"/>
          <path d="M10 12 Q21 6 32 12 M88 12 Q99 6 110 12" fill="none" stroke="${arrow}" stroke-width="2.6" stroke-linecap="round"/>`;
        break;
    }

    return `<svg viewBox="0 0 120 104" width="${size}" height="${Math.round(size * 0.87)}" role="img" aria-label="Diagrama del signo ${s.word} en LSE">${figure}${overlay}</svg>`;
  }

  function renderBrailleCellSvg(letter, size = 48, showNums = false) {
    const entry = BRAILLE_BY_CHAR[String(letter || '').toUpperCase()];
    if (!entry) return '';
    const bg = entry.vowel ? '#fef9c3' : '#f5f3ff';
    const border = entry.vowel ? '#eab308' : '#c4b5fd';
    const onColor = entry.vowel ? '#854d0e' : '#4c1d95';
    const coords = [
      [16, 16, 1], [36, 16, 4],
      [16, 34, 2], [36, 34, 5],
      [16, 52, 3], [36, 52, 6]
    ];
    const dots = coords.map(([cx, cy, num], i) => {
      const on = entry.dots[i] === 1;
      const numTxt = showNums ? `<text x="${cx}" y="${cy + 3.2}" text-anchor="middle" font-size="8" font-weight="700" fill="${on ? '#fff' : '#94a3b8'}">${num}</text>` : '';
      return `<circle cx="${cx}" cy="${cy}" r="6.2" fill="${on ? onColor : '#fff'}" stroke="${on ? onColor : '#a78bfa'}" stroke-width="1.8"/>${numTxt}`;
    }).join('');
    return `<svg viewBox="0 0 52 68" width="${size}" height="${Math.round(size * 1.3)}" role="img" aria-label="Celda Braille de ${entry.ch} (puntos ${entry.nums})">
      <rect x="2" y="2" width="48" height="64" rx="10" fill="${bg}" stroke="${border}" stroke-width="2.2"/>
      ${dots}
    </svg>`;
  }

  const api = {
    VOWELS,
    BRAILLE_ENTRIES,
    BRAILLE_BY_CHAR,
    LSE_ENTRIES,
    LSE_BY_CHAR,
    LSE_COMMON_SIGNS,
    LSE_SIGN_BY_ID,
    renderLseHandSvg,
    renderLseSignSvg,
    renderBrailleCellSvg
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else window.VisualesLSEBraille = api;
})();
