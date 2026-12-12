'use strict';
const D={};
const box=(c,x,y,w,h,col,r=8,lw=3)=>{A.rr(c,x,y,w,h,Math.min(r,w/2,h/2));A.fs(c,col,lw)};
function text(c,s,x,y,size,color='#fff',align='center',stroke=true){c.font=`900 ${size}px Nunito,"Comic Sans MS",system-ui,sans-serif`;c.textAlign=align;c.textBaseline='middle';
 if(stroke){c.lineWidth=Math.max(3,size/6);c.strokeStyle=INK;c.lineJoin='round';c.strokeText(s,x,y)}c.fillStyle=color;c.fillText(s,x,y)}

// Пациент №13
D.hero=(c,x,y,t,o={})=>{c.save();c.translate(x,y);c.scale((o.dir||1)*(o.s||1),o.s||1);
 const leg=o.run?Math.sin(t*18)*7:0,bob=o.run?Math.sin(t*36):Math.sin(t*3);
 if(o.glow>0)A.glow(c,0,-28,62+Math.sin(t*20)*5,'rgba(140,255,235,.9)');
 box(c,-10+leg*.7,-12,9,12,'#ffd3ae',4,2.5);box(c,2-leg*.7,-12,9,12,'#ffd3ae',4,2.5);
 A.ell(c,-4+leg*.7,-2,8,4,'#ff8fab',2.5);A.ell(c,8-leg*.7,-2,8,4,'#ff8fab',2.5);
 A.poly(c,[-11,-30+bob,11,-30+bob,15,-9,-15,-9],'#9fd8ff');
 for(const[a,b]of[[-7,-22],[4,-17],[-3,-13],[8,-24]]){c.fillStyle='#fff';c.beginPath();c.arc(a,b+bob,1.8,0,TAU);c.fill()}
 box(c,-16,-28+bob,7,15,'#ffd3ae',4,2.5);box(c,-16,-19+bob,7,5,'#fff',2,2);
 const hy=-42+bob;A.ell(c,0,hy,17,16,o.hurt?'#ffb0a0':'#ffd3ae');
 A.poly(c,[-18,hy-4,-17,hy-17,-9,hy-13,-6,hy-23,2,hy-16,10,hy-22,12,hy-13,19,hy-12,15,hy-5,6,hy-10,-6,hy-9],'#6b3f2a');
 A.eye(c,-2,hy,5,1,blinkAt(t));A.eye(c,10,hy,5,1,blinkAt(t));
 c.lineWidth=2;c.strokeStyle=INK;c.beginPath();c.arc(5,hy+7,4,.2,Math.PI-.2);c.stroke();
 c.restore()};

