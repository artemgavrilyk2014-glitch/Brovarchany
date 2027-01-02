from pathlib import Path as P
import zipfile,hashlib,struct
def u(n):return struct.pack('<I',n)
def package(mode):
 path='Brovarchany-2.7.0-'+mode+'.apk'
 with zipfile.ZipFile('Brovarchany-2.6.5-'+mode+'.apk') as old,zipfile.ZipFile(mode+'.unsigned','w') as z:
  for name in old.namelist():
   b=old.read(name)
   if name=='AndroidManifest.xml':
    assert b.count(u(0x5207))==1 and b.count('2.6.5'.encode('utf-16le'))==1
    b=b.replace(u(0x5207),u(0x520c)).replace('2.6.5'.encode('utf-16le'),'2.7.0'.encode('utf-16le'))
   if name=='classes2.dex':b=P(name).read_bytes()
   if name=='assets/index.html':b=P('boot.html').read_bytes()
   i=zipfile.ZipInfo(name);pad=(-(z.fp.tell()+30+len(name)))%4
   if pad:i.extra=struct.pack('<HH',0xcafe,pad)+bytes(pad)
   z.writestr(i,b)
 b=P(mode+'.unsigned').read_bytes();off=int.from_bytes(b[-6:-2],'little')
 block=P(mode+'.sig').read_bytes()
 result=b[:off]+block+b[off:-6]+u(off+len(block))+b[-2:]
 P(path).write_bytes(result)
 assert len(result)<450000 and b'window.BroAudio=[' not in result and b'bootStatus' in result
 print(path,hashlib.sha256(result).hexdigest())
if __name__=='__main__':
 for m in ['Lite','Normal']:package(m)
