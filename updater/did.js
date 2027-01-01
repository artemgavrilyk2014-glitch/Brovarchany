const lines268=[
 ['Ну що, козаче, рушаймо!',"Ready, Cossack? Let’s go!"],
 ['Файно катаєшся!',"Nice driving!"],
 ['Оце обгін! Аж шапка злетіла!',"What a pass! Blew my hat right off!"],
 ['Тихіше, я ще пиріжки везу!',"Slow down, I’ve got pies in here!"],
 ['А я ж казав, що то був паркан!',"I told you that was a fence!"]
]
let line268=-1,from268=0
window.didCaption268=()=>{
 if(!clip||line268<0||A.did26!==1||A.captions268===false||A.stream24||A.muted||!A.voiceVolume||!A.masterVolume||!A.passenger||!A.replies||Q.state!=='running')return ''
 const dt=Q.currentTime-from268
 return dt>=[0,.31,.11,.26,.17][line268]&&dt<[3.09,2.98,3.02,3.15,3.1][line268]?lines268[line268][A.lang==='en'?1:0]:''
}
let clip,decoded,pending,run,passed=0,last=-100,welcomed=false,fast=false,hit=false,alternate=false
const stopGrand=()=>{if(clip){clip.stop();clip=null}}
window.didFrame26=j=>{
 const n=j.traffic?.passes||0, t=Q.currentTime
 if(j.menu||j.garage||run!==j.run){
  stopGrand();run=j.run;passed=0;welcomed=fast=hit=alternate=false;last=-100
  if(j.menu||j.garage)return
 }
 if(A.did26!==1||A.stream24||A.muted||!A.voiceVolume||!A.masterVolume||!A.passenger||!A.replies||Q.state!=='running'||window.mkrEnduro){
  stopGrand();passed=n;return
 }
 if(!decoded){
  if(!pending)pending=Q.decodeAudioData(Uint8Array.from(atob('SOUNDDATA'),c=>c.charCodeAt(0)).buffer).then(v=>decoded=v).catch(()=>{})
  return
 }
 const speak=i=>{
  stopGrand()
  const src=Q.createBufferSource(),gain=Q.createGain()
  gain.gain.value=Math.min(1.4,1.55*Math.pow(wC(A.voiceVolume,10),.6))
  src.buffer=decoded;src.connect(gain);gain.connect(fB)
  src.onended=()=>{src.disconnect();gain.disconnect();if(src===clip)clip=null}
  src.start(0,[0,3.45,6.78,10.1,13.55][i],i===4?3.4:3.29)
  clip=src;line268=i;from268=last=t
 }
 if(j.car.crashed){if(!hit&&welcomed)speak(4);hit=true;return}
 if(!j.drive){stopGrand();return}
 hit=false
 if(n>passed&&(!alternate||t-last>10)){speak(alternate?2:1);alternate=true;welcomed=true}
 else if(!welcomed){speak(0);welcomed=true}
 else if(!fast&&j.car.kmh>140&&t-last>12){speak(3);fast=true}
 passed=n
}
