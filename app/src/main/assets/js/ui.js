'use strict';
const cv=document.getElementById('c'),ctx=cv.getContext('2d');
let W=960,S=1,DPR=1;
const Save={d:{open:0,stars:{},stamps:0,letters:[],hats:['none'],hat:'none',up:{},seen:{},sfx:true,music:true,vib:true,big:false,ending:''},
 load(){try{Object.assign(this.d,JSON.parse(localStorage.getItem('tosha1')||'{}'))}catch(e){}Snd.sfxOn=this.d.sfx;Snd.musicOn=this.d.music},
 save(){try{localStorage.setItem('tosha1',JSON.stringify(this.d))}catch(e){}}};
const vibrate=ms=>{if(Save.d.vib&&navigator.vibrate)try{navigator.vibrate(ms)}catch(e){}};

let screen='title',hits=[],time=0,scene=null,journalTab=0,journalPage=0,confirmReset=false,result=null,fade=0;
const go=s=>{screen=s;fade=.25;confirmReset=false;clearInput();if(['title','map','shop','journal','settings','credits'].includes(s))Snd.music(0)};

function text(s,x,y,size,color='#fff',align='center',stroke=true){ctx.font=`900 ${size}px "Comic Sans MS","Baloo 2",Nunito,system-ui,sans-serif`;ctx.textAlign=align;ctx.textBaseline='middle';
 if(stroke){ctx.lineWidth=Math.max(3,size/6);ctx.strokeStyle=INK;ctx.lineJoin='round';ctx.strokeText(s,x,y)}ctx.fillStyle=color;ctx.fillText(s,x,y)}
function wrap(s,x,y,maxW,size,color=INK,lh=1.3){ctx.font=`700 ${size}px "Comic Sans MS",Nunito,system-ui,sans-serif`;ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillStyle=color;let line='',n=0;
 for(const w of s.split(' ')){const tr=line?line+' '+w:w;if(ctx.measureText(tr).width>maxW&&line){ctx.fillText(line,x,y+n*size*lh);line=w;n++}else line=tr}ctx.fillText(line,x,y+n*size*lh);return n+1}
function panel(x,y,w,h,col='#fff6e4'){ctx.fillStyle='rgba(0,0,0,.3)';A.rr(ctx,x+5,y+8,w,h,22);ctx.fill();A.rr(ctx,x,y,w,h,22);A.fs(ctx,col,4)}
function button(x,y,w,h,label,fn,col='#ffb02e',size=26){panel(x,y,w,h,col);ctx.fillStyle='rgba(255,255,255,.3)';A.rr(ctx,x+9,y+6,w-18,h*.3,9);ctx.fill();if(label)text(label,x+w/2,y+h/2+2,size);hits.push({x,y,w,h,fn})}
const backBtn=(to='title')=>button(18,16,76,56,'‹',()=>go(to),'#ff6b81',44);
const wallet=()=>{panel(W-170,16,152,50,'#4b3b73');A.stamp(ctx,W-142,41,0,1.1);text(String(Save.d.stamps),W-80,43,26,'#ffd23f')};

function playScene(id,then){scene={lines:SCENES[id],i:0,n:0,then,bg:screen};screen='scene';clearInput()}
function startLevel(i){Game.start(i);Game.mx=undefined;Game.toastT=0;result=null;
 const begin=()=>{go('play');Snd.music(1+Math.floor(i/3))};
 Snd.music(1+Math.floor(i/3));const id='l'+i;
 if(!Save.d.seen[id]&&SCENES[id]){Save.d.seen[id]=1;Save.save();screen='play';playScene(id,begin)}else begin()}

function finishLevel(){const i=Game.i,L=Game.L;
 const stars=1+(Game.got.length===3?1:0)+(Game.hits===0&&Game.deaths===0?1:0);
 Save.d.stars[i]=Math.max(Save.d.stars[i]||0,stars);Save.d.stamps+=Game.stamps;
 for(const id of Game.got)if(!Save.d.letters.includes(id))Save.d.letters.push(id);
 Save.d.open=Math.max(Save.d.open,Math.min(8,i+1));Save.save();
 result={stars,stamps:Game.stamps,letters:Game.got.length};
 const show=()=>go('win');
 if(L.boss){if(i===8)playScene('a2',()=>go('choice'));else playScene('a'+L.ch,show)}else show()}

