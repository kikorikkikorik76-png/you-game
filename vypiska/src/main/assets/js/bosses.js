'use strict';
// 20 боссов. vul>0 — босс оглушён и беззащитен: прыгай ему на голову.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const sgn=v=>v<0?-1:1;
const shot=(s,o)=>s.pr.push({vx:0,vy:0,g:0,r:11,ttl:5,...o});
const every=(t,p,off=0)=>Math.floor((t+off)/p)!==Math.floor((t+off-DT)/p);
function stun(s,sec){const b=s.b;if(b.vul>0||b.inv>0)return;b.vul=sec;b.vx=0;s.ev.push('boss')}
function hurt(s){if(s.inv>0||s.dead)return;s.hp--;s.inv=1.3;s.vy=-330;s.ev.push('hurt');if(s.hp<=0)s.dead=true}
const follow=(s,v)=>{const b=s.b;if(Math.abs(s.x-b.x)>6){b.dir=sgn(s.x-b.x);b.x=clamp(b.x+b.dir*v*DT,50,910)}};
// разгон от стены к стене; возвращает true в момент удара о стену
function charge(s,speed,wait){const b=s.b;
 if(b.ph===0){b.dir=sgn(s.x-b.x);if(b.st>wait){b.ph=1;b.st=0;b.vx=b.dir*speed}}
 else{b.x+=b.vx*DT;if(b.x<55||b.x>905){b.x=clamp(b.x,55,905);b.ph=0;b.st=0;b.vx=0;return true}}
 return false}

