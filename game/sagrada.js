/* 小游戏 · 一天建成圣家堂：144 秒 = 144 年。自己写的小渲染器，不加载任何模型和库。单位：1 = 10 米 */
(function(){
"use strict";
const G=Game,T=G.T,PI=Math.PI,TAU=PI*2,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,v)=>{v=cl((v-a)/(b-a),0,1);return v*v*(3-2*v)};
const rng=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const rgb=h=>[1,3,5].map(i=>(parseInt(h.slice(i,i+2),16)/255)**2.2);
const STONE=rgb('#d9c3a0'),WARM=rgb('#c9ad84'),PALE=rgb('#e9dcc4'),CORAL=rgb('#e08a66'),GOLD=rgb('#dca850'),BONE=rgb('#f4ecdc'),SAGE=rgb('#4f7a52'),IRON=rgb('#c08a3a'),CLAY=rgb('#bd5238');

/* ── 矩阵 ── */
const mul=(a,b)=>{const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)o[i*4+j]=a[j]*b[i*4]+a[4+j]*b[i*4+1]+a[8+j]*b[i*4+2]+a[12+j]*b[i*4+3];return o};
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],norm=a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]};
const look=(e,c)=>{const z=norm(sub(e,c)),x=norm(cross([0,1,0],z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1])};
const persp=(f,a,n,r)=>{const t=1/Math.tan(f/2);return new Float32Array([t/a,0,0,0,0,t,0,0,0,0,(r+n)/(n-r),-1,0,0,2*r*n/(n-r),0])};
const ortho=(s,n,f)=>new Float32Array([1/s,0,0,0,0,1/s,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1]);
const model=(x,y,z,sx=1,sy=1,sz=1,ry=0)=>{const c=Math.cos(ry),s=Math.sin(ry);return new Float32Array([c*sx,0,-s*sx,0,0,sy,0,0,s*sz,0,c*sz,0,x,y,z,1])};

/* ── 几何：位置 3、法线 3、颜色 3、贴面坐标 2、材质 1 ── */
const tri=(o,a,b,c,k,m=0,ua=[0,0],ub=[0,0],uc=[0,0],n)=>{n=n||norm(cross(sub(b,a),sub(c,a)));for(const[p,u]of[[a,ua],[b,ub],[c,uc]])o.push(...p,...(n.length===3&&typeof n[0]==='number'?n:n),...k,...u,m)};
const quad=(o,a,b,c,d,k,m=0,u0=0,u1=1,v0=0,v1=1)=>{tri(o,a,b,c,k,m,[u0,v0],[u1,v0],[u1,v1]);tri(o,a,c,d,k,m,[u0,v0],[u1,v1],[u0,v1])};
function box(o,x0,y0,z0,x1,y1,z1,k,m=0){const p=(x,y,z)=>[x?x1:x0,y?y1:y0,z?z1:z0];
 quad(o,p(0,0,1),p(1,0,1),p(1,1,1),p(0,1,1),k,m,x0,x1,y0,y1);quad(o,p(1,0,0),p(0,0,0),p(0,1,0),p(1,1,0),k,m,x0,x1,y0,y1);
 quad(o,p(1,0,1),p(1,0,0),p(1,1,0),p(1,1,1),k,m,z0,z1,y0,y1);quad(o,p(0,0,0),p(0,0,1),p(0,1,1),p(0,1,0),k,m,z0,z1,y0,y1);quad(o,p(0,1,1),p(1,1,1),p(1,1,0),p(0,1,0),k,0)}
/* 一圈圈转出来的塔身：pts=[高,半径,颜色,材质] */
function lathe(o,cx,cz,pts,seg=20,flute=0,a0=0,a1=TAU){const P=(p,i)=>{const a=a0+(a1-a0)*i/seg,r=p[1]*(1+flute*Math.cos(a*8));return[cx+Math.cos(a)*r,p[0],cz+Math.sin(a)*r]};
 for(let j=0;j<pts.length-1;j++){const p=pts[j],q=pts[j+1],sl=(p[1]-q[1])/Math.max(.001,q[0]-p[0]),k=q[2]||p[2],m=q[3]||0;
  for(let i=0;i<seg;i++){const a=P(p,i),b=P(p,i+1),c=P(q,i+1),d=P(q,i),N=t=>{const z=a0+(a1-a0)*t/seg;return norm([Math.cos(z),sl,Math.sin(z)])},n0=N(i),n1=N(i+1),u0=i/seg,u1=(i+1)/seg;
   const v=(w,n,u,y)=>o.push(...w,...n,...k,u,y,m);v(a,n0,u0,p[0]);v(d,n0,u0,q[0]);v(c,n1,u1,q[0]);v(a,n0,u0,p[0]);v(c,n1,u1,q[0]);v(b,n1,u1,p[0])}}}
const ball=(o,x,y,z,r,k,m=0,s=8)=>lathe(o,x,z,Array.from({length:s+1},(_,i)=>{const a=-PI/2+PI*i/s;return[y+Math.sin(a)*r,Math.cos(a)*r,k,m]}),s*2);
function rod(o,a,b,r0,r1,k,m=0,s=7){const d=norm(sub(b,a)),x=norm(cross(Math.abs(d[1])>.9?[1,0,0]:[0,1,0],d)),y=cross(d,x),R=(c,r,i)=>{const t=i/s*TAU;return[0,1,2].map(j=>c[j]+(x[j]*Math.cos(t)+y[j]*Math.sin(t))*r)};for(let i=0;i<s;i++)quad(o,R(a,r0,i),R(a,r0,i+1),R(b,r1,i+1),R(b,r1,i),k,m)}
/* 尖山墙：两片斜坡加前后三角 */
function gable(o,x0,x1,y0,y1,z0,z1,k,m=0){const c=(z0+z1)/2;quad(o,[x0,y0,z1],[x1,y0,z1],[x1,y1,c],[x0,y1,c],k);quad(o,[x1,y0,z0],[x0,y0,z0],[x0,y1,c],[x1,y1,c],k);tri(o,[x1,y0,z1],[x1,y0,z0],[x1,y1,c],k,m,[z1,y0],[z0,y0],[c,y1]);tri(o,[x0,y0,z0],[x0,y0,z1],[x0,y1,c],k,m,[z0,y0],[z1,y0],[c,y1])}
/* 使徒塔：下粗上细，开满百叶窗，顶上是彩瓷尖 */
function apostle(x,z,H,R){const o=[],p=[],B=H*.82;for(let i=0;i<=26;i++){const y=B*i/26;p.push([y,R*(1-.7*Math.pow(y/B,2.1)),i<7?WARM:STONE,y>H*.24?1:0])}lathe(o,x,z,p,20,.035);
 const r=R*.3,h=H-B,q=[[B,r*1.25,PALE,0]];[[.1,1.5,CORAL],[.2,.8,GOLD],[.34,1.05,CORAL],[.44,.6,BONE],[.6,.72,GOLD],[.7,.5,CORAL],[.78,.4,BONE]].forEach(([t,w,k])=>q.push([B+h*t,r*w,k,3]));lathe(o,x,z,q,12);
 ball(o,x,B+h*.86,z,r*.95,BONE,3,5);for(let i=0;i<8;i++){const a=i*TAU/8;ball(o,x+Math.cos(a)*r*.95,B+h*(.86+.07*Math.sin(a*2)),z+Math.sin(a)*r*.95,r*.3,GOLD,3,3)}rod(o,[x,B+h*.9,z],[x,H,z],r*.22,r*.08,BONE);return o}
