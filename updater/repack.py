from pathlib import Path as P
import struct,zipfile,hashlib,zlib,glob
def u(n):return struct.pack('<I',n)
def q(n):return struct.pack('<Q',n)
def lp(b):return u(len(b))+b
def sha(b):return hashlib.sha256(b).digest()
def sign(b,mode):
 off=int.from_bytes(b[-6:-2],'little')
 block=P("updater/"+mode+".sig").read_bytes()
 return b[:off]+block+b[off:-6]+u(off+len(block))+b[-2:]
def manifest(b):
 assert len(b)==2956 and b.count(u(0x5204))==1
 b=b.replace(u(0x5204),u(0x5205)).replace('2.6.2'.encode('utf-16le'),'2.6.3'.encode('utf-16le'))
 pool=bytearray(b[208:1592]);offsets=b[36:208]
 for v in ['uses-permission','android.permission.INTERNET']:
  offsets+=u(len(pool));pool+=struct.pack('<H',len(v))+v.encode('utf-16le')+b'\0\0'
 pool+=b'\0'*(-len(pool)%4)
 pool=b[8:12]+u(28+len(offsets)+len(pool))+u(45)+u(0)+u(0)+u(208)+u(0)+offsets+pool
 tag=struct.pack('<HHIII',258,16,56,2,0xffffffff)+u(0xffffffff)+u(43)+struct.pack('<HHHHHH',20,20,1,0,0,0)+u(34)+u(3)+u(44)+u(0x03000008)+u(44)+struct.pack('<HHIII',259,16,24,2,0xffffffff)+u(0xffffffff)+u(43)
 body=pool+b[1592:1988]+tag+b[1988:]
 return b[:4]+u(8+len(body))+body
for mode in ['Lite','Normal']:
 original=zipfile.ZipFile('Brovarchany-2.6-'+mode+'.apk')
 with zipfile.ZipFile('unsigned','w') as z:
  for name in original.namelist()+['classes2.dex']:
   if name.startswith('classes'):
    b=P("updater/"+name).read_bytes()
    if mode=='Normal' and name=='classes.dex':
     b=b.replace(b'ua/revazz/brovarchany/drive',b'ua/revazz/brovarchany/stand').replace(b'ua.revazz.brovarchany.drive',b'ua.revazz.brovarchany.stand')
     b=b[:12]+hashlib.sha1(b[32:]).digest()+b[32:]
     b=b[:8]+u(zlib.adler32(b[12:]))+b[12:]
   else:b=original.read(name)
   if name=='AndroidManifest.xml':b=manifest(b)
   if name=='assets/index.html':b=b.replace('Броварчани 2.6'.encode(),'Броварчани 2.6.3'.encode()).replace(b'Brovarchany 2.6',b'Brovarchany 2.6.3')
   i=zipfile.ZipInfo(name);pad=(-(z.fp.tell()+30+len(name)))%4
   if pad:i.extra=struct.pack('<HH',0xcafe,pad)+bytes(pad)
   z.writestr(i,b)
 b=sign(P('unsigned').read_bytes(),mode)
 dest=P('Brovarchany-2.6.3-'+mode+'.apk');dest.write_bytes(b)
 assert zipfile.ZipFile(dest).testzip()==None
 print(mode,len(b),sha(b).hex())
