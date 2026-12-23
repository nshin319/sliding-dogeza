{
const $=i=>document.getElementById(i),cv=$('cv'),c=cv.getContext('2d'),INK='#15131a',SK='#f7c89d';
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const F='"Dela Gothic One","Hiragino Sans","Yu Gothic",sans-serif';

/* d:相手までの距離(m) f:床の摩擦 vm:最高初速 b:ブレーキ g:重力 back:後ずさり速度 */
const ST=[
 {sin:'会議に3時間遅刻した',who:'部長',place:'オフィスのカーペット',note:'ふつうに滑る',d:15,f:3,vm:14,b:9,g:9.8,suit:'#6b6f7a',hair:'bald'},
 {sin:'本番データを全件削除した',who:'情シスの主',place:'サーバールーム',note:'そこそこ滑る',d:26,f:2.4,vm:17,b:9,g:9.8,suit:'#3d7a5a',hair:'long'},
 {sin:'社長の名前を3年間まちがえていた',who:'社長',place:'ワックスがけ直後の廊下',note:'めちゃくちゃ滑る',d:42,f:1.1,vm:19,b:7,g:9.8,suit:'#7b1f3a',hair:'wig'},
 {sin:'接待中に先に寝た',who:'取引先',place:'高級料亭の畳',note:'相手がドン引きして後ずさる',d:18,f:2.4,vm:16,b:8,g:9.8,back:1.2,suit:'#4b3b7c',hair:'bun'},
 {sin:'月の土地を二重に売った',who:'宇宙人',place:'月面',note:'ほぼ止まらない',d:64,f:.5,vm:20,b:6,g:2.2,suit:'#b9c2cf',hair:'alien',skin:'#8fd66a'}];

let W=1,H=1,S=80,G=400,t=0,ph='title',st=0,res=[],x=0,v=0,p=0,ct=0,heat=0,burn=false,brake=false,air=0,airT=1,y=0,cx=15,hit=null,cam=0,camF=0,zoom=1,stopT=0,shake=0,parts=[],best=0,last=null,spin=0;
try{best=+localStorage.getItem('dogeza-best')||0}catch(e){}

const fit=()=>{const r=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*r;cv.height=H*r;c.setTransform(r,0,0,r,0,0)};
addEventListener('resize',fit);fit();

/* ---------- 音 ---------- */
let ac=null,ng=null,snd=true;
const wake=()=>{if(!ac){try{ac=new (window.AudioContext||webkitAudioContext)();const b=ac.createBuffer(1,ac.sampleRate,ac.sampleRate),q=b.getChannelData(0);for(let i=0;i<q.length;i++)q[i]=Math.random()*2-1;const s=ac.createBufferSource(),fl=ac.createBiquadFilter();s.buffer=b;s.loop=true;fl.type='bandpass';fl.frequency.value=900;ng=ac.createGain();ng.gain.value=0;ng.fl=fl;s.connect(fl);fl.connect(ng);ng.connect(ac.destination);s.start()}catch(e){ac=null}}if(ac&&ac.state==='suspended')ac.resume().catch(()=>{})};
const tone=(f,d,type='square',vol=.08,to=f,at=0)=>{if(!ac||!snd)return;const o=ac.createOscillator(),g=ac.createGain(),s=ac.currentTime+at;o.type=type;o.frequency.setValueAtTime(f,s);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),s+d);g.gain.setValueAtTime(vol,s);g.gain.exponentialRampToValueAtTime(.0008,s+d);o.connect(g);g.connect(ac.destination);o.start(s);o.stop(s+d)};
const tune=(a,d=.12)=>a.forEach((f,i)=>f&&tone(f,d*1.6,'square',.06,f,i*d));

/* ---------- 図形 ---------- */
const box=(a,b,w,h,r,col,ol=.035)=>{c.beginPath();c.roundRect(a,b,w,h,r);c.fillStyle=col;c.fill();if(ol){c.lineWidth=ol;c.strokeStyle=INK;c.stroke()}};
const dot=(a,b,r,col,ol=.035)=>{c.beginPath();c.arc(a,b,r,0,7);c.fillStyle=col;c.fill();if(ol){c.lineWidth=ol;c.strokeStyle=INK;c.stroke()}};
const line=(pts,w,col)=>{c.beginPath();pts.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.lineWidth=w;c.strokeStyle=col;c.lineCap=c.lineJoin='round';c.stroke()};
const limb=(pts,w,col)=>{line(pts,w+.07,INK);line(pts,w,col)};
const at=(a,b,r,fn)=>{c.save();c.translate(a,b);c.rotate(r);fn();c.restore()};

