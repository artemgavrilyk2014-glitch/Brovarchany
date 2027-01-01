from pathlib import Path as P
s=P('new269.bin').read_text()
def edit(a,b):
 global s
 assert s.count(a)==1,a
 s=s.replace(a,b)
edit('window.mpFrame=(T,scene,j,height,factory)=>{',P('discord269.js').read_text()+'\nwindow.mpFrame=(T,scene,j,height,factory)=>{')
edit('window.mpHill=(T,scene,id,o,x,mode,dt,factory)=>{',"""window.mpHill=(T,scene,id,o,x,mode,dt,factory)=>{
 discord269(mode==='garage'?'garage':'enduro',id)""")
edit('window.broRace={inRace:', 'window.broState269=()=>({mode:IA.mode,menu:IA.menu,garage:IA.garage,vehicle:IA.vehicle,daily:!!IA.daily,nova269:IA.nova269});window.broRace={inRace:')
edit('captions268:true','discord269:true,captions268:true')
edit('"voiceVolume","did26","captions268"','"voiceVolume","did26","discord269","captions268"')
edit('${ww("captions268",','${window.mokrianyDesktop?.presence?ww("discord269","Статус у Discord","Discord Rich Presence"):""}\n ${ww("captions268",')
P('ready269.bin').write_text(s)
