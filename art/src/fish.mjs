import {T,pi,tau,sides,V,ink,navy,steel,silver,white,milk,mint,teal,orange,yellow,gold,black,node,form,box,cyl,disk,ring,ball,bar,tube,plate,radial,motion,spin} from './forms.mjs'
export const species=['perch','snowball','needle','shovel','snag','carp','pike','maple']
const palettes=[
 [0x94b632,0x3b662d,0xff7224,0xffedaf,.68],
 [0xf2faff,0x67bbef,0x4aa7e5,white,.44],
 [0xea7630,0x813923,0xffac3f,0xffd594,1.03],
 [0x2872bf,0x13366e,0x419ede,milk,1.16],
 [0x925132,0x593523,mint,0xd8945b,1.55],
 [0xea8d19,0x963b16,0xffc544,0xffde89,2.65],
 [0x619937,0x225145,0xacdc4c,0xf1e39f,2.32],
 [0x06b7be,0x0b5771,0xff7224,0x86f9ed,1.38]]
// Records define longitudinal stations, dorsal / ventral limits and half-width.
const profiles=[
 [[0,.043,-.06,.061],[.08,.137,-.117,.114],[.22,.195,-.164,.156],[.32,.21,-.171,.165],[.39,.21,-.171,.165],[.47,.2,-.161,.153],[.54,.18,-.147,.14],[.61,.148,-.121,.11],[.67,.108,-.093,.085],[.77,.048,-.043,.045],[.81,.051,-.047,.042]],
 [[0,.065,-.064,.087],[.07,.188,-.183,.19],[.21,.293,-.28,.293],[.35,.34,-.318,.33],[.51,.33,-.297,.31],[.66,.254,-.22,.25],[.76,.125,-.117,.122],[.803,.058,-.063,.06]],
 [[0,.006,-.019,.012],[.24,.042,-.033,.029],[.327,.091,-.076,.074],[.49,.099,-.079,.076],[.68,.07,-.06,.055],[.82,.027,-.024,.025],[.867,.026,-.022,.023]],
 [[0,.009,-.064,.145],[.106,.027,-.073,.178],[.214,.135,-.113,.155],[.368,.174,-.132,.15],[.526,.15,-.118,.128],[.728,.067,-.055,.063],[.79,.064,-.053,.05]],
 [[0,.034,-.063,.055],[.109,.115,-.105,.11],[.26,.144,-.12,.128],[.45,.122,-.109,.12],[.61,.096,-.084,.089],[.725,.064,-.049,.06],[.81,.044,-.037,.04]],
 [[0,.027,-.091,.069],[.103,.136,-.172,.132],[.208,.211,-.205,.18],[.337,.281,-.222,.206],[.433,.29,-.221,.202],[.565,.239,-.181,.168],[.688,.127,-.119,.112],[.778,.057,-.058,.051]],
 [[0,-.037,-.066,.024],[.097,.004,-.072,.051],[.222,.102,-.085,.088],[.37,.124,-.091,.102],[.59,.111,-.081,.084],[.745,.058,-.049,.05],[.805,.03,-.033,.028]],
 [[0,.037,-.044,.062],[.087,.144,-.119,.118],[.225,.201,-.155,.158],[.34,.169,-.144,.147],[.468,.07,-.063,.068],[.518,.045,-.041,.041]]]