const manHead=(mood)=>{ /* 右向き */
 dot(0,0,.24,burn?'#e8623d':SK);
 c.beginPath();c.arc(0,0,.24,Math.PI*.86,Math.PI*1.8);c.quadraticCurveTo(.02,-.13,-.1,-.05);c.quadraticCurveTo(-.12,.05,-.22,.1);c.closePath();c.fillStyle='#231a1c';c.fill();
 line([[-.12,-.15],[.02,-.19]],.03,'#6d5a63');
 dot(-.13,.06,.05,burn?'#e8623d':SK,.025);
 if(mood==='cry'){line([[.06,-.05],[.13,-.01],[.06,.03]],.03,INK);c.beginPath();c.ellipse(.13,.12,.05,.07,0,0,7);c.fillStyle='#7c1420';c.fill();c.lineWidth=.02;c.stroke();dot(.02,.1,.035,'#7fd0ff',.015)}
 else{dot(.11,-.01,.028,INK,0);line([[.05,-.1],[.15,-.06]],.028,INK);line([[.1,.12],[.17,.11]],.025,INK);dot(-.02,-.02,.03,'#7fd0ff',.015)}
};
const SUIT='#24407f',SUIT2='#182d5e';
const manStand=(bow,j)=>{ /* つま先 x=0 */
 at(j,0,0,()=>{
  limb([[-.3,-.72],[-.32,-.1]],.17,SUIT2);limb([[-.18,-.72],[-.16,-.1]],.17,SUIT);
  box(-.42,-.11,.27,.11,.05,INK);box(-.24,-.11,.27,.11,.05,INK);
  at(-.24,-.72,bow,()=>{
   limb([[.02,-.55],[.1,-.28],[.06,-.03]],.12,SUIT2);
   box(-.2,-.68,.4,.74,.13,SUIT);
   c.beginPath();c.moveTo(.06,-.68);c.lineTo(.2,-.66);c.lineTo(.2,-.38);c.closePath();c.fillStyle='#fff';c.fill();
   line([[.17,-.62],[.18,-.42]],.05,'#e5001a');
   at(.04,-.88,0,()=>manHead(bow>.9?'cry':'worry'));
   limb([[-.04,-.55],[-.03,-.28],[.02,-.02]],.12,SUIT);dot(.02,.02,.06,SK);
  });
 });
};
const manDogeza=(down)=>{ /* 指先 x=0 */
 box(-1.42,-.2,.16,.2,.05,INK);
 limb([[-1.3,-.1],[-.72,-.1]],.15,SUIT2);
 limb([[-.45,-.36],[-.24,-.1],[-.1,-.05]],.11,SUIT2);
 c.beginPath();c.moveTo(-1.34,-.2);c.bezierCurveTo(-1.38,-.74,-1.02,-.72,-.82,-.62);c.bezierCurveTo(-.6,-.6,-.42,-.58,-.36,-.42);c.bezierCurveTo(-.36,-.28,-.5,-.22,-.66,-.2);c.closePath();c.fillStyle=SUIT;c.fill();c.lineWidth=.035;c.strokeStyle=INK;c.stroke();
 c.save();c.clip();c.beginPath();c.moveTo(-1.4,-.12);c.quadraticCurveTo(-.9,-.46,-.3,-.3);c.lineTo(-.3,0);c.lineTo(-1.4,0);c.fillStyle=SUIT2;c.fill();c.restore();
 line([[-.42,-.52],[-.36,-.4]],.06,'#fff');
 at(-.24,-.52+.27*down,.1+1.15*down,()=>manHead('cry'));
 limb([[-.5,-.38],[-.36,-.09],[-.14,-.05]],.12,SUIT);
 box(-.16,-.09,.16,.09,.04,SK,.028);
};
const client=(s,mood,walk)=>{ /* 左向き つま先 x=0 */
 const sk=s.skin||SK,a=mood==='mad';
 c.save();c.scale(-1,1);
 const k=Math.sin(walk)*.1,tap=a&&!walk?Math.max(0,Math.sin(t*14))*-.25:0;
 limb([[-.38,-.8],[-.4-k,-.1]],.18,s.suit);limb([[-.22,-.8],[-.22+k,-.1]],.18,s.suit);
 box(-.52-k,-.12,.3,.12,.05,INK);at(-.3+k,-.02,tap,()=>box(0,-.1,.3,.12,.05,'#4a2415'));
 box(-.56,-1.46,.5,.76,.14,s.suit);
 c.beginPath();c.moveTo(-.24,-1.46);c.lineTo(-.07,-1.42);c.lineTo(-.07,-1.1);c.closePath();c.fillStyle='#fff';c.fill();line([[-.12,-1.38],[-.1,-1.14]],.05,'#ffe11a');
 if(mood==='shock')for(const q of[-.5,-.12])limb([[q,-1.32],[q+(q<-.3?-.2:.22),-1.6],[q+(q<-.3?-.12:.16),-1.86]],.12,s.suit);
 else if(mood==='happy')limb([[-.42,-1.3],[-.24,-1.08],[.1,-1.24]],.12,s.suit),dot(.13,-1.26,.06,sk);
 else limb([[-.46,-1.3],[-.36,-1.04],[-.06,-1.08]],.12,s.suit),dot(-.03,-1.09,.06,sk);
 at(-.28,-1.72,0,()=>{
  if(s.hair==='long')box(-.3,-.26,.4,.62,.16,'#3a2b2b');
  if(s.hair==='alien'){line([[-.05,-.24],[-.1,-.46]],.035,INK);dot(-.1,-.48,.06,'#ff6fa8',.025)}
  c.beginPath();c.ellipse(0,0,.27,s.hair==='alien'?.31:.28,0,0,7);c.fillStyle=a?(s.skin||'#f2956f'):sk;c.fill();c.lineWidth=.035;c.strokeStyle=INK;c.stroke();
  const cap=(col,e=1.78)=>{c.beginPath();c.arc(0,-.01,.28,Math.PI*.92,Math.PI*e);c.quadraticCurveTo(.02,-.16,-.12,-.03);c.closePath();c.fillStyle=col;c.fill()};
  if(s.hair==='bald'){cap('#4a4144',1.2);dot(.06,-.19,.03,'#fff',0)}
  if(s.hair==='long')cap('#3a2b2b');
  if(s.hair==='bun'){dot(-.16,-.26,.12,'#2a2030');cap('#2a2030')}
  if(s.hair==='wig')at(-.02,-.2-(mood==='shock'?.3:0),mood==='shock'?.5:.06,()=>{c.beginPath();c.ellipse(0,0,.27,.14,0,Math.PI,0);c.lineTo(.29,.05);c.lineTo(-.29,.07);c.closePath();c.fillStyle='#6b3a18';c.fill();c.lineWidth=.03;c.strokeStyle=INK;c.stroke()});
  dot(-.17,.06,.05,a?(s.skin||'#f2956f'):sk,.025);
  if(mood==='happy'){c.beginPath();c.arc(.12,0,.05,Math.PI,0);c.lineWidth=.03;c.strokeStyle=INK;c.stroke();c.beginPath();c.arc(.13,.09,.07,0,Math.PI);c.fillStyle='#fff';c.fill();c.stroke()}
  else if(mood==='shock'){dot(.12,-.03,.075,'#fff',.025);dot(.14,-.03,.025,INK,0);dot(.14,.15,.065,'#7c1420',.025)}
  else if(mood==='flat'){line([[.07,-.02],[.17,-.02]],.03,INK);line([[.1,.14],[.18,.14]],.03,INK)}
  else{if(s.hair==='alien')at(.12,-.01,.3,()=>{c.beginPath();c.ellipse(0,0,.05,.09,0,0,7);c.fillStyle=INK;c.fill()});else dot(.13,.0,.03,INK,0);line([[.03,-.12],[.18,-.05]],.045,INK);line([[.08,.17],[.12,.13],[.18,.16]],.03,INK)}
  if(s.hair==='bald')line([[.1,.09],[.22,.1]],.06,'#4a4144');
 });
 c.restore();
};

