/* Fjöllin í 3 Vallées: raunverulegt landslag (IGN RGE ALTI), brekkur (OpenStreetMap), lyftur og hús. Hreint WebGL2, engin söfn. */
(function(){"use strict";
const X0=-8800,Y1=12100,GW=896,GH=1280,CE=20,XE=X0+GW*CE,YS=Y1-GH*CE,CH=32;
const COL=[[18,150,84],[22,103,224],[222,40,44],[26,30,40]],SUN=[.777,-.314,.545];
const clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nor=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]};
function mul(a,b){const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s}return o}
function look(e,f,up){const s=nor(cross(f,up)),u=cross(s,f);return new Float32Array([s[0],u[0],-f[0],0,s[1],u[1],-f[1],0,s[2],u[2],-f[2],0,-dot(s,e),-dot(u,e),dot(f,e),1])}
function persp(fy,a,n,f){const t=1/Math.tan(fy/2);return new Float32Array([t/a,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0])}
function ortho(w,h,n,f){return new Float32Array([1/w,0,0,0,0,1/h,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1])}
async function img(u){const i=new Image;i.decoding="async";await new Promise((ok,no)=>{i.onload=ok;i.onerror=()=>no(new Error("náði ekki í "+u));i.src=u});
  if(self.createImageBitmap)try{return await createImageBitmap(i,{colorSpaceConversion:"none",premultiplyAlpha:"none"})}catch(e){}return i}
