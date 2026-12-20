import * as T from 'three'
import {halo,mesh,world} from '../game/world.mjs'

const pi=Math.PI,tau=2*pi,sides=[-1,1]
// Each skyline is a single draw. The ribbons and stars use view direction, so
// they stay at infinity even when the camera tracks an airborne helper.
function sky(horizon,zenith,disc,night=false){
 return ()=>new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,
  uniforms:{clock:{value:0},horizon:{value:new T.Color(horizon)},zenith:{value:new T.Color(zenith)},sun:{value:new T.Vector3(...disc).normalize()}},
  vertexShader:'varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 v;uniform vec3 horizon,zenith,sun;uniform float clock;
  void main(){
   vec3 d=normalize(v);
   float h=smoothstep(.02,.68,d.y);
   vec3 c=mix(horizon,zenith,pow(h,.47));
   float r=distance(sun,d);
   ${night?`
   vec2 st=vec2(atan(d.x,d.z),asin(d.y))*85.;
   float star=fract(sin(dot(floor(st),vec2(12.9898,78.233)))*43758.545);
   c+=vec3(smoothstep(.991,1.,star)*(1.-smoothstep(.0,.17,length(fract(st)-.5))));
   float a=atan(d.x,-d.z);
   for(int i=0;i<2;i++){
    float x=a+float(i)*.83,t=clock*.21;
    float y=d.y-.23-.07*sin(5.*x+t)-.033*cos(12.*x-t*.7)-float(i)*.09;
    float curtain=.77+.14*sin(x*67.+t)+.09*sin(193.*x-t*2.);
    c+=mix(vec3(.015,.87,.55),vec3(.39,.1,.76),smoothstep(.0,.12,y))*curtain*smoothstep(-.02,.01,y)*exp(-max(0.,y)*13.);
   }
   c+=vec3(.6,.9,1.)*(.22*exp(-r*10.)+1.-smoothstep(.052,.054,r));`:`
   c+=vec3(1.,.72,.31)*(.56*exp(-r*6.)+1.-smoothstep(.071,.074,r));
   float a=atan(d.x,-d.z);
   float wisps=sin(d.y*57.+sin(a*7.+clock*.035)*.72)+.4*cos(a*21.+d.y*9.);
   c+=vec3(.24,.11,.08)*smoothstep(.88,1.34,wisps)*(1.-h);`}
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`})
}
function ridge({block,rand},colors,cap){
 for(let j=0;j<40;j++){
  const a=j*tau/40,r=31+rand()*12,h=3+rand()*8
  for(let k=0;k<4;k++){
   const w=13-k*2.7,x=Math.sin(a)*(r+k),z=Math.cos(a)*(r+k)
   block(colors[j%colors.length],x,h*(k+.5)/4,z,w,h*.28,w,a)
   block(cap,x,h*(k+1)/4,z,w+.14,.26,w+.14,a)
  }
 }
}
function pine(block,x,z,h,c){
 block(0x5b302c,x,.21*h,z,.092*h,.42*h,.092*h)
 for(let i=0;i<4;i++){
  const w=h*(.51-i*.1)
  block(c,x,(.36+.178*i)*h,z,w,.222*h,w,i*.3)
 }
}
function forest(env){
 const {block,scene,rand,lantern,walls,fence}=env
 ridge(env,[0x67507a,0x904963,0x9b635b],0xffc48b)
 const foliage=[0xef5b24,0xffac20,0x0d625b,0xc92428,0x174d54]
 for(let i=0;i<90;i++){
  const a=i*tau/90,r=24+rand()*5
  pine(block,Math.sin(a)*r,Math.cos(a)*r,3+rand()*6,foliage[i%5])
 }
 for(const s of sides){
  for(let j=0;j<9;j++){
   const x=s*(12+rand()*5),z=-17+j*3.9,h=3.4+rand()*3.8
   if(Math.abs(z)<5||s===1&&z<-8)continue
   pine(block,x,z,h,foliage[j%5]);walls.push([x,z,.85])
  }
  fence(s*10,-12,7,0,false)
  // Timber piers and bollards flank the open casting lane.
  for(let j=0;j<14;j++)block(j%2?0xb86a38:0xd98639,s*10,.055,7+j*.52,3.9,.15,.494)
  for(let j=0;j<3;j++)for(const d of sides){
   const x=s*10+d*1.82,z=7+j*3.3
   block(0x542932,x,.47,z,.36,.95,.36);lantern(x,.95,z,.48);walls.push([x,z,.54])
  }
 }
 // Sawmill, wheel axle facing the player.
 const x=9,z=-16
 walls.push([x,z,3.55],[x-1,z+2.7,2.1])
 for(let j=0;j<11;j++)block(j%2?0xb85125:0x9d361b,x,.24+j*.46,z,6.42,.482,4.6)
 for(let j=0;j<7;j++)block(j%2?0x18394a:0x224a58,x,5.1+j*.41,z,7.66-j*.98,.48,5.4)
 for(const s of sides){
  block(0x472035,x+s*2.87,2.46,z+2.33,.4,5,.34)
  block(0xffe26b,x+s*1.68,3.85,z+2.37,1.18,1.39,.11,0,0,'lamp')
  block(0x622128,x+s*1.68,3.85,z+2.51,.1,1.51,.14)
  block(0x622128,x+s*1.68,3.85,z+2.51,1.31,.1,.14)
 }
 block(0x5b2a27,x+2,6,z,.82,4,.83);block(0xd75822,x+2,8,z,1.03,.39,1.04)
 const wheel=new T.Group();scene.add(wheel);wheel.position.set(x-1,2.78,z+3.1)
 const spoke=new T.BoxGeometry(.21,5.32,.29),bucket=new T.BoxGeometry(1.09,.24,1.11)
 for(let j=0;j<16;j++){
  const a=j*tau/16
  if(j<8)mesh(wheel,spoke,0x703125).rotation.z=a
  mesh(wheel,bucket,j%2?0xe48731:0xffae41,Math.sin(a)*2.59,Math.cos(a)*2.59,0).rotation.z=-a
 }
 for(const s of sides)mesh(wheel,new T.TorusGeometry(2.24,.12,5,16),0x51202b,0,0,s*.39)
 mesh(wheel,new T.CylinderGeometry(.42,.42,1.55,10),0xffbd36).rotation.x=pi/2
 return (t,camera)=>{wheel.rotation.z=-t*.32;wheel.visible=camera.position.z>-12}
}

const crystal=(block,x,z,h,s)=>{
 for(let j=0;j<3;j++){
  const a=s*(j-1)*.34,l=h*(j===1?1:j===0?.52:.7)
  const color=[0x6796ff,0x41ebed,0xbb72ff][j]
  block(color,x-Math.sin(a)*l*.48,l*.45,z,.17*h,l,.16*h,.21,a)
  block(0xd2ffff,x-Math.sin(a)*l*.92,Math.cos(a)*l*.95,z,.114*h,.13*h,.114*h,0,a+pi/4,'lamp')
 }
}
function aurora(env){
 const {block,scene,rand,walls}=env
 ridge(env,[0x26296e,0x304c9a,0x373278],0x8dbdff)
 for(let i=0;i<34;i++){
  const a=tau*i/34,r=23+4*rand()
  crystal(block,r*Math.sin(a),r*Math.cos(a),2+rand()*6,i%2?1:-1)
 }
 // Glacial arches with luminous keystones, staggered sizes and hanging icicles.
 for(const [x,z,r] of [[9,-13,4.1],[-13,-16,5.2],[15,11,4.3],[-13,12,4.5],[1,-24,5.25]]){
  for(const s of sides){
   const px=x+s*r
   block(0x3757bf,px,r*.56,z,r*.38,r*1.23,r*.52)
   for(let j=0;j<4;j++)block(j===3?0x67fbff:0x5983ef,px,r*(.11+j*.29),z,r*.43,.21,r*.56)
   walls.push([px,z,r*.25+.28]);crystal(block,px,z+1.24,r*.71,s)
  }
  for(let j=0;j<=16;j++){
   const a=j*pi/16,px=x+Math.cos(a)*r,y=r*(1.12+Math.sin(a))
   block(j%2?0x587def:0x729ff5,px,y,z,r*.42,r*.248,r*.55,0,a)
   block(j===8?0xffccfa:0x5cfbff,px,y,z+r*.278,r*.19,.093,.12,0,a,'lamp')
   if(j>2&&j<14&&j%2)block(0x91e7ff,px,y-r*.31,z,.29,r*(.42+.33*rand()),.34)
  }
  halo(scene,x,r*2.12,z+r*.33,0x56faff,4)
 }
 for(const s of sides)for(const z of [-8,7]){
  crystal(block,s*9,z,3.1,s);walls.push([s*9,z,1.25]);halo(scene,s*9,1.15,z+.5,0x714fff,5)
 }
}
function shrine(block,x,z,h){
 for(const s of sides){
  block(0xc52023,x+s*.33*h,h*.49,z,.082*h,h,.082*h)
  for(const k of [.1,.72,.95])block(0x291733,x+s*.33*h,k*h,z,.114*h,.077*h,.125*h)
  block(0xffce42,x+s*.42*h,.79*h,z,.068*h,.12*h,.073*h,0,0,'lamp')
  block(0x27142f,x+s*.493*h,1.056*h,z,.18*h,.066*h,.17*h,0,s*.3)
 }
 block(0xfe3f15,x,.733*h,z,.93*h,.057*h,.083*h)
 block(0xb10e23,x,.958*h,z,1.03*h,.089*h,.12*h)
 block(0x311a36,x,1.027*h,z,.97*h,.067*h,.17*h)
 block(0xffb837,x,.864*h,z,.111*h,.194*h,.121*h)
}
function volcano(env){
 const {block,scene,rand,lamp,walls}=env
 ridge(env,[0x321f42,0x52253d,0x6a2840],0xa7473b)
 for(let i=0;i<67;i++){
  const a=i*tau/67,r=24+3*rand(),x=r*Math.sin(a),z=r*Math.cos(a),h=1+rand()*4
  block(i%2?0x261834:0x482240,x,h*.5,z,3.2,h,3.4,a)
  block(i%2?0xff461c:0xff8313,x,h,z,3.23,.14,3.5,a,0,'lamp')
 }
 const cx=5,cz=-29
 for(let j=0;j<11;j++){
  const w=22-j*1.7,y=j*1.08+.43
  block([0x3c2445,0x502544,0x48223c][j%3],cx,y,cz,w,1.18,w)
  for(let k=-2;k<=2;k++){
   const x=cx+k*w*.173+.42*Math.sin(j+k*3)
   block(0xff4711,x,y,cz+w/2+.03,.92,1.22,.13,0,0,'lamp')
   block(0xffbb1d,x,y+.55,cz+w/2-.49,1.25,.126,1.2,0,0,'lamp')
  }
 }
 block(0xffc52c,cx,11.86,cz,5.21,.4,5.2,0,0,'lamp');halo(scene,cx,12,cz+2,0xff6017,14)
 for(const [x,z,h] of [[9,-10,5.6],[-11,-14,7],[0,17,7]]){
  shrine(block,x,z,h)
  for(const s of sides)walls.push([x+s*.33*h,z,.74])
 }
 for(const s of sides)for(let k=0;k<7;k++){
  const x=s*(14+rand()*3),z=-16+5*k
  if(Math.abs(z)<4)continue
  for(let j=-1;j<=1;j++){
   const h=1+rand()*3
   block(0x35203e,x+j,.5*h,z,1.05,h,1.4)
   block(0xff5d0c,x+j,h,z,1.09,.146,1.42,0,0,'lamp')
  }
  walls.push([x,z,1.6])
 }
 // Sparks crest above the crater and fall back down the flanks.
 const sparks=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial({color:0xffc032}),64)
 const o=new T.Object3D();scene.add(sparks);sparks.frustumCulled=false
 return t=>{
  for(let j=0;j<sparks.count;j++){
   const f=(t*.42+j*.618)%1,r=f*(4+j%5)
   o.position.set(cx+r*Math.sin(j*4),12+Math.sin(pi*f)*(1.7+j%7*.63)-f*2,cz+r*Math.cos(j*4))
   o.scale.setScalar(.23-f*.165);o.rotation.z=j+t*2;o.updateMatrix();sparks.setMatrixAt(j,o.matrix)
  }
  sparks.instanceMatrix.needsUpdate=true
 }
}
export const themes={
 bay:{},
 forest:{weather:0xffae26,landscape:forest,gate:(b,x,z,s)=>pine(b,x,z,3.8,s<0?0xe53c19:0xffab0d),
  ice:[0x56c2bc,0x72d2bb,0x8ae0c9,0x6ecbc8],cabin:0xb33f22,roof:0x395663,
  sky:sky(0xffbe55,0xb24382,[-.27,.254,-1]),sunColor:0xffce79,skyLight:0xffe3c8,fog:0xffc36d},
 aurora:{landscape:aurora,gate:(b,x,z,s)=>crystal(b,x,z,3,s),
  ice:[0x6755c1,0x575ec6,0x5389e6,0x606dd8],cabin:0x7145bb,roof:0x7bddff,
  sky:sky(0x7549bb,0x080932,[-.067,.31,-1],true),sunColor:0x92c6ff,skyLight:0xc2baff,power:1.55,fog:0x403b91},
 volcano:{weather:0xff8726,landscape:volcano,gate:(b,x,z)=>shrine(b,x,z,2.7),
  ice:[0x736498,0x815e85,0x95677e,0x846d9e],cabin:0xab241b,roof:0x31203e,
  sky:sky(0xff7735,0x4d124d,[-.38,.22,-1]),sunColor:0xffad6a,skyLight:0xffc9c4,power:1.96,fog:0xf46135}
}
// Lazily build each shoreline once. Player, inventory, tanks and effects stay
// in the main scene; only the static scenery and its collisions are swapped.
export function atlas(scene){
 const cache=new Map()
 let current
 return id=>{
  if(current)scene.remove(current.group)
  if(!cache.has(id)){
   const group=new T.Group(),theme=themes[id]
   cache.set(id,{...world(group,true,theme),group,theme})
  }
  current=cache.get(id);scene.add(current.group)
  return current
 }
}