const HATS=[['none','Без шапки',0],['cap','Фуражка почтальона',60],['shades','Тёмные очки',120],['wizard','Колпак чародея',220],['crown','Корона Квакуши',350]];
const UPS=[['heart','Четвёртое сердце','+1 жизнь навсегда',150],['magnet','Марочный магнит','марки летят к тебе',100],['flash','Яркий Мигалик','вспышка дальше и чаще',200]];
function buy(price,fn){if(Save.d.stamps<price){Snd.play('no');return}Save.d.stamps-=price;fn();Save.save();Snd.play('letter')}

const screens={
 title(){A.background(ctx,0,time*30,W,H,time);for(let x=0;x<W;x+=48)A.tile(ctx,0,x,H-60,true,x);
  A.sunShard(ctx,W/2+250,120+Math.sin(time*2)*8,time*.5,30);
  text('ТОША',W/2,92+Math.sin(time*2)*4,84,'#ff9a3d');text('и украденное солнце',W/2,158,36,'#ffe98a');
  A.tosha(ctx,W/2-270,H-62,{t:time,s:3,hat:Save.d.hat});A.migalik(ctx,W/2-175,H-245+Math.sin(time*3)*10,time,1.8);
  A.enemy(ctx,{type:'blob',x:W/2+270,y:H-62,vx:-1,stun:0,seed:0},time);
  const x=W/2-130;button(x,200,260,62,Save.d.open||Save.d.seen.intro?'Продолжить':'Играть',()=>{if(!Save.d.seen.intro){Save.d.seen.intro=1;Save.save();playScene('intro',()=>go('map'))}else go('map')},'#54c45e',32);
  button(x,274,260,52,'Лавка Бублика',()=>go('shop'));button(x,336,260,52,'Дневник',()=>{journalTab=0;journalPage=0;go('journal')},'#6fa8ff');button(x,398,260,52,'Настройки',()=>go('settings'),'#b58bf0')},
 map(){const ch=Math.floor(Save.d.open/3);A.background(ctx,ch,time*15,W,H,time);backBtn();wallet();text('Карта доставки',W/2,42,36,'#ffe98a');
  const cw=Math.min(300,(W-60)/3),x0=W/2-cw*1.5;
  for(let k=0;k<3;k++){const x=x0+k*cw+8;panel(x,90,cw-16,420,['#3e7d5a','#46518f','#8a4560'][k]);text(A.themes[k].name,x+cw/2-8,120,21);
   for(let j=0;j<3;j++){const i=k*3+j,y=146+j*118,open=i<=Save.d.open;
    button(x+12,y,cw-40,104,'',open?()=>startLevel(i):()=>Snd.play('no'),open?'#fff0cf':'#7d7894');
    text(open?LEVEL_NAMES[i]:'Закрыто',x+cw/2-8,y+30,17,open?INK:'#eee','center',false);
    if(j===2){ctx.globalAlpha=open?1:.4;ctx.save();ctx.translate(x+44,y+90);ctx.scale(.36,.36);if(k===2)A.mole(ctx,0,0,time,1.2);else A.boss(ctx,{type:['frog','spider'][k],x:0,y:0,ground:true,weak:k===1?1e-9:0,hit:0},time);ctx.restore();ctx.globalAlpha=1}
    for(let s=0;s<3;s++)A.star(ctx,x+cw/2-48+s*40,y+72,17,(Save.d.stars[i]||0)>s?'#ffd23f':'#6a6590')}}},
 shop(){A.background(ctx,0,200,W,H,time);backBtn();wallet();text('Лавка Бублика',W/2,42,36,'#ffe98a');
  const ox=W/2-460;A.hedgehog(ctx,ox+90,180,time,1.6);panel(ox+20,198,150,100);wrap('«Только марки! Торг колется».',ox+34,224,126,18);
  A.tosha(ctx,ox+95,500,{t:time,s:2.3,hat:Save.d.hat});
  UPS.forEach(([id,name,desc,price],k)=>{const y=86+k*96;panel(ox+190,y,360,84);text(name,ox+208,y+27,19,'#c2571a','left',false);wrap(desc,ox+208,y+60,200,16);
   const own=Save.d.up[id];button(ox+424,y+18,112,48,own?'Есть':price+' ✦',()=>{if(!own)buy(price,()=>Save.d.up[id]=1)},own?'#9a94b0':'#54c45e',21)});
  HATS.forEach(([id,name,price],k)=>{const y=86+k*84;panel(ox+568,y,332,72);text(name,ox+582,y+36,16,INK,'left',false);
   const own=Save.d.hats.includes(id),on=Save.d.hat===id;button(ox+782,y+12,108,46,on?'Надето':own?'Надеть':price+' ✦',()=>{if(own){Save.d.hat=id;Save.save()}else buy(price,()=>{Save.d.hats.push(id);Save.d.hat=id})},on?'#9a94b0':own?'#6fa8ff':'#54c45e',19)})},
 journal(){A.background(ctx,1,100,W,H,time);backBtn();text('Дневник почтальона',W/2,42,34,'#ffe98a');
  button(W/2-220,74,210,48,'Жители',()=>{journalTab=0;journalPage=0},journalTab?'#9a94b0':'#ffb02e',22);
  button(W/2+10,74,210,48,`Письма ${Save.d.letters.length}/27`,()=>{journalTab=1;journalPage=0},journalTab?'#ffb02e':'#9a94b0',22);
  const pw=Math.min(820,W-60),x=W/2-pw/2;panel(x,138,pw,310);const pages=journalTab?Math.ceil(27/5):BIOS.length;
  if(journalTab){for(let k=0;k<5;k++){const id=journalPage*5+k;if(id>=27)break;const have=Save.d.letters.includes(id);wrap(`${id+1}. ${have?LETTERS[id]:'··· письмо ещё не найдено ···'}`,x+24,166+k*58,pw-48,18,have?INK:'#9a8f80')}}
  else{const[who,name,bio]=BIOS[journalPage],met=journalPage<4||Save.d.open>=[0,0,0,0,2,5,6][journalPage];
   panel(x+22,162,220,262,'#4b3b73');if(met)portrait(who,x+132,380,2.1);else text('?',x+132,292,110,'#9a8fd0');
   text(met?name:'Кто-то впереди',x+272,190,32,'#ff9a3d','left');wrap(met?bio:'Пройди дальше, чтобы познакомиться.',x+272,240,pw-300,23)}
  button(W/2-190,466,120,54,'‹',()=>journalPage=(journalPage+pages-1)%pages,'#6fa8ff',36);text(`${journalPage+1} / ${pages}`,W/2,494,26);button(W/2+70,466,120,54,'›',()=>journalPage=(journalPage+1)%pages,'#6fa8ff',36)},
 settings(){A.background(ctx,0,300,W,H,time);backBtn();text('Настройки',W/2,42,36,'#ffe98a');
  const rows=[['sfx','Звуки'],['music','Музыка'],['vib','Вибрация'],['big','Крупные кнопки']];
  rows.forEach(([k,n],j)=>button(W/2-190,88+j*68,380,56,`${n}: ${Save.d[k]?'вкл':'выкл'}`,()=>{Save.d[k]=!Save.d[k];Save.save();Snd.sfxOn=Save.d.sfx;Snd.musicOn=Save.d.music},Save.d[k]?'#54c45e':'#9a94b0',24));
  button(W/2-190,372,380,54,'Об игре',()=>go('credits'),'#6fa8ff',24);
  button(W/2-190,440,380,54,confirmReset?'Точно стереть? Нажми ещё':'Сбросить прогресс',()=>{if(!confirmReset){confirmReset=true;return}try{localStorage.removeItem('tosha1')}catch(e){}location.reload()},'#ff6b81',22)},
 credits(){A.background(ctx,2,time*20,W,H,time);backBtn('settings');panel(W/2-300,110,600,320);text('Тоша и украденное солнце',W/2,160,32,'#ff9a3d');
  wrap('Сказка про лисёнка, который боялся темноты и всё равно доставил письмо. Все герои, графика, музыка и звуки созданы специально для этой игры.',W/2-260,220,520,22);
  A.tosha(ctx,W/2-60,405,{t:time,s:1.6,hat:Save.d.hat});A.migalik(ctx,W/2+50,360,time,1.4)},
 play(){Game.draw(ctx,W);hud()},
 pause(){Game.draw(ctx,W);dim();text('Пауза',W/2,100,56,'#ffe98a');
  button(W/2-140,160,280,64,'Дальше',()=>{screen='play';clearInput()},'#54c45e',30);button(W/2-140,240,280,58,'Заново',()=>startLevel(Game.i));
  button(W/2-140,314,280,58,'На карту',()=>go('map'),'#6fa8ff');button(W/2-140,388,135,52,Save.d.sfx?'Звук ✓':'Звук ✗',()=>{Save.d.sfx=Snd.sfxOn=!Save.d.sfx;Save.save()},'#b58bf0',20);
  button(W/2+5,388,135,52,Save.d.music?'Музыка ✓':'Музыка ✗',()=>{Save.d.music=Snd.musicOn=!Save.d.music;Save.save()},'#b58bf0',20)},
 win(){Game.draw(ctx,W);dim();panel(W/2-240,70,480,400);text('Доставлено!',W/2,126,46,'#54c45e');
  for(let s=0;s<3;s++)A.star(ctx,W/2-110+s*110,218-(s===1?16:0),46,result.stars>s?'#ffd23f':'#8d87a8',4,Math.sin(time*3+s)*.1);
  wrap(`Марки: +${result.stamps}     Письма: ${result.letters}/3`,W/2-170,296,400,23);wrap('★ финиш · ★ все письма · ★ без урона',W/2-180,336,400,18,'#7a6f92');
  button(W/2-220,378,135,62,'Карта',()=>go('map'),'#6fa8ff',23);button(W/2-70,378,135,62,'Заново',()=>startLevel(Game.i),'#ffb02e',23);button(W/2+80,378,140,62,'Дальше',()=>Game.i<8?startLevel(Game.i+1):go('map'),'#54c45e',23)},
 lose(){Game.draw(ctx,W);dim();panel(W/2-240,100,480,330,'#4b3b73');text('Ой! Письмо помялось',W/2,160,34,'#ff6b81');A.migalik(ctx,W/2,240,time,2);
  text('«Вставай. За лежание тоже штраф».',W/2,306,20);button(W/2-220,346,210,60,'С флажка',()=>{Game.revive();screen='play';clearInput()},'#54c45e',26);button(W/2+10,346,210,60,'На карту',()=>go('map'),'#6fa8ff',26)},
 choice(){A.background(ctx,2,time*10,W,H,time);A.mole(ctx,W/2,250,time,2.3);text('Что сделает Тоша?',W/2,44,38,'#ffe98a');
  const end=id=>{Save.d.ending=id;Save.save();playScene(id,()=>go(id==='good'?'theend':'win'))};
  button(W/2-390,330,370,110,'',()=>end('good'),'#54c45e');text('Отдать Барону',W/2-205,366,28);text('тёмные очки',W/2-205,404,28);
  button(W/2+20,330,370,110,'',()=>end('hard'),'#ff6b81');text('Забрать солнце',W/2+205,366,28);text('и уйти',W/2+205,404,28)},
 theend(){const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#6ec3ff');g.addColorStop(1,'#ffe3a0');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  A.sunShard(ctx,W/2,150,time*.4,70);for(let x=0;x<W;x+=48)A.tile(ctx,0,x,H-90,true,x);
  A.owl(ctx,W/2-270,H-90,time,1.6);A.tosha(ctx,W/2-90,H-90,{t:time,s:2.3,hat:Save.d.hat});A.migalik(ctx,W/2,H-240,time,1.6);A.mole(ctx,W/2+120,H-90,time,1.5,{happy:true});A.hedgehog(ctx,W/2+290,H-90,time,1.6);
  text('Утро наступило!',W/2,50,52,'#ff9a3d');button(W/2-110,H-72,220,56,'Конец ★',()=>go('title'),'#54c45e')},
 scene(){const s=scene,[who,line]=s.lines[s.i];
  if(s.bg==='play'||s.bg==='pause')Game.draw(ctx,W);else A.background(ctx,Game.L&&s.i>=0&&Save.d.open?Math.floor(Math.min(8,Game.i||0)/3):0,time*12,W,H,time);
  dim(.45);const prev=Math.floor(s.n);s.n=Math.min(line.length,s.n+.7);if(Math.floor(s.n)!==prev&&prev%3===0)Snd.play('talk');
  hits.push({x:0,y:0,w:W,h:H,fn:()=>{if(s.n<line.length){s.n=line.length;return}if(++s.i>=s.lines.length){s.i--;const f=s.then;scene=null;f()}else s.n=0}});
  const pw=Math.min(880,W-40),x=W/2-pw/2;
  if(who!=='n'){portrait(who,x+110,352+Math.sin(time*3)*3,3);panel(x+225,316,240,48,'#ffb02e');text(WHO[who],x+345,341,23)}
  panel(x,362,pw,156);wrap(line.slice(0,Math.floor(s.n)),x+28,398,pw-56,24);
  if(s.n>=line.length)text('▼',x+pw-34,494+Math.sin(time*6)*4,24,'#ffb02e');
  button(W-150,16,132,48,'Пропуск',()=>{const f=s.then;scene=null;f()},'#9a94b0',20)}
};
function portrait(who,x,y,s){if(who==='tosha')A.tosha(ctx,x,y,{t:time,s:s*1.15,hat:Save.d.hat});else if(who==='migalik')A.migalik(ctx,x,y-25*s,time,s);else if(who==='owl')A.owl(ctx,x,y,time,s*.9);
 else if(who==='bublik')A.hedgehog(ctx,x,y,time,s);else if(who==='mole')A.mole(ctx,x,y,time,s*.85);else if(who==='sun')A.sunShard(ctx,x,y-25*s,time*.5,20*s);
 else{ctx.save();ctx.translate(x,y);ctx.scale(s*.55,s*.55);A.boss(ctx,{type:who,x:0,y:0,ground:true,weak:0,hit:0},time);ctx.restore()}}