// Зомби-персонал. cured — уже вылеченный
D.zombie=(c,k,x,y,t,o={})=>{const d=BOSSES[k];c.save();c.translate(x,y);c.scale((o.dir||-1)*(o.s||1),o.s||1);
 const skin=o.cured?'#ffd3ae':d.c,w=Math.sin(t*5)*3,big=k===12||k===19?1.12:1;c.scale(big,big);
 box(c,-20,-18,14,18,'#4a5a78',5);box(c,7,-18,14,18,'#4a5a78',5);
 A.poly(c,[-28,-58,28,-58,32,-14,-32,-14],d.coat);c.lineWidth=2.5;c.strokeStyle=INK;c.beginPath();c.moveTo(0,-56);c.lineTo(0,-16);c.stroke();
 if(!o.cured){box(c,10,-52+w,34,11,skin,5);box(c,4,-40-w,36,11,skin,5)}else{box(c,-36,-56,11,30,skin,5);box(c,26,-56,11,30,skin,5)}
 const hy=-76;A.ell(c,0,hy,26,24,skin);
 if(o.cured){A.eye(c,-8,hy-3,7,0,blinkAt(t));A.eye(c,11,hy-3,7,0,blinkAt(t));c.beginPath();c.arc(3,hy+8,9,.15,Math.PI-.15);c.lineWidth=3;c.stroke()}
 else{if(o.stun){c.lineWidth=3;for(const ex of[-8,11]){c.beginPath();c.moveTo(ex-6,hy-9);c.lineTo(ex+6,hy+2);c.moveTo(ex+6,hy-9);c.lineTo(ex-6,hy+2);c.stroke()}}
  else{A.ell(c,-8,hy-3,9,10,'#fff8a8',2);A.ell(c,12,hy-3,6,7,'#fff8a8',2);A.ell(c,-6,hy-2,3,3,'#c02020',0);A.ell(c,13,hy-2,2,2,'#c02020',0)}
  box(c,-10,hy+9,24,9,'#3a1620',4,2);c.fillStyle='#fff';c.fillRect(-6,hy+10,5,4);c.fillRect(5,hy+10,5,4);
  c.beginPath();c.moveTo(-18,hy-16);c.lineTo(-10,hy-12);c.moveTo(-15,hy-17);c.lineTo(-14,hy-11);c.lineWidth=2;c.stroke()}
 // приметы каждого
 const cap=(col)=>{box(c,-18,hy-36,36,17,col,5);box(c,-3,hy-33,6,11,'#e5484d',1,0);box(c,-6,hy-30,12,5,'#e5484d',1,0)};
 switch(k){
  case 0:box(c,-22,hy-27,44,9,'#3aa0a0');break;
  case 1:case 17:cap('#fff');if(k===17)A.ell(c,0,hy-40,8,8,'#6b4a3a');break;
  case 2:A.ell(c,0,hy-42,20,14,'#fff');box(c,-16,hy-34,32,14,'#fff');break;
  case 3:box(c,-19,hy-10,44,12,'#2a2a44',5);break;
  case 4:box(c,-22,hy-30,44,13,'#2fa58f');box(c,-14,hy+4,32,16,'#bfeee6',6);break;
  case 5:A.ell(c,0,hy-24,22,10,'#8fa8ff');box(c,8,hy-32,10,10,'#fff',5);break;
  case 6:A.poly(c,[-16,hy-20,-24,hy-34,-6,hy-27,0,hy-40,8,hy-27,24,hy-34,16,hy-20],'#d8d8e0');box(c,26,-60,8,30,'#9a6b4f');box(c,18,-70,24,14,'#888');break;
  case 7:for(const ex of[-8,12]){c.beginPath();c.arc(ex,hy-3,12,0,TAU);c.lineWidth=3;c.stroke()}A.ell(c,0,hy-24,20,8,'#777');break;
  case 8:for(const ex of[-8,12]){box(c,ex-11,hy-13,22,19,'rgba(180,230,255,.35)',6)}A.ell(c,-4,hy-28,18,10,'#c0508a');break;
  case 9:cap('#ffd0d8');break;
  case 10:box(c,-22,hy-28,44,9,'#bbb');A.ell(c,4,hy-27,9,9,'#eef');break;
  case 11:for(const s of[-1,1])A.ell(c,s*25,hy-14,9,12,'#e8953a');A.ell(c,3,hy+2,6,6,'#e5484d',2);break;
  case 12:if(!o.stun){A.poly(c,[-28,hy-8,-24,hy-30,0,hy-38,24,hy-30,28,hy-8,18,hy-18,-18,hy-18],'#c9a227')}break;
  case 13:box(c,-20,hy-34,40,13,'#3aa76d');break;
  case 14:box(c,26,-70,16,30,'rgba(180,255,120,.85)');box(c,-18,hy-12,42,10,'#666',5);break;
  case 15:A.poly(c,[-10,hy-20,0,hy-44,2,hy-30,14,hy-46,10,hy-22],'#ffe14d');break;
  case 16:cap('#f4f4ff');break;
  case 18:box(c,-24,hy-34,48,16,'#2c3a66');box(c,-28,hy-22,56,6,'#1c2442',3);A.ell(c,0,hy-28,5,5,'#ffd23f',2);break;
  case 19:box(c,-18,hy-32,36,12,'#2e2e44');A.ell(c,0,hy-25,6,6,'#cfd8e8',2);break;
  case 20:break;
 }
 c.restore()};

