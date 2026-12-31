'use strict'
const fs=require('node:fs/promises'),path=require('node:path'),crypto=require('node:crypto')
const base=263,host='https://brovarchany.piledquince128.chatgpt.site/'
const key=`-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAwWGpdxDDFJNWEMUoHS1M
KAWFDzNroUNhkSGgxDe3eGThAN5xsjvJVJXdayMuvElpIZMsHGrxuHHAm7/wLH6b
vzODSAx96gdJ7VvftEesXTkgnu6FQOal2fMHTbRON+Q7d3GmSDfVHCxX9sgoN75i
JOEN33MIxbbABVdsU6tWn0rEc63o7CTA1N5d1HEQP/ehECNM4iYuJNyc7+PMeL6i
8KDBu8stm1aXJqoFaGILUgJnJdtFAdZDQeiNe/CypYBbJ88GjtNNU+PezjKbNjwa
PJ0sraDtHV0OXNsiI6mlHHFRgD9tyTHUlJZwktLahGzeNgCoU3GbcJIM7MMGQI2n
vQIDAQAB
-----END PUBLIC KEY-----
`
const hash=b=>crypto.createHash('sha256').update(b).digest('hex')
function parse(text){
 const a=text.trim().split('\n')
 if(a.length!==4||!/^[1-9][0-9]{2,8}$/.test(a[0])||!a.slice(1,3).every(s=>/^[0-9a-f]{64}$/.test(s))||
 !crypto.verify('sha256',Buffer.from('Brovarchany/v1\n'+a.slice(0,3).join('\n')+'\n'),key,Buffer.from(a[3],'base64')))throw Error('signature')
 return {id:+a[0],html:a[1],audio:a[2]}
}
async function get(name,limit,timeout){
 const r=await fetch(host+name+'?build='+Date.now(),{redirect:'error',cache:'no-store',signal:AbortSignal.timeout(timeout)})
 if(!r.ok||Number(r.headers.get('content-length'))>limit)throw Error('response')
 const parts=[];let size=0
 for await(const b of r.body){size+=b.length;if(size>limit)throw Error('size');parts.push(b)}
 return Buffer.concat(parts)
}
async function launch(profile,offline,notify){
 const root=path.join(profile,'game-v1'),meta=path.join(root,'current')
 const dir=id=>path.join(root,String(id))
 const entry=id=>path.join(dir(id),'index.html')
 let current={id:base},file=offline
 try{
  await fs.mkdir(root,{recursive:true})
  try{
   const old=parse(await fs.readFile(meta,'ascii'))
   if(old.id>base&&hash(await fs.readFile(entry(old.id)))===old.html&&hash(await fs.readFile(path.join(dir(old.id),'audio26.js')))===old.audio){current=old;file=entry(old.id)}
  }catch{}
  const text=(await get('release.txt',2048,3000)).toString('ascii'),next=parse(text)
  if(next.id<=current.id)return file
  notify('Завантажуємо оновлення…')
  await fs.mkdir(dir(next.id),{recursive:true})
  for(const [remote,local,field] of [['game.bin','index.html','html'],['audio26.js','audio26.js','audio']]){
   const data=current[field]===next[field]?await fs.readFile(path.join(dir(current.id),local)):await get(remote,33554432,25000)
   if(hash(data)!==next[field])throw Error('hash')
   await fs.writeFile(path.join(dir(next.id),local),data)
  }
  await fs.writeFile(meta+'.part',text)
  await fs.rename(meta+'.part',meta)
  notify('Гру оновлено')
  return entry(next.id)
 }catch{ return file }
}
module.exports={launch,parse}
