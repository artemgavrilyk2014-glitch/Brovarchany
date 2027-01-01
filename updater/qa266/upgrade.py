from pathlib import Path as P
import re
old=P('multi.js').read_text()
mp=old.split('let cars=new Map()')[0]+P('fleet.js').read_text()
mp=mp.replace('active=false;seq++','active=false;clear();seq++').replace('Шашки · Онлайн','Спільний заїзд').replace('Обери з друзями однаковий код кімнати. Автівки гравців не стикаються. Трафік у кожного свій.','Виберіть однакові режим, маршрут і кімнату. Трафік окремий, без зіткнень між гравцями.')
mp=mp.replace('#mpBox button,#mpBox input{','#mpBox select{display:block;width:100%;margin:4px 0 9px}#mpBox button,#mpBox input,#mpBox select{')
mp=mp.replace('<div style="display:grid;grid-template-columns:1.3fr','''<label id="mpChoose">Режим<select id="mpMode">
<option value="trafficStart">Шашки</option><option value="passStart">Переслідування</option>
<option value="avalancheStart">Лавина</option><option value="chillStart">Подорожі · вибір маршруту</option>
<option value="pass26">Броварський спуск</option><option value="daily22">Виклик дня</option>
<option value="garage21">Гараж і кар’єра · вибір авто</option>
</select></label>
<div style="display:grid;grid-template-columns:1.3fr''')
mp=mp.replace("$('mpBox').showModal()", """$('mpChoose').hidden=active
 $('mpName').disabled=$('mpRoom').disabled=active
 $('mpBox').showModal()""").replace("active=false;clear();seq++","active=false;clear();$('mpChoose').hidden=false;$('mpName').disabled=$('mpRoom').disabled=false;seq++")
mp=mp.replace("if(!window.broRace?.inRace())$('trafficStart')?.click()", """if(!window.mkrEnduro&&!window.broRace?.inRace())$($('mpMode').value)?.click()""")
mp=mp.replace("state={}","state={track:'lobby'}").replace('if(!active||j.menu||j.garage)','if(!active||j.menu||j.garage)').replace("+' у кімнаті'", "+' · '+({'traffic':'Шашки',chase:'Погоня',avalanche:'Лавина',daily:'Виклик дня',enduro:'Спуск','chill:mokriany':'Броварчани','chill:boryslav':'Борислав','chill:drohobych':'Дрогобич','chill:truskavets':'Трускавець'}[state.track]||'Меню')")
mp=mp.replace(' #mpHud{bottom:', ' #mpHud{z-index:2147483600;bottom:').replace('if(!active||mode', 'if(!active||mode')
mp=mp.replace("const t=setTimeout(()=>reject", "const t=setTimeout(()=>reject")
P('multi266.js').write_text(mp)
s=P('game.bin').read_text()
def edit(x,y):
 global s
 assert s.count(x)==1,(x[:42],s.count(x))
 s=s.replace(x,y)
edit(old,mp)
edit('function kU(Q,A=[])', '''function* buildPeer26(holder,id){
 if(!fD.includes(id))return null;
 const iter=stepMake26(holder,id);
 const model=iter?(yield* iter):an(holder,id);
 lacquer25(model,id,holder.userData.fleetEconomy);
 model.userData.preview?.(false);
 return model
}
function kU(Q,A=[])''')
edit('window.mpFrame?.(wA,C,J,Iw)','window.mpFrame?.(wA,C,J,Iw,buildPeer26)')
edit('function setRide(key){','''function* peerRide26(holder,key){
 if(!choices.includes(key))return null;
 const ride=(key==="beskyd"||key==="granit")?makeBeskyd8(T,holder,key):rigs26[key]?makeQuad26(T,holder,key):makeBike(T,holder,key);
 return ride.root
}
function setRide(key){''')
edit('bike.update(x);o.updateMatrixWorld(true);parkRidge26(o);','bike.update(x);window.mpHill?.(T,scene,id,o,x,mode,dt,peerRide26);o.updateMatrixWorld(true);parkRidge26(o);')
edit('active=false;window.mkrEnduro=0;', 'active=false;window.mpClear?.();window.mkrEnduro=0;')
edit('inRace:()=>IA.mode==="traffic"&&!IA.menu','inRace:()=>!IA.menu')
s=s.replace('2.6.5','2.6.6') if s.count('2.6.5')==s.count('Броварчани 2.6.5')+s.count('Brovarchany 2.6.5') else s.replace('Броварчани 2.6.5','Броварчани 2.6.6').replace('Brovarchany 2.6.5','Brovarchany 2.6.6')
P('new.bin').write_text(s)
