const assert=require('assert'),fs=require('fs'),window={},navigator={},document={createElement(){return {getContext(){return {fillRect(){},fillText(){}}}}}}
class Obj{constructor(m){this.position=this.rotation=this.scale={set(){}};this.userData={};this.children=[];this.material=m} add(...args){for(const a of args){a.removeFromParent();a.parent=this;this.children.push(a)}}removeFromParent(){if(this.parent)this.parent.children=this.parent.children.filter(o=>o!==this);this.parent=null}clone(){return new Obj()}traverse(f){f(this);this.children.forEach(o=>o.traverse(f))}dispose(){}}
class Mat{constructor(opts){Object.assign(this,opts)}dispose(){}}
const T={Group:Obj,Sprite:Obj,SpriteMaterial:Mat,CanvasTexture:Obj,DirectionalLight:Obj,HemisphereLight:Obj}
let world=new Obj(),time=1,performance={now:()=>time},seen=1,active=true,state={},peers=[]
eval('(()=>{'+fs.readFileSync('network.js','utf8')+fs.readFileSync('fleet.js','utf8'))
function* make(h,k){return new Obj()}
const j={vehicle:'legend',drive:true,car:{x:0,d:0,yaw:0,vd:2}}
for(const track of ['traffic','chase','avalanche','daily','chill:mokriany','chill:boryslav','chill:truskavets','chill:drohobych','enduro']){
 j.mode=track.split(':')[0];j.routeId=track.split(':')[1];j.daily=track==='daily'
 for(const model of track==='enduro'?['teren','vepr']:['magnat','bus']){
 seen=time+=150;peers=[1,2].map(id=>({id,name:'QA',time,age:0,track,model,x:3,d:13,yaw:0,v:1,drive:true}))
 if(track==='enduro')window.mpHill(T,world,'hrim',{position:{x:0,y:0,z:0},rotation:{}},{vd:1,heading:0},'play',.015,make)
 else window.mpFrame(T,world,j,()=>0,make)
 assert.equal(state.track,track);assert.equal(world.children.filter(o=>o.modelID===model).length,2)
 }}
window.mpClear();assert.equal(world.children.length,0);console.log('Room/duplicate/model swaps OK')
