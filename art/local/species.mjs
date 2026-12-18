import * as T from 'three'
import {fish as originals} from '../game/catalog.mjs'

const designs=[
  // name, body height, width, body, back, fins, light
  ['berry',.27,.20,0xff6564,0xba2363,0xffaf39,0xfff5ac],
  ['sail',.19,.13,0x459adb,0x1e327c,0x17edca,0xecffdc],
  ['narwhal',.23,.21,0x8296dd,0x29318d,0xc0eaff,0xfff2aa],
  ['lion',.28,.19,0xff8024,0x972940,0xfc3755,0xfffc8d],
  ['lantern',.30,.22,0x5238ac,0x17194c,0x11ebe3,0xb5ff50],
  ['comet',.125,.10,0x12d4d7,0x114f9f,0x8c5eff,0xff8cdf],
  ['icewing',.13,.32,0x357ebf,0x163686,0x5cffff,0xf4ffd5],
  ['leviathan',.245,.23,0x393e9e,0x151744,0xff8b18,0xffed62]
]
export const fish=[...originals,...designs.map(d=>d[0])]

// Bake the hull, stripes and details into one coloured mesh per moving part.
function hull(parent,name,x=0,z=0){
  const pos=[],rgb=[]
  function face(a,b,c,tint){
    pos.push(...a,...b,...c)
    const col=new T.Color(tint).toArray()
    rgb.push(...col,...col,...col)
  }
  function gem(x,y,z,w,h,d,c){
    const pts=[[x-w,y,z],[x,y+h,z],[x+w,y,z],[x,y-h,z]]
    for(let i=0;i<4;i++)for(const s of [-1,1])face(pts[i],pts[(i+1)%4],[x,y,z+s*d],c)
  }
  function finish(){
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.BufferAttribute(new Float32Array(pos),3))
    geo.setAttribute('color',new T.BufferAttribute(new Float32Array(rgb),3))
    geo.computeVertexNormals()
    const m=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.48}))
    m.name=name;m.castShadow=true;m.position.set(x,0,z);parent.add(m)
    return m
  }
  return {face,gem,finish}
}
function build([name,h,w,base,back,fin,glow],i){
  const obj=new T.Group(),body=hull(obj,'hull')
  const {face,gem}=body, tracks=[]
  const cycle=.78+i*.134
  const wave=(part,axis,angle)=>tracks.push(new T.NumberKeyframeTrack(part+'.rotation['+axis+']',
    [0,cycle*.25,cycle*.5,cycle*.75,cycle],[0,angle,0,-angle,0]))
  const scale=[.3,.76,1,1,.84,.53,.27,.2]
  const rings=scale.map((k,j)=>Array.from({length:12},(_,l)=>{
    const a=2*Math.PI*l/12
    return [-.49+j*.106,k*h*Math.cos(a),k*w*Math.sin(a)]
  }))
  for(let j=0;j<7;j++)for(let k=0;k<12;k++){
    const a=rings[j],b=rings[j+1],n=(k+1)%12
    const stripe=(i===3||i===0)&&j%2
    const c=k>=4&&k<=7?0xc1f5ff:k===0||k===11||stripe?back:base
    face(a[k],a[n],b[n],c);face(a[k],b[n],b[k],c)
    if(!j)face([-.51,0,0],a[n],a[k],back)
  }
  for(const s of [-1,1]){
    const z=s*w*.91
    gem(-.30,h*.23,z,.068,.07,.031,0xffffff)
    gem(-.313,h*.24,z+s*.025,.046,.054,.03,0x111638)
    gem(-.33,h*.31,z+s*.052,.015,.017,.007,0xffffff)
    for(let k=0;k<4;k++)gem(-.18+k*.105,.025*Math.sin(k*2),s*w*scale[k+3],.026,.018,.009,glow)
    const wing=hull(obj,s>0?'port':'starboard',-.19,s*w*.62)
    const span=i===6?.69:i===5?.31:.21, lift=i===6?.31:i===1?.20:.04
    const tip=[i===6?.44:.25,lift,s*span]
    wing.face([0,0,0],tip,[.19,-.09,s*.065],fin)
    wing.face([.19,-.09,s*.065],tip,[.38,.01,0],back)
    wing.face([0,0,0],tip,[.13,.03,s*.04],glow)
    wave(wing.finish().name,'x',s*(i===6?.52:.37))
    if(i===7)for(let k=0;k<4;k++)
      face([-.4+.09*k,.095,z*.84],[-.26+.14*k,.31+.045*k,z*1.1],[-.32+.09*k,.074,z*.88],k%2?fin:glow)
  }
  const crest=[.09,.29,.085,.18,.09,.13,.11,.21][i]
  for(let k=0;k<4;k++){
    const a=-.28+k*.098,b=h*scale[k+2]*.86
    face([a,b,0],[a+.08+crest*.36,b+crest*(1-k*.13),0],[a+.15,b*.68,0],k%2?glow:fin)
    if(i===3)face([a,-b,0],[a+.10,-b-.14,0],[a+.14,-b*.63,0],fin)
  }
  if(i===2)gem(-.58,.04,0,.32,.034,.045,glow)
  if(i===4){
    face([-.32,.18,0],[-.50,.43,0],[-.28,.16,0],fin)
    face([-.50,.43,0],[-.60,.33,0],[-.49,.4,0],fin)
    gem(-.61,.3,0,.068,.081,.065,glow)
  }
  body.finish()
  const tail=hull(obj,'tail',.23)
  for(const s of [-1,1]){
    const x=i===5?.46:i===6?.38:.30,y=s*(i===6?.054:h*.87)
    tail.face([-.02,0,0],[x,y,0],[.19,0,.025],fin)
    tail.face([0,0,0],[x*.78,y*.93,0],[x,y,0],glow)
    tail.face([0,0,0],[x,y,0],[.19,0,-.025],base)
  }
  wave(tail.finish().name,'y',.46)
  const mouth=new T.Object3D();mouth.position.set(-.5,-.025,0);mouth.name='hook_socket';obj.add(mouth)
  const mixer=new T.AnimationMixer(obj)
  const swim=mixer.clipAction(new T.AnimationClip('swim',cycle,tracks))
  return {obj,mixer,clips:{swim},play(){swim.reset().play()}}
}
export function addSpecies(assets){
  designs.forEach((d,i)=>assets[d[0]]=build(d,i))
}
