from pathlib import Path as P
import base64
s=P('ready269.bin').read_text()
def sub(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b)
def splice(a,b,v):
 global s
 i=s.index(a);j=s.index(b,i)
 s=s[:i]+v+s[j:]
sub('HQ=W(OA),lB=', 'HQ=OA==="santa"?"Santa Fe":OA==="bus"?zA("Турбобус","Turbo van"):W(OA),lB=')
s=s.replace('fB===14?"End":fB===13?', 'fB===15?"End":fB===14?"":fB===13?')
sub('img.src=Sz[key];cache.set(key,img)', 'img.src=Sz[key];img.decoding="sync";cache.set(key,img)')
sub('window.broRace={inRace:', 'const garageStyle270=document.createElement("style");garageStyle270.textContent=`'+P('garage.css').read_text()+'`;document.head.append(garageStyle270);window.broRace={inRace:')
core=base64.b64encode(P('drive.wasm').read_bytes()).decode()
sub('<meta charset="utf-8"><script>',"""<meta charset="utf-8"><script>
const RS270=(()=>{try{
 const bytes=Uint8Array.from(atob('"""+core+"""'),c=>c.charCodeAt(0))
 return new WebAssembly.Instance(new WebAssembly.Module(bytes),{}).exports
}catch(e){console.warn('WebAssembly unavailable, compatibility mode');return null}})();
""")
sub('function Nr(Q){','function Nr(Q){if(RS270)return RS270.motor(Q);')
sub('const crank900=', 'if(RS270)return RS270.engine(A,B,Q.turbo,f,P,C,v,+(Q.id==="granit"||Q.torqueCap===1050));const crank900=')
sub('function Wr(Q,A,B,w){','function Wr(Q,A,B,w){if(RS270)return RS270.diff(Q.vector||0,A,+(B.along>0),B.omega,w.omega);')
sub('function Q6(Q,A,B,w,g){','function Q6(Q,A,B,w,g){if(RS270)return RS270.traction(Q.mu||1,Q.kappa,A,B,w,+g);')
sub('DA=0,EA=0,vA=0,jA=0;for(let MA=0;MA<14;MA++){','''DA=0,EA=0,vA=0,jA=0;
 if(RS270){
 RS270.tire(O,_,fA,PA,H,G,$,l,J,BA,+j,+(!F&&r.v8Mode26==="rwd"),Q.alpha)
 DA=RS270.sample270(0);EA=RS270.sample270(1);vA=RS270.sample270(2);jA=RS270.sample270(3)
 }else for(let MA=0;MA<14;MA++){''')
sub('this.shiftCooldown){let v=this.profile,D=v.transmission', '''this.shiftCooldown){
 if(RS270){
 const p=this.profile,k=this.gear,flags=(p.transmission&&p.transmission!=="MT"?1:0)|(this.vehicle==="granit"?2:0)|(this.vehicle==="rys"?4:0)|(!w?8:0)|(p.transmission?16:0)|(A>0?32:0)
 const delta=RS270.shift(k,p.gears,B,f,this.rpm,p.redline,C[k],C[k-1],P[k],flags,this.lock,this.powerSlip)
 if(delta)this._engage(k+delta,p.shift[delta>0?0:1])
 return
 }
 let v=this.profile,D=v.transmission''')
sub('this.slideTime=C?this.slideTime+A:0', '''if(RS270){
 RS270.drift(A,B,w,+!!C,this.vd,this.slideTime,this.chain,this.grace,this.combo,this.points)
 this.slideTime=RS270.sample270(0);this.drifting=this.slideTime>=.13;this.chain=RS270.sample270(1);this.grace=RS270.sample270(2);this.combo=RS270.sample270(3);this.points=RS270.sample270(4);if(this.drifting)this.score=RS270.sample270(5);return
 }this.slideTime=C?this.slideTime+A:0''')
sub("let message\n if(n.index===3)", """const phase=RS270?RS270.parcel(n.index,left,CQ.kmh,n.hold,IA.dt||.016):n.index===3?5:left>28?0:left< -28?1:!stopped?2:3
 let message
 if(phase===5)""")
sub("else if(left>28)message=","else if(phase===0)message=")
sub("else if(left< -28){n.target","else if(phase===1){n.target")
sub("else if(!stopped){n.hold","else if(phase===2){n.hold")
sub("n.hold+=Math.min(.1,IA.dt||.016)","n.hold=RS270?RS270.sample270(0):n.hold+Math.min(.1,IA.dt||.016)")
sub("if(n.hold>=2){","if(RS270?phase===4:n.hold>=2){")
P('game.bin').write_text(s.replace('2.6.9','2.7.0'))
