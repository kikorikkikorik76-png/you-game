'use strict';
const cv=document.getElementById('c'),ctx=cv.getContext('2d');
const H=620;let W=1100,S=1;
const Save={d:{open:0,done:[],deaths:0,seen:false,sfx:true,music:true,vib:true},
 load(){try{Object.assign(this.d,JSON.parse(localStorage.getItem('vyp1')||'{}'))}catch(e){}Snd.sfxOn=this.d.sfx;Snd.musicOn=this.d.music},
 save(){try{localStorage.setItem('vyp1',JSON.stringify(this.d))}catch(e){}}};
const vibrate=ms=>{if(Save.d.vib&&navigator.vibrate)try{navigator.vibrate(ms)}catch(e){}};
let screen='title',hits=[],time=0,ward=0,page=0,story=null,hintOn=false,confirmReset=false;
let lv=null; // текущий уровень
const ox=()=>(W-RW)/2;
const go=s=>{screen=s;clearInput();hintOn=false;confirmReset=false;if(s!=='play'&&s!=='pause')Snd.music(0)};
const T=(s,x,y,size,col,al,st)=>text(ctx,s,x,y,size,col,al,st);
function wrap(s,x,y,maxW,size,color=INK){ctx.font=`700 ${size}px Nunito,system-ui,sans-serif`;ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillStyle=color;let line='',n=0;
 for(const w of s.split(' ')){const tr=line?line+' '+w:w;if(ctx.measureText(tr).width>maxW&&line){ctx.fillText(line,x,y+n*size*1.3);line=w;n++}else line=tr}ctx.fillText(line,x,y+n*size*1.3);return n+1}
const panel=(x,y,w,h,col='#fff6e4')=>{ctx.fillStyle='rgba(0,0,0,.3)';A.rr(ctx,x+5,y+8,w,h,20);ctx.fill();box(ctx,x,y,w,h,col,20,4)};
function button(x,y,w,h,label,fn,col='#ffb02e',size=24){panel(x,y,w,h,col);if(label)T(label,x+w/2,y+h/2+1,size);hits.push({x,y,w,h,fn})}
const dim=(a=.65)=>{ctx.fillStyle=`rgba(8,16,22,${a})`;ctx.fillRect(0,0,W,H)};
const bg=w=>{ctx.save();ctx.translate(ox(),0);D.menu=true;D.room(ctx,w,time);D.menu=false;ctx.restore();dim(.35)};

const INTRO=['Палата №13. Ты проснулся один. Последнее, что помнишь, — укус, жар и укол.',
 'Ты болел зомби-вирусом… и вылечился сам. Теперь в твоей крови антитела, и они СВЕТЯТСЯ.',
 'А вот персоналу повезло меньше: заразились все — от санитара до главврача.',
 'До выхода 200 дверей. Свет покажет скрытое, заморозит ловушки и вылечит тех, кто заболел.'];
const OUTRO=['Главврач Гробов моргает и поправляет галстук. «Пациент… вы что, всех нас вылечили?»',
 'Вся больница выходит тебя провожать. Санитар Гоша плачет, повариха суёт пирожок в дорогу.',
 'Главврач ставит печать: «ЗДОРОВ. Выписан». За дверью — утро. Спасибо за игру!'];

function start(n){
 const boss=isBoss(n),k=Math.floor(n/10);ward=k;
 const L=boss?makeBoss(k):(d=>makeLevel(d.ids,d.layout,d.seed))(levelDef(n));
 lv={n,boss,L,s:boss?newBossState(L):newState(L),t:0,endT:0,parts:[]};go('play');Snd.music(boss?4:1+k%3);
 if(boss&&BOSSES[k].dark)lv.dark=true}
function play(n){if(!Save.d.seen){Save.d.seen=true;Save.save();story={lines:INTRO,i:0,then:()=>start(n)};go('story')}else start(n)}
function win(){const n=lv.n;if(!Save.d.done.includes(n))Save.d.done.push(n);Save.d.open=Math.max(Save.d.open,Math.min(199,n+1));Save.save();
 if(n===199){story={lines:OUTRO,i:0,then:()=>go('title')};go('story')}else go('win')}

