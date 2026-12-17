/* 小游戏 · 豆子怎么算。网页和联机中转站用同一份 */
(function(r,f){typeof module==='object'&&module.exports?module.exports=f():r.Beans=f()})(typeof self!=='undefined'?self:this,function(){
"use strict";
const LOW=100,GIFT=1000,PT=20,CARD=10,UP=100;
/* 这一局每个人该赢该输多少（还没看付不付得起） */
const owe=(g,res)=>g==='ddz'?res.pt.map(x=>x*PT):g==='pdk'?res.pt.map(x=>x*CARD):g==='gd'?[0,1,2,3].map(i=>(i%2===res.team?1:-1)*UP*res.up*(res.win?2:1)):[];
/* 手里有多少最多输多少，不欠；收上来的按比例分给赢的人，加起来总是 0 */
const pay=(d,bal)=>{const r=d.map((x,i)=>x<0?-Math.min(-x,Math.max(0,bal[i])):0),pot=-r.reduce((a,x)=>a+x,0),want=d.reduce((a,x)=>a+Math.max(0,x),0);let left=pot,last=-1;d.forEach((x,i)=>{if(x>0){r[i]=Math.floor(pot*x/want);left-=r[i];last=i}});if(last>=0)r[last]+=left;return r.map(x=>x||0)};
return{LOW,GIFT,PT,CARD,UP,owe,pay}});
