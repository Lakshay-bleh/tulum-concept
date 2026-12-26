/* one bean in a white enamel dish. The roast scale is printed round the dish; a coffee cherry rides on it as the handle. */
import * as T from 'three'
import {STOPS,ROAST} from './data.js'
const PI=Math.PI,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)}
const RAIL=.905,ANG=p=>(p-2)*PI/3 /* 0 at the top, clockwise */,EL=61*PI/180,FOV=24
const pal=ROAST.map(([p,c])=>[p,new T.Color(c)]),tint=p=>{let i=1;while(i<pal.length-1&&p>pal[i][0])i++;const[a,A]=pal[i-1],[b,B]=pal[i];return A.clone().lerp(B,cl((p-a)/(b-a)))}

/* ---------- print on the dish ---------- */
function print(size){const c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d'),R=size/2/1.04;x.fillStyle='#f7f6ef';x.fillRect(0,0,size,size);x.translate(size/2,size/2)
  const INK='#17251c',A=a=>a-PI/2
  /* the colours a bean goes through */
  for(let i=0;i<480;i++){const p=i/120;x.beginPath();x.arc(0,0,R*RAIL,A(ANG(p)),A(ANG(p+.0125)));x.lineWidth=R*.052;x.strokeStyle='#'+tint(p).getHexString();x.stroke()}
  for(const p of[0,4]){x.save();x.rotate(ANG(p));x.beginPath();x.arc(0,-R*RAIL,R*.026,0,7);x.fillStyle='#'+tint(p).getHexString();x.fill();x.restore()}
  for(let i=0;i<=40;i++){const big=i%10==0;x.save();x.rotate(ANG(i/10));x.fillStyle=INK;x.fillRect(-R*(big?.006:.0022),-R*.862,R*(big?.012:.0044),R*(big?.045:.022));x.restore()}
  const arc=(t,p,r,f,col=INK,sp=0)=>{x.font=f;x.fillStyle=col;x.textAlign='center';x.textBaseline='alphabetic';const w=[...t].map((ch,i)=>x.measureText(t.slice(0,i+1)).width-x.measureText(t.slice(0,i)).width+sp),W=w.reduce((a,b)=>a+b);let s=-W/2;[...t].forEach((ch,i)=>{x.save();x.rotate(ANG(p)+(s+w[i]/2)/r);x.fillText(ch,0,-r);x.restore();s+=w[i]})}
  STOPS.forEach((t,p)=>arc(t,p,R*.728,`${[400,480,600,740,900][p]} ${R*.083}px Anybody`))
  arc('first crack',.8,R*.638,`500 ${R*.047}px Schibsted`,'#b3202c');arc('second crack',3.5,R*.638,`500 ${R*.047}px Schibsted`,'#b3202c')
  for(const p of[.8,3.5]){x.save();x.rotate(ANG(p));x.fillStyle='#b3202c';x.fillRect(-R*.003,-R*.862,R*.006,R*.05);x.restore()}
  /* dark rim, and two old chips in the enamel */
  x.beginPath();x.arc(0,0,R*1.02,0,7);x.lineWidth=R*.056;x.strokeStyle=INK;x.stroke()
  const chip=(a,r,s,k)=>{x.save();x.rotate(a);x.translate(0,-R*r);x.beginPath();for(let i=0;i<=14;i++){const q=i/14*2*PI,d=s*R*(1+.28*Math.sin(q*3+k)+.14*Math.sin(q*5+k*2));x.lineTo(Math.cos(q)*d*1.5,Math.sin(q)*d)}x.fillStyle='#22241f';x.fill();x.lineWidth=R*.004;x.strokeStyle='#8d8c80';x.stroke();x.restore()}
  chip(2.72,.985,.026,1);chip(2.86,.97,.011,3);chip(-2.5,.99,.017,5)
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
function dish(size){const P=[[0,-.085],[.3,-.083],[.44,-.07],[.53,-.03],[.575,-.004],[.62,.004],[.8,.012],[.95,.02],[.985,.034],[1.012,.036],[1.03,.022],[1.03,.004],[1.012,-.008],[.95,-.02],[.62,-.05],[.5,-.115],[.3,-.13],[0,-.13]].map(a=>new T.Vector2(...a))
  const smooth=new T.CatmullRomCurve3(P.map(v=>new T.Vector3(v.x,v.y,0)),false,'centripetal').getPoints(110).map(v=>new T.Vector2(Math.max(0,v.x),v.y)),g=new T.LatheGeometry(smooth.reverse(),160),p=g.attributes.position,u=g.attributes.uv
  for(let i=0;i<p.count;i++)u.setXY(i,.5+p.getX(i)/2.08,.5-p.getZ(i)/2.08)
  const m=new T.Mesh(g,new T.MeshPhysicalMaterial({map:print(size),roughness:.42,clearcoat:1,clearcoatRoughness:.07,envMapIntensity:.8}));m.castShadow=m.receiveShadow=true;return m}

/* ---------- the bean ---------- */
const NOISE=`float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
uniform float uP,uC1,uC2;
float cut(vec3 d){return d.z-.13*sin(d.x*3.1+.35);}
/* splits that run out from the ends of the centre cut when the bean first cracks */
float split(vec3 d){float a=d.z-.62*sin(d.x*4.2+1.9)*smoothstep(.25,.95,abs(d.x))-.1*(n3(d*9.)-.5);float m=smoothstep(.34,.52,abs(d.x))*smoothstep(.93,.74,abs(d.x));
 float b=d.x-.33+.34*d.z-.16*(n3(d*7.+4.)-.5);float mb=smoothstep(.12,.3,d.z)*smoothstep(.86,.6,d.z);
 float w=.05*uC1+1e-3;return uC1*step(0.,d.y+.25)*max(m*exp(-a*a/(w*w)),.8*mb*exp(-b*b/(w*w)*1.3));}
vec3 bean(vec3 d){float g=mix(.355,.445,smoothstep(.5,4.,uP)),up=step(0.,d.y),ay=abs(d.y);vec3 p=vec3(d.x*g,0.,d.z*g*.74*(1.-.07*d.x));
 float dry=smoothstep(.2,.8,uP)*(1.-smoothstep(1.4,4.,uP)*.75);
 p.y=up>.5?g*.36*pow(ay,.5):-g*.44*pow(ay,.86);
 float c=cut(d),e=smoothstep(.985,.62,abs(d.x)),w=mix(.042,.07,smoothstep(.6,4.,uP));
 p.y-=up*e*g*(.13*exp(-c*c/.06)+mix(.24,.2,smoothstep(1.,4.,uP))*exp(-c*c/(w*w)));
 float wr=n3(vec3(d.x*4.,d.y*5.,c*13.))-.5;float lump=n3(d*2.6+7.)-.5;
 vec3 o=normalize(vec3(d.x,d.y*1.4,d.z));p+=o*g*(.026*dry*wr*smoothstep(.0,.3,abs(c))+.035*lump);p-=o*g*.075*split(d);return p;}`
function beanGeo(nu,nv){const P=[],I=[];for(let i=0;i<=nu;i++){const a=PI*i/nu;for(let j=0;j<=nv;j++){const t=j/nv*2-1,b=PI*(t-.26*Math.sin(t*PI)) /* rows bunch up along the cut */;P.push(-Math.cos(a),Math.sin(a)*Math.cos(b),Math.sin(a)*Math.sin(b))}}
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+nv+1;I.push(a,a+1,b,b,a+1,b+1)}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(P,3));g.setIndex(I);return g}
function beanMesh(U,phone){const m=new T.MeshPhysicalMaterial({roughness:.6,clearcoat:1,clearcoatRoughness:.3}),cols=pal.map(p=>p[1]),at=pal.map(p=>p[0])
  Object.assign(U,{uCol:{value:cols}})
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U)
    s.vertexShader=NOISE+'\nvarying vec3 vD,vO;\n'+s.vertexShader.replace('#include <beginnormal_vertex>',`vec3 d=normalize(position),b0=bean(d),ta=normalize(abs(d.x)>.9?cross(d,vec3(0,1,0)):cross(d,vec3(1,0,0))),tb=cross(d,ta);float e=.007;
vec3 objectNormal=normalize(cross(bean(normalize(d+ta*e))-bean(normalize(d-ta*e)),bean(normalize(d+tb*e))-bean(normalize(d-tb*e))));vD=d;vO=b0;`).replace('#include <begin_vertex>','vec3 transformed=b0;')
    s.fragmentShader=NOISE+`\nuniform vec3 uCol[${cols.length}];uniform float uOil;varying vec3 vD,vO;float gGroove,gOil,gPit;
vec3 roast(float p){vec3 c=uCol[0];${at.slice(1).map((b,i)=>`c=mix(c,uCol[${i+1}],clamp((p-${at[i].toFixed(2)})/${(b-at[i]).toFixed(2)},0.,1.));`).join('')}return c;}
/* small round chips that jump off at second crack */
float pits(vec3 q){float m=0.;vec3 i=floor(q);for(int a=0;a<8;a++){vec3 o=vec3(a&1,(a>>1)&1,a>>2)+floor(q-.5);vec3 r=vec3(h3(o),h3(o+3.1),h3(o+7.7));if(h3(o+5.3)>.8){float l=length(o+.3+.4*r-q);m=max(m,smoothstep(.36*uC2+.001,.2*uC2,l)*(.5+.5*h3(o+1.7)));}}return m*step(.01,uC2);}
float fine(vec3 o){return n3(o*38.)*.5+n3(o*90.)*.22+n3(vec3(o.x*16.,o.y*30.,o.z*52.))*.5;}\n`+s.fragmentShader
    .replace('#include <color_fragment>',`#include <color_fragment>
vec3 dd=normalize(vD);float c0=cut(dd),up=smoothstep(0.,.25,dd.y),ends=smoothstep(.985,.7,abs(dd.x)),w0=mix(.046,.078,smoothstep(.6,4.,uP));gGroove=up*ends*exp(-c0*c0/(w0*w0));gPit=pits(vO*10.+2.+.5*(vec3(n3(vO*30.),n3(vO*30.+5.),n3(vO*30.+9.))-.5));
float un=(n3(dd*3.3)-.5)*.5+(n3(vO*34.)-.5)*.32;float lp=uP+un*smoothstep(0.,.6,uP)*(.35+.25*uP)*.8+.16*abs(dd.x)*step(.4,uP);
diffuseColor.rgb=roast(clamp(lp,0.,4.));diffuseColor.rgb*=1.+.1*(n3(vO*60.)-.5);
vec3 skin=mix(vec3(.5,.5,.27),mix(vec3(.72,.47,.25),vec3(.1,.055,.035),smoothstep(1.6,4.,uP)),smoothstep(.1,1.,uP)); /* papery silverskin left in the cut */
float deep=up*ends*exp(-c0*c0/(w0*w0*.3));diffuseColor.rgb=mix(diffuseColor.rgb,skin*(.55+.7*n3(vec3(vO.x*18.,vO.y*60.,vO.z*70.))),gGroove*.75);diffuseColor.rgb*=1.-.55*deep;
diffuseColor.rgb*=1.-.72*split(dd);diffuseColor.rgb=mix(diffuseColor.rgb,roast(max(uP-.9,0.))*.75,gPit*.9);
float ob=n3(vO*13.)*.6+n3(vO*36.)*.4;gOil=(.16+.5*smoothstep(.45,.62,ob))*uOil*(1.-gPit)*(1.-gGroove);`)
    .replace('#include <roughnessmap_fragment>',`float roughnessFactor=mix(mix(.56,.66,smoothstep(.2,1.,uP)),.42,smoothstep(2.,4.,uP))+.2*gPit+.2*gGroove;`)
    .replace('#include <normal_fragment_maps>',`{float h=fine(vO)-gPit*.8;float a=mix(.0016,.0034,smoothstep(.2,1.,uP))*mix(1.,.8,smoothstep(2.4,4.,uP));vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);float hx=dFdx(h)*a,hy=dFdy(h)*a;vec3 r1=cross(py,normal),r2=cross(normal,px);float det=dot(px,r1);normal=normalize(abs(det)*normal-sign(det)*(hx*r1+hy*r2));}`)
    .replace('#include <clearcoat_normal_fragment_begin>','vec3 clearcoatNormal=normalize(mix(nonPerturbedNormal,normal,.7));')
    .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.clearcoat=gOil;')}
  const g=beanGeo(phone?150:200,phone?170:230),o=new T.Mesh(g,m);o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false
  const dm=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});dm.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=NOISE+'\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=bean(normalize(position));')};o.customDepthMaterial=dm;return o}

