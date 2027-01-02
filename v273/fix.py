from pathlib import Path as P
import base64,json,re,hashlib,shutil
from cryptography.hazmat.primitives import hashes,serialization
from cryptography.hazmat.primitives.asymmetric import padding
d=P('web/dist');w=d/'windows'
s=P('v272/game.bin').read_text()
old=P('v271/game.bin').read_text()
def logo(s):
 i=s.index('<svg id="letters"')
 return s[i:s.index('</svg>',i)+6]
s=s.replace(logo(s),logo(old).replace('2.7.1','2.7.3'))
s=s.replace('2.7.2','2.7.3').replace('2.7   /   ','2.7.3   /   ').replace('ЗИМОВІ ДОРОГИ','БРОВАРЧАНИ').replace('WINTER ROADS','BROVARCHANY')
s=s.replace('</head>','''<style>
#netOnline27{display:none!important}
body #home.ax-home #menuBody #gameTitle #letters{width:min(19vw,30vh)!important;height:min(7.1vh,5.9vw)!important;max-width:none;overflow:visible}
body #home.ax-home #gameTitle .uk{display:inline-flex;align-items:center}
html[lang="en"] body #home.ax-home #gameTitle .uk{display:none}
body.menu #poster{filter:saturate(.94) brightness(.7)}
</style></head>''')
i=s.index("br={moon:")
j=s.index("}",i)
poster='data:image/webp;base64,'+base64.b64encode((d/'road.webp').read_bytes()).decode()
s=s[:i]+'br={moon:"'+poster+'",dark:"'+poster+'",day:"'+poster+'"'+s[j:]
s=s.replace('function dG(Q,A){return A();','function dG(Q,A){return A();')
P('v273/game.bin').write_text(s)
for f in w.glob('*.bin'):shutil.move(f,'v272/'+f.name)
for f in d.glob('pc26-*.bin'):shutil.move(f,'v272/'+f.name)
(w/'game.bin').write_bytes(P('v273/game.bin').read_bytes())
(w/'audio26.js').write_bytes(P('v272/audio26.js').read_bytes())
k=serialization.load_pem_private_key(P('Brovarchany-private.pem').read_bytes(),password=None)
payload='273\n'+''.join(hashlib.sha256((w/f).read_bytes()).hexdigest()+'\n' for f in ["game.bin","audio26.js"])
sig=k.sign(('Brovarchany/v1\n'+payload).encode(),padding.PKCS1v15(),hashes.SHA256())
(w/'release.txt').write_text(payload+base64.b64encode(sig).decode()+'\n')
p=d/'index.html'
t=P('v272/home.html').read_text()
t=re.sub('''<button class="btn" id="pc"[^<]*</button>''','',t)
t=re.sub("setup\\('pc'.*?\\);","",t)
t=t.replace('Розпакуй увесь ZIP','Після запуску з інтернетом гра оновиться до 2.7.3. Розпакуй увесь ZIP')
p.write_text(t)