/* ---------- 背景 ---------- */
const tile=(step,par,fn)=>{const o=W*.3-cam*par*S,w=step*S;for(let i=Math.floor(-o/w)-1;i<=Math.ceil((W-o)/w);i++)fn(i,o+i*w)};
const fr=(a,b,w,h,col)=>{c.fillStyle=col;c.fillRect(a,b,w,h)};
const rnd=n=>{const q=Math.sin(n*127.1)*43758.5453;return q-Math.floor(q)};
const floor=(a,b,seam,step)=>{const g=c.createLinearGradient(0,G,0,H);g.addColorStop(0,a);g.addColorStop(1,b);fr(0,G,W,H-G,g);tile(step,1,(i,q)=>{c.beginPath();c.moveTo(q,G);c.lineTo(q-(H-G)*.55,H);c.lineWidth=2;c.strokeStyle=seam;c.stroke()});fr(0,G,W,3,INK)};
const BG=[
 ()=>{fr(0,0,W,G,'#f6c25b');
  tile(4.2,.55,(i,q)=>{const w=3.5*S,h=G*.5,b=G*.2;fr(q-6,b-6,w+12,h+12,'#8a4b1f');const g=c.createLinearGradient(0,b,0,b+h);g.addColorStop(0,'#ff8a4a');g.addColorStop(1,'#ffd98a');fr(q,b,w,h,g);
   for(let k=0;k<6;k++){const bh=h*(.25+.5*rnd(i*9+k));fr(q+k*w/6,b+h-bh,w/6+1,bh,k%2?'#c4553a':'#a8432f');for(let m=0;m<4;m++)if(rnd(i*31+k*7+m)>.4)fr(q+k*w/6+w/30,b+h-bh+8+m*h*.09,w/14,h*.035,'#ffe9a8')}
   fr(q+w/2-3,b,6,h,'#8a4b1f')});
  tile(3.4,.8,(i,q)=>{const u=S;fr(q,G-.95*u,2.3*u,.1*u,'#fff3d6');fr(q+.1*u,G-.85*u,.1*u,.85*u,'#a8743a');fr(q+2.1*u,G-.85*u,.1*u,.85*u,'#a8743a');fr(q+1.3*u,G-.85*u,.7*u,.75*u,'#d99a4a');fr(q+.4*u,G-1.55*u,.8*u,.5*u,'#3a3440');fr(q+.45*u,G-1.5*u,.7*u,.4*u,'#8ee0e8');fr(q+.75*u,G-1.05*u,.1*u,.1*u,'#3a3440');for(let k=0;k<4;k++)fr(q+1.45*u+(k%2)*4,G-(1.03+k*.08)*u,.5*u,.07*u,k%2?'#fff':'#e5584a')});
  floor('#2f8f8a','#1f6a70','#2a7d7c',1)},
 ()=>{fr(0,0,W,G,'#123a5c');
  tile(1.5,.75,(i,q)=>{const w=1.3*S,b=G*.12,h=G-b;fr(q,b,w,h,'#0a2036');fr(q+w*.07,b+w*.07,w*.86,h,'#1b5480');const n=Math.max(5,Math.floor(h/(S*.3)));for(let k=0;k<n;k++){const z=b+w*.12+k*S*.3;fr(q+w*.12,z,w*.76,S*.22,'#0f2f4a');for(let m=0;m<5;m++){const on=rnd(i*17+k*5+m+Math.floor(t*3+rnd(k+m)*9));fr(q+w*(.18+m*.09),z+S*.08,w*.05,S*.06,on>.8?'#ff3d4d':on>.35?'#5dffb0':'#14507a')}fr(q+w*.68,z+S*.07,w*.16,S*.08,'#2d79a8')}});
  fr(0,G*.05,W,G*.03,'#ff9d2e');fr(0,G*.09,W,G*.015,'#e5001a');
  floor('#8fa6b8','#5d7488','#7a92a5',1.2)},
 ()=>{fr(0,0,W,G,'#ffb3a7');fr(0,G*.72,W,G*.28,'#e8705f');fr(0,G*.71,W,5,'#fff');
  tile(5,1,(i,q)=>{const u=S;fr(q,G-2.4*u,1.4*u,2.4*u,'#7a2c2a');fr(q+.08*u,G-2.32*u,1.24*u,2.32*u,'#c98a4b');fr(q+.3*u,G-2.1*u,.8*u,.7*u,'#d6f3f7');dot(q+1.15*u,G-1.05*u,.07*u,'#ffe11a',2);
   fr(q+2.2*u,G-2.3*u,1.5*u,1.05*u,'#7a4a1c');fr(q+2.28*u,G-2.22*u,1.34*u,.89*u,'#fff8e0');c.fillStyle=INK;c.textAlign='center';c.font=`${.34*u}px ${F}`;c.fillText(['誠意','感謝','努力','根性'][((i%4)+4)%4],q+2.95*u,G-1.65*u)});
  tile(9,1,(i,q)=>{const u=S;c.beginPath();c.moveTo(q+4.2*u,G);c.lineTo(q+4.45*u,G-.8*u);c.lineTo(q+4.7*u,G);c.closePath();c.fillStyle='#ffe11a';c.fill();c.lineWidth=3;c.strokeStyle=INK;c.stroke();c.fillStyle=INK;c.textAlign='center';c.font=`${.15*u}px ${F}`;c.fillText('滑る',q+4.45*u,G-.2*u)});
  floor('#ffe9d6','#f3b79c','#f7cdb4',1.6);tile(5,1,(i,q)=>{c.globalAlpha=.35;fr(q,G+3,1.4*S,Math.min(H-G,1.3*S),'#c98a4b');c.globalAlpha=1});for(let k=0;k<3;k++){c.globalAlpha=.5;fr(0,G+(H-G)*(.2+k*.27),W,5,'#fff');c.globalAlpha=1}},
 ()=>{fr(0,0,W,G,'#8c4a24');fr(0,0,W,G*.14,'#5c2c14');
  tile(2.1,.85,(i,q)=>{const w=1.95*S,b=G*.18,h=G*.82;fr(q,b,w,h,'#fff4da');if(i%3===0){c.save();c.beginPath();c.rect(q,b,w,h);c.clip();dot(q+w*.62,b+h*.35,w*.26,'#e5402a',0);line([[q,b+h],[q+w*.3,b+h*.7],[q+w*.25,b+h*.52],[q+w*.5,b+h*.42]],S*.12,'#5c2c14');for(const[a,d,r]of[[.2,.5,.2],[.52,.42,.18],[.36,.62,.16]]){c.beginPath();c.ellipse(q+w*a,b+h*d,w*r,w*r*.4,0,0,7);c.fillStyle='#2f6b46';c.fill()}c.restore()}
   else{for(let k=1;k<4;k++)fr(q+k*w/4-2,b,4,h,'#b9824e');for(let k=1;k<6;k++)fr(q,b+k*h/6-2,w,4,'#b9824e')}
   c.lineWidth=7;c.strokeStyle='#5c2c14';c.strokeRect(q,b,w,h+9)});
  floor('#bfc76a','#94a048','#4f6b33',1.8)},
 ()=>{const g=c.createLinearGradient(0,0,0,G);g.addColorStop(0,'#1b0f4a');g.addColorStop(1,'#5a2f8f');fr(0,0,W,G,g);
  tile(.6,.04,(i,q)=>{for(let k=0;k<3;k++)fr(q+rnd(i+k*7)*S*.5,rnd(i*3+k)*G*.85,2+rnd(i+k)*2,2+rnd(i+k)*2,'#fff')});
  const ex=W*.7-cam*.6,ey=G*.3,r=Math.min(W,G)*.17;c.save();c.beginPath();c.arc(ex,ey,r,0,7);c.clip();fr(ex-r,ey-r,2*r,2*r,'#2f9bff');for(const[a,b,w,h]of[[-.4,-.4,.5,.3],[.3,.1,.4,.5],[-.3,.5,.3,.25]]){c.beginPath();c.ellipse(ex+a*r,ey+b*r,w*r,h*r,.4,0,7);c.fillStyle='#5fd07a';c.fill()}c.beginPath();c.arc(ex+r*.45,ey+r*.35,r*1.15,0,7);c.globalAlpha=.3;c.lineWidth=r*.5;c.strokeStyle='#1b0f4a';c.stroke();c.globalAlpha=1;c.restore();
  tile(5,.4,(i,q)=>{c.beginPath();c.ellipse(q+2*S,G,(2+rnd(i)*1.6)*S,(.6+rnd(i+5)*.9)*S,0,Math.PI,0);c.fillStyle='#8d7fb8';c.fill()});
  tile(16,1,(i,q)=>{line([[q+8*S,G],[q+8*S,G-2*S]],5,'#eee');fr(q+8*S,G-2*S,1.2*S,.7*S,'#fff');c.fillStyle='#e5001a';c.textAlign='center';c.font=`${.3*S}px ${F}`;c.fillText('売約済',q+8.6*S,G-1.53*S)});
  floor('#e8dff2','#a99bc7','#e8dff200',3);tile(3.1,1,(i,q)=>{c.beginPath();c.ellipse(q+rnd(i)*S*2,G+(H-G)*(.25+.55*rnd(i+3)),S*(.3+.4*rnd(i+8)),S*.1,0,0,7);c.fillStyle='#8f80b3';c.fill()})}];