function update(){const{L,s,boss}=lv;lv.t+=DT;
 if(s.dead){lv.endT+=DT;if(lv.endT>(boss?1:.8)){if(boss)go('lose');else start(lv.n)}return}
 if(s.win){lv.endT+=DT;if(lv.endT>.45)win();return}
 const i=readInput();
 (boss?bossStep:step)(L,s,i);
 for(const e of s.ev){Snd.play(e);if(e==='hurt'){vibrate(80);if(!boss){Save.d.deaths++;Save.save()}}}s.ev.length=0}

const screens={
 title(){bg(0);const cx=W/2;T('ВЫПИСКА',cx,110+Math.sin(time*2)*4,88,'#7dffe0');T('пациент №13',cx,178,38,'#ffe98a');
  D.hero(ctx,cx-300,FLOOR,time,{s:3,glow:1});D.zombie(ctx,(Math.floor(time/3))%20,cx+300,FLOOR,time,{s:1.7});
  button(cx-140,226,280,68,Save.d.open?`Уровень ${Save.d.open+1}`:'Играть',()=>play(Save.d.open),'#3fbf8f',32);
  button(cx-140,310,280,54,'Отделения',()=>{page=Math.floor(Save.d.open/10);go('wards')},'#6fa8ff');
  button(cx-140,378,280,54,'Медкарты',()=>{page=0;go('cards')});
  button(cx-140,446,280,54,'Настройки',()=>go('settings'),'#b58bf0')},
 wards(){bg(2);button(20,18,76,56,'‹',()=>go('title'),'#ff6b81',42);T('Отделения больницы',W/2,46,36,'#ffe98a');
  for(let k=0;k<20;k++){const x=W/2-450+(k%5)*182,y=92+Math.floor(k/5)*122,open=k*10<=Save.d.open,n=Save.d.done.filter(v=>Math.floor(v/10)===k).length;
   button(x,y,172,108,'',open?()=>{page=k;go('ward')}:()=>Snd.play('no'),open?(n===10?'#3fbf8f':'#4d79b8'):'#5c6472');
   T(String(k+1),x+86,y+30,30,open?'#fff':'#aaa');T(open?WARDS[k]:'Закрыто',x+86,y+64,16);T(open?`${n}/10`:'',x+86,y+90,17,'#ffe98a')}},
 ward(){bg(page);button(20,18,76,56,'‹',()=>go('wards'),'#ff6b81',42);T(WARDS[page],W/2,60,42,'#ffe98a');
  for(let j=0;j<10;j++){const n=page*10+j,x=W/2-415+(j%5)*170,y=150+Math.floor(j/5)*150,open=n<=Save.d.open,done=Save.d.done.includes(n);
   button(x,y,150,126,'',open?()=>play(n):()=>Snd.play('no'),!open?'#5c6472':done?'#3fbf8f':j===9?'#c0485a':'#4d79b8');
   T(j===9?'БОСС':String(n+1),x+75,y+52,j===9?34:42,open?'#fff':'#aaa');T(done?'✓ пройден':open?'':'закрыто',x+75,y+100,17)}},
 cards(){bg(8);button(20,18,76,56,'‹',()=>go('title'),'#ff6b81',42);T('Медкарты персонала',W/2,48,36,'#ffe98a');
  const k=page,cured=Save.d.done.includes(k*10+9),met=k*10+9<=Save.d.open;panel(W/2-380,100,760,360);panel(W/2-355,125,250,310,'#2f4b63');
  if(met)D.zombie(ctx,k,W/2-230,410,time,{s:2,cured,dir:1});else T('?',W/2-230,280,130,'#8fb0cc');
  T(met?BOSSES[k].n:'Неизвестный пациент',W/2-80,160,30,'#c0485a','left',false);
  T(cured?'Диагноз: ЗДОРОВ':met?'Диагноз: зомби-вирус':'Карта не найдена',W/2-80,210,22,cured?'#2a9d6a':'#8a5a9c','left',false);
  wrap(met?`Отделение: ${WARDS[k]}. ${BOSSES[k].hint}`:'Дойди до этого отделения.',W/2-80,260,420,22);
  button(W/2-200,478,120,60,'‹',()=>page=(page+19)%20,'#6fa8ff',36);T(`${k+1} / 20`,W/2,508,28);button(W/2+80,478,120,60,'›',()=>page=(page+1)%20,'#6fa8ff',36)},
 settings(){bg(5);button(20,18,76,56,'‹',()=>go('title'),'#ff6b81',42);T('Настройки',W/2,60,40,'#ffe98a');
  [['sfx','Звуки'],['music','Музыка'],['vib','Вибрация']].forEach(([k,n],j)=>button(W/2-200,120+j*80,400,64,`${n}: ${Save.d[k]?'вкл':'выкл'}`,()=>{Save.d[k]=!Save.d[k];Save.save();Snd.sfxOn=Save.d.sfx;Snd.musicOn=Save.d.music},Save.d[k]?'#3fbf8f':'#8a92a4'));
  T(`Всего неудачных попыток: ${Save.d.deaths}`,W/2,390,22);
  button(W/2-200,430,400,58,confirmReset?'Точно стереть всё?':'Сбросить прогресс',()=>{if(!confirmReset){confirmReset=true;return}try{localStorage.removeItem('vyp1')}catch(e){}location.reload()},'#ff6b81')},
 story(){bg(0);D.hero(ctx,W/2-350,330,time,{s:3.4,glow:story.lines===INTRO&&story.i>0?1:0});D.zombie(ctx,story.lines===OUTRO?19:4,W/2+340,330,time,{s:2,cured:story.lines===OUTRO});
  panel(W/2-430,370,860,180);wrap(story.lines[story.i],W/2-400,420,800,27);T('нажми, чтобы продолжить',W/2,525,17,'#8a7f70','center',false);
  hits.push({x:0,y:0,w:W,h:H,fn:()=>{if(++story.i>=story.lines.length){story.i--;story.then()}}})},
 play(){world();hud()},
 pause(){world();dim();T('Пауза',W/2,110,56,'#ffe98a');button(W/2-150,180,300,66,'Дальше',()=>{screen='play';clearInput()},'#3fbf8f',30);
  button(W/2-150,264,300,58,'Заново',()=>start(lv.n));button(W/2-150,340,300,58,'К уровням',()=>{page=Math.floor(lv.n/10);go('ward')},'#6fa8ff');button(W/2-150,416,300,58,'Главное меню',()=>go('title'),'#b58bf0')},
 win(){world();dim();const b=lv.boss,k=Math.floor(lv.n/10);panel(W/2-270,70,540,430);
  T(b?'Вылечен!':'Дверь открыта!',W/2,124,44,'#3fbf8f');
  if(b){D.zombie(ctx,k,W/2,330,time,{s:1.6,cured:true,dir:1});wrap(`${BOSSES[k].n}: «Спасибо! Иди дальше, следующее отделение — ${WARDS[k+1]}».`,W/2-220,352,440,19)}
  else{D.hero(ctx,W/2,320,time,{s:3,glow:1});T(`Пройдено ${Save.d.done.length} из 200`,W/2,360,23,INK,'center',false)}
  button(W/2-230,414,200,62,'К уровням',()=>{page=Math.floor(lv.n/10);go('ward')},'#6fa8ff');button(W/2+30,414,200,62,'Дальше',()=>start(lv.n+1),'#3fbf8f',28)},
 lose(){world();dim();panel(W/2-260,110,520,340,'#2f4b63');T('Укусили…',W/2,170,44,'#ff6b81');wrap(BOSSES[lv.L.boss].hint,W/2-220,230,440,22,'#fff');
  button(W/2-230,360,220,62,'Ещё раз',()=>start(lv.n),'#3fbf8f',28);button(W/2+10,360,220,62,'К уровням',()=>{page=Math.floor(lv.n/10);go('ward')},'#6fa8ff')}
};

