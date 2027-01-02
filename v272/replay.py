from pathlib import Path as P
import base64,re
d=P('v272')
s=(d/'base').read_text()
def edit(a,b):
 global s
 if s.count(a)!=1:print('FAIL',s.count(a),a[:90]);return
 s=s.replace(a,b)
sub=edit
def run(f,a,b,changes=()):
 code=P(f).read_text();code=code[code.index(a):code.rindex(b)]
 for x,y in changes:code=code.replace(x,y)
 exec(code,globals())
run("patch.py","edit('v.money","s=s.replace('Броварчани",[('mountain25(wA,C,P,J,BA,window.av25,H.scene,n),A.info.reset()', 'mountain25(wA,C,P,J,BA,window.av25,H.scene,n)'),(',window.mpFrame?.(wA,C,J,Iw),A.info.reset()',',window.mpFrame?.(wA,C,J,Iw)')])
edit(P('multi.js').read_text(),P('multi266.js').read_text())
run('upgrade.py',"edit('function kU","s=s.replace('2.6.5'")
run('addvoice.py',"edit('function hQ","P('new.bin').write_text", [("P('did.js')","P('did268.js')")])
run('update268.py',"edit('did26:0","s=s.replace('2.6.7'")
run('upgrade269.py','def insert(m)',"s=s.replace('2.6.8'")
run('finish.py',"edit('window.mpFrame","P('ready269.bin')")
run('v270/apply.py',"sub('HQ=","P('game.bin')",[("P('drive.wasm')","P('v272/drive.wasm')"),("P('garage.css')","P('v270/garage.css')")])
d=P('v271')
run('v271/patch.py',"edit('async function tick","(d/'game.bin').write_text")
P('v272/build').write_text(s)
