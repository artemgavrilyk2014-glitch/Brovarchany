const fs=require('fs'), assert=require('node:assert/strict')
const s=fs.readFileSync('ready269.bin','utf8')
const module270=new WebAssembly.Module(fs.readFileSync('drive.wasm'))
const rs=new WebAssembly.Instance(module270).exports
const cut=(l,r)=>s.slice(s.indexOf(l),s.indexOf(r,s.indexOf(l)))
const original=cut('for(let MA=0;MA<14;MA++){let oA=(S+gA)*.5','Q.omega=Uw(DA')
assert(original.length>240)
const js=new Function('O','_','fA','PA','H','G','$','l','J','BA','j','rwd','angle',`
let S=-O,gA=O,DA=0,EA=0,vA=0,jA=0,F=!rwd,r={v8Mode26:'rwd'},Q={alpha:angle}
let Sg=Math.sign,yw=Math.max,iQ=Math.abs,l1=Math.sqrt,Uw=(a,b,c)=>Math.max(b,Math.min(a,c)),aQ=(Q,A,B)=>{let w=Uw((B-Q)/(A-Q),0,1);return w*w*(3-2*w)}
${original};return [DA,EA,vA,jA]`)
let seed=1301,max=0
function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
for(let i=0;i<20000;i++){
 const args=[rand()*12000,rand()*500-220,rand()*30,rand()*.006,.3+rand()*.16,rand()*140-60,3.65+rand()*70,.4+rand()*.8,.1+rand()*1.6,rand()*10-5,i%2,+!(i%3),rand()*.5-.25]
 const o=js(...args);rs.tire(...args)
 for (let k=0;k<4;k++)max=Math.max(max,Math.abs(rs.sample270(k)-o[k]))
}
console.log('20000 tyre comparisons: largest delta',max);assert(max<1e-7)
