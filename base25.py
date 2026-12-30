import io, struct, hashlib, zlib, zipfile, pathlib
def patch_game(data):
 s=data.decode()
 def edit(before,after):
  nonlocal s
  assert s.count(before)==1,before
  s=s.replace(before,after)
 edit('title="@antypkostreams" aria-label="ANTYPKO · ${Q}"','title="@${Q==="TikTok"?"molwezzo_game":"revazzstreams"}" aria-label="Revazz · ${Q}"')
 edit('class="creatorBar" aria-label="ANTYPKO"','class="creatorBar" aria-label="Revazz"')
 edit('www.tiktok.com/@antypkostreams','www.tiktok.com/@molwezzo_game')
 edit('https://t.me/distonestreams','https://t.me/artem_revazz')
 edit('Telegram · @revazzstreams</small>', 'Telegram · @artem_revazz</small>')
 edit('Запитати дозвіл на створення мода","Request permission to create a mod','Питання про моди · @artem_revazz","Mod questions · @artem_revazz')
 edit('ANTYPKO  ·  @antypkostreams','REVAZZ  ·  @revazzstreams')
 s=s.replace('antypkostreams','revazzstreams').replace('Антипко · Telegram','Revazz · Telegram').replace('Антипко<em>Telegram','Revazz<em>Telegram')
 edit('document.title=zA("Мокряни 2.5","Mokriany 2.5")','document.title=zA("БРОВАРЧАНИ","BROVARCHANY")')
 # Use the actual device profile and keep the desktop studio preset opt-in.
 edit("new URLSearchParams('android=1')","new URLSearchParams(location.search)")
 edit("let studio25enabled=true;","let studio25enabled=false;")
 edit("localStorage.getItem('mk.studio25')!=='off'","localStorage.getItem('mk.studio25')==='on'")
 # Hysteresis avoids repeatedly switching render paths at the threshold.
 edit('let slow=0,warm=0;', '''let slow=0,warm=0,stress=0,recovery=0;
 function reduced(){return hA.quality===4||((!hA.quality||hA.quality===1)&&stress>=2)}''')
 edit('function adjust(fps){','''function adjust(fps){
   if(fps<29){stress=Math.min(2,stress+(fps<22?2:1));recovery=0}
   else if(fps>44){if(++recovery>=5){stress=0;recovery=0}}
   else recovery=0;''')
 edit('function reset(){slow=warm=0}', 'function reset(){slow=warm=stress=recovery=0}')
 edit('small,hi,profile,economy,dpr,adjust','small,hi,profile,economy,reduced,dpr,adjust')
 edit('phone25?(R.ultra?10:[14,23,36][W])','phone25?(phone25.reduced()?6:[12,23,36][W])')
 edit('(!a.ultra||!R||R.vehicle','(!(a.ultra||phone25?.reduced())||!R||R.vehicle')
 edit('a.time-R.time>1.15','a.time-R.time>(a.ultra?1.15:.38)')
 edit('}),a.ultra){Q.setRenderTarget(null),z(F,null)', '}),a.ultra||a.drive&&phone25?.reduced()){Q.setRenderTarget(null),z(F,null)')
 # Limit diagnostic DOM writes, keeping input, physics, score and HUD live.
 edit('let g=XA("driving").dataset;g.mist=', 'let g=XA("driving").dataset;const sampleBro=!phone25||!IA.broStamp||IA.time<IA.broStamp||IA.time-IA.broStamp>=.2;if(sampleBro){IA.broStamp=IA.time;g.mist=')
 edit('toFixed(4);let f=CQ.gear','toFixed(4)}let f=CQ.gear')
 edit('if(g.boost=(CQ.boost','if(sampleBro){g.boost=(CQ.boost')
 edit('g.road=CQ.collision,g.gear!==f','g.road=CQ.collision}if(g.gear!==f')
 return s.encode()

