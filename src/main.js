import {STOPS,BREWS,COFFEES,SAMPLER} from './data.js'
import * as snd from './sound.js'
const root=document.documentElement,$=q=>document.querySelector(q),house=$('.house'),talk=$('#talk'),dial=$('#dial'),hit=$('#hit'),cv=$('#gl'),pic=$('#pic'),side=$('.side')
const PIC=import.meta.glob('./pics/*.webp',{eager:true,query:'?url',import:'default'}),img=k=>PIC[`./pics/${k}.webp`]||''
let live=null,at=0,brew=null,now=null
const find=id=>COFFEES.find(c=>c.id==id),low=s=>s[0].toLowerCase()+s.slice(1)
const here=(p,b)=>{const a=COFFEES.filter(c=>c.at==p);return b?a.find(c=>c.best?.includes(b))||a.find(c=>c.brews.includes(b)):a[0]}
const brewName=b=>b=='cold'?'cold or iced coffee':b=='aero'?'AeroPress':b=='press'?'French press':low(BREWS[b])
$('#brews').innerHTML=Object.entries(BREWS).map(([k,t])=>`<button type="button" data-brew="${k}" aria-pressed="false">${t}</button>`).join('')
$('#box').href=SAMPLER
$('#six').innerHTML=COFFEES.map(c=>`<li style="--k:${c.at}"><a href="${c.href}" target="_blank" rel="noopener"><img src="${img('bean'+c.at)}" alt="" width="220" height="180" loading="lazy"><b>${c.name}</b><span>${c.facts[0]}</span><span>${c.notes.join(', ')}</span></a></li>`).join('')

/* the shop's own words for one coffee */
function say(){const c=now;house.dataset.at=at;house.style.setProperty('--k',at);dial.value=at;dial.setAttribute('aria-valuetext',at?`${STOPS[at]}: ${c.name}`:'Green, not roasted yet')
  for(const b of $('#brews').children)b.setAttribute('aria-pressed',b.dataset.brew==brew)
  if(!live){pic.hidden=false;pic.src=img('dish'+at)}
  history.replaceState(null,'',c?'#'+c.id:location.pathname+location.search)
  if(!c){talk.innerHTML=`<h1>Turn up the roast.</h1><p class="lead">${live?'Drag the red cherry round the dish.':'Move the slider.'} Stop where you like your coffee, and that’s the Tulum bag for you.</p>`;return}
  const mate=COFFEES.find(x=>x.at==at&&x!=c),miss=brew&&!c.brews.includes(brew),to=miss&&COFFEES.filter(x=>x.brews.includes(brew)).sort((a,b)=>Math.abs(a.at-at)-Math.abs(b.at-at))[0]
  talk.innerHTML=`<h1>${c.name}</h1><p class="notes">${c.notes.join(', ')}</p>
  <a class="shop" href="${c.href}" target="_blank" rel="noopener">See it on tulum.coffee</a>
  ${miss?`<p class="miss">Its page doesn’t suggest ${brewName(brew)}. <button type="button" data-go="${to.id}">${to.name}</button> does.</p>`:`<p class="says"><b>Tulum suggests</b> ${c.says}</p>`}
  <p class="facts">${c.facts.map(f=>`<span>${f}</span>`).join(' ')}</p>
  ${mate?`<p class="mate">Same roast: <button type="button" data-go="${mate.id}">${mate.name}</button></p>`:''}`}
function stop(p,quick){p=Math.max(0,Math.min(4,Math.round(p)));if(p!=at||!now&&p){at=p;now=p?here(p,brew)||here(p):null;say()}}
function pick(c,quick){at=c.at;now=c;if(brew&&!c.brews.includes(brew))brew=null;say();live?.set(at,quick)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-brew],[data-go],#snd');if(!b)return;snd.wake()
  if(b.id=='snd'){const on=b.getAttribute('aria-pressed')!='true';b.setAttribute('aria-pressed',on);b.textContent=on?'Sound on':'Sound off';snd.mute(!on);return}
  if(b.dataset.go){const keep=brew;pick(find(b.dataset.go));if(keep!=brew)say();live||snd.ting();if(e.detail===0)$('.shop').focus({preventScroll:true});return}
  brew=brew==b.dataset.brew?null:b.dataset.brew
  if(!brew){say();return}
  /* stay at this roast if one of its coffees suits; otherwise turn to the nearest roast that has one, starting from medium */
  const from=at||2,c=here(at,brew)||COFFEES.filter(x=>x.brews.includes(brew)).sort((x,y)=>Math.abs(x.at-from)-Math.abs(y.at-from)||(y.best?.includes(brew)?1:0)-(x.best?.includes(brew)?1:0))[0]
  pick(c);live||snd.ting()})