const viewMap=(x,y)=>{const L=lv.L;if(L.has('flip'))return{x:RW-x,y:FLOOR-y};if(L.has('mirror'))return{x:RW-x,y};return{x,y}};
function world(){const{L,s,boss}=lv;
 ctx.save();ctx.translate(ox(),0);
 ctx.save();if(L.has('flip')){ctx.translate(RW/2,FLOOR/2);ctx.rotate(Math.PI);ctx.translate(-RW/2,-FLOOR/2)}if(L.has('mirror')){ctx.translate(RW,0);ctx.scale(-1,1)}
 if(boss)D.bossWorld(ctx,L,s,ward,time);else D.world(ctx,L,s,ward,time);
 const hidden=L.has('ghostme')&&s.fl<=0;
 ctx.globalAlpha=hidden?.03:(boss&&s.inv>0&&Math.floor(time*14)%2?.4:1);
 D.hero(ctx,s.x,s.y,time,{dir:s.dir,run:Math.abs(s.vx)>50&&s.on,glow:s.fl,hurt:s.dead});ctx.globalAlpha=1;
 if(s.fl>2.6){ctx.globalAlpha=(s.fl-2.6)*2.2;A.glow(ctx,s.x,s.y-28,60+(3-s.fl)*560,'rgba(150,255,235,.95)');ctx.globalAlpha=1}
 ctx.restore();
 const dark=(L.has('dark')||lv.dark)&&s.fl<=0;
 if(dark){const p=viewMap(s.x,s.y-28);const g=ctx.createRadialGradient(p.x,p.y,40,p.x,p.y,170);g.addColorStop(0,'rgba(4,8,20,0)');g.addColorStop(1,'rgba(4,8,20,.96)');ctx.fillStyle=g;ctx.fillRect(-ox(),0,W,H)}
 ctx.restore()}