const dim=(a=.6)=>{ctx.fillStyle=`rgba(16,10,40,${a})`;ctx.fillRect(0,0,W,H)};

// Кнопки управления
function pads(){const r=Save.d.big?62:52;return{left:{x:r+22,y:H-r-18,r},right:{x:r*3+44,y:H-r-18,r},jump:{x:W-r-24,y:H-r-22,r:r+6},flash:{x:W-r*3-52,y:H-r+2,r:r-6}}}
function hud(){const G=Game;
 for(let k=0;k<G.maxHp;k++)A.heart(ctx,34+k*40,34,1.25,k<G.hp);
 A.rr(ctx,18,58,150,16,8);A.fs(ctx,'#3a2f5c',3);if(G.energy>.02){A.rr(ctx,20,60,146*G.energy,12,6);A.fs(ctx,'#ffe14d',0)}
 A.stamp(ctx,W/2-44,32,0);text(String(G.stamps),W/2-20,34,24,'#ffd23f','left');for(let k=0;k<3;k++){ctx.globalAlpha=k<G.got.length?1:.3;A.letter(ctx,W/2+50+k*40,32,0,.8)}ctx.globalAlpha=1;
 button(W-76,14,60,52,'❚❚',()=>{screen='pause';clearInput()},'#6fa8ff',20);
 const b=G.L.boss;if(b&&b.state!=='sleep'&&!b.dead){panel(W/2-110,62,220,34,'#4b3b73');for(let k=0;k<3;k++){A.rr(ctx,W/2-98+k*68,70,60,18,6);A.fs(ctx,k<b.hp?'#ff4d6d':'#2a2244',2)}}
 if(G.toastT>0){ctx.globalAlpha=Math.min(1,G.toastT);panel(W/2-300,102,600,76);wrap(G.toast,W/2-280,126,560,18);ctx.globalAlpha=1}
 const P=pads();for(const[k,q]of Object.entries(P)){const on=k==='flash'?false:inp[k];ctx.globalAlpha=on?.9:.55;A.ell(ctx,q.x,q.y,q.r,q.r,k==='flash'?(G.energy>=(Save.d.up.flash?.34:.5)?'#ffd23f':'#77708f'):'#fff6e4',4);ctx.globalAlpha=1;
  if(k==='left')A.poly(ctx,[q.x-18,q.y,q.x+12,q.y-22,q.x+12,q.y+22],'#4b3b73',0);if(k==='right')A.poly(ctx,[q.x+18,q.y,q.x-12,q.y-22,q.x-12,q.y+22],'#4b3b73',0);
  if(k==='jump'){A.poly(ctx,[q.x,q.y-24,q.x+24,q.y+4,q.x+9,q.y+4,q.x+9,q.y+22,q.x-9,q.y+22,q.x-9,q.y+4,q.x-24,q.y+4],'#4b3b73',0)}if(k==='flash')A.star(ctx,q.x,q.y,24,'#fff',3)}}

