// 立体のねこ：形（距離関数から作る一枚の体）、骨、毛なみ、表情、ポーズ
window.Cat3D=(()=>{
'use strict';
const T3=THREE,V=(x,y,z)=>new T3.Vector3(x,y,z),cl=(v,a,b)=>v<a?a:v>b?b:v;
/* ---- 骨（静止時の位置。z+ が顔のほう） ---- */
const BN=[['hips','',0,.56,-.36],['spine','hips',0,.58,-.08],['chest','spine',0,.57,.2],['neck','chest',0,.66,.34],['head','neck',0,.84,.46],['earL','head',.15,1.05,.47],['earR','head',-.15,1.05,.47]];
for(const[s,n]of[[1,'L'],[-1,'R']])BN.push(['fu'+n,'chest',s*.12,.5,.2],['fl'+n,'fu'+n,s*.13,.29,.15],['fp'+n,'fl'+n,s*.13,.08,.21],['hu'+n,'hips',s*.12,.48,-.34],['hl'+n,'hu'+n,s*.16,.3,-.2],['hp'+n,'hl'+n,s*.15,.12,-.42]);
const TZ=[-.5,-.65,-.8,-.95,-1.1,-1.24];TZ.forEach((z,i)=>BN.push(['t'+i,i?'t'+(i-1):'hips',0,.64,z]));
const BI={},BP={};BN.forEach((b,i)=>{BI[b[0]]=i;BP[b[0]]=V(b[2],b[3],b[4])});
/* ---- 体の部品：骨, 始点, 終点, 太さ, なめらかさ ---- */
const PR=[];const cap=(b,a,c,ra,rb,k=.07)=>PR.push({b:BI[b],a,c,ra,rb,k}),elp=(b,a,r,k=.06)=>PR.push({b:BI[b],a,r,k});
cap('hips',[0,.55,-.4],[0,.55,-.24],.175,.18);cap('spine',[0,.545,-.2],[0,.54,.0],.18,.182,.09);cap('chest',[0,.54,.06],[0,.53,.24],.182,.178,.09);
cap('neck',[0,.58,.28],[0,.76,.42],.15,.15,.09);elp('head',[0,.91,.49],[.272,.228,.228],.07);
for(const s of[1,-1]){const n=s>0?'L':'R';elp('head',[s*.13,.855,.565],[.12,.1,.12],.07);elp('head',[s*.042,.832,.7],[.062,.052,.058],.035);
 cap('fu'+n,[s*.115,.5,.2],[s*.13,.3,.16],.1,.07);cap('fl'+n,[s*.13,.29,.155],[s*.13,.1,.205],.066,.056,.04);cap('fp'+n,[s*.13,.055,.22],[s*.13,.052,.285],.056,.062,.03);
 cap('hu'+n,[s*.115,.46,-.34],[s*.155,.32,-.24],.155,.105);cap('hl'+n,[s*.158,.29,-.22],[s*.15,.14,-.4],.085,.055,.05);cap('hp'+n,[s*.15,.1,-.41],[s*.15,.055,-.27],.05,.06,.03)}
elp('head',[0,.795,.675],[.05,.035,.05],.04);
TZ.forEach((z,i)=>cap('t'+i,[0,.64,z+(i?0:.04)],[0,.64,i<5?TZ[i+1]:-1.36],.056-.002*i,.054-.002*i,.03));
function pd(p,x,y,z){
 if(p.r){const X=x-p.a[0],Y=y-p.a[1],Z=z-p.a[2],r=p.r,k0=Math.hypot(X/r[0],Y/r[1],Z/r[2]),k1=Math.hypot(X/(r[0]*r[0]),Y/(r[1]*r[1]),Z/(r[2]*r[2]));return k1<1e-6?-r[1]:k0*(k0-1)/k1}
 const a=p.a,c=p.c,bx=c[0]-a[0],by=c[1]-a[1],bz=c[2]-a[2],X=x-a[0],Y=y-a[1],Z=z-a[2],h=cl((X*bx+Y*by+Z*bz)/(bx*bx+by*by+bz*bz),0,1);
 return Math.hypot(X-bx*h,Y-by*h,Z-bz*h)-(p.ra+(p.rb-p.ra)*h)}
function sdf(x,y,z){let d=9;for(const p of PR){const e=pd(p,x,y,z),k=p.k;if(e-d>k)continue;if(d-e>k){d=e;continue}const h=.5+.5*(d-e)/k;d=d+(e-d)*h-k*h*(1-h)}return d}
let GEO=null,CORE=null;
const EYES=[[.108,.93,.655],[-.108,.93,.655]];
function build(hi){
 const c=.029,x0=-.42,y0=-.05,z0=-1.47,nx=30,ny=43,nz=80,f=new Float32Array(nx*ny*nz),ix=(i,j,k)=>i+nx*(j+ny*k);
 for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)f[ix(i,j,k)]=sdf(x0+i*c,y0+j*c,z0+k*c);
 const pos=[],idx=[],vi=new Int32Array(nx*ny*nz).fill(-1);
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let n=0,X=0,Y=0,Z=0,m=0;const g=[];for(let q=0;q<8;q++){g[q]=f[ix(i+(q&1),j+(q>>1&1),k+(q>>2))];if(g[q]<0)m|=1<<q}if(!m||m==255)continue;
  for(let a=0;a<8;a++)for(const b of[1,2,4]){if(a&b)continue;const e=a|b;if((g[a]<0)==(g[e]<0))continue;const t=g[a]/(g[a]-g[e]);X+=(a&1)+(b==1?t:0);Y+=(a>>1&1)+(b==2?t:0);Z+=(a>>2)+(b==4?t:0);n++}
  vi[ix(i,j,k)]=pos.length/3;pos.push(x0+(i+X/n)*c,y0+(j+Y/n)*c,z0+(k+Z/n)*c)}
 for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const s=f[ix(i,j,k)]<0;
  const Q=(o,a,b,cc,d)=>{o?idx.push(a,b,cc,a,cc,d):idx.push(a,cc,b,a,d,cc)};
  if(s!=f[ix(i+1,j,k)]<0)Q(s,vi[ix(i,j-1,k-1)],vi[ix(i,j,k-1)],vi[ix(i,j,k)],vi[ix(i,j-1,k)]);
  if(s!=f[ix(i,j+1,k)]<0)Q(s,vi[ix(i-1,j,k-1)],vi[ix(i-1,j,k)],vi[ix(i,j,k)],vi[ix(i,j,k-1)]);
  if(s!=f[ix(i,j,k+1)]<0)Q(s,vi[ix(i-1,j-1,k)],vi[ix(i,j-1,k)],vi[ix(i,j,k)],vi[ix(i-1,j,k)])}
 const N=pos.length/3,nor=[],si=[],sw=[],fur=[],reg=[];
 for(let v=0;v<N;v++){let x=pos[v*3],y=pos[v*3+1],z=pos[v*3+2];const e=.004;let a=sdf(x+e,y,z)-sdf(x-e,y,z),b=sdf(x,y+e,z)-sdf(x,y-e,z),d=sdf(x,y,z+e)-sdf(x,y,z-e),l=Math.hypot(a,b,d)||1;a/=l;b/=l;d/=l;
  const D=sdf(x,y,z);pos[v*3]=x-=a*D;pos[v*3+1]=y-=b*D;pos[v*3+2]=z-=d*D;nor.push(a,b,d);
  const w={};for(const p of PR){const q=1/Math.pow(Math.max(pd(p,x,y,z),0)+.022,3.2);w[p.b]=Math.max(w[p.b]||0,q)}
  const o=Object.entries(w).sort((m,n)=>n[1]-m[1]).slice(0,4),t=o.reduce((m,n)=>m+n[1],0);for(let q=0;q<4;q++){si.push(+o[q][0]);sw.push(o[q][1]/t)}
  let L=1;const eye=Math.min(...EYES.map(E=>Math.hypot(x-E[0],y-E[1],z-E[2])));
  if(z>.42&&y>.74){L=.62;if(y>1.02)L=.5;const front=cl((z-.58)/.12,0,1);L=L*(1-front)+.16*front;if(Math.abs(x)>.19&&y<.93)L=1.25;L*=cl((eye-.085)/.05,.12,1)}
  else if(z<-.5&&y>.52)L=1.15;else if(z>.2&&y>.42&&y<.74)L=1.35;else if(y<.34)L=.3+.7*cl((y-.1)/.24,0,1);
  if(y<.1)L=.2;fur.push(L);reg.push(0)}
 // 耳
 for(const s of[1,-1]){const R=10,S=18,o=pos.length/3,ps=[],b=V(s*.158,1.045,.475),dir=V(s*.27,1,-.04).normalize(),rt=V(1,-s*.27,0).normalize(),fw=V(s*.3,.05,1).normalize();
  for(let i=0;i<=R;i++){const t=i/R,w=.112*Math.pow(1-t,.7)*(1+.25*t),dp=.055*(1-t*.8);for(let j=0;j<S;j++){const h=j/S*6.2832,sn=Math.sin(h),p=b.clone().addScaledVector(dir,t*.215).addScaledVector(rt,Math.cos(h)*w).addScaledVector(fw,sn>0?-sn*dp*.45*(1-t):sn*dp);ps.push(p)}}
  const nn=ps.map(()=>V(0,0,0)),tr=[];for(let i=0;i<R;i++)for(let j=0;j<S;j++){const a=i*S+j,b2=i*S+(j+1)%S,c2=a+S,d2=b2+S;tr.push([a,c2,b2],[b2,c2,d2])}
  for(const[a,b2,c2]of tr){const n=ps[b2].clone().sub(ps[a]).cross(ps[c2].clone().sub(ps[a]));for(const q of[a,b2,c2])nn[q].add(n);idx.push(o+a,o+b2,o+c2)}
  ps.forEach((p,i)=>{const j=i%S,t=(i/S|0)/R;pos.push(p.x,p.y,p.z);const n=nn[i].normalize();nor.push(n.x,n.y,n.z);const h=j/S*6.2832,inn=Math.sin(h)>.18;si.push(BI[s>0?'earL':'earR'],BI.head,0,0);const w=cl(t*4,0,1);sw.push(w,1-w,0,0);fur.push(inn?.22+.5*cl(.3-t,0,1):.3);reg.push(inn?1:.35)})}
 const at=(a,n,I)=>new T3.BufferAttribute(I?new Uint16Array(a):new Float32Array(a),n);
 CORE=new T3.BufferGeometry();GEO=new T3.InstancedBufferGeometry();
 for(const g of[CORE,GEO]){g.setAttribute('position',at(pos,3));g.setAttribute('normal',at(nor,3));g.setAttribute('skinIndex',at(si,4,1));g.setAttribute('skinWeight',at(sw,4));g.setAttribute('aFur',at(fur,1));g.setAttribute('aReg',at(reg,1));g.setIndex(idx)}
 CORE.setAttribute('aL',at(new Array(pos.length/3).fill(0),1));
 GEO.setAttribute('aL',new T3.InstancedBufferAttribute(new Float32Array(hi),1));GEO.instanceCount=0;Cat.tris=idx.length/3}
