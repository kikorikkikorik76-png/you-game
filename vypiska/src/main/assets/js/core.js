'use strict';
// Мир: одна палата 960x540, пол на высоте 480. Всё детерминировано, чтобы бот мог проверять уровни.
const DT=1/60, RW=960, FLOOR=480, GLOW_R=230;
const rect=(x,y,w,h)=>({x,y,w,h});
const near=(ax,ay,bx,by,r)=>Math.hypot(ax-bx,ay-by)<r;
const touch=(s,x,y,rx=30,ry=40)=>Math.abs(s.x-x)<rx&&Math.abs(s.y-22-y)<ry;

// Расстановки: платформы, ключ, дверь (x, низ двери), старт
const LAYOUTS=[
 {p:[[560,352,200]],key:[670,322],door:[890,480]},
 {p:[[220,352,150],[440,224,150]],key:[510,194],door:[890,480]},
 {p:[[250,352,150],[500,352,120],[700,224,260]],key:[325,322],door:[900,224]},
 {p:[[640,352,150],[420,224,150],[160,224,150]],key:[220,194],door:[890,480],start:380},
 {p:[[270,352,130],[560,352,130]],walls:[[470,300,40,180]],key:[760,450],door:[180,480]},
 {p:[[200,384,130],[400,304,130],[590,224,130],[780,144,180]],key:[650,194],door:[900,144]},
 {p:[[120,352,140],[380,352,140],[640,352,140]],key:[710,322],door:[890,480],start:300},
 {p:[[680,352,280],[380,240,200]],key:[430,210],door:[900,352]},
 {p:[[90,224,170],[330,352,150],[640,330,150]],key:[150,194],door:[890,480],start:400},
 {p:[[330,352,130],[560,256,150]],key:[630,226],door:[890,480]}
];