const BOSSES=[
{n:'Санитар Гоша',c:'#7fb56a',coat:'#dfeee8',hint:'Разгоняется от стены к стене. Ослепи его вблизи вспышкой и прыгай на голову.',
 up(L,s,b,lit){charge(s,330,1.3);if(lit&&Math.abs(s.x-b.x)<GLOW_R){stun(s,2.6);b.ph=0;b.st=0}}},
{n:'Медсестра Шприцева',c:'#9bc46e',coat:'#ffd9e4',hint:'Летает и кидает шприцы. Вспышка рядом со шприцем отправляет его обратно.',
 init(b){b.y=200},
 up(L,s,b,lit){if(b.vul>0){b.y=Math.min(FLOOR,b.y+700*DT);return}b.y+=(200+Math.sin(s.t*2)*30-b.y)*.05;b.x=480+Math.sin(s.t*.8)*330;
  if(every(s.t,1.3)){const a=Math.atan2(s.y-22-(b.y-40),s.x-b.x);shot(s,{x:b.x,y:b.y-40,vx:Math.cos(a)*250,vy:Math.sin(a)*250,type:'syringe'})}
  if(lit)for(const p of s.pr)if(near(p.x,p.y,s.x,s.y-22,GLOW_R))p.back=true;
  for(const p of s.pr)if(p.back){const a=Math.atan2(b.y-45-p.y,b.x-p.x);p.vx=Math.cos(a)*620;p.vy=Math.sin(a)*620;if(near(p.x,p.y,b.x,b.y-45,45)){p.ttl=0;stun(s,3.2)}}}},
{n:'Повариха Зина',c:'#8fbf7a',coat:'#fff',hint:'Заведи её под полку с кастрюлями и ткни по полке пальцем.',
 init(b){b.racks=[0,0,0]},
 up(L,s,b){b.racks=b.racks.map(v=>Math.max(0,v-DT));if(b.vul>0)return;follow(s,95);if(every(s.t,2.2))shot(s,{x:b.x,y:b.y-80,vx:(s.x-b.x)*.8,vy:-420,g:900,r:15,type:'pot'})},
 tap(L,s,q){[250,480,710].forEach((x,i)=>{if(near(q.x,q.y,x,110,55)&&s.b.racks[i]<=0){s.b.racks[i]=3;shot(s,{x,y:125,g:1400,r:30,type:'rack',safe:true});s.ev.push('click')}})},
 after(L,s,b){for(const p of s.pr)if(p.type==='rack'&&near(p.x,p.y,b.x,b.y-60,55)){p.ttl=0;stun(s,3)}},
 taps:(L,s)=>[250,480,710].filter((x,i)=>s.b.racks[i]<=0&&Math.abs(s.b.x-x)<55).map(x=>({x,y:110}))},
{n:'Рентгенолог Вадим',c:'#86ab90',coat:'#cfe3ff',hint:'Невидимка. В свете вспышки его видно — и только тогда можно прыгнуть на голову.',
 up(L,s,b){if(s.fl>0)follow(s,35);else follow(s,130);b.hidden=s.fl<=0;b.vul=s.fl>0&&b.inv<=0?s.fl:0},onHit(s,b){b.x=s.x<480?840:120;s.fl=0}},
{n:'Хирург Стрельцов',c:'#99b86a',coat:'#7fd4c8',hint:'Трое близнецов. Настоящий отзывается на свет. Прыгнешь на копию — пожалеешь.',
 init(b){b.real=1;b.xs=[180,480,780]},
 up(L,s,b){const k=Math.floor(s.t/6)+b.hp*2;b.real=(k*2+1)%3;b.x=b.xs[b.real]+Math.sin(s.t*1.5)*40;b.vul=s.fl>0&&b.inv<=0?s.fl:0;
  if(every(s.t,1.6)){const x=b.xs[(Math.floor(s.t/1.6))%3];const a=Math.atan2(s.y-22-420,s.x-x);shot(s,{x,y:410,vx:Math.cos(a)*230,vy:Math.sin(a)*230,type:'scalpel'})}
  if(b.inv<=0)b.xs.forEach((x,i)=>{if(i===b.real)return;const fx=x+Math.sin(s.t*1.5)*40;if(Math.abs(s.x-fx)<40&&s.y>b.y-96)hurt(s)})}},
{n:'Анестезиолог Соня',c:'#8cb08a',coat:'#b9d0ff',hint:'Открой оба вентиля на полках — она наглотается газа и закашляется. Когда внизу газ, стой на полке.',
 init(b){b.v=0},
 up(L,s,b){const ph=s.t%5.5;b.gas=ph>3.6?2:ph>2.8?1:0;if(b.vul>0){b.v=0;b.gas=0;return}follow(s,70);if(b.gas===2&&s.y>FLOOR-30)hurt(s);
  if(s.on&&Math.abs(s.y-340)<2){if(s.x<230)b.v|=1;if(s.x>730)b.v|=2}if(b.v===3){stun(s,4);b.v=0}}},
{n:'Невролог Молотков',c:'#93ad6c',coat:'#e8e2ff',hint:'Бьёт молотком по полу — перепрыгивай волны. После третьего прыжка выдыхается.',
 init(b){b.jumps=0},
 up(L,s,b){if(b.vul>0){b.y=FLOOR;return}if(b.ph===0&&b.st>.9){b.ph=1;b.st=0;b.vy=-760;b.vx=clamp((s.x-b.x)/.85,-380,380)}
  else if(b.ph===1){b.vy+=1800*DT;b.x=clamp(b.x+b.vx*DT,50,910);b.y+=b.vy*DT;if(b.y>=FLOOR){b.y=FLOOR;b.ph=0;b.st=0;b.jumps++;s.ev.push('stomp');
    if(b.jumps%3===0)stun(s,2.8);else for(const d of[-1,1])shot(s,{x:b.x+d*45,y:FLOOR-12,vx:d*240,type:'wave',ttl:3})}}}},
{n:'Психиатр Мирон',c:'#a0b07a',coat:'#d8c6ff',hint:'Гипноз путает стрелки. Вспышка на секунду приводит в себя, а вблизи — оглушает его.',
 invert:s=>s.fl<=0&&s.b.vul<=0,
 up(L,s,b,lit){if(lit&&Math.abs(s.x-b.x)<190)stun(s,2.4);if(b.vul>0)return;follow(s,75);if(every(s.t,2))shot(s,{x:b.x,y:b.y-55,vx:b.dir*170,type:'spiral',r:16})}},
{n:'Окулист Зоркая',c:'#89b46a',coat:'#fff0c4',hint:'Когда она открывает глаза — замри. Вспышка в открытые глаза её ослепляет.',
 up(L,s,b,lit){const ph=s.t%4.4;b.eyes=b.vul>0?0:ph>2.8?2:ph>2.2?1:0;if(b.vul>0)return;if(b.eyes===0)follow(s,80);
  if(b.eyes===2){if(lit){stun(s,3);return}if(ph>3.05&&(Math.abs(s.vx)>30||!s.on))hurt(s)}}},
{n:'Кардиолог Ритм',c:'#9ac08a',coat:'#ffc9c9',hint:'Вспыхивай точно в удар сердца (кольцо сомкнулось). Мимо ритма — он злится.',
 up(L,s,b,lit){const ph=s.t%1.3;b.beat=ph/1.3;if(b.vul>0)return;follow(s,90);if(lit){if(ph<.25||ph>1.05)stun(s,2.8);else{for(const d of[-1,1])shot(s,{x:b.x,y:b.y-30,vx:d*260,type:'heart'});s.cd=1}}}},
{n:'Стоматолог Бормашкин',c:'#8aa57a',coat:'#c8f4ff',hint:'Роет ход и выскакивает под тобой. Отпрыгни и ослепи, пока он наверху.',
 up(L,s,b,lit){if(b.vul>0){b.under=false;return}
  if(b.ph===0){b.under=true;follow(s,210);if(b.st>2){b.ph=1;b.st=0}}
  else if(b.ph===1){b.under=true;if(b.st>.55){b.ph=2;b.st=0;s.ev.push('stomp')}}
  else{b.under=false;if(lit&&Math.abs(s.x-b.x)<GLOW_R)stun(s,2.6);if(b.st>1.5){b.ph=0;b.st=0}}}},
{n:'Педиатр Лада',c:'#97bb6e',coat:'#ffe1a8',hint:'Лопай её мячики пальцем. Пять лопнувших — и она расплачется.',
 init(b){b.pops=0},
 up(L,s,b){if(b.vul>0)return;follow(s,45);if(every(s.t,1.2)&&s.pr.length<4)shot(s,{x:b.x,y:b.y-90,vx:sgn(s.x-b.x)*(130+(Math.floor(s.t)%3)*40),vy:-200,g:700,r:18,type:'ball',ttl:6,bounce:true})},
 tap(L,s,q){for(const p of s.pr)if(p.type==='ball'&&near(q.x,q.y,p.x,p.y,46)){p.ttl=0;s.ev.push('coin');if(++s.b.pops>=5){s.b.pops=0;stun(s,3.5)}break}},
 taps:(L,s)=>s.pr.filter(p=>p.type==='ball').slice(0,2).map(p=>({x:p.x,y:p.y}))},
{n:'Травматолог Костин',c:'#7f9c62',coat:'#c9c9d6',hint:'Свет ему нипочём. Перепрыгни на разгоне — пусть врежется в стену и потеряет каску.',
 up(L,s,b){if(b.vul>0)return;if(charge(s,400,1.1)){stun(s,2.4);s.ev.push('stomp')}}},
{n:'Фармацевт Пилюлькин',c:'#93b57c',coat:'#d6ffd6',hint:'Лови три таблетки того же цвета, что его щит. Чужой цвет горький.',
 init(b){b.got=0;b.col=0},
 up(L,s,b){b.col=(3-b.hp)%3;if(b.vul>0){b.got=0;return}follow(s,50);if(every(s.t,.75)){const k=Math.floor(s.t/.75);shot(s,{x:90+(k*277)%780,y:40,vy:170,type:'pill',col:k%3,safe:true,ttl:4})}
  for(const p of s.pr)if(p.type==='pill'&&near(p.x,p.y,s.x,s.y-22,30)){p.ttl=0;if(p.col===b.col){s.ev.push('coin');if(++b.got>=3){b.got=0;stun(s,3.5)}}else hurt(s)}}},
{n:'Лаборант Пробиркин',c:'#7ec27e',coat:'#eaffb0',hint:'Распадается на четыре капли. Растопчи все — соберётся обратно оглушённым.',
 init(b){b.parts=[]},
 up(L,s,b){if(b.vul>0)return;if(b.ph===0&&b.st>1.4){b.ph=1;b.parts=[0,1,2,3].map(i=>({x:b.x,v:(i<2?-1:1)*(70+i*30)}))}
  if(b.ph===1){for(const p of b.parts){p.x+=p.v*DT;if(p.x<40||p.x>920){p.v=-p.v;p.x=clamp(p.x,40,920)}
     if(Math.abs(s.x-p.x)<30&&s.y>FLOOR-30){if(s.vy>40){p.dead=true;s.vy=-520;s.ev.push('stomp')}else hurt(s)}}
   b.parts=b.parts.filter(p=>!p.dead);b.under=true;if(!b.parts.length){b.ph=0;b.st=0;b.under=false;b.x=480;stun(s,3)}}}},
{n:'Физиотерапевт Искрова',c:'#8db58a',coat:'#b7f0ff',hint:'Замани её в лужу и вспыхни — ударит током. Следи за мигающим полом.',
 up(L,s,b,lit){const ph=s.t%4;b.zapSide=Math.floor(s.t/4)%2;b.zap=ph>3.2?2:ph>2.3?1:0;if(lit&&Math.abs(b.x-480)<90)stun(s,3);if(b.vul>0){b.zap=0;return}follow(s,85);
  if(b.zap===2&&s.y>FLOOR-20&&(s.x<480)===(b.zapSide===0))hurt(s)}},
{n:'Старшая сестра Громова',c:'#85a868',coat:'#f4f4ff',hint:'Толкни каталку пальцем, чтобы она сбила её с ног. Подгадай, когда та не прыгает.',
 init(b){b.gx=60;b.gv=0},
 up(L,s,b){if(b.gv){b.gx+=b.gv*DT;if(b.gx<60||b.gx>900){b.gx=clamp(b.gx,60,900);b.gv=0}}if(b.vul>0){b.y=FLOOR;return}
  follow(s,80);const h=s.t%2.8;b.y=h<.7?FLOOR-Math.sin(h/.7*Math.PI)*110:FLOOR;if(every(s.t,1.9))shot(s,{x:b.x,y:b.y-60,vx:(s.x-b.x)*.9,vy:-300,g:900,type:'bottle'});
  if(b.gv&&Math.abs(b.gx-b.x)<50&&b.y>FLOOR-40){stun(s,3);b.gv=0}},
 tap(L,s,q){const b=s.b;if(!b.gv&&near(q.x,q.y,b.gx,FLOOR-30,75)){b.gv=sgn(b.x-b.gx)*620;s.ev.push('click')}},
 taps:(L,s)=>!s.b.gv&&s.b.vul<=0?[{x:s.b.gx,y:FLOOR-30}]:[]},
{n:'Охранник Семён',c:'#789463',coat:'#5a6da8',hint:'Темно. Зажги светом все три лампы — они его ослепят.',dark:true,
 init(b){b.lamps=[0,0,0];b.tx=480},
 up(L,s,b,lit){b.lamps=b.lamps.map(v=>Math.max(0,v-DT));if(lit){b.tx=s.x;[150,480,810].forEach((x,i)=>{if(Math.abs(s.x-x)<110)b.lamps[i]=14})}
  if(b.vul>0)return;if(Math.abs(b.tx-b.x)>8){b.dir=sgn(b.tx-b.x);b.x+=b.dir*150*DT}else follow(s,60);if(b.lamps.every(v=>v>0)){stun(s,3.5);b.lamps=[0,0,0]}}},
{n:'Зам. главврача Шторм',c:'#8b9f70',coat:'#3f4b66',hint:'С потолка падает плитка — туда, где ты стоял. Пусть упадёт ему на голову.',
 up(L,s,b){if(b.vul>0)return;follow(s,120);if(every(s.t,1.3))shot(s,{x:s.x,y:30,type:'tile',r:24,wait:.8,ttl:3})},
 after(L,s,b){for(const p of s.pr){if(p.type!=='tile')continue;if(p.wait>0){p.wait-=DT;if(p.wait<=0){p.g=1800;p.vy=200}}else if(near(p.x,p.y,b.x,b.y-65,48)){p.ttl=0;stun(s,2.8)}}}},
{n:'Главврач Гробов',c:'#6f9157',coat:'#2e2e44',hint:'Три фазы: сперва ослепи на разгоне, потом отбей шприцы, в конце найди невидимого.',
 up(L,s,b,lit){const k=b.hp>=3?0:b.hp===2?1:3;if(b.last!==k){b.last=k;b.ph=0;b.st=0;b.y=FLOOR;s.pr=[];b.hidden=false;b.vul=0;if(k===1)b.y=200}BOSSES[k].up(L,s,b,lit)},
 onHit(s,b){if(b.hp===1){b.x=s.x<480?840:120;s.fl=0}}}
];

