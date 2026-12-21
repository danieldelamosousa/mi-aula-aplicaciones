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
    # La pestaña no debe abrir un panel vacío antes de recibir los datos.
    endpoint='**/api/teacher/dashboard?*'
    p.route(endpoint,lambda route:route.fulfill(status=200,json={}))
    p.goto(url+'/docente')
    p.locator('#dashNotice').filter(has_text='reintentar').wait_for()
    assert p.locator('[data-tab=planes]').is_disabled()
    p.unroute(endpoint)
    p.click('#refreshBtn')
    p.click('[data-tab=planes]')
    p.select_option('#planForm [name=app]','lectura')
    assert p.locator('#stopsReading input:visible').count()==7
    p.check('#stopsReading [name=compare]')
    p.select_option('#planForm [name=app]','diccionario')
    assert p.locator('#stopsReading input:enabled').count()==0
    assert p.locator('#planForm [name=topic] option').count()==6
    p.select_option('#planForm [name=app]','taller-problemas')
    assert p.locator('#planForm [name=topic] option').count()==7
    print('Configuración sin arrastre de opciones OK',flush=True)
    for app in ['diccionario','laboratorio-medidas']:
        p.goto(url+'/apps/'+app+'/?libre=1')
        if app=='diccionario':p.click('[data-mode=orden]')
        p.wait_for_selector('.piece46')
        p.locator('.piece46').first.drag_to(p.locator('.pad46' if app=='diccionario' else '.scene46').first)
        if app=='diccionario':assert p.locator('.piece46').count()==3
        else:assert p.inner_text('.pad46')!='0 g'
        for level in ['2','3','4']:
            p.select_option('#nivel46',level)
            for i in range(6):
                p.locator('#lab46 nav button').nth(i).click()
                for w in [360,768,1280]:
                    p.set_viewport_size(dict(width=w,height=880))
                    assert p.evaluate('document.documentElement.scrollWidth <= innerWidth+2'),(app,level,i,w)
    print('Arrastre y tamaños OK',errors)
    # Check the beam after each change and the response to rapid input.
    p.goto(url+'/apps/laboratorio-medidas/?libre=1')
    def tilt():
        return p.evaluate("document.querySelector('.beam46').transform.baseVal.getItem(0).angle")
    def settled():
        p.locator('.beam46[data-rest=true]').wait_for(state='attached')
    settled()
    initial=tilt()
    assert initial<0
    target=int(p.inner_text('#reto46').split()[-2])
    add50=p.get_by_text('+ 50 g',exact=True)
    add50.click()
    settled()
    assert tilt()>initial
    for _ in range(target//50-1):add50.click()
    settled()
    assert tilt()==0 and p.text_content('.stable46')=='¡En equilibrio!'
    add50.click()
    settled()
    assert tilt()>0
    p.get_by_text('Deshacer',exact=True).click()
    settled()
    assert tilt()==0
    p.emulate_media(reduced_motion='reduce')
    p.get_by_text('Vaciar',exact=True).click()
    assert tilt()==initial
    p.emulate_media(reduced_motion='no-preference')
    p.click('button[data-mode=agua]')
    def volume(ml):
        p.locator('.bench46[data-rest=true]').wait_for(state='attached')
        assert float(p.locator('.liquid46 rect').get_attribute('height'))==116*ml/1000
        assert p.locator('.labels46 text').all_text_contents()==[f'Quedan {1000-ml} ml',f'Jarra · {ml} ml']
    pour=p.get_by_text('+ 250 ml',exact=True)
    pour.click()
    volume(250)
    for _ in range(3):pour.click()
    volume(1000)
    p.get_by_text('Deshacer',exact=True).click()
    volume(750)
    p.emulate_media(reduced_motion='reduce')
    p.get_by_text('Vaciar',exact=True).click()
    volume(0)
    pour.click()
    volume(250)
    p.emulate_media(reduced_motion='no-preference')
    p.click('button[data-mode=regla]')
    tape=p.locator('.tape46')
    box=p.locator('.measure46 svg').bounding_box()
    x,y=box['x']+box['width']/3,box['y']+box['height']*.56
    p.mouse.move(x,y)
    p.mouse.down()
    p.mouse.move(x+box['width']*.04,y,steps=4)
    p.mouse.up()
    assert tape.get_attribute('transform')=='translate(40 0)'
    p.get_by_text('← 1 cm',exact=True).click()
    assert tape.get_attribute('transform')=='translate(24 0)'
    p.click('button[data-mode=estima]')
    for _ in range(10):
        assert p.locator('.bench46').count()==1
        p.click('#skip46')
    print('Trasvases, cinta y estimaciones OK',flush=True)
    p.goto(url+'/apps/diccionario/?libre=1')
    p.get_by_role('button',name='Ir a la letra A',exact=True).click()
    assert p.locator('.leaf46').count()==2
    entries=[]
    while True:
        entries+=p.locator('.pages46 strong').all_text_contents()
        if p.locator('.turn46 button').last.is_disabled():break
        p.locator('.turn46 button').last.click()
    assert [s.strip() for s in entries]==p.evaluate('Retos.lexicon.map(e=>e[0])')
    p.get_by_role('button',name='Ir a la letra Ñ',exact=True).click()
    assert p.get_by_text('ñandú',exact=True).count()>0
    print('Balanza, movimiento reducido y 52 entradas OK',flush=True)

    # Reproducible selection of exercises in the real UI.
    p.add_init_script("if(['/apps/diccionario/','/apps/laboratorio-medidas/'].includes(location.pathname))Math.random=()=>0.00009")
    def fit():
        assert p.evaluate("document.documentElement.scrollWidth <= innerWidth+2"),p.url
    p.set_viewport_size(dict(width=360,height=844))
    for app in ['laboratorio-medidas','diccionario']:
        p.goto(url+'/apps/'+app+'/?libre=1')
        p.wait_for_selector('#reto46')
        for i in range(6):
            p.locator('#lab46 nav button').nth(i).click()
            data=p.evaluate("""([app,i])=>Retos.make({app,topic:Retos.topics[app][i],level:3,choices:4},i+(app==='diccionario'?1:0),9)""",[app,i])
            d=data['workshopData']
            fit()
            if app=='diccionario':
                if i==0:
                    for w in d['list']:p.get_by_text(w,exact=True).last.click()
                    p.locator('#mesa46').get_by_text('Comprobar',exact=True).click()
                elif i==2:
                    pg=d['pages'].index(d['page'])
                    for j in range((pg+2)%len(d['pages'])):p.click('#mesa46 .line46 button:first-child')
                    for j in range(pg):p.click('#mesa46 .line46 button:last-child')
                    p.locator('.pages46 button').nth(d['page'].index(d['e'])).click()
                elif i==3:
                    p.fill('#mesa46 input',data['correct'])
                    p.locator('#mesa46 .primary46').click()
                else:p.locator('#mesa46').get_by_text(data['correct'],exact=True).click()
                p.locator('#mesa46 .pad46 button:enabled').last.click()
            elif i in [3,5]:p.locator('#mesa46').get_by_text(data['correct'],exact=True).click()
            elif i==2:
                p.fill('#mesa46 input',str(d['len']))
                p.click('#mesa46 .primary46')
            else:
                for x in d.get('containers',[]):
                    p.get_by_text('+ '+str(x)+' '+d['unit'],exact=True).click()
                rem=0 if d.get('containers') else d['target']
                for x in d['pieces']:
                    while rem>=x:
                        p.get_by_text('+ '+str(x)+' '+d['unit'],exact=True).click()
                        rem-=x
                p.click('#mesa46 .primary46')
            assert p.is_visible('#next46'),(app,i,p.inner_text('#msg46'))
            fit()
            print(app,i,'OK',flush=True)
    p.goto(url+'/apps/taller-problemas/?libre=1')
    p.click('.pick-card[data-level="3"]')
    p.evaluate("()=>{const make=Retos.make; Retos.make=(params,i,seed)=>{const item=make(params,i,seed); if(!i)window.firstItem=item;return item}}")
    for i,topic in enumerate(p.evaluate('Retos.reasoning')):
        p.select_option('#practice52',topic)
        fit()
        if i==1:
            p.fill('#stepArea textarea','¿Cuántos hay en total?')
            p.click('#stepArea button')
        item=p.evaluate("window.firstItem")
        p.locator('#stepArea').get_by_text(item['correct'],exact=True).click()
        p.fill('#stepArea input',str(item['workshopData']['value']))
        p.locator('#stepArea').get_by_text('Comprobar',exact=True).click()
        p.locator('#stepArea').get_by_text('¡Bien razonado!').wait_for()
        p.locator('#stepArea button').last.click()
        fit()
        print(topic,'OK',flush=True)
    p.select_option('#practice52','hard')
    p.wait_for_selector('#stepper')
    p.click('#modeDirectBtn')
    p.select_option('#practice52',index=2)
    assert not p.is_visible('#stepper')
    p.goto(url+'/demostracion')
    book=p.evaluate('Lecturas[10]')
    plan('template','club56',dict(title='Comprensión',app='lectura',topic=book['title'],count=3,hints=True,level=3,proof=True,prediction=True,intruder=True,rebuild=True,compare=True))
    link=plan('assign','club56',['Lucía G.'])['sessions'][0]
    p.goto(url+'/codigo/'+link['code'])
    p.click('#guide button.primary')
    p.fill('#guide textarea','Imagino que van de excursión.')
    p.get_by_text('Descubrir la lectura →',exact=True).click()
    p.get_by_text('La mantengo',exact=True).click()
    p.get_by_text('Empezar las preguntas →',exact=True).click()
    for i in range(3):
        q=book['questions'][i]
        p.locator('#guide .answers button').get_by_text(q['answer'],exact=True).click()
        if i!=1:
            fragment=book['word'] if i==2 else q['answer'].strip('«»')
            p.locator('.select56').filter(has_text=fragment).first.click()
        p.get_by_text('Continuar →',exact=True).last.click()
    p.click('.outline37 summary')
    p.locator('.outline37 input').nth(1).fill('Viaje por las dunas.')
    p.get_by_text('Unir ideas en el borrador').click()
    assert p.input_value('#guide textarea')=='Viaje por las dunas.'
    for j in range(4):
        p.fill('#guide textarea','Explicación '+str(j))
        p.get_by_text('Enviar y continuar →',exact=True).click()
    for b in p.locator('#guide .answers button').all():
        if b.inner_text() not in book['short']:
            b.click()
            break
    p.get_by_text('Continuar →',exact=True).last.click()
    for para in book['full']:
        p.locator('#guide .answers button').filter(has_text=para.split('\n\n')[0][:35]).first.click()
    p.get_by_text('Comprobar orden').click()
    p.get_by_text('Continuar →',exact=True).last.click()
    p.fill('#guide textarea','Se parecen en el tema, cambia el lugar.')
    p.get_by_text('Enviar y continuar →',exact=True).click()
    fit()
    p.get_by_text('Terminar tarea',exact=True).click()
    p.wait_for_selector('#aula-summary-overlay')
    data=api.get(url+'/api/teacher/history?student=Luc%C3%ADa%20G.&map=1').json()
    tasks=data[0]['tasks']
    assert sum(bool(t.get('written')) for t in tasks)==5,tasks
    assert sum(bool(t.get('correct')) for t in tasks)==7,tasks
    # All books, all versions. Exercise each evidence target against the rendered text.
    p.goto(url+'/apps/lectura/?libre=1')
    count=p.evaluate(r"""()=>{
      const root=document.querySelector('#club');
      let n=0;
      for(const book of Lecturas)for(const version of [0,1,2])for(const index of [0,2,3]){
        const state={version,index,reading:true,proof:true,seed:42};
        const q=book.questions[index];
        Club.read(root,{book,state});
        const find=(s,text)=>[...root.querySelectorAll(s)].find(b=>b.textContent===text);
        find('.answers button',q.answer).click();
        const section=root.querySelectorAll('.section')[q.at];
        const fragments=[...section.querySelectorAll('.select56')];
        for(const f of fragments){
          f.click();
          if(state.index===index+1)break;
        }
        if(state.index!==index+1||!section.querySelector('mark'))throw Error([book.title,version,index]);
        n++;
      }
      return n;
    }""")
    assert count==720
    print(count,'comprobaciones de evidencias en 80 lecturas',flush=True)

    assert not errors,errors
    print('Club y registro OK')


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
