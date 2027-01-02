let halfRTT=0
const streams=new Map()
function receive(list,before,now){
 const delay=Math.min(500,(now-before)/2)
 halfRTT=halfRTT ? .82*halfRTT+.18*delay:delay
 for(const [id,p] of streams)if(now-p.time>2600)streams.delete(id)
 for(const p of list){
  if(!p.drive||p.age>2300){streams.delete(p.id);continue}
  const prev=streams.get(p.id)
  if(prev&&p.tick<=prev.tick)continue
  const same=prev&&prev.model===p.model&&prev.track===p.track
  let slot=prev?.slot
  if(slot==null){
    const used=new Set(Array.from(streams.values(),o=>o.slot))
    slot=0;while(used.has(slot))slot++
    if(slot>=32)continue
  }
  if(!same)RS270.forget(slot)
  const time=RS270.push(slot,p.tick||now,p.stamp||0,now-delay-p.age-(p.lag||0),p.d,p.x,p.y||0,p.yaw||0,p.pitch||0,p.roll||0,p.v||0,p.vx||0)
  streams.set(p.id,{...p,time,slot})
 }
 return Array.from(streams.values())
}
function predict(p,now){
 RS270.draw_peer(p.slot,now)
 return {d:RS270.sample270(0),x:RS270.sample270(1),y:RS270.sample270(2),yaw:RS270.sample270(3),pitch:RS270.sample270(4),roll:RS270.sample270(5)}
}
