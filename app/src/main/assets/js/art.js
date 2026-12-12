'use strict';
// Вся графика рисуется кодом: жирный контур, плоские цвета, мультяшные глаза.
const INK='#2a1a3a', TAU=Math.PI*2;
const A={};
A.rr=(c,x,y,w,h,r)=>{c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()};
A.fs=(c,fill,lw=3)=>{c.fillStyle=fill;c.fill();if(lw){c.lineWidth=lw;c.strokeStyle=INK;c.lineJoin='round';c.stroke()}};
A.ell=(c,x,y,rx,ry,fill,lw=3,rot=0)=>{c.beginPath();c.ellipse(x,y,rx,ry,rot,0,TAU);A.fs(c,fill,lw)};
A.poly=(c,p,fill,lw=3)=>{c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();A.fs(c,fill,lw)};
A.eye=(c,x,y,r,look=0,blink=false)=>{if(blink){c.beginPath();c.moveTo(x-r,y);c.quadraticCurveTo(x,y+r*.7,x+r,y);c.lineWidth=2.5;c.strokeStyle=INK;c.stroke();return}
 A.ell(c,x,y,r,r*1.15,'#fff',2);c.fillStyle=INK;c.beginPath();c.arc(x+look*r*.35,y+1,r*.55,0,TAU);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(x+look*r*.35+r*.2,y-r*.25,r*.2,0,TAU);c.fill()};
const blinkAt=(t,o=0)=>((t+o)%3.4)<.13;

// Тоша: лисёнок-почтальон. x,y - точка между лапами
A.tosha=(c,x,y,o={})=>{const t=o.t||0,dir=o.dir||1,run=o.run||0,air=o.air,s=o.s||1;
 c.save();c.translate(x,y);c.scale(dir*s,s);
 const bob=air?0:Math.sin(t*(run?18:3))*(run?2:1), leg=run?Math.sin(t*18)*7:0;
 // хвост
 c.save();c.translate(-12,-16+bob);c.rotate(Math.sin(t*5)*.18+(air?-.4:0));
 c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-16,-22,-40,-12,-32,6);c.bezierCurveTo(-26,16,-8,10,0,4);A.fs(c,'#ff8a2a');
 c.beginPath();c.moveTo(-32,6);c.bezierCurveTo(-36,-3,-31,-10,-25,-10);c.bezierCurveTo(-25,0,-22,5,-20,11);c.bezierCurveTo(-25,13,-30,11,-32,6);A.fs(c,'#fff3e0',2);c.restore();
 // лапы
 A.ell(c,-7+leg*.7,-4-(air?5:0),6,5,'#5a2d1a');A.ell(c,8-leg*.7,-4-(air?2:0),6,5,'#5a2d1a');
 // тело
 A.ell(c,0,-17+bob,14,13,'#ff8a2a');A.ell(c,3,-14+bob,7,9,'#fff3e0',0);
 // сумка почтальона
 c.beginPath();c.moveTo(-10,-28+bob);c.lineTo(9,-12+bob);c.lineWidth=3.5;c.strokeStyle='#7a4a22';c.stroke();
 A.rr(c,3,-17+bob,15,11,3);A.fs(c,'#b9742f',2.5);A.rr(c,3,-17+bob,15,5,2);A.fs(c,'#d0893b',2);
 // голова
 const hy=-39+bob;
 A.poly(c,[-17,hy-6,-19,hy-30,-2,hy-16],'#ff8a2a');A.poly(c,[17,hy-6,21,hy-29,3,hy-17],'#ff8a2a');
 A.poly(c,[-13,hy-11,-15,hy-22,-7,hy-16],'#5a2d1a',0);A.poly(c,[13,hy-11,16,hy-21,8,hy-16],'#5a2d1a',0);
 A.ell(c,1,hy,19,16,'#ff8a2a');
 c.beginPath();c.moveTo(-17,hy+3);c.quadraticCurveTo(-4,hy+2,3,hy+7);c.quadraticCurveTo(10,hy+1,20,hy+2);c.quadraticCurveTo(14,hy+17,2,hy+16);c.quadraticCurveTo(-12,hy+16,-17,hy+3);A.fs(c,'#fff3e0',2);
 if(o.hurt){c.lineWidth=2.5;c.strokeStyle=INK;for(const ex of[-5,11]){c.beginPath();c.moveTo(ex-4,hy-6);c.lineTo(ex+4,hy+1);c.moveTo(ex+4,hy-6);c.lineTo(ex-4,hy+1);c.stroke()}}
 else{A.eye(c,-4,hy-3,5,1,blinkAt(t));A.eye(c,11,hy-3,5,1,blinkAt(t))}
 A.ell(c,12,hy+6,3.5,2.8,INK,0);
 c.beginPath();c.arc(8,hy+9,4,.2,Math.PI-.5);c.lineWidth=2;c.strokeStyle=INK;c.stroke();
 A.hat(c,o.hat,hy);
 c.restore()};
