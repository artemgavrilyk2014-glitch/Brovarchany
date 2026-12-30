def apply(s):
 def edit(a,b):
  nonlocal s
  assert s.count(a)==1,(a,s.count(a))
  s=s.replace(a,b)
 edit("let deadline=0,carry=0,last=null,mode='',samples=[],ready=false,badStorage=false;", """let deadline=0,carry=0,last=null,mode='',samples=[],ready=false,badStorage=false;
  const phoneUI=!window.broPC, ultraKey=key+'.ultraLite';
  const original={...v};
  function setUltra(value,persist=true){
    const fps=phoneUI&&[20,25,30].includes(value)?value:0;
    window.broUltraFPS=fps;
    if(fps)Object.assign(v,original,{aa:-1,shadow:-1,mirror:50,reflect:-1,particles:10,post:-1,scale:60,cap:fps});
    else Object.assign(v,original);
    deadline=carry=0;mode='';
    if(persist){
      try{localStorage.setItem(ultraKey,String(fps));badStorage=false}catch{badStorage=true}
      window.mobile26Refresh?.()
    }
  }
  if(phoneUI){let lastChoice=0;try{lastChoice=Number(localStorage.getItem(ultraKey))}catch{}setUltra(lastChoice,false)}
  """)
 edit('v, allowed, revision:0, paint:true,','''v, allowed, revision:0, paint:true,
    chooseUltra(fps){setUltra(fps);this.revision++},''')
 edit("if (k===null) { for (const field", """if(k===null&&window.broUltraFPS)setUltra(0);
      if (k===null) { for (const field""")
 edit("try { if (k===null) localStorage.removeItem(key);","Object.assign(original,v);\n      try { if (k===null) localStorage.removeItem(key);")
 edit('const count=this.msaa;', '''if(window.broUltraFPS)return Math.min(base,Math.sqrt(108000/Math.max(1,w*h)),Math.max(.01,base*.76));
      const count=this.msaa;''')
 edit('const W=max(1,Math.round(screenW*scale)),H=max(1,Math.round(screenH*scale));','''const reduced=window.broUltraFPS?min(scale,Math.sqrt(108000/max(1,screenW*screenH))):scale;
 const W=max(1,Math.round(screenW*reduced)),H=max(1,Math.round(screenH*reduced));''')
 if 'let ecoNext=0,ecoTime=0;' not in s:
  edit('function animate(t){\n if(!active)return;loopid=', 'let ecoNext=0,ecoTime=0;\nfunction animate(t){\n if(!active)return;loopid=')
  edit('mobileSample26(dt);draw(dt);checkSound()', '''if(window.broLow&&!window.pass26Max){
   ecoTime+=dt;
   if(t+.5>=ecoNext||t<ecoNext-40){
     ecoNext=(ecoNext&&Math.abs(t-ecoNext)<33?ecoNext:t)+1000/30;
     const frame=Math.min(.125,ecoTime);ecoTime=0;
     mobileSample26(frame);draw(frame)
   }
 }else{ecoNext=ecoTime=0;mobileSample26(dt);draw(dt)}
 checkSound()''')
 edit('if(window.broLow&&!window.pass26Max){','if(window.broUltraFPS||(window.broLow&&!window.pass26Max)){')
 edit('t<ecoNext-40','t<ecoNext-55')
 edit('Math.abs(t-ecoNext)<33?ecoNext:t)+1000/30','Math.abs(t-ecoNext)<1000/(window.broUltraFPS||30)?ecoNext:t)+1000/(window.broUltraFPS||30)')
 edit("    const note=()=>{root.querySelector('[data-gfx-note]')",'''    if(!window.broPC){
      const active=window.broUltraFPS||0;
      if(active)for(const el of root.querySelectorAll('.mkrow,p:not([data-gfx-note])'))el.style.display='none';
      const title=t('Режим графіки','Graphics mode');
      const hint=t('Ультралайт знижує роздільність та спрощує ефекти. Моделі й трафік без змін. «Мої налаштування» повертає попередню графіку.','Ultra Lite lowers resolution and effects. Models and traffic stay unchanged. My settings restores previous graphics.');
      const opts=[0,30,25,20].map(n=>'<option value="'+n+'"'+(n===active?' selected':'')+'>'+(n?t('Ультралайт','Ultra Lite')+' · '+n+' FPS':t('Мої налаштування','My settings'))+'</option>').join('');
      root.querySelector('h3').insertAdjacentHTML('afterend','<div class="mkrow"><span><label for="broUltra">'+title+'</label><small>'+hint+'</small></span><select id="broUltra" style="max-width:100%">'+opts+'</select></div>');
      const field=root.querySelector('#broUltra');
      field.onchange=()=>{g.chooseUltra(Number(field.value));show(root,en);root.querySelector('#broUltra').focus({preventScroll:true})}
    }
    const note=()=>{root.querySelector('[data-gfx-note]')''')
 return s
