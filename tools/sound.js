/* Sound. Everything is computed from the same timeline as the picture.
   - A soft chord pad, one chord per year, crossfading slowly: a falling bass through the
     measured years, open fifths through the guessed ones, and back to the first chord.
   - The pen: filtered noise that follows the strokes, fine for ink, grainier for pencil.
   - A soft tick for every month the line passes, a bell for every year (rising through
     the measured years, falling through the guessed ones), a low bell for today. */
function synthSound(){
 const sr=44100,n=Math.ceil(DUR*sr)+sr,CR=100,nc=Math.ceil(n/CR)+2;
 const dL=new Float32Array(n),dR=new Float32Array(n),eL=new Float32Array(n),eR=new Float32Array(n);
 let seed=12345;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,wn=()=>rnd()*2-1;
 const TB=4096,SIN=new Float32Array(TB+1);for(let i=0;i<=TB;i++)SIN[i]=Math.sin(i/TB*TAU);
 const sn=ph=>{const x=ph*TB,i=x|0;return SIN[i]+(SIN[i+1]-SIN[i])*(x-i)};
 function bq(f,Q){const w=TAU*f/sr,a=Math.sin(w)/(2*Q),a0=1+a;return{b0:a/a0,b2:-a/a0,a1:-2*Math.cos(w)/a0,a2:(1-a)/a0,x1:0,x2:0,y1:0,y2:0}}
 const run=(q,x)=>{const y=q.b0*x+q.b2*q.x2-q.a1*q.y1-q.a2*q.y2;q.x2=q.x1;q.x1=x;q.y2=q.y1;q.y1=y;return y};
 const tNow=tWhenPen(NOW);
 /* control curves */
 const P=new Float32Array(nc),GS=new Float32Array(nc),PEN_I=new Float32Array(nc),PEN_P=new Float32Array(nc);
 for(let i=0;i<nc;i++){const t=i*CR/sr;camAt(Math.min(t,DUR));P[i]=Math.log2(R/cam.S);
  let g=ss(.6,5,t);g*=lerp(lerp(.7,1.2,ss(INTRO,tNow,t)),lerp(.72,1,ss(tNow+6,T_Z0,t)),ss(tNow,tNow+3,t));g*=1-.8*ss(tNow-.3,tNow+.4,t)*(1-ss(tNow+3,tNow+7,t));
  g*=1+.35*ss(T_Z0,T_Z1-1,t);g*=1-ss(T_Z1-.6,T_Z1+2.2,t);g=Math.max(g,.6*ss(T_CARD0,T_CARD0+3,t)*(1-ss(DUR-3.5,DUR,t)));GS[i]=g}
 const markPen=(list,arr)=>{for(const c of list){if(c.space||!c.segs)continue;const d=c.t1-c.t0;
  for(const sg of c.segs){if(sg[2]<0)continue;const a=Math.floor((c.t0+sg[0]*d)*sr/CR),b=Math.ceil((c.t0+sg[1]*d)*sr/CR);for(let i=a;i<=b&&i<nc;i++)arr[i]=1}}};
 markPen(MAIN.filter(c=>c.style==='ink'),PEN_I);markPen(LASTC,PEN_I);markPen(MAIN.filter(c=>c.style==='pencil'),PEN_P);
 for(let i=Math.floor(T_BOX0*sr/CR);i<T_BOX1*sr/CR&&i<nc;i++)PEN_P[i]=.8;
 for(const[k0,k1,,,st]of KEY)for(let i=Math.floor(k0*sr/CR);i<k1*sr/CR&&i<nc;i++)(st==='p'?PEN_P:PEN_I)[i]=.75;
 const ctl=(a,j)=>{const f=j/CR,i=f|0;return a[i]+(a[i+1]-a[i])*(f-i)};
 const MU=window.__mute||{};
 /* 1. a soft chord pad, one chord per year, crossfading slowly; the upper voices are doubled an octave up so small speakers carry it */
 if(!MU.shep){const tp=y=>tWhenPen(y-.004),mid=m=>440*Math.pow(2,(m-69)/12);
  /* The measured years walk down a bass line, A G F E, and stop on a suspended chord at today.
     The guessed years use open fifths and fourths: fewer thirds, less certainty. The coda returns
     to the opening chord, and the card resolves through F and C back to it. */
  const CH=[[0,[45,52,59,60]],[tp(2024),[43,50,57,60]],[tp(2025),[41,48,57,62]],[tp(2026),[40,47,55,62]],[tNow,[40,47,57,64]],
   [tp(2027),[38,45,55,60]],[tp(2028),[40,47,57,62]],[tp(2029),[38,45,52,62]],[tp(2030),[36,43,50,60]],[tp(2031),[41,48,57,64]],[tp(2032),[43,50,57,62]],[tp(2033),[40,47,52,59]],[T_Z0,[45,52,59,60]],
   [T_CARD0+1,[41,48,57,64]],[T_CARD0+10.5,[48,55,59,64]],[T_CARD0+20,[45,52,59,60]],[1e9,[]]];
  const ph=new Float64Array(CH.length*12);
  for(let j0=0;j0<n;j0+=CR){const t=j0/sr,g=GS[j0/CR];if(g<1e-4)continue;const fu=ss(tNow,tNow+4,t)*(1-ss(T_Z0,T_Z0+4,t)),hi=lerp(lerp(.12,.42,ss(INTRO,tNow,t)),.3,fu),lo=lerp(.95,.55,fu);
   const gw=CH.map((c,k)=>k<CH.length-1?ss(c[0]-2,c[0]+2,t)*(1-ss(CH[k+1][0]-2,CH[k+1][0]+2,t)):0);
   for(let j=j0;j<j0+CR&&j<n;j++){let a=0,b=0;
    for(let k=0;k<CH.length-1;k++){if(gw[k]<1e-4)continue;const nt=CH[k][1];
     for(let q=0;q<6;q++){const f=mid(q<4?nt[q]:nt[q-2]+12),w=(q===0?lo:q===3?.6:q>3?hi:.85)*gw[k];
      let x=ph[k*12+q]+f/sr;if(x>=1)x-=1;ph[k*12+q]=x;let y=ph[k*12+q+6]+(f+.18+q*.05)/sr;if(y>=1)y-=1;ph[k*12+q+6]=y;
      a+=w*sn(x);b+=w*sn(y)}}
    const v=.03*g*(1+.08*Math.sin(TAU*.07*j/sr));dL[j]+=v*(a*.7+b*.3);dR[j]+=v*(a*.3+b*.7);eL[j]+=v*(.6+.5*fu)*a;eR[j]+=v*(.6+.5*fu)*b}}}
 /* 2. the pen */
 if(!MU.pen){const qi=bq(1500,.7),qi2=bq(2600,1.2),qp=bq(1100,.7),qp2=bq(1900,1.1);let ei=0,ep=0,gr=1,grT=1;
  for(let j=0;j<n;j++){const ti=ctl(PEN_I,j),tp=ctl(PEN_P,j);
   ei+=(ti-ei)*(ti>ei?.006:.0022);ep+=(tp-ep)*(tp>ep?.005:.002);
   if(j%120===0)grT=.45+rnd()*.75;gr+=(grT-gr)*.01;
   const x=wn();let v=0;
   if(ei>1e-4)v+=ei*(run(qi,x)*.9+run(qi2,x)*.2)*.03;
   if(ep>1e-4)v+=ep*gr*(run(qp,x)*1+run(qp2,x)*.2)*.032;
   dL[j]+=v*.95;dR[j]+=v;eL[j]+=v*.12;eR[j]+=v*.12}}
 /* 3. month ticks */
 const add=(t0,fn,len,send,pan)=>{const a=Math.floor(t0*sr);for(let i=0;i<len&&a+i<n;i++){if(a+i<0)continue;const v=fn(i);dL[a+i]+=v*(1-pan);dR[a+i]+=v*(1+pan);eL[a+i]+=v*send;eR[a+i]+=v*send}};
 for(let m=Math.ceil(T0*12);m<=TEND*12&&!MU.tick;m++){if(m%12===0)continue;const y=m/12,t=tWhenPen(y);if(t>DUR)continue;
  const q=bq(m%3===0?900:1200,4),amp=(y<NOW?.035:.025)*(m%3===0?1.3:1),pan=(m%2?.25:-.25);
  add(t,i=>amp*Math.exp(-i/(sr*.018))*run(q,i<sr*.002?wn():0),Math.floor(sr*.15),.35,pan)}
 /* 4. bells */
 const bell=(t,f0,amp,soft)=>{if(MU.bell)return;const pr=[1,2,2.76,4.07,5.4],pa=[1,.45,.32,.16,.1],pd=[5,3.2,2.3,1.5,1];
  add(t,i=>{const s=i/sr;let v=0;for(let k=0;k<5;k++){if(k>2)break;v+=pa[k]*Math.exp(-s/pd[k])*Math.sin(TAU*f0*pr[k]*s)}return amp*v*Math.min(1,i/60)},Math.floor(sr*7),.7,0)};
 const notes={2024:261.6,2025:293.7,2026:329.6,2027:392,2028:329.6,2029:293.7,2030:261.6,2031:220,2032:196,2033:164.8,2034:110};
 bell(INTRO,220,.05,0);
 for(const Y in notes){const t=tWhenPen(+Y-.004);if(t<DUR)bell(+Y===2034?T_TEXT_END+.3:t,notes[Y],+Y<=2026?.05:.036,+Y>2026)}
 bell(tNow,110,.08,0);bell(tNow+.02,165,.03,1);
 bell(T_BOX1,440,.03,1);bell(T_CARD0+.8,220,.03,1);bell(T_BOX1+.03,659,.012,1);
 /* 5. the coda: air rushing back in */
 {let y1=0,y2=0;const a=Math.floor(T_Z0*sr),b=Math.floor(T_Z1*sr);
  for(let j=a;j<b+sr&&j<n;j++){const u=(j-a)/(b-a),env=Math.pow(Math.sin(Math.PI*clamp(u,0,1)),1.6)*.08,fc=lerp(5200,180,clamp(u,0,1)),k=1-Math.exp(-TAU*fc/sr);
   y1+=(wn()-y1)*k;y2+=(y1-y2)*k;const v=env*y2*1.2;dL[j]+=v;dR[j]+=v*.9;eL[j]+=v*.4;eR[j]+=v*.4}}
 /* 6. room tone */
 {let b=0;for(let j=0;j<n;j++){b=(b+.02*wn())*.995;const v=b*.03*(1-ss(DUR-2,DUR,j/sr));dL[j]+=v;dR[j]+=v*.97}}
 return{sr,n,dL,dR,eL,eR}}

