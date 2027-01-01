'use strict'
const net=require('node:net')
const {randomUUID}=require('node:crypto')
const modes={home:'Головне меню',garage:'Гараж',traffic:'Шашки',chase:'Переслідування',avalanche:'Лавина',chill:'Подорожі',nova:'Нова пошта',daily:'Виклик дня',enduro:'Броварський спуск'}
const cars={legend:'Legend',arc:'ARC 01',burevii:'Burevii',hrom:'Hromovyk',lanok:'Lanok',rys:'Rys',obrii:'Obrii',rossad:'Rossad',granit:'Granit 900',beskyd:'Beskyd',bus:'Турбодизельний бус',magnat:'Magnat',sapsan:'Sapsan',siaivo:'Siaivo',impuls:'Impulse',santa:'Hyundai Santa Fe 2016',teren:'Терен',hrim:'Грім',vovk:'Вовк',vepr:'Вепр',krechet:'Кречет'}
function frame(op,data){
 const b=Buffer.from(JSON.stringify(data)),h=Buffer.alloc(8)
 h.writeUInt32LE(op);h.writeUInt32LE(b.length,4)
 return Buffer.concat([h,b])
}
function presence(app,ipc,page,custom){
 let pipe,ready=false,id='',value='',last='',attempt=0,timer,when=0,start=0,mode=''
 function write(activity){
  if(ready&&pipe?.writable)pipe.write(frame(1,{cmd:'SET_ACTIVITY',nonce:randomUUID(),args:{pid:process.pid,activity}}))
 }
 function clear(){
  clearTimeout(timer);timer=null;write(null);const p=pipe;pipe=null;ready=false;id=last=value='';p?.end()
 }
 function flush(){
  if(!id||!value)return
  if(!pipe)return connect()
  if(!ready||value===last)return
  const wait=when+5000-Date.now()
  if(wait>0){clearTimeout(timer);timer=setTimeout(flush,wait);return}
  write(JSON.parse(value));when=Date.now();last=value
 }
 function connect(){
  if(!id||pipe)return
  const p=pipe=net.createConnection('\\\\.\\pipe\\discord-ipc-'+attempt)
  let buf=Buffer.alloc(0)
  p.setTimeout(5000,()=>p.destroy())
  p.on('connect',()=>p.write(frame(0,{v:1,client_id:id})))
  p.on('error',()=>p.destroy())
  p.on('close',()=>{
   if(pipe!==p)return
   pipe=null;ready=false;last='';attempt=(attempt+1)%10
   timer=setTimeout(connect,attempt?350:20000)
  })
  p.on('data',b=>{
   if(pipe!==p)return
   buf=Buffer.concat([buf,b])
   while(buf.length>=8){
    const op=buf.readUInt32LE(),len=buf.readUInt32LE(4)
    if(len>262144)return p.destroy()
    if(buf.length<8+len)return
    let msg
    try{msg=JSON.parse(buf.subarray(8,8+len).toString())}catch{return p.destroy()}
    buf=buf.subarray(8+len)
    if(op===3)p.write(frame(4,msg))
    if(op===2)return p.destroy()
    if(op===1&&msg?.evt==='READY'){ready=true;p.setTimeout(0);attempt=0;flush()}
   }
  })
 }
 ipc.on('bro:presence',(e,info)=>{
  if(page.isDestroyed()||e.sender!==page||e.senderFrame!==page.mainFrame)return
  if(!info)return clear()
  const client=custom||info.client
  if(typeof client!=='string'||!/^\d{17,20}$/.test(client)||!Object.hasOwn(modes,info.mode))return
  if(id!==client){clear();id=client}
  if(info.mode!==mode){start=Math.floor(Date.now()/1000);mode=info.mode}
  const car=Object.hasOwn(cars,info.car)?cars[info.car]:''
  value=JSON.stringify({type:0,details:modes[mode],state:[info.online?'Онлайн':'Соло',mode==='home'?'':car].filter(Boolean).join(' · '),timestamps:{start},buttons:[{label:'Грати в Броварчани',url:'https://brovarchany.piledquince128.chatgpt.site/'}]})
  if(!pipe&&timer)return
  flush()
 })
 page.on('destroyed',clear);page.on('render-process-gone',clear);app.on('before-quit',clear)
}
module.exports={presence,frame}