/* 層の並び：少ない枚数で描いても均等になる順 */
const LAY=n=>Array.from({length:n},(_,i)=>(i+1)/n);
const LG={};function layers(n){if(LG[n])return LG[n];const g=new T3.InstancedBufferGeometry();for(const k in GEO.attributes)if(k!='aL')g.setAttribute(k,GEO.attributes[k]);g.setIndex(GEO.index);g.setAttribute('aL',new T3.InstancedBufferAttribute(new Float32Array(LAY(n)),1));g.instanceCount=n;return LG[n]=g}
/* ---- 光 ---- */
const LIGHT={uSun:{value:V(.45,.8,.55)},uSunC:{value:new T3.Color(1,.95,.85)},uSky:{value:new T3.Color(.62,.66,.75)},uGr:{value:new T3.Color(.5,.38,.28)}};
const NOI=`float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
const VS=`#include <common>
#include <skinning_pars_vertex>
attribute float aFur;attribute float aReg;attribute float aL;uniform float uLen,uCu;varying vec3 vP;varying vec3 vN;varying vec3 vW;varying float vL;varying float vR;varying float vF;
void main(){
#include <beginnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
 vP=position;vL=aL;vR=aReg;vF=aFur;float len=uLen*aFur;
 vec3 comb=position.z<-.5?vec3(0.,-.25,-1.):(position.z>.42&&position.y>.74?vec3(position.x*1.6,-.35,-.55):vec3(0.,-.65,-.75));comb-=normal*dot(comb,normal);
 vec3 transformed=position+normal*len*aL*.86+comb*len*aL*aL*.75;if(uCu>0.){vec3 cw=vec3(sin(position.y*62.+position.z*30.+aL*4.),sin(position.z*58.+position.x*40.+aL*3.),sin(position.x*66.+position.y*34.+aL*4.));transformed+=(cw-normal*dot(cw,normal))*len*aL*.42*uCu;}
#include <skinning_vertex>
 vec4 w=modelMatrix*vec4(transformed,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*objectNormal);
 gl_Position=projectionMatrix*viewMatrix*w;}`;
const FS=`uniform vec3 uBase,uBelly,uDark,uDark2,uSunC,uSky,uGr,uSun;uniform int uPat;uniform float uDirt,uGlow,uWh,uHl;varying vec3 vP;varying vec3 vN;varying vec3 vW;varying float vL;varying float vR;varying float vF;
${NOI}
vec2 cel(vec3 p){vec3 i=floor(p),f=fract(p);float d=9.,k=0.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 g=vec3(float(x),float(y),float(z)),c=i+g;vec3 o=.5+.34*(vec3(h3(c+3.1),h3(c+17.7),h3(c+31.3))*2.-1.);float e=length(g+o-f);if(e<d){d=e;k=h3(c+5.5);}}return vec2(d,k);}
vec3 coat(vec3 p,out float ear){
 float ax=abs(p.x);bool hd=p.z>.38&&p.y>.72;bool tl=p.z<-.52&&p.y>.5;bool ea=vR>.2;ear=step(.7,vR);vec3 c=uBase;
 float muz=1.-smoothstep(.085,.135,length((p-vec3(0.,.825,.71))*vec3(.85,1.,.7)));
 float bel=smoothstep(.45,.385,p.y)*(1.-smoothstep(.09,.14,ax))*step(-.5,p.z)*(hd?0.:1.);
 float che=(hd?0.:1.)*smoothstep(.24,.34,p.z)*(1.-smoothstep(.1,.16,ax))*step(.36,p.y);
 float paw=1.-smoothstep(.09,.13,p.y);
 float wob=n3(p*9.)*2.2;
 if(uPat==1){float s=0.;
  if(tl)s=smoothstep(.1,.5,sin(p.z*40.));
  else if(hd){float m=smoothstep(.96,1.,p.y)*smoothstep(.2,.7,cos(p.x*62.))*(1.-smoothstep(.1,.13,ax))*step(.42,p.z);float ck=smoothstep(.16,.2,ax)*smoothstep(.25,.7,sin(p.y*68.+p.z*10.))*step(p.y,.97);float bk=(1.-smoothstep(.5,.56,p.z))*smoothstep(.3,.8,sin(p.x*48.+1.57))*.8;s=max(max(m,ck),bk);if(ea)s=.25;}
  else{s=smoothstep(.15,.65,sin(p.z*36.+wob+ax*5.))*smoothstep(.4,.52,p.y);s=max(s,(1.-smoothstep(.02,.045,ax))*step(.68,p.y));if(p.y<.44&&ax>.05)s=max(s,smoothstep(.35,.7,sin(p.y*58.+wob*.5))*smoothstep(.11,.17,p.y)*.8);}
  c=mix(c,uDark,s);c=mix(c,uBelly,max(max(muz,bel),max(che*.85,paw*.9)));}
 else if(uPat==2){float a=n3(p*3.6+vec3(4.2,1.,7.)),b=n3(p*3.4+vec3(9.,3.3,2.));if(hd){float j=(n3(p*13.)-.5)*.09;a=p.x+j>.035-(p.y-.95)*.12&&p.y+j>.9-ax*.2?1.:0.;b=p.x+j<-.05+(p.y-.95)*.2&&p.y-j>.88-ax*.2?1.:0.;}if(tl){b=1.;a=sin(p.z*14.)>.3?1.:0.;}
  c=mix(c,uDark2,smoothstep(.54,.57,a));c=mix(c,uDark,smoothstep(.55,.58,b)*(1.-smoothstep(.54,.57,a)));if(!hd)c=mix(c,uBase,max(max(bel,paw),che));}
 else if(uPat==3){float bl=hd?(1.-smoothstep(0.,.02,ax-(.012+max(0.,1.02-p.y)*.62*step(p.y,1.02))))*step(.52,p.z):0.;float low=hd?smoothstep(.84,.82,p.y):0.;float tp=tl?1.-smoothstep(-1.24,-1.2,p.z):0.;
  c=mix(c,uBelly,max(max(max(bl,low),max(bel,che)),max(max(muz,1.-smoothstep(.15,.17,p.y)),tp)));}
 else if(uPat==4){float d=hd?1.-smoothstep(.12,.27,length((p-vec3(0.,.88,.72))*vec3(.9,1.,.8))):0.;if(ea)d=.95;if(tl)d=smoothstep(-.5,-.8,p.z);if(!hd&&!tl)d=smoothstep(.36,.1,p.y);c=mix(c,uDark,d*.92);}
 else if(uPat==5||uPat==6){float s=0.,m=0.;
  if(tl)s=smoothstep(.1,.5,sin(p.z*34.));
  else if(hd){float q=smoothstep(.96,1.,p.y)*smoothstep(.2,.7,cos(p.x*62.))*(1.-smoothstep(.1,.13,ax))*step(.42,p.z);float ck=smoothstep(.16,.2,ax)*smoothstep(.25,.7,sin(p.y*68.+p.z*10.))*step(p.y,.97);s=max(q,ck);if(ea)s=.3;}
  else{vec2 v=cel(p*(uPat==6?vec3(8.5,9.5,7.):vec3(12.,12.,10.)));float rr=.33+.1*v.y;s=1.-smoothstep(rr-.05,rr+.03,v.x);if(uPat==6)m=1.-smoothstep(rr*.45,rr*.62,v.x);if(p.y<.3)s=max(s*.5,smoothstep(.35,.7,sin(p.y*56.)));s=max(s,(1.-smoothstep(.015,.035,ax))*step(.7,p.y));}
  c=mix(c,uDark,s);c=mix(c,uDark2,m*.9);c=mix(c,uBelly,max(max(muz,bel*.8),max(che*.6,paw*.5)));}
 else if(uPat==7){float s=0.;
  if(tl)s=smoothstep(-.1,.4,sin(p.z*30.));
  else if(hd){float q=smoothstep(.96,1.,p.y)*smoothstep(.2,.7,cos(p.x*62.))*(1.-smoothstep(.1,.13,ax))*step(.42,p.z);float ck=smoothstep(.16,.2,ax)*smoothstep(.1,.6,sin(p.y*50.+p.z*14.))*step(p.y,.97);s=max(q,ck);if(ea)s=.25;}
  else{vec2 q=vec2((p.z+.12)*.85,p.y-.53);float w=n3(p*6.)*1.7;s=smoothstep(-.05,.4,sin(length(q)*40.-1.4+w+ax*3.));s*=smoothstep(.36,.46,p.y);s=max(s,(1.-smoothstep(.02,.05,ax))*step(.68,p.y));if(p.y<.4)s=max(s,smoothstep(.3,.7,sin(p.y*46.)));}
  c=mix(c,uDark,s);c=mix(c,uBelly,max(max(muz,bel),max(che*.7,paw*.6)));}
 else if(uPat==8){float t=h3(floor(p*96.));float up=hd?.5:smoothstep(.3,.75,p.y);c=mix(c,uDark,smoothstep(.55,.95,t)*.6*up+.22*up);if(tl)c=mix(c,uDark,.45+.5*smoothstep(-1.1,-1.3,p.z));if(ea)c=mix(c,uDark,.5);if(hd){float q=smoothstep(.96,1.,p.y)*smoothstep(.2,.7,cos(p.x*62.))*(1.-smoothstep(.1,.13,ax))*step(.42,p.z);c=mix(c,uDark,q*.55);}c=mix(c,uBelly,max(max(muz*.9,bel*.8),che*.6));}
 else if(uPat==9){float a=n3(p*10.+3.)*.62+n3(p*24.)*.38;if(hd)a+=p.x>0.?.05:-.03;c=mix(c,uDark2,smoothstep(.5,.55,a));}
 else if(uPat==10){float j=(n3(p*14.)-.5)*.06;float d=0.;if(hd)d=smoothstep(.95,.99,p.y+j-(.05-ax)*.8*step(ax,.05))*(ea?.9:1.);if(tl)d=1.;c=mix(c,uDark2,d);if(tl)c=mix(c,uDark,smoothstep(.2,.6,sin(p.z*34.))*.5);}
 else if(uPat==11){float t=smoothstep(.12,.85,vL);if(hd||ea)t=max(t,.55);c=mix(uBelly,uBase,t);c=mix(c,uBelly,max(muz*.5,max(bel,che*.7)*.7));}
 else if(uPat==12){float t=step(.5,h3(floor(p*88.)));c=mix(uBase,uBelly,t*.4);float m=hd?1.-smoothstep(.1,.2,length((p-vec3(0.,.86,.72))*vec3(.8,1.,.8))):0.;c=mix(c,uDark2,m*.85);if(ea)c=mix(c,uDark2,.5);if(!hd&&p.y<.2)c=mix(c,uDark2,.55);}
 else c=mix(c,uBelly,max(max(muz*.6,bel*.7),che*.5));
 if(uWh>0.){float bl=hd?(1.-smoothstep(0.,.02,ax-(.01+max(0.,1.-p.y)*.5*step(p.y,1.))))*step(.52,p.z):0.;float w=max(max(muz,1.-smoothstep(.13+.1*uWh,.17+.1*uWh,p.y)),max(bel,che));if(uWh>.7)w=max(w,bl);if(uWh>.45)c=mix(c,vec3(.96,.94,.9),w);else c=mix(c,vec3(.96,.94,.9),1.-smoothstep(.13,.16,p.y));}
 return c;}
