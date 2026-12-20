// Service Worker para Mi aula · Aplicaciones (PWA + modo offline completo en el aula)
const CACHE_NAME = 'mi-aula-v79';
const PRECACHE_URLS = [
  '/styles/islas.css', '/scripts/islas.js',
  '/apps/argumenta/',
  '/apps/mosaicos/',
  '/apps/prensa/',
  '/apps/exploradores/',
  '/apps/gimnasio/',
  '/',
  '/abrir',
  '/api/apps',
  '/favicon.svg',
  '/icon-192.png',
  '/icon-512.png',
  '/manifest.json',
  '/styles/tokens.css',
  '/styles/portal.css',
  '/styles/practica.css',
  '/styles/cuaderno.css',
  '/styles/aula-viva.css',
  '/scripts/pizarra-retos.js',
  '/scripts/pizarra-panel.js',
  '/scripts/oral-banco.js',
  '/scripts/oral-taller.js',
  '/scripts/bancos-oraciones.js',
  '/scripts/casos-lectura.js',
  '/scripts/cuaderno.js',
  '/scripts/escenas.js',
  '/scripts/fluidez-extra.js',
  '/scripts/historias.js',
  '/scripts/redaccion.js',
  '/assets/cuaderno.svg',
  '/styles/aula.css',
  '/apps/lectura/',
  '/apps/lectura/reader.css',
  '/apps/lectura/reader.js',
  '/apps/lectura/bank.js',
  '/apps/lectura/missions.js',
  '/apps/lectura/detectives.js',
  '/scripts/lecturas.js',
  '/scripts/catalogo.js',
  '/scripts/portal.js',
  '/scripts/taller.js', '/styles/lengua-taller.css',
  '/scripts/lengua-core.js', '/scripts/laboratorio.js', '/scripts/construye.js',
  '/scripts/casos.js', '/scripts/investigar.js',
  '/scripts/romanos.js', '/scripts/aula23.js', '/scripts/numero23.js', '/scripts/material23.js', '/scripts/fraccion23.js',
  '/apps/banco-aula/',
  '/apps/mi-agenda/',
  '/apps/numeros-romanos/',
  '/apps/laboratorio-palabras/',
  '/apps/constructor-oraciones/',
  '/apps/detectives-lengua/',
  '/apps/de-palabras-a-texto/',
  '/apps/laboratorio-medidas/', '/apps/diccionario/', '/styles/talleres.css', '/scripts/talleres.js',
  '/apps/laboratorio-lectura/',
  '/apps/laboratorio-lectura/bank.js',
  '/apps/detectives-lectura/',
  '/apps/ruta-acentuacion/',

  '/scripts/gate.js',
  '/scripts/qrcode.js',
  '/registro.js',
  '/apps/taller-lengua-u3/', '/apps/taller-multiplicacion/',
  '/apps/guia/',
  '/apps/ruta/',
  '/styles/estaciones.css',
  '/scripts/ruta.js',
  '/scripts/retos.js',
  '/scripts/guia.js',
  '/assets/mercadito-cover.webp',
  // All 24 built-in interactive apps for resilient offline classroom use
  '/apps/mercadito/',
  '/apps/palabras/',
  '/apps/ortografia/',
  '/apps/ortografia/style.css',
  '/apps/ortografia/data.js',
  '/apps/ortografia/ruta-dua.js',
  '/apps/ortografia/app.js',
  '/apps/calculadora/',
  '/apps/numero-protagonista/',
  '/apps/penaltis-tablas/',
  '/apps/entrenamiento-tablas/',
  '/apps/operaciones-combinadas/',
  '/apps/taller-division/',
  '/apps/taller-problemas/',
  '/apps/clases-palabras/',
  '/apps/expresion-oral/',
  '/apps/expresion-oral/styles.css',
  '/apps/expresion-oral/data/bancos.js',
  '/apps/expresion-oral/data/bancos_fase2.js',
  '/apps/expresion-oral/fase4_docente.js',
  '/apps/expresion-oral/modulos_fase2.js',
  '/apps/expresion-oral/app.js',
  '/apps/comunicacion-lenguas/',
  '/apps/comunicacion-lenguas/visuales-lse-braille.js',
  '/apps/taller-poesia/',
  '/apps/taller-poesia/antologia.js',
  '/apps/calculo-mental/',
  '/apps/operaciones-caja/',
  '/apps/dictados/',
  '/apps/reloj-medidas/',
  '/apps/fracciones-decimales/',
  '/apps/geometria-robot/',
  '/apps/taller-escritura/',
  '/apps/graficos-datos/',
  '/apps/pizarra-aula/',
  '/styles/lab20.css', '/scripts/lab20.js',
  '/apps/matematicas-manipulativas/',
  '/apps/regletas/',
  '/apps/abaco/',
  '/apps/bloques-base/',
  '/apps/detectives-error/',
  '/apps/arquitectos/', '/apps/misiones/', '/styles/vida.css', '/scripts/vida.js',
  '/apps/logica-balanzas/'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => Promise.allSettled(
        PRECACHE_URLS.map(url =>
          fetch(url, { cache: 'no-cache' })
            .then(resp => {
              if (resp && resp.status === 200 && resp.type === 'basic') {
                return cache.put(new Request(self.location.origin + url), resp);
              }
            })
            .catch(() => {})
        )
      ))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('mi-aula-') && k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Network-first with cache fallback for public app catalog so the portal renders offline
  if (url.pathname === '/api/apps' && !url.searchParams.get('all')) {
    const catalogKey = new Request(url.origin + '/api/apps');
    event.respondWith(
      fetch(request)
        .then(resp => {
          if (resp && resp.status === 200) {
            const clone = resp.clone();
            caches.open(CACHE_NAME).then(c => c.put(catalogKey, clone));
          }
          return resp;
        })
        .catch(async () => {
          const saved=await caches.match(catalogKey);
          if(!saved) return Response.error();
          return new Response(saved.body,{headers:{'Content-Type':'application/json','X-Aula-Offline':'1'}});
        })
    );
    return;
  }

  // Never cache dynamic API, short code redirects, or teacher panel HTML
  if (
    url.pathname.startsWith('/api/') ||
    url.pathname.startsWith('/codigo/') ||
    url.pathname === '/docente' ||
    url.pathname === '/docente.html'
  ) {
    return;
  }

  // Cache-first for immutable media & icons
  if (
    url.pathname.startsWith('/assets/') ||
    url.pathname === '/favicon.svg' ||
    url.pathname === '/icon-192.png' ||
    url.pathname === '/icon-512.png'
  ) {
    event.respondWith(
      caches.match(request).then(cached => {
        if (cached) return cached;
        return fetch(request).then(resp => {
          if (resp && resp.status === 200 && resp.type === 'basic') {
            const clone = resp.clone();
            caches.open(CACHE_NAME).then(c => c.put(request, clone));
          }
          return resp;
        });
      })
    );
    return;
  }

  // Network-first with cache fallback for portal, apps, JS and CSS
  // Use pathname-only key for app documents and /abrir so query params share cached HTML cleanly
  const isPathOnlyDoc =
    url.pathname === '/' || url.pathname === '/abrir' ||
    (url.pathname.startsWith('/apps/') && (url.pathname.endsWith('/') || url.pathname.endsWith('.html')));
  const cacheKey = isPathOnlyDoc ? new Request(url.origin + url.pathname) : request;

  event.respondWith(
    fetch(request)
      .then(resp => {
        if (resp && resp.status === 200 && resp.type === 'basic') {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then(c => c.put(cacheKey, clone));
        }
        return resp;
      })
      .catch(() => caches.match(cacheKey))
  );
});
