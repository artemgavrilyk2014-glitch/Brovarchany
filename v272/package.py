from pathlib import Path as P
import zipfile,struct,json,hashlib,shutil
d=P('v272')
def sha(b):return hashlib.sha256(b).hexdigest()
def u(n):return struct.pack('<I',n)
src='Brovarchany-2.6.9-Windows-x64.zip';dest='Brovarchany-2.7.2-Windows-x64.zip'
folder='Brovarchany-2.6/'
a=zipfile.ZipFile(src).read(folder+'resources/app.asar')
j=json.loads(a[16:16+struct.unpack_from('<I',a,12)[0]])
data=bytearray();files={}
for name,f in [*j['files'].items(),('geo.js',{'size':0,'offset':0})]:
 off=int(f['offset'])+8+struct.unpack_from('<I',a,4)[0]
 b=a[off:off+f['size']]
 if name=='index.html':b=(d/'game.bin').read_bytes()
 if name in ['geo.js','audio26.js']:b=(d/name).read_bytes()
 if name=='main.cjs':b=b.replace(b'Brovarchany 2.6',b'Brovarchany 2.7.2')
 if name=='auto.cjs':
  s=b.decode().replace('base=269','base=272').replace('.site/\'','.site/windows/\'').replace("'game-v1'","'game-win-v1'")
  s=s.replace('current=old;file=entry(old.id)',"await fs.copyFile(path.join(path.dirname(offline),'geo.js'),path.join(dir(old.id),'geo.js'));current=old;file=entry(old.id)")
  s=s.replace("  await fs.writeFile(meta", "  await fs.copyFile(path.join(path.dirname(offline),'geo.js'),path.join(dir(next.id),'geo.js'))\n  await fs.writeFile(meta")
  b=s.encode()
 if name=='package.json':b=b.replace(b'2.6.9',b'2.7.2')
 n=4194304
 files[name]=dict(size=len(b),offset=str(len(data)),integrity=dict(algorithm='SHA256',hash=sha(b),blockSize=n,blocks=[sha(b[i:i+n]) for i in range(0,len(b),n)]))
 data+=b
j=json.dumps(dict(files=files),separators=(',',':')).encode()
head=u(len(j))+j+b'\0'*(-len(j)%4)
asar=u(4)+u(len(head)+4)+u(len(head))+head+data
shutil.copyfile(src,dest)
with zipfile.ZipFile(src) as old,zipfile.ZipFile(dest,'a') as out:
 offset=out.getinfo(folder+'resources/app.asar').header_offset
 out.filelist=[f for f in out.filelist if f.header_offset<offset]
 out.NameToInfo={f.filename:f for f in out.filelist}
 out.start_dir=offset
 sums={}
 for f in old.infolist():
  if f.filename.endswith('SHA256SUMS.txt'):continue
  b=asar if f.filename.endswith('app.asar') else old.read(f)
  sums[f.filename[len(folder):]]=sha(b)
  if f.header_offset>=offset:out.writestr(zipfile.ZipInfo(f.filename),b)
 with zipfile.ZipFile('upload/Mokriany-2.7-Standard.zip') as geo:
  for n in geo.namelist():
   if n.startswith('assets/geo/') and n.endswith(('.txt','.zip')):
    k='Notices/Geo/'+P(n).name;b=geo.read(n);out.writestr(zipfile.ZipInfo(folder+k),b);sums[k]=sha(b)
 out.writestr(zipfile.ZipInfo(folder+'SHA256SUMS.txt'),''.join(k+'  '+n+'\n' for n,k in sums.items()))
with zipfile.ZipFile(dest) as z:
 assert z.testzip()==None and z.read(folder+'resources/app.asar')==asar
print(sha(P(dest).read_bytes()))