/* 中央几座：更高，三角窗，白色的肩 */
function central(x,z,H,R,y0,top){const o=[],p=[],B=H*.88;for(let i=0;i<=24;i++){const y=mix(y0-1,B,i/24);p.push([y,R*(1-.66*Math.pow((y-y0+1)/(B-y0+1),1.7)),i%8===0?PALE:STONE,i>3?6:0])}lathe(o,x,z,p,16,.05);
 const r=R*.34;lathe(o,x,z,[[B,r*1.3,PALE],[B+.12,r*1.5,PALE],[B+.2,r*.95,BONE],[H-(top==='jesus'?1.7:.55),r*.5,BONE]],12);
 for(let i=0;i<8;i++){const a=i*TAU/8+.2,q=R*.62;rod(o,[x+Math.cos(a)*q,y0-.4,z+Math.sin(a)*q],[x+Math.cos(a)*r*1.1,B,z+Math.sin(a)*r*1.1],R*.085,R*.04,PALE)}
 if(top==='star'){const c=H-.28;ball(o,x,c,z,.2,BONE,4,5);for(let i=0;i<12;i++){const a=i*TAU/12,e=i%2?.5:-.5,d=[Math.cos(a)*Math.cos(e),Math.sin(e),Math.sin(a)*Math.cos(e)];rod(o,[x,c,z],[x+d[0]*.55,c+d[1]*.55,z+d[2]*.55],.13,.005,BONE,4,4)}}
 else if(top==='jesus'){const c=H-.75,b=.17;for(const[a,d]of[[[0,-.95,0],[0,.75,0]],[[-.65,0,0],[.65,0,0]],[[0,0,-.65],[0,0,.65]]]){const u=a.map((v,i)=>v+[x,c,z][i]),w=d.map((v,i)=>v+[x,c,z][i]);rod(o,u,[x,c,z],b*1.35,b*.8,BONE,4,8);rod(o,[x,c,z],w,b*.8,b*1.35,BONE,4,8)}}
 else{const c=H-.4;ball(o,x,c,z,.16,BONE,4,4);for(const s of[-1,1]){tri(o,[x,c-.1,z],[x+s*.36,c+.3,z-.08],[x+s*.16,c-.2,z],BONE,4);tri(o,[x,c-.1,z],[x+s*.16,c-.2,z],[x+s*.36,c+.3,z-.08],BONE,4)}}return o}
function apse(){const o=[],a0=PI*.98,a1=TAU*1.01;lathe(o,0,-2.6,[[0,2.1,WARM,0],[.5,2.1,WARM,2],[2.6,2.05,STONE,2],[4.4,2,STONE,2],[4.55,2.12,PALE],[5.3,1.25,WARM],[5.9,.3,WARM]],18,0,a0,a1);
 for(let i=0;i<=7;i++){const a=mix(PI,TAU,i/7),x=Math.cos(a)*2.16,z=-2.6+Math.sin(a)*2.16;lathe(o,x,z,[[0,.2,WARM],[4.2,.15,STONE],[4.5,.2,PALE],[5.6+.5*(i%2),.02,PALE]],8);ball(o,x,5.65+.5*(i%2),z,.08,SAGE,0,3)}return o}
function nave(){const o=[];box(o,-2.1,0,.2,2.1,4.2,5.4,STONE,2);box(o,-1.2,4.2,-2.6,1.2,5.6,5.2,STONE,2);box(o,-3.2,0,-1.55,3.2,4.6,1.55,STONE,2);box(o,-2.6,4.6,-1.1,2.6,5.5,1.1,STONE,2);
 for(let i=0;i<5;i++){const z=.85+i*.98;for(const s of[-1,1]){gable(o,s<0?-2.12:1.5,s<0?-1.5:2.12,4.2,4.95,z-.45,z+.45,PALE,0);lathe(o,s*2.16,z+.49,[[0,.16,WARM],[4.4,.11,STONE],[5.1,.015,PALE]],7);ball(o,s*2.0,5.02,z,.1,[CORAL,GOLD,SAGE,CORAL,GOLD][i],3,3)}lathe(o,0,z,[[5.5,1.1,WARM],[6.15,.5,WARM],[6.6,.04,PALE]],4)}
 box(o,-2.15,0,5.2,2.15,4.9,5.5,WARM,0);for(const x of[-1.5,-.5,.5,1.5])rod(o,[x,0,5.75],[x*.9,4.6,5.45],.15,.1,STONE);return o}
/* 诞生立面：三道尖拱，中间一棵绿柏树 */
function porchN(){const o=[],X=3.2;box(o,3.1,0,-2.1,3.55,3.4,2.1,WARM,0);const r=rng(5);for(const[z,w,h]of[[0,.82,5.2],[-1.35,.62,3.9],[1.35,.62,3.9]]){for(const s of[1,0]){const W=w*(s?1:.72),H=h*(s?1:.86),x=X+(s?.45:.62);for(let i=0;i<9;i++){const t=i/9,u=(i+1)/9,f=q=>W*(1-q)*(1+.35*Math.sin(q*PI));for(const d of[-1,1])rod(o,[x,H*t*.97,z+d*f(t)],[x,H*u*.97,z+d*f(u)],.13,.11,s?STONE:PALE)}}
  for(let i=0;i<46;i++){const y=h*(.3+.62*r()),q=w*(1-y/h)*1.1*(r()*2-1);ball(o,X+.5+r()*.14,y,z+q,.05+.06*r(),r()<.3?PALE:STONE,0,3)}quad(o,[X+.37,0,z+w*.5],[X+.37,0,z-w*.5],[X+.37,h*.42,z-w*.18],[X+.37,h*.42,z+w*.18],rgb('#2a1d18'))}
 lathe(o,X+.4,0,[[4.7,.1,WARM],[4.9,.3,SAGE],[5.5,.2,SAGE],[6.1,.02,SAGE]],9);return o}
/* 受难立面：几根斜撑着的骨头一样的柱子 */
function porchP(){const o=[];box(o,-3.5,0,-2,-3.1,3.6,2,STONE,0);for(const z of[-1.9,-1.1,-.4,.4,1.1,1.9])rod(o,[-4.5,0,z*1.18],[-3.6,3.3,z*.72],.17,.11,PALE);quad(o,[-4.15,3.0,-1.9],[-4.15,3.0,1.9],[-3.4,4.2,0],[-3.4,4.2,0],PALE);quad(o,[-4.15,3.0,1.9],[-4.15,3.0,-1.9],[-3.4,4.2,0],[-3.4,4.2,0],PALE);for(let i=0;i<9;i++){const z=-1.4+i*.35;rod(o,[-3.75,3.75-Math.abs(z)*.5,z],[-3.55,4.7-Math.abs(z)*.6,z],.05,.05,STONE)}for(const z of[-.95,0,.95])quad(o,[-3.52,0,z-.3],[-3.52,0,z+.3],[-3.52,2.1,z+.22],[-3.52,2.1,z-.22],rgb('#2a1d18'));return o}