function pixels(i){const c=document.createElement("canvas");c.width=i.width;c.height=i.height;const x=c.getContext("2d",{willReadFrequently:true});x.drawImage(i,0,0);return x.getImageData(0,0,i.width,i.height).data}
const HV=`
uniform sampler2D HT;
float hb(vec2 g){vec2 i=floor(g),f=g-i;ivec2 b=ivec2(i);vec2 f2=f*f,f3=f2*f;
 vec4 wx=vec4(1.-3.*f.x+3.*f2.x-f3.x,4.-6.*f2.x+3.*f3.x,1.+3.*f.x+3.*f2.x-3.*f3.x,f3.x)/6.,wy=vec4(1.-3.*f.y+3.*f2.y-f3.y,4.-6.*f2.y+3.*f3.y,1.+3.*f.y+3.*f2.y-3.*f3.y,f3.y)/6.;
 float s=0.;for(int y=0;y<4;y++){float r=0.;for(int x=0;x<4;x++)r+=wx[x]*texelFetch(HT,clamp(b+ivec2(x-1,y-1),ivec2(0),ivec2(${GW},${GH})),0).r;s+=wy[y]*r;}return s;}
vec2 cell(vec2 p){return vec2(p.x-(${X0}.),${Y1}.-p.y)/${CE}.;}`;
const FOG=`uniform vec3 E;uniform float fogOn;const vec3 SUN=vec3(${SUN.join(",")});
vec3 skyc(vec3 d){float t=clamp(d.z,0.,1.);vec3 c=mix(vec3(.835,.905,.965),vec3(.36,.60,.90),pow(t,.55));c=mix(c,vec3(.20,.42,.78),smoothstep(.35,1.,t));float s=max(dot(d,normalize(SUN)),0.);return c+vec3(1.,.95,.84)*(pow(s,2600.)*1.6+pow(s,220.)*.30+pow(s,10.)*.14);}
vec3 fog(vec3 c,vec3 W){if(fogOn<.5)return c;vec3 v=W-E;float d=length(v);float k=1.-exp(-pow(d/42000.,1.25));vec3 a=mix(vec3(.80,.875,.95),vec3(.95,.93,.90),pow(max(dot(v/d,normalize(SUN)),0.),6.)*.5);return mix(c,a,clamp(k,0.,.93));}`;
const V="#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;\n",Fh=V+"out vec4 o;\n";
const SH={
terr:[V+HV+`layout(location=0)in vec3 a;layout(location=1)in vec2 c;uniform mat4 M;uniform float nearL;out vec3 W,nn;out vec2 uv;
float hs(vec2 g){vec2 i=floor(g),f=g-i;ivec2 b=ivec2(i),m=ivec2(${GW},${GH});return mix(mix(texelFetch(HT,clamp(b,ivec2(0),m),0).g,texelFetch(HT,clamp(b+ivec2(1,0),ivec2(0),m),0).g,f.x),mix(texelFetch(HT,clamp(b+ivec2(0,1),ivec2(0),m),0).g,texelFetch(HT,clamp(b+ivec2(1,1),ivec2(0),m),0).g,f.x),f.y);}
void main(){vec2 g=c+a.xy*${CH}.;nn=vec3((hs(g-vec2(1,0))-hs(g+vec2(1,0)))/40.,(hs(g+vec2(0,1))-hs(g-vec2(0,1)))/40.,1.);float z=nearL>.5?hb(g):texelFetch(HT,clamp(ivec2(g+.5),ivec2(0),ivec2(${GW},${GH})),0).g;
 W=vec3(${X0}.+g.x*${CE}.,${Y1}.-g.y*${CE}.,z-a.z*(nearL>.5?6.:45.));uv=g/vec2(${GW}.,${GH}.);gl_Position=M*vec4(W,1.);}`,
 Fh+FOG+`in vec3 W,nn;in vec2 uv;uniform sampler2D S;uniform float det;
float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float vn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
vec3 farc(vec3 W,vec3 n,float ed){float l=clamp(dot(n,normalize(SUN)),0.,1.);vec3 s=mix(vec3(.45,.58,.79),vec3(1.,.985,.96),smoothstep(.12,.85,l));vec3 r=mix(vec3(.30,.33,.40),vec3(.62,.60,.58),l);float h=smoothstep(0.,9000.,ed);vec3 f=mix(mix(vec3(.13,.22,.23),vec3(.31,.42,.40),l),mix(vec3(.34,.45,.50),vec3(.54,.64,.64),l),h);
 vec3 c=mix(s,r,smoothstep(.70,.55,n.z)*.7);float a=smoothstep(1500.,2050.,W.z+(n.x-n.y)*180.);c=mix(f,c,a);return mix(c,vec3(.80,.87,.945),smoothstep(0.,26000.,ed)*.72);}
float v3(vec3 p){return mix(vn(p.xy+p.z*.7),vn(p.xz*vec2(1.,1.6)+p.y*.37),.5);}
void main(){vec3 c=texture(S,uv).rgb;if(det>.0){float d=length(W-E),far=smoothstep(5200.,900.,d)*det,f=smoothstep(520.,40.,d)*det,n=smoothstep(70.,4.,d)*det;
  vec3 N=normalize(nn);float lum=dot(c,vec3(.33)),blu=c.b-c.r;float fo=smoothstep(.40,.27,lum);
  float st=smoothstep(.83,.66,N.z+(v3(W*.021)-.5)*.16);st=max(st,smoothstep(.10,.0,blu)*smoothstep(.80,.62,lum)*.9)*(1.-fo);
  float r1=v3(W*.045),r2=v3(W*.17+5.),r3=v3(W*.62+9.);float rk=smoothstep(.36,.60,r1*.45+r2*.35+r3*.20*f+.10*(1.-f)+(st-.55)*.45);
  float shade=.55+.75*(r2*.6+r3*.4*f+.2*(1.-f));vec3 rock=mix(vec3(.27,.285,.33),vec3(.60,.575,.55),clamp(lum*.95,0.,1.))*shade;c=mix(c,rock,st*rk*far*.92);
  vec2 L=vec2(.85,-.35);vec3 L3=vec3(L,-dot(L,-N.xy/N.z)*0.);float w1=v3(W*.06)-v3((W+L3*3.)*.06),w2=v3(W*.34)-v3((W+L3*.8)*.34),w3=vn(W.xy*vec2(1.3,2.1))-vn((W.xy+L*.22)*vec2(1.3,2.1));
  float v=(w1*.30*far+w2*.26*f+w3*.16*n)*(1.-st*.7)*(1.-fo)+(vn(W.xy*11.)-.5)*.035*n;c*=1.+v;c+=step(.9982,h1(floor(W.xy*22.)))*n*.22;
  if(fo>0.)c*=1.+(vn(W.xy*.16)-.5)*.5*fo*far;}
 float edg=min(min(uv.x,1.-uv.x)*17920.,min(uv.y,1.-uv.y)*25600.);if(edg<1500.)c=mix(farc(W,normalize(nn),0.),c,smoothstep(80.,1500.,edg));
 o=vec4(fog(c,W),1.);}`],
far:[V+`layout(location=0)in vec3 a;layout(location=1)in vec3 n0;uniform mat4 M;out vec3 W,nn;void main(){W=a;nn=n0;gl_Position=M*vec4(a,1.);}`,
 Fh+FOG+`in vec3 W,nn;
vec3 farc(vec3 W,vec3 n,float ed){float l=clamp(dot(n,normalize(SUN)),0.,1.);vec3 s=mix(vec3(.45,.58,.79),vec3(1.,.985,.96),smoothstep(.12,.85,l));vec3 r=mix(vec3(.30,.33,.40),vec3(.62,.60,.58),l);float h=smoothstep(0.,9000.,ed);vec3 f=mix(mix(vec3(.13,.22,.23),vec3(.31,.42,.40),l),mix(vec3(.34,.45,.50),vec3(.54,.64,.64),l),h);
 vec3 c=mix(s,r,smoothstep(.70,.55,n.z)*.7);float a=smoothstep(1500.,2050.,W.z+(n.x-n.y)*180.);c=mix(f,c,a);return mix(c,vec3(.80,.87,.945),smoothstep(0.,26000.,ed)*.72);}
void main(){if(W.x>${X0+60}.&&W.x<${XE-60}.&&W.y>${YS+60}.&&W.y<${Y1-60}.)discard;vec3 n=normalize(nn);
 float ed=max(max(-8800.-W.x,W.x-9120.),max(-13500.-W.y,W.y-12100.));vec3 c=farc(W,n,max(ed,0.));if(fogOn<.5)c=mix(c,vec3(.85,.905,.96),smoothstep(-100.,2500.,ed)*.35+.35);o=vec4(fog(c,W),1.);}`],
sky:[V+`layout(location=0)in vec2 a;out vec2 q;void main(){q=a;gl_Position=vec4(a,.99999,1.);}`,
 Fh+FOG+`in vec2 q;uniform mat3 R;uniform vec2 T;void main(){vec3 d=normalize(R*vec3(q*T,-1.));vec3 c=skyc(vec3(d.xy,max(d.z,0.)));c=mix(c,vec3(.86,.915,.97),smoothstep(.10,-.02,d.z)*.8);o=vec4(c,1.);}`],
rib:[V+HV+`layout(location=0)in vec4 p;layout(location=1)in vec4 q;uniform mat4 M;uniform vec3 E;uniform vec4 wd;uniform float up,ort,bias;flat out vec3 col;out float sd,along,dc;out vec3 W;flat out float hw;
void main(){float z0=hb(cell(p.xy));float D=ort>0.?ort:length(vec3(p.xy,z0)-E);float w=max(wd.x,D*wd.y);w=min(w,wd.z);hw=w;vec2 xy=p.xy+p.zw*q.x*w;float z=hb(cell(xy))+up;W=vec3(xy,z);sd=q.x;along=q.y;dc=D;
 int k=int(q.z);col=k==0?vec3(.0,.62,.30):k==1?vec3(.0,.36,.96):k==2?vec3(.93,.06,.11):k==3?vec3(.03,.035,.06):vec3(1.,.353,.211);
 vec4 c=M*vec4(W,1.);if(ort<=0.){vec4 c2=M*vec4(W+normalize(E-W)*min(bias*(4.+D*.022),D*.5),1.);c.z=c2.z/c2.w*c.w;}gl_Position=c;}`,
 Fh+FOG+`in float sd,along,dc;in vec3 W;flat in vec3 col;flat in float hw;uniform float mode,alpha,casing;uniform sampler2D S;
void main(){float a=abs(sd),f=fwidth(sd)*1.2;float e=1.-smoothstep(1.-f*1.5,1.,a);vec3 c;float al;
 if(mode<.5){c=mix(col,vec3(1.),smoothstep(casing-f,casing+f*.3,a));al=e*alpha;}
 else{float m=sd*hw;float cor=.5+.5*sin(m*6.2831*5.);float n=smoothstep(17.,3.,dc);float ps=abs(fract(m/4.6+.5)-.5)*4.6;float seam=smoothstep(.20,.03,ps)*smoothstep(120.,20.,dc);vec3 b=texture(S,vec2((W.x-(-8800.))/17920.,(12100.-W.y)/25600.)).rgb;float lm=max(dot(b,vec3(.33)),.52);c=mix(vec3(lm*.93,lm*.985,lm*1.07),vec3(.97,.985,1.),.42);c*=1.-.07*cor*n-.035*seam;c*=1.-.02*sin(along*.9+sin(m*.6)*2.)*smoothstep(90.,15.,dc);float edge=smoothstep(.86,.97,a);c=mix(c,col,edge*.45*(1.-smoothstep(150.,800.,dc)));al=(1.-smoothstep(.93,1.,a))*mix(.88,.45,smoothstep(40.,900.,dc))*alpha;}
 o=vec4(mode<.5?mix(c,fog(c,W),.28):fog(c,W),al);}`],
air:[V+`layout(location=0)in vec3 p;layout(location=1)in vec4 d;layout(location=2)in vec4 k;uniform mat4 M;uniform vec2 vp;uniform float px,fadeN;uniform vec3 E;out vec4 c;out float s;out vec3 W;
void main(){W=p;vec4 a=M*vec4(p,1.),b=M*vec4(p+d.xyz*20.,1.);vec2 u=(b.xy/max(b.w,.01)-a.xy/max(a.w,.01))*vp;vec2 n=normalize(vec2(-u.y,u.x)+1e-6);a.xy+=n*d.w*px/vp*2.*a.w;s=d.w;c=k;gl_Position=a;}`,
 Fh+FOG+`in vec4 c;in float s;in vec3 W;uniform float alpha,dash;void main(){o=vec4(fog(c.rgb,W),alpha*c.a*(1.-smoothstep(.75,1.,abs(s))));}`],
sol:[V+`layout(location=0)in vec3 p;layout(location=1)in vec4 k;uniform mat4 M;out vec3 c,W;uniform float ort;void main(){W=p;c=k.rgb;if(ort>.5){float w=smoothstep(.55,.85,min(c.r,c.b));c=mix(c*.8,c*vec3(.74,.56,.45),w);}gl_Position=M*vec4(p,1.);}`,Fh+FOG+`in vec3 c,W;uniform float ort,nd;void main(){vec3 k=c;float d=length(W-E);if(nd>0.&&d<nd*1.6){ivec2 q=ivec2(gl_FragCoord.xy)&3;float th=float((q.x*2+q.y*5+(q.x^q.y)*3)%16)/16.;if((d-nd)/(nd*.6)<th)discard;}if(ort<.5&&d<2600.){vec3 n=normalize(cross(dFdx(W),dFdy(W)));if(abs(n.z)<.2&&min(c.r,c.b)<.8&&c.r>c.b*1.02&&c.r<c.b*2.4){float u=(abs(n.x)>abs(n.y)?W.y:W.x)/3.1,v=W.z/2.9;vec2 f=fract(vec2(u,v));float w=step(.24,f.x)*step(f.x,.76)*step(.30,f.y)*step(f.y,.80);float r=fract(sin(dot(floor(vec2(u,v)),vec2(12.99,78.23)))*43758.5);vec3 g=mix(mix(vec3(.16,.21,.28),vec3(.42,.55,.70),fract(r*7.)*.6),vec3(.98,.80,.48),step(.94,r)*.8);float a=smoothstep(900.,140.,d);k=mix(k,g,w*.85*a);k*=1.-.25*step(f.y,.10)*a;}}o=vec4(fog(k,W),1.);}`],
hou:[V+`layout(location=0)in vec3 p;layout(location=1)in vec4 q;layout(location=2)in vec2 r;layout(location=3)in vec4 k;uniform mat4 M;out vec3 W;out vec4 a;out vec2 b;flat out vec3 s;out float sh;void main(){W=p;a=q;b=r;s=floor(k.xyz*255.+.5);sh=k.w*2.;gl_Position=M*vec4(p,1.);}`,
 Fh+FOG+`in vec3 W;in vec4 a;in vec2 b;flat in vec3 s;in float sh;uniform float ort,nd;
float h1(float x){return fract(sin(x*91.345)*47453.5);}float h2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.55);}
float n2(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
vec3 wood(float i){return i<.5?vec3(.56,.385,.245):i<1.5?vec3(.40,.275,.185):i<2.5?vec3(.50,.415,.335):i<3.5?vec3(.63,.455,.29):i<4.5?vec3(.335,.235,.165):i<5.5?vec3(.47,.33,.215):vec3(.52,.465,.385);}
void main(){float d=length(W-E);if(nd>0.&&d<nd*1.6){ivec2 q=ivec2(gl_FragCoord.xy)&3;float th=float((q.x*2+q.y*5+(q.x^q.y)*3)%16)/16.;if((d-nd)/(nd*.6)<th)discard;}
 float ty=s.x;vec3 w=wood(s.y),c;float fd=1.-smoothstep(.10,.45,fwidth(a.x));
 if(ty<.5){ /* veggur: a=(u, hæð yfir jörð, frá þakskeggi, lengd) */
  float fl=floor(a.z/2.8),fv=fract(a.z/2.8),n=max(1.,floor(a.w/3.15)),bw=a.w/n,bx=fract(a.x/bw),bi=floor(a.x/bw),sd=h2(vec2(bi+s.z*7.,fl+s.z*3.));float bal=b.x;
  float vp=s.y>5.5?a.x/.21:a.z/.24,pl=abs(fract(vp)-.5);c=w*(.94+.12*h1(floor(vp)+s.z))*(1.-.22*smoothstep(.40,.5,pl)*fd)*(.93+.14*n2(vec2(a.x*3.,a.z*.4)));
  float stone=smoothstep(3.25,3.05,a.y)*step(mod(s.z,5.),3.5);if(stone>.0){vec2 q=vec2(a.x/.75+floor(a.y/.34)*.37,a.y/.34);float m=h2(floor(q));vec2 e=abs(fract(q)-.5);vec3 st=mix(vec3(.50,.485,.46),vec3(.70,.675,.63),m)*(1.-.35*smoothstep(.42,.5,max(e.x,e.y))*fd);c=mix(c,st,stone);}
  else if(mod(s.z,7.)<1.5&&fl>.5)c=mix(c,vec3(.80,.755,.68)*(.95+.08*n2(a.xz*2.)),step(mod(fl,2.),.5)*0.);
  float wx=bal>.5?(s.y>5.5?.27:.36):(s.y>5.5?.20:.27),y0=bal>.5?.16:.24,y1=bal>.5?.97:.74;float ex=abs(bx-.5);float win=step(ex,wx)*step(y0,fv)*step(fv,y1),fr=step(ex,wx+.035)*step(y0-.03,fv)*step(fv,y1+.03);
  if(a.w<2.2||a.y<.6)win=fr=0.;
  vec3 g=mix(vec3(.10,.13,.17),vec3(.45,.60,.76),smoothstep(-.3,1.1,sd*.7+(1.-fv)*.55+dot(normalize(W-E).xy,vec2(.3,.2))*.3));g=mix(g,vec3(.78,.74,.68),step(.72,h1(sd*17.))*smoothstep(wx*.35,wx*.36,ex)*.75);g=mix(g,vec3(1.,.80,.47),step(.93,sd)*.75);
  float mull=smoothstep(.022,.012,abs(ex*bw*.33));g=mix(g,w*1.15,mull*.9);
  vec3 trim=mix(w*1.35+.05,vec3(.86,.82,.76),step(3.5,mod(s.z,6.)));if(s.y>5.5)trim=vec3(.335,.355,.385);vec3 far=mix(c,vec3(.27,.31,.37),2.*wx*(y1-y0)*.72*step(.6,a.y));
  c=mix(c,mix(c,trim,fr),1.);c=mix(c,g,win);c=mix(far,c,fd);
  c*=1.-.42*smoothstep(1.0,.0,a.z);if(bal>.5&&fl>.5)c*=1.-.38*smoothstep(.42,.0,fv);c=mix(c,vec3(.90,.93,.98),smoothstep(.5,.15,a.y+.25*n2(a.xx*1.7))*.9);}
 else if(ty<1.5){c=vec3(.955,.97,1.)*(1.+.03*(n2(W.xy*.6)-.5));if(ort>.5)c=vec3(.66,.47,.36);}
 else if(ty<2.5)c=s.y>5.5?vec3(.335,.355,.385):w*.62;
 else if(ty>3.5){float d2=1.-smoothstep(.1,.5,fwidth(a.x)/.6);
  if(ty<4.5){vec2 q=vec2(a.x/.62+floor(a.y/.30)*.41,a.y/.30);float m=h2(floor(q));vec2 e=abs(fract(q)-.5);c=mix(vec3(.44,.425,.39),vec3(.68,.655,.60),m)*(1.-.4*smoothstep(.40,.5,max(e.x,e.y))*d2);} /* steinhleðsla */
  else if(ty<5.5){float mx=abs(fract(a.x/1.45)-.5),my=abs(fract(a.y/1.5+.5)-.5);vec3 g=mix(vec3(.12,.155,.20),vec3(.46,.60,.74),clamp(a.y*.16+.25*h2(floor(vec2(a.x/1.45,a.y/1.5))),0.,1.));g=mix(g,vec3(.95,.78,.50),step(.86,h2(floor(vec2(a.x/1.45,1.)+3.)))*.3);c=mix(vec3(.335,.355,.385)*.8,g,step(mx,.455)*step(my,.462));} /* stórir gluggar */
  else if(ty<6.5)c=vec3(.655,.63,.59)*(.96+.08*n2(a.xy*1.5)); /* múr */
  else c=vec3(.66,.475,.255)*(.9+.2*n2(vec2(a.x*4.,a.y*20.)));} /* ljóst timbur */
 else if(s.y>5.5&&s.y<6.5){float ps=abs(fract(a.x/1.55)-.5);c=mix(vec3(.60,.685,.70),vec3(.80,.865,.875),a.y);c=mix(c,vec3(.335,.355,.385)*1.3,max(step(.94,a.y),step(.478,ps)));c=mix(c,vec3(.335,.355,.385),step(a.y,.05));} /* matt gler */
 else{ /* svalahandrið */if(s.y>6.5)w=s.y>7.5?vec3(.50,.45,.38):vec3(.335,.355,.385)*1.12;float sl=abs(fract(a.x/.19)-.5);c=w*1.10*mix(1.-.17,1.-.5*smoothstep(.36,.46,sl),1.-smoothstep(.1,.4,fwidth(a.x)/.19*.5));c=mix(c,w*1.25,step(.80,a.y));c=mix(c,vec3(.95,.97,1.),step(.93,a.y));}
 if(ort>.5&&ty>.5&&ty<1.5)o=vec4(c*mix(.85,1.1,sh),1.);else o=vec4(fog(c*sh,W),1.);}`],
sgn:[V+`layout(location=0)in vec3 p;layout(location=1)in vec2 q;uniform mat4 M;out vec3 W;out vec2 t;void main(){W=p;t=q;gl_Position=M*vec4(p,1.);}`,Fh+FOG+`in vec3 W;in vec2 t;uniform sampler2D S;void main(){vec4 c=texture(S,t);if(c.a<.01||!gl_FrontFacing)discard;o=vec4(fog(c.rgb/c.a,W)*c.a,c.a);}`],
cab:[V+`layout(location=0)in vec3 p;layout(location=1)in vec4 k;layout(location=2)in vec4 i;layout(location=3)in vec3 z;uniform mat4 M;out vec3 c,W;void main(){vec2 r=vec2(cos(i.w),sin(i.w));vec3 q=p*vec3(z.x,z.x,z.x);W=i.xyz+vec3(q.x*r.x-q.y*r.y,q.x*r.y+q.y*r.x,q.z);c=k.rgb*(z.y>.5?vec3(1.25,.5,.42):vec3(1.));gl_Position=M*vec4(W,1.);}`,Fh+FOG+`in vec3 c,W;void main(){o=vec4(fog(c,W),1.);}`],
tree:[V+`layout(location=0)in vec2 a;layout(location=1)in vec4 i;uniform mat4 M;uniform vec3 E,Rt;out vec2 t;out vec3 W;out float L;void main(){float s=i.w,v=fract(i.x*.37+i.y*.61);W=i.xyz+Rt*(a.x*s*.36)+vec3(0,0,a.y*s-.4);t=vec2((a.x*.5+.5+floor(v*4.))/4.,1.-a.y);L=.82+.3*fract(v*7.3);gl_Position=M*vec4(W,1.);}`,
 Fh+FOG+`in vec2 t;in vec3 W;in float L;uniform sampler2D S;void main(){vec4 c=texture(S,t);if(c.a<.45)discard;o=vec4(fog(c.rgb/max(c.a,.01)*L,W),1.);}`]};
