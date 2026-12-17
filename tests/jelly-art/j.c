// 三维薄纱水母：在曲面上撒点、叠加亮度。用法 j k frame nframes size out.raw
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#define T 6.283185307f
typedef struct{float x,y,z;}V; typedef struct{float r,g,b;}C;
static int N;static float *A;static float cx=0,cy=0,sc=1;static float ph;static float pitch,roll,yaw;static int K;
static float bx0=9,bx1=-9,by0=9,by1=-9;static int fit=0;static float *HX,*HY;static long hn=0;
static unsigned s0=1;static inline float rnd(){s0^=s0<<13;s0^=s0>>17;s0^=s0<<5;return (s0&0xffffff)/16777216.f;}
static float gs(){return (rnd()+rnd()+rnd()+rnd()-2)*1.1f;}
static V rot(V p){float c=cosf(yaw),s=sinf(yaw);V q={p.x*c+p.z*s,p.y,-p.x*s+p.z*c};c=cosf(pitch);s=sinf(pitch);V a={q.x,q.y*c+q.z*s,-q.y*s+q.z*c};c=cosf(roll);s=sinf(roll);V b={a.x*c-a.y*s,a.x*s+a.y*c,a.z};return b;}
static void put(V p,C c,float w){V q=rot(p);if(fit){if(w>0&&hn<4000000&&rnd()<.02f){HX[hn]=q.x;HY[hn++]=q.y;}return;}
 float X=(q.x-cx)*sc*N*.5f+N*.5f,Y=-(q.y-cy)*sc*N*.5f+N*.5f;int i=(int)floorf(X-.5f),j=(int)floorf(Y-.5f);if(i<0||j<0||i>=N-1||j>=N-1)return;float fx=X-.5f-i,fy=Y-.5f-j;w*=1.f+.35f*q.z;if(w<0)w=0;
 for(int a=0;a<4;a++){float u=(a&1?fx:1-fx)*(a&2?fy:1-fy)*w;float*P=A+4*((j+(a>>1))*N+i+(a&1));P[0]+=c.r*u;P[1]+=c.g*u;P[2]+=c.b*u;P[3]+=u;}}
static C mix(C a,C b,float t){t=t<0?0:t>1?1:t;C c={a.r+(b.r-a.r)*t,a.g+(b.g-a.g)*t,a.b+(b.b-a.b)*t};return c;}
static C H(int h){C c={powf((h>>16&255)/255.f,1.7f),powf((h>>8&255)/255.f,1.7f),powf((h&255)/255.f,1.7f)};return c;}
static float ss(float a,float b,float x){x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x);}
static float bump(float x,float w){return expf(-x*x/(w*w));}
// 每一种的样子
typedef struct{float h,flat,in;int lobes;float lob;int rib;float ribA;float den;int top,mid,edge;int nt;float tl,tw,td;int tc,tc2;int na;float al,aw,ar,ad;int ac,ac2;float pit,rol,curl;}S;
static S D[11]={
{1.25,.55,.10, 8,.02, 0,0,.62,0xe8f6ff,0xa8dcff,0xffffff, 18,.95,.011,.75,0xd8f0ff,0xffffff, 0,0,0,0,0,0,0,            .14,.22,.12},
{ .80,.50,.02,10,.03, 4,.8,.80,0xffe3ea,0xff7fa6,0xffd0de, 26,.50,.009,.55,0xffb0c8,0xffeef2, 4,.62,.15,.05,.60,0xff8fb4,0xffe6ee, .52,-.24,.10},
{ .60,.46,.00,14,.015,32,1.1,.72,0xdffff4,0x4fd8b4,0xa8ffe4, 26,.42,.009,.5,0x8ef0d8,0xe4fff6, 4,.42,.12,.04,.55,0x8ff5da,0xe6fffa, .50,.20,.12},
{ .74,.52,.06,16,.04,16,.8,.80,0xfff3d0,0xffb04a,0xffe3a6, 22,.62,.009,.60,0xffcf70,0xff5f5a, 5,.62,.15,.07,.70,0xffc56b,0xfff1cf, .36,-.22,.26},
{1.02,.60,.16,18,.02, 0,0,1.0,0xd6ecff,0x2f78e6,0x8fc6ff, 0,0,0,0,0,0,               8,.66,.19,.08,.85,0x4a90f0,0xd0e8ff, .12,.26,.10},
{ .78,.56,.05,16,.05,0,0,.85,0xfff6e6,0xefc387,0xffe6c4, 12,1.25,.007,.62,0xe0934a,0xffe0bd, 4,1.15,.17,.08,.75,0xf8dcb0,0xfff6e6, .26,-.28,.20},
{ .52,.44,.00,16,.02,40,.5,.85,0xe9f5ff,0x6fb0f2,0xcfe8ff, 110,.17,.005,.45,0xa9d4ff,0xf0f9ff, 4,.72,.17,.07,.75,0xa0cbfa,0xf0f8ff, .66,.18,.12},
{ .44,.42,.00,22,.035,24,.3,.95,0xfffaf0,0xf2d6a0,0xfff2d8, 0,0,0,0,0,0,               14,.58,.13,.07,.75,0xf0cf9a,0xfffaf0, .42,-.20,.10},
{ .64,.48,.04,24,.05,36,.5,.90,0xd2fff8,0x17a8a6,0x8ff2e6, 14,1.10,.006,.55,0x59d8cf,0xe0fffb, 7,.66,.17,.08,.70,0x38c0b8,0xd4fff8, .44,.22,.18},
{ .86,.58,.10,22,.04,24,.4,.95,0xffc9c0,0xd01f36,0xff8f8a, 14,1.45,.006,.70,0xd02c48,0xff9c98, 4,1.55,.21,.10,.80,0xff8f98,0xffe4de, .18,-.30,.24},
{ .64,.52,.05,16,.09,24,.6,.95,0xfff0d0,0xee7a1c,0xffc877, 130,1.60,.006,.42,0xea5a20,0xffb45a, 6,1.30,.20,.10,.75,0xff8a3c,0xffe0b8, .28,.26,.34}};
static V bell(S*d,float u,float th,float in){ // u 0 顶 1 边
 float pulse=sinf(ph*T-u*1.1f),a=u*1.5708f;float rr=sinf(a);rr=powf(rr,.92f)*(1-d->in*ss(.6f,1,u));rr*=1+.075f*pulse*u*u;float y=d->h*powf(fmaxf(1e-5f,cosf(a)),d->flat*1.6f)*(1-.05f*pulse);
 float lf=ss(.72f,1,u);y-=lf*d->lob*(1+cosf(d->lobes*th))*.9f;rr*=1+lf*d->lob*.6f*cosf(d->lobes*th);
 y+=lf*.03f*sinf(3*th+ph*T)+lf*.02f*sinf(5*th-ph*T);{float q=1-(1-in)*(1-u*u*u*u);rr*=q;y=y*q-(1-q)*.10f;}V p={rr*cosf(th),y,rr*sinf(th)};return p;}