const PAD={left:()=>[80,556],right:()=>[210,556],flash:()=>[W-215,556],jump:()=>[W-80,550]};
function hud(){const{L,s,n,boss}=lv;
 T(boss?BOSSES[L.boss].n:`Уровень ${n+1}`,20,28,26,'#fff','left');
 if(boss){for(let i=0;i<3;i++)A.heart(ctx,34+i*38,70,1.2,i<s.hp);for(let i=0;i<3;i++)box(ctx,W/2-102+i*70,52,62,16,i<s.b.hp?'#ff5470':'#35304a',6)}
 else T(s.key?'Пропуск ✓':'Пропуск —',20,62,19,s.key?'#7dffb0':'#dde','left');
 button(W-72,12,58,50,'❚❚',()=>{screen='pause';clearInput()},'#6fa8ff',18);button(W-140,12,58,50,'↻',()=>start(n),'#ffb02e',30);button(W-208,12,58,50,'?',()=>hintOn=!hintOn,'#b58bf0',30);
 if(L.has('drunk')){box(ctx,W/2-70,78,140,30,'#4b3b73',9);T(Math.floor(s.t/4)%2?'⇄ наоборот':'→ прямо',W/2,93,18)}
 if(hintOn){const list=boss?[BOSSES[L.boss]]:L.ids.map(i=>({n:G[i].name,hint:G[i].hint}));panel(W/2-330,92,660,28+list.length*66);list.forEach((g,i)=>{T(g.n,W/2-305,120+i*66,19,'#c0485a','left',false);wrap(g.hint,W/2-305,144+i*66,610,17)})}
 else if(lv.t<1.6){ctx.globalAlpha=Math.min(1,(1.6-lv.t)*2);T(boss?'БОСС':WARDS[ward],W/2,110,44,'#ffe98a');ctx.globalAlpha=1}
 for(const[k,f]of Object.entries(PAD)){const[x,y]=f(),on=held(k),r=k==='flash'?50:k==='jump'?58:54;
  ctx.globalAlpha=on?1:.75;A.ell(ctx,x,y,r,r,k==='flash'?(s.cd>0?'#5c6472':'#7dffe0'):'#fff6e4',4);ctx.globalAlpha=1;
  if(k==='left')A.poly(ctx,[x-19,y,x+13,y-23,x+13,y+23],'#35506a',0);if(k==='right')A.poly(ctx,[x+19,y,x-13,y-23,x-13,y+23],'#35506a',0);
  if(k==='jump'){A.poly(ctx,[x,y-25,x+25,y+4,x+10,y+4,x+10,y+23,x-10,y+23,x-10,y+4,x-25,y+4],L.noJump?'#c0485a':'#35506a',0)}
  if(k==='flash'){A.star(ctx,x,y,25,'#fff',3);if(s.cd>0){ctx.strokeStyle='#7dffe0';ctx.lineWidth=7;ctx.beginPath();ctx.arc(x,y,r-5,-Math.PI/2,-Math.PI/2+TAU*(1-s.cd/4));ctx.stroke()}}}}

// ── ввод
const touches=new Map(),keys={};let jumpQ=false,flashQ=false,tapQ=null;
function clearInput(){touches.clear();jumpQ=flashQ=false;tapQ=null;for(const k in keys)delete keys[k]}
const held=k=>{for(const t of touches.values())if(t.pad===k)return true;return({left:keys.ArrowLeft||keys.KeyA,right:keys.ArrowRight||keys.KeyD,jump:keys.Space||keys.ArrowUp||keys.KeyW,flash:keys.KeyX})[k]||false};
function readInput(){const i={l:held('left'),r:held('right'),j:held('jump')||jumpQ,jh:jumpQ,flash:flashQ,tap:tapQ,drag:null};
 for(const t of touches.values())if(t.drag)i.drag={i:t.drag.i,x:t.drag.x};jumpQ=flashQ=false;tapQ=null;return i}