/* 按历史的先后盖：名字、网格、起止高度、分几段、镜头从哪边看 */
const PARTS=[];
const part=(n,x,z,y0,y1,k,az,geo,r,extra)=>PARTS.push({n,x,z,y0,y1,k,az,geo,r,extra});
part(['后殿','The apse'],0,-3,0,6,3,-1.05,apse,2.1);
part(['巴拿巴塔','Tower of Barnabas'],3.35,-1.62,0,9.85,5,-.2,()=>apostle(3.35,-1.62,9.85,.5),.5,porchN);
part(['西满塔','Tower of Simon'],3.35,-.56,0,10.7,4,-.1,()=>apostle(3.35,-.56,10.7,.52),.5);
part(['达太塔','Tower of Jude'],3.35,.56,0,10.7,4,.1,()=>apostle(3.35,.56,10.7,.52),.5);
part(['玛弟亚塔','Tower of Matthias'],3.35,1.62,0,9.85,4,.2,()=>apostle(3.35,1.62,9.85,.5),.5);
part(['雅各伯塔','Tower of James'],-3.35,1.62,0,10.2,4,PI-.2,()=>apostle(-3.35,1.62,10.2,.5),.5,porchP);
part(['巴多禄茂塔','Tower of Bartholomew'],-3.35,.56,0,11.2,4,PI-.1,()=>apostle(-3.35,.56,11.2,.52),.5);
part(['多默塔','Tower of Thomas'],-3.35,-.56,0,11.2,4,PI+.1,()=>apostle(-3.35,-.56,11.2,.52),.5);
part(['斐理伯塔','Tower of Philip'],-3.35,-1.62,0,10.2,4,PI+.2,()=>apostle(-3.35,-1.62,10.2,.5),.5);
part(['中殿','The nave'],0,2.6,0,6.7,4,.95,nave,2.1);
part(['圣母塔','Tower of the Virgin Mary'],0,-2.55,5,13.8,5,-.75,()=>central(0,-2.55,13.8,.85,5,'star'),.8);
part(['路加塔','Tower of Luke'],-1.3,-1.1,5,13.5,4,.45,()=>central(-1.3,-1.1,13.5,.66,5,'wing'),.6);
part(['马尔谷塔','Tower of Mark'],-1.3,1.1,5,13.5,4,.5,()=>central(-1.3,1.1,13.5,.66,5,'wing'),.6);
part(['若望塔','Tower of John'],1.3,-1.1,5,13.5,4,.55,()=>central(1.3,-1.1,13.5,.66,5,'wing'),.6);
part(['玛窦塔','Tower of Matthew'],1.3,1.1,5,13.5,4,.6,()=>central(1.3,1.1,13.5,.66,5,'wing'),.6);
part(['耶稣塔','Tower of Jesus Christ'],0,0,5,17.25,8,.7,()=>central(0,0,17.25,1.12,5,'jesus'),1);
const TOTAL=PARTS.reduce((a,p)=>a+p.k,0);
/* 到了哪一年会发生什么 */
const EV=[[1883,'1883 年，31 岁的高迪接手','1883. Gaudí takes over, aged 31'],[1926,'1926 年，高迪离世。工地静了一会儿','1926. Gaudí dies. The site falls silent','hush',2.4],[1936,'1936 年，图纸被毁。金圈看不见了，凭手感','1936. The plans are destroyed. No guide, trust your hand','blind',9],[1945,'图纸一点点拼回来了','The plans are pieced back together'],[1990,'九十年代，电脑来帮忙，吊车稳了一点','The 1990s. Computers help. The crane steadies','calm'],[2020,'2020 年，疫情停工','2020. Work stops for the pandemic','stop',2],[2024,'天黑了，最后两年','Night falls. Two years left']];

/* ── 着色 ── */
const NOISE=`float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}`;
const SKY=`uniform vec3 uSun;uniform float uNight;vec3 sky(vec3 d){float y=max(d.y,0.),e=uSun.y,lo=1.-smoothstep(.05,.5,e),s=max(dot(d,uSun),0.);
 vec3 zen=mix(vec3(.035,.105,.27),vec3(.055,.085,.20),lo),hor=mix(vec3(.30,.42,.55),vec3(.78,.42,.21),lo*(.30+.70*pow(s,1.5)));vec3 c=mix(hor,zen,pow(y,.42));
 c+=vec3(1.,.62,.32)*pow(s,7.)*.34*lo+vec3(1.,.85,.6)*pow(s,420.)*2.;vec3 n=mix(vec3(.030,.045,.095),vec3(.006,.011,.032),pow(y,.5));n+=vec3(.16,.075,.03)*exp(-y*9.)*.7;return mix(c,n,uNight);}`;
const VS=`#version 300 es
precision highp float;layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec3 aC;layout(location=3)in vec3 aU;layout(location=4)in vec4 iA;layout(location=5)in vec4 iB;
uniform mat4 uVP,uM,uL;uniform float uYear,uInst,uFlip;out vec3 vP,vN,vC,vU;out vec4 vS;out float vY,vR;
void main(){vec3 p=aP,n=aN;vC=aC;vU=aU;vR=0.;if(uInst>.5){float g=uInst>1.5?1.:smoothstep(0.,6.,uYear-iB.w);p=vec3(iA.x+aP.x*iB.x,aP.y*iB.y*g+iA.y,iA.z+aP.z*iB.z);vR=iA.w;vU=vec3(dot(abs(n.xzx),p.zxz*vec3(1,1,0)),p.y,uInst>1.5?0.:5.);if(g<=.001)p.y=-5.;}
 vY=p.y;vec4 w=uM*vec4(p,1.);vN=mat3(uM)*n;vP=w.xyz;vS=uL*w;if(uFlip>.5)w.y=-w.y;gl_Position=uVP*w;}`;
const FS=`#version 300 es
precision highp float;precision highp sampler2DShadow;in vec3 vP,vN,vC,vU;in vec4 vS;in float vY,vR;uniform vec3 uEye;uniform float uTop,uBot,uGlow,uA,uT,uFlip;uniform sampler2DShadow uSh;out vec4 o;
${NOISE}${SKY}
float shade(vec3 n){vec3 q=vS.xyz/vS.w*.5+.5;if(q.x<.01||q.x>.99||q.y<.01||q.y>.99||q.z>1.)return 1.;float s=0.;q.z-=.0022+.004*(1.-abs(dot(n,uSun)));for(int i=0;i<4;i++)s+=texture(uSh,q+vec3(float(i&1)-.5,float(i>>1)-.5,0.)*.0011);return s*.25;}
void main(){if(vY>uTop||vY<uBot)discard;vec3 n=normalize(vN),V=uEye-vec3(vP.x,uFlip>.5?-vP.y:vP.y,vP.z);float back=gl_FrontFacing?0.:1.;if(uFlip>.5)back=1.-back;vec3 k=vC,em=vec3(0);float m=floor(vU.z+.5),D=length(V);if(m==7.){o=vec4(vC*1.1,uA);o.rgb=pow(o.rgb,vec3(1./2.2));return;}
 k*=.80+.36*ns(vU.xy*vec2(m==1.||m==6.?60.:9.,9.));if(m==0.||m==2.){float y=vP.y*3.4,w=fwidth(y);k*=1.-.22*smoothstep(.07+w,.0,abs(fract(y)-.5))*(1.-smoothstep(.2,.7,w));}
 if(m==1.){vec2 q=vec2(vU.x*10.,vU.y*3.6+sin(floor(vU.x*10.)*2.)*.3);vec2 f=fract(q);float w=fwidth(q.y),a=smoothstep(.2,.26,f.x)*smoothstep(.8,.74,f.x)*smoothstep(.1,.1+w,f.y)*smoothstep(.66,.66-w,f.y);a=mix(a,.34,smoothstep(.35,.9,w));k*=mix(1.,.16,a);em+=vec3(1.,.55,.22)*a*uNight*.55;k*=1.-.25*smoothstep(.12,.0,abs(f.x-.0));}
 else if(m==6.){vec2 q=vec2(vU.x*8.,vU.y*1.35);vec2 f=fract(q);float t=mod(floor(q.y),2.)<.5?f.y:1.-f.y,a=smoothstep(.04,.07,(.36*t)-abs(f.x-.5))*smoothstep(.06,.1,f.y)*smoothstep(.94,.9,f.y);k*=mix(1.,.14,a);em+=vec3(1.,.72,.36)*a*uNight*1.1;}
 else if(m==2.){vec2 q=vec2(vU.x*(abs(vU.x)<=1.001&&abs(n.y)<.2?9.:1.02),vU.y*.62);if(abs(n.x)>.9||abs(n.z)>.9)q.x=vU.x*1.02;vec2 f=fract(q)-vec2(.5,.45),i=floor(q);float r=length(f*vec2(2.6,1.5))-.62,a=smoothstep(.04,-.02,r),l=smoothstep(.02,.06,abs(fract(f.x*9.)-.5)-.02)*smoothstep(.0,.08,abs(fract(f.y*8.)-.5));vec3 g=mix(vec3(.85,.30,.12),vec3(.10,.38,.62),smoothstep(-2.,3.,vP.x+h1(i)*2.-1.));g=mix(g,vec3(.95,.72,.25),h1(floor(f*9.)+i*7.)*.55);g=mix(g,vec3(.15,.55,.3),step(.82,h1(floor(f*9.)+i*3.)));k=mix(k,g*.16,a);em+=g*a*l*(.10+uNight*1.25+(1.-uNight)*.5*(1.-smoothstep(.1,.45,uSun.y)));k*=1.-.35*smoothstep(.12,.04,abs(r-.04));}
 else if(m==3.){vec2 i=floor(vec2(vU.x*18.,vP.y*13.));k*=.72+.6*h1(i);}
 else if(m==4.){k=vC*.92;em+=vec3(1.,.90,.74)*uNight*1.5*uGlow*(.45+.55*max(dot(n,normalize(V)),0.));}
 else if(m==5.){float r=step(.5,n.y);vec3 b=mix(vec3(.60,.49,.36),vec3(.72,.62,.50),fract(vR*7.3));b=mix(b,vec3(.56,.36,.27),step(.8,fract(vR*3.7)));vec3 tp=mix(vec3(.42,.20,.12),vec3(.42,.36,.30),step(.45,fract(vR*11.1)));vec2 q=vU.xy*vec2(2.6,3.1),f=fract(q);float fw=max(fwidth(q.x),fwidth(q.y)),a=step(.28,f.x)*step(f.x,.72)*step(.2,f.y)*step(f.y,.8);a=mix(a,.26,smoothstep(.25,.8,fw));k=mix(b*mix(1.,.28,a),tp,r);float on=step(.66,h1(floor(q)+vR*91.));em+=(1.-r)*a*on*vec3(1.,.62,.28)*uNight*1.1*(1.-smoothstep(40.,95.,D));k*=mix(.55,1.,smoothstep(0.,1.2,vP.y));}
 if(back>.5){n=-n;k*=.4;}
 float nl=max(dot(n,uSun),0.),lo=1.-smoothstep(.02,.42,uSun.y);vec3 sun=mix(vec3(1.62,1.42,1.12),vec3(1.95,.86,.36),lo)*smoothstep(-.06,.08,uSun.y);float sh=shade(n);
 vec3 amb=mix(mix(vec3(.17,.135,.10),vec3(.20,.255,.34),n.y*.5+.5),vec3(.050,.065,.115),uNight);vec3 c=k*(sun*nl*sh+amb*(.5+.5*smoothstep(-.4,1.6,vP.y)));
 /* 夜里从地面往上打的暖光，只打在教堂上 */
 if(m!=5.&&uGlow>0.){float w=max(dot(n,normalize(vec3(.75,-.35,.5))),0.)+.55*max(dot(n,normalize(vec3(-.7,-.3,-.6))),0.)+.12;c+=k*vec3(1.5,.74,.28)*uNight*uGlow*w*(.22+1.2*exp(-abs(vP.y-.4)*.15)+.55*smoothstep(9.,15.,vP.y));}
 c+=em;float fo=1.-exp(-pow(D*.0085,1.8));vec3 d=normalize(-V);c=mix(c,sky(normalize(vec3(d.x,.006,d.z))),fo);
 c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);o=vec4(pow(c,vec3(1./2.2)),uA);}`;
