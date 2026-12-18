import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {WebSocketServer, WebSocket} from 'ws'
import {Room} from './room.mjs'

const page=readFileSync(new URL('../../tmp/co-op.html',import.meta.url))
const server=createServer((request,response)=>{
  if(request.method!=='GET'||request.url!=='/'){response.writeHead(404).end();return}
  response.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'})
  response.end(page)
})
const sockets=new WebSocketServer({server,path:'/bay',maxPayload:2048,verifyClient:({origin,req})=>{
  try{return new URL(origin).host===req.headers.host}catch{return false}
}})
const room=new Room()
sockets.on('connection',ws=>{
  const id=room.join(msg=>{
    if(ws.readyState===WebSocket.OPEN&&ws.bufferedAmount<256*1024)ws.send(JSON.stringify(msg))
  })
  if(!id){ws.close(1013,'Room full');return}
  let budget=60
  const refill=setInterval(()=>budget=60,1000)
  ws.on('message',raw=>{
    if(--budget<0)return
    try{room.input(id,JSON.parse(raw.toString()))}catch{ws.close(1007)}
  })
  ws.on('error',()=>ws.terminate())
  ws.on('close',()=>{clearInterval(refill);room.leave(id)})
  ws.live=true
  ws.on('pong',()=>ws.live=true)
})
setInterval(()=>{
  for(const ws of sockets.clients){
    if(!ws.live){ws.terminate();continue}
    ws.live=false;ws.ping()
  }
},15000)
let tick=0
setInterval(()=>{
  room.tick(1/30)
  if(++tick%2===0&&room.players.size)room.broadcast()
},1000/30)
const host=process.env.HOST||'127.0.0.1',port=Number(process.env.PORT??8080)
server.listen(port,host,()=>console.log('Ice Brigade · http://'+host+':'+port+'/'))
