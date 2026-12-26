/* all made on the spot. Nothing plays until the visitor has touched the page */
let ax,out,on=true,nb
export const wake=()=>{if(!ax){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ax=new A;out=ax.createGain();out.gain.value=on?.7:0;const c=ax.createDynamicsCompressor();out.connect(c).connect(ax.destination);nb=ax.createBuffer(1,ax.sampleRate,ax.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}if(ax.state=='suspended')ax.resume().catch(()=>{})}
export const mute=v=>{on=!v;if(out)out.gain.setTargetAtTime(on?.7:0,ax.currentTime,.02)}
export const rest=v=>{if(ax)v?ax.suspend():ax.resume().catch(()=>{})}
const ok=()=>on&&ax&&ax.state=='running'
const hit=(f,g,d,q=1.2,at=0)=>{const t=ax.currentTime+at,s=ax.createBufferSource(),b=ax.createBiquadFilter(),a=ax.createGain();s.buffer=nb;b.type='bandpass';b.frequency.value=f;b.Q.value=q;a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(1e-4,t+d);s.connect(b).connect(a).connect(out);s.start(t,Math.random()*.6);s.stop(t+d)}
const tone=(f,g,d,at=0,f2=f)=>{const t=ax.currentTime+at,o=ax.createOscillator(),a=ax.createGain();o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+d);a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(1e-4,t+d);o.connect(a).connect(out);o.start(t);o.stop(t+d)}
/* first crack: like popcorn. Second: thinner and quicker */
export const first=()=>{if(!ok())return;for(const[a,g]of[[0,1],[.16,.5],[.29,.65]]){hit(1100,.9*g,.05,.8,a);hit(3200,.4*g,.02,.7,a);tone(420,.4*g,.06,a,140)}}
export const second=()=>{if(!ok())return;for(let i=0;i<11;i++){const a=Math.random()*.6;hit(4200+Math.random()*2600,.35,.012,1.6,a);hit(1900,.16,.014,2,a)}}
export const tick=()=>{if(ok())hit(2600,.16,.012,5)}
/* bean in an enamel dish */
export const ting=()=>{if(!ok())return;for(const[f,g,d]of[[1870,.09,.5],[3140,.05,.34],[4720,.03,.2]])tone(f,g,d);hit(900,.25,.03,1.5)}