const GS=`#version 300 es
precision highp float;precision highp sampler2DShadow;in vec3 vP;in vec4 vS;uniform vec3 uEye;uniform float uYear,uT,uRefl;uniform sampler2DShadow uSh;out vec4 o;
${NOISE}${SKY}
void main(){vec2 p=vP.xz;float D=length(uEye-vP);vec2 q=abs(p-vec2(11.3,0.))-vec2(3.1,2.9);float pool=length(max(q,0.))-.5;vec2 c0=mod(p+6.65,13.3)-6.65,id=floor((p+6.65)/13.3);float st=step(5.65,max(abs(c0.x),abs(c0.y))),city=smoothstep(0.,1.,(uYear-1890.-length(id)*9.)/12.);
 vec3 f=mix(vec3(.20,.22,.10),vec3(.34,.27,.14),ns(id*3.+2.));f*=.75+.5*ns(p*.8);f*=.82+.22*step(.5,fract((h1(id)>.5?p.x:p.y)*1.4));vec3 k=mix(f,mix(vec3(.36,.31,.25),vec3(.15,.15,.155),st),city);if(max(abs(p.x),abs(p.y))<5.65)k=mix(vec3(.46,.37,.25),vec3(.48,.43,.36),city)*(.8+.35*ns(p*2.6));if(id.x==1.&&id.y==0.&&st<.5)k=mix(f,vec3(.15,.20,.09)*(.7+.6*ns(p*3.)),city);
 float w=city*smoothstep(1930.,1934.,uYear+uRefl*99.);bool wet=pool<0.&&w>.5;if(wet&&uRefl>.5)discard;
 vec3 qs=vS.xyz/vS.w*.5+.5;float s=1.;if(qs.x>.01&&qs.x<.99&&qs.y>.01&&qs.y<.99&&qs.z<1.){s=0.;for(int i=0;i<4;i++)s+=texture(uSh,vec3(qs.xy+vec2(float(i&1)-.5,float(i>>1)-.5)*.0014,qs.z-.002));s*=.25;}
 float lo=1.-smoothstep(.02,.42,uSun.y);vec3 sun=mix(vec3(1.62,1.42,1.12),vec3(1.95,.86,.36),lo)*smoothstep(-.06,.08,uSun.y);vec3 c=k*(sun*max(uSun.y,0.)*s+mix(vec3(.20,.25,.32),vec3(.030,.038,.075),uNight));
 c+=k*vec3(1.3,.7,.3)*uNight*1.1*exp(-max(length(p)-5.,0.)*.32);c+=vec3(1.,.6,.25)*uNight*city*st*.035;if(wet)c=sky(normalize(vec3((vP-uEye).xz,abs(uEye.y)+3.).xzy))*.6;if(pool>0.&&pool<.16&&w>.5)c=vec3(.5,.46,.4)*(sun*max(uSun.y,0.)+.12+.2*(1.-uNight));
 float fo=1.-exp(-pow(D*.0085,1.8));vec3 d=normalize(vP-uEye);c=mix(c,sky(normalize(vec3(d.x,.006,d.z))),fo);c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);o=vec4(pow(c,vec3(1./2.2)),1.);}`;
const QV=`#version 300 es
in vec2 aP;out vec2 q;void main(){q=aP;gl_Position=vec4(aP,.9999,1.);}`;
const QF=`#version 300 es
precision highp float;in vec2 q;uniform vec3 uX,uY,uZ;uniform float uT;out vec4 o;${NOISE}${SKY}
void main(){vec3 d=normalize(uZ+uX*q.x+uY*q.y);vec3 c=sky(d);if(d.y>.02){vec2 p=d.xz/(d.y+.18)*vec2(1.1,2.6)+uT*.012;float f=ns(p)*.55+ns(p*2.3+4.)*.3+ns(p*5.1)*.15;f=smoothstep(.5,.85,f)*smoothstep(.02,.2,d.y);float lo=1.-smoothstep(.05,.5,uSun.y);c=mix(c,mix(mix(vec3(.95),vec3(1.,.66,.48),lo),vec3(.03,.035,.06),uNight),f*.5);vec2 g=floor(d.xz/(d.y+.4)*150.);c+=step(.9965,h1(g))*uNight*(1.-f)*(.4+.6*h1(g+3.))*smoothstep(.08,.3,d.y);}
 c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);o=vec4(pow(c,vec3(1./2.2)),1.);}`;
const WF=`#version 300 es
precision highp float;in vec3 vP;uniform vec3 uEye;uniform float uT;out vec4 o;${NOISE}void main(){float r=ns(vP.xz*vec2(3.,14.)+uT*.5);o=vec4(.015,.03,.06,.34+.22*r);}`;
const SV=`#version 300 es
precision highp float;layout(location=0)in vec3 aP;uniform mat4 uL,uM;out float y;void main(){y=aP.y;gl_Position=uL*uM*vec4(aP,1.);}`;
const SF=`#version 300 es
precision mediump float;in float y;uniform float uTop,uBot;out vec4 o;void main(){if(y>uTop||y<uBot)discard;o=vec4(1);}`;
const PV=`#version 300 es
precision highp float;in vec4 aP;uniform mat4 uVP;uniform float uS;out float a;void main(){a=aP.w;gl_Position=uVP*vec4(aP.xyz,1.);gl_PointSize=uS*(1.6-a)/gl_Position.w;}`;
const PF=`#version 300 es
precision mediump float;in float a;uniform vec3 uK;out vec4 o;void main(){float d=length(gl_PointCoord-.5);o=vec4(uK,smoothstep(.5,.1,d)*a*.55);}`;