/* ---------- 進行 ---------- */
const show=id=>{for(const k of['title','card','news','final','rank'])$(k).hidden=k!==id;$('hud').hidden=!!id};
const reset=()=>{x=0;v=0;p=0;ct=0;heat=0;burn=false;brake=false;air=0;y=0;hit=null;stopT=0;parts=[];zoom=1;cx=ST[st].d;last=null;spin=0};
const card=i=>{st=i;reset();ph='card';cam=cx-.9;$('cno').textContent=`第${i+1}謝罪 / 全5謝罪`;$('csin').textContent=ST[i].sin;$('cinfo').textContent=`${ST[i].place}(${ST[i].note})`;show('card')};
const launch=()=>{const s=ST[st];v=3+p*(s.vm-3);airT=air=s.g<5?.9:.42;spin=p>.85?1:0;ph='slide';tone(180,.35,'sawtooth',.1,760);if(spin)tone(400,.4,'square',.05,1400)};
const down=()=>{wake();if(ph==='ready'){ph='charge';ct=0}else if(ph==='slide')brake=true};
const up=()=>{if(ph==='charge')launch();brake=false};
cv.addEventListener('pointerdown',e=>{e.preventDefault();down()});
addEventListener('pointerup',up);
addEventListener('pointercancel',()=>{if(ph==='charge')ph='ready';brake=false});
addEventListener('blur',()=>{if(ph==='charge')ph='ready';brake=false});
addEventListener('contextmenu',e=>e.preventDefault());
const key=e=>(e.code==='Space'||e.code==='Enter')&&!(e.target.closest&&e.target.closest('button,a,input'));
addEventListener('keydown',e=>{if(key(e)){e.preventDefault();if(!e.repeat)down()}});
addEventListener('keyup',e=>{if(key(e)){e.preventDefault();up()}});