A.hat=(c,id,hy)=>{
 if(id==='cap'){A.ell(c,0,hy-14,15,8,'#2f6fe0');A.rr(c,4,hy-14,19,6,3);A.fs(c,'#1d4fa8',2.5);A.ell(c,3,hy-17,3,3,'#ffd23f',2)}
 if(id==='crown'){A.poly(c,[-11,hy-13,-13,hy-30,-5,hy-21,1,hy-33,7,hy-21,15,hy-30,13,hy-13],'#ffd23f');A.ell(c,1,hy-18,3,3,'#ff4d6d',2)}
 if(id==='shades'){A.rr(c,-12,hy-9,14,10,4);A.fs(c,'#23233a',2);A.rr(c,4,hy-9,14,10,4);A.fs(c,'#23233a',2);c.fillStyle='#8fd4ff';c.fillRect(-9,hy-7,5,2);c.fillRect(7,hy-7,5,2)}
 if(id==='wizard'){A.poly(c,[-17,hy-11,2,hy-48,17,hy-11],'#7b4bd6');A.ell(c,0,hy-12,20,5,'#5d33ad');A.star(c,1,hy-25,5,'#ffe66b',2)}
};
A.star=(c,x,y,r,fill,lw=3,rot=0)=>{const p=[];for(let i=0;i<10;i++){const a=rot-Math.PI/2+i*Math.PI/5,q=i%2?r*.48:r;p.push(x+Math.cos(a)*q,y+Math.sin(a)*q)}A.poly(c,p,fill,lw)};
A.glow=(c,x,y,r,col)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(255,230,120,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()};
// Мигалик: ворчливый светлячок
A.migalik=(c,x,y,t,s=1)=>{c.save();c.translate(x,y);c.scale(s,s);
 A.glow(c,0,5,34+Math.sin(t*4)*4,'rgba(255,236,120,.75)');
 const f=Math.sin(t*40)*.35;A.ell(c,-9,-10,6,10,'#dff6ff',2,-.6+f);A.ell(c,9,-10,6,10,'#dff6ff',2,.6-f);
 A.ell(c,0,7,9,10,'#ffe14d');A.ell(c,0,-4,11,9,'#4b3b63');
 A.eye(c,-4,-5,4,0,blinkAt(t,1));A.eye(c,5,-5,4,0,blinkAt(t,1));
 c.lineWidth=2;c.strokeStyle=INK;c.beginPath();c.moveTo(-9,-12);c.lineTo(-1,-9);c.moveTo(10,-12);c.lineTo(2,-9);c.stroke();c.restore()};
// Бабушка Ух
A.owl=(c,x,y,t,s=1)=>{c.save();c.translate(x,y);c.scale(s,s);
 A.ell(c,0,-30,27,31,'#9a6b4f');A.ell(c,0,-20,17,19,'#e8d0ae',2);
 A.poly(c,[-24,-48,-27,-70,-8,-57],'#9a6b4f');A.poly(c,[24,-48,27,-70,8,-57],'#9a6b4f');
 A.eye(c,-10,-43,9,0,blinkAt(t,2));A.eye(c,10,-43,9,0,blinkAt(t,2));
 c.lineWidth=2.5;c.strokeStyle='#c9a227';c.beginPath();c.arc(-10,-43,12,0,TAU);c.moveTo(22,-43);c.arc(10,-43,12,0,TAU);c.stroke();
 A.poly(c,[-5,-33,5,-33,0,-23],'#ffb02e',2);
 A.ell(c,-25,-24,8,18,'#7d5440',3,.25);A.ell(c,25,-24,8,18,'#7d5440',3,-.25);
 A.ell(c,-10,0,8,4,'#ffb02e',2);A.ell(c,10,0,8,4,'#ffb02e',2);c.restore()};
