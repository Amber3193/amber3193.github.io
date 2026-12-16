/* 全站只用这一套颜料：画的时候不管写什么颜色，都换成最近的一支 */
(()=>{const PAL=['#1b1c26','#24344a','#2d4f54','#8d9bb5','#efe5d1','#e4d3b3','#dca850','#bd5238','#e08a66','#6a2a30','#7d9471','#cf9f74'];
const t=document.createElement('canvas').getContext('2d',{willReadFrequently:true}),P=CanvasRenderingContext2D.prototype,D=k=>Object.getOwnPropertyDescriptor(P,k),F=D('fillStyle'),S=D('strokeStyle');
const lab=([r,g,b])=>{const f=v=>{v/=255;return v>.04045?((v+.055)/1.055)**2.4:v/12.92};r=f(r);g=f(g);b=f(b);const q=v=>v>.008856?Math.cbrt(v):7.787*v+16/116,x=q((.4124*r+.3576*g+.1805*b)/.9505),y=q(.2126*r+.7152*g+.0722*b),z=q((.0193*r+.1192*g+.9505*b)/1.089);return[116*y-16,500*(x-y),200*(y-z)]};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),L=PAL.map(h=>lab(hex(h))),M={};
window.SNAP=c=>{if(typeof c!=='string')return c;if(M[c])return M[c];F.set.call(t,'#000');F.set.call(t,c);const v=F.get.call(t);let a=1,q;if(v[0]==='#')q=hex(v);else{const m=v.match(/[\d.]+/g).map(Number);q=m.slice(0,3);a=m[3]??1}const l=lab(q);let b=0,bd=1e9;L.forEach((p,i)=>{const d=(p[0]-l[0])**2*.8+(p[1]-l[1])**2+(p[2]-l[2])**2;if(d<bd){bd=d;b=i}});const[r,g,u]=hex(PAL[b]);return M[c]=a<1?`rgba(${r},${g},${u},${a})`:PAL[b]};
Object.defineProperty(P,'fillStyle',{get:F.get,set(v){F.set.call(this,SNAP(v))}});Object.defineProperty(P,'strokeStyle',{get:S.get,set(v){S.set.call(this,SNAP(v))}});
const A=CanvasGradient.prototype.addColorStop;CanvasGradient.prototype.addColorStop=function(o,c){return A.call(this,o,this.soft?SNAP(c).replace(/[\d.]+\)$/,m=>(parseFloat(m)*.3)+')'):SNAP(c))};
const R=P.createRadialGradient;P.createRadialGradient=function(...a){const g=R.apply(this,a);if(a[5]>150)g.soft=1;return g}})();
