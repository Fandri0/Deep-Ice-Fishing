import {pi,tau,sides,ink,navy,white,milk,mint,orange,yellow,gold,black,node,box,cyl,disk,ring,ball,bar,tube,plate,motion} from '../src/forms.mjs'
import {body} from '../src/fish.mjs'
import {rod} from '../src/rods.mjs'

// Fractional stations along the spine: half height, half width. Tail pivots at the last station.
const shapes={
 clown:   [0xff6a16,0xbe3819,orange,milk,.14,.054,.62,[[0,.047,.045],[.1,.135,.107],[.2,.19,.143],[.3,.201,.15],[.44,.2,.14],[.56,.169,.112],[.69,.097,.083],[.76,.058,.048]]],
 puffer:  [0xffd839,0xf39019,0xff9522,milk,.15,.077,.69,[[0,.08,.08],[.1,.212,.21],[.23,.29,.28],[.4,.327,.32],[.55,.29,.29],[.7,.18,.18],[.77,.057,.058]]],
 trout:   [0x85e2d4,0x195d72,0xff607b,milk,.12,.043,.68,[[0,.04,.05],[.13,.098,.084],[.28,.136,.112],[.43,.14,.108],[.6,.119,.09],[.77,.048,.045]]],
 catfish: [0x6952ae,0x302a63,0xe68bff,0xdedaff,.12,.051,1.35,[[0,.064,.13],[.12,.13,.16],[.27,.15,.168],[.42,.14,.145],[.6,.1,.107],[.79,.042,.044]]],
 sail:    [0x268cec,0x14259c,0xff345a,0xffedad,.29,.036,.87,[[0,.009,.01],[.21,.028,.026],[.31,.102,.087],[.44,.132,.107],[.58,.11,.09],[.79,.027,.029]]],
 shark:   [0x5298ba,0x164376,0x286595,white,.16,.041,1.2,[[0,.031,.047],[.1,.092,.084],[.22,.135,.118],[.37,.153,.127],[.54,.132,.113],[.76,.043,.047]]],
 lantern: [0x493885,0x1e1b54,0x46ffe5,0x9e65df,.14,.084,1.55,[[0,.136,.119],[.12,.222,.21],[.28,.257,.244],[.47,.214,.196],[.61,.12,.122],[.73,.049,.043]]],
 crown:   [0x20cafa,0x2731b9,0x9cffff,white,.13,.06,1.6,[[0,.055,.062],[.14,.161,.13],[.27,.195,.16],[.43,.195,.155],[.57,.14,.12],[.71,.045,.045]]]
}
export function extraFish(id){
 const [base,dark,fin,belly,ex,r,period,stations]=shapes[id]
 const root=node(null,id),b=node(root,'body',-.5),tx=stations.at(-1)[0]-.01
 const tail=node(b,'tail',tx),w=1-tx
 const profile=stations.map(([x,h,z])=>[x,h,-h*.88,z])
 body(b,id,profile,base,dark,belly,(j,h,c)=>{
  if(id==='clown'&&[2,4,6].includes(j))return white
  if(id==='trout'&&Math.abs(h)<.21&&j>0)return fin
  if(id==='shark'&&h<-.14)return white
  if(id==='crown'&&j%2&&h>.1)return 0x7571ff
  return c
 })
 const lip=-stations[0][1]*.42
 node(b,'hook_socket',0,lip)
 box(b,ink,0,lip,0,.014,.013,stations[0][2]*1.92,.004)
 const crest=(pts,c=fin)=>plate(b,c,pts,0,.024,.004)
 const [x,h,z]=stations[2]
 for(const s of sides){
  const eye=node(b,'eye'+(s<0?'R':'L'),ex,h*.27,s*(stations[1][2]+(ex-stations[1][0])/(x-stations[1][0])*(z-stations[1][2])))
  eye.rotation.y=s>0?-.3:pi+.3
  for(const [color,radius,d] of [[ink,1,0],[id==='lantern'?fin:milk,.91,.36],[black,.68,.49]])disk(eye,color,0,0,r*d,r*radius,r*(d?.19:.74))
  disk(eye,white,-s*r*.22,r*.26,r*.61,r*.22,.004,9)
  const wing=node(b,'fin'+s,x+.05,-.015,s*z)
  plate(wing,fin,[[0,.01],[.078,.011],[.17,id==='shark'?-.16:-.074],[.05,-.07]],0,.02)
  wing.rotation.y=-s*.48
 }
 if(id==='clown')crest([[.18,.16],[.31,.252],[.51,.233],[.65,.098]],ink)
 if(id==='puffer')for(let j=0;j<14;j++){
  const a=j*tau/14,c=Math.cos(a),s=Math.sin(a)
  bar(b,fin,[.39+.29*c,.292*s,0],[.39+.393*c,.393*s,0],.04,.002,6)
  for(const side of sides)disk(b,0x914726,.4+c*.179,s*.161,side*.265,.021,.027,6)
 }
 if(id==='trout'){
  crest([[.31,.114],[.405,.22],[.55,.11]],dark)
  for(const s of sides)for(let k=0;k<8;k++)disk(b,dark,.24+k*.05,.05+.034*(k%2),s*(.106-.013*(k%2)-.009*Math.max(0,k-4)),.012,.013,7)
 }
 if(id==='catfish'){
  crest([[.28,.13],[.34,.213],[.42,.133],[.55,.184],[.71,.06]])
  for(const s of sides)for(const y of [-.04,-.085])tube(b,milk,[[.036,-.02,s*.111],[-.034,y,s*.18],[.041,y*2.35,s*.225],[.176,y*2.2,s*.249]],.009)
 }
 if(id==='sail'){
  crest([[.292,.087],[.357,.326],[.484,.378],[.598,.293],[.72,.057]])
  for(let k=0;k<5;k++)bar(b,yellow,[.342+.067*k,.085,0],[.367+.054*k,.294+.044*Math.sin(k)-k*.012,0],.012,.003,6)
 }
 if(id==='shark'){
  crest([[.298,.122],[.494,.327],[.47,.191],[.524,.104]])
  for(const s of sides)for(let j=0;j<3;j++)bar(b,navy,[.215+j*.03,.042,.116*s],[.211+j*.03,-.034,s*.119],.007)
 }
 if(id==='lantern'){
  tube(b,fin,[[.31,.2,0],[.233,.378,0],[.037,.366,0],[-.032,.246,0]],.014)
  ball(b,0xffed51,-.032,.237,0,.059)
  for(const s of sides)for(let j=0;j<5;j++){
   disk(b,fin,.315+j*.073,.018*j,s*[.236,.218,.193,.164,.124][j],.021,.028,8)
   bar(b,milk,[0,lip-.007,j*.041*s],[-.013,lip+.045,j*.041*s],.014,.001,6)
  }
 }
 if(id==='crown'){
  for(let k=0;k<6;k++){
   const x=.14+k*.086,y=.134-.014*Math.abs(k-2)
   crest([[x,y],[x+.094,y+.133+.042*(k%2)],[x+.125,y-.04]],k%2?fin:white)
  }
  for(const s of sides)for(let j=0;j<5;j++)disk(b,yellow,.236+j*.076,.024,s*(.154-.02*Math.max(0,j-2)),.032,.019,4)
 }
 const height={crown:.29,sail:.211,shark:.187,puffer:.117}[id]??.154
 plate(tail,fin,[[0,.03],[w,height],[w*.66,0],[w,-height],[0,-.03]],0,.031)
 for(const s of sides)for(const dir of sides)bar(tail,id==='crown'?gold:dark,[.015,0,.018*s],[.836*w,dir*height*.76,.018*s],.008,.003,6)
 root.animations=[motion('swim',period,[[tail,[0,.41,0,-.41,0].map(y=>[0,y,0])]])]
 return root
}