static V cross(V a,V b){V c={a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};return c;}
static float cut;
static void drawBell(S*d,long n,float in,float den,int inner){C ct=H(d->top),cm=H(d->mid),ce=H(d->edge);double g1=.7548776662466927,g2=.5698402909980532;double a=.5,b=.5;
 for(long i=0;i<n;i++){a+=g1;a-=(int)a;b+=g2;b-=(int)b;float u=a,th=b*T;V p=bell(d,u,th,in),pu=bell(d,u+.004f,th,in),pt=bell(d,u,th+.004f,in);V e1={pu.x-p.x,pu.y-p.y,pu.z-p.z},e2={pt.x-p.x,pt.y-p.y,pt.z-p.z},nn=cross(e2,e1);float ar=sqrtf(nn.x*nn.x+nn.y*nn.y+nn.z*nn.z);if(ar<1e-12f)continue;V m={nn.x/ar,nn.y/ar,nn.z/ar};if(m.y<0&&u<.5f){m.x=-m.x;m.y=-m.y;m.z=-m.z;}V q=rot(m);
  float w=ar/(.004f*.004f)/T*den;C c=mix(ct,cm,ss(.0f,.62f,u));c=mix(c,ce,ss(.82f,1,u));
  if(d->rib&&d->ribA>0){float s=sinf(d->rib*th*.5f);w*=1+d->ribA*2.2f*bump(s,.16f)*ss(.06f,.3f,u);}
  float sp=q.x*-.42f+q.y*.72f+q.z*.55f;if(!inner){w*=.62f+.5f*(q.y*.5f+.5f);if(sp>0){float h=powf(sp,26);w*=1+3.2f*h;c=mix(c,(C){1,1,1},h*.9f);}}
  w*=1+1.5f*ss(.955f,1,u);
  // 花纹
  if(K==5){float t=fabsf(fmodf(th/T*16+16,1)-.5f)*2;float v=ss(.86f,.60f,t+ (1-u)*.42f)*ss(.14f,.34f,u)*ss(1.0f,.86f,u);c=mix(c,H(0xd0703a),v*.9f);w*=1+1.5f*v;w*=1+2.f*bump(u-.10f,.05f);if(u<.1f)c=mix(c,H(0xd0703a),.6f);}
  if(K==9){float t=fabsf(fmodf(th/T*24+24,1)-.5f)*2;w*=1+.5f*ss(.7f,.2f,t)*ss(.2f,.5f,u);}
  if(K==10){float t=.5f+.5f*cosf(8*th);w*=1+.9f*t*ss(.25f,.6f,u);c=mix(c,H(0xd9541e),.45f*t*ss(.3f,.8f,u));}
  if(K==7){w*=1+1.2f*bump(u-.46f,.05f);}
  put(p,c,w);}}