const pos=e=>{const r=cv.getBoundingClientRect(),px=(e.clientX-r.left)*cv.width/r.width,py=(e.clientY-r.top)*cv.height/r.height;return{x:(px-(cv.width-W*S)/2)/S,y:(py-(cv.height-H*S)/2)/S}};
function padAt(q){for(const[k,f]of Object.entries(PAD)){const[x,y]=f();if(Math.hypot(q.x-x,q.y-y)<70)return k}return null}
const press=k=>{if(k==='jump')jumpQ=true;if(k==='flash')flashQ=true};
cv.addEventListener('pointerdown',e=>{e.preventDefault();Snd.init();const q=pos(e),t={pad:null,hit:null,drag:null};
 for(let i=hits.length-1;i>=0;i--){const h=hits[i];if(q.x>=h.x&&q.x<=h.x+h.w&&q.y>=h.y&&q.y<=h.y+h.h){t.hit=h;break}}
 if(!t.hit&&screen==='play'){t.pad=padAt(q);if(t.pad)press(t.pad);else{const w=viewMap(q.x-ox(),q.y),{L,s}=lv;
   const i=L.drags.findIndex((d,k)=>Math.abs(w.x-s.drag[k])<d.w/2+20&&w.y>FLOOR-d.h-30&&w.y<FLOOR+20);if(i>=0)t.drag={i,x:s.drag[i],off:s.drag[i]-w.x};else tapQ=w}}
 touches.set(e.pointerId,t)});
cv.addEventListener('pointermove',e=>{const t=touches.get(e.pointerId);if(!t||screen!=='play'||t.hit)return;const q=pos(e);
 if(t.drag){t.drag.x=viewMap(q.x-ox(),q.y).x+t.drag.off}else if(t.pad){const k=padAt(q);if(k&&k!==t.pad){t.pad=k;press(k)}}});
const up=e=>{const t=touches.get(e.pointerId);touches.delete(e.pointerId);if(!t||!t.hit||e.type==='pointercancel')return;const q=pos(e),h=t.hit;if(q.x>=h.x&&q.x<=h.x+h.w&&q.y>=h.y&&q.y<=h.y+h.h){Snd.play('click');h.fn()}};
addEventListener('pointerup',up);addEventListener('pointercancel',up);addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{Snd.init();if(e.repeat)return;keys[e.code]=true;if(['Space','ArrowUp','KeyW'].includes(e.code))jumpQ=true;if(e.code==='KeyX')flashQ=true;if(e.code==='Escape')window.onBack()});
addEventListener('keyup',e=>delete keys[e.code]);
window.onBack=()=>{if(screen==='title')return false;if(screen==='play'){screen='pause';clearInput()}else if(screen==='pause')screen='play';else if(screen==='ward')go('wards');else if(screen==='story')story.then();else go('title');return true};
window.onAppPause=()=>{if(screen==='play')screen='pause';clearInput();if(Snd.ctx)Snd.ctx.suspend()};
window.onAppResume=()=>{if(Snd.ctx)Snd.ctx.resume()};
document.addEventListener('visibilitychange',()=>document.hidden?window.onAppPause():window.onAppResume());
function resize(){const dpr=Math.min(2,devicePixelRatio||1);cv.width=Math.round(innerWidth*dpr);cv.height=Math.round(innerHeight*dpr);S=Math.min(cv.height/H,cv.width/1040);W=cv.width/S}
addEventListener('resize',resize);
let last=0,acc=0;
function frame(ts){requestAnimationFrame(frame);const dt=Math.min(.1,(ts-last)/1000||0);last=ts;time+=dt;acc+=dt;
 while(acc>=DT){acc-=DT;if(screen==='play')update()}
 ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#0f1f24';ctx.fillRect(0,0,cv.width,cv.height);
 ctx.setTransform(S,0,0,S,(cv.width-W*S)/2,(cv.height-H*S)/2);ctx.save();ctx.beginPath();ctx.rect(0,0,W,H);ctx.clip();hits=[];screens[screen]();ctx.restore()}
Save.load();resize();Snd.music(0);requestAnimationFrame(frame);
