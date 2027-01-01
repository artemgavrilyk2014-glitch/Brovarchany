const {EventEmitter}=require('node:events'),assert=require('node:assert/strict'),net=require('node:net')
const {frame,presence}=require('./rpc.cjs')
let socket,msg=[]
net.createConnection=name=>{
 assert.equal(name,'\\\\.\\pipe\\discord-ipc-0')
 socket=new EventEmitter();socket.setTimeout=socket.end=()=>{};socket.writable=true
 socket.write=b=>msg.push(JSON.parse(b.subarray(8)))
 return socket
}
const app=new EventEmitter(),ipc=new EventEmitter(),page=Object.assign(new EventEmitter(),{mainFrame:{},isDestroyed:()=>false})
presence(app,ipc,page,'')
const send=data=>ipc.emit('bro:presence',{sender:page,senderFrame:page.mainFrame},data)
send({mode:'nova',client:'bad'});assert(!socket)
send({mode:'nova',online:true,car:'bus',client:'123456789123456789',room:'SECRET'})
socket.emit('connect')
const ready=frame(1,{evt:'READY'})
socket.emit('data',ready.subarray(0,5));socket.emit('data',ready.subarray(5))
assert.equal(msg[1].args.activity.details,'Нова пошта');assert(!JSON.stringify(msg).includes('SECRET'))
app.emit('before-quit');assert.equal(msg[2].args.activity,null);console.log('Discord simulated handshake, details, teardown OK')
