const fs=require('fs'),assert=require('assert')
const game=fs.readFileSync('game.bin','utf8'),wasm=Buffer.from(game.split("atob('")[1].split("'")[0],"base64")
const rust=new WebAssembly.Instance(new WebAssembly.Module(wasm)).exports
const net=game.slice(game.indexOf('let halfRTT'),game.indexOf('async function tick(id)'))
const {receive,predict}=new Function('RS270',net+';return {receive,predict}')(rust)
let last=null,prev=0,peers=[],n=0,maxA=0,step=0,err=0,side=0
const state=t=>{
 const b=Math.max(0,Math.min(t-5,4))
 return {d:35*Math.min(5,t)+b*35-b*b*4+3*Math.max(0,t-9),v:35-8*b,x:3*Math.sin(t*1.4),vx:4.2*Math.cos(t*1.4)}
}
for(let i=0;i<60*18;i++){
 const now=2000+i*1000/60
 if(i%10===0 && !(i>200&&i<302)){
  const r=[55,155,450,62,225,99,33,115][n%8]
  const stamp=Math.floor((now-r-55)/165)*165
  const p={id:1,drive:true,model:'santa',track:'traffic',stamp,tick:stamp+55,lag:55,age:now-r-stamp-55,yaw:n%2?3.134:-3.134,...state(stamp/1000)}
  peers=receive(n%21===7?[]:[p],now-2*r,now)
  n++
 }
 const t=predict(peers[0],now)
 assert(Number.isFinite(t.d+t.x+t.yaw))
 if(last){
  let v=(t.d-last.d)*60
  if(i>1)maxA=Math.max(maxA,Math.abs(v-prev)*60)
  prev=v
  assert(Math.abs(t.yaw-last.yaw)<0.09)
  step=Math.max(step,Math.abs(t.d-last.d))
  side=Math.max(side,Math.abs(t.x-last.x))
 }
 if(i>800)err=Math.max(err,Math.abs(t.d-state(now/1000).d))
 last=t
}
console.log('RESULT', {maxA,step,side,err})
assert(step<0.85&&side<0.2&&maxA<39&&err<0.6)
for(let i=0;i<10000;i++){
 let vx=13*Math.sin(i),vd=63*Math.cos(i*.47),yaw=i*.1,rate=2*Math.sin(i*.8),dt=1/120
 rust.integrate(vx,vd,yaw,rate,dt,1.3,.81,1,12,55,1)
 let a=yaw+rate*dt,s=Math.sin(a),c=Math.cos(a),f=vx*s+vd*c,h=vx*c-vd*s
 h+=(1.3*rate-h)*(1-Math.exp(-dt*21*.81))
 if(Math.abs(f)<.055&&Math.abs(h)<.24)f=h=0
 f=Math.min(55,Math.max(f,-12))
 let x=f*s+h*c,d=f*c-h*s,k=Math.min(1,(f<0?12:55)/Math.hypot(x,d))
 assert(Math.abs(x*k-rust.sample270(0))<1e-9&&Math.abs(d*k-rust.sample270(1))<1e-9)
}
console.log('RESULT 10000 movement samples OK')
