const cars=new Map(),bases=new Map(),failures=new Map()
let world,lighting,lastTrack='',nextBuild=0
function release(root){
 if(!root)return
 root.removeFromParent()
 const all=new Set()
 root.traverse(o=>{
  if(o.isMesh&&o.geometry)all.add(o.geometry)
  for(const mat of [].concat(o.material||[])){
   if(!mat||all.has(mat))continue
   all.add(mat)
   for(const t of Object.values(mat))if(t?.isTexture&&t.isCanvasTexture)all.add(t)
  }
 })
 all.forEach(v=>v.dispose?.())
}
function drop(id){
 const m=cars.get(id);if(!m)return
 m.removeFromParent();m.tag.material.map.dispose();m.tag.material.dispose()
 m.entry.refs--;m.entry.used=performance.now();cars.delete(id)
}
function clear(){
 for(const id of cars.keys())drop(id)
 for(const b of bases.values()){release(b.model);release(b.holder)}
 bases.clear();lighting?.removeFromParent();lighting=world=null;lastTrack='';nextBuild=0
}
window.mpClear=clear
function copyNode(root){
 const data=[]
 root.traverse(o=>{data.push([o,o.userData]);o.userData={}})
 try{return root.clone(true)}finally{for(const [o,d] of data)o.userData=d}
}
function build(T,scene,p,factory,pass,time){
 const key=(pass?'pass:':'auto:')+p.model
 if(!p.model||time<(failures.get(key)||0))return
 let b=bases.get(key)
 if(!b){
  if(time<nextBuild)return
  const holder=new T.Group()
  holder.userData.fleetEconomy=!!(window.broLow||window.broUltraFPS||navigator.deviceMemory<=3)
  b={holder,refs:0,used:time}
  bases.set(key,b)
 }
 if(!b.model){
  if(time<nextBuild)return
  try{
   if(!b.job)b.job=factory(b.holder,p.model)
   if(!b.job)throw Error('unknown vehicle')
   const start=performance.now()
   let part
   do{part=b.job.next()}while(!part.done&&performance.now()-start<3)
   nextBuild=time+1
   b.used=time;if(!part.done)return
   b.model=part.value;b.model.visible=true
   b.model.traverse(o=>{o.castShadow=false;o.receiveShadow=false})
   nextBuild=time+100;b.job=null
  }catch(e){console.warn('Garage model',key,e);release(b.holder);bases.delete(key);failures.set(key,time+10000);return}
 }
 const m=new T.Group()
 m.name='Online / '+key;m.entry=b;m.modelID=p.model;m.nick=p.name
 const instance=b.refs?copyNode(b.model):b.model
 b.refs++;m.add(instance)
 const c=document.createElement('canvas');c.width=384;c.height=72
 const ctx=c.getContext('2d');ctx.fillStyle='#061622e6';ctx.fillRect(0,0,384,72);ctx.fillStyle='#99ffe6';ctx.font='bold 34px sans-serif';ctx.textAlign='center';ctx.fillText(p.name,192,48,362)
 const tag=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}))
 tag.position.y=p.model==='bus'?3.35:pass?2.75:2.5;tag.scale.set(3.6,.68,1)
 m.add(tag);m.tag=tag;scene.add(m);cars.set(p.id,m)
 if(!pass&&!lighting){
  lighting=new T.Group()
  const sun=new T.DirectionalLight(0xffe6c8,1.75)
  sun.position.set(5,9,4)
  lighting.add(new T.HemisphereLight(0xd9ebff,0x848796,1.52),sun);scene.add(lighting)
 }
 return m
}
function render(T,scene,local,height,dt,factory,pass){
 const now=performance.now()
 if(world!==scene||lastTrack!==local.track){clear();world=scene;lastTrack=local.track}
 const keep=new Set()
 if(now-seen<3800)for(const p of peers){
  if(!p.drive||p.track!==local.track||now-p.time>2200||!p.model)continue
  const target=predict(p,now),exists=cars.has(p.id)
  if(Math.abs(target.d-local.d)>(exists?165:145)||Math.abs(target.x-local.x)>(exists?75:65))continue
  keep.add(p.id)
  let m=cars.get(p.id)
  if(m&&(m.modelID!==p.model||m.nick!==p.name)){drop(p.id);m=null}
  if(!m){m=build(T,scene,p,factory,pass,now);if(!m)continue}
  const u=m.userData;follow(u,p,target,now)
  const x=u.x-local.x,z=local.d-u.d
  m.visible=x*x+z*z>(pass?2:6)*(m.visible?0.70:1.16)
  if(pass){
   m.position.set(u.x,u.y,-u.d);m.rotation.set(u.pitch,-u.yaw,u.roll,'YXZ')
  }else{
   const a=Math.cos(local.yaw),b=Math.sin(local.yaw)
   m.position.set(.334+a*x+b*z,height(u.d)-height(local.d)+u.y,-b*x+a*z)
   m.rotation.set(Math.atan(height(u.d+.5)-height(u.d-.5)),local.yaw-u.yaw,u.roll,'YXZ')
  }
 }
 for(const id of cars.keys())if(!keep.has(id))drop(id)
 for(const [id,b] of bases)if(!b.refs&&now-b.used>4000){if(b.model)release(b.model);release(b.holder);bases.delete(id)}
 if(!cars.size&&lighting){lighting.removeFromParent();lighting=null}
}
let lastRPC=''
function discord269(mode,car){
 if(!window.mokrianyDesktop?.presence)return
 const key=[mode,car,active,window.broDiscordOff].join('/')
 if(key===lastRPC)return
 lastRPC=key
 window.mokrianyDesktop.presence(window.broDiscordOff?null:{mode,car,online:active,client:''})
}
if(window.mokrianyDesktop?.presence){
 const update=()=>{window.broDiscordOff=document.getElementById('c-discord269')?.checked===false}
 document.addEventListener('input',e=>{if(e.target.id==='c-discord269'){update();if(window.broDiscordOff)window.mokrianyDesktop.presence(null)}},true)
 setInterval(()=>{
  update()
  const j=window.broState269?.()
  if(!window.mkrEnduro&&j)discord269(j.garage?'garage':j.menu?'home':j.nova269?'nova':j.daily?'daily':j.mode,j.vehicle)
 },1500)
}

window.mpFrame=(T,scene,j,height,factory)=>{
 if(window.mkrEnduro)return
 if(!active||j.menu||j.garage){if(world)clear();state={track:'lobby'};return}
 const q=j.car
 const track=j.nova269?'nova':j.daily?'daily':j.mode==='chill'?'chill:'+j.routeId:j.mode
 state={track,model:j.vehicle,x:q.x,d:q.d,yaw:q.yaw,vx:j.drive?q.vx:0,v:j.drive?q.vd:0,drive:true,y:window.av25?.height||0,roll:window.av25?.roll||0,brake:j.brake}
 render(T,scene,state,height,j.dt||.016,factory,false)
}
window.mpHill=(T,scene,id,o,x,mode,dt,factory)=>{
 discord269(mode==='garage'?'garage':'enduro',id)
 if(!active||mode!=='play'){if(world)clear();state={track:'lobby'};return}
 state={track:'enduro',model:id,x:o.position.x,y:o.position.y,d:-o.position.z,vx:x.vx??x.speed*Math.sin(x.heading),v:x.vd??x.speed*Math.cos(x.heading),yaw:x.heading,pitch:o.rotation.x,roll:o.rotation.z,drive:true}
 render(T,scene,state,null,dt,factory,true)
}
})()
