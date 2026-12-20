"""Verificación de las actividades y las ampliaciones en un catálogo temporal."""
import os, subprocess, tempfile, time, socket
from playwright.sync_api import sync_playwright

def run(browser, url):
    p=browser.new_page(service_workers='block',viewport={'width':360,'height':810})
    p.set_default_timeout(6000)
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.route('https://**',lambda route:route.abort())
    apps=['gimnasio','argumenta','exploradores','mosaicos','prensa','matematicas-manipulativas','mercadito','laboratorio-lectura','expresion-oral','fracciones-decimales','taller-escritura','graficos-datos','geometria-robot']
    count=0
    for app in apps:
        p.goto(url+'/apps/'+app+'/?libre=1')
        entries=p.locator('#is-entry button[id]').evaluate_all('els=>els.map(e=>e.id)')
        assert entries or app in apps[:5],app
        for entry in entries or ['']:
            if entry:p.locator('#'+entry).click()
            p.wait_for_selector('#is-help')
            results=p.evaluate("""()=>{
              const problems=[],modes=[...document.querySelectorAll('#island .is-paper>.is-row:first-child button')];
              for(const mode of modes){
                mode.click()
                const q=document.querySelector('#island h2').textContent
                if(!q||!mode.matches('[aria-pressed=true]'))problems.push([mode.innerText,'sin reto'])
                const extra=document.documentElement.scrollWidth-innerWidth
                if(extra>2)problems.push([mode.innerText,extra])
                document.querySelector('#is-help').click()
                if(!document.querySelector('.is-status').textContent)problems.push([mode.innerText,'sin ayuda'])
              }
              return [modes.length,problems]
            }""")
            count+=results[0]
            print(app,entry,results,errors,flush=True)
            assert results[0] and not results[1] and not errors
            if entry:p.locator('#is-entry button').first.click()
    print(count,'modos verificados')
    def enter(app,activity=''):
        p.goto(url+'/apps/'+app+'/?libre=1'+('&actividad='+activity if activity else ''))
        p.wait_for_selector('#is-help')
    def click(label):
        p.locator('#island').get_by_role('button',name=label,exact=True).click()
    def correct():
        assert p.locator('#island .is-status.ok').count(),p.inner_text('#island .is-status')
    enter('exploradores')
    click('Diseña')
    for cell in ['A1','B2','C3']:
        click(cell)
    click('Crear enlace y QR')
    assert p.locator('#island a + div svg').count()
    link=p.locator('#island a').first.get_attribute('href')
    p.goto('about:blank')
    p.goto(link)
    assert 'A1 → B2 → C3' in p.inner_text('#island h2')
    for cell in ['A1','B2','C3']:
        click(cell)
    correct()
    enter('matematicas-manipulativas','geoplano')
    for label in ['0,0','2,0','2,2','0,2']:
        click('Clavija '+label)
    click('Comprobar')
    correct()
    assert 'Área 4 u²' in p.inner_text('#island')
    enter('fracciones-decimales','equivalencias')
    click('+ 1/2')
    p.locator('#island select').nth(1).select_option(index=0)
    click('+ 1/4')
    click('+ 1/4')
    click('Superponer / separar')
    click('Comprobar')
    correct()
    enter('graficos-datos','azar')
    click('Ruleta')
    p.locator('#island select').nth(1).select_option(index=1)
    click('Coral y Verde')
    correct()
    click('+1000')
    assert '1000 tiradas' in p.inner_text('#island')
    enter('gimnasio')
    seq=p.inner_text('#island .is-big').split(' · ')
    click('Ocultar y responder')
    for word in seq:click(word)
    click('Comprobar')
    correct()
    enter('taller-escritura','historieta')
    p.locator('#island input').first.fill('Paseo por el parque')
    for i in [1,2,3]:
        click(str(i))
        click('🐱')
        p.locator('#island input').last.fill('Paso '+str(i))
        click('Añadir')
    click('Revisar →')
    for c in p.locator('#island input[type=checkbox]').all():c.check()
    click('Entregar guion')
    correct()
    assert not errors,errors
    print('Ruta compartida, geoplano, fracciones, ruleta, memoria y cómic OK')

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
