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
let user,active=false,seq=0,timer,peers=[],seen=0,fail=0,started=false,ourId='',state={},lastToast
function toast(text){let n=$('mpToast');n.textContent=text;n.hidden=false;clearTimeout(lastToast);lastToast=setTimeout(()=>n.hidden=true,4300)}
function info(msg){$('mpMsg').textContent=msg}
function exit(msg){
 active=false;seq++;clearTimeout(timer);peers=[];started=false
 $('mpHud').hidden=true;$('mpJoin').disabled=false;$('mpLeave').hidden=true;$('mpJoin').hidden=false
 if(msg){info(msg);if(!$('mpBox').open)toast(msg)}
 if(user)sendRace(api,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...user,leave:true}),keepalive:true}).catch(()=>{})
}
function open(){
 if(!web){$('mpLocal').hidden=false;$('mpForm').hidden=true}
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
 const text=user.room+' · '+(peers.length+1)+' у кімнаті'
 $('mpHud').textContent=text
 info('ID '+ourId+' · '+text)
 $('mpList').textContent=peers.map(p=>p.name+(p.drive?' · '+Math.round(p.d)+' м':' · у меню')).join('   /   ')||'Ти перший у кімнаті'
 if(!active){
 active=true;$('mpJoin').disabled=false;$('mpJoin').hidden=true;$('mpLeave').hidden=false;$('mpHud').hidden=false
 $('mpBox').close();state={}
 if(!window.broRace?.inRace())$('trafficStart')?.click()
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
 #mpBox button,#mpBox input{padding:9px 12px;border-radius:10px;min-height:40px;color:white;border:1px solid #456174;font:600 16px system-ui;background:#06121e;box-sizing:border-box}
 #mpBox input{display:block;width:100%;margin-top:4px;user-select:text;touch-action:auto}
 #mpBox label{display:block;font-size:13px;color:#b4d7e6;min-width:0}
 #mpBox #mpJoin,#mpBox #mpLeave{width:100%;background:#ffcd85;color:#102033;border:0;margin-top:10px}
 #mpBox #mpMsg{color:#83ebd5;font-weight:600;margin-bottom:0}#mpList{overflow-wrap:anywhere;font-size:13px}
 #mpHud,#mpToast{position:fixed;z-index:9000;background:#071825ef;border:1px solid #68d9c6;color:#a1ffec;border-radius:12px;padding:7px 12px;font-size:clamp(11px,1.45vw,15px);line-height:1.2;max-width:60vw}
 #mpHud{bottom:max(env(safe-area-inset-bottom),6px);left:50%;transform:translateX(-50%);min-height:32px}#mpToast{pointer-events:none;top:20%;left:50%;transform:translateX(-50%)}
 #mpBox [hidden],#mpHud[hidden],#mpToast[hidden]{display:none!important}
 @media(max-height:410px){#mpBox{padding:11px 15px}#mpBox p{margin:5px 0;font-size:13px}}
 `
 document.head.append(style)
 document.body.insertAdjacentHTML('beforeend',`<button hidden id="mpHud"></button><div hidden id="mpToast" role="status"></div>
 <dialog id="mpBox"><div style="display:flex;justify-content:space-between;align-items:center"><h2>Шашки · Онлайн</h2><button id="mpClose" aria-label="Закрити">✕</button></div>
 <div id="mpLocal" hidden><p>Для спільного заїзду відкрий сайт у браузері й натисни «Грати онлайн».</p><p style="user-select:text;overflow-wrap:anywhere">brovarchany.piledquince128.chatgpt.site</p><button id="mpCopy">Скопіювати посилання</button></div>
 <form id="mpForm"><p>Обери з друзями однаковий код кімнати. Автівки гравців не стикаються. Трафік у кожного свій.</p>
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
let cars=new Map()
function car(T,p){
 const group=new T.Group()
 const color=parseInt(p.id.slice(-3),16)%5,paint=[0x13a6cb,0xc43250,0xe5b728,0x4ec598,0x9b80ee][color]
 function box(x,y,z,w,h,l,col,light=false){
 const mesh=new T.Mesh(new T.BoxGeometry(w,h,l),light?new T.MeshBasicMaterial({color:col}):new T.MeshStandardMaterial({color:col,roughness:.45,metalness:.18,emissive:col,emissiveIntensity:.17}))
 mesh.position.set(x,y,z);group.add(mesh);return mesh
 }
 box(0,.59,0,1.84,.65,4.32,paint);box(0,1.11,.08,1.57,.51,2.53,0x142738);box(0,1.39,.08,1.58,.1,2.36,paint)
 box(0,.47,2.18,.53,.15,.04,0xeeeedd,true)
 for(const x of [-1,1]){
 box(x*.67,.78,2.18,.45,.14,.065,0xff1932,true);box(x*.67,.8,-2.18,.44,.12,.06,0xfff7c9,true)
 for(const z of [-1.4,1.4]){
 const m=new T.Mesh(new T.CylinderGeometry(.35,.35,.24,12),new T.MeshBasicMaterial({color:0x101621}))
 m.rotation.z=Math.PI/2;m.position.set(x*.86,.35,z);group.add(m)
 }
 }
 let c=document.createElement('canvas');c.width=384;c.height=72
 let ctx=c.getContext('2d');ctx.fillStyle='#061622e6';ctx.fillRect(0,0,384,72);ctx.fillStyle='#99ffe6';ctx.font='bold 34px sans-serif';ctx.textAlign='center';ctx.fillText(p.name,192,48,362)
 const tag=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}))
 tag.position.y=2.15;tag.scale.set(3.6,.68,1);group.add(tag)
 return group
}
window.mpFrame=(T,scene,j,height)=>{
 const q=j.car,now=performance.now(),live=active&&j.mode==='traffic'&&!j.menu&&!j.garage
 state=live?{x:q.x,d:q.d,yaw:q.yaw,v:j.drive?q.vd:0,drive:true}:{}
 const keep=new Set()
 if(live&&now-seen<3800)for(const p of peers){
 if(!p.drive||p.age>3000)continue
 const elapsed=Math.min(1.1,(now-seen+p.age)/1000)
 const ahead=p.d+p.v*elapsed-q.d,side=p.x-q.x
 if(Math.abs(ahead)>145||Math.abs(side)>55)continue
 keep.add(p.id)
 let m=cars.get(p.id)
 if(!m){m=car(T,p);cars.set(p.id,m);scene.add(m)}
 const a=Math.cos(q.yaw),b=Math.sin(q.yaw)
 const d=p.d+p.v*elapsed
 if(m.userData.d==null||Math.abs(m.userData.d-d)>12){m.userData.d=d;m.userData.x=p.x}
 else{const f=1-Math.exp(-Math.max(.001,j.dt)*9);m.userData.d+=(d-m.userData.d)*f+p.v*j.dt*(1-f);m.userData.x+=(p.x-m.userData.x)*f}
 const x=m.userData.x-q.x,z=q.d-m.userData.d
 m.visible=x*x+z*z>7
 m.position.set(.334+a*x+b*z,height(m.userData.d)-height(q.d),-b*x+a*z)
 m.rotation.y=q.yaw-p.yaw;m.rotation.x=Math.atan((height(m.userData.d+1)-height(m.userData.d-1))/2)
 }
 for(const [id,m] of cars)if(!keep.has(id)){
 m.removeFromParent();m.traverse(o=>{if(o.isMesh)o.geometry.dispose();o.material?.map?.dispose();o.material?.dispose()});cars.delete(id)
 }
}
})()
