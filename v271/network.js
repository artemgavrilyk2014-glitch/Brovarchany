let halfRTT=0
const streams=new Map()
function receive(list,before,now){
 const delay=Math.min(400,(now-before)*.5)
 halfRTT=halfRTT ? .82*halfRTT+.18*delay:delay
 for(const p of list){
  if(!p.drive){streams.delete(p.id);continue}
  const prev=streams.get(p.id)
  const same=prev&&prev.model===p.model&&prev.track===p.track
  if(same&&p.tick&&p.tick<=prev.tick)continue
  const estimate=now-delay-p.age-(p.lag||0)
  let time=estimate
  if(same){
   const gap=p.stamp&&prev.stamp?p.stamp-prev.stamp:p.tick-prev.tick
   if(gap>0&&gap<1300){
    const expected=prev.time+gap
    time=expected+Math.max(-14,Math.min(14,(estimate-expected)*.17))
    if(Math.abs(time-estimate)>450)time=estimate
   }
  }
  streams.set(p.id,{...p,time})
 }
 for(const [id,p] of streams)if(now-p.time>3100)streams.delete(id)
 return Array.from(streams.values())
}
function predict(p,now){
 const age=Math.max(0,(now-p.time)/1000)
 const t=Math.min(.35,Math.max(0,age-.6))
 const lead=Math.min(.6,age)+t*(1-t/.7)
 const vx=Math.min(35,Math.max(-35,p.vx||0))
 return {d:p.d+p.v*lead,x:p.x+vx*.31*(1-Math.exp(-age/.31)),vd:p.v*Math.max(0,1-t/.35),vx:vx*Math.exp(-age/.31)}
}
function follow(u,p,target,now){
 const dt=Math.max(0,Math.min(.1,(now-u.frame)/1000))
 const reset=u.frame==null||now-u.frame>850||Math.abs(u.d-target.d)>65||Math.abs(u.x-target.x)>40
 const f=reset?1:1-Math.exp(-dt*8)
 const move=(a,b,v)=>reset?b:a+v*dt*(1-f)+(b-a)*f
 const angle=(a,b=0)=>reset?b:a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*f
 u.d=move(u.d,target.d,target.vd)
 u.x=move(u.x,target.x,target.vx)
 u.y=move(u.y,p.y||0,0)
 u.yaw=angle(u.yaw,p.yaw)
 u.pitch=angle(u.pitch,p.pitch)
 u.roll=angle(u.roll,p.roll)
 u.frame=now
}
