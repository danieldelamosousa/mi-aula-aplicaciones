"""Pruebas de interfaz en Chromium con una base de datos temporal."""
from catalogo import catalogo
import os, subprocess, tempfile, time, socket
from playwright.sync_api import sync_playwright

def run(browser, url):
    p=browser.new_page(service_workers='block')
    p.set_default_timeout(6500)
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.on('response',lambda r: errors.append(str(r.status)+' '+r.url.split('?')[0]) if r.status>=400 and r.url.startswith(url) else None)
    p.route('https://**',lambda route:route.abort())
    p.goto(url)
    p.wait_for_selector('.card-link')
    apps=catalogo(p)
    first=p.locator('article[data-app="mercadito"]')
    original=first.element_handle()
    first.locator('.fav-btn').click()
    p.fill('#searchInput','devolver el cambio')
    assert first.locator('.activity-links a[href*="actividad=cambio"]').count()
    p.fill('#searchInput','diptongos')
    assert not first.count()
    p.fill('#searchInput','')
    assert original.evaluate('card=>card.isConnected')
    assert not first.locator('.activity-links').count()
    assert first.locator('.fav-btn').get_attribute('aria-pressed')=='true'
    first.locator('.fav-btn').click()
    assert first.locator('.fav-btn').get_attribute('aria-pressed')=='false'
    shortcuts=p.evaluate('AulaCatalog.shortcuts')
    for app in apps:
        p.goto(url+'/apps/'+app+'/?libre=1')
        p.wait_for_selector('#aula-bar',state='attached')
        p.wait_for_timeout(90)
        for width in [360,768,1280,1920]:
            p.set_viewport_size(dict(width=width,height=900))
            excess=p.evaluate('document.documentElement.scrollWidth-innerWidth')
            if excess>2: errors.append((app,width,excess))
        for item in shortcuts.get(app,[]):
            if not p.locator(item['selector']).count():errors.append((app,item['key'],'sin destino'))
        for selector in ['#aula-progress','#aula-dark','#aula-dua-spacing','#aula-text-size']:
            if not p.locator(selector).evaluate("btn=>typeof btn.onclick==='function'"):
                errors.append((app,selector,'sin acción'))
        assert p.locator('#aula-bar a[href="/"]').count()
    print('Incidencias',errors,flush=True)
    p.set_viewport_size(dict(width=390,height=844))
    for term,app,key in [('tabla del 7','penaltis-tablas','tabla-7'),('devolver el cambio','mercadito','cambio'),('diptongos','ruta-acentuacion','diptongos'),('qué hora es','reloj-medidas','leer-reloj')]:
        p.goto(url)
        p.fill('#searchInput',term)
        p.locator('#searchLinks a[href*="actividad='+key+'"]').first.click()
        p.click('#freeBtn')
        p.wait_for_url('**/apps/'+app+'/**')
        p.wait_for_timeout(250)
        if app=='penaltis-tablas':assert 'Tabla del 7' in p.inner_text('#active-shot-mode')
        if app=='mercadito':assert p.get_attribute('#cashMode','aria-pressed')=='true'
        if app=='ruta-acentuacion':assert p.get_attribute('[data-stage=diptongos]','aria-pressed')=='true'
        print(term,'OK',flush=True)
    p.goto(url+'/apps/penaltis-tablas/?libre=1&actividad=tabla-7')
    p.evaluate("""() => {
      Aula.activate('Práctica');Aula.begin('Práctica','7 × 6');
      Aula.attempt('Práctica',false,41);Aula.attempt('Práctica',true,42);
    }""")
    p.reload()
    p.click('#aula-settings summary')
    p.click('#aula-progress')
    p.fill('#aula-review input','42')
    p.press('#aula-review input','Enter')
    assert 'Coincide' in p.inner_text('#aula-review')
    p.keyboard.press('Escape')
    p.click('#aula-settings summary')
    p.get_by_text('Ayuda paso a paso',exact=True).click()
    p.get_by_text('Otra pista',exact=True).click()
    p.keyboard.press('Escape')
    print('Repaso y ayudas OK',flush=True)
    # Simulate the shared event interface. The server and persistence are real.
    tokens=[]
    for app in apps:
        data=p.request.post(url+'/api/sessions',data={'app':app,'students':['Lucía G.']}).json()
        assert 'token' in data, (app,data.get('error'))
        token=data['token']
        tokens.append(token)
        p.goto(url+'/apps/'+app+'/?aula=1#sesion='+token)
        p.wait_for_function("document.getElementById('aula-code-pill')?.hidden===false")
        assert 'Lucía G.' not in p.inner_text('#aula-bar')
        assert p.locator('#aula-help').count()
        p.evaluate("""() => {
          Aula.activate('Ejemplo'); Aula.begin('Ejemplo','3 + 4');
          Aula.attempt('Ejemplo',false,'5');Aula.hint('Ejemplo');Aula.attempt('Ejemplo',true,'7');
          Aula.finish();
        }""")
        p.wait_for_selector('#aula-summary-overlay')
        assert 'Lucía G.' not in p.inner_text('#aula-summary-overlay')
    assert p.request.post(url+'/api/teacher/login',data={'pin':'1234'}).ok
    def backup():
        return p.request.get(url+'/api/teacher/backup').json()
    sessions=backup()['sessions']
    for token in tokens:
        row=next(s for s in sessions if s['token']==token)
        actual=[e for e in row['events'] if e['mode']=='Ejemplo' and e['kind']=='attempt']
        assert len(actual)==2 and not actual[0]['correct'] and actual[1]['correct'] and actual[1]['assisted'],row['app']
    print('Registro en',len(tokens),'apps OK',flush=True)
    sessions=p.request.post(url+'/api/sessions/batch',data={'app':'mercadito','groups':[['Lucía G.'],['Mateo R.']]}).json()['sessions']
    old,current=[s['token'] for s in sessions]
    p.goto(url+'/apps/mercadito/?aula=1#sesion='+old)
    p.wait_for_function("document.getElementById('aula-code-pill')?.hidden===false")
    p.context.set_offline(True)
    p.evaluate("""() => {
      Aula.activate('Sin red');
      for(let i=0;i<36;i++){Aula.begin('Sin red','Reto '+i);Aula.attempt('Sin red',true,i)}
      Aula.finish();
    }""")
    p.wait_for_function("document.getElementById('aula-end').textContent.includes('Reintentar')")
    p.goto('about:blank')
    p.context.set_offline(False)
    p.goto(url+'/apps/mercadito/?aula=1#sesion='+current)
    p.evaluate("window.dispatchEvent(new Event('online'))")
    p.wait_for_function("token=>!localStorage.getItem('aula-pendiente:'+token)",arg=old,timeout=14000)
    recovered=next(s for s in backup()['sessions'] if s['token']==old)
    assert recovered['endedAt'] and len([e for e in recovered['events'] if e['kind']=='attempt'])==36
    print('Recuperación sin conexión OK',flush=True)
    assert not errors,errors
    # Fresh browser profile. Verify that search, gate and exercise share cached assets offline.
    offline=browser.new_page()
    offline.set_default_timeout(30000)
    offline.route('https://**',lambda route:route.abort())
    offline.goto(url)
    offline.evaluate('async()=>{await navigator.serviceWorker.ready}')
    offline.reload()
    offline.context.set_offline(True)
    offline.goto(url+'/?q=tabla')
    offline.fill('#searchInput','tabla del 8')
    offline.locator('#searchLinks a[href*="actividad=tabla-8"]').first.click()
    offline.click('#freeBtn')
    offline.wait_for_selector('#active-shot-mode')
    assert 'Tabla del 8' in offline.inner_text('#active-shot-mode')
    failures=[]
    offline.on('pageerror',lambda e: failures.append(str(e)))
    offline.on('requestfailed',lambda r: failures.append(r.url)
               if r.url.startswith(url) and r.resource_type in ('document','script','stylesheet') else None)
    for app in apps:
        response=offline.goto(url+'/apps/'+app+'/?libre=1')
        assert response and response.ok and response.from_service_worker, app
        offline.wait_for_selector('#aula-bar',state='attached',timeout=5000)
        assert not failures,(app,failures)
    offline.goto(url+'/?q=diptongos')
    offline.fill('#searchInput','diptongos')
    offline.locator('#searchLinks a[href*="actividad=diptongos"]').first.click()
    offline.click('#freeBtn')
    offline.wait_for_selector('[data-stage=diptongos][aria-pressed=true]',state='attached')
    assert not failures,failures
    print(len(apps),'aperturas sin red y accesos de Lengua y Matemáticas OK',flush=True)

with tempfile.TemporaryDirectory() as temp, sync_playwright() as pw:
    with socket.socket() as sock:
        sock.bind(('127.0.0.1',0))
        port=str(sock.getsockname()[1])
    server=subprocess.Popen(['node','server.js'],env=dict(os.environ,PORT=port,HOST='127.0.0.1',AULA_DB_PATH=temp+'/test.json'))
    try:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox','--no-proxy-server'])
        time.sleep(.5)
        run(browser,'http://127.0.0.1:'+port)
    finally:
        server.terminate()
        server.wait()
