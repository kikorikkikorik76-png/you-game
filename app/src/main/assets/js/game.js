'use strict';
const DT=1/60, H=540;
const inp={left:false,right:false,jump:false,jumpHit:false,flashHit:false};

const moverPos=(m,t)=>{const k=(1-Math.cos(t*m.sp))/2;return{x:m.x0+m.mx*k,y:m.y0+m.my*k}};
function tileAt(L,px,py){const cx=Math.floor(px/TS),cy=Math.floor(py/TS);if(cx<0||cx>=L.g.length)return cx<0?1:0;if(cy<0||cy>=ROWS)return 0;return L.g[cx][cy]}
const solidV=(v,ghost)=>v===1||v===2||(v===4&&ghost);

// Движение игрока. Чистая функция: ею же пользуется бот, проверяющий проходимость.
function movePlayer(L,p,i,time,ghost){
 const hw=13,h=44,dir=(i.right?1:0)-(i.left?1:0);
 if(dir){p.dir=dir}
 const target=dir*265;p.vx+=Math.max(-2200*DT,Math.min(2200*DT,target-p.vx));
 p.coyote=p.ground?.1:Math.max(0,p.coyote-DT);
 p.buffer=i.jumpHit?.12:Math.max(0,p.buffer-DT);
 let ev=null;
 if(p.buffer>0){
  if(p.coyote>0){p.vy=-760;p.coyote=0;p.buffer=0;p.ground=false;ev='jump'}
  else if(p.air>0&&i.jumpHit){p.vy=-660;p.air--;p.buffer=0;ev='jump2'}}
 if(!i.jump&&p.vy<-260&&!p.sprung)p.vy=-260;
 p.vy=Math.min(900,p.vy+1900*DT);if(p.vy>0)p.sprung=false;
 // едем вместе с платформой
 if(p.on>=0){const m=L.movers[p.on],a=moverPos(m,time-DT),b=moverPos(m,time);p.x+=b.x-a.x;p.y=b.y}
 // по X
 p.x+=p.vx*DT;
 for(const yy of[p.y-2,p.y-h/2,p.y-h]){
  if(p.vx>0&&solidV(tileAt(L,p.x+hw,yy),ghost)&&tileAt(L,p.x+hw,yy)===1){p.x=Math.floor((p.x+hw)/TS)*TS-hw-.01;p.vx=0}
  if(p.vx<0&&tileAt(L,p.x-hw,yy)===1){p.x=(Math.floor((p.x-hw)/TS)+1)*TS+hw+.01;p.vx=0}}
 if(p.x<hw)p.x=hw;
 // по Y
 const prev=p.y;p.y+=p.vy*DT;p.ground=false;p.on=-1;
 if(p.vy>=0){
  for(const xx of[p.x-hw+2,p.x+hw-2]){const v=tileAt(L,xx,p.y),top=Math.floor(p.y/TS)*TS;
   if(solidV(v,ghost)&&prev<=top+1){p.y=top;p.vy=0;p.ground=true}}
  if(!p.ground)L.movers.forEach((m,k)=>{const q=moverPos(m,time);if(p.x+hw>q.x&&p.x-hw<q.x+m.w&&p.y>=q.y&&prev<=q.y+12){p.y=q.y;p.vy=0;p.ground=true;p.on=k}});
 }else{for(const xx of[p.x-hw+2,p.x+hw-2])if(tileAt(L,xx,p.y-h)===1){p.y=(Math.floor((p.y-h)/TS)+1)*TS+h;p.vy=0}}
 if(p.ground)p.air=p.maxAir;
 for(const s of L.springs)if(Math.abs(p.x-s.x)<28&&p.y>=s.y-16&&p.y<=s.y+2&&p.vy>=0){p.vy=-1060;p.ground=false;p.sprung=true;p.air=p.maxAir;ev='spring'}
 return ev}

const newPlayer=(x,y,maxAir)=>({x,y,vx:0,vy:0,dir:1,ground:false,coyote:0,buffer:0,air:maxAir,maxAir,on:-1,sprung:false});

