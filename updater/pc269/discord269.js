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
