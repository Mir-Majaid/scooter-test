/* Bao in his own thread: building him, preparing the drawing and every frame happen here, so the page and its taps never wait.
   page -> {cv,dpr} once · {play,w} · {stop}      here -> 'ready' · 'go' (first frame is on the canvas) · 'lost' */
self.window=self;const mk=()=>new OffscreenCanvas(1,1);self.document={createElement:mk,createElementNS:mk};
import {Bao,parts,ASP} from './bao3d.js';
let b=null,raf=0;const next=self.requestAnimationFrame?f=>self.requestAnimationFrame(f):f=>setTimeout(()=>f(performance.now()),16),stop=()=>{raf++};
function play(v,w){stop();const me=raf,H=1/120;b.size(w,Math.round(w*ASP));b.reset(v);b.draw();postMessage('go');let last=0,acc=0;
  const go=now=>{if(me!==raf)return;if(!last)last=now;acc+=Math.min(.05,(now-last)/1000);last=now;while(acc>=H){b.step(H);acc-=H}b.draw();if(b.t<12)next(go)};next(go)}
onmessage=e=>{const m=e.data;
  if(m.cv){try{b=new Bao(true,m.cv,m.dpr);m.cv.addEventListener('webglcontextlost',()=>{stop();postMessage('lost')});const g=parts(b),go=()=>{try{if(g.next().done)postMessage('ready');else setTimeout(go,4)}catch(x){postMessage('lost')}};go()}catch(x){postMessage('lost')}}
  else if(m.play)try{play(m.play,m.w)}catch(x){postMessage('lost')}
  else stop()};
