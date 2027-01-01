import zipfile,json,struct,hashlib,shutil
from pathlib import Path as P
def sha(b):return hashlib.sha256(b).hexdigest()
def u(n):return struct.pack('<I',n)
src='Brovarchany-2.6.3-Windows-x64.zip';dest='Brovarchany-2.6.5-Windows-x64.zip'
folder='Brovarchany-2.6/'
a=zipfile.ZipFile(src).read(folder+'resources/app.asar')
j=json.loads(a[16:16+struct.unpack_from('<I',a,12)[0]])
data=bytearray();files={}
for name,f in j['files'].items():
 off=int(f['offset'])+8+struct.unpack_from('<I',a,4)[0]
 b=a[off:off+f['size']]
 if name=='index.html':b=P('game.bin').read_bytes()
 if name=='audio26.js':b=P(name).read_bytes()
 if name=='preload.cjs':
  b=b.replace(b'  backup:raw',b"  race:body=>ipcRenderer.invoke('race:sync',body),\n  backup:raw")
 if name=='main.cjs':
  marker="ipcMain.handle('lab:backup'"
  b=b.decode().replace(marker,"""ipcMain.handle('race:sync',async(e,body)=>{
    if(e.sender!==page||e.senderFrame!==page.mainFrame||typeof body!=='string'||body.length>1500)throw Error('invalid request')
    const response=await fetch('https://brovarchany-online.piledquince128.chatgpt.site/sync',{method:'POST',headers:{'Content-Type':'application/json','Origin':'https://brovarchany.piledquince128.chatgpt.site'},body,redirect:'error',signal:AbortSignal.timeout(5500)})
    return {status:response.status,body:await response.text()}
  })
  """+marker).encode()
  assert b'race:sync' in b
 if name=='auto.cjs':b=b.replace(b'base=263',b'base=265')
 if name=='package.json':b=b.replace(b'2.6.3',b'2.6.5')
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
 out.writestr(zipfile.ZipInfo(folder+'SHA256SUMS.txt'),''.join(k+'  '+n+'\n' for n,k in sums.items()))
with zipfile.ZipFile(dest) as z:
 assert z.testzip()==None and z.read(folder+'resources/app.asar')==asar
print(sha(P(dest).read_bytes()))