// Бублик: ёж-торговец
A.hedgehog=(c,x,y,t,s=1)=>{c.save();c.translate(x,y);c.scale(s,s);
 const p=[];for(let i=0;i<=14;i++){const a=Math.PI+i*Math.PI/14,r=i%2?42:30;p.push(Math.cos(a)*r,-18+Math.sin(a)*r)}p.push(28,-4,-28,-4);A.poly(c,p,'#6b4a3a');
 A.ell(c,0,-19,23,20,'#f0c999');A.eye(c,-8,-25,5,0,blinkAt(t,.5));A.eye(c,9,-25,5,0,blinkAt(t,.5));A.ell(c,1,-15,5,4,INK,0);
 c.lineWidth=2;c.strokeStyle=INK;c.beginPath();c.arc(1,-9,6,.3,Math.PI-.3);c.stroke();
 A.rr(c,-18,-4,36,8,4);A.fs(c,'#3aa76d',2);c.restore()};
// Барон Бартоломей Крот
A.mole=(c,x,y,t,s=1,o={})=>{c.save();c.translate(x,y);c.scale(s,s);
 A.ell(c,0,-30,30,31,'#5b4a6b');A.ell(c,0,-18,18,17,'#8a7599',2);
 A.ell(c,-28,-18,10,8,'#f2a6a0',3,.4);A.ell(c,28,-18,10,8,'#f2a6a0',3,-.4);
 A.ell(c,0,-35,11,9,'#f2a6a0');
 if(o.happy){A.rr(c,-21,-52,18,13,5);A.fs(c,'#1c1c30');A.rr(c,3,-52,18,13,5);A.fs(c,'#1c1c30');c.fillStyle='#9fe0ff';c.fillRect(-17,-49,7,3);c.fillRect(7,-49,7,3)}
 else{A.eye(c,-11,-46,6,0,o.blind||blinkAt(t));A.eye(c,11,-46,6,0,o.blind||blinkAt(t));c.lineWidth=4;c.strokeStyle=INK;c.beginPath();c.moveTo(-20,-57);c.lineTo(-4,-51);c.moveTo(20,-57);c.lineTo(4,-51);c.stroke()}
 A.rr(c,-17,-68,34,9,3);A.fs(c,'#23233a');A.rr(c,-11,-88,22,22,3);A.fs(c,'#23233a');c.fillStyle='#e0455e';c.fillRect(-10,-73,20,4);
 A.ell(c,-12,-1,10,5,'#f2a6a0',2);A.ell(c,12,-1,10,5,'#f2a6a0',2);c.restore()};
// Враги: клякса, шипун, мотылёк, скакун
A.enemy=(c,e,t)=>{c.save();c.translate(e.x,e.y);
 const st=e.stun>0;
 if(e.type==='blob'){const q=Math.sin(t*8+e.seed)*.08;c.scale(1+q,1-q);c.beginPath();c.moveTo(-19,0);c.bezierCurveTo(-22,-22,-12,-32,0,-32);c.bezierCurveTo(12,-32,22,-22,19,0);c.quadraticCurveTo(10,-5,6,0);c.quadraticCurveTo(0,-5,-6,0);c.quadraticCurveTo(-10,-5,-19,0);A.fs(c,st?'#b9b2d8':'#6a46b8');A.eye(c,-7,-19,6,e.vx>0?1:-1,st);A.eye(c,8,-19,6,e.vx>0?1:-1,st)}
 else if(e.type==='spike'){const p=[];for(let i=0;i<16;i++){const a=i*TAU/16+(st?0:t*1.5),r=i%2?13:23;p.push(Math.cos(a)*r,-18+Math.sin(a)*r)}A.poly(c,p,st?'#b9b2d8':'#d8415f');A.eye(c,-5,-20,4,0,st);A.eye(c,6,-20,4,0,st)}
 else if(e.type==='moth'){const f=st?0:Math.sin(t*22+e.seed)*.5;A.ell(c,-18,-19,13,9,'#c58be8',3,-.4+f);A.ell(c,18,-19,13,9,'#c58be8',3,.4-f);A.ell(c,0,-15,12,14,st?'#b9b2d8':'#4d3570');A.eye(c,-5,-19,5,0,st);A.eye(c,6,-19,5,0,st);A.poly(c,[-4,-8,-1,-4,1,-8],'#fff',1.5);A.poly(c,[2,-8,4,-4,7,-8],'#fff',1.5)}
 else{const sq=e.ground?1-Math.max(0,.25-e.wait*.5):1.1;c.scale(2-sq,sq);A.ell(c,-13,-4,8,5,'#3f9d55');A.ell(c,13,-4,8,5,'#3f9d55');A.ell(c,0,-16,18,15,st?'#b9b2d8':'#5cc46b');A.eye(c,-8,-29,7,0,st);A.eye(c,8,-29,7,0,st);c.lineWidth=2.5;c.strokeStyle=INK;c.beginPath();c.moveTo(-9,-11);c.quadraticCurveTo(0,-6,9,-11);c.stroke()}
 if(st)for(let i=0;i<3;i++){const a=t*6+i*2.1;A.star(c,Math.cos(a)*18,-40+Math.sin(a)*5,5,'#ffe66b',1.5)}
 c.restore()};
