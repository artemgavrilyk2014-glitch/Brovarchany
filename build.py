import io, struct, hashlib, zlib, zipfile, pathlib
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
   b=b.replace(i(0x5017),i(0x5018))
  if n=='resources.arsc':
   b=b.replace(b'dodomu.xml',b'dodomu.png')
   for name in ['Мокряни 2.5 • Додому','Mokriany 2.5 • Dodomu']:
    a=bytes([len(name),len(name.encode())])+name.encode()
    assert b.count(a)==1
    b=b.replace(a,(bytes([10,20])+'БРОВАРЧАНИ'.encode()).ljust(len(a),b'\0'))
  if n=='classes.dex':
   b=b.replace(old.replace('.','/').encode(),new.replace('.','/').encode())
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
    p.write_bytes(b.replace(b'</head>',b'<link rel="icon" href="icon.ico"></head>'))
   else:p.write_bytes(b)
  info=zipfile.ZipInfo(n)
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
