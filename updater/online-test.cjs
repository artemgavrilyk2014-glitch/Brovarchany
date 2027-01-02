const puppeteer=require('puppeteer-core')
;(async()=>{
 const browser=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']})
 try{
 const site='https://brovarchany.piledquince128.chatgpt.site',server='https://brovarchany-online.piledquince128.chatgpt.site'
 const page=await browser.newPage()
 page.on('pageerror',e=>console.log('UI',e.message.slice(0,120)))
 page.on('requestfailed',r=>console.log('failed',r.url().split('?')[0].slice(0,90),r.failure()?.errorText))
 page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,180))})
 await page.goto(server+'/admin')
 await page.waitForSelector('#login')
 await page.goto(site+'/play?online=1',{waitUntil:'domcontentloaded'})
 await page.waitForSelector('#mpBox[open]',{timeout:60000})
 const result=await page.evaluate(async server=>{
 const room='TEST'+Math.random().toString().slice(2,7),gen=name=>({name,room,token:Array.from(crypto.getRandomValues(new Uint8Array(24)),x=>x.toString(16).padStart(2,'0')).join(''),state:{model:"santa",vx:2.5,stamp:123,lag:35,track:"nova",x:2,d:41,yaw:0,v:12,drive:true}})
 const a=gen('QA-1'),b=gen('QA-2')
 const post=async x=>{const r=await fetch(server+'/sync',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(x)});const data=await r.json();if(!r.ok)throw Error(data.error);return data}
 const first=await post(a),second=await post(b)
 const synced=second.peers.some(x=>x.id===first.id&&x.d===41&&x.tick>0&&x.vx===2.5&&x.stamp===123&&x.lag===35&&x.model==="santa"&&x.track==="nova")
 const scene=!!window.mpFrame,garage=!!window.broPay
 await post({...a,leave:true});await post({...b,leave:true})
 const select=document.getElementById('c-did26'),voice=select?.options[1]?.textContent.includes("Дід")
 if(voice){select.value='1';select.dispatchEvent(new Event('input',{bubbles:true}))}
 const saved=Object.keys(localStorage).some(k=>{try{return JSON.parse(localStorage[k])?.did26===1}catch{return false}})
 return {synced,scene,garage,voice,saved,modes:document.querySelectorAll('#mpMode option').length===8,downhill:!!window.mpHill}
 },server)
 console.log(result)
 if(!Object.values(result).every(Boolean))throw Error('Game integration')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