A.boss=(c,b,t)=>{c.save();c.translate(b.x,b.y);if(b.hit>0&&Math.floor(t*14)%2)c.globalAlpha=.45;const d=b.dir||-1;
 if(b.type==='frog'){const air=!b.ground;A.ell(c,-42,-9,22,13,'#3d8a48',4,air?-.6:0);A.ell(c,42,-9,22,13,'#3d8a48',4,air?.6:0);A.ell(c,0,-42,52,42,'#62b957',4);A.ell(c,0,-28,34,25,'#d9ef9c',3);
  A.ell(c,-24,-82,17,17,'#62b957',4);A.ell(c,24,-82,17,17,'#62b957',4);A.eye(c,-24,-84,11,d,b.weak>0);A.eye(c,24,-84,11,d,b.weak>0);
  c.lineWidth=4;c.strokeStyle=INK;c.beginPath();c.moveTo(-34,-52);c.quadraticCurveTo(0,b.weak>0?-64:-38,34,-52);c.stroke();A.poly(c,[-13,-96,-17,-116,-6,-106,0,-120,6,-106,17,-116,13,-96],'#ffd23f')}
 else if(b.type==='spider'){c.lineWidth=2;c.strokeStyle='#e9e6ff';c.beginPath();c.moveTo(0,-70);c.lineTo(0,-700);if(!(b.weak>0))c.stroke();
  c.lineWidth=7;c.strokeStyle=INK;for(const s of[-1,1])for(let i=0;i<4;i++){const w=Math.sin(t*7+i)*5;c.beginPath();c.moveTo(s*26,-40+i*7);c.quadraticCurveTo(s*(58+i*3),-72+i*18+w,s*(66-i*2),-18+i*11+w);c.stroke()}
  A.ell(c,0,-44,40,36,'#7a3d8f',4);A.ell(c,0,-62,14,10,'#f06fa8',2);A.eye(c,-14,-39,10,0,b.weak>0);A.eye(c,14,-39,10,0,b.weak>0);A.eye(c,-27,-55,5,0,b.weak>0);A.eye(c,27,-55,5,0,b.weak>0);
  A.poly(c,[-12,-19,-7,-6,-3,-19],'#fff',2);A.poly(c,[3,-19,7,-6,12,-19],'#fff',2)}
 else{ // бур барона
  c.save();c.scale(d,1);A.poly(c,[44,-60,98,-32,44,-4],'#c9d2dc',4);c.lineWidth=3;c.strokeStyle=INK;for(let i=0;i<4;i++){const o=(t*40+i*13)%52;c.beginPath();c.moveTo(48+o,-57+o*.5);c.lineTo(48+o*.85,-7-o*.42);c.stroke()}
  A.rr(c,-52,-54,100,44,16);A.fs(c,'#d98a2b',4);for(let i=-1;i<=1;i++){A.ell(c,i*34,-10,14,14,'#3a3450',4);A.ell(c,i*34,-10,5,5,'#aaa',2)}c.restore();
  A.mole(c,-6*d,-42,t,.8,{blind:b.weak>0});}
 if(b.weak>0){for(let i=0;i<4;i++){const a=t*5+i*1.57;A.star(c,Math.cos(a)*40,-118+Math.sin(a)*9,8,'#ffe66b',2)}}
 c.restore()};
// Предметы
A.stamp=(c,x,y,t,s=1)=>{c.save();c.translate(x,y);c.scale(s*Math.max(.25,Math.abs(Math.cos(t*3))),s);A.rr(c,-10,-12,20,24,3);A.fs(c,'#ffd23f',2.5);A.star(c,0,0,6,'#ff8a2a',1.5);c.restore()};
A.letter=(c,x,y,t,s=1)=>{c.save();c.translate(x,y+Math.sin(t*3)*4);c.scale(s,s);A.glow(c,0,0,30,'rgba(255,255,255,.5)');A.rr(c,-17,-12,34,24,4);A.fs(c,'#fffaf0');c.beginPath();c.moveTo(-15,-10);c.lineTo(0,3);c.lineTo(15,-10);c.lineWidth=2.5;c.strokeStyle=INK;c.stroke();A.ell(c,0,4,5,5,'#e0455e',2);c.restore()};
A.heart=(c,x,y,s,full=true)=>{c.save();c.translate(x,y);c.scale(s,s);c.beginPath();c.moveTo(0,10);c.bezierCurveTo(-22,-4,-10,-20,0,-8);c.bezierCurveTo(10,-20,22,-4,0,10);A.fs(c,full?'#ff4d6d':'#4a3f66',3);c.restore()};
A.sunShard=(c,x,y,t,r=22)=>{A.glow(c,x,y,r*3,'rgba(255,210,60,.8)');A.star(c,x,y,r,'#ffd23f',3,t);A.eye(c,x-6,y,4,0,blinkAt(t));A.eye(c,x+6,y,4,0,blinkAt(t))};

