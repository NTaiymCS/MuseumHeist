from playwright.sync_api import sync_playwright
from pathlib import Path
import http.server, threading, os
os.chdir(Path(__file__).resolve().parents[2])
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler)
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
 b=p.chromium.launch()
 errors=[];types=set();motives=set()
 print('Chromium',b.version)
 for n in range(24):
  w=[360,768,1366][(n//2+n//6)%3]
  page=b.new_page(viewport={'width':w,'height':900})
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
  page.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
  page.goto(f'http://127.0.0.1:{server.server_port}/{Path(__file__).resolve().parents[1].name}/')
  page.set_default_timeout(2000)
  def click(sel):page.locator(sel).click()
  def action(a):click('[data-action="'+a+'"]')
  page.fill('[name=player]','Nan')
  page.select_option('[name=level]',['island','ball'][n%2])
  page.select_option('[name=difficulty]',['easy','medium','hard'][n//2%3])
  click('summary');page.fill('[name=seed]','run'+str(n))
  page.keyboard.press('Enter');page.wait_for_selector('dialog')
  page.keyboard.press('Escape')
  data=page.evaluate('g')
  motives.add((data['story']['id'],data['motive']['label']))
  for room in range(2):
   action('room'+str(room))
   for i in range(room*6,room*6+6):
    click(f'[data-spot="{i}"]');action('close')
   assert page.evaluate('document.body.scrollWidth<=innerWidth')
   page.reload()
  action('room'+str(data['secret']//6));click('[data-spot="%s"]'%data['secret']);action('use');action('close')
  for i,f in enumerate(data['files']):
   types.add(f['type']); action('file'+str(i));action('hint'+str(i))
   page.fill('[name=answer]','wrong');click('#answer button')
   assert page.inner_text('[role=alert]')
   page.fill('[name=answer]',f['answer']);click('#answer button');action('close')
  action('vault')
  page.fill('[name=code]',''.join(f['digit'] for f in data['files']))
  page.select_option('[name=person]',data['signer']['name']);page.select_option('[name=place]',data['locker'])
  click('#finish button');assert page.inner_text('h1')=='Case closed'
  page.reload();assert page.inner_text('h1')=='Case closed'
  action('new');action('reset');page.wait_for_selector('#start')
  print(n,w,data['story']['id'],data['options'][2],'PASS',flush=True)
  page.close()
 print(types,motives,errors);assert not errors
 b.close()
