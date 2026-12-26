"""saves the pictures the plain version and the list use, all drawn by this page's own 3D scene: python tools/pics.py DEV_URL"""
import sys,os,io,base64
from PIL import Image
from playwright.sync_api import sync_playwright
env={**os.environ,'__EGL_VENDOR_LIBRARY_FILENAMES':'/usr/share/glvnd/egl_vendor.d/10_nvidia.json'}
JS="""async([k,kind])=>{const m=await __scene(),c=document.createElement('canvas');c.style.cssText='position:fixed;left:0;top:0;width:900px;height:840px';document.body.append(c);const L=await m.start(c,{keep:1,still:1});if(kind=='bean')L.inset(-760,-790,2420,2420);else L.inset(8,30,860,790);L.set(k,true);await new Promise(d=>setTimeout(d,900));L.only(kind);const u=c.toDataURL('image/png');c.remove();return u}"""
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=gl-egl','--ignore-gpu-blocklist'],env=env)
    for kind in('dish','bean'):
        for k in range(5):
            if kind=='bean' and k==0:continue
            g=b.new_context(viewport={'width':1000,'height':900}).new_page();g.goto(sys.argv[1]+'?still');g.wait_for_timeout(300)
            i=Image.open(io.BytesIO(base64.b64decode(g.evaluate(JS,[k,kind]).split(',')[1]))).convert('RGBA');g.context.close()
            if kind=='bean':i=i.crop(i.getbbox());s=Image.new('RGBA',(900,740));f=min(1,860/i.width,700/i.height);i=i.resize((round(i.width*f),round(i.height*f)));s.paste(i,((900-i.width)//2,(740-i.height)//2));i=s.resize((260,214),Image.LANCZOS)
            i.save(f'src/pics/{kind}{k}.webp',quality=82,method=6);print(kind,k,i.size,os.path.getsize(f'src/pics/{kind}{k}.webp')//1024,'KB')
    b.close()