let gl=null,cv,P={},M={},pmesh=[],city,trees,sh,W=0,H=0,dpr=1,raf=0,last=0,el,ro=null,q2,pb;
function prog(v,f){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));gl.attachShader(p,x)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const k=gl.getActiveUniform(p,i).name;u[k]=gl.getUniformLocation(p,k)}return{p,u}}
function mesh(a,inst){const v=gl.createVertexArray();gl.bindVertexArray(v);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.STATIC_DRAW);[[0,0],[1,12],[2,24],[3,36]].forEach(([i,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,48,o)});
 if(inst){const c=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,c);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(inst),gl.STATIC_DRAW);for(const[i,o]of[[4,0],[5,16]]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,o);gl.vertexAttribDivisor(i,1)}}gl.bindVertexArray(null);return{v,n:a.length/12,i:inst?inst.length/8:0}}
function setup(){P={m:prog(VS,FS),g:prog(VS,GS),w:prog(VS,WF),s:prog(QV,QF),d:prog(SV,SF),p:prog(PV,PF)};
 pmesh=PARTS.map(p=>({a:mesh(p.geo()),b:p.extra?mesh(p.extra()):null}));
 const b=[];box(b,-.5,0,-.5,.5,1,.5,IRON);M.box=mesh(b);const g=[];quad(g,[-420,0,420],[420,0,420],[420,0,-420],[-420,0,-420],STONE);M.ground=mesh(g);const w=[];quad(w,[7.6,.004,3.5],[15,.004,3.5],[15,.004,-3.5],[7.6,.004,-3.5],STONE);M.water=mesh(w);
 const r=[];for(let i=0;i<40;i++){const a=i/40*TAU,c=(i+1)/40*TAU,k=(t,q)=>[Math.cos(t)*q,0,Math.sin(t)*q];quad(r,k(a,1),k(c,1),k(c,.88),k(a,.88),GOLD,7)}M.ring=mesh(r);
 /* 街区：每块一圈楼，中间空着；东边是有水池的公园，西边也是公园 */
 const R=rng(9),I=[],Z=[];for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++){if(!i&&!j)continue;const cx=i*13.3,cz=j*13.3,park=j===0&&Math.abs(i)===1,yr=1892+Math.hypot(i,j)*7+R()*38;if(!park){const L=5.4;for(let s=0;s<4;s++)for(let k=0;k<3;k++){const u=-L+1.4+(k+.5)*(2*L-2.8)/3,h=1.55+R()*.95,w=(2*L-2.8)/3,v=L-.75;const[x,z,sx,sz]=s===0?[u,v,w,1.5]:s===1?[u,-v,w,1.5]:s===2?[v,u,1.5,w]:[-v,u,1.5,w];I.push(cx+x,0,cz+z,R(),sx*.995,h,sz*.995,yr+R()*10)}}
  const nT=park?26:Math.hypot(i,j)<4?5:0;for(let k=0;k<nT;k++){let x,z,n=0;do{x=(R()*2-1)*5.4;z=(R()*2-1)*5.4}while(n++<9&&park&&i===1&&Math.abs(z)<4.1);if(!park){x=(R()<.5?-1:1)*6.1;z=(R()*2-1)*5.5}const s=.55+R()*.6;Z.push(cx+x,0,cz+z,R(),s,s*1.5,s,1900)}}
 const bx=[];box(bx,-.5,0,-.5,.5,1,.5,STONE,5);city=mesh(bx,I);const tr=[];lathe(tr,0,0,[[0,.09,rgb('#4a3626')],[.35,.07,rgb('#4a3626')],[.36,.5,rgb('#3c5230')],[.7,.62,rgb('#4c6638')],[1,.3,rgb('#5a7442')],[1.1,.02,rgb('#5a7442')]],7);trees=mesh(tr,Z);
 q2=gl.createVertexArray();gl.bindVertexArray(q2);const qb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,qb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(P.s.p,'aP');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
 pb={v:gl.createVertexArray(),b:gl.createBuffer()};gl.bindVertexArray(pb.v);gl.bindBuffer(gl.ARRAY_BUFFER,pb.b);const pl=gl.getAttribLocation(P.p.p,'aP');gl.enableVertexAttribArray(pl);gl.vertexAttribPointer(pl,4,gl.FLOAT,false,0,0);gl.bindVertexArray(null);
 const N=1536;sh={N,t:gl.createTexture(),f:gl.createFramebuffer()};gl.bindTexture(gl.TEXTURE_2D,sh.t);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,N,N,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.bindFramebuffer(gl.FRAMEBUFFER,sh.f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,sh.t,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}

/* ── 玩法 ── */
let S;const YEARS=144;
const fresh=()=>({ph:'title',t:0,year:2012,pi:0,seg:0,done:0,built:PARTS.map(()=>1),shown:PARTS.map(()=>1),ang:0,hook:'wait',hw:0,drop:null,combo:0,best:0,perf:0,miss:0,run:false,ev:0,fx:{},cam:{az:.06,el:0,d:18.2,y:6.9,x:0,z:.3,f:1.5},clock:0,parts:[],gone:[],pop:0,end:0});
const top=(p,f)=>p.y0+(p.y1-p.y0)*f;
const segs=(p,s)=>s/p.k;
function begin(){S=fresh();S.ph='play';S.year=1882;S.built.fill(0);S.shown.fill(0);S.hook='swing';S.ang=-1.2;S.coach=1;aim(1);hud();G.audio();G.ev&&G.ev('sagrada_start');say(T('石头晃到金圈正上方，点一下','Tap when the stone is right above the gold ring'))}
const cur=()=>PARTS[S.pi];
function aim(now){const p=cur(),h=top(p,segs(p,S.seg)),L=(p.y1-p.y0)/p.k,wide=S.pi===0||S.pi===9;S.goal={az:p.az,el:wide?.34:.25,d:(wide?15.5:9.6+L*1.45)*Math.max(1,.5/(W/H||1)),y:h+(wide?.9:.3+L*.34),x:p.x,z:p.z,f:.72};if(now)Object.assign(S.cam,S.goal)}
const amp=()=>cl(1.7+S.done*.011,1.7,2.4);const omega=()=>{let w=2.05+S.done*.0185;if(S.year>=1990)w*=.86;if(S.fx.blind>0)w*=.9;return w*(S.pi===15&&S.seg===7?1.12:1)};
const sway=()=>Math.sin(S.ang)*amp();
const LIM=[.22,.62];
function tap(){if(S.ph==='play'&&S.hook==='swing'&&!(S.fx.stop>0)&&!(S.fx.hush>0)&&S.hw<=0){S.drop={x:sway(),h:1.5,v:0};S.hook='fall';G.tone(220,.12,.07,'triangle')}}
function land(){const p=cur(),x=S.drop.x,e=Math.abs(x),h=top(p,segs(p,S.seg));S.drop=null;
 if(e>LIM[1]){S.gone.push({pi:S.pi,a:h,b:top(p,segs(p,S.seg+1)),x,y:0,v:1.2*Math.sign(x),vy:0,t:0});S.hook='wait';S.hw=1.1;S.combo=0;S.miss++;G.noise(.3,.2,260);G.tone(110,.4,.13,'triangle');flash(T('没接住','Missed'),0);try{navigator.vibrate&&navigator.vibrate(35)}catch(_){}return}
 const good=e<=LIM[0];let add=1;if(good){S.combo++;S.perf++;S.best=Math.max(S.best,S.combo);if(S.combo%5===0)add=2;G.note(Math.min(10,S.combo));G.tone(98,.22,.16,'sine')}else{S.combo=0;G.tone(130,.2,.15,'sine');G.noise(.07,.1,500)}
 dust(p,h,good?16:24);let left=add;S.hook='wait';S.hw=.42;S.settle={x,t:.16};
 while(left-->0&&S.pi<PARTS.length){const q=cur();S.seg++;S.done++;S.built[S.pi]=S.seg/q.k;if(S.seg>=q.k){if(S.pi<9||S.pi>9)star(q);else{G.tone(392,.8,.09,'sine');G.tone(587,.9,.08,'sine',.12);G.tone(784,1.1,.07,'sine',.24)}S.pi++;S.seg=0;S.hw=Math.max(S.hw,1);if(S.pi<PARTS.length)left=0;else break}}
 flash(add>1?T('连准五次，多起一层','Five in a row, double height'):good?T('正中','Perfect'):T('放稳了','Placed'),good?1:2);
 if(!S.run){S.run=true;if(S.coach)say('')}S.coach=0;if(S.pi>=PARTS.length)return finish(true);aim();hud()}
