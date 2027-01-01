from pathlib import Path as P
import base64
s=P('new.bin').read_text()
def edit(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b)
edit('function hQ(uA){','{'+P('did.js').read_text().replace('SOUNDDATA',base64.b64encode(P('did.mp3').read_bytes()).decode())+'}\nfunction hQ(uA){if(A.did26&&!uA.startsWith("pa22_")&&!RQ(uA))return false;')
edit('window.mpFrame?.(wA,C,J,Iw,buildPeer26)','window.didFrame26?.(J),window.mpFrame?.(wA,C,J,Iw,buildPeer26)')
edit('voiceVolume:10,driverVoice:!0','voiceVolume:10,did26:0,driverVoice:!0')
edit('"voiceVolume","driverVoice","liveCabin"', '"voiceVolume","did26","driverVoice","liveCabin"')
edit('${ww("voiceVolume","Гучність голосів","Voice level","range")}','''${jf("did26","Озвучка пасажира","Passenger voice",[["Медова","Medova"],["Дід","Grandpa"],["Вимкнено","Off"]])}
 ${ww("voiceVolume","Гучність голосів","Voice level","range")}''')
edit('W=zA("Медова","Medova");b.hidden=!1','W=A.did26===1?zA("Дід","Grandpa"):zA("Медова","Medova");b.hidden=A.did26===2')
s=s.replace('репліки Медової','репліки пасажира').replace('Mute Medova','Mute passenger').replace('Unmute Medova','Unmute passenger').replace('Медова й водій','Пасажир і водій').replace('Medova and driver','Passenger and driver')
P('new.bin').write_text(s)