// Все подвохи. g — группа: из одной группы в уровне не бывает двух.
const G={};
const gim=(id,g,name,hint,o={})=>G[id]={id,g,name,hint,...o};
// ── обзор
gim('dark','view','Отбой','Темно. Ходи на ощупь или свети: импульс освещает всю палату.');
gim('flip','view','Вверх ногами','Палата перевернулась, а кнопки нет. Привыкай.');
gim('mirror','view','Зазеркалье','Картинка отражена: право на экране — это лево.');
gim('ghostme','view','Невидимка','Ты пропадаешь из виду. Импульс проявляет тебя.');
// ── управление
gim('swap','ctrl','Путаница','Стрелки поменялись местами.');
gim('auto','ctrl','Двойной кофеин','Ноги не останавливаются. Выбирай только направление.');
gim('lowg','ctrl','Под капельницей','Всё плавное: прыжки долгие.');
gim('ice','ctrl','Только что помыли','Пол скользкий. Тормози заранее.');
gim('slow','ctrl','Успокоительное','Ты еле ходишь, но прыгаешь как обычно.');
gim('drunk','ctrl','Головокружение','Каждые 4 секунды стрелки меняются местами. Следи за значком.');
// ── ключ
gim('hidkey','key','Ключ-невидимка','Пропуска не видно. Возьми его, пока светишься.',{setup:L=>L.keyGlow=true});
gim('fakes','key','Три пропуска','Настоящий только один — он отзывается на свет. Чужой бьёт током.',{setup:(L,r)=>{const real=[L.key.x,L.key.y];const alts=[[110,450],[800,450],[320,450],[600,450]].filter(a=>Math.abs(a[0]-real[0])>90&&Math.abs(a[0]-L.startX)>90&&Math.abs(a[0]-L.door.x)>90);L.fakes=[alts[r%alts.length],alts[(r+1)%alts.length]].map(([x,y])=>({x,y}))}});
gim('runkey','key','Беглый пропуск','Пропуск убегает, стоит подойти. Замороженный светом не бегает.',{setup:L=>{L.keyRun=[[L.key.x,L.key.y],[L.key.x>480?150:810,450]]}});
gim('ceilkey','key','Под потолком','Не допрыгнуть. А пальцем ткнуть по пропуску?',{setup:L=>{L.keyDrop=L.key.y+0;L.keyCeil=true}});
gim('drawers','key','Тумбочки','Пропуск в одной из тумбочек. Свет покажет отпечатки, палец откроет.',{setup:(L,r)=>{L.drawers=[250,420,590].map(x=>({x,y:450}));L.drawer=r%3}});
gim('pills','key','Курс лечения','Без трёх таблеток дверь не выпустит.',{setup:L=>{const p=L.plats.length?L.plats:[rect(200,480,100,0),rect(500,480,100,0),rect(700,480,100,0)];L.pills=[0,1,2].map(i=>{const q=p[i%p.length];return{x:q.x+24+(i>=p.length?60:0),y:q.y-26}})}});
// ── дверь
gim('code','door','Кодовый замок','Цифры на стене написаны невидимыми чернилами. Посвети и набери их касаниями.',{setup:(L,r)=>L.code=[1+r%9,(r*7+3)%10,(r*3+5)%10]});
gim('invdoor','door','Где выход?','Дверь видна только в свете. Войди, пока горит.',{setup:L=>L.doorGlow=true});
gim('photo','door','Фотодатчики','Подойди к каждому датчику и посвети.',{setup:L=>{const q=L.plats;L.sensors=[{x:110,y:430},{x:q.length?q[0].x+q[0].w/2:400,y:q.length?q[0].y-50:430},{x:720,y:430}]}});
gim('shy','door','Стеснительная дверь','Дверь перепрыгивает на другую стену, когда ты рядом. Ослепи её.',{setup:L=>{L.door={x:890,y:480};L.doorAlt={x:90,y:480}}});
gim('knock','door','Стучите','Вежливые пациенты стучат. Семь раз.',{setup:L=>L.knock=7});
gim('order','door','Порядок процедур','Наступай на кнопки в том порядке, что на плакате.',{setup:(L,r)=>{L.buttons=[300,480,660].map((x,i)=>({x,c:i}));L.order=[[0,1,2],[2,0,1],[1,2,0],[2,1,0],[1,0,2],[0,2,1]][r%6]}});
gim('plate','door','Весы','Дверь открыта, пока на весах что-то тяжёлое. Коробку можно тащить пальцем.',{setup:L=>{L.plate={x:640};L.drags.push({w:56,h:44,x:250,min:40,max:920,to:[640],kind:'box'})}});
gim('timer','door','Капельница','Раствор кончается. Успей выйти.',{setup:L=>L.limit=22});
// ── опасности
gim('saws','haz','Робот-уборщик','Перепрыгни или заморозь его светом.',{setup:L=>L.saw={a:300,b:640}});
gim('laser','haz','Стерилизатор','Луч гаснет на время, когда датчик слепнет от твоего света.',{setup:L=>{L.door={x:890,y:480};L.laser=780}});
gim('mold','haz','Зомби-слизь','Ультрафиолет твоей крови её выжигает. Подойди и посвети.',{setup:L=>{L.door={x:890,y:480};L.mold=rect(770,200,70,280)}});
gim('spikes','haz','Шприцы из пола','Лови момент или посвети: пружины шприцев слипнутся.',{setup:L=>L.spikes=[{x:360,w:70},{x:720,w:60}]});
gim('crumble','haz','Гнилые полки','Полки рушатся под ногами. Не задерживайся.',{setup:L=>L.crumble=true});
gim('belt','haz','Беговая дорожка','Пол едет назад. Жми вперёд.',{setup:L=>L.belt=-120});
// ── конструкция
gim('hidplat','plat','Пустая палата','Полки есть, просто их не видно. Свет делает их твёрдыми.',{setup:L=>L.hidden=true});
gim('gwall','plat','Фальшивая стена','Стена ненастоящая. Свет это докажет.',{setup:L=>{L.door={x:890,y:480};L.gwall=560}});
const tall=(L)=>{L.plats=[rect(660,256,200,0)];L.walls=[];L.key={x:760,y:226};L.door={x:890,y:480};L.startX=80};
gim('gurney','plat','Каталка','Высоковато. Подкати каталку пальцем.',{setup:L=>{tall(L);L.drags.push({w:120,h:96,x:180,min:70,max:890,to:[560,640],kind:'gurney'})}});
gim('cabinet','plat','Шкафчик на цепи','Урони шкафчик пальцем — будет ступенька.',{setup:L=>{tall(L);L.cab={x:520,w:110,h:96}}});
gim('mover','plat','Лифт для белья','Корзина катается сама. Свет её останавливает.',{setup:L=>{tall(L);L.plats=[rect(720,224,200,0)];L.key={x:800,y:194};L.mover={a:180,b:560,y:352,w:130}}});
gim('vent','plat','Вентиляция','Дождись струи пара над решёткой.',{setup:L=>{tall(L);L.plats=[rect(660,200,220,0)];L.key={x:760,y:170};L.vent=540}});
gim('beds','plat','Кнопка прыжка сломана','Прыгать нечем. Зато кровати пружинят.',{setup:L=>{tall(L);L.noJump=true;L.beds=[250,540]}});