function makeIR(sr){let seed=777;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,n=Math.floor(sr*3.2),out=[];
 for(let ch=0;ch<2;ch++){const d=new Float32Array(n);let lp=0;for(let i=0;i<n;i++){const t=i/sr,k=lerp(.5,.06,clamp(t/2.5,0,1));lp+=((rnd()*2-1)-lp)*k;d[i]=lp*Math.exp(-t/.48)*(t<.012?0:1)}out.push(d)}return out}
/* for the page: dry and reverb-send stems, mixed live through a ConvolverNode */
async function buildSound(){
 await new Promise(r=>setTimeout(r,40));
 const s=synthSound();let pk=0;for(let i=0;i<s.n;i++)pk=Math.max(pk,Math.abs(s.dL[i]),Math.abs(s.dR[i]));
 return{sr:s.sr,n:s.n,dL:s.dL,dR:s.dR,eL:s.eL,eR:s.eR,ir:makeIR(s.sr),gain:.8/pk}}
/* for the film: the same mix rendered offline, normalised to -1 dBFS */
window.__audio=async function(){
 const s=await buildSound(),oc=new OfflineAudioContext(2,s.n,s.sr);
 const mk=(a,b)=>{const buf=oc.createBuffer(2,s.n,s.sr);buf.copyToChannel(a,0);buf.copyToChannel(b,1);const src=oc.createBufferSource();src.buffer=buf;return src};
 const dry=mk(s.dL,s.dR),wet=mk(s.eL,s.eR),irb=oc.createBuffer(2,s.ir[0].length,s.sr);irb.copyToChannel(s.ir[0],0);irb.copyToChannel(s.ir[1],1);
 const cv=oc.createConvolver();cv.normalize=true;cv.buffer=irb;const wg=oc.createGain();wg.gain.value=.9;
 dry.connect(oc.destination);wet.connect(cv);cv.connect(wg);wg.connect(oc.destination);dry.start(0);wet.start(0);
 const out=await oc.startRendering(),L=out.getChannelData(0),R2=out.getChannelData(1);
 let pk=0;for(let i=0;i<L.length;i++)pk=Math.max(pk,Math.abs(L[i]),Math.abs(R2[i]));
 const g=.89/pk,oL=new Float32Array(L.length),oR=new Float32Array(L.length);for(let i=0;i<L.length;i++){oL[i]=L[i]*g;oR[i]=R2[i]*g}
 return{sr:s.sr,L:oL,R:oR}};
