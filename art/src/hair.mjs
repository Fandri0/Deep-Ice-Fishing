import {T,V,form,ball,pi} from './forms.mjs'

// Section profiles around each lock give the hair raised ribs and darker valleys.
// Paths are measured relative to the face centre and the reference's top edge.
function lock(parent,points,w,d,normal=[0,0,1],tint=1){
 const path=points.map(([x,y,z])=>V(x,375-y,z))
 const verts=[],rgb=[],indices=[]
 const profile=[[-1,0,.36],[-.87,.62,.46],[-.66,.93,1.06],[-.43,.79,.53],[-.12,1.05,1.27],[.17,.97,.85],[.39,.84,.54],[.64,.95,1.0],[.89,.61,.61],[1,0,.33],[.79,-.69,.34],[0,-.92,.36],[-.74,-.75,.35]]
 const n=profile.length
 let last
 path.forEach((p,j)=>{
  const tangent=path[Math.min(path.length-1,j+1)].clone().sub(path[Math.max(j-1,0)]).normalize()
  const side=V(...normal).cross(tangent).normalize()
  if(last&&last.dot(side)<0)side.negate()
  const front=tangent.clone().cross(side)
  last=side
  const taper=points[j][3]??1
  for(let k=0;k<n;k++){
   const [a,b,light]=profile[k]
   const loc=p.clone().addScaledVector(side,w*a*taper).addScaledVector(front,d*b*taper)
   verts.push(...loc)
   const warm=Math.max(0,1-Math.abs(points[j][1]-166)/91)
   const c=new T.Color(0x86441f).lerp(new T.Color(0xc18039),.54*warm).multiplyScalar(light*tint*(.64+.36*warm))
   const glint=(k===4||k===2)?Math.max(0,1-Math.abs(points[j][1]-178)/23):0
   c.multiplyScalar(.78+.11*Math.cos(.13*points[j][1]+a)).lerp(new T.Color(0xe4a953),glint*.35)
   rgb.push(...c.toArray())
   if(j){
    const q=j*n+k,l=j*n+(k+1)%n
    indices.push(q-n,l,l-n,q-n,q,l)
   }
  }
 })
 const end=(path.length-1)*n
 for(let k=1;k<n-1;k++)indices.push(0,k+1,k,end,end+k,end+k+1)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setIndex(indices);g.computeVertexNormals();form(parent,g,0xffffff)
}
export function hairstyle(head){
 ball(head,0x43251b,0,176,-6,98,45,92,18)
 ball(head,0x482619,0,141,-43,89,64,48,16)
 // The back locks follow the skull down to the nape.
 for(let i=-4;i<=4;i++){
  const a=i*pi/9,x=Math.sin(a),z=-Math.cos(a)
  lock(head,[[-24,152,-5,.7],[x*57-9,157,z*56],[x*90,180,z*89],[x*105,214,z*100],[x*108,261,z*103],[x*111,298+8*Math.cos(i*3),z*101,.85],[x*117,313+6*Math.cos(i*3),z*98,.63]],24,13,[x,0,z],.74+.07*(i%3))
 }
 for(let s of [-1,1]){
  lock(head,[[-29,157,6],[62*s,165,12],[95*s,195,19],[105*s,244,24],[101*s,280,31],[103*s,313,36,.69]],28,15,[s,0,.16],.79)
  lock(head,[[45*s,179,46],[80*s,199,49],[91*s,247,54],[89*s,288,51],[89*s,315,51,.69]],17,13,[s*.67,0,.76],.67)
 }
 lock(head,[[-32,164,17],[-51,148,20],[-71,137,24,.6]],19,15)
 lock(head,[[-38,170,61],[-71,157,58],[-95,167,48],[-106,201,41],[-103,250,34],[-105,278,27],[-113,290,24,.63]],16,16,[0,0,1],.78)
 lock(head,[[-36,181,75],[-66,181,75],[-90,197,67],[-97,223,64],[-92,267,56,.63]],17,13,[0,0,1],.69)
 lock(head,[[-36,175,84],[-60,163,87],[-79,164,87],[-96,179,79],[-101,197,76],[-97,222,74],[-95,253,74,.76]],16,15)
 lock(head,[[-29,159,36],[8,159,38],[49,165,36],[86,183,38],[103,213,39],[111,255,37],[112,302,35,.72]],20,20,[.1,0,1],.79)
 lock(head,[[-27,160,57],[10,164,65],[46,181,64],[73,209,63],[82,235,65],[84,282,65,.78]],19,17,[.12,0,1],.74)
 lock(head,[[-26,160,73],[7,161,81],[35,170,84],[58,190,83],[78,217,80],[87,247,75],[86,270,71],[84,286,69,.72]],19,17)
 lock(head,[[-30,160,89,.75],[-15,164,96],[0,181,107],[9,205,112],[13,231,114],[12,248,115,.95],[9,254,114,.65]],19,16)
}
