'use strict';
// Звуки и музыка синтезируются на лету, файлов не нужно.
const Snd={ctx:null,sfxOn:true,musicOn:true,track:-1,step:0,next:0,
 init(){if(!this.ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;this.ctx=new C();setInterval(()=>this.tick(),60)}if(this.ctx.state==='suspended')this.ctx.resume()},
 tone(f,d,type='square',v=.12,slide=0,at=0){if(!this.ctx)return;const t=at||this.ctx.currentTime,o=this.ctx.createOscillator(),g=this.ctx.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+slide),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(this.ctx.destination);o.start(t);o.stop(t+d+.02)},
 play(n){if(!this.sfxOn||!this.ctx)return;const c=this.ctx.currentTime,q=(f,d,ty,v,sl,dt=0)=>this.tone(f,d,ty,v,sl,c+dt);
  ({jump:()=>q(300,.16,'square',.07,320),jump2:()=>q(440,.18,'square',.07,420),coin:()=>{q(990,.07,'square',.06);q(1480,.12,'square',.06,0,.06)},
  stomp:()=>q(220,.14,'sawtooth',.14,-160),hurt:()=>{q(330,.3,'sawtooth',.14,-250)},flash:()=>{q(500,.35,'triangle',.2,1400);q(750,.35,'sine',.12,1200)},
  letter:()=>[523,659,784,1047].forEach((f,i)=>q(f,.18,'triangle',.14,0,i*.09)),spring:()=>q(180,.3,'sine',.2,700),check:()=>{q(660,.12,'triangle',.14);q(880,.2,'triangle',.14,0,.1)},
  win:()=>[523,659,784,659,784,1047].forEach((f,i)=>q(f,.22,'square',.08,0,i*.12)),boss:()=>{q(110,.5,'sawtooth',.18,-60)},click:()=>q(700,.05,'square',.05),talk:()=>q(380+Math.random()*160,.04,'square',.025),no:()=>q(160,.18,'square',.08,-60)})[n]?.()},
 music(i){if(this.track!==i){this.track=i;this.step=0}},
 tick(){if(!this.ctx||!this.musicOn||this.track<0||this.ctx.state!=='running')return;
  const songs=[ // меню, лес, пещеры, нора, босс
   {bpm:100,m:[72,0,76,79,0,76,74,0,71,0,74,77,0,74,72,0],b:[48,43,50,43]},
   {bpm:122,m:[67,69,72,0,76,74,72,0,69,72,74,0,72,69,67,0,67,69,72,0,76,79,76,0,74,72,69,0,72,0,0,0],b:[48,45,41,43]},
   {bpm:96,m:[69,0,0,72,0,71,0,0,64,0,0,67,0,69,0,0,69,0,0,74,0,72,0,0,71,0,67,0,64,0,0,0],b:[45,40,38,40]},
   {bpm:132,m:[64,0,64,67,0,70,69,0,64,0,64,71,0,70,67,0],b:[40,40,43,39]},
   {bpm:160,m:[57,60,57,63,57,60,64,63,57,60,57,65,64,63,60,59],b:[33,33,34,32]}];
  const s=songs[this.track],d=60/s.bpm/2,hz=n=>440*Math.pow(2,(n-69)/12);
  if(this.next<this.ctx.currentTime)this.next=this.ctx.currentTime+.05;
  while(this.next<this.ctx.currentTime+.2){const n=s.m[this.step%s.m.length],bar=Math.floor(this.step/8)%s.b.length;
   if(n)this.tone(hz(n),d*1.6,'triangle',.055,0,this.next);
   if(this.step%2===0)this.tone(hz(s.b[bar]+(this.step%4?7:0)),d*1.2,'sine',.1,0,this.next);
   this.next+=d;this.step++}}
};