export function body(parent,id,profile,base,dark,belly,pattern){
 const vert=[],rgb=[],n=12
 const slice=profile.map(([x,top,bot,w])=>Array.from({length:n},(_,k)=>{
  let a=(k+.5)*tau/n;return [x,(top+bot)/2+Math.cos(a)*(top-bot)/1.932,Math.sin(a)*w]
 }))
 const tri=(a,b,c,col)=>{vert.push(...a,...b,...c);for(let i=0;i<3;i++)rgb.push(...new T.Color(col).toArray())}
 for(let j=0;j<slice.length-1;j++)radial(n,(_,k)=>{
  const l=(k+1)%n,a=slice[j],b=slice[j+1],h=Math.cos(tau*l/n)
  let c=h<-.58?belly:h>.82&&id!==1?dark:base
  if(id===0&&[3,5,7].includes(j)&&h>-.55)c=dark
  if(id===1&&j<=2&&h>-.1&&h<.86)c=dark
  if(id===3&&h<-.1)c=belly
  if(pattern)c=pattern(j,h,c)
  tri(a[k],a[l],b[l],c);tri(a[k],b[l],b[k],c)
 })
 for(let j of [0,slice.length-1])for(let k=1;k<n-1;k++){
  const a=slice[j];tri(a[0],a[j?k:k+1],a[j?k+1:k],base)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vert,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.computeVertexNormals();form(parent,geo,white)
}
export function fish(id){
 const root=node(null,species[id]),[base,dark,accent,belly,len]=palettes[id]
 const b=node(root,'body',-.5*len); b.scale.setScalar(len)
 const profile=profiles[id];body(b,id,profile,base,dark,belly)
 const tx=profile.at(-1)[0]-.017,t=node(b,'tail',tx)
 const [ex,ey,ez,r]=[[.128,.06,.123,.051],[.168,.066,.256,.076],[.326,.022,.072,.03],[.208,.033,.149,.046],[.111,.028,.11,.041],[.129,.026,.142,.052],[.216,.028,.086,.034],[.109,.039,.123,.048]][id]
 const my=profile[0][1]*.2+profile[0][2]*.5
 node(b,'hook_socket',-.006,my,0)
 const fc=[accent,accent,accent,dark,dark,dark,dark,accent][id]
 for(let s of sides){
  const eye=node(b,'eye'+(s<0?'R':'L'),ex,ey,s*ez)
  eye.rotation.y=s<0?pi+.33:-.33
  disk(eye,ink,0,0,0,r*1.07,r*.73)
  disk(eye,milk,0,0,r*.34,r*.929,r*.23)
  disk(eye,black,-s*r*.114,0,r*.483,r*.71,r*.16)
  disk(eye,white,-s*r*.31,r*.26,r*.58,r*.212,r*.05,10)
  const [x,w]=[profile[2][0],profile[2][3]]
  const fx=id===2?.39:x+.032
  const fin=plate(b,id===4?dark:accent,[[fx,-.008],[fx+.067,-.017],[fx+.124,-.067],[fx+.095,-.09],[fx+.019,-.054]],s*w,.021,.005)
  fin.geometry.translate(-fx,0,0);fin.position.x=fx;fin.rotation.y=-s*.5
  if(id===0||id===5||id===7){
   tube(b,dark,[[x-.035,.074,s*w*.942],[x+.004,.008,s*w],[x-.013,-.061,s*w*.982]],.006,6)
  }
 }
 const lipW=profile[0][3]
 box(b,id===1?navy:dark,-.002,my,0,.011,.012,lipW*1.87,.004)
 const ridge=(a,c=fc,d=.024)=>plate(b,c,a,0,d,.004)
 if(id===0){
  ridge([[.202,.18],[.269,.298],[.316,.247],[.379,.319],[.422,.246],[.493,.292],[.516,.217],[.583,.243],[.62,.135]])
  ridge([[.445,-.139],[.603,-.188],[.58,-.113]])
 }
 if(id===2)ridge([[.58,.067],[.683,.125],[.704,.056]])
 if(id===3)ridge([[.542,.116],[.56,.253],[.723,.246],[.725,.057]],accent,.042)
 if(id===4)for(let s of sides){
  const pt=(x,y,z)=>[x,y,s*z]
  bar(b,dark,pt(.16,.071,.068),pt(.21,.231,.095),.024,.016,7)
  bar(b,dark,pt(.203,.21,.095),pt(.297,.271,.134),.019,.008,7)
  bar(b,dark,pt(.208,.218,.095),pt(.173,.294,.131),.016,.008,7)
  bar(b,dark,pt(.245,.238,.11),pt(.264,.305,.116),.011,.005,7)
  for(let k=0;k<5;k++)disk(b,accent,.292+k*.083,.027-k*.008+(k%2)*.026,s*[.122,.117,.113,.098,.085][k],.022-k*.002,.013,7)
 }
 if(id===5){
  ridge([[.258,.23],[.345,.349],[.511,.307],[.621,.158]])
  for(let s of sides){
   tube(b,dark,[[.012,-.052,s*.061],[.003,-.131,s*.086],[.053,-.176,s*.111],[.074,-.169,s*.117]],.009,8)
   for(let row=0;row<3;row++)for(let j=0;j<4-row%2;j++){
    const x=.336+.084*j+.039*(row%2),y=.131-.085*row
    const z=.203-.37*Math.max(0,x-.435)-[.022,.002,.004][row]
    disk(b,row===1?0xffb327:accent,x,y,s*z,.041,.021,10).rotation.y=s*(j*.105)
   }
  }
 }
 if(id===6){
  box(b,belly,.051,-.061,0,.172,.038,.111,.012)
  nodeFix(b,'hook_socket',-.035,-.047,0)
  for(let k=0;k<6;k++){
   const x=.413+.052*k,y=.114-.008*k
   ridge([[x,y-.012],[x+.044,y+.063],[x+.051,y-.021]],accent)
  }
 }
 if(id===7){
  plate(t,accent,[[0,.036],[.089,.111],[.071,.18],[.258,.255],[.237,.138],[.186,.079],[.312,.102],[.499,0],[.312,-.102],[.186,-.079],[.237,-.138],[.258,-.255],[.071,-.18],[.089,-.111],[0,-.036]],0,.035,.007)
  for(let s of sides)for(let yy of [-1,0,1])bar(t,0xffb331,[.035,0,.021*s],[yy?.203:.387,yy*.178,.021*s],.012,.003,6)
 }else{
  const h=[.153,.126,.077,.126,.104,.18,.101][id],w=1-tx
  plate(t,fc,[[0,.031],[w*.36,h*.54],[w*.94,h],[w*.87,h*.35],[w*.69,0],[w*.87,-h*.35],[w*.94,-h],[w*.36,-h*.54],[0,-.031]],0,.035,.005)
  for(let s of sides)for(let y of sides)bar(t,id===1?white:base,[.014,0,s*.021],[w*.78,y*h*.691,s*.021],.008,.002,6)
 }
 root.animations=[motion('swim',1.12,[[t,[0,.37,0,-.37,0].map(a=>[0,a,0])]])]
 return root
}
function nodeFix(b,name,...xyz){b.getObjectByName(name).position.set(...xyz)}