D.room=(c,ward,t,dark)=>{const hue=[175,95,205,35,250,185,230,265,300,195,350,170,45,215,140,90,190,330,225,0][ward];
 const g=c.createLinearGradient(0,0,0,FLOOR);g.addColorStop(0,`hsl(${hue},30%,58%)`);g.addColorStop(1,`hsl(${hue},32%,70%)`);c.fillStyle=g;c.fillRect(-700,-10,2400,FLOOR+10);
 c.fillStyle=`hsl(${hue},28%,48%)`;c.fillRect(-700,350,2400,130);c.fillStyle='rgba(255,255,255,.14)';for(let x=-672;x<1700;x+=96)c.fillRect(x,0,4,350);c.fillRect(-700,344,2400,10);
 // окно в ночь, плакат, часы
 box(c,70,60,150,110,'#1d2a55',10,5);A.ell(c,180,92,18,18,'#f0ecff',0);c.fillStyle='#fff';for(let i=0;i<8;i++)c.fillRect(85+(i*53)%120,72+(i*31)%85,3,3);c.fillStyle=INK;c.fillRect(143,60,5,110);c.fillRect(70,113,150,5);
 box(c,800,56,100,70,'#fff',8);box(c,842,66,16,50,'#e5484d',2,0);box(c,825,83,50,16,'#e5484d',2,0);
 A.ell(c,330,70,28,28,'#fff');c.lineWidth=3;c.strokeStyle=INK;c.beginPath();c.moveTo(330,50);c.lineTo(330,70);c.lineTo(330+Math.cos(t)*14,70+Math.sin(t)*14);c.stroke();
 if(!D.menu)text(c,WARDS[ward],480,30,22,'#fff');
 // пол
 c.fillStyle=`hsl(${hue},18%,38%)`;c.fillRect(-700,FLOOR,2400,200);c.fillStyle=`hsl(${hue},18%,44%)`;for(let x=-720;x<1700;x+=80){c.fillRect(x,FLOOR+6,40,62);c.fillRect(x+40,FLOOR+68,40,80)}c.fillStyle=INK;c.fillRect(-700,FLOOR-2,2400,5)};

D.shelf=(c,p,al=1)=>{c.globalAlpha=al;box(c,p.x,p.y,p.w,18,'#e9eef5',7);box(c,p.x+12,p.y+16,9,14,'#98a4b8',2,2);box(c,p.x+p.w-21,p.y+16,9,14,'#98a4b8',2,2);c.globalAlpha=1};
D.card=(c,x,y,t,al=1)=>{c.globalAlpha=al;c.save();c.translate(x,y+Math.sin(t*3)*3);A.glow(c,0,0,30,'rgba(255,240,150,.65)');box(c,-17,-12,34,24,'#ffd23f',5);box(c,-12,-7,11,13,'#fff',2,2);c.fillStyle=INK;c.fillRect(3,-5,10,3);c.fillRect(3,2,10,3);c.restore();c.globalAlpha=1};
D.door=(c,x,y,open,al,t)=>{c.globalAlpha=al;box(c,x-34,y-94,68,94,'#7a5a46',8,4);box(c,x-26,y-86,52,86,open?'#fff6a8':'#b7855f',5);
 if(open)A.glow(c,x,y-44,70,'rgba(255,245,160,.7)');else{A.ell(c,x+15,y-40,5,5,'#ffd23f',2);box(c,x-16,y-76,32,24,'#bfe3ff',5,2)}
 box(c,x-30,y-118,60,20,open?'#3aa76d':'#a3343c',5);text(c,'ВЫХОД',x,y-108,13,'#fff','center',false);c.globalAlpha=1};