const custom={
 flare:[0xad2034,yellow,orange,0x6a1428,.12,1.37],reef:[0x028c97,mint,0xff7992,0x123765,.137,1.51],
 vortex:[ink,0xbeff2e,0x63c539,0x4c468a,.151,1.66],polar:[0x398bff,white,0x74edff,0x353499,.148,1.78]
}
export function extraRod(id){
 const palette=custom[id],p=rod(-1,{id,palette}),g=p.getObjectByName('grip')
 const [,trim,color,edge,r]=palette
 if(id==='flare')for(let j=0;j<3;j++){
  const z=.2+j*.092
  plate(g,j===1?yellow:orange,[[z,0],[z,.115],[z+.116,.18-j*.032],[z+.073,.072],[z+.135,0]],0,.034).rotation.y=-pi/2
 }
 if(id==='reef')for(const s of sides){
  tube(g,color,[[0,0,.2],[s*.078,.128,.26],[s*.116,.151,.353],[s*.109,.218,.399]],.022)
  bar(g,color,[s*.077,.129,.26],[s*.081,.227,.28],.022,.013)
  ball(g,milk,s*.084,.231,.28,.033)
 }
 if(id==='vortex'){
  for(let i=0;i<6;i++)ring(g,trim,0,0,.38+i*.067,.103-i*.009,.015,'z').rotation.x=-.39
  for(const s of sides)bar(g,edge,[s*.096,0,.293],[s*.045,0,.787],.018,.011)
 }
 if(id==='polar'){
  ring(g,trim,0,-r-.043,.248,r+.035,.018,'x')
  for(const s of sides)for(let j=0;j<4;j++){
   const z=.21+j*.082
   bar(g,j%2?white:color,[0,.01,z],[s*.096,.225-.029*j,z+.153],.053,.004,5)
  }
  for(let j=0;j<4;j++)disk(g,yellow,0,0,.661+j*.147,.036-j*.004,.042)
 }
 return p
}
