(()=>{
const api='https://brovarchany-online.piledquince128.chatgpt.site/sync'
const $=i=>document.getElementById(i)
const native=!!window.RevazzRace?.sync||!!window.mokrianyDesktop?.race
let tx=0
function sendRace(url,options){
 if(!native)return fetch(url,options)
 if(window.mokrianyDesktop?.race)return window.mokrianyDesktop.race(options.body).then(r=>new Response(r.body,{status:r.status}))
 return new Promise((resolve,reject)=>{
  const n=++tx
  const t=setTimeout(()=>reject(Error('timeout')),6200)
  window.broResponse=(id,status,body)=>{if(id===n){clearTimeout(t);resolve(new Response(body,{status}))}}
  window.RevazzRace.sync(n,options.body)
 })
}
const web=native||location.hostname==='brovarchany.piledquince128.chatgpt.site'
let user,active=false,seq=0,timer,peers=[],seen=0,fail=0,started=false,ourId='',state={track:'lobby'},lastToast
function toast(text){let n=$('mpToast');n.textContent=text;n.hidden=false;clearTimeout(lastToast);lastToast=setTimeout(()=>n.hidden=true,4300)}
function info(msg){$('mpMsg').textContent=msg}
function exit(msg){
 active=false;clear();$('mpChoose').hidden=false;$('mpName').disabled=$('mpRoom').disabled=false;seq++;clearTimeout(timer);peers=[];started=false
 $('mpHud').hidden=true;$('mpJoin').disabled=false;$('mpLeave').hidden=true;$('mpJoin').hidden=false
 if(msg){info(msg);if(!$('mpBox').open)toast(msg)}
 if(user)sendRace(api,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...user,leave:true}),keepalive:true}).catch(()=>{})
}
function open(){
 if(!web){$('mpLocal').hidden=false;$('mpForm').hidden=true}
 $('mpChoose').hidden=active
 $('mpName').disabled=$('mpRoom').disabled=active
 $('mpBox').showModal()
}
async function tick(id){
 if(id!==seq)return
 const ctrl=new AbortController,timeout=setTimeout(()=>ctrl.abort(),6000),before=performance.now()
 try{
 const r=await sendRace(api,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...user,state}),signal:ctrl.signal})
 const data=await r.json()
 if(id!==seq)return
 if(!r.ok){exit(data.error||'Сервер недоступний');return}
 seen=performance.now();fail=0;ourId=data.id;peers=data.peers.map(p=>({...p,age:p.age+(seen-before)/2}))
 const text=user.room+' · '+(peers.length+1)+' · '+({'traffic':'Шашки',chase:'Погоня',avalanche:'Лавина',daily:'Виклик дня',enduro:'Спуск','chill:mokriany':'Броварчани','chill:boryslav':'Борислав','chill:drohobych':'Дрогобич','chill:truskavets':'Трускавець'}[state.track]||'Меню')
 $('mpHud').textContent=text
 info('ID '+ourId+' · '+text)
 $('mpList').textContent=peers.map(p=>p.name+(p.drive?' · '+Math.round(p.d)+' м':' · у меню')).join('   /   ')||'Ти перший у кімнаті'
 if(!active){
 active=true;$('mpJoin').disabled=false;$('mpJoin').hidden=true;$('mpLeave').hidden=false;$('mpHud').hidden=false
 $('mpBox').close();state={track:'lobby'}
 if(!window.mkrEnduro&&!window.broRace?.inRace())$($('mpMode').value)?.click()
 toast('Твій ID · '+ourId+'   /   '+user.room)
 }
 if(data.total>0){const sum=window.broPay?.(ourId,data.total);if(sum>0)toast('Від Revazz   +'+sum.toLocaleString('uk-UA')+' ₴')}
 }catch{
 if(id!==seq)return
 if(!active||++fail>5){exit('Немає зв’язку із сервером. Спробуй ще раз.');return}
 $('mpHud').textContent='Відновлюємо зв’язок…'
 }finally{clearTimeout(timeout)}
 if(seq===id)timer=setTimeout(()=>tick(id),fail?1400:state.drive?Math.max(80,350-(performance.now()-before)):1200)
}
function setup(){
 const style=document.createElement('style')
 style.textContent=`
 #mpBox,#mpHud,#mpToast,#mpButton{font-family:system-ui,sans-serif;letter-spacing:normal;color:#eff9ff}
 #mpButton{color:#8af6cf!important;background:#0a352fcf!important;border:1px solid #57c3ae!important;padding:5px 10px!important;font-weight:750;font-size:clamp(11px,1.45vw,16px)!important;min-height:32px;white-space:nowrap}
 #mpBox{margin:auto;width:min(430px,93vw);max-height:92dvh;box-sizing:border-box;background:linear-gradient(140deg,#172d40,#081423);border:1px solid #557082;border-radius:19px;padding:20px;overflow:auto;text-align:left;font-size:15px;line-height:1.4;touch-action:pan-y}
 #mpBox::backdrop{background:#010916d9}
 #mpBox h2{margin:0;font-size:21px}#mpBox p{margin:10px 0;color:#c0d1df}
 #mpBox select{display:block;width:100%;margin:4px 0 9px}#mpBox button,#mpBox input,#mpBox select{padding:9px 12px;border-radius:10px;min-height:40px;color:white;border:1px solid #456174;font:600 16px system-ui;background:#06121e;box-sizing:border-box}
 #mpBox input{display:block;width:100%;margin-top:4px;user-select:text;touch-action:auto}
 #mpBox label{display:block;font-size:13px;color:#b4d7e6;min-width:0}
 #mpBox #mpJoin,#mpBox #mpLeave{width:100%;background:#ffcd85;color:#102033;border:0;margin-top:10px}
 #mpBox #mpMsg{color:#83ebd5;font-weight:600;margin-bottom:0}#mpList{overflow-wrap:anywhere;font-size:13px}
 #mpHud,#mpToast{position:fixed;z-index:9000;background:#071825ef;border:1px solid #68d9c6;color:#a1ffec;border-radius:12px;padding:7px 12px;font-size:clamp(11px,1.45vw,15px);line-height:1.2;max-width:60vw}
 #mpHud{z-index:2147483600;bottom:max(env(safe-area-inset-bottom),6px);left:50%;transform:translateX(-50%);min-height:32px}#mpToast{pointer-events:none;top:20%;left:50%;transform:translateX(-50%)}
 #mpBox [hidden],#mpHud[hidden],#mpToast[hidden]{display:none!important}
 @media(max-height:410px){#mpBox{padding:11px 15px}#mpBox p{margin:5px 0;font-size:13px}}
 `
 document.head.append(style)
 document.body.insertAdjacentHTML('beforeend',`<button hidden id="mpHud"></button><div hidden id="mpToast" role="status"></div>
 <dialog id="mpBox"><div style="display:flex;justify-content:space-between;align-items:center"><h2>Спільний заїзд</h2><button id="mpClose" aria-label="Закрити">✕</button></div>
 <div id="mpLocal" hidden><p>Для спільного заїзду відкрий сайт у браузері й натисни «Грати онлайн».</p><p style="user-select:text;overflow-wrap:anywhere">brovarchany.piledquince128.chatgpt.site</p><button id="mpCopy">Скопіювати посилання</button></div>
 <form id="mpForm"><p>Виберіть однакові режим, маршрут і кімнату. Трафік окремий, без зіткнень між гравцями.</p>
 <label id="mpChoose">Режим<select id="mpMode">
<option value="trafficStart">Шашки</option><option value="passStart">Переслідування</option>
<option value="avalancheStart">Лавина</option><option value="chillStart">Подорожі · вибір маршруту</option>
<option value="pass26">Броварський спуск</option><option value="daily22">Виклик дня</option>
<option value="garage21">Гараж і кар’єра · вибір авто</option>
</select></label>
<div style="display:grid;grid-template-columns:1.3fr 1fr;gap:10px"><label>Твій нік<input id="mpName" maxlength="16" minlength="2" required autocomplete="off"></label><label>Кімната<input id="mpRoom" required maxlength="12" value="BRO" autocomplete="off"></label></div>
 <p id="mpMsg" role="status">BRO — загальна кімната</p><div id="mpList"></div>
 <button id="mpJoin">Приєднатися до заїзду</button><button hidden type="button" id="mpLeave">Вийти з онлайну</button></form></dialog>`)
 const btn=document.createElement('button');btn.id='mpButton';btn.textContent='● Онлайн';btn.onclick=open
 const mount=()=>{const a=document.querySelector('#home .actions');if(a&&!btn.isConnected)a.prepend(btn)}
 mount();new MutationObserver(mount).observe($('home'),{childList:true,subtree:true})
 $('mpCopy').onclick=async()=>{try{await navigator.clipboard.writeText('https://brovarchany.piledquince128.chatgpt.site/play?online=1');$('mpCopy').textContent='Скопійовано'}catch{$('mpCopy').textContent='Відкрий посилання вручну'}}
 $('mpClose').onclick=()=>$('mpBox').close();$('mpHud').onclick=open;$('mpLeave').onclick=()=>exit('Від’єднано')
 $('mpBox').addEventListener('keydown',e=>e.stopPropagation())
 try{$('mpName').value=localStorage.broNickname||'';$('mpRoom').value=localStorage.broRoom||'BRO'}catch{}
 $('mpForm').onsubmit=e=>{
 e.preventDefault()
 if(active||$('mpJoin').disabled)return
 const name=$('mpName').value.trim(),room=$('mpRoom').value.trim().toUpperCase()
 if(!/^[-_а-яіїєґa-z0-9 ]{2,16}$/iu.test(name)||!/^[-_A-Z0-9]{1,12}$/.test(room)){info('Нік — 2–16 символів. Код кімнати — латиниця або цифри.');return}
 try{
 const token=localStorage.broIdentity||(localStorage.broIdentity=Array.from(crypto.getRandomValues(new Uint8Array(24)),x=>x.toString(16).padStart(2,'0')).join(''))
 localStorage.broNickname=name;localStorage.broRoom=room;user={token,name,room}
 }catch{info('Дозволь збереження даних сайту');return}
 $('mpJoin').disabled=true;info('Підключення…');tick(++seq)
 }
 if(web&&new URLSearchParams(location.search).get('online')==='1')open()
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup);else setup()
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
  if(!p.drive||p.track!==local.track||p.age>3000||!p.model)continue
  const elapsed=Math.min(1.1,(now-seen+p.age)/1000)
  const d=p.d+p.v*elapsed
  if(Math.abs(d-local.d)>145||Math.abs(p.x-local.x)>65)continue
  keep.add(p.id)
  let m=cars.get(p.id)
  if(m&&(m.modelID!==p.model||m.nick!==p.name)){drop(p.id);m=null}
  if(!m){m=build(T,scene,p,factory,pass,now);if(!m)continue}
  const u=m.userData,f=1-Math.exp(-Math.max(.001,dt)*11)
  if(u.d==null||Math.abs(u.d-d)>12){u.d=d;u.x=p.x;u.y=p.y||0}
  else{u.d+=(d-u.d)*f+p.v*dt*(1-f);u.x+=(p.x-u.x)*f;u.y+=((p.y||0)-u.y)*f}
  const x=u.x-local.x,z=local.d-u.d
  m.visible=x*x+z*z>(pass?2:6)
  if(pass){
   m.position.set(u.x,u.y,-u.d);m.rotation.set(p.pitch||0,-p.yaw,p.roll||0,'YXZ')
  }else{
   const a=Math.cos(local.yaw),b=Math.sin(local.yaw)
   m.position.set(.334+a*x+b*z,height(u.d)-height(local.d)+u.y,-b*x+a*z)
   m.rotation.set(Math.atan(height(u.d+.5)-height(u.d-.5)),local.yaw-p.yaw,p.roll||0,'YXZ')
  }
 }
 for(const id of cars.keys())if(!keep.has(id))drop(id)
 for(const [id,b] of bases)if(!b.refs&&now-b.used>4000){if(b.model)release(b.model);release(b.holder);bases.delete(id)}
 if(!cars.size&&lighting){lighting.removeFromParent();lighting=null}
}
window.mpFrame=(T,scene,j,height,factory)=>{
 if(window.mkrEnduro)return
 if(!active||j.menu||j.garage){if(world)clear();state={track:'lobby'};return}
 const q=j.car
 const track=j.daily?'daily':j.mode==='chill'?'chill:'+j.routeId:j.mode
 state={track,model:j.vehicle,x:q.x,d:q.d,yaw:q.yaw,v:j.drive?q.vd:0,drive:true,y:window.av25?.height||0,roll:window.av25?.roll||0,brake:j.brake}
 render(T,scene,state,height,j.dt||.016,factory,false)
}
window.mpHill=(T,scene,id,o,x,mode,dt,factory)=>{
 if(!active||mode!=='play'){if(world)clear();state={track:'lobby'};return}
 state={track:'enduro',model:id,x:o.position.x,y:o.position.y,d:-o.position.z,v:x.vd??x.speed*Math.cos(x.heading),yaw:x.heading,pitch:o.rotation.x,roll:o.rotation.z,drive:true}
 render(T,scene,state,null,dt,factory,true)
}
})()
