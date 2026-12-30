from pathlib import Path as P
import struct,zipfile,zlib,hashlib,subprocess as sp, gzip,tempfile
import base25
old=zipfile.ZipFile("Brovarchany.apk")
with tempfile.TemporaryDirectory() as temp:
 page=P(temp)/"game.html"
 page.write_bytes(old.read("assets/index.html"))
 delta=gzip.decompress(b"".join(f.read_bytes() for f in sorted(P(".").glob("game26.gz.*"))))
 sp.run(["git","init","-q"],cwd=temp,check=True)
 (P(temp)/".gitattributes").write_text("game.html -text\n")
 sp.run(["git","-c","core.autocrlf=false","apply","--binary","-"],input=delta,cwd=temp,check=True)
 s=page.read_bytes().decode()
assert hashlib.sha256(s.encode()).hexdigest()=="ca335d507186a5a534eb00224dd2194df1663e29325d337f263472bc42f4af81"
P("Windows/index.html").write_bytes(s.encode())
cred=P("credits26.txt").read_bytes().decode()
P("Windows/Notices/ATTRIBUTION.txt").write_bytes(cred.encode())
def clean(t):return t.replace("Мокряни","Броварчани").replace("ANTYPKO","Revazz")
P("Windows/Notices/Engine22.txt").write_bytes(clean(old.read("assets/Notices/Engine22.txt").decode()).encode())
if __import__("sys").argv[1:]==["--desktop"]:
 print("Verified 2.6 desktop game data")
 raise SystemExit(0)
def u(x):return struct.pack('<I',x)
original=s
for mode,folder,param,app in [('Lite','v26','android-lite','drive'),('Normal','normal','android','stand')]:
 s=original
 p=P('.')
 if mode=='Lite':
  from phone import optimize
  s=optimize(s)
 game=s.replace('p.get("mk26")||""','p.get("mk26")||"'+param+'"').replace('Броварчани 2.6','Броварчани 2.6 '+mode).replace('Brovarchany 2.6','Brovarchany 2.6 '+mode)
 with zipfile.ZipFile(p/'unsigned.apk','w') as z:
  for name in old.namelist():
   b=old.read(name)
   if name=='AndroidManifest.xml':
    b=b.replace(u(0x501a),u(0x5203 if mode=='Lite' else 0x5202)).replace('2.5.0'.encode('utf-16le'),('2.6.1' if mode=='Lite' else '2.6.0').encode('utf-16le'))
   if name in ['AndroidManifest.xml','resources.arsc']:
    b=b.replace('ua.revazz.brovarchany.drive'.encode('utf-16le'),('ua.revazz.brovarchany.'+app).encode('utf-16le'))
   if name=='resources.arsc':
    label='БРОВАРЧАНИ '+mode
    field=bytes([len(label),len(label.encode())])+label.encode()
    for off,space in [(189,43),(622,31)]:
     assert len(field)<space
     b=b[:88+off]+field.ljust(space,b'\0')+b[88+off+space:]
   if name=='classes.dex':
    b=b.replace(b'ua/revazz/brovarchany/drive',b'ua/revazz/brovarchany/'+app.encode())
    b=b[:12]+hashlib.sha1(b[32:]).digest()+b[32:]
    b=b[:8]+u(zlib.adler32(b[12:]))+b[12:]
   if name=='assets/index.html':b=game.encode()
   if name=='assets/Notices/ATTRIBUTION.txt':b=cred.encode()
   if name=='assets/Notices/Engine22.txt':b=clean(b.decode()).encode()
   info=zipfile.ZipInfo(name);info.create_system=3;pad=(-(z.fp.tell()+30+len(name)))%4
   if pad:info.extra=struct.pack('<HH',0xcafe,pad)+bytes(pad)
   z.writestr(info,b)
 b=(p/'unsigned.apk').read_bytes();o=int.from_bytes(b[-6:-2],'little');block=P(mode.lower()+'.sig').read_bytes()
 apk=b[:o]+block+b[o:-6]+u(o+len(block))+b[-2:]
 assert hashlib.sha256(apk).hexdigest()=={'Lite': 'be0fc908242fc1e22a125f5221076d3e71a6c9b5aba5662c22440680e2ba29c0', 'Normal': '725457f81d564ef63855d596625513ebf071561b89c8be248866ab25a45a85ee'}[mode]
 P('Brovarchany-2.6-'+mode+'.apk').write_bytes(apk)
