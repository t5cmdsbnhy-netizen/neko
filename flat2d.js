// 2D表示：絵本のような絵で描くねこ
window.Cat2D=WEAR=>{
'use strict';
const LINE='#33232a';
/* ---------- ねこの絵 ---------- */
function shp(g,f,fill,lw=3){g.beginPath();f();if(fill){g.fillStyle=fill;g.fill()}if(lw){g.lineWidth=lw;g.strokeStyle=LINE;g.stroke()}}
const el=(g,x,y,a,b,r=0)=>g.ellipse(x,y,a,b,r,0,7);
function clipPat(g,path,fill,draw){g.beginPath();path();g.fillStyle=fill;g.fill();g.save();g.clip();draw();g.restore();g.beginPath();path();g.lineWidth=3;g.strokeStyle=LINE;g.stroke()}
function strokes(g,c,w,arr){g.strokeStyle=c;g.lineWidth=w;g.beginPath();for(const a of arr){g.moveTo(a[0],a[1]);g.quadraticCurveTo(a[2],a[3],a[4],a[5])}g.stroke()}
function tail(g,b,x,y,x1,y1,x2,y2){if(b.T&&b.T<.6){x2=x+(x2-x)*b.T;y2=y+(y2-y)*b.T;x1=x+(x1-x)*b.T;y1=y+(y1-y)*b.T}const c=b.van?b.dark2:b.pat=='point'||b.pat=='calico'?b.dark:b.base,w=b.fur?20:13;for(const[k,q]of[[LINE,w+6],[c,w]]){g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x1,y1,x2,y2);g.lineWidth=q;g.strokeStyle=k;g.stroke()}
 if(b.pat=='tabby'||b.pat=='tux'){g.beginPath();g.moveTo(x2,y2);g.lineTo(x2+.1,y2);g.lineWidth=w;g.strokeStyle=b.pat=='tux'?'#fff':b.dark;g.stroke()}}