const Game={
 start(i){const L=makeLevel(i);this.L=L;this.i=i;this.t=0;
  const maxHp=3+(Save.d.up.heart||0);
  this.p=newPlayer(L.start.x,L.start.y,i>=3?1:0);this.hp=this.maxHp=maxHp;this.inv=0;this.energy=1;this.ghost=0;this.flashFx=0;
  this.cp={x:L.start.x,y:L.start.y};this.stamps=0;this.got=[];this.hits=0;this.deaths=0;this.parts=[];this.done=false;this.doneT=0;this.shake=0;this.shots=[];
  L.enemies.forEach((e,k)=>Object.assign(e,{vx:-60,vy:0,stun:0,dead:false,seed:k*1.7,y0:e.y,x0:e.x,ground:true,wait:1}));
  L.coins.forEach(c=>c.got=false);
  if(L.boss)this.resetBoss();
  this.camX=0;this.camY=0},
 resetBoss(){const b=this.L.boss;Object.assign(b,{hp:3,x:b.a1-200,y:9*TS,vx:0,vy:0,dir:-1,state:'sleep',st:0,weak:0,hit:0,ground:true,dead:false});this.shots=[]},
 // возрождение у последнего флажка: марки и письма остаются
 revive(){this.p=newPlayer(this.cp.x,this.cp.y,this.p.maxAir);this.hp=this.maxHp;this.inv=1.5;this.ghost=0;this.energy=1;this.done=false;this.doneT=0;this.toastT=0;if(this.L.boss&&!this.L.boss.dead){this.resetBoss();Snd.music(1+this.L.ch)}},
 burst(x,y,col,n=10){for(let k=0;k<n;k++){const a=Math.random()*TAU,s=60+Math.random()*220;this.parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-80,life:.5+Math.random()*.3,col,r:3+Math.random()*4})}},
 hurt(fromX,pit){
  if(this.inv>0&&!pit)return;this.hp--;this.hits++;this.inv=1.4;this.shake=.3;Snd.play('hurt');vibrate(60);
  if(this.hp<=0){this.deaths++;this.done='lose';return}
  if(pit){this.p=newPlayer(this.cp.x,this.cp.y,this.p.maxAir);this.ghost=0;this.energy=1}
  else{this.p.vy=-380;this.p.vx=this.p.x<fromX?-300:300}},
 flash(){const need=Save.d.up.flash?.34:.5;if(this.energy<need){Snd.play('no');return}
  this.energy-=need;this.ghost=Save.d.up.flash?4.5:3.2;this.flashFx=.45;Snd.play('flash');
  const p=this.p,R=Save.d.up.flash?270:200;
  for(const e of this.L.enemies)if(!e.dead&&Math.hypot(e.x-p.x,e.y-p.y)<R)e.stun=3;
  this.shots=this.shots.filter(s=>Math.hypot(s.x-p.x,s.y-p.y)>R);
  const b=this.L.boss;if(b&&!b.dead&&Math.hypot(b.x-p.x,b.y-p.y)<R+60){
   if((b.type==='spider'&&b.state==='dangle')||(b.type==='drill'&&b.state==='tired')){b.state='weak';b.st=0;b.weak=2.6;b.vx=0;b.vy=0;Snd.play('boss')}}},
 update(){
  if(this.done){this.doneT+=DT;this.updateParts();return}
  const L=this.L;this.t+=DT;const t=this.t;
  this.inv=Math.max(0,this.inv-DT);this.ghost=Math.max(0,this.ghost-DT);this.flashFx=Math.max(0,this.flashFx-DT);this.shake=Math.max(0,this.shake-DT);
  this.energy=Math.min(1,this.energy+DT*.16);
  if(inp.flashHit)this.flash();
  const ev=movePlayer(L,this.p,inp,t,this.ghost>0),p=this.p;
  if(ev){Snd.play(ev);if(ev==='jump2')this.burst(p.x,p.y,'#fff',8)}
  if(p.y>ROWS*TS+60){this.hurt(p.x,true);return}
  for(const xx of[p.x-9,p.x+9])if(tileAt(L,xx,p.y-6)===3){if(this.inv<=0){this.hurt(p.x-p.dir*10);if(!this.done)this.p.vy=-520}}
  for(const c of L.coins)if(!c.got){
   if(Save.d.up.magnet&&Math.hypot(c.x-p.x,c.y-p.y+22)<130){c.x+=(p.x-c.x)*.18;c.y+=(p.y-22-c.y)*.18}
   if(Math.abs(c.x-p.x)<27&&Math.abs(c.y-p.y+22)<34){c.got=true;this.stamps++;Snd.play('coin')}}
  for(const l of L.letters)if(!this.got.includes(l.id)&&Math.abs(l.x-p.x)<32&&Math.abs(l.y-p.y+22)<40){this.got.push(l.id);Snd.play('letter');this.burst(l.x,l.y,'#fff',16);this.toast=LETTERS[l.id];this.toastT=4}
  for(const c of L.checks)if(p.x>c.x&&this.cp.x<c.x){this.cp={x:c.x,y:c.y};Snd.play('check');this.burst(c.x,c.y-60,'#ffe14d',20);this.hp=Math.min(this.maxHp,this.hp+1)}
  if(this.toastT>0)this.toastT-=DT;
  for(const e of L.enemies){if(e.dead||Math.abs(e.x-p.x)>900)continue;
   if(e.stun>0)e.stun-=DT;
   else if(e.type==='moth'){e.x=e.x0+Math.sin(t*1.3+e.seed)*90;e.y=e.y0+Math.sin(t*2.6+e.seed)*34}
   else if(e.type==='hop'){
    if(e.ground){e.wait-=DT;if(e.wait<=0){e.vy=-560;e.ground=false;e.vx=Math.sign(p.x-e.x)*70}}
    else{e.vy+=1500*DT;const nx=e.x+e.vx*DT;if(tileAt(L,nx,e.y0-4)!==1&&tileAt(L,nx,e.y0+4)===1&&Math.abs(nx-e.x0)<140)e.x=nx;e.y+=e.vy*DT;if(e.y>=e.y0){e.y=e.y0;e.ground=true;e.wait=1.1}}}
   else{const sp=e.type==='spike'?45:65,nx=e.x+Math.sign(e.vx)*sp*DT,edge=nx+Math.sign(e.vx)*18;
    if(!solidV(tileAt(L,edge,e.y+4))||tileAt(L,edge,e.y-10)===1||tileAt(L,edge,e.y-10)===3)e.vx=-e.vx;else e.x=nx}
   const dx=Math.abs(e.x-p.x),top=e.y-34;
   if(dx<29&&p.y>top&&p.y-44<e.y-4){
    const stomp=p.vy>60&&p.y-p.vy*DT<=top+16;
    if(stomp&&(e.type!=='spike'||e.stun>0)){e.dead=true;p.vy=inp.jump?-640:-430;p.air=p.maxAir;Snd.play('stomp');this.burst(e.x,e.y-18,'#c9b6ff',14)}
    else if(e.stun<=0)this.hurt(e.x)}}
  if(L.boss)this.updateBoss();
  this.updateParts();
  if(L.goal&&p.x>L.goal){this.done='win';Snd.play('win')}},
 updateParts(){for(const q of this.parts){q.x+=q.vx*DT;q.y+=q.vy*DT;q.vy+=500*DT;q.life-=DT}this.parts=this.parts.filter(q=>q.life>0)},
 updateBoss(){const L=this.L,b=L.boss,p=this.p,floor=9*TS;
  if(b.dead){b.st+=DT;if(b.st>1.8)this.done='win';return}
  if(b.state==='sleep'){if(p.x>b.a0+90){b.state='idle';b.st=0;Snd.play('boss');Snd.music(4)}return}
  b.st+=DT;b.hit=Math.max(0,b.hit-DT);b.weak=Math.max(0,b.weak-DT);
  if(p.x<b.a0+16){p.x=b.a0+16}
  const rage=3-b.hp, clampX=()=>{b.x=Math.max(b.a0+70,Math.min(b.a1-70,b.x))};
  if(b.type==='frog'){
   if(b.state==='idle'&&b.st>1-rage*.2){b.state='jump';b.st=0;b.dir=Math.sign(p.x-b.x)||-1;b.vy=-800;b.vx=Math.max(-330,Math.min(330,(p.x-b.x)/.9));b.ground=false;b.count=(b.count||0)+1}
   else if(b.state==='jump'){b.vy+=1800*DT;b.x+=b.vx*DT;b.y+=b.vy*DT;clampX();if(b.y>=floor){b.y=floor;b.ground=true;this.shake=.25;Snd.play('stomp');
     if(b.count%2===0){b.state='weak';b.weak=2.2-rage*.3}else{b.state='idle';for(const s of[-1,1])this.shots.push({x:b.x+s*50,y:floor-12,vx:s*(210+rage*30),vy:0,g:0,r:13,col:'#8fe3ff'})}b.st=0}}
   else if(b.state==='weak'&&b.weak<=0){b.state='idle';b.st=0}}
  else if(b.type==='spider'){
   const hang=floor-240,low=floor-80;
   if(b.state==='idle'){b.y+=(hang-b.y)*.06;b.x+=Math.sign(p.x-b.x)*(100+rage*30)*DT;clampX();if(b.st>2.2-rage*.3){b.state='dangle';b.st=0}
     if(Math.floor(b.st*60)===60)this.shots.push({x:b.x,y:b.y,vx:(p.x-b.x)*.8,vy:-100,g:600,r:12,col:'#eee'})}
   else if(b.state==='dangle'){b.y+=(low-b.y)*.07;if(b.st>2.6){b.state='idle';b.st=0}}
   else if(b.state==='weak'){b.y=Math.min(floor,b.y+500*DT);if(b.weak<=0){b.state='idle';b.st=0}}
   b.ground=b.y>=floor;clampX()}
  else{
   if(b.state==='idle'){b.dir=Math.sign(p.x-b.x)||-1;if(b.st>1.1){b.state='charge';b.st=0;b.vx=b.dir*(330+rage*50);Snd.play('boss')}
     if(Math.floor(b.st*60)===30)for(let k=0;k<1+rage;k++)this.shots.push({x:b.x,y:b.y-70,vx:(p.x-b.x)*.7+k*90*b.dir,vy:-520,g:1100,r:13,col:'#9a7b66'})}
   else if(b.state==='charge'){b.x+=b.vx*DT;if(b.x<b.a0+75||b.x>b.a1-75){clampX();b.state='tired';b.st=0;this.shake=.35;Snd.play('stomp')}}
   else if(b.state==='tired'){if(b.st>2.4){b.state='idle';b.st=0}}
   else if(b.state==='weak'){if(b.weak<=0){b.state='idle';b.st=0}}}
  for(const s of this.shots){s.vy+=s.g*DT;s.x+=s.vx*DT;s.y+=s.vy*DT;if(Math.hypot(s.x-p.x,s.y-(p.y-22))<s.r+16){this.hurt(s.x);s.dead=true}if(s.x<b.a0||s.x>b.a1||s.y>floor+20)s.dead=true}
  this.shots=this.shots.filter(s=>!s.dead);
  const w=b.type==='drill'?56:48,h=b.type==='drill'?108:94;
  if(!this.done&&Math.abs(b.x-p.x)<w+10&&p.y>b.y-h&&p.y-44<b.y){
   const stomp=p.vy>60&&p.y-p.vy*DT<=b.y-h+34;
   if(stomp){p.vy=-720;p.air=p.maxAir;
    if(b.weak>0&&b.hit<=0){b.hp--;b.hit=1;b.weak=0;b.state='idle';b.st=0;Snd.play('stomp');vibrate(40);this.burst(b.x,b.y-h,'#ffe14d',24);p.vx=p.x<(b.a0+b.a1)/2?320:-320;
     if(b.hp<=0){b.dead=true;b.st=0;Snd.play('win');this.burst(b.x,b.y-50,'#ffd23f',60);this.shots=[];this.inv=9}}
    else Snd.play('spring')}
   else if(b.hit<=0&&b.weak<=0){this.hurt(b.x)}}},
 draw(c,W){const L=this.L,p=this.p,t=this.t;
  const tx=Math.max(0,Math.min(L.w-W,p.x-W*.38+p.dir*40));this.camX+=(tx-this.camX)*.12;
  const b=L.boss;
  const ty=Math.max(-150,Math.min(36,p.y-340));this.camY+=(ty-this.camY)*.08;
  A.background(c,L.ch,this.camX,W,H,t);
  c.save();const sh=this.shake>0?Math.sin(t*90)*7*this.shake*3:0;c.translate(-Math.round(this.camX)+sh,-Math.round(this.camY));
  const c0=Math.floor(this.camX/TS)-1,c1=c0+Math.ceil(W/TS)+3;
  for(let x=Math.max(0,c0);x<Math.min(L.g.length,c1);x++)for(let y=0;y<ROWS;y++){const v=L.g[x][y];if(!v)continue;const px=x*TS,py=y*TS;
   if(v===1){A.tile(c,L.ch,px,py,y===0||L.g[x][y-1]!==1,x*13+y);if(y===ROWS-1){c.fillStyle=A.themes[L.ch].dirt;c.fillRect(px,py+48,49,200)}}
   else if(v===2){A.rr(c,px+1,py,46,20,9);A.fs(c,L.ch===1?'#e86f9a':L.ch===2?'#b98a4a':'#a9743f');c.fillStyle=A.themes[L.ch].top;c.fillRect(px+6,py+3,36,5)}
   else if(v===3){for(let k=0;k<3;k++)A.poly(c,[px+k*16,py+48,px+8+k*16,py+18,px+16+k*16,py+48],'#dfe6f2',2.5)}
   else{const on=this.ghost>0;c.globalAlpha=on?(this.ghost<.8&&Math.floor(t*12)%2?.4:1):.28;A.rr(c,px+1,py,46,20,9);A.fs(c,on?'#ffe98a':'#cfe6ff',on?3:2);c.globalAlpha=1;if(on)A.glow(c,px+24,py+10,26,'rgba(255,236,120,.4)')}}
  for(const m of L.movers){const q=moverPos(m,t);A.rr(c,q.x,q.y,m.w,22,10);A.fs(c,'#8d99b5');for(let k=12;k<m.w;k+=36)A.ell(c,q.x+k,q.y+11,5,5,'#ffd23f',2)}
  for(const s of L.springs){const d=Math.abs(p.x-s.x)<30&&p.vy<-700?-8:0;c.fillStyle='#f4e3c3';c.fillRect(s.x-7,s.y-14-d,14,14+d);c.beginPath();c.ellipse(s.x,s.y-13-d,28,17,0,Math.PI,TAU);c.closePath();A.fs(c,'#ff5470');A.ell(c,s.x-10,s.y-21-d,4,3,'#fff',0);A.ell(c,s.x+9,s.y-23-d,5,4,'#fff',0)}
  for(const k of L.checks){const on=this.cp.x>=k.x;c.fillStyle=INK;c.fillRect(k.x-3,k.y-64,6,64);A.rr(c,k.x-18,k.y-86,36,26,8);A.fs(c,on?'#ff5470':'#6a6590');A.rr(c,k.x-10,k.y-76,20,5,2);A.fs(c,'#fff',0);if(on)A.glow(c,k.x,k.y-72,40,'rgba(255,230,120,.5)')}
  if(L.goal){const gx=L.goal+24;A.rr(c,gx-34,9*TS-100,68,100,30);A.fs(c,'#8a5636',4);A.rr(c,gx-24,9*TS-88,48,88,22);A.fs(c,'#ffe98a',3);A.glow(c,gx,9*TS-45,70,'rgba(255,230,120,.7)');A.star(c,gx,9*TS-116,14,'#ffd23f',3,t)}
  for(const q of L.coins)if(!q.got)A.stamp(c,q.x,q.y,t+q.x*.01);
  for(const l of L.letters)if(!this.got.includes(l.id))A.letter(c,l.x,l.y,t);
  for(const e of L.enemies)if(!e.dead)A.enemy(c,e,t);
  if(b){if(b.dead){A.sunShard(c,b.x,b.y-70-Math.min(60,b.st*50),t,28)}else A.boss(c,b,t);
   for(const s of this.shots){A.ell(c,s.x,s.y,s.r,s.r,s.col);A.ell(c,s.x-4,s.y-4,3,3,'#fff',0)}}
  if(!(this.inv>0&&this.inv<2&&Math.floor(t*16)%2))A.tosha(c,p.x,p.y,{t,dir:p.dir,run:Math.abs(p.vx)>60&&p.ground,air:!p.ground,hurt:this.inv>1.1&&this.inv<2,hat:Save.d.hat});
  this.mx=this.mx===undefined?p.x:this.mx+(p.x-p.dir*38-this.mx)*.08;this.my=this.my===undefined?p.y:this.my+(p.y-66-this.my)*.08;if(Math.abs(this.mx-p.x)>300){this.mx=p.x;this.my=p.y-66}
  A.migalik(c,this.mx,this.my+Math.sin(t*3)*6,t,.8);
  if(this.flashFx>0){c.globalAlpha=this.flashFx*1.8;A.glow(c,p.x,p.y-24,60+(.45-this.flashFx)*560,'rgba(255,245,170,.95)');c.globalAlpha=1}
  for(const q of this.parts){c.globalAlpha=Math.min(1,q.life*2.5);A.ell(c,q.x,q.y,q.r,q.r,q.col,1.5)}c.globalAlpha=1;
  c.restore();
  if(L.ch===1){const g=c.createRadialGradient(p.x-this.camX,p.y-this.camY-24,120,p.x-this.camX,p.y-this.camY-24,560);g.addColorStop(0,'rgba(8,6,30,0)');g.addColorStop(1,'rgba(8,6,30,.55)');c.fillStyle=g;c.fillRect(0,0,W,H)}}
};