D.world=(c,L,s,ward,t)=>{const lit=s.fl>0;D.room(c,ward,t);
 const d=doorOf(L,s),shelves=L.hidden?(lit?1:.07):1;
 if(L.code){for(let i=0;i<3;i++){box(c,d.x-150+i*36,d.y-130,32,38,'#23314a',6);text(c,String(s.dial[i]),d.x-134+i*36,d.y-111,24,'#7dffb0','center',false)}
  if(lit){A.glow(c,480,150,110,'rgba(150,255,235,.6)');text(c,L.code.join('  '),480,150,54,'#b8fff0')}}
 if(L.order){box(c,390,90,180,72,'#fff6e4',10);text(c,'ПОРЯДОК:',480,106,15,INK,'center',false);L.order.forEach((v,i)=>A.ell(c,430+i*50,138,15,15,['#ff5470','#54c45e','#6fa8ff'][v]));
  L.buttons.forEach(b=>{const done=L.order.indexOf(b.c)<s.step;box(c,b.x-28,FLOOR-(done?5:10),56,done?5:10,['#ff5470','#54c45e','#6fa8ff'][b.c],4)})}
 if(L.knock){box(c,d.x-48,d.y-150,96,26,'#fff6e4',7);text(c,'СТУЧИТЕ '+s.knocks+'/7',d.x,d.y-137,14,INK,'center',false)}
 D.door(c,d.x,d.y,doorOpen(L,s),L.doorGlow?(lit?1:.04):1,t);
 if(L.vent){box(c,L.vent-36,FLOOR-7,72,9,'#6a7488',3);if(ventOn(s))for(let i=0;i<9;i++){const k=(t*2+i/9)%1;c.globalAlpha=1-k;A.ell(c,L.vent+Math.sin(i*7+t*9)*14,FLOOR-10-k*330,8+k*10,8+k*10,'#fff',0)}c.globalAlpha=1}
 L.plats.forEach((p,i)=>{if(L.crumble&&s.crum[i]>.6)return;const sh=L.crumble&&s.crum[i]>0?Math.sin(t*60)*3:0;D.shelf(c,{x:p.x+sh,y:p.y,w:p.w},shelves);if(L.crumble){c.strokeStyle=INK;c.lineWidth=2;c.beginPath();c.moveTo(p.x+p.w/2-10,p.y+2);c.lineTo(p.x+p.w/2,p.y+9);c.lineTo(p.x+p.w/2-5,p.y+16);c.stroke()}});
 for(const w of L.walls)box(c,w.x,w.y,w.w,w.h,'#98a4b8',6);
 if(L.gwall){if(!lit){box(c,L.gwall-16,0,32,FLOOR,'#8b93a8',4);for(let y=20;y<FLOOR;y+=40){c.fillStyle=INK;c.fillRect(L.gwall-16,y,32,2)}}else{c.setLineDash([8,8]);c.strokeStyle='#b8fff0';c.lineWidth=3;c.strokeRect(L.gwall-16,0,32,FLOOR);c.setLineDash([])}}
 if(L.mover){box(c,s.mx,L.mover.y,L.mover.w,26,lit?'#9be8ff':'#d8a45a',9);for(let k=18;k<L.mover.w;k+=30)box(c,s.mx+k,L.mover.y+6,7,15,'#a87836',2,2)}
 if(L.beds)for(const b of L.beds){box(c,b-50,FLOOR-22,100,14,'#fff',7);box(c,b-50,FLOOR-27,28,12,'#9fd8ff',5);box(c,b-46,FLOOR-10,8,10,'#888',1,2);box(c,b+38,FLOOR-10,8,10,'#888',1,2)}
 if(L.cab){c.strokeStyle=INK;c.lineWidth=3;if(!s.cabFall){c.beginPath();c.moveTo(L.cab.x-30,0);c.lineTo(L.cab.x-30,s.cabY);c.moveTo(L.cab.x+30,0);c.lineTo(L.cab.x+30,s.cabY);c.stroke()}
  box(c,L.cab.x-L.cab.w/2,s.cabY,L.cab.w,L.cab.h,'#c9d4e4',8,4);box(c,L.cab.x-40,s.cabY+14,36,L.cab.h-28,'#aab8cc',4,2);box(c,L.cab.x+4,s.cabY+14,36,L.cab.h-28,'#aab8cc',4,2)}
 L.drags.forEach((q,i)=>{const x=s.drag[i];if(q.kind==='gurney'){box(c,x-q.w/2,FLOOR-q.h,q.w,20,'#fff',8,4);box(c,x-q.w/2+6,FLOOR-q.h+18,q.w-12,12,'#9fd8ff',3);c.strokeStyle=INK;c.lineWidth=5;c.beginPath();c.moveTo(x-40,FLOOR-q.h+28);c.lineTo(x+40,FLOOR-12);c.moveTo(x+40,FLOOR-q.h+28);c.lineTo(x-40,FLOOR-12);c.stroke();for(const k of[-42,42])A.ell(c,x+k,FLOOR-9,9,9,'#444')}
  else{box(c,x-q.w/2,FLOOR-q.h,q.w,q.h,'#d8a45a',5);box(c,x-6,FLOOR-q.h+9,12,26,'#fff',2,0);box(c,x-13,FLOOR-q.h+16,26,12,'#fff',2,0)}});
 if(L.plate){const ok=L.drags.some((q,i)=>Math.abs(s.drag[i]-L.plate.x)<34);box(c,L.plate.x-36,FLOOR-6,72,8,ok?'#54c45e':'#ff5470',3)}
 if(L.sensors)L.sensors.forEach((q,i)=>{const on=s.lit>>i&1;if(on)A.glow(c,q.x,q.y,34,'rgba(150,255,190,.9)');box(c,q.x-13,q.y-13,26,26,'#44506a',7);A.ell(c,q.x,q.y,7,7,on?'#7dff9a':'#8b2a35',2)});
 if(L.drawers)L.drawers.forEach((w,i)=>{const open=s.open===i;box(c,w.x-28,FLOOR-56,56,56,'#c08a52',7);box(c,w.x-22,FLOOR-48+(open?-6:0),44,18,open?'#5a3a22':'#d8a45a',4,2);box(c,w.x-22,FLOOR-25,44,18,'#d8a45a',4,2);A.ell(c,w.x,FLOOR-16,3,3,INK,0);if(lit&&i===L.drawer){A.glow(c,w.x,FLOOR-30,40,'rgba(140,255,235,.95)');for(const[a,b]of[[-10,-36],[8,-30],[-2,-18]])A.ell(c,w.x+a,FLOOR+b,4,6,'#3ee8c8',0)}});
 if(!s.key&&!L.drawers)D.card(c,s.kx,s.ky,t,L.keyGlow?(lit?1:.03):1);
 if(L.fakes&&!s.key)L.fakes.forEach((f,i)=>D.card(c,f.x,f.y,t+i+1));
 if(L.fakes&&!s.key&&lit){A.glow(c,s.kx,s.ky,48,'rgba(120,255,230,.95)');D.card(c,s.kx,s.ky,t)}
 if(L.pills)L.pills.forEach((q,i)=>{if(!(s.pills>>i&1)){c.save();c.translate(q.x,q.y+Math.sin(t*4+i)*3);c.rotate(.6);box(c,-14,-7,28,14,'#fff',7,2.5);box(c,-14,-7,14,14,'#ff5470',7,2.5);c.restore()}});
 if(L.saw){const x=sawX(L,s);box(c,x-26,FLOOR-30,52,24,lit?'#9be8ff':'#e8953a',12);A.ell(c,x-14,FLOOR-6,7,7,'#444');A.ell(c,x+14,FLOOR-6,7,7,'#444');for(const k of[-30,30]){c.save();c.translate(x+k,FLOOR-14);c.rotate(lit?0:t*14);A.star(c,0,0,13,'#dfe6f2',2.5);c.restore()}A.eye(c,x-7,FLOOR-22,5,0,lit);A.eye(c,x+8,FLOOR-22,5,0,lit)}
 if(L.laser){box(c,L.laser-14,0,28,16,'#444');if(!lit){c.strokeStyle='rgba(255,50,80,.45)';c.lineWidth=14;c.beginPath();c.moveTo(L.laser,16);c.lineTo(L.laser,FLOOR);c.stroke();c.strokeStyle='#ff2850';c.lineWidth=4;c.stroke()}}
 if(s.mold){const m=L.mold;for(let i=0;i<8;i++)A.ell(c,m.x+35+Math.sin(i*9)*14,m.y+18+i*36,36,28,i%2?'#62b83a':'#78d04a',3);A.eye(c,m.x+22,m.y+100,9);A.eye(c,m.x+50,m.y+108,7)}
 if(L.spikes)for(const q of L.spikes){const up=spikeOn(s)?26:5;box(c,q.x-q.w/2,FLOOR-4,q.w,7,'#555',2,2);for(let x=q.x-q.w/2+9;x<q.x+q.w/2;x+=16){box(c,x-4,FLOOR-up,8,up,'#cfeaff',2,2);c.strokeStyle=INK;c.lineWidth=2;c.beginPath();c.moveTo(x,FLOOR-up);c.lineTo(x,FLOOR-up-(up>10?12:3));c.stroke()}}
 if(L.belt){box(c,-10,FLOOR-3,980,14,'#333a4a',6);c.fillStyle='#ffd23f';for(let x=((-t*120)%48+48)%48;x<960;x+=48)c.fillRect(x,FLOOR+1,16,6)}
 if(L.limit){const k=Math.max(0,1-s.t/(L.limit+(L.has('slow')?10:0)));box(c,450,48,60,84,'rgba(255,255,255,.5)',14);box(c,454,52+76*(1-k),52,Math.max(1,76*k),'#6fd0ff',8,0);text(c,String(Math.ceil(k*(L.limit+(L.has('slow')?10:0)))),480,90,26)}};