function star(p){say(T(`${p.n[0]} 封顶`,`${p.n[1]} complete`),1.6);[0,4,7,12].forEach((q,i)=>G.tone(392*2**(q/12),.6,.07,'sine',i*.08))}
function dust(p,h,n){for(let i=0;i<n;i++){const a=Math.random()*TAU,r=p.r*(.4+.6*Math.random());S.parts.push([p.x+Math.cos(a)*r,h+.05,p.z+Math.sin(a)*r,.9,Math.cos(a)*1.3,.5+Math.random()*.7,Math.sin(a)*1.3])}}
function finish(all){S.ph='end';S.all=all;S.ey=Math.min(2026,Math.floor(S.year));S.end=0;S.hook='none';S.fx={};S.cam.az=((S.cam.az+PI)%TAU+TAU)%TAU-PI;S.goal={az:.05,el:0,d:18.2,y:6.6,x:0,z:.3,f:1.06};say('');$('.sg-top').hidden=true;[0,7,12,16,19].forEach((q,i)=>G.tone(131*2**(q/12),2.2,.08,'sine',i*.22));if(G.pals)G.pals.did('solo');G.ev&&G.ev('sagrada_end')}
const pct=()=>Math.round(S.done/TOTAL*100);
function result(){const p=Math.min(100,pct()),k=p*10+S.perf*5+(S.all?(2026-S.ey)*20:0),old=+G.store.get('best_sagrada',0),n=PARTS.filter((_,i)=>S.built[i]>=1&&i&&i!==9).length;if(k>old)G.store.set('best_sagrada',k);S.k=k;
 const yrs=S.ey-1882,ti=S.all?T(`建成了，用了 ${yrs} 年`,`Finished in ${yrs} years`):T('144 年，还在建','144 years. Still building');
 const s=G.sheet(`<h2>${ti}</h2><div class="sg-res"><span><b>${p}%</b>${T('建成','built')}</span><span><b>${n}/14</b>${T('座塔封顶','towers')}</span><span><b>${S.perf}</b>${T('次正中','perfect')}</span></div><p>${S.all?T(`真的圣家堂用了 144 年才到这个高度，你快了 ${2026-S.ey} 年。`,`The real one took 144 years to reach this height. You were ${2026-S.ey} years faster.`):T(`差 ${TOTAL-S.done} 段石头。`,`${TOTAL-S.done} stones to go.`)}${old?' '+(k>old?T('新纪录。','New best.'):T(`最好 ${old} 分，这次 ${k} 分。`,`Best ${old}, this time ${k}.`)):''}</p><div class="row"><button class="btn pri" id="sgA">${T('再建一次','Build again')}</button></div><div class="row" style="margin-top:10px"><button class="btn" id="sgP">${T('存成一张图','Save a picture')}</button><button class="btn" id="sgS">${T('发给朋友','Send to a friend')}</button></div>`);
 s.querySelector('#sgA').onclick=()=>{G.sheet();begin()};s.querySelector('#sgP').onclick=card;s.querySelector('#sgS').onclick=e=>G.copy(T(`144 年压成 144 秒，我把圣家堂建到了 ${p}%。你来试试？ `,`144 years in 144 seconds: I built ${p}% of the Sagrada Família. Your turn: `)+'https://amber319.com/game/#sagrada',e.target)}
function card(){draw();const w=1080,h=1440,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),k=Math.max(w/cv.width,h/cv.height);x.drawImage(cv,(w-cv.width*k)/2,(h-cv.height*k)*.3,cv.width*k,cv.height*k);const g=x.createLinearGradient(0,h*.66,0,h);g.addColorStop(0,'rgba(10,12,22,0)');g.addColorStop(1,'rgba(10,12,22,.92)');x.fillStyle=g;x.fillRect(0,h*.6,w,h*.4);x.fillStyle='#f3ead8';const F='"Cormorant Garamond","Noto Serif SC","Songti SC","Noto Serif CJK SC",serif';x.font=`300 150px ${F}`;x.fillText(Math.min(100,pct())+'%',70,h-190);x.font=`300 44px ${F}`;x.fillText(S.all?T(`${S.ey-1882} 年，建成了`,`Built in ${S.ey-1882} years`):T('144 年，还在建','144 years. Still building'),74,h-118);x.font=`300 28px ${F}`;x.globalAlpha=.75;x.fillText('1882 — '+S.ey+'   ·   amber319.com',76,h-66);G.show(c.toDataURL('image/jpeg',.92),T('长按图片保存','Press and hold to save'))}

/* ── 界面上的字 ── */
const $=q=>el.querySelector(q);let sayT=0;
function say(t,d){const e=$('.sg-say');e.textContent=t;e.classList.toggle('on',!!t);sayT=d||0}
function flash(t,g){const e=$('.sg-pop');e.textContent=t;e.className='sg-pop on g'+g;S.pop=.8}
function hud(){const y=$('.sg-year');if(!y)return;const p=cur();y.textContent=Math.min(2026,Math.floor(S.year));$('.sg-pc').textContent=pct()+'%';$('.sg-nm').textContent=p?T(...p.n):'';$('.sg-bar i').style.width=cl((S.year-1882)/YEARS,0,1)*100+'%'}

function update(dt){S.clock+=dt;if(sayT>0&&(sayT-=dt)<=0)say('');if(S.pop>0&&(S.pop-=dt)<=0)$('.sg-pop').className='sg-pop';
 for(const k in S.fx)if(S.fx[k]>0)S.fx[k]-=dt;S.parts=S.parts.filter(p=>{p[0]+=p[4]*dt;p[1]+=p[5]*dt;p[2]+=p[6]*dt;p[5]-=1.6*dt;return(p[3]-=dt*1.25)>0});S.gone=S.gone.filter(g=>{g.t+=dt;g.vy-=14*dt;g.y+=g.vy*dt;g.x+=g.v*dt;return g.t<1.6});
 if(S.settle&&(S.settle.t-=dt)<=0)S.settle=null;
 if(S.ph==='title'){S.cam.az=.05+Math.sin(S.clock*.1)*.16;S.year=2003+Math.sin(S.clock*.08)*2}
 if(S.ph==='play'){if(S.run&&!(S.fx.hush>0)){S.year+=dt;const e=EV[S.ev];if(e&&S.year>=e[0]){S.ev++;say(T(e[1],e[2]),e[3]==='blind'?4:3);if(e[4])S.fx[e[3]]=e[4];if(e[3]==='hush'){G.tone(98,2.4,.12,'sine');G.tone(147,2.4,.07,'sine',.1)}else if(e[3]==='blind')G.noise(.5,.16,300);else G.tone(294,.5,.06,'sine')}if(S.year>=2026){S.year=2026;hud();return finish(false)}}
  const hold=S.fx.hush>0||S.fx.stop>0;if(!hold){if(S.hook==='swing')S.ang+=omega()*dt;else if(S.hook==='fall'){S.drop.v+=26*dt;S.drop.h-=S.drop.v*dt;if(S.drop.h<=0)land()}}
  if(S.hook==='wait'&&(S.hw-=dt)<=0&&S.ph==='play'){S.hook='swing';S.hw=0;S.ang=S.ang>0&&Math.sin(S.ang)>0?PI*.62:-PI*.38}hud()}
 if(S.ph==='end'){S.end+=dt;S.year=Math.max(S.year,mix(S.ey,2026,sm(0,2.4,S.end)));if(S.end>4.2&&!S.shownR){S.shownR=1;result()}}
 S.lift=mix(S.lift||0,S.shownR?5:0,1-Math.exp(-dt*2));if(S.shownR)S.goal.f=1.5;if(S.goal){const k=1-Math.exp(-dt*(S.ph==='end'?1.15:3.6)),c=S.cam;let a=S.goal.az-c.az;while(a>PI)a-=TAU;while(a<-PI)a+=TAU;c.az+=a*k;for(const q of['el','d','y','x','z','f'])c[q]+=(S.goal[q]-c[q])*k}
 S.built.forEach((v,i)=>S.shown[i]=v>S.shown[i]&&i!==S.pi&&v<1?v:v)}