const judge=()=>{const s=ST[st],w=s.who,g=Math.max(0,cx-x);let h,sub,com,pt,ic,good=false;
 if(hit&&hit.kiss){pt=95;ic='👞';good=true;h='靴に着地';sub='勢いあまって接触。セーフ判定。';com=`${w}「……靴、なめた?」`}
 else if(hit&&hit.star){pt=0;ic='💥';h=`${w}、星になる`;sub=`時速${Math.round(hit.v*3.6)}kmで衝突。謝る相手を失った。`;com=`${w}「(キラーン)」`}
 else if(hit){pt=10;ic='💥';h=`${w}を転がす`;sub=`時速${Math.round(hit.v*3.6)}kmで激突。罪状が1つ増えた。`;com=`${w}「謝りに来たんだよね?」`}
 else{pt=g<=.05?100:Math.max(0,Math.round(100*Math.exp(-(g-.05)/1.3)));ic=pt>=80?'🟩':pt>=40?'🟨':'⬜';const m=g<1?Math.round(g*100)+'cm':g.toFixed(1)+'m';sub=`靴先まで残り${m}で静止。`;
  if(g<=.05){good=true;h='神の土下座';com=`${w}「もういい、顔を上げてくれ。こっちが悪かった」`}
  else if(g<=.3){good=true;h='許された';com=`${w}「そこまでされたら、もう何も言えん」`}
  else if(g<=1){h='許されかけた';com=`${w}「惜しい。気持ちは7割届いた」`}
  else if(g<=3){h='声が小さい';com=`${w}「え、なに? もうちょっと近くで言って」`}
  else if(g<=10){h='遠い';com=`${w}「誰か寝てるぞ」`}
  else{h='謝る気なし';com=`${w}は気づいていない。`}}
 if(burn){sub+=' なお、おでこは全焼した。';ic+='🔥'}
 return{h,sub,com,pt,ic,good}};
const news=()=>{const r=last;res[st]={pt:r.pt,ic:r.ic};ph='result';$('nno').textContent=`第${st+1}謝罪`;$('nh').textContent=r.h;$('nh').className=r.good?'good':'';$('npt').textContent=r.pt;$('nsub').textContent=r.sub;$('ncom').textContent=r.com;$('next').textContent=st<4?'次の謝罪へ':'最終結果を見る';show('news');tone(90,.2,'square',.12,50)};
/* ---------- 番付(この端末のみ) ---------- */
let board=[],mine=null,regd=false,back='title';
try{const q=JSON.parse(localStorage.getItem('dogeza-rank'));if(Array.isArray(q))board=q.filter(e=>e&&typeof e.n==='string'&&Number.isFinite(e.s)).slice(0,10)}catch(e){}
try{$('nm').value=localStorage.getItem('dogeza-name')||''}catch(e){}
const POS=['横綱','大関','関脇','小結'];
const cfg=window.DOGEZA||{},NAT=!!(cfg.url&&cfg.key),NONE='まだ誰も謝っていない。';let myId=null,req=0,sending=false;
if(NAT)$('rs').textContent='全国の上位10件';
/* 全国番付: setup.sql の関数を呼ぶ */
const rpc=async(fn,body)=>{const ab=new AbortController(),tm=setTimeout(()=>ab.abort(),10000);try{const r=await fetch(cfg.url.replace(/\/+$/,'')+'/rest/v1/rpc/'+fn,{method:'POST',headers:{apikey:cfg.key,'Content-Type':'application/json'},body:JSON.stringify(body),signal:ab.signal});if(!r.ok)throw new Error(fn+' '+r.status);return await r.json()}finally{clearTimeout(tm)}};
const msg=q=>{$('r0').textContent=q;$('r0').hidden=!q};
const rows=(a,me)=>$('rl').replaceChildren(...a.map((e,i)=>{const li=document.createElement('li');if(me(e))li.className='me';for(const[g,v]of[['b',POS[i]||`前頭${i-3}`],['span',e.n],['em',e.s+'点']]){const k=document.createElement(g);k.textContent=v;k.style.fontStyle='normal';li.append(k)}return li}));
const showRank=async(from,note='')=>{back=from;show('rank');if(!NAT){msg(board.length?'':NONE);rows(board,e=>e===mine);return}
 const k=++req;rows([],()=>0);msg('全国から集計中');try{const d=await rpc('dogeza_top',{});if(k!==req)return;msg(note||(d.total?`全国で${d.total}回の謝罪`:NONE));rows(d.rows,e=>e.id===myId)}catch(e){console.error(e);if(k===req)msg((note?note+' ':'')+'番付を読み込めなかった。少し待ってからやり直してね。')}};
