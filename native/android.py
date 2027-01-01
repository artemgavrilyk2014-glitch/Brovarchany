from pathlib import Path as P
import zipfile,hashlib,zlib,struct
def u(n):return struct.pack('<I',n)
def package(mode):
 old=zipfile.ZipFile('Brovarchany-2.6.3-'+mode+'.apk')
 with zipfile.ZipFile(mode+'.unsigned','w') as z:
  for name in old.namelist():
   b=old.read(name)
   if name=='AndroidManifest.xml':
    assert b.count(u(0x5205))==1
    b=b.replace(u(0x5205),u(0x5207)).replace('2.6.3'.encode('utf-16le'),'2.6.5'.encode('utf-16le'))
   if name.startswith('classes'):
    b=P('native',name).read_bytes()
    if mode=='Normal' and name=='classes.dex':
     b=b.replace(b'ua/revazz/brovarchany/drive',b'ua/revazz/brovarchany/stand').replace(b'ua.revazz.brovarchany.drive',b'ua.revazz.brovarchany.stand')
     b=b[:12]+hashlib.sha1(b[32:]).digest()+b[32:]
     b=b[:8]+u(zlib.adler32(b[12:]))+b[12:]
   if name=='assets/index.html':
    b=P('game.bin').read_bytes().replace(b'window.broInstall||p.get("mk26")||""',b'"android-lite"' if mode=='Lite' else b'"android"').replace(b'<script src="audio26.js"></script>',b'<script>'+P('audio26.js').read_bytes()+b'</script>')
    assert b'window.RevazzRace' in b and b'window.BroAudio=[' in b
   i=zipfile.ZipInfo(name);pad=(-(z.fp.tell()+30+len(name)))%4
   if pad:i.extra=struct.pack('<HH',0xcafe,pad)+bytes(pad)
   z.writestr(i,b)
 b=P(mode+'.unsigned').read_bytes();off=int.from_bytes(b[-6:-2],'little')
 block=P('native',mode+'.sig').read_bytes()
 result=b[:off]+block+b[off:-6]+u(off+len(block))+b[-2:]
 P('Brovarchany-2.6.5-'+mode+'.apk').write_bytes(result)
 print(mode,hashlib.sha256(result).hexdigest())
if __name__=='__main__':
 for m in ['Lite','Normal']:package(m)
