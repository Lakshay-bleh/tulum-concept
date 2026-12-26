"""load size, frame times and the plain version: python tools/check.py URL OUTDIR"""
import sys,os
from playwright.sync_api import sync_playwright
url,out=sys.argv[1:3];N={**os.environ,'__EGL_VENDOR_LIBRARY_FILENAMES':'/usr/share/glvnd/egl_vendor.d/10_nvidia.json'}
FPS="""()=>new Promise(d=>{const f=[];let l=performance.now(),t0=l;document.querySelector('[data-brew=moka]').click();requestAnimationFrame(function k(n){f.push(n-l);l=n;if(n-t0<5000)requestAnimationFrame(k);else{f.shift();f.sort((a,b)=>a-b);d({fps:Math.round(f.length/5),median:+f[f.length>>1].toFixed(1),p95:+f[f.length*.95|0].toFixed(1),worst:+f.at(-1).toFixed(1),dpr:__n.live.info.dpr})}})})"""
with sync_playwright() as p:
    for name,args in(('gpu',['--use-angle=gl-egl','--ignore-gpu-blocklist']),('nowebgl',['--disable-gpu','--disable-3d-apis'])):
        b=p.chromium.launch(channel='chrome',headless=True,args=args,env=N if name=='gpu' else None);E=[]
        def page(**k):
            g=b.new_context(**k).new_page();g.on('console',lambda x:x.type in('error','warning') and E.append(x.text[:200]));g.on('pageerror',lambda e:E.append(str(e)[:300]));return g
        ph=dict(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True)
        if name=='gpu':
            for n,kw,thr in(('1366',dict(viewport={'width':1366,'height':768}),1),('1920',dict(viewport={'width':1920,'height':1080}),1),('phone, cpu/4',ph,4)):
                g=page(**kw);s=[];cd=g.context.new_cdp_session(g);cd.send('Network.enable');cd.on('Network.loadingFinished',lambda e:s.append(e['encodedDataLength']))
                if thr>1:cd.send('Emulation.setCPUThrottlingRate',{'rate':thr})
                g.goto(url+'?dev');g.wait_for_function('!!window.__n');t=g.evaluate('performance.now()|0');g.wait_for_timeout(2500);print(n,'KB',round(sum(s)/1024),'files',len(s),'ready ms',t,g.evaluate(FPS),flush=True);g.context.close()
            g=page(viewport={'width':1366,'height':768},reduced_motion='reduce');g.goto(url);g.wait_for_timeout(700);print('reduced motion:','3D' if g.evaluate("document.documentElement.classList.contains('live')") else 'plain')
        for kw,n in((dict(viewport={'width':1366,'height':768}),'1366'),(ph,'390')):
            g=page(**kw);g.goto(url+'?still');g.wait_for_timeout(900);g.screenshot(path=f'{out}/{name}-{n}-a.png');g.locator('[data-brew=cold]').click();g.wait_for_timeout(500);g.screenshot(path=f'{out}/{name}-{n}-b.png');print(name,'plain',n,g.locator('.shop').get_attribute('href'))
        print(name,'errors',list(dict.fromkeys(E))[:3],flush=True);b.close()