const regBtn=$('reg').querySelector('button'),RB=NAT?'全国に載せる':'番付に載せる';
$('reg').onsubmit=async e=>{e.preventDefault();if(regd||sending)return;const n=$('nm').value.trim()||'名無しの社員';let note='';
 try{localStorage.setItem('dogeza-name',n)}catch(e){}
 if(NAT){const run=res;sending=true;regBtn.disabled=true;regBtn.textContent='送信中';let d=null;try{d=await rpc('dogeza_submit',{p_name:n,p_parts:run.map(r=>r.pt)})}catch(e){console.error(e)}
  sending=false;regBtn.disabled=false;regBtn.textContent=d?RB:'失敗。もう一度';if(!d)return;myId=d.id;if(run!==res)return;note=`あなたは全国${d.rank}位(${d.total}件中)`;
  regd=true;$('reg').hidden=true;if($('final').hidden)return}
 else{regd=true;mine={n,s:res.reduce((a,r)=>a+r.pt,0)};board.push(mine);board.sort((a,b)=>b.s-a.s);board=board.slice(0,10);try{localStorage.setItem('dogeza-rank',JSON.stringify(board))}catch(e){}$('reg').hidden=true}
 $('nm').blur();showRank('final',note);tune([523,659,784],.1)};
$('rk0').onclick=()=>showRank('title');$('rk1').onclick=()=>showRank('final');$('rb').onclick=()=>show(back);
const RANK=[[450,'人間国宝(土下座)','文化庁が動いた。'],[350,'謝罪のプロ','もう謝るために入社したと言っていい。'],[230,'平謝り係長','だいたい許された。だいたい。'],[110,'誠意、迷子','方向は合っていた。'],[0,'出禁','全方面から連絡が途絶えた。']];
const finale=()=>{const tot=res.reduce((a,r)=>a+r.pt,0),k=RANK.find(r=>tot>=r[0]);ph='final';const nb=tot>best;if(nb){best=tot;try{localStorage.setItem('dogeza-best',best)}catch(e){}}
 if(!sending)regBtn.textContent=RB;$('fh').textContent=k[1];$('fh').className=tot>=350?'good':'';$('fpt').textContent=tot;$('fsub').textContent=k[2]+(nb?' 自己ベスト更新。':` 自己ベストは${best}点。`);
 $('fl').innerHTML=ST.map((s,i)=>`<div><span>${s.who}</span><u><i style="width:${res[i].pt}%"></i></u><em>${res[i].pt}点</em></div>`).join('');
 const pg=location.protocol==='https:'?location.origin+location.pathname:'';
 const tx=`スライディング土下座 ${tot}/500点\n称号「${k[1]}」\n${res.map(r=>r.ic).join(' ')}\n#スライディング土下座`;
 $('tw').href='https://twitter.com/intent/tweet?text='+encodeURIComponent(tx)+(pg?'&url='+encodeURIComponent(pg):'');$('cp').dataset.t=tx+(pg?'\n'+pg:'');$('cp').textContent='結果をコピー';$('reg').hidden=regd||tot<=0||(!NAT&&board.length>=10&&tot<=board[9].s);show('final');tune(tot>=230?[523,659,784,1047]:[392,370,349,330],.14)};
$('go').onclick=()=>{wake();res=[];regd=false;card(0)};
$('cgo').onclick=()=>{wake();ph='pan';camF=cam;ct=0;show(null)};
$('next').onclick=()=>st<4?card(st+1):finale();
$('again').onclick=()=>{res=[];regd=false;card(0)};
$('cp').onclick=()=>{const b=$('cp');(navigator.clipboard?navigator.clipboard.writeText(b.dataset.t):Promise.reject()).then(()=>b.textContent='コピーした',()=>b.textContent='コピーできず')};
$('snd').onclick=()=>{wake();snd=!snd;$('snd').setAttribute('aria-pressed',snd)};

