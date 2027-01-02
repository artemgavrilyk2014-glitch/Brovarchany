from pathlib import Path as P
import re,json,base64,zipfile
d=P('v272')
s=(d/'input.html').read_text()
audio=[]
def extract(m):
 audio.append(m[1])
 return 'window.BroAudio['+str(len(audio)-1)+']'
s=re.sub('"('+'data:audio/[A-Za-z0-9-]+;base64,[A-Za-z0-9+/=]+)"',extract,s)
print('audio',len(audio))
(d/'audio26.js').write_text('window.BroAudio='+json.dumps(audio,separators=(',',':'))+';')
with zipfile.ZipFile('upload/Mokriany-2.7-Standard.zip') as z:
 geo={P(n).stem:base64.b64encode(z.read(n)).decode() for n in z.namelist() if n.startswith('assets/geo/') and n.endswith('.bin')}
 for n in z.namelist():
  if n.startswith('assets/geo/') and n.endswith('.txt'):(d/P(n).name).write_bytes(z.read(n))
(d/'geo.js').write_text('window.BroGeo='+json.dumps(geo,separators=(',',':'))+';')
s=s.replace('<meta charset="utf-8">','<meta charset="utf-8"><script src="audio26.js"></script><script src="geo.js"></script>')
i=s.index(" const url=new URL('/geo/")
j=s.index('   const payload=JSON.parse',i)
s=s[:i]+''' const work=(async()=>{
   const data=Uint8Array.from(atob(window.BroGeo[i+'_'+j]),c=>c.charCodeAt(0));
'''+s[j:]
s=s[:s.index('   if(cache&&!res.headers')] +s[s.index('   stats.packs++',i):]
s=s.replace('a=p.get("mk26")','a=window.broInstall||p.get("mk26")').replace('ios?"iphone":"android"','ios?"iphone":"desktop"')
s=s.replace('function dG(Q,A){','function dG(Q,A){return A();')
s=s.replace("const can=()=>!!device","const can=()=>false&&!!device").replace("https://mokriany-2-7.breezyaphid513.chatgpt.site/api/mk27","about:blank").replace("if(!user.seen)window.mk27open?.('first');","")
s=s.replace('ua.antypko.mokriany','ua.revazz.brovarchany').replace('www.tiktok.com/@antypkostreams','www.tiktok.com/@molwezzo_game').replace('antypkostreams','revazzstreams').replace('ANTYPKOSTREAMS','revazzstreams').replace('distonestreams','artem_revazz').replace('ANTYPKO','Revazz').replace('Антипко','Revazz').replace('antypko','revazz')
s=s.replace('Мокрянський','Броварський').replace('МОКРЯНСЬКИЙ','БРОВАРСЬКИЙ').replace('Мокряни','Броварчани').replace('МОКРЯНИ','БРОВАРЧАНИ').replace('Мокрян','Броварчан').replace('MokrianySave','_SAVEKEY_').replace('Mokriany','Brovarchany').replace('_SAVEKEY_','MokrianySave').replace('MOKRIANY','BROVARCHANY')
s=s.replace('Броварчани 2.7','Броварчани 2.7.2').replace('Brovarchany 2.7','Brovarchany 2.7.2').replace('15 авто','16 авто')
(d/'base').write_text(s)
