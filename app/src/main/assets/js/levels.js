'use strict';
// Уровень: сетка тайлов 48px, 12 строк. 0 пусто, 1 земля, 2 платформа, 3 шипы, 4 призрачная платформа
const TS=48, ROWS=12;
function makeLevel(i){
 const L={i,ch:Math.floor(i/3),g:[],coins:[],letters:[],enemies:[],springs:[],movers:[],checks:[],boss:null,w:0,goal:0,start:{x:96,y:9*TS}};
 let x=0; // текущая колонка
 const col=()=>{const c=new Array(ROWS).fill(0);L.g.push(c);return c};
 const set=(cx,cy,v)=>{while(L.g.length<=cx)col();L.g[cx][cy]=v};
 const ground=(n,h=9)=>{for(let k=0;k<n;k++){for(let y=h;y<ROWS;y++)set(x+k,y,1)}x+=n};
 const gap=n=>{for(let k=0;k<n;k++)set(x+k,0,0);x+=n};
 const plat=(dx,y,n,v=2)=>{for(let k=0;k<n;k++)set(x+dx+k,y,v)};
 const coin=(dx,y,n=1,arc=0)=>{for(let k=0;k<n;k++)L.coins.push({x:(x+dx+k)*TS+24,y:y*TS+24-(n>1?Math.sin(k/(n-1)*Math.PI)*arc:0)})};
 const letter=(dx,y)=>L.letters.push({x:(x+dx)*TS+24,y:y*TS+24,id:i*3+L.letters.length});
 const en=(type,dx,y=9)=>L.enemies.push({type,x:(x+dx)*TS+24,y:y*TS});
 const spikes=(dx,n,h=9)=>{for(let k=0;k<n;k++)set(x+dx+k,h-1,3)};
 const spring=(dx,h=9)=>L.springs.push({x:(x+dx)*TS+24,y:h*TS});
 const mover=(dx,y,n,mx,my,sp=1)=>L.movers.push({x0:(x+dx)*TS,y0:y*TS,w:n*TS,mx:mx*TS,my:my*TS,sp});
 const check=(dx,h=9)=>L.checks.push({x:(x+dx)*TS+24,y:h*TS});
 const P={ground,gap,plat,coin,letter,en,spikes,spring,mover,check,at:()=>x};
 LEVELS[i](P);
 if(i%3===2){ // арена босса
  check(1);ground(4);const a0=x;ground(19);
  plat(-17,6,3);plat(-6,6,3);
  L.boss={type:['frog','spider','drill'][L.ch],x:(x-6)*TS,y:9*TS,a0:a0*TS,a1:x*TS};
  for(let y=0;y<9;y++)set(x,y,1);for(let y=0;y<ROWS;y++)set(x,y,1);x++;ground(3);L.goal=0;
 }else{ground(6);L.goal=(x-3)*TS}
 L.w=L.g.length*TS;return L}