D.shot=(c,p,t)=>{c.save();c.translate(p.x,p.y);
 if(p.type==='syringe'){c.rotate(Math.atan2(p.vy,p.vx));box(c,-16,-6,26,12,p.back?'#7dffe0':'#dff1ff',3,2.5);box(c,-22,-8,6,16,'#888',2,2);c.fillStyle=INK;c.fillRect(10,-2,14,3)}
 else if(p.type==='pot'){box(c,-15,-11,30,24,'#7d8799',7);box(c,-19,-15,38,7,'#aab4c6',3)}
 else if(p.type==='rack'){box(c,-42,-10,84,18,'#98a4b8',5);for(const k of[-24,0,24])box(c,k-10,4,20,18,'#7d8799',5)}
 else if(p.type==='wave')A.poly(c,[-18,12,-6,-16,2,0,8,-12,18,12],'#ffe98a');
 else if(p.type==='pill'){c.rotate(t*4);const col=['#ff5470','#54c45e','#6fa8ff'][p.col];box(c,-14,-8,28,16,'#fff',8,2.5);box(c,-14,-8,14,16,col,8,2.5)}
 else if(p.type==='ball'){A.ell(c,0,0,p.r,p.r,'#ff7aa8');A.ell(c,-6,-6,5,4,'#fff',0)}
 else if(p.type==='heart')A.heart(c,0,0,1.2);
 else if(p.type==='tile'){if(p.wait>0){c.restore();c.save();c.globalAlpha=.4;A.ell(c,p.x,FLOOR,30,7,INK,0);box(c,p.x-22,8,44,20,'#c9d4e4',3);c.restore();return}box(c,-26,-20,52,40,'#c9d4e4',4)}
 else if(p.type==='spiral'){c.rotate(t*9);c.strokeStyle='#d060ff';c.lineWidth=5;c.beginPath();for(let a=0;a<12;a+=.3)c.lineTo(Math.cos(a)*a*1.4,Math.sin(a)*a*1.4);c.stroke()}
 else if(p.type==='scalpel'){c.rotate(t*12);box(c,-14,-3,18,6,'#6a7488',2,2);A.poly(c,[4,-5,18,0,4,5],'#eef',2)}
 else{box(c,-9,-13,18,26,'#c8a0ff',5);box(c,-5,-19,10,7,'#fff',2,2)}
 c.restore()};