function prog(gl,s){const p=gl.createProgram();for(const[t,c]of[[gl.VERTEX_SHADER,s[0]],[gl.FRAGMENT_SHADER,s[1]]]){const h=gl.createShader(t);gl.shaderSource(h,c);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(h)+c.slice(0,120));gl.attachShader(p,h)}
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name]=gl.getUniformLocation(p,a.name)}return{p,u}}

async function create(cv,ov,base,opt){opt=opt||{};
 const gl=cv.getContext("webgl2",{antialias:true,alpha:false,powerPreference:"high-performance",preserveDrawingBuffer:!!opt.keep});if(!gl)throw new Error("WebGL2 vantar");
 const FN=opt.files||["haed.png","fjaer.png",opt.surface||"snjor.webp"];
 const[hi,fi,si,K]=await Promise.all([img(base+FN[0]),img(base+FN[1]),img(base+FN[2]),self.KORT?Promise.resolve(self.KORT):fetch(base+"kort.json").then(r=>r.json())]);
 /* --- hæðir --- */
 const N=GW+1,Mh=GH+1,px=pixels(hi),H=new Float32Array(N*Mh),HS=new Float32Array(N*Mh),CL=new Uint8Array(N*Mh);{const q=new Int32Array(N*Mh);
  for(let y=0,k=0;y<Mh;y++)for(let x=0;x<N;x++,k++){const v=(px[k*4]<<8)+px[k*4+1];CL[k]=px[k*4+2];q[k]=k===0?v:v-32768+(y===0?q[k-1]:x===0?q[k-N]:q[k-1]+q[k-N]-q[k-N-1]);H[k]=q[k]/4+500}}
 for(let y=0;y<Mh;y++)for(let x=0;x<N;x++){let s=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)s+=H[clamp(y+j,0,GH)*N+clamp(x+i,0,GW)]*(j?1:4)*(i?1:4);HS[y*N+x]=s/36}
 function ht(x,y){let gx=clamp((x-X0)/CE,0,GW-.001),gy=clamp((Y1-y)/CE,0,GH-.001);const i=gx|0,j=gy|0,f=gx-i,g=gy-j;let s=0;
  const w=t=>{const t2=t*t,t3=t2*t;return[(1-3*t+3*t2-t3)/6,(4-6*t2+3*t3)/6,(1+3*t+3*t2-3*t3)/6,t3/6]},a=w(f),b=w(g);
  for(let v=0;v<4;v++){const r=clamp(j+v-1,0,GH)*N;s+=b[v]*(a[0]*H[r+clamp(i-1,0,GW)]+a[1]*H[r+i]+a[2]*H[r+clamp(i+1,0,GW)]+a[3]*H[r+clamp(i+2,0,GW)])}return s}
 const P={};for(const k in SH)P[k]=prog(gl,SH[k]);
 const tex=(f)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);f();return t};
 const rg=new Float32Array(N*Mh*2);for(let i=0;i<N*Mh;i++){rg[i*2]=H[i];rg[i*2+1]=HS[i]}
 gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
 const TH=tex(()=>{gl.texImage2D(gl.TEXTURE_2D,0,gl.RG32F,N,Mh,0,gl.RG,gl.FLOAT,rg);for(const p of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.NEAREST);for(const p of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE)});
 const an=gl.getExtension("EXT_texture_filter_anisotropic");
 const TS=tex(()=>{gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);let s=si;const mx=gl.getParameter(gl.MAX_TEXTURE_SIZE);if(Math.max(si.width,si.height)>mx){const c=document.createElement("canvas"),k=mx/Math.max(si.width,si.height);c.width=si.width*k|0;c.height=si.height*k|0;c.getContext("2d").drawImage(si,0,0,c.width,c.height);s=c}
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB8,gl.RGB,gl.UNSIGNED_BYTE,s);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)))});
 const buf=(d,t)=>{const b=gl.createBuffer();gl.bindBuffer(t||gl.ARRAY_BUFFER,b);gl.bufferData(t||gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);return b};
 const at=(l,n,ty,norm,st,of,div)=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,ty,norm,st,of);if(div)gl.vertexAttribDivisor(l,div)};
 /* --- landslagsnet, eitt á hvert nákvæmnisstig --- */
 const cb=gl.createBuffer(),LV=[128,64,32,16,8,4].map(n=>{const v=[],ix=[],W1=n+3;for(let j=-1;j<=n+1;j++)for(let i=-1;i<=n+1;i++){const s=i<0||j<0||i>n||j>n?1:0;v.push(clamp(i,0,n)/n,clamp(j,0,n)/n,s)}for(let j=0;j<n+2;j++)for(let i=0;i<n+2;i++){const a=j*W1+i;ix.push(a,a+W1,a+1,a+1,a+W1,a+W1+1)}
  const o=gl.createVertexArray();gl.bindVertexArray(o);buf(new Float32Array(v));at(0,3,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,cb);at(1,2,gl.FLOAT,false,0,0,1);buf(new Uint32Array(ix),gl.ELEMENT_ARRAY_BUFFER);gl.bindVertexArray(null);return{o,n:ix.length}});
 const CK=[];for(let y=0;y<GH;y+=CH)for(let x=0;x<GW;x+=CH){let a=1e9,b=-1e9;for(let j=0;j<=CH;j+=2)for(let i=0;i<=CH;i+=2){const v=H[(y+j)*N+x+i];if(v<a)a=v;if(v>b)b=v}CK.push([x,y,X0+(x+CH/2)*CE,Y1-(y+CH/2)*CE,(a+b)/2,(b-a)/2+20])}
 /* --- fjarlæg fjöll --- */
 const far=(()=>{const w=fi.width,h=fi.height,d=pixels(fi),v=new Float32Array(w*h*3),ix=[],MLO=78372.28,MLA=111138.49;for(let y=0,k=0;y<h;y++)for(let x=0;x<w;x++,k++){v[k*3]=(6.05+(x+.5)/w*1.1-6.58)*(opt.mlo||MLO);v[k*3+1]=(46-(y+.5)/h-45.345)*(opt.mla||MLA);v[k*3+2]=(d[k*4]<<8)+d[k*4+1]-25;if(x<w-1&&y<h-1)ix.push(k,k+w,k+1,k+1,k+w,k+w+1)}
  const nn=new Float32Array(w*h*3);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const k=y*w+x,a=y*w+Math.max(0,x-1),b=y*w+Math.min(w-1,x+1),c=Math.max(0,y-1)*w+x,d2=Math.min(h-1,y+1)*w+x,q=nor([-(v[b*3+2]-v[a*3+2])/(v[b*3]-v[a*3]),-(v[c*3+2]-v[d2*3+2])/(v[c*3+1]-v[d2*3+1]),1]);nn.set(q,k*3)}
  const o=gl.createVertexArray();gl.bindVertexArray(o);buf(v);at(0,3,gl.FLOAT,false,0,0);buf(nn);at(1,3,gl.FLOAT,false,0,0);buf(new Uint32Array(ix),gl.ELEMENT_ARRAY_BUFFER);gl.bindVertexArray(null);return{o,n:ix.length}})();
 const quad=(()=>{const o=gl.createVertexArray();gl.bindVertexArray(o);buf(new Float32Array([-1,-1,1,-1,-1,1,1,1]));at(0,2,gl.FLOAT,false,0,0);gl.bindVertexArray(null);return o})();
 /* --- borðar á snjónum (brekkur og leiðir) --- */
 const dec=a=>{const o=[];let x=0,y=0;for(let i=2;i<a.length;i+=2){x+=a[i];y+=a[i+1];o.push([x,y])}return o};
 function dense(Q,st){const o=[Q[0]];for(let i=1;i<Q.length;i++){const a=Q[i-1],b=Q[i],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/st));for(let k=1;k<=n;k++)o.push([mix(a[0],b[0],k/n),mix(a[1],b[1],k/n)])}return o}
 function ribbon(list,st,lat){const v=[],ix=[],cut=[0];let n=0;for(const[col,Q0]of list){const Q=dense(Q0,st);let s=0;for(let i=0;i<Q.length;i++){const a=Q[Math.max(0,i-1)],b=Q[Math.min(Q.length-1,i+1)];let dx=b[0]-a[0],dy=b[1]-a[1];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;if(i)s+=Math.hypot(Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1]);
   for(let k=0;k<=lat;k++)v.push(Q[i][0],Q[i][1],-dy,dx,-1+2*k/lat,s,col,0);if(i){for(let k=0;k<lat;k++){const c=n+k,p=c-lat-1;ix.push(p,p+1,c,c,p+1,c+1)}}n+=lat+1}cut.push(ix.length)}
  const o=gl.createVertexArray();gl.bindVertexArray(o);const b1=buf(new Float32Array(v));at(0,4,gl.FLOAT,false,32,0);at(1,4,gl.FLOAT,false,32,16);const b2=buf(new Uint32Array(ix),gl.ELEMENT_ARRAY_BUFFER);gl.bindVertexArray(null);return{o,n:ix.length,cut,free(){gl.deleteVertexArray(o);gl.deleteBuffer(b1);gl.deleteBuffer(b2)}}}
 const soft=Q=>{for(let k=0;k<2;k++){if(Q.length<3)return Q;const o=[Q[0]];for(let i=0;i<Q.length-1;i++){const a=Q[i],b=Q[i+1];if(i)o.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25]);if(i<Q.length-2)o.push([a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75])}o.push(Q[Q.length-1]);Q=o}return Q};
 const RUN=K.runs.map(r=>({c:r[0],name:K.names[r[1]],p:soft(dec(r))}));RUN.forEach(r=>{let l=0;r.len=r.p.reduce((s,q,i)=>i?s+Math.hypot(q[0]-r.p[i-1][0],q[1]-r.p[i-1][1]):0,0)});
 const ribAll=ribbon([...RUN].sort((a,b)=>a.c-b.c).map(r=>[r.c,r.p]),25,1);
 /* --- lyftur: vírar yfir möstrum --- */
 function cable(Q,ty){const hM=[13,16,10,7,17][ty]||9,D=[];let s=0;for(let i=0;i<Q.length;i++){if(i)s+=Math.hypot(Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1]);D.push(s)}
  let T=Q.map((q,i)=>[q[0],q[1],ht(q[0],q[1])+(i===0||i===Q.length-1?6:hM),D[i]]);
  if(ty!==1&&ty!==4&&ty!==3){const o=[T[0]];for(let i=1;i<T.length;i++){const a=T[i-1],b=T[i],l=b[3]-a[3],n=l>260?Math.round(l/160):1;for(let k=1;k<=n;k++){if(k===n){o.push(b);continue}const x=mix(a[0],b[0],k/n),y=mix(a[1],b[1],k/n);o.push([x,y,ht(x,y)+hM,mix(a[3],b[3],k/n)])}}T=o}
  /* mastur sem lenda í dæld hækka svo vírinn liggi eðlilega */
  for(let r=0;r<3;r++)for(let i=1;i<T.length-1;i++){const a=T[i-1],b=T[i+1],f=(T[i][3]-a[3])/(b[3]-a[3]||1),z=mix(a[2],b[2],f);if(T[i][2]<z-4)T[i][2]=mix(T[i][2],z,.6)}
  const o=[];for(let i=1;i<T.length;i++){const a=T[i-1],b=T[i],l=b[3]-a[3],n=Math.max(2,Math.ceil(l/22)),sg=Math.min(l*l/9000,l*(ty===1?.012:.03));for(let k=i===1?0:1;k<=n;k++){const f=k/n,x=mix(a[0],b[0],f),y=mix(a[1],b[1],f);o.push([x,y,Math.max(mix(a[2],b[2],f)-4*f*(1-f)*sg,ht(x,y)+4.5),mix(a[3],b[3],f)])}}
  return{p:o,m:T,len:s}}
 const LIFT=K.lifts.map(l=>{const c=cable(dec(l),l[0]);return{ty:l[0],name:l[1],p:c.p,m:c.m,len:c.len}});
 function airline(list){const v=[],k=[],ix=[],cut=[0];let n=0;for(const[P3,c,off]of list){for(let i=0;i<P3.length;i++){const a=P3[Math.max(0,i-1)],b=P3[Math.min(P3.length-1,i+1)],d=nor(sub(b,a)),l=Math.hypot(d[0],d[1])||1,ox=-d[1]/l*(off||0),oy=d[0]/l*(off||0);for(const s of[-1,1]){v.push(P3[i][0]+ox,P3[i][1]+oy,P3[i][2],d[0],d[1],d[2],s);k.push(c[0],c[1],c[2],c[3]===undefined?255:c[3])}if(i)ix.push(n-2,n-1,n,n,n-1,n+1);n+=2}cut.push(ix.length)}
  const o=gl.createVertexArray();gl.bindVertexArray(o);const b1=buf(new Float32Array(v));at(0,3,gl.FLOAT,false,28,0);at(1,4,gl.FLOAT,false,28,12);const b2=buf(new Uint8Array(k));at(2,4,gl.UNSIGNED_BYTE,true,0,0);const b3=buf(new Uint32Array(ix),gl.ELEMENT_ARRAY_BUFFER);gl.bindVertexArray(null);return{o,n:ix.length,cut,free(){gl.deleteVertexArray(o);[b1,b2,b3].forEach(b=>gl.deleteBuffer(b))}}}
 const airAll=airline(LIFT.map(l=>[l.p,l.ty===3?[70,80,96,120]:[38,46,62,255]]));
 const wires=airline([].concat(...LIFT.filter(l=>l.ty!==3).map(l=>[[l.p,[45,50,60],2.6],[l.p,[45,50,60],-2.6]])));
 /* --- fastir hlutir: hús, möstur, stöðvar, stikur --- */
 function solid(){const v=[],c=[];const S=nor(SUN);return{v,c,tri(a,b,d,k){const n=nor(cross(sub(b,a),sub(d,a))),l=.60+.46*Math.max(0,dot(n,S))+.10*n[2];for(const p of[a,b,d]){v.push(p[0],p[1],p[2]);c.push(clamp(k[0]*l,0,255),clamp(k[1]*l,0,255),clamp(k[2]*(l*.92+.08),0,255),255)}},quad(a,b,d,e,k){this.tri(a,b,d,k);this.tri(a,d,e,k)},
  box(x,y,z,a,b,h,r,k,kt){const co=Math.cos(r),si=Math.sin(r),q=(i,j,zz)=>[x+i*co-j*si,y+i*si+j*co,zz],A=[q(-a,-b,z),q(a,-b,z),q(a,b,z),q(-a,b,z)],B=A.map(p=>[p[0],p[1],z+h]);for(let i=0;i<4;i++){const j=(i+1)%4;this.quad(A[i],A[j],B[j],B[i],k)}this.quad(B[0],B[1],B[2],B[3],kt||k)},
  done(){const o=gl.createVertexArray();gl.bindVertexArray(o);const b1=buf(new Float32Array(v));at(0,3,gl.FLOAT,false,0,0);const b2=buf(new Uint8Array(c));at(1,4,gl.UNSIGNED_BYTE,true,0,0);gl.bindVertexArray(null);return{o,n:v.length/3,free(){gl.deleteVertexArray(o);gl.deleteBuffer(b1);gl.deleteBuffer(b2)}}}}}
 const RF=[250,252,255],S3=nor(SUN),town=(()=>{const v=[],kk=[];const vert=(p,u,g,f,l,b,ty,st,sd,sh)=>{v.push(p[0],p[1],p[2],u,g,f,l,b,0);kk.push(ty,st,sd,clamp(sh*127.5,0,255))};
  let lb=1;const lite=n=>(.60+.46*Math.max(0,dot(n,S3))+.10*n[2])*lb;
  const tri=(a,b,c,ty,st,sd)=>{const l=lite(nor(cross(sub(b,a),sub(c,a))));for(const p of[a,b,c])vert(p,0,0,0,0,0,ty,st,sd,ty===1?l*.6+.40:l)};
  /* fjórhyrningur með hnitum á vegg: a,b neðri brún, c,d efri */
  const wall=(a,b,ta,tb,ga,gb,L,bal,st,sd)=>{const n=nor([b[1]-a[1],a[0]-b[0],0]),l=lite(n),P=[[a,0,ga],[b,L,gb],[[b[0],b[1],tb],L,gb],[[a[0],a[1],ta],0,ga]],T=[ta,tb,tb,ta];for(const i of[0,1,2,0,2,3]){const[p,u,g]=P[i];vert(p,u,p[2]-g,T[i]-p[2],L,bal,0,st,sd,l)}};
  const box4=(a,b,c,d,ty,st,sd,uv)=>{const l=lite(nor(cross(sub(b,a),sub(d,a))));const P=[a,b,c,d];for(const i of[0,1,2,0,2,3])vert(P[i],uv?uv[i][0]:0,uv?uv[i][1]:0,0,0,0,ty,st,sd,l)};
  /* svalir: gólfplata, handrið og snjór ofan á */
  const balc=(a,b,top,gmax,L,st,sd)=>{const dx=(b[0]-a[0])/L,dy=(b[1]-a[1])/L,nx=dy,ny=-dx,D=1.35,m=Math.min(.6,L*.06),A=[a[0]+dx*m,a[1]+dy*m],B=[b[0]-dx*m,b[1]-dy*m],l=L-2*m;for(let f=1;f<9;f++){const z=top-f*2.8-.06;if(z<gmax+2.3)break;const q=(p,o,zz)=>[p[0]+nx*o,p[1]+ny*o,zz],uv=[[0,0],[l,0],[l,1],[0,1]];
    box4(q(A,D,z-.05),q(B,D,z-.05),q(B,D,z+1.02),q(A,D,z+1.02),3,st,sd,uv);box4(q(B,D,z-.22),q(A,D,z-.22),q(A,0,z-.22),q(B,0,z-.22),2,st,sd);box4(q(A,D,z-.22),q(B,D,z-.22),q(B,D,z-.05),q(A,D,z-.05),2,st,sd);
    box4(q(A,0,z-.22),q(A,D,z-.22),q(A,D,z+1.0),q(A,0,z+1.0),3,st,sd,[[0,0],[D,0],[D,.9],[0,.9]]);box4(q(B,D,z-.22),q(B,0,z-.22),q(B,0,z+1.0),q(B,D,z+1.0),3,st,sd,[[0,0],[D,0],[D,.9],[0,.9]]);box4(q(A,0,z+.02),q(A,D,z+.02),q(B,D,z+.02),q(B,0,z+.02),1,st,sd)}};
  const eave=(a,b,za,zb,na,nb,o,st,sd)=>{const A=[a[0]+na[0]*o,a[1]+na[1]*o],B=[b[0]+nb[0]*o,b[1]+nb[1]*o];box4([A[0],A[1],za-.42],[B[0],B[1],zb-.42],[B[0],B[1],zb-.02],[A[0],A[1],za-.02],2,st,sd);box4([A[0],A[1],za-.06],[B[0],B[1],zb-.06],[B[0],B[1],zb+.5],[A[0],A[1],za+.5],1,st,sd);box4([B[0],B[1],zb-.42],[A[0],A[1],za-.42],[a[0],a[1],za-.42],[b[0],b[1],zb-.42],2,st,sd)};
  const sty=(x,y)=>Math.abs(Math.imul(x|0,73)^Math.imul(y|0,151))%6,seed=(x,y)=>Math.abs(Math.imul(x|0,37)^Math.imul(y|0,91))%200;
  for(const b of K.houses){if(b[0]===0){const[,x,y,w,d,a0,hh]=b,r=a0*Math.PI/180,co=Math.cos(r),si=Math.sin(r),z=ht(x,y),e=z+hh*.74,tp=e+Math.min(d*.24,hh*.5+1),st=sty(x,y),sd=seed(x,y),q=(i,j)=>[x+i*co-j*si,y+i*si+j*co],C=[q(-w/2,-d/2),q(w/2,-d/2),q(w/2,d/2),q(-w/2,d/2)],G=C.map(p=>ht(p[0],p[1])),z0=Math.min(...G)-1.5;
     for(let i=0;i<4;i++){const j=(i+1)%4,L=i%2?d:w,sl=(tp-e)/(d/2);if(i%2){const m=[(C[i][0]+C[j][0])/2,(C[i][1]+C[j][1])/2],g=(G[i]+G[j])/2;wall([...C[i],z0],[...m,z0],e,tp,G[i],g,L/2,0,st,sd);wall([...m,z0],[...C[j],z0],tp,e,g,G[j],L/2,0,st,sd)}else{wall([...C[i],z0],[...C[j],z0],e,e,G[i],G[j],L,L>9&&hh>7?1:0,st,sd);if(L>9&&hh>7)balc(C[i],C[j],e,Math.max(G[i],G[j]),L,st,sd)}}
     const o=.9,ez=e-(tp-e)/(d/2)*o+.45,t2=tp+.45,E1=[q(-w/2-o,-d/2-o),q(w/2+o,-d/2-o),q(w/2+o,d/2+o),q(-w/2-o,d/2+o)],Q1=q(-w/2-o,0),Q2=q(w/2+o,0);const R4=(a,b,c,d2,za,zb)=>{tri([...a,za],[...b,za],[...c,zb],1,st,sd);tri([...a,za],[...c,zb],[...d2,zb],1,st,sd)};R4(E1[0],E1[1],Q2,Q1,ez,t2);R4(E1[2],E1[3],Q1,Q2,ez,t2);
     for(const[a,b,za,zb]of[[E1[0],E1[1],ez,ez],[E1[2],E1[3],ez,ez],[E1[1],Q2,ez,t2],[Q2,E1[2],t2,ez],[E1[3],Q1,ez,t2],[Q1,E1[0],t2,ez]]){box4([...a,za-.75],[...b,zb-.75],[...b,zb-.4],[...a,za-.4],2,st,sd);box4([...a,za-.4],[...b,zb-.4],[...b,zb],[...a,za],1,st,sd)}}
   else{const hh=b[1],Q=dec(b);let cx=0,cy=0,A=0;Q.forEach((p,i)=>{const n=Q[(i+1)%Q.length];A+=p[0]*n[1]-n[0]*p[1];cx+=p[0]/Q.length;cy+=p[1]/Q.length});if(A<0)Q.reverse();const z=ht(cx,cy),st=sty(cx,cy),sd=seed(cx,cy),G=Q.map(p=>ht(p[0],p[1])),z0=Math.min(...G)-1.5,tz=z+hh;Q.forEach((p,i)=>{const j=(i+1)%Q.length,n=Q[j],L=Math.hypot(n[0]-p[0],n[1]-p[1]),bl=L>9&&hh>8?1:0;wall([...p,z0],[...n,z0],tz,tz,G[i],G[j],L,bl,st,sd);if(bl)balc(p,n,tz,Math.max(G[i],G[j]),L,st,sd);box4([...p,tz-.5],[...n,tz-.5],[...n,tz+.4],[...p,tz+.4],1,st,sd)});
    const I=Q.map((_,i)=>i);let g=0;while(I.length>3&&g++<400){let ok=false;for(let i=0;i<I.length;i++){const a=Q[I[(i+I.length-1)%I.length]],b2=Q[I[i]],c=Q[I[(i+1)%I.length]],cr=(b2[0]-a[0])*(c[1]-a[1])-(b2[1]-a[1])*(c[0]-a[0]);if(cr<=0)continue;let inn=false;for(const m of I){const p=Q[m];if(p===a||p===b2||p===c)continue;const s1=(b2[0]-a[0])*(p[1]-a[1])-(b2[1]-a[1])*(p[0]-a[0]),s2=(c[0]-b2[0])*(p[1]-b2[1])-(c[1]-b2[1])*(p[0]-b2[0]),s3=(a[0]-c[0])*(p[1]-c[1])-(a[1]-c[1])*(p[0]-c[0]);if(s1>=0&&s2>=0&&s3>=0){inn=true;break}}if(inn)continue;tri([...a,tz+.4],[...b2,tz+.4],[...c,tz+.4],1,st,sd);I.splice(i,1);ok=true;break}if(!ok)break}if(I.length===3)tri(...I.map(i=>[...Q[i],tz+.4]),1,st,sd)}}
  /* Val Thorens: þök mæld með leysi (IGN LiDAR HD) */
  for(const[a,T]of K.vt||[]){if(a[2])continue;const[cx,cy,hot,nr]=a,P=[];for(let i=4;i<a.length;i+=3)P.push([cx+a[i]/10,cy+a[i+1]/10,a[i+2]/10]);const st=hot?3:sty(cx,cy),sd=hot?2:seed(cx,cy),Rg=P.slice(0,nr),G=Rg.map(p=>ht(p[0],p[1])),z0=Math.min(...G)-1.5;
   const nm=Rg.map((p,i)=>{const u=Rg[(i+nr-1)%nr],w=Rg[(i+1)%nr],a1=nor([p[1]-u[1],u[0]-p[0],0]),b1=nor([w[1]-p[1],p[0]-w[0],0]),m=nor([a1[0]+b1[0],a1[1]+b1[1],1e-6]),k=Math.min(1.5,1/Math.max(.4,m[0]*a1[0]+m[1]*a1[1]));return[m[0]*k,m[1]*k]});const o=.8;
   const V2=P.map((p,i)=>i<nr?[p[0]+nm[i][0]*o,p[1]+nm[i][1]*o,p[2]+.5]:[p[0],p[1],p[2]+.55]);for(let i=0;i<T.length;i+=3)tri(V2[T[i]],V2[T[i+1]],V2[T[i+2]],1,st,sd);
   /* sameina samlínu veggbúta svo gluggar raðist jafnt */
   let s0=0;for(let i=0;i<nr;i++){const u=Rg[(i+nr-1)%nr],p=Rg[i],w=Rg[(i+1)%nr],c=(p[0]-u[0])*(w[1]-p[1])-(p[1]-u[1])*(w[0]-p[0]);if(Math.abs(c)/(Math.hypot(p[0]-u[0],p[1]-u[1])*Math.hypot(w[0]-p[0],w[1]-p[1])||1)>.12){s0=i;break}}
   for(let k=0;k<nr;){const idx=[(s0+k)%nr];let L=0;do{const i=(s0+k)%nr,j=(i+1)%nr;L+=Math.hypot(Rg[j][0]-Rg[i][0],Rg[j][1]-Rg[i][1]);idx.push(j);k++;if(k>=nr)break;const w=Rg[(j+1)%nr],p=Rg[j],u=Rg[i],c=(p[0]-u[0])*(w[1]-p[1])-(p[1]-u[1])*(w[0]-p[0]);if(Math.abs(c)/(Math.hypot(p[0]-u[0],p[1]-u[1])*Math.hypot(w[0]-p[0],w[1]-p[1])||1)>.12)break}while(1);
    const zs=idx.map(i=>Rg[i][2]),lo=Math.min(...zs),gm=Math.max(...idx.map(i=>G[i])),a1=Rg[idx[0]],b1=Rg[idx[idx.length-1]],az=Math.atan2(b1[1]-a1[1],a1[0]-b1[0])*180/Math.PI,south=Math.abs(((az-190+540)%360)-180)<100,bl=L>6.5&&lo-gm>5.2&&(south||sd%3===0)?1:0;
    /* gluggaraðir miðast við lægsta þakskegg á veggnum; gaflar fyrir ofan það */
    let u=0;for(let m=0;m<idx.length-1;m++){const i=idx[m],j=idx[m+1],p=Rg[i],w=Rg[j],l=Math.hypot(w[0]-p[0],w[1]-p[1]),n=nor([w[1]-p[1],p[0]-w[0],0]),lt=lite(n),top=lo;const Q4=[[p,u,G[i],z0],[w,u+l,G[j],z0],[w,u+l,G[j],Rg[j][2]+.1],[p,u,G[i],Rg[i][2]+.1]];for(const q of[0,1,2,0,2,3]){const[pp,uu,g,zz]=Q4[q];vert([pp[0],pp[1],zz],uu,zz-g,lo-zz+(zs.some(z=>z-lo>2.6)?2.8*Math.ceil((Math.max(...zs)-lo)/2.8):0),L,bl,0,st,sd,lt)}u+=l;eave(p,w,Rg[i][2]+.02,Rg[j][2]+.02,nm[i],nm[j],o,st,sd)}
    if(bl)balc(a1,b1,lo,gm,L,st,sd)}}
  /* Hôtel Marielle, eftir mynd frá brekkunni. u = austur eftir framhlið, w = út að brekku */
  if((K.vt||[]).some(q=>q[0][2]===1)){lb=1.36;const ox=-17.8,oy=-5429.9,q=(u,w,z)=>[ox+.94*u-.342*w,oy-.342*u-.94*w,z],gz=(u,w)=>{const p=q(u,w,0);return ht(p[0],p[1])},FR=2280,ST=6,SD=4;
   /* veggur með hallandi efri brún; floorRef heldur gluggaröðum í línu við svalir */
   const W=(u0,w0,u1,w1,z0,t0,t1,bal,ty,ref)=>{const A=q(u0,w0,0),B=q(u1,w1,0),L=Math.hypot(B[0]-A[0],B[1]-A[1]),n=nor([B[1]-A[1],A[0]-B[0],0]),l=lite(n),g0=gz(u0,w0),g1=gz(u1,w1),P=[[A,0,z0,g0],[B,L,z0,g1],[B,L,t1,g1],[A,0,t0,g0]];for(const i of[0,1,2,0,2,3]){const[p,u,z,g]=P[i];vert([p[0],p[1],z],u,ty>=4?z-z0:z-g,(ref||FR)-z,L,bal,ty||0,ST,SD,l)}};
   const X=(u0,u1,w0,w1,z0,z1,ty,st,top)=>{ /* kassi */const c=[q(u0,w1,z0),q(u1,w1,z0),q(u1,w0,z0),q(u0,w0,z0)],d=c.map(p=>[p[0],p[1],z1]),D=[u1-u0,w1-w0,u1-u0,w1-w0];for(let i=0;i<4;i++){const j=(i+1)%4;box4(c[i],c[j],d[j],d[i],ty,st,SD,[[0,0],[D[i],0],[D[i],z1-z0],[0,z1-z0]])}box4(d[0],d[1],d[2],d[3],top===undefined?ty:top,st,SD);box4(c[3],c[2],c[1],c[0],2,ST,SD)};
   const rail=(u0,u1,w,z,st)=>{box4(q(u0,w,z),q(u1,w,z),q(u1,w,z+1.08),q(u0,w,z+1.08),3,st,SD,[[0,0],[u1-u0,0],[u1-u0,1],[0,1]]);box4(q(u1,w-.06,z),q(u0,w-.06,z),q(u0,w-.06,z+1.08),q(u1,w-.06,z+1.08),3,st,SD,[[0,0],[u1-u0,0],[u1-u0,1],[0,1]])};
   const side=(w0,w1,u,z,st,e)=>box4(...(e?[q(u,w1,z),q(u,w0,z),q(u,w0,z+1.08),q(u,w1,z+1.08)]:[q(u,w0,z),q(u,w1,z),q(u,w1,z+1.08),q(u,w0,z+1.08)]),3,st,SD,[[0,0],[w1-w0,0],[w1-w0,1],[0,1]]);
   const bal=(u0,u1,w,d,z,st)=>{X(u0,u1,w,w+d,z-.24,z,2,ST,1);rail(u0,u1,w+d,z,st);side(w,w+d,u0,z,st,0);side(w,w+d,u1,z,st,1)};
   /* burst með djúpu þakskeggi, gráum borðum og þykkum snjó */
   const roof=(u0,u1,wb,wf,e,r,os,of)=>{const m=(u0+u1)/2,sl=(r-e)/(m-u0),E=e-sl*os,F=wf+of,K2=wb-.6,a=u0-os,b=u1+os,S=.62,B2=.55;const sf=(P0,P1,P2,P3,ty)=>{tri(P0,P1,P2,ty,ST,SD);tri(P0,P2,P3,ty,ST,SD)};
     sf(q(a,K2,E+S),q(a,F,E+S),q(m,F,r+S),q(m,K2,r+S),1);sf(q(m,K2,r+S),q(m,F,r+S),q(b,F,E+S),q(b,K2,E+S),1);
     for(const[p0,z0,p1,z1]of[[a,E,m,r],[m,r,b,E]]){sf(q(p0,F,z0),q(p1,F,z1),q(p1,F+.02,z1+S),q(p0,F+.02,z0+S),1);sf(q(p0,F-.05,z0-B2),q(p1,F-.05,z1-B2),q(p1,F-.05,z1+.02),q(p0,F-.05,z0+.02),2);sf(q(p0,F-.05,z0-B2),q(p0,wb,z0-B2),q(p1,wb,z1-B2),q(p1,F-.05,z1-B2),2)}
     sf(q(a,K2,E),q(a,F,E),q(a,F,E+S),q(a,K2,E+S),1);sf(q(b,F,E),q(b,K2,E),q(b,K2,E+S),q(b,F,E+S),1);sf(q(a,K2,E-B2),q(a,F,E-B2),q(a,F,E),q(a,K2,E),2);sf(q(b,F,E-B2),q(b,K2,E-B2),q(b,K2,E),q(b,F,E),2)};
   const block=(u0,u1,wb,wf,e,r,fb)=>{const m=(u0+u1)/2;W(u0,wf,m,wf,2258,e,r,fb);W(m,wf,u1,wf,2258,r,e,fb);W(u1,wf,u1,wb,2258,e,e,0);W(u1,wb,m,wb,2258,e,r,0);W(m,wb,u0,wb,2258,r,e,0);W(u0,wb,u0,wf,2258,e,e,0)};
   const post=(u,w,z0,z1)=>X(u-.17,u+.17,w-.17,w+.17,z0,z1,2,ST);
   /* 1: hái vesturgaflinn */
   block(0,13.3,-31,-9,2278.4,2281.8,1);roof(0,13.3,-31,-9,2278.4,2281.8,1.3,2.3);for(let f=1;f<6;f++)bal(2.7,12.6,-9,1.65,FR-2.8*f,6);[2.6,5.9,9.2,12.6].forEach((u,i)=>post(u,-7.2,2260,i===0||i===3?2278.9:2280.3));
   for(let f=1;f<6;f++){const z=FR-2.8*f;X(-1.35,0,-20,-15.6,z-.22,z,2,ST,1);side(-20,-15.6,-1.35,z,f<3?6:7,0);box4(q(-1.35,-15.6,z),q(0,-15.6,z),q(0,-15.6,z+1.08),q(-1.35,-15.6,z+1.08),3,f<3?6:7,SD,[[0,0],[1.35,0],[1.35,1],[0,1]])}
   /* 2: miðjan með þakverönd og inndregnum gafli */
   W(13.3,-11.5,26,-11.5,2258,2274.5,2274.5,1);X(13.3,26.2,-16.5,-10.3,2274.1,2274.5,2,ST,1);rail(13.3,26.2,-10.3,2274.5,6);block(14,25.6,-28,-16,2277.6,2280.2,1);roof(14,25.6,-28,-16,2277.6,2280.2,1,1.7);for(let f=3;f<6;f++)bal(13.6,26,-11.5,1.45,FR-2.8*f,8);for(const u of[13.6,17.7,21.8,25.9])post(u,-10,2260,2274.2);
   /* 3: þriðji gaflinn */
   block(26,37.2,-28,-11.6,2277.4,2280.4,1);roof(26,37.2,-28,-11.6,2277.4,2280.4,1.1,2);for(let f=1;f<6;f++)bal(27.2,36.4,-11.6,1.5,FR-2.8*f,f<3?6:8);for(const u of[27.1,30.2,33.4,36.5])post(u,-10,2260,u<28||u>36?2277.6:2279.1);
   /* 4: múruð álma austast */
   W(37.2,-15.6,47.5,-15.6,2258,2278.6,2278.6,0);W(47.5,-15.6,47.5,-30,2258,2278.6,2278.6,0);W(47.5,-30,37.2,-30,2258,2278.6,2278.6,0);X(36.8,48.1,-30.4,-14.9,2278.3,2278.9,2,ST,1);X(36.8,48.1,-30.4,-14.9,2278.9,2279.4,1,ST,1);for(let f=2;f<6;f++)bal(39,46,-15.6,1.3,FR-2.8*f,7);
   /* veitingastaðurinn: steinsúlur, stórir gluggar undir gafli, verönd */
   const T=2264.9;W(0,0,16,0,2257,T,T,0,6);W(0,-9,0,0,2257,2268.4,2268.4,0,4);W(16,0,16,-9,2257,2268.4,2268.4,0,4);W(0,0,8,0,T,2268.4,2271.6,0,5);W(8,0,16,0,T,2271.6,2268.4,0,5);roof(0,16,-9.2,0,2268.4,2271.6,1.3,2);
   for(const u of[-.35,14.7])X(u,u+1.65,-1.2,.42,2257,2269.2,4,ST);X(5.2,7.4,.0,.06,2261.4,2263.9,5,ST);X(10.4,13,.0,.06,2261,2263.9,5,ST);
   const beam=(u0,z0,u1,z1,w,k,ty)=>{const dx=u1-u0,dz=z1-z0,l=Math.hypot(dx,dz),px=-dz/l*k,pz=dx/l*k;box4(q(u0-px,w,z0-pz),q(u1-px,w,z1-pz),q(u1+px,w,z1+pz),q(u0+px,w,z0+pz),ty||2,ST,SD)};
   beam(1.3,2268.2,8,2269.5,.55,.2);beam(8,2269.5,14.7,2268.2,.55,.2);beam(1.2,2265.6,4.4,2269.1,.6,.17);beam(14.8,2265.6,11.6,2269.1,.6,.17);beam(8,2269.4,8,2271.2,.55,.17);beam(4.6,2268.9,5.8,2270.4,.55,.13);beam(11.4,2268.9,10.2,2270.4,.55,.13);
   for(const[a,b]of[[17,25.2],[25.2,33.4]]){const m=(a+b)/2;W(a,-1.2,b,-1.2,2257,T,T,0,6);W(a,-1.2,m,-1.2,T,2267.3,2269.2,0,5);W(m,-1.2,b,-1.2,T,2269.2,2267.3,0,5);roof(a,b,-10,-1.2,2267.3,2269.2,.5,1.6);beam(a+.4,2267,m,2268.1,.2,.14);beam(m,2268.1,b-.4,2267,.2,.14)}W(33.4,-1.2,33.4,-10,2257,2267.3,2267.3,0,4);X(16.2,17.5,-1.6,-.2,2257,2268,4,ST);
   X(1.2,34,0,2.7,T-.35,T,2,ST,1);rail(1.2,17.5,2.7,T,7);side(0,2.7,1.2,T,7,0);X(17.5,44,-1.2,7.4,T-.4,T,7,ST,1);rail(17.5,44,7.4,T,7);side(2.7,7.4,17.5,T,7,0);side(-1.2,7.4,44,T,7,1);for(let u=18;u<44.5;u+=3.7){X(u-.16,u+.16,7,7.3,2257,T-.3,7,ST);beam(u+.1,T-1.6,u+1.3,T-.45,7.2,.1,7);beam(u-.1,T-1.6,u-1.3,T-.45,7.2,.1,7)}lb=1}
  const o=gl.createVertexArray();gl.bindVertexArray(o);buf(new Float32Array(v));at(0,3,gl.FLOAT,false,36,0);at(1,4,gl.FLOAT,false,36,12);at(2,2,gl.FLOAT,false,36,28);buf(new Uint8Array(kk));at(3,4,gl.UNSIGNED_BYTE,true,0,0);gl.bindVertexArray(null);return{o,n:v.length/9}})();
 /* skilti á Hôtel Marielle: nafnið í eigin letri, ekki merki hótelsins */
 const sign=(()=>{if(!(K.vt||[]).some(q=>q[0][2]===1))return null;const c=document.createElement("canvas");c.width=1024;c.height=512;const x=c.getContext("2d"),FF="Inter,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";x.textAlign="center";x.textBaseline="alphabetic";x.lineJoin="round";
  /* ljósastafir: glóð allt um kring, appelsínugul brún, hvítur upplýstur flötur */
  x.font="800 178px "+FF;const L=[..."MARIELLE"],ws=L.map(s=>x.measureText(s).width),gap=26,W0=ws.reduce((a,b)=>a+b,0)+gap*7,k=Math.min(1.2,900/W0),each=f=>{let p=-W0/2;L.forEach((s,i)=>{f(s,p+ws[i]/2);p+=ws[i]+gap})};x.setTransform(k,0,0,1.12,512,196);
  x.shadowColor="rgba(255,128,40,.95)";for(const b of[46,26,12]){x.shadowBlur=b;x.fillStyle="#ff8a3a";each((s,p)=>x.fillText(s,p,0))}x.shadowBlur=0;x.lineWidth=17;x.strokeStyle="#d9430f";each((s,p)=>x.strokeText(s,p,0));x.lineWidth=7;x.strokeStyle="#ffb46a";each((s,p)=>x.strokeText(s,p,0));const lg=x.createLinearGradient(0,-130,0,0);lg.addColorStop(0,"#fff");lg.addColorStop(.6,"#fffdf6");lg.addColorStop(1,"#fff0cf");x.fillStyle=lg;each((s,p)=>x.fillText(s,p,0));
  /* borðinn okkar á veröndinni */
  x.setTransform(1,0,0,1,0,300);const bg=x.createLinearGradient(0,0,0,150);bg.addColorStop(0,"#ff6a45");bg.addColorStop(.5,"#ff5a36");bg.addColorStop(1,"#ee4a26");x.fillStyle=bg;x.fillRect(0,0,1024,150);x.strokeStyle="rgba(255,255,255,.95)";x.lineWidth=5;x.strokeRect(9,9,1006,132);
  x.fillStyle="#fff";x.beginPath();x.moveTo(40,116);x.lineTo(86,42);x.lineTo(108,76);x.lineTo(122,56);x.lineTo(160,116);x.closePath();x.fill();x.fillStyle="#ff5a36";x.beginPath();x.moveTo(86,42);x.lineTo(103,69);x.lineTo(92,78);x.lineTo(83,68);x.lineTo(72,80);x.lineTo(67,73);x.closePath();x.globalAlpha=.55;x.fill();x.globalAlpha=1;x.fillStyle="#fff";x.font="800 94px "+FF;const tx="Skíðafjöllan · VT27",tw=x.measureText(tx).width,kx=Math.min(1,800/tw);x.setTransform(kx,0,0,1,586,300);x.fillText(tx,0,108);
  const T=tex(()=>{gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);for(const q of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,q,gl.CLAMP_TO_EDGE);if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8)});
  const q=(u,w,z)=>[-17.8+.94*u-.342*w,-5429.9-.342*u-.94*w,z],v=[];for(const[a,b,w,z,h,v0,v1]of[[12.4,38.4,-9.2,2272.75,6.5,0,256/512],[23,38,7.56,2263.72,2.2,300/512,450/512]]){const P=[q(a,w,z),q(b,w,z),q(b,w,z+h),q(a,w,z+h)],U=[[0,v1],[1,v1],[1,v0],[0,v0]];for(const i of[0,1,2,0,2,3])v.push(...P[i],...U[i])}const va=gl.createVertexArray();gl.bindVertexArray(va);buf(new Float32Array(v));at(0,3,gl.FLOAT,false,20,0);at(1,2,gl.FLOAT,false,20,12);gl.bindVertexArray(null);return{o:va,T,p:[11,-5420,2284]}})();
 const posts=(()=>{const s=solid();for(const l of LIFT){if(l.ty===3)continue;const big=l.ty===0||l.ty===4||l.ty===1;l.m.forEach((q,i)=>{const n=l.m[Math.min(i+1,l.m.length-1)],p=l.m[Math.max(i-1,0)],r=Math.atan2(n[1]-p[1],n[0]-p[0]),g=ht(q[0],q[1]);
    if(i===0||i===l.m.length-1){s.box(q[0],q[1],g-3,big?13:8,big?8:4.5,big?12:8,r,[92,104,124],RF);return}const w=big?.75:.5;s.box(q[0],q[1],g-2,w,w,q[2]-g+2.4,r,[118,128,142]);s.box(q[0],q[1],q[2]-.1,.45,3.6,.7,r,[80,90,106])})}return s.done()})();
 /* --- klefar og stólar á ferð --- */
 const mkCab=(ty)=>{const s=solid();if(ty==="stóll"){s.box(0,0,-3.0,.35,1.5,.16,0,[44,50,60]);s.box(-.4,0,-3.0,.1,1.5,1.0,0,[52,58,70]);s.box(0,0,-2.0,.07,.07,2.1,0,[70,76,88])}else{s.box(0,0,-4.0,1.35,1.1,1.0,0,[178,58,44]);s.box(0,0,-3.0,1.3,1.05,1.15,0,[62,84,112]);s.box(0,0,-1.85,1.4,1.12,.22,0,[238,242,248]);s.box(0,0,-1.7,.09,.09,1.7,0,[60,66,78])}
  const b=gl.createBuffer(),o=gl.createVertexArray();gl.bindVertexArray(o);buf(new Float32Array(s.v));at(0,3,gl.FLOAT,false,0,0);buf(new Uint8Array(s.c));at(1,4,gl.UNSIGNED_BYTE,true,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,b);at(2,4,gl.FLOAT,false,28,0,1);at(3,3,gl.FLOAT,false,28,16,1);gl.bindVertexArray(null);return{o,b,n:s.v.length/3}};
 const cabs=[mkCab("klefi"),mkCab("stóll")];
 function along(p,s){let a=0,b=p.length-1;if(s<=0)return[p[0],p[1],0];if(s>=p[b][3])return[p[b-1],p[b],1];while(b-a>1){const m=(a+b)>>1;if(p[m][3]<=s)a=m;else b=m}return[p[a],p[b],(s-p[a][3])/(p[b][3]-p[a][3]||1)]}
 /* --- tré --- */
 const treeTex=(()=>{const c=document.createElement("canvas");c.width=512;c.height=256;const x=c.getContext("2d");let sd=7;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;for(let t=0;t<4;t++){const cx=64+t*128;x.fillStyle="#3d2c20";x.fillRect(cx-4,226,8,30);const L=11+t%2;for(let i=0;i<L;i++){const f=i/(L-1),y=14+f*214,w=(7+f*(46-t*3))*(.9+R()*.2);for(let s=0;s<2;s++){x.beginPath();x.moveTo(cx,y-22);const n=7;for(let k=0;k<=n;k++){const u=-1+2*k/n;x.lineTo(cx+u*w,y+10-Math.abs(u)*-6+(k%2?-6:4)*R()-(s?7:0))}x.closePath();x.fillStyle=s?(R()<.5?"rgba(236,243,250,.80)":"rgba(222,233,244,.72)"):["#1c3a38","#214341","#1a3431","#264845"][t];if(!s||1)x.fill();if(s){x.fillStyle=["#234846","#294f4c","#20403d","#2c524e"][t];x.beginPath();x.moveTo(cx,y-10);for(let k=0;k<=n;k++){const u=-1+2*k/n;x.lineTo(cx+u*w*.92,y+12+(k%2?-5:4)*R())}x.closePath();x.fill()}}}}
  return tex(()=>{gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)})})();
 const tb=gl.createBuffer(),tvao=(()=>{const o=gl.createVertexArray();gl.bindVertexArray(o);buf(new Float32Array([-1,0,1,0,-1,1,1,1]));at(0,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,tb);at(1,4,gl.FLOAT,false,0,0,1);gl.bindVertexArray(null);return o})();let tn=0,tc=null,tR=0;
 const rnd=(i,j,k)=>{let h=(i*374761393+j*668265263+k*2147483647)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
 /* fjarlægð í brekku (gróft net) svo tré standi ekki í brekkum */
 const PG=new Uint8Array((GW*2+1)*(GH*2+1));for(const r of RUN)for(const q of dense(r.p,6)){const a=Math.round((q[0]-X0)/10),b=Math.round((Y1-q[1])/10);for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)if(i*i+j*j<6){const x=a+i,y=b+j;if(x>=0&&y>=0&&x<=GW*2&&y<=GH*2)PG[y*(GW*2+1)+x]=1}}
 function plant(x,y,R){if(tc&&Math.hypot(tc[0]-x,tc[1]-y)<R*.12&&tR===R)return;tc=[x,y];tR=R;const g=11,o=[],i0=Math.floor((x-R)/g),i1=Math.ceil((x+R)/g),j0=Math.floor((y-R)/g),j1=Math.ceil((y+R)/g);
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const px=(i+rnd(i,j,1))*g,py=(j+rnd(i,j,2))*g,d=Math.hypot(px-x,py-y);if(d>R)continue;const a=Math.round((px-X0)/CE),b=Math.round((Y1-py)/CE);if(a<0||b<0||a>GW||b>GH)continue;const f=CL[b*N+a]>>3;if(!f||rnd(i,j,3)>f/5*(d>R*.6?.7:.95))continue;if(PG[Math.round((Y1-py)/10)*(GW*2+1)+Math.round((px-X0)/10)])continue;const z=ht(px,py);o.push(px,py,z,(9+9*rnd(i,j,4))*clamp((2320-z)/520,.45,1.15))}
  tn=o.length/4;gl.bindBuffer(gl.ARRAY_BUFFER,tb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(o),gl.DYNAMIC_DRAW)}
 /* --- leið --- */
 let RT=null;
 function setRoute(segs){if(RT){RT.rib&&RT.rib.free();RT.air&&RT.air.free();RT.airD&&RT.airD.free();RT.wide&&RT.wide.free();RT.pol&&RT.pol.free()}RT=null;if(!segs||!segs.length)return null;
  const S=[];let last=null;for(const g of segs){let q;if(g.lift){const c=cable(g.p,g.ty||0);q={...g,p3:c.p,len:c.len}}
    else{let Q=dense(g.p,8);for(let r=0;r<6;r++)Q=Q.map((p,i)=>i===0||i===Q.length-1?p:[(Q[i-1][0]+2*p[0]+Q[i+1][0])/4,(Q[i-1][1]+2*p[1]+Q[i+1][1])/4]);let s=0;const p3=Q.map((p,i)=>{if(i)s+=Math.hypot(p[0]-Q[i-1][0],p[1]-Q[i-1][1]);return[p[0],p[1],ht(p[0],p[1]),s]});q={...g,p3,len:s}}
   const a=q.p3[0];if(last&&Math.hypot(a[0]-last[0],a[1]-last[1])>12){const l=Math.hypot(a[0]-last[0],a[1]-last[1]),n=Math.ceil(l/8),p3=[];for(let i=0;i<=n;i++){const x=mix(last[0],a[0],i/n),y=mix(last[1],a[1],i/n);p3.push([x,y,ht(x,y),l*i/n])}S.push({walk:true,name:"",c:4,p3,len:l})}S.push(q);last=q.p3[q.p3.length-1]}
  /* v = hraði í spilun: lyftur taka 14–24 sek. á 1× svo biðin sé stutt, brekkur á eðlilegum skíðahraða */
  let t=0;for(const q of S){q.v=q.walk?(q.p?8.5:6):q.lift?q.len/clamp(q.len/85,14,24):8.5;q.t0=t;t+=q.len/q.v;q.t1=t}
  {const e=last;RT={S,T:t,fin:e&&K.vant&&Math.hypot(e[0]-K.vant[0],e[1]-K.vant[1])<20&&S[S.length-1].len>60?t:0};if(RT.fin)RT.T+=16}RT.tr=track(S,RT.T,RT.fin);RT.rib=ribbon(S.filter(q=>!q.lift).map(q=>[q.walk?4:q.c,q.p3]),12,1);const L=S.filter(q=>q.lift);RT.air=L.length?airline(L.map(q=>[q.p3,[255,205,40]])):null;RT.airD=L.length?airline(L.map(q=>[q.p3,[16,24,38]])):null;
  /* troðin brekka og stikur í augnhæð */
  const near=new Set;const cellk=(x,y)=>Math.round(x/300)+","+Math.round(y/300);for(const q of S)if(!q.lift)for(const p of q.p3){const a=Math.round(p[0]/300),b=Math.round(p[1]/300);for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)near.add((a+i)+","+(b+j))}
  const nr=RUN.filter(r=>r.p.some(p=>near.has(cellk(p[0],p[1]))));RT.wide=ribbon(nr.map(r=>[r.c,r.p]).concat(S.filter(q=>!q.lift&&!q.walk).map(q=>[q.c,q.p3])),10,4);
  const so=solid();for(const q of S)if(!q.lift&&!q.walk){const kc=COL[q.c],P3=q.p3;for(let s=20;s<q.len-10;s+=38){const[a,b,f]=along(P3,s),l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,dx=(b[0]-a[0])/l,dy=(b[1]-a[1])/l,x=mix(a[0],b[0],f),y=mix(a[1],b[1],f);for(const sd of[-1,1]){const X=x-dy*sd*15,Y=y+dx*sd*15,z=ht(X,Y);so.box(X,Y,z-.5,.09,.09,2.3,0,kc);if(sd<0)so.box(X,Y,z+1.8,.10,.10,.42,0,[255,120,30])}}}RT.pol=so.done();return RT}
 function at3(q,s){const[a,b,f]=along(q.p3,clamp(s,0,q.len));return[mix(a[0],b[0],f),mix(a[1],b[1],f),mix(a[2],b[2],f)]}
 function where(t){t=clamp(t,0,RT.T);let i=RT.S.findIndex(q=>t<=q.t1);if(i<0)i=RT.S.length-1;const q=RT.S[i],s=(t-q.t0)*q.v;return{i,q,s,p:at3(q,s)}}
 /* staða á leiðinni þvert á búta, svo horft sé fram fyrir næstu skipti */
 function ahead(i,s){while(s>RT.S[i].len&&i<RT.S.length-1&&!RT.S[i+1].lift){s-=RT.S[i].len;i++}while(s<0&&i>0&&!RT.S[i-1].lift){i--;s+=RT.S[i].len}return at3(RT.S[i],s)}
 /* stöðug myndataka: öll leiðin er reiknuð fyrirfram og jöfnuð, ekkert rugg og engin veltihreyfing */
 function blur(a,sg){for(let k=0;k<3;k++){const n=a.length,r=Math.max(1,Math.round(sg)),p=new Float64Array(n+1),o=new Float64Array(n);for(let i=0;i<n;i++)p[i+1]=p[i]+a[i];for(let i=0;i<n;i++){const w=Math.min(r,i,n-1-i);o[i]=(p[i+w+1]-p[i-w])/(2*w+1)}a=o}return a}
 /* grunnfletir húsa í 60 m reitum: er punktur inni í húsi? */
 let HG=null;function indoor(x,y,m){if(!HG){HG=new Map;const add=(P)=>{let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const p of P){a=Math.min(a,p[0]);b=Math.max(b,p[0]);c=Math.min(c,p[1]);d=Math.max(d,p[1])}for(let j=Math.floor((c-4)/60);j<=Math.floor((d+4)/60);j++)for(let i=Math.floor((a-4)/60);i<=Math.floor((b+4)/60);i++){const k=i+','+j;let l=HG.get(k);if(!l)HG.set(k,l=[]);l.push(P)}};
   for(const[a]of K.vt||[]){const P=[];for(let i=0;i<a[3];i++)P.push([a[0]+a[4+3*i]/10,a[1]+a[5+3*i]/10]);add(P)}for(const h of K.houses||[]){if(h[0]!==0){add(dec(h));continue}const r=h[5]*Math.PI/180,c=Math.cos(r),q=Math.sin(r),u=h[3]/2,v=h[4]/2;add([[u,v],[-u,v],[-u,-v],[u,-v]].map(p=>[h[1]+p[0]*c-p[1]*q,h[2]+p[0]*q+p[1]*c]))}}
  for(const P of HG.get(Math.floor(x/60)+','+Math.floor(y/60))||[]){let inn=false,n=P.length;for(let i=0,j=n-1;i<n;j=i++){const a=P[i],b=P[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])inn=!inn;const dx=b[0]-a[0],dy=b[1]-a[1],t=clamp(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1),0,1);if(Math.hypot(a[0]+dx*t-x,a[1]+dy*t-y)<m)return true}if(inn)return true}return false}
 const TD=.25;function track(S,T,fin){const n=Math.ceil(T/TD)+2,X=new Float64Array(n),Y=new Float64Array(n),Z=new Float64Array(n),A=new Float64Array(n),B=new Float64Array(n);let k=0,last=0;
  const pt=(i,s)=>{while(s>S[i].len&&i<S.length-1&&!S[i].lift&&!S[i+1].lift){s-=S[i].len;i++}while(s<0&&i>0&&!S[i].lift&&!S[i-1].lift){i--;s+=S[i].len}return at3(S[i],s)};
  for(let m=0;m<n;m++){const t=Math.min(T,m*TD);while(k<S.length-1&&t>S[k].t1)k++;const q=S[k],s=(t-q.t0)*q.v,p=at3(q,s);let dx=0,dy=0,dz=0;
   if(q.lift){const a=at3(q,Math.max(0,s-120)),b=at3(q,Math.min(q.len,s+160)),l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;dx=(b[0]-a[0])/l;dy=(b[1]-a[1])/l;dz=(b[2]-a[2])/l;X[m]=p[0]+dy*2.6;Y[m]=p[1]-dx*2.6;Z[m]=p[2]-2.2;B[m]=Math.atan(dz)*.6-.05}
   else{for(let g=-20;g<=100;g+=20){const a=pt(k,s+g),b=pt(k,s+g+20);dx+=b[0]-a[0];dy+=b[1]-a[1];dz+=b[2]-a[2]}const l=Math.hypot(dx,dy)||1;X[m]=p[0];Y[m]=p[1];Z[m]=p[2]+2.9;B[m]=Math.atan(dz/l)*.82+.015}
   let a=Math.atan2(dy,dx);if(fin&&t>fin-2.5){a=1.22;B[m]=.055}/* komin heim: snúið að hótelinu */while(a-last>Math.PI)a-=2*Math.PI;while(a-last<-Math.PI)a+=2*Math.PI;A[m]=last=a}
  /* hámarkssnúningur: jafn fyrir og eftir hver skipti svo snúið sé rólega við á toppnum */
  const lim=(v,c)=>{const f=Float64Array.from(v),g=Float64Array.from(v);for(let i=1;i<n;i++)f[i]=f[i-1]+clamp(v[i]-f[i-1],-c,c);for(let i=n-2;i>=0;i--)g[i]=g[i+1]+clamp(v[i]-g[i+1],-c,c);return f.map((q,i)=>(q+g[i])/2)};
  const x=blur(X,2.2),y=blur(Y,2.2),a=blur(lim(blur(A,6),.066),6),b=blur(B,9),G=new Float64Array(n);for(let m=0;m<n;m++)G[m]=ht(x[m],y[m]);for(let m=0;m<n-1;m++)for(const f of[.25,.5,.75]){const h=ht(mix(x[m],x[m+1],f),mix(y[m],y[m+1],f));if(h>G[m])G[m]=h;if(h>G[m+1])G[m+1]=h}let z=blur(Z,3.2);for(let m=0;m<n;m++)z[m]=Math.max(z[m],G[m]+2.2);z=blur(z,1.4);for(let m=0;m<n;m++)z[m]=Math.max(z[m],G[m]+1.9);const D=new Float64Array(n);for(let m=0;m<n;m++)D[m]=indoor(x[m],y[m],1.5)?26:5;for(let m=1;m<n;m++)D[m]=Math.max(D[m],D[m-1]-2.2);for(let m=n-2;m>=0;m--)D[m]=Math.max(D[m],D[m+1]-2.2);return{x,y,z,a,b,D,n}}
 function skier(t){const w=where(t),r=RT.tr,u=clamp(t/TD,0,r.n-1.001),i=u|0,f=u-i,g=k=>k[i]*(1-f)+k[i+1]*f,a=g(r.a),b=g(r.b),e=[g(r.x),g(r.y),g(r.z)];return{...w,nd:g(r.D),fin:!!RT.fin&&t>RT.fin,p:e,e,f:[Math.cos(a)*Math.cos(b),Math.sin(a)*Math.cos(b),Math.sin(b)],roll:0,lift:!!w.q.lift}}
 /* --- teikning --- */
 const st={mode:"3d",ort:null,cam:null},ctx=ov.getContext("2d");let W=1,Hh=1,DPR=1;
 function resize(w,h,dpr){W=w;Hh=h;DPR=dpr;for(const c of[cv,ov]){c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);c.style.width=w+"px";c.style.height=h+"px"}}
 let MVP=null,Ecur=[0,0,0],fr=null;
 function planes(m){const r=i=>[m[i],m[4+i],m[8+i],m[12+i]],a=r(0),b=r(1),d=r(3),o=[];for(const[q,s]of[[a,1],[a,-1],[b,1],[b,-1]]){const v=d.map((x,i)=>x+s*q[i]),l=Math.hypot(v[0],v[1],v[2]);o.push(v.map(x=>x/l))}return o}
 function draw(c,t){ /* c={e,f,up,fov}|{ortho:{x,y,h}} */
  gl.viewport(0,0,cv.width,cv.height);const asp=W/Hh,O=c.ortho;let MM,E,near=1,rot;
  if(O){E=[O.x,O.y,9000];MM=mul(ortho(O.h/2*asp,O.h/2,10,12000),look(E,[0,0,-1],[0,-1,0]))}
  else{E=c.e;let up=c.up||[0,0,1];if(c.roll){const s=nor(cross(c.f,up)),u=cross(s,c.f);up=[u[0]*Math.cos(c.roll)+s[0]*Math.sin(c.roll),u[1]*Math.cos(c.roll)+s[1]*Math.sin(c.roll),u[2]*Math.cos(c.roll)+s[2]*Math.sin(c.roll)]}
   near=c.near||1;const V1=look(E,c.f,up);MM=mul(persp(c.fov,asp,near,140000),V1);rot=[V1[0],V1[4],V1[8],V1[1],V1[5],V1[9],V1[2],V1[6],V1[10]]}
  MVP=MM;Ecur=E;fr=planes(MM);const pov=!!c.pov,use=(p)=>{gl.useProgram(P[p].p);const u=P[p].u;if(u.M)gl.uniformMatrix4fv(u.M,false,MM);if(u.E)gl.uniform3fv(u.E,E);if(u.fogOn)gl.uniform1f(u.fogOn,O?0:1);if(u.HT){gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,TH);gl.uniform1i(u.HT,1);gl.activeTexture(gl.TEXTURE0)}return u};
  gl.clearColor(.84,.90,.96,1);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);let u;
  /* landslag */
  const B=[[],[],[],[],[],[]],ppm=O?Hh/O.h:0,kf=Hh/(2*Math.tan((c.fov||1)/2));
  for(const k of CK){let vis=true;for(const f of fr)if(f[0]*k[2]+f[1]*k[3]+f[2]*k[4]+f[3]<-(460+k[5])){vis=false;break}if(!vis)continue;let l;if(O)l=ppm>.25?2:ppm>.09?2:3;else{const d=Math.max(1,Math.hypot(k[2]-E[0],k[3]-E[1],k[4]-E[2])-520),e=d/kf*600;l=pov&&e<90?0:e<700?1:e<(pov?4200:8500)?2:e<17000?3:e<30000?4:5}B[l].push(k[0],k[1])}
  u=use("terr");gl.uniform1i(u.S,0);gl.bindTexture(gl.TEXTURE_2D,TS);gl.uniform1f(u.det,O?0:pov?1:.75);let tri=0;
  B.forEach((b,i)=>{if(!b.length)return;gl.uniform1f(u.nearL,i<2?1:0);gl.bindBuffer(gl.ARRAY_BUFFER,cb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(b),gl.STREAM_DRAW);gl.bindVertexArray(LV[i].o);gl.drawElementsInstanced(gl.TRIANGLES,LV[i].n,gl.UNSIGNED_INT,0,b.length/2);tri+=LV[i].n/3*b.length/2});
  use("far");gl.bindVertexArray(far.o);gl.drawElements(gl.TRIANGLES,far.n,gl.UNSIGNED_INT,0);
  /* hús og möstur */
  u=use("hou");gl.uniform1f(u.ort,O?1:0);gl.uniform1f(u.nd,pov?c.nd||22:0);gl.bindVertexArray(town.o);gl.drawArrays(gl.TRIANGLES,0,town.n);
  u=use("sol");gl.uniform1f(u.ort,O?1:0);if(!O||ppm>.12){gl.uniform1f(u.nd,pov?c.nd?Math.min(16,c.nd+3):16:0);gl.bindVertexArray(posts.o);gl.drawArrays(gl.TRIANGLES,0,posts.n)}
  if(pov&&RT){gl.uniform1f(u.nd,0);gl.bindVertexArray(RT.pol.o);gl.drawArrays(gl.TRIANGLES,0,RT.pol.n)}
  /* himinn */
  if(!O){u=use("sky");gl.uniformMatrix3fv(u.R,false,rot);const ty=Math.tan(c.fov/2);gl.uniform2f(u.T,ty*asp,ty);gl.depthFunc(gl.LEQUAL);gl.bindVertexArray(quad);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.depthFunc(gl.LESS)}
  /* tré */
  if(!O&&(pov||E[2]-ht(E[0],E[1])<900)){plant(E[0]+c.f[0]*350,E[1]+c.f[1]*350,pov?900:1100);if(tn){u=use("tree");const s=nor(cross(c.f,[0,0,1]));gl.uniform3fv(u.Rt,s);gl.bindTexture(gl.TEXTURE_2D,treeTex);gl.uniform1i(u.S,0);gl.bindVertexArray(tvao);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,tn)}}
  /* brekkur */
  gl.enable(gl.BLEND);gl.depthMask(false);if(sign&&!O){gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);u=use("sgn");gl.uniform1i(u.S,0);gl.bindTexture(gl.TEXTURE_2D,sign.T);gl.bindVertexArray(sign.o);gl.drawArrays(gl.TRIANGLES,0,12)}gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  const kpx=O?O.h/Hh:1/kf;u=use("rib");gl.uniform1i(u.S,0);gl.bindTexture(gl.TEXTURE_2D,TS);if(O)gl.disable(gl.DEPTH_TEST);gl.uniform1f(u.ort,O?1:0);gl.uniform1f(u.bias,1.7);const rib=(r,wm,px2,mx,cas,al,up,i0,i1)=>{gl.uniform4f(u.wd,wm,px2*kpx,mx,0);gl.uniform1f(u.casing,cas);gl.uniform1f(u.alpha,al);gl.uniform1f(u.mode,0);gl.uniform1f(u.up,up);gl.bindVertexArray(r.o);if(i0===undefined)gl.drawElements(gl.TRIANGLES,r.n,gl.UNSIGNED_INT,0);else if(r.cut[i1]>r.cut[i0])gl.drawElements(gl.TRIANGLES,r.cut[i1]-r.cut[i0],gl.UNSIGNED_INT,r.cut[i0]*4)};
  if(pov){if(RT){gl.uniform4f(u.wd,14,0,14,0);gl.uniform1f(u.alpha,1);gl.uniform1f(u.mode,1);gl.uniform1f(u.up,.05);gl.uniform1f(u.bias,.25);gl.bindVertexArray(RT.wide.o);gl.drawElements(gl.TRIANGLES,RT.wide.n,gl.UNSIGNED_INT,0)}}
  else{const dim=RT&&!c.all,far=sst(3500,17000,c.dist||9000);if(!dim)rib(ribAll,O?4:8,O?1.8:mix(2.9,1.75,far),90,.66,1,1.5);else{gl.uniform1f(u.bias,1);rib(ribAll,2,mix(1.25,.9,far),40,9,mix(.62,.42,far),1.2)}
   if(dim){gl.uniform1f(u.bias,2.4);const w=mix(5.2,4,far),ci=c.cur===undefined?-1:c.cur,k=RT.S.slice(0,Math.max(0,ci)).filter(q=>!q.lift).length,N=RT.rib.cut.length-1,on=ci>=0&&!RT.S[ci].lift?1:0;if(k)rib(RT.rib,9,w*.6,240,.68,.5,2,0,k);if(k+on<N)rib(RT.rib,12,w,240,.68,1,2,k+on,N);if(on){const a=RT.rib.cut[k],b=RT.rib.cut[k+1],m=a+Math.floor((b-a)/6*clamp(c.fr||0,0,1))*6;RT.rib.cut.push(m);const I=RT.rib.cut.length-1;rib(RT.rib,10,w*.7,240,.68,.5,2.1,k,I);rib(RT.rib,16,w*1.3,260,.70,1,2.3,I,k+1);RT.rib.cut.pop()}}}
  if(O)gl.enable(gl.DEPTH_TEST);
  /* vírar */
  u=use("air");gl.uniform2f(u.vp,W,Hh);
  const airl=(a,p,al,i,j)=>{gl.uniform1f(u.px,p);gl.uniform1f(u.alpha,al);gl.bindVertexArray(a.o);if(i===undefined)gl.drawElements(gl.TRIANGLES,a.n,gl.UNSIGNED_INT,0);else gl.drawElements(gl.TRIANGLES,a.cut[j]-a.cut[i],gl.UNSIGNED_INT,a.cut[i]*4)};
  {const low=pov||(!O&&E[2]-ht(E[0],E[1])<700),dm=RT&&!c.all&&!pov;if(low)airl(wires,dm?.6:.8,dm?.4:.9);else airl(airAll,O?1.1:.7,dm?.26:.8);if(dm&&RT.air){gl.disable(gl.DEPTH_TEST);const ci=c.cur===undefined?-1:c.cur,k=RT.S.slice(0,Math.max(0,ci)).filter(q=>q.lift).length,N=RT.air.cut.length-1,on=ci>=0&&RT.S[ci].lift?1:0;const go=(i,j,w,al)=>{if(j<=i)return;airl(RT.airD,w+1.5,al*.95,i,j);airl(RT.air,w,al,i,j)};gl.enable(gl.DEPTH_TEST);go(0,k,1.2,.35);go(k+on+1,N,1.4,.75);if(k+on<N)go(k+on,k+on+1,1.9,1);gl.disable(gl.DEPTH_TEST);if(on)go(k,k+1,2.8,1);gl.enable(gl.DEPTH_TEST)}}
  gl.depthMask(true);gl.disable(gl.BLEND);
  /* klefar */
  if(!O){const I=[[],[]];for(const l of LIFT){if(l.ty===3)continue;const m=l.p[l.p.length>>1];if(Math.hypot(m[0]-E[0],m[1]-E[1])>l.len/2+1600)continue;const ch=l.ty===2,gap=ch?46:l.ty===1?l.len*2:l.ty===4?95:85,v=ch?5:l.ty===1?9:6,cy=l.len*2,n=Math.floor(cy/gap)||1;for(let i=0;i<n;i++){let s=(i*cy/n+t*v)%cy,d=1;if(s>l.len){s=cy-s;d=-1}if(s<14||s>l.len-14)continue;const[a,b,f]=along(l.p,s),x=mix(a[0],b[0],f),y=mix(a[1],b[1],f);if(Math.hypot(x-E[0],y-E[1])>1500)continue;const q=Math.hypot(b[0]-a[0],b[1]-a[1])||1,ux=(b[0]-a[0])/q,uy=(b[1]-a[1])/q,zz=mix(a[2],b[2],f);if(pov&&d>0&&Math.hypot(x-E[0],y-E[1],zz-E[2])<70)continue;I[ch?1:0].push(x+uy*2.6*d,y-ux*2.6*d,zz,Math.atan2(uy*d,ux*d),l.ty===1?2.4:l.ty===4?1.35:1,0,0)}}
   u=use("cab");I.forEach((a,i)=>{if(!a.length)return;gl.bindBuffer(gl.ARRAY_BUFFER,cabs[i].b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.STREAM_DRAW);gl.bindVertexArray(cabs[i].o);gl.drawArraysInstanced(gl.TRIANGLES,0,cabs[i].n,a.length/7)})}
  gl.bindVertexArray(null);return tri}
 function proj(p){const m=MVP,w=m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15];if(w<=0)return null;return[(m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12])/w*W/2+W/2,Hh/2-(m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13])/w*Hh/2,w]}
 function hidden(p){const d=sub(p,Ecur),L=Math.hypot(d[0],d[1],d[2]),n=46;for(let i=1;i<n;i++){const f=1-Math.pow(1-i/n,1.6)*1;if(f*L>L-160)break;const x=Ecur[0]+d[0]*f,y=Ecur[1]+d[1]*f;if(x<X0||x>XE||y<YS||y>Y1)continue;const k=Math.round((Y1-y)/CE)*N+Math.round((x-X0)/CE);if(H[k]>Ecur[2]+d[2]*f+22)return true}return false}
 return{gl,K,RUN,LIFT,hotel:sign&&sign.p,ht,draw,proj,hidden,setRoute,where,skier,at3,resize,ctx,get W(){return W},get H(){return Hh},get DPR(){return DPR},get route(){return RT},COL,X0,XE,Y1,YS,clamp,mix,sst}}
self.Fjoll={create}})();