function makeLevel(ids,layout,seed=0){
 const d=LAYOUTS[layout%LAYOUTS.length];
 const L={ids,plats:d.p.map(a=>rect(a[0],a[1],a[2],0)),walls:(d.walls||[]).map(a=>rect(...a)),key:{x:d.key[0],y:d.key[1]},door:{x:d.door[0],y:d.door[1]},startX:d.start||60,drags:[]};
 const rank={plat:0,door:1,haz:2,key:3,ctrl:4,view:5};
 [...ids].sort((a,b)=>rank[G[a].g]-rank[G[b].g]).forEach(id=>G[id].setup&&G[id].setup(L,seed));
 if(L.keyDrop!==undefined){let y=FLOOR;for(const p of L.plats)if(L.key.x>p.x&&L.key.x<p.x+p.w)y=Math.min(y,p.y);L.keyFall=y-30}
 // пол выше нигде не бывает, поэтому всё остальное стоит на нём
 L.has=id=>ids.includes(id);
 return L}

function newState(L){return{x:L.startX,y:FLOOR,vx:0,vy:0,dir:1,on:true,coy:0,buf:0,t:0,fl:0,cd:0,key:false,dead:false,win:false,ev:[],
 kx:L.key.x,ky:L.keyCeil?44:L.key.y,fall:false,kcool:0,door2:false,dcool:0,dial:[0,0,0],knocks:0,lit:0,step:0,pressed:-1,
 drag:L.drags.map(d=>d.x),cabY:96,cabFall:false,mold:!!L.mold,pills:0,open:-1,crum:L.plats.map(()=>0),mx:L.mover?L.mover.a:0,md:1}}
const cloneState=s=>({...s,ev:[],dial:s.dial.slice(),drag:s.drag.slice(),crum:s.crum.slice()});

const doorOf=(L,s)=>s.door2?L.doorAlt:L.door;
function doorOpen(L,s){
 if(!s.key)return false;
 if(L.code&&!L.code.every((v,i)=>s.dial[i]===v))return false;
 if(L.sensors&&s.lit!==7)return false;
 if(L.knock&&s.knocks<L.knock)return false;
 if(L.order&&s.step<3)return false;
 if(L.pills&&s.pills!==7)return false;
 if(L.plate&&!L.drags.some((d,i)=>Math.abs(s.drag[i]-L.plate.x)<34))return false;
 return true}
const ventOn=s=>(s.t%2.6)<1.2;
const spikeOn=s=>s.fl<=0&&(s.t%2.4)<1.2;

