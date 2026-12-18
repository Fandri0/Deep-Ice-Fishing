import {crc32,deflateSync} from 'node:zlib'
import {T} from './forms.mjs'

// Generate a small, repeating twill swatch for both trouser legs.
function swatch(){
 const n=64,rows=Buffer.alloc((n+1)*n)
 let seed=841
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const weave=Math.cos(Math.PI*(2*x+y)/4)
  rows[y*(n+1)+x+1]=Math.min(255,133+weave*32+116*(rnd()-.5)+31*(rnd()-.5))
 }
 const chunk=(name,data)=>{
  const b=Buffer.alloc(data.length+12)
  b.writeUInt32BE(data.length);b.write(name,4);data.copy(b,8)
  b.writeUInt32BE(crc32(b.subarray(4,-4)),b.length-4)
  return b
 }
 const h=Buffer.alloc(13)
 h.writeUInt32BE(n);h.writeUInt32BE(n,4);h[8]=8
 return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',h),chunk('IDAT',deflateSync(rows)),chunk('IEND',Buffer.alloc(0))])
}
export function weave(angler){
 for(const side of ['L','R']){
  const mesh=angler.getObjectByName('leg_'+side+'_mesh')
  const {position:p,color:c}=mesh.geometry.attributes
  const uv=[]
  for(let i=0;i<p.count;i++){
   uv.push((p.getX(i)+p.getZ(i))*6,p.getY(i)*6)
   c.setXYZ(i,c.getX(i)*3.18,c.getY(i)*3.36,c.getZ(i)*3.06)
  }
  mesh.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  mesh.material.name='Denim'
 }
}
export function addTextile(writer){
 return {afterParse(){
  const j=writer.json, cloth=j.materials.filter(m=>m.name==='Denim')
  if(!cloth.length)return
  const data=swatch(),padded=Buffer.alloc(Math.ceil(data.length/4)*4)
  data.copy(padded)
  const view={buffer:writer.processBuffer(padded),byteOffset:writer.byteOffset,byteLength:data.length}
  writer.byteOffset+=padded.length
  const source=(j.images??=[]).push({mimeType:'image/png',bufferView:j.bufferViews.push(view)-1})-1
  const index=(j.textures??=[]).push({source})-1
  for(const m of cloth)m.pbrMetallicRoughness.baseColorTexture={index}
 }}
}
