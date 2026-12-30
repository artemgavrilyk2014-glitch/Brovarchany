def optimize(s):
 def edit(a,b):
  nonlocal s
  assert s.count(a)==1,a
  s=s.replace(a,b)
 edit('window.mobile26Prefs=', '''window.broLow=window.mobile26Lite&&!window.broPC;
 window.mobile26Prefs=''')
 edit("const key = carPrefs26+'.graphics';","const key = carPrefs26+'.graphics'+(window.broLow?'.eco1':'');")
 edit("const v={};\n  for (const k of Object.keys(allowed))", """const defaults=window.broLow?{range:75,aa:-1,shadow:-1,mirror:50,reflect:-1,particles:35,post:-1,cap:30}:{};
  const v={};
  for (const k of Object.keys(allowed))""")
 edit('allowed[k].includes(stored[k]) ? stored[k] : 0','allowed[k].includes(stored[k]) ? stored[k] : (defaults[k]||0)')
 edit('Object.keys(v)) v[field]=0','Object.keys(v)) v[field]=defaults[field]||0')
 edit('if(inGarage&&!density&&hA.quality!==4)', '''if(window.broLow&&!density&&(!manual||hA.quality===4)){
     area=(inGarage?164000:192000)*adaptive*adaptive;
   }else if(inGarage&&!density&&hA.quality!==4)''')
 edit('const goal=small?27:32;', '''if(window.broLow&&!hA.density){
     if(fps<24){warm=0;if(++slow>=2||fps<18){BD=BD>.9?.84:.71;slow=0}}
     else if(fps>=29){slow=0;if(++warm>=9){BD=BD<.8?.84:1;warm=0}}
     else slow=warm=0;
     return;
   }
   const goal=small?27:32;''')
 edit('IA.ultra=hA.quality===4','IA.ultra=hA.quality===4||(window.broLow&&!hA.quality)')
 edit('g===0?.87:.96','g===0?(window.broLow?.82:.87):.96')
 edit('g===0?1080:1600','g===0?(window.broLow?760:1080):1600')
 edit('renderer=new T.WebGLRenderer({antialias:true','renderer=new T.WebGLRenderer({antialias:!window.broLow')
 edit('const f=manual?1:min(1.75,devicePixelRatio','const f=manual?1:min(window.broLow?1:1.75,devicePixelRatio')
 edit('function animate(t){\n if(!active)return;loopid=', '''let ecoNext=0,ecoTime=0;
function animate(t){
 if(!active)return;loopid=''')
 edit('mobileSample26(dt);draw(dt);checkSound()', '''if(window.broLow&&!window.pass26Max){
   ecoTime+=dt;
   if(t+.5>=ecoNext||t<ecoNext-40){
     ecoNext=(ecoNext&&Math.abs(t-ecoNext)<33?ecoNext:t)+1000/30;
     const frame=Math.min(.125,ecoTime);ecoTime=0;
     mobileSample26(frame);draw(frame)
   }
 }else{ecoNext=ecoTime=0;mobileSample26(dt);draw(dt)}
 checkSound()''')
 return s
