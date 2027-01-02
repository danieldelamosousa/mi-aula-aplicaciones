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
    p.goto(url+'/demostracion')
    api=p.request
    assert api.post(url+'/api/teacher/login',data={'pin':'1234'}).ok
    def plan(kind,key,value):
        res=api.put(url+'/api/teacher/planning',data=dict(kind=kind,key=key,value=value))
        assert res.ok,res.text()
        return res.json()
    topics=p.evaluate("Retos.topics")
    cases={}
    for i,app in enumerate(apps):
        topic=topics[app][0]
        key='test-'+app
        plan('template',key,dict(title='Práctica',app=app,topic=topic,count=2,hints=True,reveal=True,level=3))
        session=plan('assign',key,['Lucía G.'])['sessions'][0]
        cases[session['code']]=app
        p.set_viewport_size(dict(width=[390,768,1280,1920][i%4],height=880))
        p.goto(url+'/codigo/'+session['code'])
        p.locator('#guide button.primary').click()
        reading=app=='lectura'
        if reading:p.get_by_text('Empezar las preguntas →',exact=True).click()
        for n in range(2):
            opts=p.locator('#guide .answers button' if reading else '#options button')
            opts.first.wait_for()
            answer=p.evaluate("""([app,topic,n])=>{
              if(app==='lectura')return Lecturas.find(b=>b.title===topic).questions[n].answer;
              const key='avance:'+sessionStorage.getItem('aula-token:guia');
              return Retos.make({app,topic,choices:4,level:3},n,JSON.parse(localStorage.getItem(key)).seed).correct
            }""",[app,topic,n])
            labels=opts.all_text_contents()
            assert labels.count(answer)==1,(app,labels,answer)
            if n==0:
                opts.nth(next(j for j,v in enumerate(labels) if v!=answer)).click()
                if reading:p.get_by_text('Pista',exact=True).last.click()
                else:
                    p.click('#hint')
                    assert p.inner_text('#feedback')
                    p.reload()
                    p.wait_for_selector('#options button')
                    assert p.inner_text('#question')
            opts.nth(labels.index(answer)).click()
            if reading:p.get_by_text('Continuar →',exact=True).last.click()
            else:p.click('#nextQ')
        if reading:
            for j in range(3):
                p.locator('#guide textarea').fill('Ejemplo de prueba '+str(j))
                p.get_by_text('Enviar y continuar →',exact=True).click()
            p.get_by_text('Terminar tarea',exact=True).click()
        p.wait_for_selector('#aula-summary-overlay')
        print(app,topic,'OK',flush=True)
    data=api.get(url+'/api/teacher/history?student=Luc%C3%ADa%20G.&map=1').json()
    assert len(data)==len(cases)==len(apps)
    for s in data:
        assert cases[s['code']]==s['app']
        a,b,*written=s['tasks']
        assert a['tries']==2 and a['help'] and a['correct'] and not a['first'],s
        assert b['first'] and b['correct'] and b['tries']==1,s
        assert len(written)==(3 if s['app']=='lectura' else 0)
    print(len(apps),'tareas verificadas con el historial')
    p.goto(url+'/docente')
    p.click('[data-tab=mapa]')
    p.select_option('#who27','Lucía G.')
    p.select_option('#app27','penaltis-tablas')
    p.locator('[data-cell]').first.click()
    p.click('#focus27 details:first-of-type summary')
    p.check('[data-help="1"]')
    p.wait_for_selector('[data-help="1"]:checked:enabled')
    assert 'Con docente' in p.inner_text('#focus27')
    p.click('#assign27 summary')
    p.click('#assign27 button')
    p.wait_for_selector('#assign27 a svg')
    link=p.get_attribute('#assign27 a','href')
    assert link.startswith('/codigo/')
    p.goto(url+link)
    p.wait_for_selector('#guide button.primary')
    print('Ayuda docente y QR verificados')
    p.set_viewport_size(dict(width=390,height=844))
    p.goto(url+'/demostracion')
    p.click('#demoMap')
    p.select_option('#course27',index=1)
    p.select_option('#app27','penaltis-tablas')
    p.select_option('#period27','7')
    p.click('#reload27')
    p.wait_for_selector('#who27')
    assert p.input_value('#period27')=='7' and p.input_value('#app27')=='penaltis-tablas'
    assert p.locator('[data-cell]').count()==3
    p.locator('[data-cell]').first.click()
    p.click('#assign27 summary')
    p.click('#assign27 button')
    assert 'Simulación' in p.inner_text('#assign27')
    for w in [360,390,600]:
        p.set_viewport_size(dict(width=w,height=844))
        assert not any(p.evaluate("[...document.querySelectorAll('#tab-mapa .ap-scroll,#tab-mapa,html')].map(e=>e.scrollWidth-e.clientWidth)"))

    actions={
      'argumenta':'#is-help',
      'mosaicos':'#is-help',
      'prensa':'#is-help',
      'exploradores':'#is-help',
      'gimnasio':'#is-help',
      'taller-poesia':'#hint-btn','comunicacion-lenguas':'#hint-btn',
      'operaciones-combinadas':'#startBtn','taller-division':'#hintBtn',
      'laboratorio-medidas':'Trasvases','diccionario':'Abreviaturas',
      'mercadito':'#cashMode','palabras':'#tab-build','ortografia':'#tab-capitals','calculadora':'#hintBtn',
      'numero-protagonista':'Personalizar','entrenamiento-tablas':'#hint23','penaltis-tablas':'#duel-open',
      'taller-problemas':'4.º DE PRIMARIA','clases-palabras':'3.º DE PRIMARIA','expresion-oral':'3. Dados',
      'calculo-mental':'Hasta 1.000','operaciones-caja':'4.º de Primaria','dictados':'Textos',
      'reloj-medidas':'Minuto exacto','fracciones-decimales':'Muro de fraccio','geometria-robot':'#startRoundBtn',
      'taller-escritura':'#modeRedactorBtn','graficos-datos':'Pictograma','lectura':'80 LECTURAS',
      'pizarra-aula':'Rutinas','logica-balanzas':'4.º DE PRIMARIA','matematicas-manipulativas':'Ábaco',
      'detectives-error':'#hint','misiones':'Cumpleaños','arquitectos':'Girar','banco-aula':'#vHint',
      'mi-agenda':'Horario escolar','numeros-romanos':'#hint23','laboratorio-palabras':'Árbol de famili',
      'constructor-oraciones':'Expande','detectives-lengua':'Ortografía','de-palabras-a-texto':'Construye un pá',
      'detectives-lectura':'TALLER 2','ruta-acentuacion':'#hint','laboratorio-lectura':'Pseudopalabra'
    }
    assert set(actions)==set(apps), ("Revisar acciones de práctica", set(actions)^set(apps))
    for i,app in enumerate(apps):
        p.set_viewport_size(dict(width=[390,768,1280,1920][i%4],height=880))
        p.goto(url+'/apps/'+app+'/?libre=1')
        action=actions[app]
        btn=p.locator(action) if action.startswith('#') else p.locator('button:visible').filter(has_text=action).first
        try:
            before=p.inner_html('body')
            if app=='misiones' and p.locator('#vPicker').is_visible():
                p.select_option('#vPicker',value='1')
                assert p.locator('#vPicker option:checked').inner_text().find(action)>=0
            else:
                btn.wait_for(timeout=3000)
                btn.click(timeout=3000)
            p.wait_for_timeout(175)
            assert before!=p.inner_html('body'),'No se detectó cambio'
            assert p.evaluate('document.documentElement.scrollWidth-innerWidth')<=2,'Desbordamiento'
        except Exception as e: errors.append((app,str(e)[:90]))
    print(len(apps),'modos en acceso libre',errors,flush=True)
    assert not errors,errors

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
