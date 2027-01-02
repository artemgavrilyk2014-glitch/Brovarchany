const assert=require('node:assert/strict')
const {receive,predict,follow}=new Function(require('fs').readFileSync(__dirname+'/network.js','utf8')+';return {receive,predict,follow}')()
const u={},speed=32
let peers=[],max=0,err=0,yaw=0,x=0
for(let i=0;i<1800;i++){
 const now=1000+i*1000/60
 if(i%10===0){
  const n=i/10,delay=[33,57,81,234,180,60,65,350][n%8]
  const stamp=Math.floor((now-delay)/165)*165
  const p={id:1,model:'bus',drive:true,track:'nova',age:now-delay-stamp,tick:stamp+51,stamp,lag:51,d:speed*stamp/1000,v:speed,x:3*Math.sin(stamp/1100),vx:3/1.1*Math.cos(stamp/1100),yaw:n%2?3.13:-3.13}
  peers=receive(n%19===6?[]:[p],now-delay*2,now)
 }
 const prev={...u},p=peers[0]
 follow(u,p,predict(p,now),now)
 if(i){
 max=Math.max(max,Math.abs(u.d-prev.d))
 yaw=Math.max(yaw,Math.abs(u.yaw-prev.yaw))
 x=Math.max(x,Math.abs(u.x-prev.x))
 err=Math.max(err,Math.abs(u.d-speed*now/1000))
 }
}
console.log({max,err,yaw,x})
assert(max<1&&err<2&&yaw<.01&&x<.2)
assert.equal(receive([],34000,34100).length,0)
