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
 const result=await page.evaluate(async()=>{
 const ask=window.fetch
 window.fetch=async function(url,opts){
  if(!String(url).endsWith('/sync'))return ask(url,opts)
  const state=JSON.parse(opts.body).state
  return new Response(JSON.stringify({id:'FAFE553441',total:500,peers:[{drive:true,x:state?.x||0,v:0,d:(state?.d||0)+15,id:'BB2345CE05',name:'QA',yaw:0,age:0}]}))
 }
 document.getElementById('mpName').value='Тест'
 const draw=window.mpFrame;window.framesRun=0
 window.mpFrame=(...a)=>{draw(...a);if(a[2].mode==='traffic'&&!a[2].menu)window.framesRun++}
 document.getElementById('mpJoin').click()
 return true
 })
 await page.waitForFunction(()=>window.framesRun>3,{timeout:60000})
 const money=await page.evaluate(()=>Object.keys(localStorage).map(k=>{try{return JSON.parse(localStorage[k])}catch{}}).find(v=>v?.broCredits?.FAFE553441===500)?.money)
 console.log('garage',money,'frames',await page.evaluate(()=>window.framesRun))
 if(money!==800)throw Error('Expected 300 start plus 500 once')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