def patch_links(b):
 # Repack every string contiguously. Keep all subsequent DEX sections in place.
 links={b'https://t.me/antypkostreams':b'https://t.me/artem_revazz',
        b'https://t.me/distonestreams':b'https://t.me/revazzstreams',
        b'https://www.tiktok.com/@antypkostreams':b'https://www.tiktok.com/@molwezzo_game'}
 count,ids=struct.unpack_from('<II',b,56)
 offsets=struct.unpack_from('<%dI'%count,b,ids)
 records=[b[o:b.index(b'\0',o)+1] for o in offsets]
 assert all(offsets[k]+len(records[k])==offsets[k+1] for k in range(count-1))
 for old_url,url in links.items():
  records[records.index(bytes([len(old_url)])+old_url+b'\0')]=bytes([len(url)])+url+b'\0'
 end=offsets[-1]+len(records[-1])
 pad=end-offsets[0]-sum(map(len,records))
 # Absorb the size difference as trailing whitespace in the existing JS bridge.
 raw=records[3]
 assert raw[2:].startswith(b'(()=>') and 0<=pad<64
 size=(raw[0]&127)+(raw[1]<<7)+pad
 records[3]=bytes([(size&127)|128,size>>7])+raw[2:-1]+b' '*pad+b'\0'
 out=bytearray(b)
 pos=offsets[0]
 for j,record in enumerate(records):
  struct.pack_into('<I',out,ids+j*4,pos)
  out[pos:pos+len(record)]=record
  pos+=len(record)
 assert pos==end and len(out)==len(b)
 return bytes(out)

P=pathlib.Path
src=b''.join(p.read_bytes() for p in sorted(P('source').glob('game.zip.*')))
assert hashlib.sha256(src).hexdigest()=='1f02b3f47a78add5f04715139b5004d2fb5455059e77074a3a21f7f1afb09e83'
z=zipfile.ZipFile(io.BytesIO(src))
old='ua.antypko.mokriany2.dodomu'
new='ua.revazz.brovarchany.drive'
def i(x):return struct.pack('<I',x)
out=io.BytesIO()
with zipfile.ZipFile(out,'w') as apk:
 for entry in z.infolist():
  n=entry.filename.removeprefix('brovarchany/')
  if entry.is_dir() or n.startswith('META-INF/'):continue
  b=z.read(entry)
  if n=='res/drawable/dodomu.xml':
   n='res/drawable/dodomu.png'
   b=P('icon.png').read_bytes()
  if n in ['AndroidManifest.xml','resources.arsc']:
   b=b.replace(old.encode('utf-16le'),new.encode('utf-16le'))
  if n=='AndroidManifest.xml':
   assert b.count(i(0x5017))==1
   b=b.replace(i(0x5017),i(0x501a))
  if n=='resources.arsc':
   b=b.replace(b'dodomu.xml',b'dodomu.png')
   for name in ['Мокряни 2.5 • Додому','Mokriany 2.5 • Dodomu']:
    a=bytes([len(name),len(name.encode())])+name.encode()
    assert b.count(a)==1
    b=b.replace(a,(bytes([10,20])+'БРОВАРЧАНИ'.encode()).ljust(len(a),b'\0'))
  if n=='classes.dex':
   b=b.replace(old.replace('.','/').encode(),new.replace('.','/').encode())
   b=patch_links(b)
   b=b[:12]+hashlib.sha1(b[32:]).digest()+b[32:]
   b=b[:8]+i(zlib.adler32(b[12:]))+b[12:]
  if n.startswith('assets/'):
   p=P('Windows')/n[7:]
   p.parent.mkdir(exist_ok=True,parents=True)
   if p.name=='index.html':
    start=b.index(b"function dG(Q,A){")
    end=b.index(b"var lI=Q=>",start)
    b=b[:start]+b'function dG(Q,A){try{sessionStorage.removeItem("mkr.private25.return22")}catch{}window.introShowing21=false;requestAnimationFrame(()=>A())}'+b[end:]
    b=b.replace('<title>Броварчани 2.5</title>'.encode(),'<title>БРОВАРЧАНИ</title>'.encode())
    b=patch_game(b)
    p.write_bytes(b.replace(b'</head>',b'<link rel="icon" href="icon.ico"></head>'))
   else:p.write_bytes(b)
  info=zipfile.ZipInfo(n)
  info.create_system=3
  pad=(-(out.tell()+30+len(n)))%4
  if pad:info.extra=struct.pack('<HH',0xcafe,pad)+bytes(pad)
  apk.writestr(info,b)
P('Windows/icon.ico').write_bytes(P('icon.ico').read_bytes())
data=out.getvalue()
offset=int.from_bytes(data[-6:-2],'little')
if P('signature.bin').exists():
 block=P('signature.bin').read_bytes()
 result=data[:offset]+block+data[offset:-6]+i(offset+len(block))+data[-2:]
 assert hashlib.sha256(result).hexdigest()==P('apk.sha256').read_text().strip()
 P('Brovarchany.apk').write_bytes(result)
else:P('unsigned.apk').write_bytes(data)
