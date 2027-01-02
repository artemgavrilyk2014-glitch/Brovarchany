from pathlib import Path as P
import json,gzip,hashlib,zipfile,subprocess,struct,concurrent.futures,time
name='Brovarchany-2.7.2-Windows-x64.zip'
parts,digest=json.loads(P('list.json').read_text())
def get(part):
 n,h,g=part
 for i in range(5):
  b=subprocess.run(['curl','-fsSL','--max-time','100','https://brovarchany.piledquince128.chatgpt.site/'+n+'?pc=272v2-'+str(i)],capture_output=True).stdout
  if hashlib.sha256(b).hexdigest()==h:return b[6000000:15000000] if g==2 else gzip.decompress(b) if g else b
  time.sleep(6)
 raise Exception(n)
with concurrent.futures.ThreadPoolExecutor(4) as pool,open(name,'wb') as f:
 for b in pool.map(get,parts):f.write(b)
assert hashlib.sha256(P(name).read_bytes()).hexdigest()==digest
P('win.sha').write_text(digest+'  '+name+'\n')
z=zipfile.ZipFile(name)
assert z.testzip()==None
a=z.read('Brovarchany-2.6/resources/app.asar')
j=json.loads(a[16:16+struct.unpack_from('<I',a,12)[0]])
for n,f in j['files'].items():
 assert n in ['main.cjs','auto.cjs','preload.cjs','index.html','audio26.js','geo.js','icon.png','package.json']
 i=8+struct.unpack_from('<I',a,4)[0]+int(f['offset'])
 b=a[i:i+f['size']]
 assert hashlib.sha256(b).hexdigest()==f['integrity']['hash']
 P('game.bin' if n=='index.html' else n).write_bytes(b)
print('RESULT Windows ZIP verified',digest)
