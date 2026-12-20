import * as T from 'three'

const pi=Math.PI,tau=2*pi,V=(...a)=>new T.Vector3(...a)
const defaultIce=[0x6edbf9,0x42c8fb,0x82efff,0x54d0ff],snow=0xeff7ff,wood=0xd96a2b,bark=0x71312a,red=0xff2036,yellow=0xffba13,dark=0x112c57
export function texture(draw,w=256,h=w){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t
}
const glowMap=texture(c=>{
 const g=c.createRadialGradient(128,128,0,128,128,125)
 g.addColorStop(0,'#ffffffe0');g.addColorStop(.23,'#ffffff65');g.addColorStop(1,'#ffffff00')
 c.fillStyle=g;c.fillRect(0,0,256,256)
})
export function halo(group,x,y,z,color,r){
 const s=new T.Sprite(new T.SpriteMaterial({map:glowMap,color,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
 s.position.set(x,y,z);s.scale.set(r,r,1);group.add(s);return s
}
function studMap(){
 const N=64,data=new Uint8Array(N*N*4)
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const x=i-31.5,y=j-31.5,d=Math.max(Math.abs(x),Math.abs(y)),q=d>13&&d<19?1.4:0
  const n=V(Math.abs(x)>=d?Math.sign(x)*q:0,Math.abs(y)>=d?Math.sign(y)*q:0,1).normalize()
  data.set([...n.toArray().map(v=>127.5*(v+1)),255],(j*N+i)*4)
 }
 const t=new T.DataTexture(data,N,N);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(11,11)
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t
}
// Paint the cracks and contact shadows in lake coordinates. One sample per
// pixel works on the instanced slabs as well as the cut-out around the hole.
function frostMap(){
 let seed=937
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 return texture((c,size)=>{
  c.translate(size/2,size/2);c.scale(size/32,size/32)
  c.fillStyle='#f4ffff'
  for(let i=0;i<310;i++){
   const x=rand()*30-15,z=rand()*30-15,r=.33+rand()*1.22
   c.save();c.translate(x,z);c.rotate(-.59)
   c.globalAlpha=.065+rand()*.16
   c.beginPath();c.moveTo(-r,0);c.lineTo(0,-.07*r);c.lineTo(r,0);c.lineTo(.41*r,.05*r)
   c.closePath();c.fill();c.restore()
  }
  for(let i=0;i<19;i++){
   const a=i*tau/19+rand()*.12
   c.save();c.rotate(a);c.translate(1.8,0)
   c.fillStyle='#eaffff9c'
   const l=.65+rand()*2.26
   c.beginPath()
   for(const [x,y] of [[0,0],[.4,.095],[.48,-.06],[.64,-.032],[1,-.37],[.64,.005],[.59,.004],[.7,.26],[.55,0],[.49,-.01],[.43,.14],[0,.084]])c.lineTo(x*l,y*l)
   c.closePath();c.fill();c.restore()
  }
  function shade(x,z,r,depth=1){
   c.save();c.translate(x,z);c.scale(r,r*depth)
   const g=c.createRadialGradient(0,0,.35,0,0,1)
   g.addColorStop(0,'#005aaa9c');g.addColorStop(.42,'#0062bb63');g.addColorStop(1,'#025ec400')
   c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
  }
  shade(0,0,2.5);shade(2.69,1.79,1.35,.76);shade(-2.79,.51,1.07)
  for(const s of [-1,1]){
   shade(s*10,-8.28,3.1);shade(-6.6+1.66*s,-4.28,.83,1.7)
  }
  shade(-6.6,-4.28,1.88)
 },1024)
}
function iceSurface(map){
 const mat=new T.MeshStandardMaterial({map,normalMap:studMap(),roughness:.69,normalScale:new T.Vector2(.38,.38)})
 mat.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
   #include <uv_vertex>
   vec4 point=vec4(position,1.);
   #ifdef USE_INSTANCING
    point=instanceMatrix*point;
   #endif
   vMapUv=(modelMatrix*point).xz*vec2(1.,-1.)/32.+.5;
  `)
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
   vec4 surface=texture2D(map,vMapUv);
   diffuseColor.rgb=mix(diffuseColor.rgb,surface.rgb,surface.a);
  `)
 }
 return mat
}
export function mesh(parent,geo,color,x=0,y=0,z=0,mat){
 const m=new T.Mesh(geo,mat||new T.MeshStandardMaterial({color,roughness:.54}))
 m.position.set(x,y,z);parent.add(m);return m
}
export function segment(m,a,b,r){
 const d=b.clone().sub(a)
 m.position.copy(a).lerp(b,.5);m.scale.set(r,d.length(),r);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())
}
export function world(scene,local=false,theme={}){
 const {ice=defaultIce,roof=snow,cabin=0x207bbe}=theme
 let seed=781
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const batches={},entrance={},dummy=new T.Object3D(),walls=[]
 const gateFront=new T.Group();scene.add(gateFront)
 let batch=batches
 function block(c,x,y,z,w,h,d,ry=0,rz=0,kind='block',rx=0){
  dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,rz,'YXZ');dummy.scale.set(w,h,d);dummy.updateMatrix()
  ;(batch[kind]??=[]).push([dummy.matrix.clone(),new T.Color(c)])
 }
 const lamp=(c,x,y,z,s)=>block(c,x,y,z,s,s,s,0,0,'lamp')
 const lightParent=()=>batch===entrance?gateFront:scene
 function studs(c,x,y,z,n,m,g,ang=0){
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
   const u=(i-(n-1)/2)*g,v=(j-(m-1)/2)*g
   block(c,x+u*Math.cos(ang)+v*Math.sin(ang),y,z+v*Math.cos(ang)-u*Math.sin(ang),.56*g,.19*g,.56*g,ang)
  }
 }
 const sky=mesh(scene,new T.SphereGeometry(160,28,18),null,0,0,0,theme.sky?.()??new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 v;void main(){
   vec3 d=normalize(v);
   float f=smoothstep(-.12,.62,d.y);
   vec3 blue=mix(vec3(.50,.92,1.),vec3(.012,.25,1.),pow(f,.48));
   float sun=clamp(dot(d,normalize(vec3(-.42,.49,-.84))),0.,1.);
   gl_FragColor=vec4(blue+vec3(1.,.85,.49)*(.37*pow(sun,28.)+.9*pow(sun,300.)+smoothstep(.994,.995,sun)),1.);
  #include <colorspace_fragment>
  }`}))
 const under=mesh(scene,new T.PlaneGeometry(310,310),theme.ice?.[0]??0x92e9ff,0,-.212,0)
 under.rotation.x=-pi/2
 under.material.transparent=true
 under.material.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   diffuseColor.a*=1.-smoothstep(.19,.49,length(vMapUv-.5));
   #include <opaque_fragment>
  `)
 }
 under.material.map=texture(c=>{c.fillStyle='white';c.fillRect(0,0,4,4)},4)
 const N=4.8, count=25
 const frost=frostMap(),iceMat=iceSurface(frost)
 const floor=new T.InstancedMesh(new T.PlaneGeometry(N,N),iceMat,count*count-1)
 let n=0
 for(let j=-12;j<=12;j++)for(let i=-12;i<=12;i++){
  if(!i&&!j)continue
  dummy.rotation.set(-pi/2,0,0);dummy.position.set(i*N,0,j*N);dummy.scale.setScalar(1);dummy.updateMatrix()
  floor.setMatrixAt(n,dummy.matrix);floor.setColorAt(n++,new T.Color(ice[((i+j+16)%2)+(rand()>.58?2:0)]))
 }
 scene.add(floor);floor.receiveShadow=true
 const H=N/2,shape=new T.Shape([[-H,-H],[H,-H],[H,H],[-H,H]].map(a=>new T.Vector2(...a)))
 const hole=new T.Path();hole.absarc(0,0,1.618,0,tau,true);shape.holes.push(hole)
 const face=new T.ShapeGeometry(shape,24)
 for(let j=0;j<face.attributes.uv.count;j++)face.attributes.uv.setXY(j,face.attributes.position.getX(j)/N+.5,face.attributes.position.getY(j)/N+.5)
 const center=iceMat.clone();center.onBeforeCompile=iceMat.onBeforeCompile;center.color.setHex(ice[0])
 const tile=mesh(scene,face,null,0,0,0,center);tile.rotation.x=-pi/2;tile.receiveShadow=true
 const pool=mesh(scene,new T.CircleGeometry(1.69,64),0xffffff,0,-.01,0)
 pool.rotation.x=-pi/2
 pool.material.map=texture(c=>{
  const g=c.createRadialGradient(128,128,2,128,128,124)
  g.addColorStop(0,'#10226c');g.addColorStop(.57,'#0642b1')
  g.addColorStop(.85,'#008bdf');g.addColorStop(1,'#12ebfa')
  c.fillStyle=g;c.fillRect(0,0,256,256)
 })
 pool.receiveShadow=true
 const floes=[],ripples=[]
 const staticGlows=[]
 for(let k=0;k<24;k++){
  const a=k*tau/24,x=1.775*Math.sin(a),z=1.775*Math.cos(a),c=[snow,0x58ccff,snow,0x93faff][k%4],h=.137+.123*rand()
  block(c,x,h/2-.027,z,.442,h,.459,a);studs(c,x,h-.015,z,2,2,.197,a)
 }
 for(let j=0;j<8;j++){
  const m=mesh(scene,new T.BoxGeometry(.09+.21*rand(),.066,.08+.068*rand()),ice[j%4])
  floes.push(m)
 }
 for(let j=0;j<3;j++){
  const r=mesh(scene,new T.RingGeometry(.979,1,48),null,0,.018,0,new T.MeshBasicMaterial({color:0x66e7ff,transparent:true,side:T.DoubleSide}))
  r.rotation.x=-pi/2;ripples.push(r)
 }
 function fence(x,z,len,ang=0,lights=true){
  const d=Math.cos(ang),e=-Math.sin(ang),m=Math.ceil(len/2)
  for(let k=0;k<=m;k++){
   const t=len*(k/m-.5),a=x+d*t,b=z+e*t
   block(bark,a,.614,b,.283,1.26,.283,ang);block(snow,a,1.288,b,.348,.132,.348,ang)
  }
  for(const h of [.438,.959])block(wood,x,h,z,len,.189,.178,ang)
  if(lights)for(let k=0;k<m*4;k++){
   const t=len*((k+.5)/(m*4)-.5)
   lamp([red,yellow,0x20ffd1,0xff6ed3][k%4],x+d*t-e*.121,1.111-.224*Math.sin((k%4+.5)*pi/4),z+e*t+d*.121,.139)
  }
 }
 function lantern(x,y,z,s){
  for(let h of [.084,1.126])block(dark,x,y+h*s,z,.888*s,.169*s,.888*s)
  block(yellow,x,y+1.271*s,z,.451*s,.153*s,.451*s)
  for(let a of [-1,1])for(let b of [-1,1])block(wood,x+a*.34*s,y+.581*s,z+b*.34*s,.093*s,1.055*s,.093*s)
  block(0xffdf69,x,y+.615*s,z,.641*s,.86*s,.641*s,0,0,'lamp')
  halo(lightParent(),x,y+.654*s,z,0xffbf29,2.88*s)
 }
 for(let j=0;j<5;j++)block(0x72eefa,-.811,.028,2.244+j*.352,2.47,.058,.339)
 studs(0xb5fcff,-.81,.071,2.95,7,5,.35)
 function crate(x,z){
  block(wood,x,.489,z,.998,.974,.998)
  for(let s of [-1,1]){
   for(let t of [-1,1])block(bark,x+.47*s,.49,z+.47*t,.131,.988,.131)
   for(let h of [.095,.909]){
    block(0xd88841,x,h,z+s*.497,1.065,.155,.101)
    block(0xd88841,x+s*.495,h,z,.101,.155,1.065)
   }
   block(0xd88841,x,.506,z+.514,1.065,.131,.08,0,s*.74)
  }
  lantern(x,.994,z,.589)
 }
 crate(-2.79,.51)
 block(red,2.685,.414,1.788,1.399,.805,.995)
 block(0xb81a34,2.685,.657,1.788,1.439,.105,1.05)
 block(snow,2.685,.889,1.788,1.48,.225,1.11);studs(snow,2.685,1.018,1.788,5,3,.276)
 for(let s of [-1,1]){
  const x=2.685+.514*s
  block(dark,x,.693,2.349,.196,.362,.13)
  block(yellow,x,.74,2.369,.147,.244,.142)
  block(dark,2.685+.718*s,.54,1.788,.08,.18,.46)
 }
 const badge=texture(c=>{
  c.fillStyle='white'
  c.beginPath();c.moveTo(11,64);c.quadraticCurveTo(82,-18,179,47)
  c.lineTo(243,7);c.lineTo(232,64);c.lineTo(243,121);c.lineTo(179,81)
  c.quadraticCurveTo(82,146,11,64);c.fill()
  c.fillStyle='#133262';c.beginPath();c.arc(65,56,12,0,tau);c.fill()
 },256,128)
 mesh(scene,new T.PlaneGeometry(.65,.322),null,2.685,.371,2.292,new T.MeshBasicMaterial({map:badge,transparent:true}))
 walls.push([-2.79,.51,.891],[2.685,1.788,1.014])
 function tree(x,z,s,holiday=false){
  block(bark,x,.838*s,z,.545*s,1.741*s,.545*s)
  for(let i=0;i<4;i++){
   const w=(2.956-.577*i)*s,h=(1.48+i*.921)*s
   block([0x046b67,0x008359,0x00b865,0x22cc61][i],x,h,z,w,1.138*s,w,i*.237)
   block(snow,x,h+.569*s,z,w*1.01,.265*s,w*1.01,i*.237)
   if(holiday)for(let k=0;k<12;k++){
    const a=k*tau/12,r=w*.523/Math.max(Math.abs(Math.sin(a-i*.237)),Math.abs(Math.cos(a-i*.237)))
    lamp([red,yellow,0x42deff,0xff58d3,0x54fa7a][(i+k)%5],x+r*Math.sin(a),h+.171*s*Math.sin(k*1.44),z+r*Math.cos(a),s*.224)
   }
  }
  if(holiday){
   for(let k=0;k<5;k++){
    const a=k*tau/5
    block(0xffd11f,x+Math.sin(a)*.158*s,(5.279+Math.cos(a)*.158)*s,z,.217*s,.564*s,.16*s,0,-a,'lamp')
   }
   halo(lightParent(),x,5.28*s,z,0xffd71a,2.4*s)
  }
 }
 function base(x,z,own){
  block(0x69b9db,x,.071,z,10,.146,9.6);block(snow,x,.18,z,10,.102,9.6)
  fence(x,z-4.664,10);for(let s of [-1,1]){
   fence(x+4.855*s,z,9.39,pi/2)
   if(own&&local)batch=entrance
   fence(x+3.451*s,z+4.628,3.084)
   block(wood,x+1.753*s,1.841,z+4.606,.473,3.752,.468)
   lantern(x+1.753*s,3.753,z+4.606,.478)
   if(own&&theme.gate)theme.gate(block,x+4.14*s,z+4.24,s)
   else if(own&&local)tree(x+4.14*s,z+4.24,.69,true)
   else tree(x+3.573*s,z+2.905,.879,true)
   batch=batches
  }
  if(own&&local)batch=entrance
  block(bark,x,3.526,z+4.604,4.016,.568,.532)
  block(snow,x,3.862,z+4.604,4.229,.178,.677)
  batch=batches
  block(own?cabin:0xd94238,x,1.845,z-2.507,6.384,3.37,3.563)
  for(let j=0;j<4;j++)block(roof,x,3.628+j*.391,z-2.507,7.259-j*1.662,.526,4.338)
  block(bark,x,1.436,z-.689,1.168,2.454,.169)
  for(let s of [-1,1]){
   block(dark,x+2.081*s,2.128,z-.689,1.718,1.615,.186)
   block(0xffdb72,x+2.081*s,2.128,z-.546,1.416,1.289,.13,0,0,'lamp')
   block(wood,x+2.081*s,2.128,z-.432,.126,1.285,.134)
   block(wood,x+2.081*s,2.128,z-.431,1.415,.126,.134)
  }
  for(let s of (own&&local?[-1,0,1]:[-1,1]))for(let k=0;k<2;k++){
   block(wood,x+s*2.542,.496,z+.134+k*1.66,2.287,.515,1.415)
   block(0x21c2d8,x+s*2.542,.76,z+.134+k*1.66,2.16,.193,1.286)
  }
 }
 base(.12,-14.4,true)
 const animate=theme.landscape?.({scene,block,rand,lamp,fence,lantern,walls})
 if(!theme.landscape)defaultLandscape()
 function defaultLandscape(){
 base(19,-22,false);base(-21,14,false)
 for(let j=0;j<34;j++){
  let a=tau*j/34,x=Math.sin(a)*34,z=Math.cos(a)*34,h=(5+rand()*9)*(Math.abs(x)<10?.52:.85)
  for(let k=0;k<4;k++){
   const w=12.6-2.343*k,y=h*(.466+k*.244)
   block([0x2484db,0x319ffb,0x66c5ff,0x357cc7][j%4],x,y/2,z,w,y,w,a)
   block(snow,x,y,z,w+.31,.691,w+.31,a)
   x+=Math.sin(a)*1.014;z+=Math.cos(a)*1.014
  }
  for(let k=0;k<2;k++)tree(Math.sin(a)*25+rand()*3,Math.cos(a)*25+rand()*3,.635+rand()*.855)
 }
 for(let side of [-1,1]){
  const x=side*14,z=-25
  for(let k=-3;k<=3;k++){
   const h=8.4+rand()*3
   block(k%2?0x41baf6:0x68e2ff,x+k*.703,h/2,z,.72,h,2)
   block(snow,x+k*.703,h,z,.749,.435,2.182)
   block(0xb0faff,x+k*.81,.361,z+1,.868,.916+rand(),1.434)
  }
  for(let k=0;k<3;k++){
   block(0x588cba,side*23,1.953+k*.9,-8,7.05-1.5*k,3.915,5.291)
   block(snow,side*23,3.99+k*.9,-8,7.165-1.5*k,.331,5.371)
   block(0x102946,side*23,1.716,-5.268,4.1-k*.631,2.368+k*.963,1.117+k*.099)
  }
  fence(side*13,-10,7)
  tree(side*10,-8.279,1.31,true);tree(side*13,-11.64,1.477)
 }
 for(let k=0;k<5;k++)block(k%2?snow:red,-14,1.33+2.572*k,-17,4.475-k*.494,2.626,4.475-k*.494)
 block(dark,-14,13.113,-17,4.106,.602,4.106)
 block(0xffd64b,-14,14.483,-17,2.536,2.236,2.536,0,0,'lamp')
 for(let s of [-1,1])for(let t of [-1,1])block(dark,-14+s*1.299,14.483,-17+t*1.299,.261,2.395,.253)
 for(let j=0;j<3;j++)block(red,-14,15.812+.532*j,-17,4-j*1.396,.544,4-j*1.396)
 halo(scene,-14,14.5,-17,0xffbd21,7)

 for(let i=0;i<25;i++){
  const a=i*tau/25,r=39+rand()*23,h=17+rand()*16
  for(let j=-2;j<=2;j++)block(snow,Math.sin(a)*r+j*3,h,Math.cos(a)*r+rand()*3,5,1.58+(3-Math.abs(j))*rand()*2,5.342,0,0,'cloud')
 }
 // Fractured ice in the distance continues past the mountain ring.
 for(let k=0;k<46;k++){
  const a=tau*k/46,dist=51+rand()*7,h=5+rand()*8
  for(let j=0;j<3;j++){
   const x=dist*Math.sin(a),z=dist*Math.cos(a)
   block(0x87b8db,x,h*.216+j*h*.326,z,14-j*4,h*.416,14-j*4,a)
   block(snow,x,h*(.436+j*.326),z,14.53-j*4,.762,14.53-j*4,a)
  }
 }
 }
 const rig=new T.Group();scene.add(rig);rig.position.set(-6.6,0,-4.277)
 for(let s of [-1,1]){
  block(wood,-6.6+s*1.663,2.639,-4.277,.54,5.286,.574)
  for(let h of [.51,4.56])block(dark,-6.6+s*1.663,h,-4.277,.634,.335,.642)
  block(bark,-6.6+s*1.663,.93,-3.627,.278,2.452,.256,0,0,'block',-.605)
  block(dark,-6.6+s*.604,4.937,-4.285,.164,.906,.472)
  block(yellow,-6.6+s*.604,4.52,-4.285,.47,.509,.481)
  block(bark,-6.6+s*.604,3.529,-4.277,.066,2.018,.07)
 }
 block(wood,-6.6,5.195,-4.277,4.53,.491,.688)
 block(snow,-6.6,5.51,-4.277,4.64,.198,.712)
 const weight=new T.Group();rig.add(weight)
 mesh(weight,new T.BoxGeometry(1.875,1.753,1.866),0x39d2ff).castShadow=true
 for(let s of [-1,1]){
  mesh(weight,new T.BoxGeometry(.152,1.829,1.946),dark,s*.604)
  mesh(weight,new T.BoxGeometry(1.921,.119,1.917),0xa1f8ff,0,s*.757)
 }
 const signY=local?5.11:1.121,signZ=local?.41:1.596
 mesh(rig,new T.BoxGeometry(3.88,.826,.143),local?yellow:wood,0,signY,signZ)
 if(!local)block(bark,-6.6,.491,-2.846,.269,.957,.289)
 const label=texture(c=>{
  c.fillStyle=local?'#123366':'#663318';c.fillRect(0,0,512,160);c.fillStyle='#ffda64';c.textAlign='center'
  if(local){
   c.font='900 85px Arial';c.textBaseline='middle';c.fillText('ТРЕНИРОВКА',256,85,471)
  }else{
   c.font='900 51px Arial';c.fillText('ГЛУБИНА • 1',256,65)
   c.fillStyle='white';c.font='bold 44px Arial';c.fillText('100 монет',256,127)
  }
 },512,160)
 mesh(rig,new T.PlaneGeometry(3.74,.72),null,0,signY,signZ+.079,new T.MeshBasicMaterial({map:label}))
 if(local){
  const lift=texture(c=>{
   c.fillStyle='#fbffff';c.fillRect(21,55,214,18)
   for(const x of [6,230])c.fillRect(x,35,20,58)
   for(const x of [31,196])c.fillRect(x,14,29,100)
  },256,128)
  mesh(weight,new T.PlaneGeometry(.88,.48),null,0,0,.941,new T.MeshBasicMaterial({map:lift,transparent:true}))
 }
 const circle=mesh(rig,new T.RingGeometry(1.1,1.228,40),null,0,.056,3.654,new T.MeshBasicMaterial({color:0xffdf51}))
 circle.rotation.x=-pi/2
 const gate=texture(c=>{c.fillStyle='white';c.font='900 70px Arial';c.textAlign='center';c.fillText('МОЯ БАЗА',256,90,478)},512,128)
 mesh(gateFront,new T.PlaneGeometry(3.533,.844),null,.12,3.562,-9.508,new T.MeshBasicMaterial({map:gate,transparent:true}))
 for(const [group,parts] of [[scene,batches],[gateFront,entrance]])for(let [type,arr] of Object.entries(parts)){
  const mat=type==='lamp'||type==='cloud'?new T.MeshBasicMaterial({fog:type!=='cloud'}):new T.MeshStandardMaterial({roughness:.63})
  // On a long tracking shot hide only scenery on the camera side of the lake.
  mat.onBeforeCompile=shader=>{
   shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`
    vec2 eye=cameraPosition.xz;
    float front=dot(eye,instanceMatrix[3].xz)/max(.01,length(eye));
    #include <project_vertex>
    if(length(eye)>12. && front>10. && length(instanceMatrix[3].xz)>13.)gl_Position=vec4(2.,2.,2.,1.);
   `)
  }
  const obj=new T.InstancedMesh(new T.BoxGeometry(),mat,arr.length)
  arr.forEach(([a,c],j)=>{obj.setMatrixAt(j,a);obj.setColorAt(j,c)})
  obj.receiveShadow=obj.castShadow=type==='block';group.add(obj)
 }
 staticGlows.push(...scene.children.filter(o=>o.isSprite&&o.position.length()>13))
 return {walls,update(t,camera,inside=false){
  sky.position.copy(camera.position)
  animate?.(t,camera)
  if(sky.material.uniforms.clock)sky.material.uniforms.clock.value=t
  gateFront.visible=!inside
  staticGlows.forEach(o=>o.visible=!(camera.position.length()>12&&o.position.length()>13&&o.position.x*camera.position.x+o.position.z*camera.position.z>10*Math.hypot(camera.position.x,camera.position.z)))
  weight.position.y=1.94+.265*Math.sin(t*1.91)
  circle.scale.setScalar(1+.056*Math.sin(t*3))
  floes.forEach((m,j)=>{let a=t*.092+j*2.398,r=1.12+.287*Math.cos(t*.58+j)
   m.position.set(Math.sin(a)*r,.034+.023*Math.sin(t+j),Math.cos(a)*r);m.rotation.y=a*3})
  ripples.forEach((m,j)=>{const r=(j/3+t*.53)%1;m.scale.setScalar(.1+1.5*r);m.material.opacity=.78*(1-r)})
  pool.position.y=-.018+.012*Math.cos(t*3.112)
 }}
}