function draw(){if(!gl||!W)return;const c=S.cam,tt=cl((S.year-1882)/YEARS,0,1),a=mix(.025,1.1,tt/.95)*PI,sun=norm([Math.cos(a),Math.sin(a)*.9+.015,.5]),night=sm(.03,-.2,sun[1]),end=S.ph==='end'||S.ph==='title';
 const ce=Math.cos(c.el),lowK=cl((c.f-.72)/.34,0,1),tgt=[c.x,c.y-(S.ph==='title'?5.3:S.lift||0),c.z],eye=[c.x+c.d*ce*Math.cos(c.az),mix(c.y+c.d*Math.sin(c.el),1.25,lowK*lowK),c.z+c.d*ce*Math.sin(c.az)],V=look(eye,tgt),fov=c.f,as=W/H,VP=mul(persp(fov,as,.3,520),V);
 const fw=norm(sub(tgt,eye)),rt=norm(cross(fw,[0,1,0])),up=cross(rt,fw),sl=sun[1]<.12?norm([sun[0],.12,sun[2]]):sun,L=mul(ortho(19,1,90),look([sl[0]*45,5+sl[1]*45,sl[2]*45],[0,5,0]));
 /* 这一刻要画的教堂：每件画到多高；吊着、掉着的那一段单独画 */
 const list=[];PARTS.forEach((p,i)=>{const f=S.built[i];if(f<=0)return;let t=f>=1?99:top(p,f);if(S.settle&&i===S.pi)t=top(p,f);list.push([pmesh[i].a,t,-9,0,0,0]);if(pmesh[i].b)list.push([pmesh[i].b,f>=1?99:p.extra===porchN||p.extra===porchP?6.2*f*1.4:99,-9,0,0,0])});
 const pc=S.ph==='play'?cur():null;let hang=null;if(pc&&S.hook!=='none'&&!(S.hook==='wait')){const s0=segs(pc,S.seg),s1=segs(pc,S.seg+1),x=S.drop?S.drop.x:sway(),h=S.drop?S.drop.h:1.5;hang={x,h,top:top(pc,s1)};list.push([pmesh[S.pi].a,s1>=1?99:top(pc,s1),top(pc,s0),rt[0]*x,h,rt[2]*x])}
 for(const g of S.gone)list.push([pmesh[g.pi].a,g.b,g.a,rt[0]*g.x,g.y,rt[2]*g.x]);
 gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);
 gl.bindFramebuffer(gl.FRAMEBUFFER,sh.f);gl.viewport(0,0,sh.N,sh.N);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(P.d.p);gl.uniformMatrix4fv(P.d.u.uL,false,L);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(2,3);if(night<1)for(const[m,t,b,x,y,z]of list){gl.uniform1f(P.d.u.uTop,t);gl.uniform1f(P.d.u.uBot,b);gl.uniformMatrix4fv(P.d.u.uM,false,model(x,y,z));gl.bindVertexArray(m.v);gl.drawArrays(gl.TRIANGLES,0,m.n)}gl.disable(gl.POLYGON_OFFSET_FILL);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);
 const U=(p,flip)=>{gl.useProgram(p.p);const u=p.u;gl.uniformMatrix4fv(u.uVP,false,VP);gl.uniformMatrix4fv(u.uL,false,L);u.uM&&gl.uniformMatrix4fv(u.uM,false,model(0,0,0));u.uSun&&gl.uniform3fv(u.uSun,sun);u.uNight&&gl.uniform1f(u.uNight,night);u.uEye&&gl.uniform3fv(u.uEye,eye);u.uT&&gl.uniform1f(u.uT,S.clock);u.uYear&&gl.uniform1f(u.uYear,S.ph==='title'?2026:S.year);u.uInst&&gl.uniform1f(u.uInst,0);u.uFlip&&gl.uniform1f(u.uFlip,flip?1:0);u.uA&&gl.uniform1f(u.uA,1);u.uGlow&&gl.uniform1f(u.uGlow,1);u.uTop&&gl.uniform1f(u.uTop,99);u.uBot&&gl.uniform1f(u.uBot,-99);u.uRefl&&gl.uniform1f(u.uRefl,end?1:0);if(u.uSh){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,sh.t);gl.uniform1i(u.uSh,0)}return u};
 const inst=(u,m,k)=>{gl.uniform1f(u.uInst,k);gl.uniform1f(u.uGlow,0);gl.bindVertexArray(m.v);gl.drawArraysInstanced(gl.TRIANGLES,0,m.n,m.i);gl.uniform1f(u.uInst,0);gl.uniform1f(u.uGlow,1)};
 const church=u=>{for(const[m,t,b,x,y,z]of list){gl.uniform1f(u.uTop,t);gl.uniform1f(u.uBot,b);gl.uniformMatrix4fv(u.uM,false,model(x,y,z));gl.bindVertexArray(m.v);gl.drawArrays(gl.TRIANGLES,0,m.n)}gl.uniform1f(u.uTop,99);gl.uniform1f(u.uBot,-99);gl.uniformMatrix4fv(u.uM,false,model(0,0,0))};
 if(end){const u=U(P.m,true);church(u);inst(u,trees,2)}
 {const u=U(P.g);gl.bindVertexArray(M.ground.v);gl.drawArrays(gl.TRIANGLES,0,6)}
 {const u=U(P.m);church(u);inst(u,city,1);inst(u,trees,2);
  if(hang||pc&&S.hook==='wait'){const x=hang?hang.x:sway(),px=pc.x+rt[0]*x,pz=pc.z+rt[2]*x,hb=hang&&S.drop?top(pc,segs(pc,S.seg))+1.5+(top(pc,segs(pc,S.seg+1))-top(pc,segs(pc,S.seg))):hang?hang.top+hang.h:top(pc,segs(pc,S.seg))+3.4,jy=Math.max(hb+1.6,top(pc,segs(pc,S.seg))+5.4),ry=Math.atan2(-rt[2],rt[0]),B=(x,y,z,a,b,c)=>{gl.uniformMatrix4fv(u.uM,false,model(x,y,z,a,b,c,ry));gl.bindVertexArray(M.box.v);gl.drawArrays(gl.TRIANGLES,0,M.box.n)};gl.uniform1f(u.uGlow,.4);
   B(px,hb-.05,pz,.035,jy-hb+.05,.035);B(px,jy-.12,pz,.34,.16,.26);const mx=pc.x-rt[0]*4.2-fw[0]*-1.2,mz=pc.z-rt[2]*4.2-fw[2]*-1.2;B(pc.x,jy,pc.z,10.5,.1,.1);B(pc.x,jy+.42,pc.z,10.5,.05,.05);for(let i=-9;i<=9;i++)B(pc.x+rt[0]*i*.55,jy,pc.z+rt[2]*i*.55,.045,.46,.045);B(mx,0,mz,.3,jy+.5,.3)}
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  if(pc&&S.hook==='swing'&&!(S.fx.blind>0)){const h=top(pc,segs(pc,S.seg))+.06,r=Math.min(pc.r,1.1)*1.35+.06*Math.sin(S.clock*5);gl.uniform1f(u.uA,.9);gl.uniform1f(u.uGlow,3);gl.disable(gl.DEPTH_TEST);gl.uniform1f(u.uNight,1);gl.uniformMatrix4fv(u.uM,false,model(pc.x,h,pc.z,r,1,r));gl.bindVertexArray(M.ring.v);gl.drawArrays(gl.TRIANGLES,0,M.ring.n);gl.enable(gl.DEPTH_TEST)}}
 {const u=P.s;gl.useProgram(u.p);const k=Math.tan(fov/2);gl.uniform3fv(u.u.uZ,fw);gl.uniform3fv(u.u.uX,rt.map(v=>v*k*as));gl.uniform3fv(u.u.uY,up.map(v=>v*k));gl.uniform3fv(u.u.uSun,sun);gl.uniform1f(u.u.uNight,night);gl.uniform1f(u.u.uT,S.clock);gl.depthFunc(gl.LEQUAL);gl.disable(gl.BLEND);gl.bindVertexArray(q2);gl.drawArrays(gl.TRIANGLES,0,3)}
 gl.enable(gl.BLEND);if(end){U(P.w);gl.bindVertexArray(M.water.v);gl.drawArrays(gl.TRIANGLES,0,M.water.n)}
 if(S.parts.length){gl.useProgram(P.p.p);gl.uniformMatrix4fv(P.p.u.uVP,false,VP);gl.uniform1f(P.p.u.uS,cv.height*.5);gl.uniform3f(P.p.u.uK,mix(.9,.75,night),mix(.82,.5,night),mix(.7,.3,night));gl.bindVertexArray(pb.v);gl.bindBuffer(gl.ARRAY_BUFFER,pb.b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(S.parts.flatMap(p=>p.slice(0,4))),gl.DYNAMIC_DRAW);gl.depthMask(false);gl.drawArrays(gl.POINTS,0,S.parts.length);gl.depthMask(true)}
 gl.bindVertexArray(null)}