static void blob(V o,float rx,float ry,float rz,C a,C b,float den,long n){for(long i=0;i<n;i++){float z=2*rnd()-1,t=rnd()*T,s=sqrtf(1-z*z),r=fabsf(gs())*.95f;V p={o.x+rx*r*s*cosf(t),o.y+ry*r*z,o.z+rz*r*s*sinf(t)};put(p,mix(a,b,r),den);}}
int main(int c,char**v){K=atoi(v[1]);int f=atoi(v[2]),F=atoi(v[3]);N=atoi(v[4]);float G=(float)N*N;A=calloc((size_t)N*N*4,4);HX=malloc(16000000);HY=malloc(16000000);ph=(float)f/F;S*d=&D[K];pitch=d->pit;roll=d->rol;yaw=.35f*K;
 float f0=ph;for(int pass=0;pass<2;pass++){fit=pass==0;float q=fit?.15f:1;int reps=fit?4:1;
 for(int rp=0;rp<reps;rp++){s0=12345+K*77+rp;ph=fit?rp/4.f:f0;
 long nb=(long)(G*60*q);float nb1=1.f/nb,U=G*.055f;
 drawBell(d,nb,1,d->den*U*nb1*4.2f,0);drawBell(d,nb,.94f,d->den*U*nb1*3.4f,1);
 // 触手
 C t1=H(d->tc),t2=H(d->tc2);long nt=d->nt?(long)(G*50*q/d->nt)+60:0;
 for(int i=0;i<d->nt;i++){float j1=rnd(),j2=rnd(),j3=rnd(),j4=rnd();float th=T*(i+.5f*j1)/d->nt;if(K==10)th=T*((i%8)+.5f+(j1-.5f)*.62f)/8;float u0=K==10?.62f+.34f*j2:1;V o=bell(d,u0,th,1);float L=d->tl*(.62f+.5f*j3),w=d->tw*(.8f+.5f*j4);
  for(long k=0;k<nt;k++){float t=(k+rnd())/nt;float am=.13f*t*(1+t);float x=o.x*(1-.32f*t*(K==10?1.35f:1))+am*sinf(t*4.6f-ph*T+j1*2.2f+th)+d->curl*t*t*.75f,z=o.z*(1-.32f*t)+am*cosf(t*3.8f-ph*T+j2*3+th*2),y=o.y-L*t*(1-.10f*t);
   if(K==3){float a=ss(.55f,1,t)*4.2f;float r=.10f*(1-.4f*ss(.5f,1,t));x+=r*(1-cosf(a))*cosf(th);z+=r*(1-cosf(a))*sinf(th);y+=r*sinf(a)*.9f+ss(.55f,1,t)*L*.28f;}
   float ww=w*(1-.55f*t);V p={x+gs()*ww,y+gs()*ww,z+gs()*ww};float den=d->td*U*L*(.004f+w)*6.5f/nt*(1-.62f*t);C cc=mix(t1,t2,K==3?ss(.6f,.85f,t):t);if(K==3)den*=1+2.2f*ss(.82f,1,t);put(p,cc,den);}}
 // 口腕：有荷叶边的飘带
 C a1=H(d->ac),a2=H(d->ac2);long na=d->na?(long)(G*70*q/d->na):0;
 for(int i=0;i<d->na;i++){float j1=rnd(),j2=rnd(),j3=rnd();float th=T*(i+.25f*j1)/d->na;float ring=(K==7||K==8)?.52f*sqrtf(.2f+.8f*j2):K==4?.40f:.13f;float L=d->al*(.82f+.3f*j3);
  for(long k=0;k<na;k++){float t=(k+rnd())/na,s=2*rnd()-1;float prof=sinf(3.0f*powf(t,.62f)+.12f);float w=d->aw*(.35f+.9f*prof);float am=.10f*t*(1+t);
   float tw=th+t*1.7f+.35f*sinf(ph*T+i);float bx=ring*cosf(th)*(1+.25f*t)+am*sinf(t*4.2f-ph*T+i*1.7f)+d->curl*t*t*.7f,bz=ring*sinf(th)*(1+.25f*t)+am*cosf(t*3.6f-ph*T+i*2.3f),by=.10f*d->h-.04f-L*t;
   float ru=d->ar*1.0f*s*s*(sinf(t*L*12-ph*T+i*2+(s>0?1.6f:0))+.35f*sinf(t*L*37+i*3+(s>0?2.f:0)))*(.35f+.65f*prof);
   V p={bx+s*w*cosf(tw)-ru*sinf(tw),by+ru*.55f,bz+s*w*sinf(tw)+ru*cosf(tw)};float e=s*s*s*s;float den=d->ad*U*L*d->aw*5.2f/na*(.35f+.8f*e)*(1-.6f*t)*1.0f;put(p,mix(a1,a2,e*.8f+.1f*(1-t)),den);}}
 {C cm=H(d->mid),ct=H(d->top);long mm=(long)(G*26*q);float vm=U/mm*d->den;for(long k=0;k<mm;k++){float u=powf(rnd(),.5f),t=rnd()*T,r=powf(rnd(),.4f);V p=bell(d,u*.97f,t,1);p.x*=r;p.z*=r;p.y=p.y*(.55f+.45f*r)+.02f;put(p,mix(ct,cm,.35f+.6f*r),vm*1.15f*(.7f+.6f*(1-u)));}}
 // 每一种特别的地方
 long m=(long)(G*14*q);float um=U/m;
 if(K==0){blob((V){0,.62f,0},.20f,.30f,.20f,H(0xff5a3c),H(0xd92b2b),um*.85f,m);}
 if(K==1)for(int i=0;i<4;i++){float t=T*(i+.5f)/4;blob((V){.30f*cosf(t),.56f,.30f*sinf(t)},.17f,.05f,.17f,H(0xfff0f4),H(0xff5c8a),um*.22f,m/4);}
 if(K==2)for(int i=0;i<44;i++){V o=bell(d,.985f,T*i/44,1);blob(o,.018f,.018f,.018f,H(0xf2fffb),H(0x6dffd0),um*.010f,m/44);}
 if(K==3)blob((V){0,.40f,0},.22f,.16f,.22f,H(0xfff6d6),H(0xffa24a),um*.30f,m);
 if(K==4)blob((V){0,.40f,0},.46f,.34f,.46f,H(0xe4f3ff),H(0x3f7fe0),um*.55f,m);
 if(K==6)for(int i=0;i<4;i++){float t0=T*(i+.5f)/4;for(long k=0;k<m/4;k++){float a=(rnd()-.5f)*4.3f,r=.125f;float x=.27f*cosf(t0)+r*cosf(t0+a),z=.27f*sinf(t0)+r*sinf(t0+a);V p={x+gs()*.018f,.40f+gs()*.014f,z+gs()*.018f};put(p,H(0xffffff),um*.17f);}}
 if(K==7){for(long k=0;k<m*2;k++){float z=rnd(),t=rnd()*T,s=sqrtf(1-z*z);V p={.46f*s*cosf(t),.36f+.30f*z,.46f*s*sinf(t)};V nq=rot((V){s*cosf(t),z,s*sinf(t)});float h=nq.x*-.42f+nq.y*.72f+nq.z*.55f;h=h>0?powf(h,20):0;put(p,mix(mix(H(0xffb013),H(0xff7a08),s*s),(C){1,1,1},h),um*.95f*(1+1.2f*h));}
  for(int i=0;i<60;i++){float t=rnd()*T,r=.75f*sqrtf(rnd());blob((V){r*cosf(t),-.30f-.22f*rnd(),r*sinf(t)},.024f,.024f,.024f,H(0xffffff),H(0x6fb4ff),um*.016f,m/60);}}
 if(K==8){for(int i=0;i<9;i++){float t=T*i/9;blob((V){.21f*cosf(t),.70f,.21f*sinf(t)},.045f,.15f,.045f,H(0xfff6d0),H(0x7df0e2),um*.07f,m/9);}blob((V){0,.52f,0},.26f,.12f,.26f,H(0xf4ffe0),H(0x30b8b0),um*.3f,m);}
 if(K==9)blob((V){0,.42f,0},.30f,.20f,.30f,H(0xffd9cf),H(0xe0304a),um*.4f,m);
 if(K==10)blob((V){0,.34f,0},.40f,.16f,.40f,H(0xfff6dc),H(0xff8a30),um*.5f,m);
 }
 if(fit){ // 找到中心和大小
  int cmp(const void*a,const void*b){float x=*(float*)a-*(float*)b;return x<0?-1:x>0;}
  float*X=malloc(hn*4),*Y=malloc(hn*4);memcpy(X,HX,hn*4);memcpy(Y,HY,hn*4);qsort(X,hn,4,cmp);qsort(Y,hn,4,cmp);cx=(X[hn/200]+X[hn-1-hn/200])/2;cy=(Y[hn/250]+Y[hn-1-hn/250])/2;for(long i=0;i<hn;i++)X[i]=hypotf(HX[i]-cx,HY[i]-cy);qsort(X,hn,4,cmp);sc=.87f/X[hn-1-hn/150];hn=0;}
 }
 // 亮度和画多大无关
 for(long i=0;i<(long)N*N*4;i++)A[i]*=sc*sc;FILE*o=fopen(v[5],"wb");fwrite(A,4,(size_t)N*N*4,o);fclose(o);return 0;}
