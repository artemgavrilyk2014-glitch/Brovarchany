const puppeteer=require('puppeteer-core')
;(async()=>{
 const browser=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']})
 try{
 const site='https://brovarchany.piledquince128.chatgpt.site',server='https://brovarchany-online.piledquince128.chatgpt.site'
 const page=await browser.newPage()
 await page.setViewport({width:640,height:360,isMobile:true,hasTouch:true})
 page.on('pageerror',e=>console.log('UI',e.message.slice(0,120)))
 page.on('requestfailed',r=>console.log('failed',r.url().split('?')[0].slice(0,90),r.failure()?.errorText))
 page.on('console',m=>{if(['error','warn'].includes(m.type()))console.log(m.text().slice(0,180))})
 await page.goto(server+'/admin')
 await page.waitForSelector('#login')
 const src=require('fs').readFileSync('new.bin','utf8').replace('function* buildPeer26(', 'window.testAuto=()=>[wA,buildPeer26];function* buildPeer26(').replace('function* peerRide26(', 'window.testHill=()=>[T,peerRide26];function* peerRide26(')
 await page.setRequestInterception(true);page.on('request',r=>new URL(r.url()).pathname==='/game.bin'?r.respond({status:200,contentType:'application/octet-stream',body:src}):r.continue())
 await page.goto(site+'/play?online=1',{waitUntil:'domcontentloaded'})
 await page.waitForSelector('#mpBox[open]',{timeout:60000})
 const build=(hill)=>{
 const [T,make]=hill?window.testHill():window.testAuto()
 for(const key of (hill?'teren hrim vovk vepr krechet beskyd granit':'legend arc burevii hrom lanok rys obrii rossad granit beskyd bus magnat sapsan siaivo impuls').split(' ')){
 let root=new T.Group();root.userData.fleetEconomy=true;let gen=make(root,key),r;do{r=gen.next()}while(!r.done)
 let n=0;r.value?.traverse(o=>{if(o.isMesh)n++});console.error('MODEL',key,n);if(!n)throw Error(key)
 }}
 await page.evaluate(build,false)
 await page.evaluate(()=>{document.getElementById('mpBox').close();document.getElementById('pass26').click()})
 await page.waitForFunction(()=>!!window.testHill)
 await page.evaluate(build,true)
 await page.reload({waitUntil:'domcontentloaded'})
 await page.waitForSelector('#mpBox[open]',{timeout:60000})
 const result=await page.evaluate(async()=>{
 const ask=window.fetch
 window.fetch=async function(url,opts){
  if(!String(url).endsWith('/sync'))return ask(url,opts)
  const state=JSON.parse(opts.body).state;console.error('SYNC',JSON.stringify(state))
  return new Response(JSON.stringify({id:'FAFE553441',total:500,peers:[{drive:true,model:'magnat',track:'traffic',x:state?.x||0,v:0,d:(state?.d||0)+15,id:'BB2345CE05',name:'QA',yaw:0,age:0}]}))
 }
 document.getElementById('mpName').value='Тест'
 const draw=window.mpFrame;window.framesRun=0
 window.mpFrame=(...a)=>{draw(...a);if(window.framesRun<6)console.error('FRAME',a[2].mode,a[2].menu,a[2].garage,a[2].vehicle,!!a[2].daily,a[1].children.length);if(a[1].children.some(m=>m.modelID==='magnat'))window.peerOK=true;if(a[2].mode==='traffic'&&!a[2].menu)window.framesRun++}
 document.getElementById('mpJoin').click()
 return true
 })
 await page.waitForFunction(()=>window.framesRun>=1&&window.peerOK,{timeout:150000,polling:500})
 const money=await page.evaluate(()=>Object.keys(localStorage).map(k=>{try{return JSON.parse(localStorage[k])}catch{}}).find(v=>v?.broCredits?.FAFE553441===500)?.money)
 console.log('garage',money,'frames',await page.evaluate(()=>window.framesRun))
 if(money!==800)throw Error('Expected 300 start plus 500 once')

 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