function solids(L,s){
 const a=[rect(-100,FLOOR,1160,0)];
 L.plats.forEach((p,i)=>{if(L.hidden&&s.fl<=0)return;if(L.crumble&&(s.crum[i]>.6))return;a.push(p)});
 for(const w of L.walls)a.push(rect(w.x,w.y,w.w,0));
 L.drags.forEach((d,i)=>a.push(rect(s.drag[i]-d.w/2,FLOOR-d.h,d.w,0)));
 if(L.cab)a.push(rect(L.cab.x-L.cab.w/2,s.cabY,L.cab.w,0));
 if(L.mover)a.push(rect(s.mx,L.mover.y,L.mover.w,0));
 return a}

// Касание: ключ, тумбочки, замок, дверь, шкафчик
function tapWorld(L,s,q){
 const d=doorOf(L,s);
 if(L.keyCeil&&!s.fall&&!s.key&&near(q.x,q.y,s.kx,s.ky,48)){s.fall=true;s.ev.push('click')}
 if(L.drawers)L.drawers.forEach((w,i)=>{if(near(q.x,q.y,w.x,w.y,44)){s.open=i;s.ev.push(i===L.drawer?'letter':'no')}});
 if(L.code)for(let i=0;i<3;i++)if(near(q.x,q.y,d.x-134+i*36,d.y-112,20)){s.dial[i]=(s.dial[i]+1)%10;s.ev.push('click')}
 if(L.knock&&Math.abs(q.x-d.x)<40&&q.y<d.y&&q.y>d.y-90&&s.knocks<L.knock){s.knocks++;s.ev.push('stomp')}
 if(L.cab&&!s.cabFall&&Math.abs(q.x-L.cab.x)<70&&q.y>s.cabY-20&&q.y<s.cabY+L.cab.h){s.cabFall=true;s.ev.push('click')}}