function leg(g,b,x,y,a,len=28,w=15){g.save();g.translate(x,y);g.rotate(a);shp(g,()=>g.roundRect(-w/2,0,w,len,7),b.leg||b.belly||b.base);g.restore()}
function shade(g,x,y,w,h){g.fillStyle='#33206018';g.beginPath();g.ellipse(x,y,w,h,0,0,7);g.fill()}
function head(g,b,x,y,k,o){
 g.save();g.translate(x,y);g.rotate(o.tilt||0);g.scale(k,k);
 const ear=b.pat=='point'?b.dark:null;
 if(b.fur)for(const s of[-1,1])shp(g,()=>{g.moveTo(s*30,-20);g.lineTo(s*62,-2);g.lineTo(s*52,6);g.lineTo(s*62,20);g.lineTo(s*46,22);g.lineTo(s*44,38);g.lineTo(s*10,34)},b.base);
 if(!b.fold)for(const s of[-1,1]){const c=ear||(b.pat=='calico'?(s<0?b.dark2:b.dark):b.base);shp(g,()=>{g.moveTo(s*10,-30);g.quadraticCurveTo(s*26,-64,s*36,-64);g.quadraticCurveTo(s*48,-46,s*46,-8)},c);shp(g,()=>{g.moveTo(s*21,-34);g.quadraticCurveTo(s*31,-54,s*35,-54);g.quadraticCurveTo(s*41,-42,s*40,-22)},'#f5a9a4',0)}
 const hp=()=>{g.moveTo(0,-38);g.bezierCurveTo(32,-40,52,-18,50,6);g.bezierCurveTo(48,30,24,37,0,37);g.bezierCurveTo(-24,37,-48,30,-50,6);g.bezierCurveTo(-52,-18,-32,-40,0,-38);g.closePath()};
 clipPat(g,hp,b.base,()=>{
  if(b.pat=='calico'){g.fillStyle=b.dark2;g.beginPath();el(g,-32,-24,27,25,.4);g.fill();g.fillStyle=b.dark;g.beginPath();el(g,33,-24,24,27,-.4);g.fill()}
  if(b.pat=='point'){const r=g.createRadialGradient(0,12,6,0,12,40);r.addColorStop(0,b.dark);r.addColorStop(.55,b.dark+'cc');r.addColorStop(1,b.dark+'00');g.fillStyle=r;g.fillRect(-50,-40,100,80)}
  if(b.pat=='tux'){g.fillStyle='#fff';g.beginPath();g.moveTo(0,-26);g.quadraticCurveTo(8,0,36,18);g.lineTo(40,40);g.lineTo(-40,40);g.lineTo(-36,18);g.quadraticCurveTo(-8,0,0,-26);g.fill()}
  if(b.pat=='tortie'){for(const[x,y,q]of[[-24,-20,13],[14,-28,10],[34,4,12],[-8,8,8],[-38,14,9],[20,26,10]]){g.fillStyle=b.dark2;g.beginPath();el(g,x,y,q,q*.7,x);g.fill()}}
  if(b.van){g.fillStyle=b.dark2;g.beginPath();el(g,-26,-32,20,13,-.3);g.fill();g.beginPath();el(g,26,-32,20,13,.3);g.fill()}
  if(b.pat=='tabby'||b.pat=='spot'){strokes(g,b.dark,6,[[0,-42,0,-30,0,-20],[-13,-42,-12,-32,-10,-25],[13,-42,12,-32,10,-25],[-54,2,-46,4,-37,3],[54,2,46,4,37,3],[-52,16,-44,17,-36,14],[52,16,44,17,36,14]]);g.fillStyle=b.belly;g.beginPath();el(g,0,24,22,17);g.fill()}
  if(b.wh&&b.pat!='tux'){g.fillStyle='#fff';g.beginPath();el(g,0,24,24,19);g.fill()}
  shade(g,0,48,60,20)});
 if(b.fold)for(const s of[-1,1])shp(g,()=>{g.moveTo(s*13,-36);g.quadraticCurveTo(s*30,-50,s*42,-36);g.quadraticCurveTo(s*49,-26,s*44,-14);g.quadraticCurveTo(s*26,-18,s*13,-36)},b.base);
 const e=o.eyes||'open',dk=b.base=='#4b4854'||b.pat=='tux',big=o.baby?1.14:1;
 for(const s of[-1,1]){g.save();g.translate(s*21,3);
  if(e=='open'||e=='half'){g.scale(big,big*(e=='half'?.5:1));shp(g,()=>el(g,0,0,10.5,12),b.eye,2.6);g.fillStyle='#1d1420';g.beginPath();el(g,(o.lx||0)*2.5,0,o.baby||o.wide?6.6:4.4,9.6);g.fill();g.fillStyle='#fff';g.beginPath();el(g,-3,-4.5,3,3.4);el(g,3.4,4,1.5,1.7);g.fill()}
  else{g.strokeStyle=dk&&b.pat!='tux'?'#fff3d8':dk?'#fff3d8':LINE;g.lineWidth=3.4;g.beginPath();if(e=='happy')g.arc(0,5,8.5,Math.PI*1.1,Math.PI*1.9);else g.arc(0,-4,8.5,Math.PI*.1,Math.PI*.9);g.stroke()}
  g.restore()}
 g.fillStyle='#f2808055';g.beginPath();el(g,-34,17,7.5,5);g.fill();g.beginPath();el(g,34,17,7.5,5);g.fill();
 const mc=b.base=='#4b4854'||b.pat=='point'?'#f7e3d2':LINE;
 g.fillStyle=b.pat=='point'?'#3c2a2c':'#ef8a8a';g.beginPath();g.moveTo(-5,13);g.quadraticCurveTo(0,11,5,13);g.quadraticCurveTo(3,18,0,19);g.quadraticCurveTo(-3,18,-5,13);g.fill();
 if(o.open){shp(g,()=>{g.moveTo(-7,22);g.quadraticCurveTo(0,20,7,22);g.quadraticCurveTo(5,33,0,33);g.quadraticCurveTo(-5,33,-7,22)},'#d8504f',2.2)}
 else{g.strokeStyle=mc;g.lineWidth=2.4;g.beginPath();g.moveTo(-10,21);g.quadraticCurveTo(-5,28,0,20);g.quadraticCurveTo(5,28,10,21);g.stroke()}
 g.strokeStyle=dk?'#ffffffaa':'#33232a88';g.lineWidth=1.6;g.beginPath();for(const s of[-1,1])for(const d of[0,8]){g.moveTo(s*38,14+d);g.lineTo(s*63,10+d*1.6)}g.stroke();
 const h=o.wh;
 if(h=='rib'){for(const s of[-1,1])shp(g,()=>{g.moveTo(30,-40);g.quadraticCurveTo(30+s*20,-60,30+s*22,-40);g.quadraticCurveTo(30+s*20,-24,30,-40)},'#ef6f9b',2.6);shp(g,()=>el(g,30,-40,5.5,6),'#ffd1e0',2.6)}
 if(h=='hat'){shp(g,()=>el(g,0,-38,54,12),'#f3d27a');shp(g,()=>{g.moveTo(-28,-40);g.bezierCurveTo(-28,-76,28,-76,28,-40);g.quadraticCurveTo(0,-32,-28,-40)},'#f3d27a');shp(g,()=>{g.moveTo(-28,-41);g.quadraticCurveTo(0,-33,28,-41);g.lineTo(28,-50);g.quadraticCurveTo(0,-42,-28,-50);g.closePath()},'#e8432f',2)}
 if(h=='crown')shp(g,()=>{g.moveTo(-20,-36);g.lineTo(-25,-62);g.lineTo(-10,-50);g.lineTo(0,-68);g.lineTo(10,-50);g.lineTo(25,-62);g.lineTo(20,-36);g.quadraticCurveTo(0,-30,-20,-36)},'#ffd23d');
 g.restore()}
