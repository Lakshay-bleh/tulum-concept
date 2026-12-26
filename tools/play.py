"""uses the page like a shopper, on the real clock: python tools/play.py URL OUTDIR WxH   (SOFT=1 for a machine with no graphics card)"""
import sys,os,time,math
from playwright.sync_api import sync_playwright
url,out,wh=sys.argv[1:];SOFT=os.environ.get('SOFT');w,h=map(int,wh.split('x'));m=min(w,h)<500;E=[];res=[]
args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'] if SOFT else ['--use-angle=gl-egl','--ignore-gpu-blocklist']
env={**os.environ,**({} if SOFT else {'__EGL_VENDOR_LIBRARY_FILENAMES':'/usr/share/glvnd/egl_vendor.d/10_nvidia.json'})}
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=args,env=env);c=b.new_context(viewport={'width':w,'height':h},has_touch=m,is_mobile=m,device_scale_factor=2 if m else 1);c.set_default_timeout(9000);g=c.new_page();J=g.evaluate
    g.on('console',lambda x:E.append(x.text[:300]) if x.type in('error','warning','info') else None);g.on('pageerror',lambda e:E.append(str(e)[:400]))
    now=lambda:J('__n.now')
    def say(n,ok):res.append(bool(ok));ok or print('  FAILED',n,flush=True)
    def until(f,s):
        t=time.time()
        while time.time()-t<s:
            if f():return time.time()-t+.01
            g.wait_for_timeout(40)
    tap=lambda q:g.locator(q).first.tap() if m else g.locator(q).first.click()
    inside=lambda q:J("q=>[...document.querySelectorAll(q)].every(e=>{const r=e.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight+1&&r.left>=0&&r.right<=innerWidth+1&&r.height>=43.5&&r.width>=43.5&&(e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))})",q)
    spot=lambda q:J("q=>{const a=__n.live.spot(q),o=document.querySelector('#gl').getBoundingClientRect();return[a[0]+o.left,a[1]+o.top]}",q)
    cd=c.new_cdp_session(g)
    def drag(pts,release=True):
        if m:
            f=lambda t,x=None:cd.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':x[0],'y':x[1]}] if x else []})
            f('touchStart',pts[0])
            for q in pts[1:]:f('touchMove',q);g.wait_for_timeout(16)
            f('touchEnd')
        else:
            g.mouse.move(*pts[0]);g.mouse.down()
            for q in pts[1:]:g.mouse.move(*q);g.wait_for_timeout(16)
            g.mouse.up()
    g.goto(url+'?dev&3d');g.wait_for_function('!!window.__n',timeout=40000);print('gpu',J('__n.live.info.gpu'))
    t=until(lambda:not J('__n.live.info.opening'),30);say('opening ends by itself',t);print('opening',t and round(t,1),'s');say('starts green',not now());say('headings in their own type',J("[...document.querySelectorAll('h1,h2,#six b')].every(e=>getComputedStyle(e).fontFamily.startsWith('Anybody'))"))
    say('all brew buttons in view',inside('#brews button'));say('sound button in view',inside('#snd'))
    B=J('__n.live.box()');side=J("(()=>{const r=document.querySelector('.side').getBoundingClientRect();return[r.left,r.top]})()");say('whole dish in view',B[0]>=0 and B[1]>=0 and (B[3]+26<=side[1]+6 if w<h else B[2]<=side[0]) )
    first=[None,'lumen','thogarihunkal','baarbara','pulneys'];href={'lumen':'lumen','thogarihunkal':'thogarihunkal-medium-roasted-coffee','swell':'the-swell-blend-specialty-blend','baarbara':'baarbara','pulneys':'pulneys-100-organic-coffee','saigon':'the-saigon-blend-specialty-blend'}
    good=lambda:g.locator('.shop').get_attribute('href')=='https://www.tulum.coffee/products/'+href[now()]
    # one long drag from green to dark, stopping on the way
    at=0
    for d in(1,2,3,4,2,0):
        n=22;drag([spot(at+(d-at)*i/n) for i in range(n+1)]);say(f'drag to {d}',until(lambda:now()==first[d],3));g.wait_for_timeout(700);say(f'cherry rests on {d}',abs(J('__n.live.p')-d)<.02)
        if d:say(f'shop link in view, right page {d}',inside('.shop') and good());say(f'everything fits {d}',inside('#brews button') and J("(()=>{const a=document.querySelector('#talk').getBoundingClientRect(),b=document.querySelector('.brew').getBoundingClientRect();return a.bottom<=b.top})()"))
        at=d
    n=30;drag([spot(4*i/n) for i in range(n+1)]+[spot(4+i*.1) for i in range(12)]);say('past the end stays dark',until(lambda:now()=='pulneys',3))
    for d in(1,3):
        x=spot(d);g.touchscreen.tap(*x) if m else g.mouse.click(*x);say(f'tap the scale at {d}',until(lambda:now()==first[d],3))
    want=dict(espresso='thogarihunkal',filter='swell',press='swell',pour='swell',aero='swell',moka='pulneys',cold='thogarihunkal')
    for k,v in want.items():
        g.goto('about:blank');g.goto(url+'?dev&3d');g.wait_for_function('!!window.__n',timeout=40000);t0=time.time();tap(f'[data-brew={k}]');say(f'brew {k}',until(lambda:now()==v,3) and good())
        if k=='espresso':print('one tap to shop link',round(time.time()-t0,2),'s')
    for d,k,v in((4,'cold','saigon'),(4,'espresso','pulneys'),(1,'aero','lumen'),(3,'press','baarbara')):
        g.goto('about:blank');g.goto(url+'?dev&3d#'+first[d]);g.wait_for_function('!!window.__n',timeout=40000);say(f'link opens {first[d]}',now()==first[d]);tap(f'[data-brew={k}]');say(f'{k} at {d}',until(lambda:now()==v,3) and good())
    g.goto('about:blank');g.goto(url+'?dev&3d#lumen');g.wait_for_function('!!window.__n',timeout=40000);tap('[data-brew=aero]');J("document.querySelector('#dial').focus()");g.keyboard.press('End');say('keyboard: End goes dark',until(lambda:now()=='pulneys',3));say('says when a page does not suggest that brew','suggest AeroPress' in g.locator('.miss').inner_text())
    tap('.miss button');say('and takes you to one that does',until(lambda:'aero' in J("document.querySelector('#brews [aria-pressed=true]')?.dataset.brew||''"),3) and good());say('nothing covered',inside('.shop') and inside('#brews button'))
    J("document.querySelector('#dial').focus()");g.keyboard.press('Home');say('keyboard: Home goes green',until(lambda:not now(),3));g.keyboard.press('ArrowRight');say('keyboard: arrow',until(lambda:now()=='lumen',3))
    tap('#snd');say('mute',g.locator('#snd').inner_text()=='Sound off')
    if m:
        J('scrollTo(0,0)');cd.send('Input.synthesizeScrollGesture',{'x':200,'y':600,'yDistance':-400});say('page scrolls under a thumb',J('scrollY')>150)
    J("scrollTo(0,9e4)");g.wait_for_timeout(300);say('six links in the list',g.locator('#six a').count()==6);say('no side scroll',J('document.documentElement.scrollWidth<=innerWidth'))
    b.close()
print(wh,'soft' if SOFT else 'gpu',sum(res),'of',len(res),'passed; errors:',list(dict.fromkeys(E))[:3])
