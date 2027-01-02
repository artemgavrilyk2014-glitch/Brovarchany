from pathlib import Path as P
import re
d=P('v272')
s=(d/'build').read_text()
def edit(a,b):
 global s
 assert s.count(a)==1,(a[:60],s.count(a))
 s=s.replace(a,b)
edit(P('v271/network.js').read_text(),(d/'network.js').read_text())
edit('const u=m.userData;follow(u,p,target,now)','const u=target')
edit('now-p.time>2200','now-p.time>2450')
edit('stamp:before,lag:halfRTT','stamp:state.sample||before,lag:Math.min(400,halfRTT+(state.sample?before-state.sample:0))')
s=s.replace('state={track,model:j.vehicle','state={sample:performance.now(),track,model:j.vehicle').replace("state={track:'enduro',model:id","state={sample:performance.now(),track:'enduro',model:id")
edit('const track=j.nova269?',"""const track=j.nova269?""")
edit("j.mode==='chill'?'chill:'+j.routeId:j.mode","j.mode==='chill'?'chill:'+(window.J27?.active?['mokriany','boryslav','drohobych','truskavets'][window.J27.routeIndex]||'mokriany':j.routeId):j.mode")
i=s.index('this.yaw+=this.yawRate*A;let aA=')
j=s.index('tile27&&jEdge27',i)
s=s[:i]+'''RS270.integrate(this.vx,this.vd,this.yaw,this.yawRate,A,M,sA,+(!!f||!W),K1,this.profile.limit,+!!R);
this.vx=RS270.sample270(0);this.vd=RS270.sample270(1);this.yawRate=RS270.sample270(2);this.yaw=RS270.sample270(5);
let aA=ev(this.yaw),dA=yv(this.yaw),oB=RS270.sample270(3),HB=RS270.sample270(4);if('''+s[j:]
i=s.index(' const load=',s.index('function inertia25(c,dt)'))
j=s.index('\n}',i)
s=s[:i]+''' RS270.cabin(dt,c.speed||0,c.ay||0,c.ax||0,c.yawRate||0,c.steer||0,k.front,k.side,k.yaw,k.vf,k.vs,k.vy)
 k.front=RS270.sample270(0);k.side=RS270.sample270(1);k.yaw=RS270.sample270(2)
 k.vf=RS270.sample270(3);k.vs=RS270.sample270(4);k.vy=RS270.sample270(5)'''+s[j:]
s=s.replace("if($('edition22')&&$('edition22').textContent!=='2.7')$('edition22').textContent='2.7'","if($('edition22')&&$('edition22').textContent!=='2.7.2')$('edition22').textContent='2.7.2'")
s=s.replace("['netRank27',label,'board'],","")
s=s.replace("window.mk27badge?.(state())","window.mk27badge?.(state())")
s=s.replace("const native=!!window.RevazzRace","const native=!!window.RevazzRace")
(d/'game.bin').write_text(s)
