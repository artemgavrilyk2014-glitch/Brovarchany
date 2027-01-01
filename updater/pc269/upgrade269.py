from pathlib import Path as P
import re
s=P('candidate268.bin').read_text()
def edit(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b)
def insert(m):
 v=m.string[m.end():m.end()+70]
 for prefix,val in [('3800,','6800'),('5.28,','9.8'),('"Beskyd"','"Hyundai Santa Fe 2016"'),('{name:"БЕСКИД"',None),('["Турбо V6','["Hyundai Santa Fe 2016 · універсал · AWD","Hyundai Santa Fe 2016 · wagon · AWD",65,72,87]'),('[4880,','[4700,1880,1690,2700,910,370,245,.294,.397,.65,.91,"Hyundai Santa Fe 2016","Hyundai Santa Fe 2016"]'),('"БЕСКИД"','"SANTA FE"'),('[beskydBody','[(...a)=>beskydBody(...a,true),(...a)=>warm26_beskydBody(...a,true)]')]:
  if v.startswith(prefix):return ('santa:'+val+',' if val else '')+'beskyd:'
 return 'get santa(){return this.beskyd},beskyd:'
i=s.index("beskyd:{name:'Бескид'")
s=re.sub(r'\bbeskyd:',insert,s[:i])+s[i:]
edit('"beskyd":43.558','"santa":44.2,"beskyd":43.558')
edit('for(let[Q,A]of Object.entries(r4))','''r4.santa={...r4.beskyd,name:"Hyundai Santa Fe 2016",mass:1885,front:1.24,rear:1.46,track:1.63,radius:.37,cg:.65,topKmh:188,engine:"I4D",transmission:"AT",diesel:true,driveline:.87,redline:4650,boostRPM:1840,coast:1.42,turbo:.17,dyno:[[800,165],[1750,369],[2500,367],[3500,326],[4000,297],[4650,201]],hp:200,vector:26,steer:.84};for(let[Q,A]of Object.entries(r4))''')
s=s.replace('owned.length+"/15','owned.length+"/16').replace('owned.length+" / 14','owned.length+" / 16')
for name in ['function beskydBody','function* warm26_beskydBody']:
 i=s.index(name+'(T,scene,impact,batch)');j=s.index('return car',i)
 z=s[i:j].replace('(T,scene,impact,batch)','(T,scene,impact,batch,santa=false)').replace("car.name='Бескид","car.name=santa?'Hyundai Santa Fe 2016':'Бескид")
 z=z.replace('color:0x101217','color:santa?0x34678a:0x101217').replace('0xb03eff','santa?0xc3ecff:0xb03eff').replace('0x6513ec','santa?0xadcaff:0x6513ec')
 z=z.replace('j<5;j++){\n    let h=.747+.057*j','j<(santa?3:5);j++){\n    let h=santa?.735+.106*j:.747+.057*j').replace('j===2||j===3?satin:dark','santa?chrome:j===2||j===3?satin:dark').replace('h+.015+.009*v','h+.015+(santa?.028:.009)*v')
 z=z.replace('ball(black,p(1,0,y,d),r,r,.018);','''if(santa){
   const oval=(x,h)=>p(1,x*r*1.34,y+h*r*.68,d+.031)
   ball(black,p(1,0,y,d),r*1.34,r*.68,.018)
   cord(chrome,.006,t=>oval(cos(t*tau),sin(t*tau)),40)
   for(let side of [-1,1])cord(chrome,.009,t=>oval(side*.39+.38*(t-.5),1.62*(t-.5)),10)
   cord(chrome,.009,t=>oval(.8*t-.4,.14*sin((t-.5)*PI)),10)
   continue
  }
  ball(black,p(1,0,y,d),r,r,.018);''')
 z=z.replace("tg.fillText('БЕСКИД',263,95)","tg.fillText(santa?'SANTA FE':'БЕСКИД',263,95,470)")
 z=z.replace('car.visible=false;;yield;scene','car.visible=false;scene').replace('car.visible=false;scene.add(car);','''if(santa){
  car.scale.set(.945,.945,.963)
  for(const m of car.children){
   const g=m.geometry,a=g?.attributes.position;if(!a)continue
   for(let k=0;k<a.count;k++){
    const y=a.getY(k),z=a.getZ(k),t=sc(1.03,1.87,y)
    a.setY(k,y-t*(.102+.035*sc(.4,2,z)))
    a.setZ(k,z-t*(.22*sc(1.42,2.22,z)+.09*sc(-.9,.1,-z)))
   }
   a.needsUpdate=true;g.computeBoundingSphere()
  }
 }
 car.visible=false;scene.add(car);''')
 print(name,z[-105:], 'const oval=' in z)
 assert 'car.scale.set(.945' in z and 'const oval=' in z
 s=s[:i]+z+s[j:]
edit('window.broPay=(id,total)=>{','''window.novaPay269=()=>{if(!D||window.mkrImport22||!Q.nova269)return false;v.money+=150;I();if(!D){v.money-=150;return false}K();return true}
window.broPay=(id,total)=>{''')
edit('Q.vehicle=Q.daily?.id||v.active','Q.vehicle=Q.nova269?"bus":Q.daily?.id||v.active')
edit('Q.upgrades=Q.daily?{}:o.tune','Q.upgrades=Q.daily||Q.nova269?{}:o.tune')
edit('function Z3(Q=Mr[hA.modeId],A=null,B=null){','function Z3(Q=Mr[hA.modeId],A=null,B=null,postal=false){')
edit('YT(),IA.job=A,IA.daily=B,B','YT(),IA.nova269=postal,nova269=postal?{target:350,index:0,hold:0}:null,IA.job=A,IA.daily=B,B')
edit('function YT(){','function YT(){endNova269();')
edit('Q==="chill"?hA.routeId:Q==="chase"','postal?"mokriany":Q==="chill"?hA.routeId:Q==="chase"')
edit('Cw("trafficStart",',P('nova.js').read_text()+'Cw("trafficStart",')
edit('let E=IA.pickup?','delivery269();let E=IA.pickup?')
edit('<button id="chillStart"','<div class="duo269"><button id="chillStart"')
edit('<button id="garage21"','''<button id="nova269" type="button"><span>◇</span> Нова пошта</button></div><button id="garage21"''')
edit('#quip:empty{','''#commands .duo269{display:grid;grid-template-columns:54% 1fr;gap:5px;min-height:0}
#commands .duo269 #chillStart{width:100%;height:100%;min-width:0}
#commands .duo269 .roadHint,#commands .duo269 #chillStart svg:last-child{display:none}
#commands #nova269{font:bold clamp(12px,min(1.75vw,3.6vh),24px) system-ui;background:linear-gradient(110deg,#9b1b25,#440e1c);color:white;border:1px solid #e75a60;border-left:4px solid #ff6668;border-radius:12px;padding:0 2px;cursor:pointer;min-height:0}
#parcel269{position:fixed;left:50%;transform:translateX(-50%);top:26%;z-index:46;color:white;background:#360812ea;border-left:4px solid #ff4148;border-radius:7px;padding:5px 10px;font:bold clamp(11px,1.4vw,18px) system-ui;max-width:68vw;pointer-events:none}
#quip:empty{''')
edit('<option value="pass26">','<option value="nova269">Нова пошта · 3 доставки</option><option value="pass26">')
edit("const track=j.daily?'daily'", "const track=j.nova269?'nova':j.daily?'daily'")
edit("chase:'Погоня'", "nova:'Нова пошта',chase:'Погоня'")
s=s.replace('2.6.8','2.6.9')
P('new269.bin').write_text(s)