function neck(g,x,y,w,o){const n=WEAR[o.wn];if(!n)return;
 if(o.wn=='tie'){for(const s of[-1,1])shp(g,()=>{g.moveTo(x,y+4);g.lineTo(x+s*18,y-6);g.lineTo(x+s*18,y+14);g.closePath()},n.c,2.6);shp(g,()=>el(g,x,y+4,5,5),n.c,2.6);return}
 const h=o.wn=='muf'?16:9;shp(g,()=>g.roundRect(x-w,y-4,w*2,h,5),n.c,2.6);
 if(o.wn=='muf'){shp(g,()=>g.roundRect(x+w-20,y+4,14,30,3),n.c,2.6);g.fillStyle='#fff';g.fillRect(x+w-18.5,y+16,11,5);g.fillRect(x-w+10,y-2.5,6,13);g.fillRect(x-4,y-2.5,6,13)}
 else shp(g,()=>el(g,x,y+9,6.5,6.5),'#ffd23d',2.4)}
function drawCat(g,b,x,y,s,pose,t,o={}){
 g.save();g.translate(x,y);g.lineJoin=g.lineCap='round';
 if(!o.noshadow){g.fillStyle='#33206033';g.beginPath();el(g,0,(o.z||0),56*s,9*s);g.fill()}
 g.scale(s*(o.dir||1),s);const w=Math.sin(t*2.4),hk=o.baby?1.12:1,P=b.pat;
 const patch=(x0,y0,q)=>{ if(P=='spot'){for(let i=0;i<26;i++){const a=i*2.4,d=Math.sqrt(i)*11;g.fillStyle=b.dark;g.beginPath();el(g,x0+Math.cos(a)*d,y0+Math.sin(a)*d*.8,4.2,3.4,a);g.fill()}}if(P=='tortie'){for(let i=0;i<18;i++){const a=i*2.4,d=Math.sqrt(i)*13;g.fillStyle=b.dark2;g.beginPath();el(g,x0+Math.cos(a)*d,y0+Math.sin(a)*d*.8,8+i%3*3,5+i%2*3,a);g.fill()}}if(P=='calico'){g.fillStyle=b.dark2;g.beginPath();el(g,x0-28*q,y0-8,24,20,.3);g.fill();g.fillStyle=b.dark;g.beginPath();el(g,x0+30*q,y0+2,20,24,.3);g.fill()}};
 if(pose=='walk'||pose=='eat'||pose=='jump'){
  const v=pose=='walk'?Math.sin(t*(o.fast?18:10))*.45:pose=='jump'?.8:0,bob=pose=='walk'?Math.abs(Math.sin(t*(o.fast?18:10)))*3:0;
  if(pose=='jump')g.rotate(-.28);
  tail(g,b,-46,-50,-76,-60,-72+w*6,-98);
  leg(g,b,-34,-28,pose=='jump'?.9:-v);leg(g,b,28,-28,pose=='jump'?-1:v);
  g.translate(0,-bob);
  clipPat(g,()=>g.roundRect(-56,-70,106,49,24),b.base,()=>{patch(-8,-50,1);if(P=='tabby')strokes(g,b.dark,7,[[-38,-74,-33,-58,-37,-46],[-20,-74,-15,-58,-19,-44],[-2,-74,3,-58,-1,-44],[16,-74,21,-58,17,-46]]);if(b.belly){g.fillStyle=b.belly;g.beginPath();el(g,2,-20,46,11);g.fill()}shade(g,0,-18,60,14)});
  g.translate(0,bob);leg(g,b,-44,-28,pose=='jump'?.7:v);leg(g,b,38,-28,pose=='jump'?-1.2:-v);
  const hy=pose=='eat'?-46+Math.sin(t*9)*4:-86-bob;neck(g,38,hy+32,21,o);head(g,b,46,hy,.92*hk,{...o,eyes:pose=='eat'?'closed':o.eyes});
 }else if(pose=='sleep'){
  const br=1+Math.sin(t*1.8)*.025;g.save();g.scale(1,br);
  clipPat(g,()=>el(g,8,-32,62,33),b.base,()=>{patch(14,-38,1);if(P=='tabby')strokes(g,b.dark,7,[[6,-70,12,-54,6,-42],[26,-68,32,-52,27,-40],[46,-62,50,-48,47,-34]]);shade(g,8,0,70,16)});g.restore();
  tail(g,b,60,-20,40,2,-2,-6);head(g,b,-32,-32,.9*hk,{...o,eyes:'closed',tilt:-.12});
 }else if(pose=='belly'){
  const u=Math.sin(t*3)*4;tail(g,b,58,-16,88,-6,92,-34+w*5);
  clipPat(g,()=>el(g,8,-30,62,31),b.base,()=>{patch(14,-24,1);if(P=='tabby')strokes(g,b.dark,7,[[-20,-4,-14,-14,-18,-24],[6,2,10,-12,6,-22],[34,2,38,-12,34,-22]]);g.fillStyle=b.belly||'#ffffff66';g.beginPath();el(g,8,-42,44,17);g.fill()});
  for(const[x,y,a]of[[-22,-50,-.25],[-4,-54,.1],[34,-52,-.1],[52,-46,.3]]){g.save();g.translate(x,y);g.rotate(a+Math.sin(t*3+x)*.12);shp(g,()=>g.roundRect(-8,-20,16,28,8),b.leg||b.belly||b.base);g.fillStyle='#f3a3a0';g.beginPath();el(g,0,-13,4,3.4);g.fill();g.restore()}
  head(g,b,-48,-30+u*.2,.9*hk,{...o,tilt:-.95+Math.sin(t*1.4)*.08});
 }else if(pose=='stretch'){
  tail(g,b,-46,-62,-66,-84,-50+w*6,-112);leg(g,b,-34,-34,0,34);leg(g,b,-44,-34,0,34);
  leg(g,b,40,-14,-1.25,34);leg(g,b,48,-12,-1.3,34);
  clipPat(g,()=>{g.moveTo(-58,-52);g.bezierCurveTo(-54,-84,-20,-74,0,-60);g.bezierCurveTo(20,-48,52,-44,56,-24);g.bezierCurveTo(52,-4,20,-8,0,-22);g.bezierCurveTo(-20,-34,-56,-26,-58,-52);g.closePath()},b.base,()=>{patch(-10,-52,1);if(P=='tabby')strokes(g,b.dark,7,[[-38,-84,-33,-66,-37,-52],[-18,-80,-13,-62,-17,-48],[4,-68,9,-50,5,-38]])});
  head(g,b,60,-44,.92*hk,{...o,tilt:-.12});
 }else if(pose=='loaf'){
  tail(g,b,42,-12,74,-8,64,-30+w*4);
  clipPat(g,()=>{g.moveTo(-24,-54);g.bezierCurveTo(-60,-46,-62,0,-42,0);g.lineTo(42,0);g.bezierCurveTo(62,0,60,-46,24,-54);g.closePath()},b.base,()=>{patch(0,-30,1.2);if(P=='tabby')strokes(g,b.dark,7,[[-60,-30,-46,-28,-38,-32],[-60,-14,-46,-12,-38,-16],[60,-30,46,-28,38,-32],[60,-14,46,-12,38,-16]]);if(b.belly){g.fillStyle=b.belly;g.beginPath();el(g,0,-16,24,30);g.fill()}shade(g,0,2,60,14)});
  for(const s of[-1,1])shp(g,()=>el(g,s*12,-6,11,7),b.leg||b.belly||b.base,2.6);
  neck(g,0,-46,24,o);head(g,b,0,-78+Math.sin(t*1.8)*1.2,hk,o);
 }else{
  tail(g,b,34,-12,78,-10,70+w*6,-52+w*3);
  clipPat(g,()=>{g.moveTo(-22,-82);g.bezierCurveTo(-42,-60,-54,-30,-48,-8);g.quadraticCurveTo(-46,0,-34,0);g.lineTo(34,0);g.quadraticCurveTo(46,0,48,-8);g.bezierCurveTo(54,-30,42,-60,22,-82);g.closePath()},b.base,()=>{patch(0,-34,1);if(P=='tabby')strokes(g,b.dark,7,[[-56,-52,-40,-48,-28,-52],[-58,-34,-44,-30,-34,-34],[-58,-16,-46,-12,-38,-16],[56,-52,40,-48,28,-52],[58,-34,44,-30,34,-34],[58,-16,46,-12,38,-16]]);if(b.belly){g.fillStyle=b.belly;g.beginPath();el(g,0,-40,20,46);g.fill()}shade(g,0,2,56,16)});
  if(b.fur)shp(g,()=>{g.moveTo(-24,-70);g.lineTo(-18,-44);g.lineTo(-8,-52);g.lineTo(0,-36);g.lineTo(8,-52);g.lineTo(18,-44);g.lineTo(24,-70)},'#fffdf8',2.4);
  if(pose!='tatsu')leg(g,b,-11,-38,0,38,17);
  if(pose!='play'&&pose!='tatsu')leg(g,b,11,-38,0,38,17);
  neck(g,0,-74,22,o);head(g,b,0,-106+Math.sin(t*1.8)*1.2,hk,{...o,tilt:pose=='play'?Math.sin(t*6)*.08:o.tilt});
  if(pose=='tatsu')for(const s of[-1,1]){g.save();g.translate(s*24,-54);g.rotate(s*-2.5+Math.sin(t*9)*.1);shp(g,()=>g.roundRect(-9,-2,18,40,9),b.leg||b.belly||b.base);g.restore()}
  if(pose=='play'){g.save();g.translate(26,-52);g.rotate(-2.2+Math.sin(t*12)*.4);shp(g,()=>g.roundRect(-9,-2,18,44,9),b.leg||b.belly||b.base);g.fillStyle='#f3a3a0';g.beginPath();el(g,0,33,4.5,4);g.fill();g.restore()}
 }g.restore()}

const memo=new Map();
function art(b){let v=memo.get(b);if(!v){v={...b};if(b.base=='#2c2a31'){v.base='#4b4854';v.leg='#4b4854'}if(b.base=='#2f2c35'){v.base='#4a4752';v.leg='#fff'}if(b.pat=='point'&&!b.fur)v.leg=b.dark;if(b.pat=='rose')v.pat='spot';if(b.pat=='marble')v.pat='tabby';if(b.pat=='van'){v.van=1}if(b.pat=='smoke'||b.pat=='roan')v.base=Cat3D.mix(b.base,b.belly,.3);if(b.wh){v.belly='#ffffff';v.leg='#ffffff'}if(b.pat=='tux'&&b.base!='#2f2c35')v.leg='#fff';memo.set(b,v)}return v}
return{draw:(g,b,x,y,s,pose,t,o)=>drawCat(g,art(b),x,y,s,pose,t,o),shp:shp,el}};