// Ввод
const touches=new Map(),keys={};let jumpQ=false,flashQ=false;
function clearInput(){touches.clear();inp.left=inp.right=inp.jump=false;jumpQ=flashQ=false;for(const k in keys)delete keys[k]}
const pos=e=>{const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height}};
function padAt(q){let best=null,bd=1.45;for(const[k,p]of Object.entries(pads())){const d=Math.hypot(q.x-p.x,q.y-p.y)/p.r;if(d<bd){bd=d;best=k}}return best}
function press(k){if(k==='jump')jumpQ=true;if(k==='flash')flashQ=true}
cv.addEventListener('pointerdown',e=>{e.preventDefault();Snd.init();const q=pos(e);let pad=null,hit=null;
 for(let i=hits.length-1;i>=0;i--){const h=hits[i];if(q.x>=h.x&&q.x<=h.x+h.w&&q.y>=h.y&&q.y<=h.y+h.h){hit=h;break}}
 if(!hit&&screen==='play'){pad=padAt(q);press(pad)}
 touches.set(e.pointerId,{pad,hit,q})});
cv.addEventListener('pointermove',e=>{const t=touches.get(e.pointerId);if(!t||screen!=='play'||t.hit)return;const k=padAt(pos(e));if(k!==t.pad){t.pad=k;press(k)}});
const up=e=>{const t=touches.get(e.pointerId);touches.delete(e.pointerId);if(!t||!t.hit||e.type==='pointercancel')return;const q=pos(e),h=t.hit;if(q.x>=h.x&&q.x<=h.x+h.w&&q.y>=h.y&&q.y<=h.y+h.h){Snd.play('click');h.fn()}};
addEventListener('pointerup',up);addEventListener('pointercancel',up);
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{Snd.init();if(e.repeat)return;keys[e.code]=true;if(['Space','ArrowUp','KeyW'].includes(e.code))jumpQ=true;if(['KeyX','KeyF','ShiftLeft'].includes(e.code))flashQ=true;if(e.code==='Escape')window.onBack()});
addEventListener('keyup',e=>delete keys[e.code]);
function readInput(){const has=k=>{for(const t of touches.values())if(t.pad===k)return true;return false};
 inp.left=has('left')||!!(keys.ArrowLeft||keys.KeyA);inp.right=has('right')||!!(keys.ArrowRight||keys.KeyD);
 inp.jump=has('jump')||!!(keys.Space||keys.ArrowUp||keys.KeyW)||jumpQ;inp.jumpHit=jumpQ;inp.flashHit=flashQ;jumpQ=flashQ=false}