/* 手机慢的话自动降一档清晰度 */
let slow=0,q=1,live=true;
function size(){const r=cv.getBoundingClientRect();if(!r.width)return;W=r.width;H=r.height;dpr=Math.min(2,devicePixelRatio||1)*q;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);if(S&&S.ph==='play')aim();draw()}
function loop(t){raf=requestAnimationFrame(loop);const ms=t-last;last=t;if(!live||!gl)return;const dt=cl(ms/1000||0,0,.05);if(ms>30&&ms<200)slow++;else slow=Math.max(0,slow-.5);if(slow>50&&q>.5){q*=.8;slow=0;size()}update(dt);draw()}
const CSS=`.sg{position:absolute;inset:0;color:#f6efe0;overflow:hidden;background:#1b2436}.sg canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;display:block}.sg-top{position:absolute;left:0;right:0;top:0;padding:4px 20px 26px;pointer-events:none;text-shadow:0 1px 10px rgba(10,14,26,.55);background:linear-gradient(rgba(14,18,32,.42),transparent)}.sg-row{display:flex;justify-content:space-between;align-items:baseline}.sg-year,.sg-pc{font-family:var(--disp);font-weight:300;font-size:50px;line-height:1.05;font-variant-numeric:lining-nums tabular-nums}.sg-pc{font-size:34px}.sg-nm{font-family:var(--serif);font-weight:300;font-size:15px;letter-spacing:.08em}.sg-bar{height:2px;background:rgba(246,239,224,.28);margin:6px 0 8px}.sg-bar i{display:block;height:100%;width:0;background:#dca850}.sg-say{position:absolute;left:0;right:0;bottom:0;padding:54px 24px calc(28px + env(safe-area-inset-bottom));background:linear-gradient(transparent,rgba(12,15,28,.66) 55%);text-align:center;font-family:var(--serif);font-weight:300;font-size:18px;line-height:1.6;text-wrap:balance;opacity:0;transition:opacity .35s;pointer-events:none;text-shadow:0 1px 12px rgba(8,10,20,.9),0 0 3px rgba(8,10,20,.6)}html[lang=en] .sg-say{font-family:var(--disp);font-size:23px;line-height:1.35}.sg-say.on{opacity:1}.sg-pop{position:absolute;left:0;right:0;top:70%;text-align:center;font-family:var(--serif);font-weight:300;font-size:22px;letter-spacing:.1em;opacity:0;pointer-events:none;text-shadow:0 1px 12px rgba(8,10,20,.9)}html[lang=en] .sg-pop{font-family:var(--disp);font-size:28px;letter-spacing:0}.sg-pop.on{animation:sgp .8s ease-out}.sg-pop.g1{color:#f2c877}@keyframes sgp{0%{opacity:0;transform:translateY(10px)}18%,70%{opacity:1;transform:none}100%{opacity:0;transform:translateY(-10px)}}#stage:has(.sg)>.sheet{opacity:.996}.sg-res{display:flex;justify-content:center;gap:30px;margin:10px 0 4px}.sg-res span{font-size:13.5px;color:var(--soft)}.sg-res b{display:block;font-family:var(--disp);font-weight:400;font-size:40px;line-height:1.1;color:var(--ink);font-variant-numeric:lining-nums}@media(prefers-reduced-motion:reduce){.sg-pop.on{animation:none;opacity:1}}`;
function title(){S=fresh();$('.sg-top').hidden=true;const b=+G.store.get('best_sagrada',0),s=G.sheet(`<h2>${T('一天建成圣家堂','Sagrada in a day')}</h2><p>${T('144 年压成 144 秒，你来开吊车。','144 years in 144 seconds. You run the crane, from sunrise to nightfall.')}${b?'<br>'+T(`最好 ${b} 分`,`Best ${b}`):''}</p><div class="row"><button class="btn pri" id="sgGo">${T('开工','Start building')}</button></div>`);s.querySelector('#sgGo').onclick=()=>{G.sheet();$('.sg-top').hidden=false;begin()}}
G.add({id:'sagrada',sec:'solo',bg:'#24344a',ink:'#f6efe0',name:['一天建成圣家堂','Sagrada in a day'],line:['144 年，压成 144 秒','144 years in 144 seconds'],how:['',''],
 dom(d){el=d;if(!document.getElementById('sgcss')){const s=document.createElement('style');s.id='sgcss';s.textContent=CSS;document.head.append(s)}d.innerHTML=`<div class="sg"><canvas aria-label="${T('圣家堂的 3D 工地，点一下放下石头','3D building site, tap to drop the stone')}"></canvas><div class="sg-top" hidden><div class="sg-row"><span class="sg-year">1882</span><span class="sg-pc">0%</span></div><div class="sg-bar"><i></i></div><div class="sg-nm"></div></div><div class="sg-pop"></div><div class="sg-say" aria-live="polite"></div></div>`;cv=d.querySelector('canvas');
  gl=cv.getContext('webgl2',{antialias:true,alpha:false,preserveDrawingBuffer:false,powerPreference:'high-performance'});if(!gl){d.firstChild.innerHTML=`<p style="padding:40vh 30px 0;text-align:center">${T('这个浏览器打不开 3D 画面，换手机自带的浏览器试试。','This browser can’t show 3D. Try your phone’s own browser.')}</p>`;return}
  try{setup()}catch(e){console.error(e);throw e}live=true;slow=0;title();cv.onpointerdown=e=>{e.preventDefault();G.audio();tap()};cv.addEventListener('webglcontextlost',e=>{e.preventDefault();live=false});cv.addEventListener('webglcontextrestored',()=>{setup();live=true});ro=new ResizeObserver(size);ro.observe(cv);size();last=performance.now();raf=requestAnimationFrame(loop)},
 stop(){cancelAnimationFrame(raf);if(ro)ro.disconnect();ro=null;const x=gl&&gl.getExtension('WEBGL_lose_context');gl=null;x&&x.loseContext()},hide(){last=performance.now()},
 key(k){if((k===' '||k==='Enter')&&S&&S.ph==='play'){tap();return true}},
 test:{get s(){return S},get err(){return sway()},lim:LIM,TOTAL,PARTS,pause(v){live=!v},restart(){G.sheet();begin()},step(n,dt=1/60){for(let i=0;i<n;i++)update(dt)},draw,tap,set(f){f(S);aim(1);draw()},finish}});
})();