function makeBoss(k){return{ids:[],boss:k,plats:[rect(100,340,160,0),rect(700,340,160,0)],walls:[],drags:[],door:{x:-500,y:FLOOR},key:{x:-500,y:0},startX:120,has:()=>false}}
function newBossState(L){const s=newState(L),d=BOSSES[L.boss];s.hp=3;s.inv=1;s.pr=[];s.b={x:780,y:FLOOR,vx:0,vy:0,dir:-1,hp:3,vul:0,inv:0,ph:0,st:0,dead:0};d.init&&d.init(s.b);return s}
function cloneBoss(s){const c=cloneState(s);c.pr=s.pr.map(p=>({...p}));const b={...s.b};for(const k in b)if(Array.isArray(b[k]))b[k]=b[k].map(v=>typeof v==='object'?{...v}:v);c.b=b;return c}

function bossStep(L,s,i){
 if(s.dead||s.win)return;const d=BOSSES[L.boss],b=s.b;
 if(b.dead){b.dead+=DT;s.t+=DT;if(b.dead>1.8){s.win=true}return}
 const inv=d.invert&&d.invert(s);
 step(L,s,inv?{...i,l:i.r,r:i.l,tap:null}:{...i,tap:null});
 const lit=s.ev.includes('flash');s.inv=Math.max(0,s.inv-DT);b.inv=Math.max(0,b.inv-DT);b.st+=DT;
 if(i.tap&&d.tap)d.tap(L,s,i.tap);
 if(b.vul>0){b.vul-=DT;if(b.vul<=0){b.vul=0;b.ph=0;b.st=0}}
 d.up(L,s,b,lit);
 for(const p of s.pr){p.ttl-=DT;if(p.wait>0){if(!d.after)p.wait-=DT}else{p.vy+=p.g*DT;p.x+=p.vx*DT;p.y+=p.vy*DT}
  if(p.bounce){if(p.y>FLOOR-p.r){p.y=FLOOR-p.r;p.vy=-Math.abs(p.vy)*.95-30}if(p.x<p.r||p.x>RW-p.r)p.vx=-p.vx}
  else if(p.y>FLOOR+20||p.x<-30||p.x>RW+30)p.ttl=0;
  if(!p.safe&&!p.back&&!(p.wait>0)&&near(p.x,p.y,s.x,s.y-22,p.r+13)){p.ttl=0;hurt(s)}}
 d.after&&d.after(L,s,b);
 s.pr=s.pr.filter(p=>p.ttl>0);
 // столкновение с самим боссом
 if(!b.under&&Math.abs(s.x-b.x)<44&&s.y>b.y-92&&s.y-44<b.y){
  const stomp=s.vy>40&&s.y-s.vy*DT<=b.y-60;
  if(stomp&&b.vul>0&&b.inv<=0){b.hp--;b.vul=0;b.inv=1.2;b.ph=0;b.st=0;s.vy=-640;s.vx=s.x<480?260:-260;s.inv=Math.max(s.inv,1);s.ev.push('stomp');d.onHit&&d.onHit(s,b);
   if(b.hp<=0){b.dead=DT;b.hidden=false;s.pr=[];s.ev.push('win')}}
  else if(stomp){s.vy=-520;s.ev.push('spring')}
  else if(b.vul<=0&&b.inv<=0)hurt(s)}
 if(s.dead&&!s.ev.includes('hurt'))s.ev.push('hurt')}