function step(L,s,i){
 if(s.dead||s.win)return;
 s.t+=DT;s.fl=Math.max(0,s.fl-DT);s.cd=Math.max(0,s.cd-DT);
 if(i.flash&&s.cd<=0){s.fl=3;s.cd=4;s.ev.push('flash');
  if(L.sensors)L.sensors.forEach((q,k)=>{if(near(s.x,s.y-22,q.x,q.y,GLOW_R*.62))s.lit|=1<<k});
  if(s.mold&&Math.abs(s.x-(L.mold.x+35))<GLOW_R){s.mold=false;s.ev.push('stomp')}}
 if(i.tap)tapWorld(L,s,i.tap);
 if(i.drag){const d=L.drags[i.drag.i];s.drag[i.drag.i]=Math.max(d.min,Math.min(d.max,i.drag.x))}
 // управление
 let dir=(i.r?1:0)-(i.l?1:0);
 if(L.has('swap'))dir=-dir;
 if(L.has('drunk')&&Math.floor(s.t/4)%2)dir=-dir;
 if(dir)s.dir=dir;
 if(L.has('auto'))dir=s.dir;
 const speed=L.has('slow')?170:260, acc=(L.has('ice')?520:2200)*DT;
 s.vx+=Math.max(-acc,Math.min(acc,dir*speed-s.vx));
 const low=L.has('lowg'), gr=low?1100:1900, jv=low?580:760;
 s.coy=s.on?.1:Math.max(0,s.coy-DT);s.buf=i.jh?.12:Math.max(0,s.buf-DT);
 if(!L.noJump&&s.buf>0&&s.coy>0){s.vy=-jv;s.coy=0;s.buf=0;s.on=false;s.ev.push('jump')}
 s.vy=Math.min(900,s.vy+gr*DT);
 if(L.mover){const m=L.mover,riding=s.on&&Math.abs(s.y-m.y)<1&&s.x>s.mx-12&&s.x<s.mx+m.w+12;
  if(s.fl<=0){const nx=s.mx+s.md*120*DT;if(nx>m.b||nx<m.a)s.md=-s.md;else{if(riding)s.x+=nx-s.mx;s.mx=nx}}}
 // по X
 const px=s.x;s.x+=s.vx*DT+(L.belt&&s.on&&s.y>=FLOOR?L.belt*DT:0);
 s.x=Math.max(14,Math.min(RW-14,s.x));
 const block=(x,y,w,h)=>{if(s.y>y+2&&s.y-44<y+h&&s.x+13>x&&s.x-13<x+w){if(px+13<=x+1){s.x=x-13;s.vx=0}else if(px-13>=x+w-1){s.x=x+w+13;s.vx=0}}};
 for(const w of L.walls)block(w.x,w.y,w.w,w.h);
 if(L.gwall&&s.fl<=0)block(L.gwall-16,0,32,FLOOR);
 if(s.mold)block(L.mold.x,L.mold.y,L.mold.w,L.mold.h);
 // по Y
 const py=s.y;s.y+=s.vy*DT;s.on=false;
 if(s.vy>=0){const list=solids(L,s);for(const p of list)if(s.x+11>p.x&&s.x-11<p.x+p.w&&py<=p.y+2&&s.y>=p.y){s.y=p.y;s.vy=0;s.on=true}}
 if(L.crumble)L.plats.forEach((p,k)=>{if(s.crum[k]>0){s.crum[k]+=DT;if(s.crum[k]>3.5)s.crum[k]=0}else if(s.on&&Math.abs(s.y-p.y)<1&&s.x+11>p.x&&s.x-11<p.x+p.w)s.crum[k]=DT});
 if(L.beds&&s.on&&s.y>=FLOOR)for(const b of L.beds)if(Math.abs(s.x-b)<50){s.vy=-1050;s.on=false;s.ev.push('spring')}
 if(L.vent&&ventOn(s)&&Math.abs(s.x-L.vent)<40&&s.y>150){s.vy=Math.max(-600,s.vy-4200*DT);s.on=false}
 if(L.cab&&s.cabFall&&s.cabY<FLOOR-L.cab.h)s.cabY=Math.min(FLOOR-L.cab.h,s.cabY+600*DT);
 // ключ
 if(L.keyCeil&&s.fall&&s.ky<L.keyFall)s.ky=Math.min(L.keyFall,s.ky+500*DT);
 if(L.drawers&&s.open===L.drawer&&!s.key){s.key=true;s.ev.push('coin')}
 s.kcool=Math.max(0,s.kcool-DT);
 if(L.keyRun&&!s.key&&s.fl<=0&&s.kcool<=0&&near(s.x,s.y-22,s.kx,s.ky,90)){const[a,b]=L.keyRun,to=s.kx===a[0]?b:a;s.kx=to[0];s.ky=to[1];s.kcool=.5;s.ev.push('jump2')}
 if(!s.key&&!L.drawers&&(!L.keyGlow||s.fl>0)&&touch(s,s.kx,s.ky)){s.key=true;s.ev.push('coin')}
 if(L.fakes&&!s.key)for(const f of L.fakes)if(touch(s,f.x,f.y,24,30))s.dead=true;
 if(L.pills)L.pills.forEach((q,k)=>{if(!(s.pills>>k&1)&&touch(s,q.x,q.y,32,44)){s.pills|=1<<k;s.ev.push('coin')}});
 if(L.order){let on=-1;if(s.on&&s.y>=FLOOR)L.buttons.forEach(b=>{if(Math.abs(s.x-b.x)<28)on=b.c});
  if(on>=0&&on!==s.pressed&&s.step<3){if(on===L.order[s.step]){s.step++;s.ev.push('check')}else{s.step=on===L.order[0]?1:0;s.ev.push('no')}}s.pressed=on}
 // дверь
 s.dcool=Math.max(0,s.dcool-DT);let d=doorOf(L,s);
 if(L.doorAlt&&s.fl<=0&&s.dcool<=0&&near(s.x,s.y,d.x,d.y,120)){s.door2=!s.door2;s.dcool=.8;s.ev.push('jump2');d=doorOf(L,s)}
 if((!L.doorGlow||s.fl>0)&&Math.abs(s.x-d.x)<26&&Math.abs(s.y-d.y)<12&&doorOpen(L,s)){s.win=true;s.ev.push('win')}
 // смерть
 if(L.saw&&s.fl<=0){const sx=sawX(L,s);if(Math.abs(s.x-sx)<32&&s.y>FLOOR-36)s.dead=true}
 if(L.laser&&s.fl<=0&&Math.abs(s.x-L.laser)<16)s.dead=true;
 if(L.spikes&&spikeOn(s)&&s.y>FLOOR-22)for(const q of L.spikes)if(s.x>q.x-q.w/2&&s.x<q.x+q.w/2)s.dead=true;
 if(L.limit&&s.t>L.limit+(L.has('slow')?10:0))s.dead=true;
 if(s.dead)s.ev.push('hurt')}
