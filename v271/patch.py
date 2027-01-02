from pathlib import Path as P
import base64
d=P(__file__).parent
s=(d/'../v270/game.bin').read_text().replace('2.7.0','2.7.1')
def edit(a,b):
 global s
 assert s.count(a)==1,a[:40]
 s=s.replace(a,b)
edit('async function tick(id){',(d/'network.js').read_text()+'async function tick(id){')
edit("active=false;clear();$('mpChoose')","active=false;streams.clear();halfRTT=0;clear();$('mpChoose')")
edit('JSON.stringify({...user,state})','JSON.stringify({...user,state:{...state,stamp:before,lag:halfRTT}})')
edit('peers=data.peers.map(p=>({...p,age:p.age+(seen-before)/2}))','peers=receive(data.peers,before,seen)')
edit('Math.max(80,350-(performance.now()-before)):1200','Math.max(20,(peers.length?165:310)-(performance.now()-before)):900')
edit('yaw:q.yaw,v:j.drive?q.vd:0','yaw:q.yaw,vx:j.drive?q.vx:0,v:j.drive?q.vd:0')
edit('d:-o.position.z,v:x.vd','d:-o.position.z,vx:x.vx??x.speed*Math.sin(x.heading),v:x.vd')
i=s.index('  if(!p.drive||p.track!==local.track')
j=s.index('  keep.add(p.id)',i)
edit(s[i:j],'''  if(!p.drive||p.track!==local.track||now-p.time>2200||!p.model)continue
  const target=predict(p,now),exists=cars.has(p.id)
  if(Math.abs(target.d-local.d)>(exists?165:145)||Math.abs(target.x-local.x)>(exists?75:65))continue
''')
i=s.index('  const u=m.userData,f=')
j=s.index(' for(const id of cars.keys())if(!keep',i)
r=s[s.index('  const x=u.x-local.x',i):j].replace('>(pass?2:6)','>(pass?2:6)*(m.visible?0.70:1.16)').replace('p.pitch||0','u.pitch').replace('p.yaw','u.yaw').replace('p.roll||0','u.roll')
edit(s[i:j],'  const u=m.userData;follow(u,p,target,now)\n'+r)
edit('if(!IA.pickup){if(hA.captions268===false)','let grand271="";if(!IA.pickup){if(hA.captions268===false)')
edit('E=window.didCaption268?.()||E}XA("quip").textContent','E=(grand271=window.didCaption268?.())||E}if(XA("quip").classList.contains("grand271")!==!!grand271)XA("quip").classList.toggle("grand271",!!grand271);XA("quip").textContent')
pic=base64.b64encode((d/'did.webp').read_bytes()).decode()
edit('</head>','''<style>
body #quip.grand271:not(:empty){display:flex;align-items:center;gap:.64em;pointer-events:none;line-height:1.18;box-sizing:border-box;max-width:min(540px,43vw);white-space:normal}
#quip.grand271::before{content:"";flex:none;width:clamp(30px,9vh,62px);aspect-ratio:1;border-radius:50%;border:1px solid #ffcb7c;background:center/cover url(data:image/webp;base64,'''+pic+''')}
@media(orientation:portrait){body #quip.grand271:not(:empty){max-width:88vw;bottom:32vh}}
</style></head>''')
(d/'game.bin').write_text(s)
(d/'fleet.js').write_text(s[s.index('const cars=new Map(),bases'):s.index('</script>',s.index('const cars=new Map(),bases'))])