D.bossWorld=(c,L,s,ward,t)=>{const k=L.boss,d=BOSSES[k],b=s.b,lit=s.fl>0;D.room(c,ward,t);
 for(const p of L.plats)D.shelf(c,p);
 if(k===2)[250,480,710].forEach((x,i)=>{if(b.racks[i]<=0){c.strokeStyle=INK;c.lineWidth=2;c.beginPath();c.moveTo(x-34,0);c.lineTo(x-34,104);c.moveTo(x+34,0);c.lineTo(x+34,104);c.stroke();D.shot(c,{type:'rack',x,y:110},t)}});
 if(k===5)for(const[x,bit]of[[160,1],[800,2]]){A.ell(c,x,314,17,17,b.v&bit?'#54c45e':'#e5484d');c.strokeStyle=INK;c.lineWidth=4;c.beginPath();c.moveTo(x-12,314);c.lineTo(x+12,314);c.moveTo(x,302);c.lineTo(x,326);c.stroke()}
 if(k===15){A.ell(c,480,FLOOR+2,85,9,'#6fd0ff');if(b.zap)for(let x=b.zapSide?480:0,i=0;i<8;i++,x+=60){c.globalAlpha=b.zap===2?1:(Math.floor(t*10)%2?.5:.1);A.poly(c,[x+20,FLOOR-30,x+38,FLOOR-14,x+28,FLOOR-14,x+40,FLOOR,x+14,FLOOR-18,x+26,FLOOR-18],'#ffe14d',2)}c.globalAlpha=1}
 if(k===16){box(c,b.gx-55,FLOOR-55,110,16,'#fff',7,4);box(c,b.gx-48,FLOOR-40,96,12,'#9fd8ff',3);for(const q of[-34,34])A.ell(c,b.gx+q,FLOOR-12,11,11,'#444')}
 if(k===17)[150,480,810].forEach((x,i)=>{const on=b.lamps[i]>0;if(on)A.glow(c,x,FLOOR-80,70,'rgba(255,240,150,.9)');box(c,x-4,FLOOR-70,8,70,'#666',2);A.ell(c,x,FLOOR-80,17,17,on?'#ffe14d':'#555f74')});
 if(b.dead){c.globalAlpha=1;A.glow(c,b.x,b.y-60,60+b.dead*120,'rgba(150,255,235,.9)');D.zombie(c,k,b.x,b.y,t,{cured:b.dead>.7,stun:true})}
 else{const o={dir:b.dir||-1,stun:b.vul>0};
  if(k===4){const kk=Math.floor(s.t/6)+b.hp*2;b.xs.forEach((x,i)=>{const real=i===b.real,fx=x+Math.sin(s.t*1.5)*40;if(real&&lit)A.glow(c,fx,b.y-55,90,'rgba(140,255,235,.95)');D.zombie(c,k,fx,b.y,t+(real?0:i),o)})}
  else if(k===14&&b.ph===1){for(const p of b.parts){const q=Math.sin(t*10+p.v)*.12;A.ell(c,p.x,FLOOR-15,20*(1+q),16*(1-q),'#8fe060');A.eye(c,p.x-6,FLOOR-19,5);A.eye(c,p.x+7,FLOOR-19,5)}}
  else if(b.under&&!b.hidden){A.ell(c,b.x,FLOOR,44,14+Math.sin(t*25)*4,'#7a5a46');if(b.ph===1)text(c,'!',b.x,FLOOR-50,48,'#ffe14d')}
  else{if(b.inv>0&&Math.floor(t*16)%2)c.globalAlpha=.4;if(b.hidden){c.globalAlpha=.04}D.zombie(c,b.last===3?19:k,b.x,b.y,t,o);c.globalAlpha=1}
  if(b.vul>0&&!b.hidden&&k!==3&&k!==4)for(let i=0;i<3;i++){const a=t*5+i*2.1;A.star(c,b.x+Math.cos(a)*30,b.y-122+Math.sin(a)*7,7,'#ffe66b',2)}
  if(k===8&&b.eyes){const red=b.eyes===2;A.ell(c,b.x,b.y-145,30,red?18:8,'#fff');if(red){A.ell(c,b.x,b.y-145,12,12,'#e5202e');text(c,'ЗАМРИ!',b.x,b.y-185,30,'#ff5470')}}
  if(k===9){c.strokeStyle='#ff5470';c.lineWidth=5;c.beginPath();c.arc(b.x,b.y-60,56,0,TAU);c.stroke();c.strokeStyle=(b.beat<.19||b.beat>.81)?'#7dff9a':'#fff';c.beginPath();c.arc(b.x,b.y-60,56+(1-b.beat)*70,0,TAU);c.stroke()}
  if(k===11)text(c,b.pops+'/5',b.x,b.y-135,24);if(k===13){box(c,b.x-24,b.y-148,48,30,['#ff5470','#54c45e','#6fa8ff'][b.col],10);text(c,b.got+'/3',b.x,b.y-133,20)}}
 if(k===5&&b.gas){c.globalAlpha=b.gas===2?.65:.25;for(let x=20;x<960;x+=55)A.ell(c,x,FLOOR-14+Math.sin(t*3+x)*6,42,24,'#a8e060',0);c.globalAlpha=1}
 for(const p of s.pr)D.shot(c,p,t)};
