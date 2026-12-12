'use strict';
const INK='#2a1a3a', TAU=Math.PI*2;
const A={};
A.rr=(c,x,y,w,h,r)=>{c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()};
A.fs=(c,fill,lw=3)=>{c.fillStyle=fill;c.fill();if(lw){c.lineWidth=lw;c.strokeStyle=INK;c.lineJoin='round';c.stroke()}};
A.ell=(c,x,y,rx,ry,fill,lw=3,rot=0)=>{c.beginPath();c.ellipse(x,y,rx,ry,rot,0,TAU);A.fs(c,fill,lw)};
A.poly=(c,p,fill,lw=3)=>{c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();A.fs(c,fill,lw)};
A.eye=(c,x,y,r,look=0,blink=false)=>{if(blink){c.beginPath();c.moveTo(x-r,y);c.quadraticCurveTo(x,y+r*.7,x+r,y);c.lineWidth=2.5;c.strokeStyle=INK;c.stroke();return}
 A.ell(c,x,y,r,r*1.15,'#fff',2);c.fillStyle=INK;c.beginPath();c.arc(x+look*r*.35,y+1,r*.55,0,TAU);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(x+look*r*.35+r*.2,y-r*.25,r*.2,0,TAU);c.fill()};
const blinkAt=(t,o=0)=>((t+o)%3.4)<.13;
A.star=(c,x,y,r,fill,lw=3,rot=0)=>{const p=[];for(let i=0;i<10;i++){const a=rot-Math.PI/2+i*Math.PI/5,q=i%2?r*.48:r;p.push(x+Math.cos(a)*q,y+Math.sin(a)*q)}A.poly(c,p,fill,lw)};
A.glow=(c,x,y,r,col)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(255,230,120,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()};
A.heart=(c,x,y,s,full=true)=>{c.save();c.translate(x,y);c.scale(s,s);c.beginPath();c.moveTo(0,10);c.bezierCurveTo(-22,-4,-10,-20,0,-8);c.bezierCurveTo(10,-20,22,-4,0,10);A.fs(c,full?'#ff4d6d':'#4a3f66',3);c.restore()};