const puff=(a,b,n,col,sp=1,r=.09,up=1)=>{for(let i=0;i<n;i++)parts.push({x:a,y:b,vx:(Math.random()-.8)*3*sp,vy:-Math.random()*2.4*sp*up,r:r*(.5+Math.random()),l:.6,m:.6,col})};
const step=dt=>{t+=dt;const s=ST[st];
 for(const q of parts){q.x+=q.vx*dt;q.y+=q.vy*dt;q.l-=dt}parts=parts.filter(q=>q.l>0);
 shake=Math.max(0,shake-dt*2);
 if(ph==='title'){x+=7*dt;cam=x-(W>H?1.6:.6);v=7;if(Math.random()<.3)puff(x-1,-.05,1,'#fff')}
 if(ph==='pan'){ct+=dt/.9;const k=Math.min(1,ct),e=k*k*(3-2*k);cam=camF+(.35-camF)*e;if(k>=1)ph='ready'}
 if(ph==='charge'){ct+=dt/1.05;const q=ct%2;p=q<1?q:2-q;const n=Math.floor(ct*12);if(n!==charge.n){charge.n=n;tone(160+p*520,.06,'square',.035)}}
 if(ph==='slide'){
  if(air>0){air-=dt;const k=1-Math.max(0,air)/airT;y=Math.sin(k*Math.PI)*(s.g<5?1.7:.75);if(air<=0){y=0;shake=.3;puff(x-.5,-.05,12,'#fff',1.4);tone(110,.18,'square',.14,45)}}
  const br=brake&&air<=0&&!burn&&!hit;
  let a=air>0?0:s.f;if(br){a+=s.b;heat+=dt/1.25;puff(x-.2,-.04,2,Math.random()<.5?'#ff8a1a':'#ffe11a',1.6,.05);if(heat>=1){burn=true;heat=1;shake=.4;tone(700,.5,'sawtooth',.1,120)}}
  else if(!burn)heat=Math.max(0,heat-dt*.28);
  if(hit)a=Math.max(a,7);
  v=Math.max(0,v-a*dt);x+=v*dt;
  if(burn&&Math.random()<.8)puff(x-.25,-.45,2,Math.random()<.5?'#ff5a1a':'#ffd21a',.7,.13,2);
  if(v>4&&air<=0&&Math.random()<.4)puff(x-1.2,-.04,1,'#ffffff',1,.08);
  if(s.back&&!hit&&air<=0)cx+=s.back*dt;
  if(!hit&&x>=cx){if(v<.9){hit={kiss:true,v};x=cx;v=0}else{hit={v,star:v>6,x:cx,y:0,r:0,vx:v*1.15,vy:3+v*.55,k:1};shake=calm?0:.8;puff(cx,-.7,18,'#ffe11a',2.4,.14);tone(260,.35,'square',.16,40);if(hit.star)tone(500,1,'sine',.12,2400,.1)}}
  if(v<=0&&air<=0){ph='stopped';stopT=0;last=judge();tune(last.good?[523,659,784,1047]:last.pt>=40?[440,440]:[330,294,262,196],.11)}
 }
 if(hit&&!hit.kiss){hit.x+=hit.vx*dt;hit.y+=hit.vy*dt;hit.r+=dt*(hit.star?14:7);if(hit.star){hit.vy+=6*dt;hit.k=Math.max(0,hit.k-dt*.75)}else{hit.vy-=s.g*dt;if(hit.y<=0&&hit.vy<0){hit.y=0;hit.vy=0;hit.vx=0;hit.r=Math.PI/2;hit.lie=true}}}
 if(ph==='slide'||ph==='stopped'){const n=cx-x,tg=ph==='stopped'&&!hit?x-.35:x+.35;cam+=(tg-cam)*Math.min(1,dt*9);const z=ph==='stopped'?(n<2.4&&!hit?1.25:1):1-.42*Math.min(1,v/16);zoom+=(z-zoom)*Math.min(1,dt*4)}
 else zoom+=(1-zoom)*Math.min(1,dt*4);
 if(ph==='stopped'){stopT+=dt;if(stopT>1.7)news()}
 if(ng){const on=snd&&ph==='slide'&&air<=0;ng.gain.setTargetAtTime(on?Math.min(.16,v*.009)*(brake?1.7:1):0,ac.currentTime,.03);ng.fl.frequency.setTargetAtTime(brake?2600:500+v*50,ac.currentTime,.03)}
};
const charge={n:0};

const shout=()=>{if(ph!=='slide'&&ph!=='title')return;const run=ph==='title'?0:(x/ST[st].vm)*14+4;if(!run)return;
 const base='申し訳ございませんでしたァ',txt=Array.from(base).slice(0,Math.floor(run)).join('')+(run>13?'ァ'.repeat(Math.min(14,Math.floor((run-13)/2))):'');
 const fs=Math.min(W/7.4,H*.12),per=Math.floor((W-32)/fs),rows=txt.match(new RegExp(`.{1,${per}}`,'gu'))||[];
 c.save();c.translate(W/2,H*.13+fs);c.rotate(-.05);c.font=`${fs}px ${F}`;c.textAlign='center';c.lineJoin='round';
 rows.slice(0,3).forEach((r,i)=>{const j=calm?0:(Math.random()-.5)*v*.5;c.lineWidth=fs*.2;c.strokeStyle='#fff';c.strokeText(r,j,i*fs*1.1+j);c.fillStyle='#e5001a';c.fillText(r,j,i*fs*1.1+j)});c.restore()};

