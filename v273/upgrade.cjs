const fs=require('fs'),assert=require('assert'),old=require('./previous.cjs')
;(async()=>{
 const result=await old.launch('profile','index.html',console.log)
 assert(result.endsWith('273/index.html'),result)
 for(const [a,b] of [['game.bin','index.html'],['geo.js','geo.js'],['audio26.js','audio26.js']])assert(fs.readFileSync(a).equals(fs.readFileSync('profile/game-win-v1/273/'+b)))
 global.fetch=async()=>{throw Error('offline')}
 assert(await old.launch('profile','index.html',console.log)===result)
 console.log('RESULT upgrade and offline OK')
})().catch(e=>{console.error(e);process.exitCode=1})