const sawX=(L,s)=>L.saw.a+(L.saw.b-L.saw.a)*(1-Math.cos(s.t*1.6))/2;

// ── Порядок уровней: сначала каждый подвох по отдельности, потом пары и тройки
const ORDER=['code','hidplat','saws','hidkey','gurney','swap','dark','knock','spikes','cabinet','fakes','invdoor','ice','laser','beds','photo','flip','mover','runkey','mold','order','lowg','vent','ceilkey','timer','mirror','gwall','pills','plate','auto','crumble','drawers','shy','slow','belt','ghostme','drunk'];
const BANNED=[['auto','knock'],['auto','order'],['auto','vent'],['auto','mover'],['auto','spikes'],['auto','crumble'],['auto','laser'],['auto','saws'],['auto','timer'],['auto','shy'],['auto','fakes'],['ice','fakes'],['beds','order'],['beds','crumble'],['beds','plate'],['beds','spikes'],['gurney','plate'],['mover','belt']];
const banned=(a,b)=>BANNED.some(([x,y])=>(x===a&&y===b)||(x===b&&y===a));
const PLAN=(()=>{
 let seed=20261212;const rnd=n=>{seed=(seed*1103515245+12345)%2147483648;return Math.floor(seed/2147483648*n)};
 const plan=[],used=new Set(),count={};ORDER.forEach(id=>count[id]=0);
 const fits=(set,id)=>set.every(o=>o!==id&&G[o].g!==G[id].g&&!banned(o,id));
 while(plan.length<180){const n=plan.length;
  if(n<ORDER.length){plan.push({ids:[ORDER[n]],layout:n%10,seed:n});count[ORDER[n]]++;continue}
  const size=n<130?2:3;let set=null;
  for(let k=0;k<200&&!set;k++){const c=[];const pool=ORDER.slice().sort((a,b)=>count[a]-count[b]);
   c.push(pool[rnd(k<20?8:pool.length)]);
   for(let j=0;j<60&&c.length<size;j++){const id=ORDER[rnd(ORDER.length)];if(fits(c,id))c.push(id)}
   if(c.length===size&&!used.has(c.slice().sort().join()))set=c}
  used.add(set.slice().sort().join());set.forEach(id=>count[id]++);
  plan.push({ids:set,layout:rnd(10),seed:n})}
 return plan})();
// Уровень номер n (0..199): каждый десятый — босс
const isBoss=n=>n%10===9;
const planIndex=n=>n-Math.floor(n/10);
const levelDef=n=>PLAN[planIndex(n)];
const WARDS=['Палата №13','Инфекционное','Приёмный покой','Столовая','Рентген','Хирургия','Сон-час','Неврология','Психотделение','Глазное','Кардиология','Стоматология','Детское','Травматология','Аптека','Лаборатория','Физиотерапия','Сестринская','Охрана','Кабинет главврача'];
