import * as T from 'three'
import {mesh,texture} from '../game/world.mjs'

// These GLBs use a shared vertex palette, including several materials per mesh.
// Adjust the loaded geometries once so all six tank instances share the result.
function repaint(root,palette){
 const rgb=new T.Color()
 root.traverse(mesh=>{
  const color=mesh.geometry?.attributes.color
  if(!color)return
  for(let i=0;i<color.count;i++){
   const source=rgb.fromBufferAttribute(color,i).getHex()
   const replacement=palette[source]
   if(replacement===undefined)continue
   rgb.setHex(replacement)
   color.setXYZ(i,rgb.r,rgb.g,rgb.b)
  }
  color.needsUpdate=true
 })
}

function jacketPatch(player){
 const badge=texture(c=>{
  c.fillStyle='#122c5c';c.strokeStyle='#ffea66';c.lineWidth=13
  c.beginPath();c.arc(128,128,119,0,Math.PI*2);c.fill();c.stroke()
  c.lineWidth=20;c.strokeStyle='white';c.lineCap='round'
  c.beginPath();c.arc(128,65,20,0,Math.PI*2)
  c.moveTo(128,85);c.lineTo(128,206);c.moveTo(91,113);c.lineTo(165,113)
  c.moveTo(55,149);c.quadraticCurveTo(68,193,128,206);c.quadraticCurveTo(188,193,201,149)
  c.moveTo(47,173);c.lineTo(55,149);c.lineTo(76,160)
  c.moveTo(209,173);c.lineTo(201,149);c.lineTo(180,160);c.stroke()
 })
 const back=player.getObjectByName('torso')
 const patch=mesh(back,new T.PlaneGeometry(.314,.314),null,0,.324,-.146,new T.MeshBasicMaterial({map:badge,alphaTest:.5}))
 patch.rotation.y=Math.PI
 mesh(back,new T.BoxGeometry(.504,.053,.014),0xffce27,0,.079,-.142)
}

export function daylight({scene,sun,ambient,player,tank}){
 repaint(player,{
  0xc7c9c8:0xffcb8e,0xb6b9b9:0xda882d,
  0x1c1d22:0xff5920,0x14161b:0xffc528,0x18191e:0xffac15,
  // Denim vertex values already include the compensation for its dark texture.
  0x2e3b3b:0x2467ce,0x3d4f4e:0x258cff,0x3d4748:0x50b4ff
 })
 jacketPatch(player)
 repaint(tank,{
  0x0b5276:0x0178c8,0x254264:0x184d94,0x67f4de:0x4cffee,
  0x547a92:0x248bd3,0xffdf98:0xffba43,0xba6c43:0xe87823
 })

 // Light the vertical sides as well as the snow. Cool fill keeps the shadows
 // legible and a soft rim separates the angler and the catch from the bay.
 sun.position.set(-18,25,24)
 ambient.groundColor.setHex(0xabcaff)
 ambient.intensity=1.78
 const rim=new T.DirectionalLight(0xbdeeff,.49)
 rim.position.set(14,6,-22)
 scene.add(rim)
 const gold=new T.Color(0xffbf44),peach=new T.Color(0xffe3a8)
 const horizon=new T.Color(0xffe08a)
 scene.fog=new T.Fog(0x93e2ff,11,62)
 return (warm,distance,{sunColor=0xfff6e7,power=2.18,skyLight=0xfffaff,fog=0x93e2ff})=>{
  sun.color.setHex(sunColor).lerp(gold,warm)
  sun.intensity=power+warm*.88
  ambient.color.setHex(skyLight).lerp(peach,warm)
  scene.fog.color.setHex(fog).lerp(horizon,warm)
  // Keep haze behind the subject even during the long helper tracking shots.
  scene.fog.near=Math.max(11,distance+1)
  scene.fog.far=scene.fog.near+51+Math.max(0,distance-12)*.7
 }
}