dial.addEventListener('input',()=>{snd.wake();const p=+dial.value;stop(p);if(live)live.set(p);else[snd.ting,snd.first,snd.tick,snd.tick,snd.second][p]()})

/* turn: anywhere on the dish follows the finger round; on the bean itself, sideways */
const where=e=>{if(live)return live.at(e.clientX,e.clientY);const b=hit.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*2-1,y=(e.clientY-b.top)/b.height*2-1;return{p:Math.atan2(x,-y)/(Math.PI/3)+2,r:Math.hypot(x,y)}}
let g=null
const fold=(p,near)=>{while(p-near>3)p-=6;while(p-near<-3)p+=6;return p} /* the gap at the bottom never jumps from dark to green */
hit.addEventListener('pointerdown',e=>{if(e.button)return;const w=where(e);if(!w||w.r>1.16)return;snd.wake();hit.setPointerCapture(e.pointerId);g={x:e.clientX,y:e.clientY,p:live?live.p:at,mid:w.r<.5,far:0};g.raw=fold(w.p,g.p);g.off=Math.abs(g.raw-g.p)<.35?g.p-g.raw:0;live?.hold(true)})
hit.addEventListener('pointermove',e=>{if(!g)return;const w=where(e);g.far=Math.max(g.far,Math.hypot(e.clientX-g.x,e.clientY-g.y));if(g.far<5||!w)return
  let p;if(g.mid)p=g.p+(e.clientX-g.x)/Math.max(60,hit.clientWidth*.17);else{if(w.r<.12)return;g.raw=fold(w.p,g.raw);p=g.raw+g.off}
  p=Math.max(0,Math.min(4,p));live?.set(p);stop(p);g.last=p})
const up=e=>{if(!g)return;const q=g;g=null;live?.hold(false);if(e.type=='pointerup'&&q.far<5){if(!q.mid){const w=where(e);let p=w.p;if(p>4.5&&p<5.5)return;if(p>=5.5)p=0;const o=at;stop(p);live||o==at||snd.ting()}else if(at<4)stop(at+1)}live?.set(at)}
hit.addEventListener('pointerup',up);hit.addEventListener('pointercancel',up)
document.addEventListener('visibilitychange',()=>snd.rest(document.hidden))

/* tell the camera which part of the picture the words leave free */
const tall=()=>getComputedStyle(house).getPropertyValue('--tall').trim()=='1'
function inset(){if(!live)return;const w=house.clientWidth,h=house.clientHeight;if(tall())live.inset(8,4,w-16,side.offsetTop-8);else live.inset(w*.02,h*.03,side.offsetLeft-w*.05,h*.94);const b=live.box();Object.assign(hit.style,{left:b[0]+'px',top:b[1]+'px',width:b[2]-b[0]+'px',height:b[3]-b[1]+'px'})}

if(import.meta.env.DEV)window.__scene=()=>import('./scene.js')
const linked=()=>find(decodeURIComponent(location.hash.slice(1)))
const first=linked(),dead=()=>{live=null;root.classList.remove('live','go');say()}
addEventListener('hashchange',()=>{const c=linked();if(c&&c!=now)pick(c)})
if(root.classList.contains('live'))live={set(){},hold(){},at:()=>null,inset(){},p:0,box:()=>[0,0,0,0]}
if(first)pick(first);else say()
if(live)(async()=>{try{const m=await import('./scene.js'),L=await m.start(cv,{first:snd.first,second:snd.second,tick:snd.tick,land:snd.ting,dead,still:!!now});live=L;inset();if(at)L.set(at,true);new ResizeObserver(inset).observe(house);new ResizeObserver(inset).observe(side);root.classList.add('go')
  /* ?dev lets tools/ look inside */
  if(import.meta.env.DEV||/[?&]dev/.test(location.search))window.__n={live:L,get now(){return now?.id||null},get at(){return at}}
}catch(e){console.info('Showing the plain version:',e.message);dead()}})()