const draw=()=>{const s=ST[st];S=Math.min(W/4.2,H/4.9)*zoom;G=ph==='title'?H*.62:ph==='card'?H*.6:H*.72;
 c.save();if(shake&&!calm)c.translate((Math.random()-.5)*shake*30,(Math.random()-.5)*shake*30);
 BG[st]();
 const X=q=>(q-cam)*S+W*.3;
 const inW=(q,h,r,fn,k=1)=>{c.save();c.translate(X(q),G-h*S);c.rotate(r);c.scale(S*k,S*k);fn();c.restore()};
 const sh=(q,w,h=0)=>{c.beginPath();c.ellipse(X(q),G+S*.05,w*S*(1-h*.25),S*.07,0,0,7);c.fillStyle='#15131a44';c.fill()};
 if(ph!=='title'){
  /* 床の停止線 */
  for(const m of[10,5]){const q=X(cx-m);if(q>-S&&q<W+S&&m<s.d){fr(q,G,4,H-G,'#ffffffaa');c.fillStyle='#fff';c.strokeStyle=INK;c.lineWidth=5;c.textAlign='left';c.font=`${Math.max(16,S*.24)}px ${F}`;c.strokeText(`あと${m}m`,q+8,G+S*.38);c.fillText(`あと${m}m`,q+8,G+S*.38)}}
  const mood=hit?(hit.kiss?'flat':'shock'):last?(last.good?'happy':last.pt>=40?'flat':'mad'):s.back&&ph==='slide'?'shock':'mad';
  if(!hit||hit.kiss){sh(cx+.3,.5);inW(cx,0,0,()=>client(s,mood,s.back&&ph==='slide'?t*16:0));
   if(mood==='mad'){for(let k=0;k<2;k++){const z=(t*1.4+k*.5)%1;c.globalAlpha=1-z;dot(X(cx+.3+(k?.35:-.35)*(1+z*.4)),G-(2+z*.5)*S,(.06+z*.09)*S,'#fff',2);c.globalAlpha=1}}
  }else if(hit.k>0.03)inW(hit.x+.3,hit.y+(hit.lie?.15:.9),hit.r,()=>{c.translate(-.3,hit.lie?0:.9);client(s,'shock',0)},hit.k);
  else{const a=W*.82,b=G*.2,r=S*.5*(1+.3*Math.sin(t*12));line([[a-r,b],[a+r,b]],6,'#fff');line([[a,b-r],[a,b+r]],6,'#fff');dot(a,b,8,'#ffe11a',0)}
 }
 /* 本人 */
 if(ph==='title'||ph==='slide'||ph==='stopped'||ph==='result'||ph==='final'){sh(x-.7,.8,y);const k=air>0?1-air/airT:1,rot=spin&&air>0?k*Math.PI*2:-(1-k)*.5;
  const dn=ph==='slide'?(brake&&air<=0&&!burn?1:0):ph==='title'?.15:1;
  inW(x-.7,y+.35,rot,()=>{c.translate(.7,.35);manDogeza(dn);if(dn&&heat>.3&&!burn)dot(-.12,-.1,.12*heat,'#ff3d1a88',0)})}
 else if(ph==='pan'||ph==='ready'||ph==='charge'||ph==='card'){sh(x-.2,.4);const q=ph==='charge'?p:0;inW(x,0,0,()=>manStand(.25+.06*Math.sin(t*5)+q*1.35,ph==='charge'&&!calm?(Math.random()-.5)*.07*q:0));
  if(ph==='charge')for(let i=0;i<8;i++){const a=i*.785+t*3,r=S*(1.25-.5*((t*2+i*.3)%1));line([[X(-.2)+Math.cos(a)*r,G-S*.8+Math.sin(a)*r],[X(-.2)+Math.cos(a)*r*1.18,G-S*.8+Math.sin(a)*r*1.18]],2+p*5,'#fff')}}
 for(const q of parts){c.globalAlpha=q.l/q.m;dot(X(q.x),G+q.y*S,q.r*S,q.col,0)}c.globalAlpha=1;
 /* スピード線 */
 if(v>7&&ph==='slide'&&!calm)for(let i=0;i<12;i++){const a=Math.random()*W,b=Math.random()*G;fr(a,b,W*.2,2,'#ffffff99')}
 /* 計測 */
 if(ph==='stopped'&&!hit&&stopT>.35){const a=X(x),b=X(cx),yy=G+S*.3,g=cx-x,m=g<1?Math.round(g*100)+'cm':g.toFixed(1)+'m';line([[a,yy-9],[a,yy+9]],4,'#e5001a');line([[a,yy],[Math.min(b,W-16),yy]],4,'#e5001a');if(b<W)line([[b,yy-9],[b,yy+9]],4,'#e5001a');const fs=Math.min(64,W*.13),mx=Math.max(W*.2,Math.min(W*.8,(a+Math.min(b,W))/2));c.font=`${fs}px ${F}`;c.textAlign='center';c.lineJoin='round';c.lineWidth=fs*.2;c.strokeStyle='#fff';c.strokeText(m,mx,yy+fs*1.05);c.fillStyle='#e5001a';c.fillText(m,mx,yy+fs*1.05)}
 shout();c.restore();
 if(!$('hud').hidden){const g=cx-x,tot=s.d*1.22;$('dist').textContent=hit?'0.0m':Math.max(0,g).toFixed(1)+'m';$('mm').style.left=Math.min(100,Math.max(0,x/tot*100))+'%';$('mc').style.left=Math.min(100,cx/tot*100)+'%';
  const sl=ph==='slide'||ph==='stopped';$('fill').style.width=(sl?heat:ph==='charge'?p:0)*100+'%';$('fill').style.background=sl?(heat>.65?'#e5001a':'#ff9d2e'):'#ffe11a';$('lab').textContent=sl?(burn?'炎上中':'おでこの温度'):'誠意';
  document.querySelector('.foot').style.visibility=ph==='stopped'?'hidden':'';
  $('hint').textContent=ph==='charge'?'離すと発射':ph==='slide'?(hit?'あっ':burn?'もう止まれない':'長押しでおでこブレーキ'):'長押しで誠意をためる'}
};
let pt=performance.now();
const loop=n=>{const dt=Math.min(.033,(n-pt)/1000);pt=n;step(dt);draw();requestAnimationFrame(loop)};
requestAnimationFrame(loop);
/* 途中で最初から。フォーカスが残るとスペースキーで誤爆するので外す */
$('re').onclick=()=>{$('re').blur();$('again').click()};
$('snd').addEventListener('click',()=>$('snd').blur());
}