/* ---------- light: a window, a strip and a dim room ---------- */
function room(R){const s=new T.Scene,box=(w,h,x,y,z,c,i)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)}
  s.add(new T.Mesh(new T.SphereGeometry(9,32,16),new T.MeshBasicMaterial({color:'#8f998a',side:T.BackSide})));box(3.4,2.4,-4.6,4.4,-3.4,'#fffaf0',9);box(.9,4,5,3,.5,'#f4fbff',5);box(6,.6,0,3,-6,'#ffffff',4);box(9,9,0,-5,0,'#a89a86',.6)
  const p=new T.PMREMGenerator(R),t=p.fromScene(s,.03).texture;p.dispose();return t}

export async function start(cv,H){
  await Promise.all(['400 40px Anybody','900 40px Anybody','500 40px Schibsted'].map(f=>document.fonts.load(f)))
  const phone=Math.min(innerWidth,innerHeight)<600,R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:!!H.keep});R.toneMapping=T.NeutralToneMapping;R.toneMappingExposure=1.02;R.shadowMap.enabled=true;R.shadowMap.type=T.VSMShadowMap
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();off=true;H.dead?.()},{once:true})
  const S=new T.Scene,C=new T.PerspectiveCamera(FOV,1,.1,40);S.environment=room(R);S.environmentIntensity=.72
  const sun=new T.DirectionalLight('#fff4e2',2.5);sun.position.set(-2.1,3.3,-1.7);sun.castShadow=true;sun.shadow.mapSize.set(phone?1024:2048,phone?1024:2048);Object.assign(sun.shadow.camera,{left:-1.5,right:1.5,top:1.5,bottom:-1.5,near:1,far:8});sun.shadow.radius=phone?5:7;sun.shadow.blurSamples=14;sun.shadow.bias=-.0004;sun.shadow.normalBias=.012;S.add(sun)
  const D=dish(phone?1536:2048);S.add(D);const floor=new T.Mesh(new T.PlaneGeometry(14,14),new T.ShadowMaterial({color:'#2c3a1c',opacity:.42}));floor.rotation.x=-PI/2;floor.position.y=-.135;floor.receiveShadow=true;S.add(floor)
  const U={uP:{value:0},uC1:{value:0},uC2:{value:0},uOil:{value:0}},B=beanMesh(U,phone),bg=new T.Group;bg.add(B);S.add(bg)
  /* the cherry */
  const cg=new T.SphereGeometry(.083,40,30),cp=cg.attributes.position;for(let i=0;i<cp.count;i++){const y=cp.getY(i)/.083,q=ss(.9,1,y);cp.setY(i,cp.getY(i)*1.1-.02*q)}cg.computeVertexNormals()
  const ch=new T.Group,berry=new T.Mesh(cg,new T.MeshPhysicalMaterial({color:'#c4121f',roughness:.34,clearcoat:.9,clearcoatRoughness:.12}));
  const stalk=new T.Mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(0,.075,0),new T.Vector3(0,.13,-.01),new T.Vector3(.01,.15,-.075)),12,.0085,8),new T.MeshStandardMaterial({color:'#4c5f22',roughness:.6}))
  const lg=new T.PlaneGeometry(1,1,18,8),lp=lg.attributes.position;for(let i=0;i<lp.count;i++){const u=lp.getX(i)+.5,q=lp.getY(i)*2,W=.056*Math.pow(Math.sin(PI*Math.pow(u,.8)),.8)*(1-.25*u);lp.setXYZ(i,.012+u*.2,.142+.045*Math.sin(u*2.6)-.05*u*u+Math.abs(q)*.018+.004*Math.sin(u*34)*Math.abs(q),-.07-u*.05+q*W)}lg.computeVertexNormals()
  const leaf=new T.Mesh(lg,new T.MeshPhysicalMaterial({color:'#3f6b26',roughness:.42,clearcoat:.5,clearcoatRoughness:.3,side:2}));stalk.castShadow=leaf.castShadow=true;ch.add(stalk,leaf);berry.castShadow=true;ch.add(berry);S.add(ch)
  /* chaff */
  const N=46,fg=new T.PlaneGeometry(.05,.032,5,3),fp=fg.attributes.position;for(let i=0;i<fp.count;i++)fp.setZ(i,Math.cos(fp.getX(i)*44)*.011+Math.sin(fp.getY(i)*60)*.004);fg.computeVertexNormals()
  const F=new T.InstancedMesh(fg,new T.MeshStandardMaterial({color:'#d3ab6d',side:2,roughness:.85}),N),fl=[...Array(N)].map(()=>({life:0,p:new T.Vector3,v:new T.Vector3,r:new T.Euler,w:new T.Vector3,s:1})),M=new T.Matrix4,Q=new T.Quaternion,sc=new T.Vector3;F.castShadow=true;F.frustumCulled=false;F.count=0;S.add(F)
  const rnd=(a=1)=>(Math.random()*2-1)*a
  const puff=()=>{for(const f of fl){const a=Math.random()*2*PI,s=.45+Math.random()*1.1;f.life=1.5+Math.random()*1.2;f.p.set(Math.cos(a)*.24,.1,Math.sin(a)*.16);f.v.set(Math.cos(a)*s,1.5+Math.random()*1.3,Math.sin(a)*s);f.r.set(rnd(3),rnd(3),rnd(3));f.w.set(rnd(9),rnd(9),rnd(9));f.s=.5+Math.random()*.9}}
  /* smoke */
  const SM=[...Array(6)].map((_,i)=>{const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0},a:{value:0},k:{value:i*3.7}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 u;uniform float t,a,k;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 q=u-.5;q.x+=(n(vec2(u.y*2.4-t*.7,k))-.5)*.42*u.y;float w=mix(.05,.24,u.y);float d=exp(-q.x*q.x/(w*w))*smoothstep(0.,.22,u.y)*smoothstep(1.,.45,u.y);d*=.35+.9*n(vec2(q.x*7.,u.y*3.4-t*1.3)+k)*n(vec2(q.x*15.,u.y*7.-t*2.)+k);gl_FragColor=vec4(.5,.5,.46,d*a);}`}));m.visible=false;S.add(m);return m}).slice(0,3)

  let off=false,p=0,tp=0,w=0,h=0,rect=null,by=0,bv=0,rx=0,rv=0,ry=0,smoke=0,last=0,busy=0,c1=false,c2=false,intro=0,auto=null,down=false,ticks=0,squash=0,frames=0
  const K=new T.Vector3(0,-.03,.0),born=performance.now()
  function size(){const W=cv.clientWidth,Hh=cv.clientHeight;if(!W)return;const d=Math.min(devicePixelRatio||1,phone?2:1.75,Math.sqrt(4.2e6/(W*Hh)));if(W!=w||Hh!=h||R.getPixelRatio()!=d){w=W;h=Hh;R.setPixelRatio(d);R.setSize(w,h,false)}
    const r=rect||{x:0,y:0,w,h},half=Math.tan(FOV/2*PI/180),need=Math.max(2.16*h/r.w,(2.16*Math.sin(EL)+.24)*h/r.h);const dist=need/(2*half)+.3
    C.aspect=w/h;C.position.set(0,Math.sin(EL)*dist,Math.cos(EL)*dist).add(K);C.lookAt(K);C.setViewOffset(w,h,w/2-(r.x+r.w/2),h/2-(r.y+r.h/2),w,h);C.updateMatrixWorld();busy=9}
  const v=new T.Vector3,scr=(x,y,z)=>{v.set(x,y,z).project(C);return[(v.x+1)/2*w,(1-v.y)/2*h]}
  const ray=new T.Raycaster,pl=new T.Plane(new T.Vector3(0,1,0),-.02),nd=new T.Vector2
  function crackOne(){bv=2;rv=rnd(3)+3;puff();H.first?.()}
  function step(dt,now){
    if(auto){auto.t+=dt;auto.f(auto.t)}
    const o=p,k=1-Math.exp(-dt*(down?20:7));p+=cl((tp-p)*k,-6*dt,6*dt);if(Math.abs(tp-p)<.0008)p=tp
    if(Math.floor(p*10)!=Math.floor(o*10)&&!auto&&performance.now()-ticks>28){ticks=performance.now();H.tick?.()}
    if(p>=.8&&!c1){c1=true;auto||crackOne()}if(p<.7)c1=false
    if(p>=3.5&&!c2){c2=true;bv=1.1;rv=rnd(2);H.second?.()}if(p<3.4)c2=false
    if(p>3.5&&p<3.98&&by<.01&&Math.random()<dt*9)bv=.7
    U.uP.value=p;U.uC1.value+=((c1?ss(.78,1.4,p)*.5+.5:0)-U.uC1.value)*(1-Math.exp(-dt*14));U.uC2.value+=((c2?1:0)-U.uC2.value)*(1-Math.exp(-dt*9));U.uOil.value=ss(2.7,4,p)
    /* bean: falls, hops, settles */
    if(by>0||bv>0){bv-=9*dt;by+=bv*dt;rx+=rv*dt;if(by<=0){by=0;if(bv<-.5){bv*=-.34;rv*=-.4;H.land?.()}else bv=rv=0}}else rx+=(0-rx)*(1-Math.exp(-dt*9))
    const g=.355+.09*ss(.5,4,p);bg.position.set(0,-.085+g*.44+.004+by,0);bg.rotation.set(.2+rx*.5,-.5+p*.24,rx*.3)
    const a=ANG(p);ch.position.set(Math.sin(a)*RAIL,.1,-Math.cos(a)*RAIL);ch.rotation.y=-a;ch.rotation.y=-a*.35;ch.rotation.z=cl((o-p)/dt*.09,-.45,.45)*.4+ch.rotation.z*.6;ch.scale.setScalar(ch.scale.x+((down?1.16:1)-ch.scale.x)*(1-Math.exp(-dt*16)))
    let n=0;for(const f of fl)if(f.life>0){f.life-=dt;f.v.y-=3.4*dt;f.v.multiplyScalar(Math.exp(-dt*1.5));f.p.addScaledVector(f.v,dt);const r=Math.hypot(f.p.x,f.p.z),gy=r<.5?-.05:r<1.03?.03:-.12;if(f.p.y<gy){f.p.y=gy;f.v.set(0,0,0);f.w.set(0,0,0);f.r.x=-PI/2+.2}f.r.x+=f.w.x*dt;f.r.y+=f.w.y*dt;f.r.z+=f.w.z*dt;M.compose(f.p,Q.setFromEuler(f.r),sc.setScalar(f.s*cl(f.life*3)));F.setMatrixAt(n++,M)}F.count=n;F.instanceMatrix.needsUpdate=true
    const want=c2&&now-born>0?1:0;smoke+=(want*(settled>3.2?.35:1)-smoke)*(1-Math.exp(-dt*1.6));SM.forEach((m,i)=>{m.visible=smoke>.01;m.position.set((i-1)*.12,.62,-.3-.05*i);m.quaternion.copy(C.quaternion);m.scale.set(.62,1.05,1);m.material.uniforms.t.value=now/1000+i*4;m.material.uniforms.a.value=smoke*.7})
    settled=p==tp&&!down?settled+dt:0
    return auto||down||p!=tp||by>0||bv>0||Math.abs(rx)>.002||n>0||settled<.6||(smoke>.01&&settled<7)||Math.abs(ch.scale.x-1)>.002||Math.abs(ch.rotation.z)>.004}
  let settled=0
  /* some Linux NVIDIA drivers drop random shapes from a frame unless flushed first: once per frame, and again after the shadow pass */
  const gl=R.getContext(),mark=new T.Mesh(new T.PlaneGeometry(.001,.001),new T.MeshBasicMaterial({color:'#f7f6ef'}));mark.position.y=-.1;mark.renderOrder=-9;mark.frustumCulled=false;mark.onBeforeRender=()=>gl.flush();S.add(mark)
  const draw=()=>{gl.flush();R.render(S,C)}
  function loop(t){if(off)return;requestAnimationFrame(loop);if(document.hidden){last=0;return}const dt=last?Math.min((t-last)/1000,.5):.016;last=t;let live;for(let r=dt;r>1e-5;r-=.02)live=step(Math.min(r,.02),t);if(live)busy=3;if(busy>0){busy--;frames++;draw()}}
  size();new ResizeObserver(size).observe(cv)
  /* opening: the bean drops in, the cherry leans up the scale and comes back. Runs on the clock, not on frames */
  const open=()=>{by=1.5;bv=0;rv=5;auto={t:0,f:s=>{tp=s<.85?0:.52*ss(.85,1.5,s)*(1-ss(1.75,2.5,s));if(s>2.6){auto=null;tp=0}}}}
  const L={set(x,quick){auto=null;tp=cl(x,0,4);if(quick){p=tp;c1=p>=.8;c2=p>=3.5;by=bv=rx=0;U.uC1.value=c1?1:0;U.uC2.value=c2?1:0}busy=3},hold(b){down=b;if(b)auto=null;busy=3},
    inset(x,y,W,Hh){rect={x,y,w:Math.max(60,W),h:Math.max(60,Hh)};size()},
    /* where on the dish: angle as a dial position, and distance from the middle */
    at(cx,cy){const b=cv.getBoundingClientRect();nd.set((cx-b.left)/w*2-1,1-(cy-b.top)/h*2);ray.setFromCamera(nd,C);if(!ray.ray.intersectPlane(pl,v))return null;return{p:Math.atan2(v.x,-v.z)/(PI/3)+2,r:Math.hypot(v.x,v.z)}},
    box(){const a=[[-1.05,0],[1.05,0],[0,-1.05],[0,1.05]].map(([x,z])=>scr(x,0,z));return[a[0][0],a[2][1],a[1][0],a[3][1]]},spot(q){const a=ANG(q);return scr(Math.sin(a)*RAIL,.08,-Math.cos(a)*RAIL)},
    get p(){return p},get raw(){return{R,S,C,B,F,SM,sun,T,draw}},get info(){const g=R.getContext(),x=g.getExtension('WEBGL_debug_renderer_info');return{gpu:x&&g.getParameter(x.UNMASKED_RENDERER_WEBGL),dpr:R.getPixelRatio(),frames,opening:!!auto,tri:R.info.render.triangles}},
    /* for tools/pics.py */only(k){D.visible=ch.visible=floor.visible=k!='bean';SM.forEach(m=>m.scale.set(0,0,0));draw()}}
  H.still||open();requestAnimationFrame(loop);return L}
