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

  function renderCover(app) {
    switch (app.coverType) {
      case 'market':
        return `
          <div class="card-cover cover-market" aria-hidden="true">
            <div class="market-awning"></div>
            <img src="/assets/mercadito-cover.webp" alt="" loading="lazy">
            <span class="market-price">19,95 €</span>
          </div>`;
      case 'words':
        return `
          <div class="card-cover cover-words" aria-hidden="true">
            <span class="word-piece pre">des</span>
            <span class="word-piece root">orden</span>
            <span class="word-piece suffix">…</span>
            <span class="cover-caption">Descubre · Subraya · Crea</span>
          </div>`;
      case 'ortho':
        return `
          <div class="card-cover cover-ortho" aria-hidden="true">
            <span class="ortho-tile">á</span>
            <span class="ortho-tile">A</span>
            <span class="ortho-tile">¿?</span>
            <span class="cover-caption">Tildes · Letras · Puntos · Signos</span>
          </div>`;
      case 'lengua-u3':
        return `
          <div class="card-cover cover-lengua-u3" aria-hidden="true">
            <span class="ortho-tile">Aa</span>
            <span class="ortho-tile">-ito</span>
            <span class="ortho-tile">ue</span>
            <span class="cover-caption">Vocabulario · Gramática · Ortografía</span>
          </div>`;
      case 'calc':
        return `
          <div class="card-cover cover-calc" aria-hidden="true">
            <div class="mini-calc">
              <span class="mini-screen">42</span>
              <span class="mini-key">7</span>
              <span class="mini-key locked">8</span>
              <span class="mini-key">9</span>
              <span class="mini-key locked">4</span>
              <span class="mini-key">5</span>
              <span class="mini-key">6</span>
              <span class="mini-key">+</span>
              <span class="mini-key">−</span>
              <span class="mini-key equal">=</span>
            </div>
          </div>`;
      case 'number':
        return `
          <div class="card-cover cover-number" aria-hidden="true">
            <span class="number-tile">2</span>
            <span class="number-tile">4</span>
            <span class="number-tile">0</span>
            <span class="number-tile">8</span>
          </div>`;
      case 'multiply':
        return `
          <div class="card-cover cover-multiply" aria-hidden="true">
            <div class="multiply-preview">
              <span class="multiply-factor">3</span>
              <span>×</span>
              <span class="multiply-factor">4</span>
              <span>=</span>
              <span class="multiply-factor">12</span>
            </div>
          </div>`;
      case 'penalty':
        return `
          <div class="card-cover cover-penalty" aria-hidden="true">
            <div class="penalty-preview">
              <span>6 × 7</span>
              <svg class="cover-svg-ball" width="38" height="38" viewBox="0 0 40 40" fill="none">
                <circle cx="20" cy="20" r="17" fill="#ffffff" stroke="#143833" stroke-width="2.6"/>
                <polygon points="20,12 26,16.5 24,23.5 16,23.5 14,16.5" fill="#143833"/>
                <path d="M20 3v9M34 15l-8 1.5M29 33l-5-9.5M11 33l5-9.5M6 15l8 1.5" stroke="#143833" stroke-width="2"/>
              </svg>
            </div>
            <span class="cover-caption">Tablas del 1 al 10 · Grupos iguales</span>
          </div>`;
      case 'problems':
        return `
          <div class="card-cover cover-problems" aria-hidden="true">
            <div class="problems-steps">
              <span class="prob-step s1">1. Datos</span>
              <span class="prob-arrow">→</span>
              <span class="prob-step s2">2. Esquema</span>
              <span class="prob-arrow">→</span>
              <span class="prob-step s3">3. Solución</span>
            </div>
            <span class="cover-caption">Lee · Dibuja · Calcula</span>
          </div>`;
      case 'grammar':
        return `
          <div class="card-cover cover-grammar" aria-hidden="true">
            <div class="grammar-chips">
              <span class="gram-chip det">La</span>
              <span class="gram-chip sus">perra</span>
              <span class="gram-chip adj">alegre</span>
              <span class="gram-chip ver">corre</span>
            </div>
            <span class="cover-caption">Clases · Tiempos · Modalidad</span>
          </div>`;
      case 'oral':
        return `
          <div class="card-cover cover-oral" aria-hidden="true">
            <div class="oral-svg-stage">
              <span class="oral-tile t1">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0f766e" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.7"/><path d="m21 16-5-5-6 6"/></svg>
              </span>
              <span class="oral-tile t2">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#c2410c" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
              </span>
              <span class="oral-tile t3">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#4338ca" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1.2" fill="#4338ca"/><circle cx="15" cy="9" r="1.2" fill="#4338ca"/><circle cx="12" cy="12" r="1.2" fill="#4338ca"/><circle cx="9" cy="15" r="1.2" fill="#4338ca"/><circle cx="15" cy="15" r="1.2" fill="#4338ca"/></svg>
              </span>
              <span class="oral-tile t4">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#be123c" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/></svg>
              </span>
            </div>
            <span class="cover-caption">Describe · Prohibidas · Dados · Debate</span>
          </div>`;
      case 'mental':
        return `
          <div class="card-cover cover-mental" aria-hidden="true">
            <div class="mental-preview">
              <span class="mental-bolt">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="#fef08a" stroke="#fef08a" stroke-width="1.6" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
              </span>
              <span class="mental-chip op">38 + 9</span>
              <span class="mental-arrow">→</span>
              <span class="mental-chip trick">48 − 1</span>
            </div>
            <span class="cover-caption">Trucos · Dobles · Series · Estimación</span>
          </div>`;
      case 'ops-box':
        return `
          <div class="card-cover cover-ops-box" aria-hidden="true">
            <div class="divbox-preview">
              <span class="divbox-left">432</span>
              <span class="divbox-right">
                <span class="divbox-div">6</span>
                <span class="divbox-quot">72</span>
              </span>
            </div>
            <span class="cover-caption">Columna · Préstamo · Caja española</span>
          </div>`;
      case 'dictation':
        return `
          <div class="card-cover cover-dictation" aria-hidden="true">
            <div class="dict-preview">
              <span class="dict-badge">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6d28d9" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a9 9 0 0 1 0 14"/></svg>
              </span>
              <span class="dict-line">La <del>brujula</del> → <strong>brújula</strong></span>
            </div>
            <span class="cover-caption">Audio lento · Huecos DUA · Autocorrección</span>
          </div>`;
      case 'clock-measure':
        return `
          <div class="card-cover cover-clock" aria-hidden="true">
            <div class="clock-preview">
              <span class="mini-clock"><span class="hand-h"></span><span class="hand-m"></span></span>
              <svg width="96" height="66" viewBox="0 0 96 66" fill="none">
                <polygon points="8,60 8,12 36,12 36,28 64,28 64,44 92,44 92,60" fill="#ffffff" stroke="#1a6456" stroke-width="2.2" stroke-linejoin="round"/>
                <text x="22" y="23" font-size="9" font-weight="800" fill="#1d5799" text-anchor="middle">km</text>
                <text x="50" y="39" font-size="9" font-weight="800" fill="#1a6456" text-anchor="middle">m</text>
                <text x="78" y="55" font-size="9" font-weight="800" fill="#b44b36" text-anchor="middle">cm</text>
              </svg>
            </div>
            <span class="cover-caption">Reloj arrastrable · Escalera ×10</span>
          </div>`;
      case 'fractions':
        return `
          <div class="card-cover cover-fractions" aria-hidden="true">
            <div class="frac-preview">
              <div class="frac-bar">
                <span class="fseg on"></span>
                <span class="fseg on"></span>
                <span class="fseg on"></span>
                <span class="fseg"></span>
              </div>
              <div class="frac-tags">
                <span class="ftag">3/4</span>
                <span class="ftag eq">0,75</span>
                <span class="ftag pct">75 %</span>
              </div>
            </div>
            <span class="cover-caption">Barras · Decimales · Porcentajes</span>
          </div>`;
      case 'geo-robot':
        return `
          <div class="card-cover cover-geo" aria-hidden="true">
            <div class="geo-preview">
              <span class="geo-cell bot">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#15803d" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="8" width="16" height="12" rx="3"/><line x1="12" y1="3" x2="12" y2="8"/><circle cx="12" cy="2.5" r="1.2" fill="#15803d"/><circle cx="9" cy="13.5" r="1.2" fill="#15803d"/><circle cx="15" cy="13.5" r="1.2" fill="#15803d"/><path d="M9 17h6"/></svg>
              </span>
              <span class="geo-cell">→</span>
              <span class="geo-cell">↑</span>
              <span class="geo-cell star">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="#f59e0b" stroke="#b45309" stroke-width="1.8" stroke-linejoin="round"><polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.7 5.8 21 7 14.1 2 9.3 8.9 8.3 12 2"/></svg>
              </span>
            </div>
            <span class="cover-caption">Robot · Simetría · Perímetros · Ángulos</span>
          </div>`;
      case 'writing':
        return `
          <div class="card-cover cover-ortho" aria-hidden="true">
            <div class="geo-preview">
              <span class="geo-cell" style="background:#fbede2;color:#743611;">✍️</span>
              <span class="geo-cell" style="background:#f3e8ff;color:#6b21a8;">🧩</span>
              <span class="geo-cell" style="background:#dcfce7;color:#166534;">✓</span>
            </div>
            <span class="cover-caption">Conectores · Cuento · Noticia · Carta</span>
          </div>`;
      case 'charts':
        return `
          <div class="card-cover cover-mental" aria-hidden="true">
            <svg width="110" height="66" viewBox="0 0 110 66" fill="none" aria-hidden="true">
              <rect x="14" y="34" width="16" height="24" rx="4" fill="#225ca8"/>
              <rect x="38" y="18" width="16" height="40" rx="4" fill="#1d8a68"/>
              <rect x="62" y="26" width="16" height="32" rx="4" fill="#d97706"/>
              <rect x="86" y="10" width="16" height="48" rx="4" fill="#9b4d8a"/>
              <line x1="8" y1="59" x2="106" y2="59" stroke="#64748b" stroke-width="2" stroke-linecap="round"/>
            </svg>
            <span class="cover-caption">Barras · Pictogramas · Tablas · Azar</span>
          </div>`;
      default: {
        const initial = (app.title || 'A').trim().charAt(0).toUpperCase();
        return `
          <div class="card-cover cover-custom" aria-hidden="true">
            <span class="custom-initial">${escapeHtml(initial)}</span>
            <span class="cover-caption">Recurso del aula</span>
          </div>`;
      }
    }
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
    mercadito: 'Paga tu compra y calcula el cambio.',
    calculadora: 'Llega al número con las teclas disponibles.',
    'numero-protagonista': 'Lee, descompón y redondea un número.',
    'taller-multiplicacion': 'Forma grupos iguales y multiplica.',
    'penaltis-tablas': 'Resuelve la multiplicación y marca gol.',
    'taller-problemas': 'Elige los datos y resuelve el problema.',
    'calculo-mental': 'Calcula de cabeza paso a paso.',
    'operaciones-caja': 'Coloca las cifras y calcula en columna.',
    'reloj-medidas': 'Lee la hora y compara medidas.',
    'fracciones-decimales': 'Explora fracciones y números decimales.',
    'geometria-robot': 'Guía al robot y reconoce figuras.',
    'graficos-datos': 'Lee gráficos y compara datos.',
    palabras: 'Crea palabras con prefijos y sufijos.',
    ortografia: 'Practica tildes, mayúsculas y puntuación.',
    'taller-lengua-u3': 'Juega con palabras y sus significados.',
    'clases-palabras': 'Reconoce los tipos de palabras.',
    'expresion-oral': 'Ordena tus ideas y cuéntalas en voz alta.',
    dictados: 'Escucha, escribe y revisa.',
    'taller-escritura': 'Conecta ideas y ordena tus textos.'
  };

  function buildCard(app) {
    const slug = areaSlug(app.area);
    const article = document.createElement('article');
    article.className = `app-card area-${slug}`;
    article.dataset.app = app.id;

    const isFav = favorites.has(app.id);
    const favBtn = document.createElement('button');
    favBtn.type = 'button';
    favBtn.className = 'fav-btn';
    favBtn.setAttribute('aria-pressed', String(isFav));
    favBtn.setAttribute('aria-label', isFav ? `Quitar ${app.title} de favoritas` : `Marcar ${app.title} como favorita`);
    favBtn.title = isFav ? 'Quitar de favoritas' : 'Guardar en favoritas';
    favBtn.textContent = isFav ? '★' : '☆';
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
    const long=['taller-problemas','expresion-oral','operaciones-caja'].includes(app.id);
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
    return article;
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
        subtitle: 'Cálculo, operaciones en caja, problemas, medidas, fracciones, geometría y gráficos',
        icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2"/><line x1="8" y1="8" x2="16" y2="8"/><line x1="8" y1="13" x2="10" y2="13"/><line x1="14" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="10" y2="17"/><line x1="14" y1="17" x2="16" y2="17"/></svg>',
        items: filtered.filter(a => areaSlug(a.area) === 'mates')
      },
      {
        key: 'lengua',
        title: 'Lengua Castellana',
        subtitle: 'Ortografía, dictados con audio, gramática, palabras, escritura guiada y expresión oral',
        icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
        items: filtered.filter(a => areaSlug(a.area) === 'lengua')
      },
      {
        key: 'other',
        title: 'Otros recursos del aula',
        subtitle: 'Enlaces y actividades complementarias añadidas por el docente',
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

      const grid = document.createElement('div');
      grid.className = 'apps-grid';
      for (const app of sortFavFirst(grp.items)) {
        grid.append(buildCard(app));
      }

      section.append(head, grid);
      container.append(section);
    }
  }

  function applyFilters() {
    const rawQuery = $('searchInput').value;
    $('clearSearchBtn').hidden = !rawQuery;
    const terms = normalize(rawQuery).split(/\s+/).filter(Boolean);

    const filtered = allApps.filter(app => {
      if (onlyFavorites && !favorites.has(app.id)) return false;
      if (!onlyFavorites && selectedArea && app.area !== selectedArea) return false;
      if (selectedCourse && !matchesCourse(app, selectedCourse)) return false;
      if (selectedUnit && (app.unit || '').trim() !== selectedUnit) return false;
      if (!terms.length) return true;
      const haystack = normalize([app.title, app.description, app.area, app.cycle, app.unit].join(' '));
      return terms.every(term => haystack.includes(term));
    });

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
    $('emptyState').hidden = n !== 0;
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
    $('pendingNumber').textContent=tasks.length?'· '+tasks.length:'';
    $('clearPending').hidden=!tasks.length;
    setPanel('tasksBtn',!!tasks.length);
    $('passTasks').replaceChildren();
    for(const t of tasks){
      const a=document.createElement('a');a.className='btn btn-sm';
      a.href=t.route?'/apps/ruta/#'+encodeURIComponent(t.route):'/codigo/'+encodeURIComponent(t.code);
      a.textContent='Continuar · '+t.title;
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

  // Initial load
  async function init() {
    try {
      const res = await fetch('/api/apps', { cache: 'no-store' });
      const data = await res.json();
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
      $('emptyState').hidden = false;
    }
  }

  init();

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    });
  }
})();