const LEVELS=[
// ── Шепчущий лес ──
p=>{p.ground(10);p.coin(-5,7,4);p.plat(-2,7,2);p.coin(-2,6,2);p.ground(8);p.en('blob',-3);p.gap(2);p.coin(-2,6,2);p.ground(7);p.plat(-5,6,3);p.coin(-5,5,3);p.letter(-4,3);p.plat(-2,4,1);
 p.ground(9,8);p.en('blob',-4,8);p.coin(-7,6,4,30);p.gap(3);p.coin(-3,6,3,40);p.ground(6);p.check(-4);p.ground(9);p.spikes(-6,2);p.coin(-7,6,4,50);p.ground(6,8);p.ground(6,7);p.en('blob',-2,7);p.letter(-4,4);
 p.ground(5);p.gap(3);p.ground(10);p.en('blob',-7);p.en('blob',-3);p.coin(-8,7,6);p.spring(-2);p.ground(6);p.plat(-5,3,4);p.coin(-5,2,4);p.letter(-2,2);p.ground(6)},
p=>{p.ground(10);p.plat(-4,6,3,4);p.coin(-4,5,3);p.ground(6);p.en('blob',-3);p.gap(6);p.plat(-5,8,4,4);p.coin(-4,6,3,30);p.ground(8);p.en('hop',-4);p.plat(-7,5,3,4);p.letter(-6,4);
 p.ground(8,8);p.spikes(-4,2,8);p.coin(-5,5,4,40);p.gap(3);p.ground(6);p.check(-3);p.ground(7);p.en('moth',-3,7);p.plat(-2,6,2);p.gap(8);p.mover(-7,8,3,3,0,1.2);p.coin(-6,6,4,40);
 p.ground(9);p.en('blob',-6);p.en('hop',-2);p.ground(5,7);p.plat(-2,4,3,4);p.letter(-1,3);p.coin(-2,3,3);p.ground(8);p.spikes(-5,2);p.gap(4);p.plat(-3,7,2,4);p.ground(9);p.en('moth',-6,6);p.coin(-7,7,5);p.plat(-4,6,2);p.letter(-4,3);p.plat(-2,4,1,4);p.ground(5)},
p=>{p.ground(10);p.coin(-6,7,5);p.ground(8);p.en('blob',-4);p.letter(-6,6);p.gap(3);p.coin(-3,6,3,40);p.ground(8);p.en('hop',-3);p.letter(-2,6);p.plat(-6,6,2);p.coin(-6,5,2);p.gap(3);p.ground(7);p.coin(-5,7,4);p.letter(-4,5)},
// ── Грибные пещеры (есть двойной прыжок) ──
p=>{p.ground(10);p.en('blob',-3);p.gap(5);p.coin(-4,6,4,50);p.ground(6);p.ground(4,6);p.coin(-3,4,3);p.ground(8,9);p.en('moth',-4,6);p.letter(-4,4);p.spring(-2);p.plat(1,3,3);p.coin(1,2,3);
 p.ground(7);p.gap(6);p.plat(-4,7,2);p.coin(-4,5,2);p.ground(7);p.check(-4);p.ground(10);p.spikes(-7,4);p.coin(-7,5,4,40);p.en('hop',-2);p.gap(9);p.mover(-8,8,3,4,0,1);p.letter(-4,5);p.ground(6);p.en('blob',-2);
 p.ground(4,7);p.ground(4,5);p.letter(-2,2);p.gap(5);p.coin(-4,4,4,30);p.ground(8);p.en('spike',-4);p.coin(-6,6,4,40)},
p=>{p.ground(10);p.en('spike',-3);p.gap(4);p.plat(-3,7,2,4);p.ground(9);p.en('spike',-5);p.en('moth',-1,6);p.coin(-7,6,5,30);p.gap(10);p.plat(-9,8,3,4);p.plat(-4,7,3,4);p.coin(-8,6,2);p.coin(-3,5,2);p.letter(-5,3);
 p.ground(7);p.check(-4);p.plat(-1,6,2);p.ground(3);p.plat(-2,4,2);p.gap(8);p.mover(-5,7,2,0,2,1.3);p.coin(-5,4,2);p.ground(9);p.en('hop',-6);p.en('spike',-2);p.plat(-8,5,3,4);p.letter(-7,4);
 p.ground(8);p.spikes(-6,5);p.plat(-7,6,3,4);p.coin(-6,4,4);p.ground(4);p.spring(-2);p.ground(8,6);p.coin(-6,4,5);p.plat(-3,3,3,4);p.letter(-2,2);p.gap(5);p.ground(8);p.en('spike',-4)},
p=>{p.ground(10);p.coin(-6,7,5);p.ground(8);p.en('spike',-4);p.letter(-4,5);p.gap(5);p.coin(-4,5,4,40);p.ground(8);p.en('moth',-4,6);p.letter(-2,6);p.gap(4);p.ground(7);p.coin(-5,7,4);p.letter(-3,5)},
// ── Нора Барона ──
p=>{p.ground(9);p.en('hop',-2);p.gap(4);p.ground(6);p.spikes(-3,2);p.coin(-4,6,4,40);p.gap(6);p.mover(-5,8,2,0,-3,1.1);p.ground(8);p.en('spike',-4);p.letter(-2,4);p.plat(-4,6,2);
 p.ground(8,7);p.en('blob',-5,7);p.en('blob',-2,7);p.gap(7);p.plat(-5,7,3,4);p.coin(-5,5,3);p.ground(8);p.check(-5);p.ground(12);p.spikes(-9,7);p.plat(-10,6,3,4);p.plat(-5,6,3,4);p.coin(-9,4,8);p.letter(-4,3);
 p.ground(7);p.en('moth',-4,6);p.gap(9);p.mover(-8,8,2,5,0,1.4);p.coin(-7,6,6,30);p.ground(6);p.spring(-3);p.plat(0,3,3);p.letter(1,2);p.ground(8);p.en('spike',-4)},
p=>{p.ground(9);p.spikes(-3,2);p.gap(5);p.ground(5,8);p.gap(5);p.ground(5,7);p.en('moth',-2,5);p.gap(5);p.coin(-4,4,4,30);p.ground(7);p.letter(-4,6);p.check(-3);p.ground(10);p.en('spike',-7);p.en('hop',-3);p.plat(-5,5,2);p.letter(-5,3);
 p.gap(11);p.plat(-10,8,2,4);p.plat(-6,7,2,4);p.plat(-2,8,2,4);p.coin(-10,6,2);p.coin(-6,5,2);p.coin(-2,6,2);p.ground(8);p.check(-5);p.ground(10);p.spikes(-8,3);p.spikes(-3,2);p.coin(-9,5,8,20);
 p.ground(5);p.spring(-2);p.ground(6,5);p.coin(-5,3,4);p.gap(6);p.mover(-4,6,2,0,2,1.5);p.letter(-3,3);p.ground(9);p.en('spike',-6);p.en('blob',-2)},
p=>{p.ground(10);p.coin(-6,7,5);p.ground(7);p.en('spike',-3);p.letter(-4,5);p.gap(5);p.plat(-4,7,2,4);p.ground(8);p.en('hop',-4);p.letter(-2,6);p.gap(5);p.coin(-4,5,4,40);p.ground(9);p.en('moth',-5,6);p.letter(-3,5)}
];
const LEVEL_NAMES=['Первая доставка','Призрачная тропа','Царское болото','Спуск к грибам','Хрустальные шляпки','Паутинная гостиная','Кротовые ходы','Шестерёнки','Бурозавр'];