// Системная кнопка «назад»: true, если игра обработала её сама
window.onBack=()=>{if(screen==='title')return false;if(screen==='play'){screen='pause';clearInput()}else if(screen==='pause')screen='play';else if(screen==='scene'){const f=scene.then;scene=null;f()}else if(screen==='credits')go('settings');else if(screen!=='choice')go(['win','lose'].includes(screen)?'map':'title');return true};
window.onAppPause=()=>{if(screen==='play')screen='pause';clearInput();if(Snd.ctx)Snd.ctx.suspend()};
window.onAppResume=()=>{if(Snd.ctx)Snd.ctx.resume()};
document.addEventListener('visibilitychange',()=>document.hidden?window.onAppPause():window.onAppResume());

function resize(){DPR=Math.min(2,devicePixelRatio||1);const w=innerWidth,h=innerHeight;cv.width=Math.round(w*DPR);cv.height=Math.round(h*DPR);
 S=Math.min(cv.height/H,cv.width/960);W=cv.width/S}
addEventListener('resize',resize);
let last=0,acc=0;
function frame(ts){requestAnimationFrame(frame);const dt=Math.min(.1,(ts-last)/1000||0);last=ts;time+=dt;acc+=dt;
 while(acc>=DT){acc-=DT;if(screen==='play'){readInput();Game.update();
   if(Game.done&&Game.doneT>.6){if(Game.done==='win')finishLevel();else go('lose')}}}
 const oy=(cv.height-H*S)/2;ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#141028';ctx.fillRect(0,0,cv.width,cv.height);
 ctx.setTransform(S,0,0,S,0,oy);ctx.save();ctx.beginPath();ctx.rect(0,0,W,H);ctx.clip();
 hits=[];screens[screen]();ctx.restore();
 if(fade>0){fade-=dt;ctx.globalAlpha=Math.max(0,fade*4);ctx.fillStyle='#141028';ctx.fillRect(0,0,W,H);ctx.globalAlpha=1}}
Save.load();resize();Snd.music(0);requestAnimationFrame(frame);