void main(){
 float len=vF;float s2=1.;
 if(vL>.001){vec3 q=vP*104.;vec3 id=floor(q);float h=h3(id);float hh=mix(.5,1.,h);vec3 f=fract(q)-.5-(vec3(h3(id+7.),h3(id+13.),h3(id+29.))-.5)*.5;float r=length(f);if(r>.72*(1.-vL/hh*.88)+.04||vL>hh)discard;s2=mix(1.,.82+.36*h3(id+3.),clamp(vF*1.8-.35,0.,1.));}
 float ear;vec3 c=coat(vP+(vec3(h3(floor(vP*104.)))-.5)*.012*vF,ear);
 c=mix(c,vec3(.78,.42,.38)*(.55+.6*max(uBase.g,.25)),ear*.85);
 if(uHl>0.){vec3 p=vP;float w=sin(p.y*95.+n3(p*13.)*9.+abs(p.x)*22.);c*=1.-.12*smoothstep(.35,.95,w)*(p.y>.5?1.:.35)*step(vR,.2);c=mix(c,c*vec3(1.08,.86,.82),.4);}
 c=mix(c,c*vec3(.62,.54,.42),uDirt*smoothstep(.35,.75,n3(vP*7.)+.15));
 vec3 N=normalize(vN),E=normalize(cameraPosition-vW);float nl=dot(N,uSun);
 float ao=mix(.52,1.06,pow(vL,.7));ao=mix(1.,ao,clamp(vF*1.4,.25,1.));if(uHl>0.)ao=.96;c*=ao*s2;
 vec3 li=mix(uGr,uSky,N.y*.5+.5)+uSunC*pow(clamp(nl*.55+.45,0.,1.),1.5);
 float rim=pow(1.-clamp(dot(N,E),0.,1.),2.6);
 vec3 o=c*li+rim*(uSky*.2+uSunC*.16*clamp(nl+.4,0.,1.))*(.35+vL*.65)*(.35+c);
 o+=uGlow*vec3(.25,.2,.1)*rim;
 gl_FragColor=vec4(o,1.);
 #include <encodings_fragment>
}`;
const EVS=`varying vec3 vD;varying vec3 vN;varying vec3 vW;void main(){vD=normalize(position);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`;
const EFS=`uniform vec3 uIris,uSky,uSunC;uniform float uPup;uniform vec2 uLook;varying vec3 vD;varying vec3 vN;varying vec3 vW;
void main(){vec2 p=vD.xy-uLook*.3;float r=length(p);vec3 c=mix(uIris*1.25,uIris*.55,smoothstep(.1,.85,r+vD.y*.35));float a=atan(p.y,p.x);c*=.9+.16*sin(a*34.)*smoothstep(.15,.5,r);
 float w=mix(.13,.56,uPup),h=mix(.62,.66,uPup);float q=length(p/vec2(w,h));c=mix(vec3(.012,.008,.014),c,smoothstep(.93,1.05,q));c=mix(c,vec3(.03,.016,.014),smoothstep(.78,.9,r));if(vD.z<0.)c=vec3(.03,.016,.014);
 c*=.55+uSky+uSunC*.35;
 vec2 g=vD.xy-vec2(-.26,.36);c=mix(c,vec3(1.25),1.-smoothstep(.15,.19,length(g)));g=vD.xy-vec2(.27,-.3);c=mix(c,vec3(1.),(1.-smoothstep(.06,.1,length(g)))*.75);
 vec3 E=normalize(cameraPosition-vW);c+=pow(1.-clamp(dot(normalize(vN),E),0.,1.),3.)*uSky*.4;
 gl_FragColor=vec4(c,1.);
 #include <encodings_fragment>
}`;
const col=h=>new T3.Color(h).convertSRGBToLinear();
const PAT={tabby:1,calico:2,tux:3,point:4,spot:5,rose:6,marble:7,tick:8,tortie:9,van:10,smoke:11,roan:12};
const flat=(c,x={})=>{const m=new T3.MeshStandardMaterial({color:col(c),roughness:.75,...x});return m};
const tube=(pts,r,m,n=14)=>new T3.Mesh(new T3.TubeGeometry(new T3.CatmullRomCurve3(pts),n,r,6),m);
/* ---- ポーズ ---- */
const STAND={y:0,roll:0,hx:0,hy:.56,hz:-.36,hp:0,hw:0,hr:0,sp:0,sy:0,cp:0,cy:0,np:0,ny:0,dp:0,dy:0,dr:0,
 lx:.13,ly:.08,lz:.21,lp:0,rx:-.13,ry:.08,rz:.21,rp:0,bx:.15,by:.12,bz:-.42,bp:0,cx:-.15,ccy:.12,cz:-.42,ccp:0,tp:.75,tc:.18,ty:0,tw:0,ear:0,eye:1,mouth:0,pup:.6};
const both=(o,l,b)=>{if(l){o.lx=l[0];o.rx=-l[0];o.ly=o.ry=l[1];o.lz=o.rz=l[2];o.lp=o.rp=l[3]||0}if(b){o.bx=b[0];o.cx=-b[0];o.by=o.ccy=b[1];o.bz=o.cz=b[2];o.bp=o.ccp=b[3]||0}return o};
const POSE={stand:{},
 sit:both({hy:.235,hz:-.2,hp:-.86,sp:-.12,cp:.12,np:.12,tp:.62,tc:-.02,ty:.5,tw:.42},[.075,.08,.2],[.19,.052,-.17,-.5]),
 loaf:both({hy:.225,hz:-.3,sp:-.06,cp:-.05,np:-.25,tp:-.18,tc:-.03,ty:.6,tw:.45},[.09,.07,.17,.1],[.19,.055,-.3,-.5]),
 sleep:both({hy:.19,hz:-.2,hx:-.16,hw:.15,hr:.2,sy:.75,cy:.75,sp:.03,cp:.04,np:.95,ny:1.95,dp:.42,dy:2.25,dr:.3,tp:-.32,tc:-.0,ty:-.5,tw:-.42,eye:0},[.12,.08,.2],[.16,.06,-.05,-.4]),
 crouch:both({hy:.36,hz:-.36,hp:.16,sp:.06,cp:.0,np:.35,tp:-.1,tc:.06,pup:.95,ear:.1},[.13,.07,.27],[.17,.08,-.42,-.3]),
 eat:both({hy:.55,hp:.32,sp:.1,cp:.05,np:1.15,dp:.55,tp:.2,tc:.1,eye:0},[.13,.08,.24],null),
 stretch:both({hy:.62,hz:-.4,hp:.55,sp:.12,cp:-.25,np:-.35,dp:-.35,tp:.9,tc:.12,eye:.05,mouth:.9,ear:.5},[.12,.05,.52,-.2],[.15,.12,-.46]),
 belly:both({roll:2.55,y:.36,hy:.4,hp:.25,sp:.1,cp:.2,np:.4,dp:.35,dr:-.25,tp:.2,tc:.12,ty:.5,eye:.75},[.12,.16,.36,1.2],[.2,.1,-.12,.8])};
for(const k in POSE)POSE[k]={...STAND,...POSE[k]};
const LONG={roll:0,y:1};
class Cat{
 constructor(){
  if(!GEO)build(LAY(1));
  this.g=new T3.Group();this.b=new T3.Group();this.g.add(this.b);this.bones=BN.map(b=>{const o=new T3.Bone();o.name=b[0];return o});this.o={};
  BN.forEach((b,i)=>{const o=this.bones[i];this.o[b[0]]=o;const p=b[1]?BP[b[1]]:V(0,0,0);o.position.copy(BP[b[0]]).sub(p);if(b[1])this.o[b[1]].add(o)});
  this.b.add(this.bones[0]);this.b.updateMatrixWorld(true);const sk=new T3.Skeleton(this.bones);
  this.u={uLen:{value:.05},uBase:{value:col('#fff')},uBelly:{value:col('#fff')},uDark:{value:col('#333')},uDark2:{value:col('#f93')},uPat:{value:0},uDirt:{value:0},uGlow:{value:0},uCu:{value:0},uWh:{value:0},uHl:{value:0},...LIGHT};
  const mk=()=>new T3.ShaderMaterial({uniforms:this.u,vertexShader:VS,fragmentShader:FS,skinning:true});
  this.mat=mk();this.core=new T3.SkinnedMesh(CORE,this.mat);this.fur=new T3.SkinnedMesh(layers(12),this.mat);
  for(const m of[this.core,this.fur]){m.frustumCulled=false;this.b.add(m);m.bind(sk,new T3.Matrix4())}this.core.castShadow=true;
  const hd=this.o.head,H=BP.head,rel=(x,y,z)=>V(x,y,z).sub(H);
  this.eu={uIris:{value:col('#7b4')},uPup:{value:.4},uLook:{value:new T3.Vector2()},uSky:LIGHT.uSky,uSunC:LIGHT.uSunC};
  this.eu2={...this.eu,uIris:{value:col('#7b4')}};const em=new T3.ShaderMaterial({uniforms:this.eu,vertexShader:EVS,fragmentShader:EFS}),em2=new T3.ShaderMaterial({uniforms:this.eu2,vertexShader:EVS,fragmentShader:EFS}),eg=new T3.SphereGeometry(1,24,18);
  this.lidM=new T3.MeshLambertMaterial({color:'#888'});const dk=new T3.MeshBasicMaterial({color:col('#24161a')});this.lids=[];
  this.arcM=new T3.MeshBasicMaterial({color:'#222'});this.arcs=[];EYES.forEach((e,i)=>{const s=i?-1:1,q=new T3.Group();q.position.copy(rel(...e));q.rotation.y=s*.34;q.rotation.x=-.06;q.rotation.z=-s*.34;const m=new T3.Mesh(eg,i?em2:em);m.scale.setScalar(.082);m.rotation.z=s*.34;q.add(m);
   const lid=new T3.Group(),d=new T3.Mesh(new T3.SphereGeometry(.087,20,10,0,6.2832,0,Math.PI/2),this.lidM),ln=new T3.Mesh(new T3.TorusGeometry(.0865,.005,6,24,Math.PI),dk);ln.rotation.x=Math.PI/2;lid.add(d,ln);q.add(lid);this.lids.push(lid);hd.add(q);
   const c=new T3.Group();c.position.copy(q.position);c.rotation.set(-.06,s*.42,0);const a=[-1,-.5,0,.5,1].map(k=>V(k*.056,.03-k*k*.034,.087-k*k*.012));c.add(tube(a,.0058,this.arcM));this.arcs.push(c);hd.add(c)});
  const nm=this.noseM=flat('#d98a86',{roughness:.35}),nose=new T3.Mesh(new T3.SphereGeometry(1,16,12),nm);nose.scale.set(.027,.018,.018);nose.position.copy(rel(0,.868,.752));hd.add(nose);const n2=new T3.Mesh(new T3.SphereGeometry(1,10,8),nm);n2.scale.set(.012,.014,.012);n2.position.copy(rel(0,.853,.755));hd.add(n2);
  const mm=this.mouthM=new T3.MeshBasicMaterial({color:col('#3a2224')});this.ml=[tube([rel(0,.845,.762),rel(0,.826,.76)],.0032,mm,4)];for(const s of[1,-1])this.ml.push(tube([rel(0,.826,.76),rel(s*.022,.811,.757),rel(s*.05,.817,.742),rel(s*.066,.832,.725)],.0032,mm));hd.add(...this.ml);
  this.mo=new T3.Mesh(new T3.SphereGeometry(1,16,12),flat('#7d2b33'));this.mo.position.copy(rel(0,.798,.727));hd.add(this.mo);this.tong=new T3.Mesh(new T3.SphereGeometry(1,12,10),flat('#ee8f96'));this.tong.position.copy(rel(0,.786,.742));hd.add(this.tong);
  this.wm=new T3.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.75});for(const s of[1,-1])for(const k of[0,1,2])hd.add(tube([rel(s*.06,.842-k*.014,.735),rel(s*.2,.86-k*.03,.745),rel(s*.36,.85-k*.055,.68)],.0016,this.wm));
  this.P={...POSE.sit};this.pose='sit';this.add={};this.t=Math.random()*9;this.blink=2;this.look={x:0,y:0};this.lk={x:0,y:0};this.wear={};this.headS=1;this.nk=.9;this.k=7;this.gait=0;this.sq=0;this.setBreed({base:'#ccc',eye:'#7b4'})}
 setBreed(b){const u=this.u;u.uBase.value=col(b.base);u.uBelly.value=col(b.belly||(b.pat=='point'||b.pat=='calico'?b.base:mixH(b.base,'#ffffff',.18)));u.uDark.value=col(b.dark||'#333');u.uDark2.value=col(b.dark2||'#f93');u.uPat.value=PAT[b.pat]||0;u.uLen.value=b.hl?.002:b.fur?(b.fur>1?b.fur:.092):b.fur3?b.fur3:.052;u.uCu.value=b.cu||0;u.uWh.value=b.wh||0;u.uHl.value=b.hl?1:0;this.fur.visible=!b.hl;this.eu2.uIris.value=col(b.eye2||b.eye);
  this.eu.uIris.value=col(b.eye);const face=b.pat=='point'?b.dark:b.base;this.lidM.color=col(mixH(face,'#000000',.12));this.dark=lum(face)<.25;this.arcM.color=col(this.dark?'#e9d9c4':'#3a2224');this.mouthM.color=col(this.dark?'#0d090b':'#4a2a2a');this.noseM.color=col(b.pat=='point'?'#5a3a38':this.dark?'#4a3236':'#dc8a86');this.fold=b.fold;this.br=b;this.sh={L:b.L||1,T:b.T||1,e:b.er||1,cr:b.cr||0,hw:b.hw||1,hz:b.hz||1,bw:b.bw||1};const h=this.sh;this.b.scale.set((b.sz||1)*h.bw,b.sz||1,b.sz||1)}
 setLayers(n){if(this.fur.geometry!==layers(n))this.fur.geometry=layers(n)}
 setWear(n,h){if(this.wear.n===n&&this.wear.h===h)return;for(const m of[this.wn,this.wh])if(m)m.parent.remove(m);this.wn=this.wh=null;this.wear={n,h};const w=wearMesh(n);if(w){this.wn=w;this.o.neck.add(w)}const q=wearMesh(h);if(q){this.wh=q;this.o.head.add(q)}}
 /* 毎フレーム：目標ポーズへなめらかに寄せる */
 update(dt,o={}){
  this.t+=dt;const t=this.t,P=this.P,G=POSE[this.pose],A=this.add,k=1-Math.exp(-dt*(o.k||this.k));for(const q in G)P[q]+=(G[q]+(A[q]||0)-P[q])*k;
  this.lk.x+=(this.look.x-this.lk.x)*Math.min(1,dt*6);this.lk.y+=(this.look.y-this.lk.y)*Math.min(1,dt*6);
  const X={...P};
  // 息・しっぽ・耳
  const slp=this.pose=='sleep',br=Math.sin(t*(slp?1.6:2.6));X.hy+=br*.004;const chS=1+br*(slp?.022:.012);
  if(this.pose!='sleep'&&this.pose!='belly'){X.dy+=this.lk.x*.95;X.dp+=this.lk.y*.6;X.ny+=this.lk.x*.35;X.np+=this.lk.y*.15}
  const H=this.sh;if(H.L<1){X.hy-=(1-H.L)*.46*cl((X.hy-.27)/.22,0,1);if(X.hp<-.3)X.hp*=1-(1-H.L)*1.25}
  const v=this.gait;if(v>.02){this.ph=(this.ph||0)+dt*(3.2+v*5.2);const run=v>1.6,st=Math.min(.17,.075+v*.05),a=this.ph*3.1,m=Math.min(1,v*3);
   const leg=(p)=>{const s=(((a+p)/6.2832)%1+1)%1;return s<.6?[st*(1-s/.6*2),0]:[st*(-1+(s-.6)/.4*2),Math.sin((s-.6)/.4*Math.PI)*(.07+.05*Math.min(v,2)/2)]};
   const ps=run?[0,.7,3.4,4.0]:[0,3.1416,4.4,1.26];let q=leg(ps[0]);X.lz+=q[0]*m;X.ly+=q[1]*m;X.lp+=q[1]*4*m;q=leg(ps[1]);X.rz+=q[0]*m;X.ry+=q[1]*m;X.rp+=q[1]*4*m;q=leg(ps[2]);X.bz+=q[0]*m;X.by+=q[1]*m;X.bp+=q[1]*3*m;q=leg(ps[3]);X.cz+=q[0]*m;X.ccy+=q[1]*m;X.ccp+=q[1]*3*m;
   X.hy+=Math.sin(a*2)*.009*m;X.sp+=run?Math.sin(a)*.22*m:0;X.hp-=run?Math.sin(a+.6)*.12*m:0;X.sy+=Math.sin(a)*.06*m;X.dp-=X.hp*.2}
  const B=this.o,E=(p,y=0,r=0)=>new T3.Quaternion().setFromEuler(new T3.Euler(p,y,r,'YXZ'));
  this.b.rotation.z=X.roll;this.b.position.y=X.y;
  const pH=V(X.hx,X.hy,X.hz),qH=E(X.hp,X.hw,X.hr);B.hips.position.copy(pH);B.hips.quaternion.copy(qH);
  const qs=E(X.sp,X.sy),qS=qH.clone().multiply(qs);B.spine.quaternion.copy(qs);const pS=B.spine.position.clone().applyQuaternion(qH).add(pH);
  const qc=E(X.cp,X.cy),qC=qS.clone().multiply(qc);B.chest.quaternion.copy(qc);const pC=B.chest.position.clone().applyQuaternion(qS).add(pS);B.chest.scale.set(chS,chS,1);
  const qN=E(X.np,X.ny);B.neck.quaternion.copy(qC.clone().invert().multiply(qN));B.head.quaternion.copy(qN.clone().invert().multiply(E(X.dp,X.dy,X.dr)));B.head.scale.set(this.headS*H.hw/H.bw,this.headS,this.headS*H.hz);B.head.position.copy(BP.head).sub(BP.neck).multiplyScalar(this.nk||1);
  const ik=(u,l,f,pP,qP,tx,ty,tz,fp,pole,yaw=0)=>{const A0=B[u].position.clone().applyQuaternion(qP).add(pP),ru=BP[l].clone().sub(BP[u]),rl=BP[f].clone().sub(BP[l]),a=ru.length()*H.L,b=rl.length()*H.L,D=V(tx,ty,tz).sub(A0);B[u].scale.setScalar(H.L);B[f].scale.setScalar(1/H.L*(H.L<1?.95:1));let d=cl(D.length(),.06,(a+b)*.995);D.normalize();
   const x=(a*a-b*b+d*d)/(2*d),h=Math.sqrt(Math.max(0,a*a-x*x)),pp=pole.clone().addScaledVector(D,-pole.dot(D)).normalize(),M=D.clone().multiplyScalar(x).addScaledVector(pp,h),En=D.clone().multiplyScalar(d);
   const U=new T3.Quaternion().setFromUnitVectors(ru.normalize(),M.clone().normalize()),L=new T3.Quaternion().setFromUnitVectors(rl.normalize(),En.sub(M).normalize());
   B[u].quaternion.copy(qP.clone().invert().multiply(U));B[l].quaternion.copy(U.clone().invert().multiply(L));B[f].quaternion.copy(L.clone().invert().multiply(E(fp,yaw)))};
  const fb=V(0,.05,-1),kf=(s)=>V(s*.35,.25,1);const cw=slp?X.hw+X.sy+X.cy:0;
  if(slp){const F=(s,x,y,z)=>V(s*x,y,z).applyQuaternion(E(0,cw)).add(V(pC.x,0,pC.z)),H=(s,x,y,z)=>V(s*x,y,z).applyQuaternion(E(0,X.hw)).add(V(pH.x,0,pH.z));let q=F(1,.1,.07,.2);ik('fuL','flL','fpL',pC,qC,q.x,q.y,q.z,.2,fb.clone().applyQuaternion(E(0,cw)),cw);q=F(-1,.1,.07,.17);ik('fuR','flR','fpR',pC,qC,q.x,q.y,q.z,.2,fb.clone().applyQuaternion(E(0,cw)),cw);q=H(1,.2,.06,.02);ik('huL','hlL','hpL',pH,qH,q.x,q.y,q.z,-.5,kf(1).applyQuaternion(E(0,X.hw)),X.hw);q=H(-1,.18,.06,.02);ik('huR','hlR','hpR',pH,qH,q.x,q.y,q.z,-.5,kf(-1).applyQuaternion(E(0,X.hw)),X.hw)}
  else{ik('fuL','flL','fpL',pC,qC,X.lx,X.ly,X.lz,X.lp,fb);ik('fuR','flR','fpR',pC,qC,X.rx,X.ry,X.rz,X.rp,fb);ik('huL','hlL','hpL',pH,qH,X.bx,X.by,X.bz,X.bp,kf(1));ik('huR','hlR','hpR',pH,qH,X.cx,X.ccy,X.cz,X.ccp,kf(-1))}
  const tw=(o.wag==null?.13:o.wag);B.t0.scale.setScalar(H.T);const qT=E(X.tp,X.ty+Math.sin(t*(o.ws||1.7))*tw);B.t0.quaternion.copy(qH.clone().invert().multiply(qT));for(let i=1;i<6;i++)B['t'+i].quaternion.copy(E(X.tc+Math.sin(t*1.3-i*.5)*.03,X.tw+Math.sin(t*(o.ws||1.7)-i*.7)*tw*.9));
  // 耳・目・口
  const tk=Math.sin(t*.9)>.985?Math.sin(t*50)*.2:0,er=X.ear;for(const[n,s]of[['earL',1],['earR',-1]])B[n].quaternion.copy(this.fold?E(1.15,0,s*-.25):E(-er*.7-H.cr*.75+tk*(s>0),0,s*(-er*.9-H.cr*.3)));if(this.fold){B.earL.scale.set(.95,.62,1);B.earR.scale.set(.95,.62,1);B.earL.position.y=B.earR.position.y=BP.earL.y-BP.head.y-.012}else{B.earL.scale.setScalar(H.e);B.earR.scale.setScalar(H.e);B.earL.position.y=B.earR.position.y=BP.earL.y-BP.head.y}
  this.blink-=dt;if(this.blink<-.16)this.blink=1.5+Math.random()*4;let ey=X.eye;if(this.blink<0)ey*=Math.abs(this.blink+.08)/.08;ey=cl(ey,0,1);for(const l of this.lids){l.rotation.x=1.5-ey*2.95;l.parent.scale.z=.7+.3*Math.min(1,ey*2);l.parent.visible=ey>.13}for(const a of this.arcs){a.visible=ey<=.13;a.scale.y=this.pose=='sleep'?-1:1}
  this.eu.uPup.value+=((this.pup!=null?this.pup:X.pup)-this.eu.uPup.value)*Math.min(1,dt*5);this.eu.uLook.value.set(cl(this.lk.x*.7,-.6,.6),cl(-this.lk.y*.6,-.5,.5));
  const mo=cl(X.mouth,0,1);this.mo.visible=mo>.04;this.mo.scale.set(.026+.012*mo,.004+.034*mo,.018);this.tong.visible=mo>.3||!!o.lick;this.tong.scale.set(.018,.009+(o.lick?.012:0),.014+(o.lick?.012:0));for(const m of this.ml)m.visible=mo<.35}
 at(n){return this.o[n].getWorldPosition(new T3.Vector3())}}
function mixH(a,b,t){return'#'+[1,3,5].map(i=>Math.round(parseInt((a.length<7?a.replace(/#(.)(.)(.)/,'#$1$1$2$2$3$3'):a).substr(i,2),16)*(1-t)+parseInt(b.substr(i,2),16)*t).toString(16).padStart(2,'0')).join('')}
function lum(h){const c=new T3.Color(h);return c.r*.3+c.g*.59+c.b*.11}
/* ---- 着せかえ ---- */
function wearMesh(k){if(!k)return null;const g=new T3.Group(),M=(a,m,x=0,y=0,z=0)=>{const q=new T3.Mesh(a,m);q.position.set(x,y,z);q.castShadow=true;g.add(q);return q};const S=(r,a=20,b=14)=>new T3.SphereGeometry(r,a,b);
 const N={red:'#e8432f',sky:'#2f9fd8',tie:'#e8432f',muf:'#2c8c7c'};
 if(N[k]){const m=flat(N[k],{roughness:.6});g.position.set(0,.035,.03);g.rotation.x=.62;
  if(k=='muf'){const t=M(new T3.TorusGeometry(.172,.05,12,30),m);t.rotation.x=Math.PI/2;const w=flat('#fffdf6');for(let i=0;i<8;i++){const a=i/8*6.283,q=M(new T3.TorusGeometry(.0535,.009,6,14),w,Math.cos(a)*.172,0,Math.sin(a)*.172);q.rotation.y=-a}const e=M(new T3.BoxGeometry(.085,.22,.03),m,.07,-.08,.215);e.rotation.x=-.5;const f=M(new T3.BoxGeometry(.087,.03,.032),w,.07,-.13,.24);f.rotation.x=-.5}
  else{const t=M(new T3.TorusGeometry(.176,.017,10,36),m);t.rotation.x=Math.PI/2;t.scale.set(1,1,1.5);
   if(k=='tie'){for(const s of[1,-1]){const c=M(new T3.ConeGeometry(.06,.1,16),m,s*.05,.005,.235);c.rotation.z=s*1.57;c.scale.z=.5}M(S(.022),m,0,.005,.243)}else{const b=M(S(.034),flat('#ffcf3a',{metalness:.55,roughness:.3}),0,.0,.222);M(new T3.BoxGeometry(.04,.005,.03),flat('#5a3a10'),0,-.01,.24)}}return g}
 if(k=='rib'){const m=flat('#ef6f9b',{roughness:.55});g.position.set(.13,.2,.05);g.rotation.z=-.5;for(const s of[1,-1]){const c=M(S(.06),m,s*.06,0,0);c.scale.set(1,.72,.5);c.rotation.z=s*.35}M(S(.028),flat('#ffd1e0'),0,0,.02);return g}
 if(k=='hat'){const m=flat('#eccb6c',{roughness:.95});g.position.set(0,.2,.02);g.rotation.x=-.12;M(new T3.CylinderGeometry(.3,.31,.018,36),m);const d=M(new T3.SphereGeometry(.165,28,14,0,6.3,0,1.57),m);d.scale.y=.9;const r=M(new T3.TorusGeometry(.166,.02,8,30),flat('#e8432f'),0,.02,0);r.rotation.x=1.57;return g}
 if(k=='crown'){const m=flat('#ffc92e',{metalness:.7,roughness:.25});g.position.set(0,.235,.03);M(new T3.CylinderGeometry(.105,.095,.06,24,1,true),(m.side=T3.DoubleSide,m));for(let i=0;i<6;i++){const a=i/6*6.283,c=M(new T3.ConeGeometry(.034,.075,4),m,Math.sin(a)*.1,.06,Math.cos(a)*.1);M(S(.014),flat(i%2?'#e8432f':'#2f9fd8',{roughness:.2}),Math.sin(a)*.108,.0,Math.cos(a)*.108)}return g}
 return null}
Cat.POSE=POSE;Cat.mix=mixH;Cat.LIGHT=LIGHT;Cat.flat=flat;Cat.col=col;Cat.tube=tube;return Cat})();