// Фоны и блоки по главам
A.themes=[
 {sky:['#2b2a6b','#8a5a9c'],far:'#3b3470',near:'#27444f',top:'#63c96a',dirt:'#8a5636',dot:'#6e4129',name:'Шепчущий лес'},
 {sky:['#12213f','#1f5b6b'],far:'#1a3a55',near:'#152b42',top:'#b77be8',dirt:'#3f4a78',dot:'#323a63',name:'Грибные пещеры'},
 {sky:['#3a1638','#c0574f'],far:'#5b2a4a',near:'#3d1f38',top:'#f0b04a',dirt:'#77506a',dot:'#5f3d55',name:'Нора Барона'}];
const hash=n=>{const s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s)};
A.background=(c,th,camX,W,H,t)=>{const T=A.themes[th];const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,T.sky[0]);g.addColorStop(1,T.sky[1]);c.fillStyle=g;c.fillRect(0,0,W,H);
 c.fillStyle='#fff';for(let i=0;i<50;i++){const x=((hash(i)*1700-camX*.04)%(W+40)+W+40)%(W+40),y=hash(i+9)*H*.6;c.globalAlpha=.3+.5*Math.abs(Math.sin(t*1.5+i));c.fillRect(x,y,3,3)}c.globalAlpha=1;
 if(th!==1){A.glow(c,W*.8,90,110,'rgba(220,210,255,.35)');A.ell(c,W*.8,90,34,34,'#e9e4ff',0);c.fillStyle='#cfc8f0';for(const[a,b,r]of[[-10,-8,8],[12,6,6],[-4,14,4]]){c.beginPath();c.arc(W*.8+a,90+b,r,0,TAU);c.fill()}}
 for(const[p,col,base,amp,seed]of[[.2,T.far,H*.72,90,3],[.45,T.near,H*.86,70,11]]){const sp=150,off=camX*p;for(let i=Math.floor(off/sp)-2;i<(off+W)/sp+2;i++){const x=i*sp-off,h=hash(i+seed)*amp;c.fillStyle=col;
   if(th===0){c.beginPath();c.arc(x,base-h,52+hash(i)*30,0,TAU);c.arc(x+55,base-h+25,45,0,TAU);c.fill();c.fillRect(x-9,base-h,18,h+200)}
   else if(th===1){c.fillRect(x-11,base-h-20,22,h+200);c.beginPath();c.ellipse(x,base-h-20,58+hash(i)*24,40,0,Math.PI,TAU);c.fill();c.beginPath();c.moveTo(x+40,0);c.lineTo(x+70,40+h);c.lineTo(x+100,0);c.fill()}
   else{c.beginPath();c.moveTo(x-90,H);c.lineTo(x,base-h-70);c.lineTo(x+90,H);c.fill();c.fillRect(x+60,base-h,30,h+200)}}
   c.fillStyle=col;c.fillRect(0,base+30,W,H)}
 for(let i=0;i<14;i++){const x=((hash(i+40)*1900-camX*.6+Math.sin(t+i)*30)%(W+60)+W+60)%(W+60)-30,y=80+hash(i+50)*(H-160)+Math.sin(t*1.3+i*2)*18;A.glow(c,x,y,9,'rgba(255,240,150,.7)')}};
A.tile=(c,th,x,y,top,tx)=>{const T=A.themes[th];c.fillStyle=T.dirt;c.fillRect(x,y,49,49);c.fillStyle=T.dot;c.beginPath();c.arc(x+12+hash(tx)*10,y+28,5,0,TAU);c.arc(x+34,y+12+hash(tx+3)*24,3.5,0,TAU);c.fill();
 if(top){c.fillStyle=T.top;c.fillRect(x,y,49,12);for(let i=0;i<3;i++){c.beginPath();c.arc(x+8+i*16,y+11,8,0,Math.PI);c.fill()}c.fillStyle=INK;c.fillRect(x,y-1,49,3)}};
