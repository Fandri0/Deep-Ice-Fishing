import * as T from 'three'
import {halo,mesh,segment,texture} from '../game/world.mjs'
import {fish} from './species.mjs'
import {names,meters,condition,mobile} from './i18n.mjs'
import {school,stock,nearby,blocked,floes} from './rules.mjs'

// Water is drawn straight to the display. The gradients below are in sRGB.
function waterLight(scene){
  const mat=new T.ShaderMaterial({
    uniforms:{depth:{value:0},clock:{value:0},size:{value:new T.Vector2()},cameraY:{value:0}},
    vertexShader:'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.999,1.); }',
    fragmentShader:`varying vec2 v; uniform float depth,clock,cameraY; uniform vec2 size;
      void main(){
        vec2 p=(v-.5)*size;
        float y=p.y+cameraY;
        float twilight=smoothstep(14.,42.,depth);
        float abyss=smoothstep(38.,62.,depth);
        vec3 low=mix(vec3(.015,.25,.62),vec3(.11,.10,.53),twilight);
        vec3 high=mix(vec3(.03,.91,.97),vec3(.06,.63,1.),twilight);
        high=mix(high,vec3(.42,.36,.99),abyss);
        low=mix(low,vec3(.16,.045,.42),abyss);
        float trench=smoothstep(98.,120.,depth);
        high=mix(high,vec3(.11,.35,.59),trench);
        low=mix(low,vec3(.035,.013,.21),trench);
        float u=v.y*.87+.06;
        vec3 c=mix(low,high,u);
        // Sunbeams appear to diverge from the opening above.
        float ray=p.x/(1.-min(y,0.)*.022)-p.y*.13;
        float t=clock*.31;
        c+=trench*vec3(.02,.53,.42)*pow(max(0.,cos(p.x*.62+sin(y*.43)+t)),6.)*.37;
        float r=ray+.095*sin(ray*2.4+t)+.21*sin(ray*.93-t);
        float light=pow(.5+.5*cos(r*1.72),5.);
        light+=.32*pow(.5+.5*cos(ray*4.72+t),9.);
        c+=mix(vec3(.33,.86,.93),vec3(.6,.32,.97),abyss)*light*(.07+.21*u*u);
        float ice=smoothstep(-6.,.4,y);
        c+=vec3(.28,.24,.14)*ice;
        c+=vec3(.42,.33,.11)*ice*max(0.,1.-abs(p.x)*.24);
        c*=1.-.34*smoothstep(.19,.59,abs(v.x-.5));
        gl_FragColor=vec4(c,1.);
      }`,depthWrite:false
  })
  const backdrop=mesh(scene,new T.PlaneGeometry(2,2),null,0,0,0,mat)
  backdrop.frustumCulled=false;backdrop.renderOrder=-2
  return (w,h,y,run)=>{
    mat.uniforms.depth.value=run.depth;mat.uniforms.clock.value=run.time
    mat.uniforms.size.value.set(w,h);mat.uniforms.cameraY.value=y
  }
}

// Batch static scenery once. Each depth zone uses a distinct silhouette.
function canyon(scene,rand){
  const dodeca=new T.DodecahedronGeometry(1),prism=new T.CylinderGeometry(.46,1,1,5)
  const material=new T.MeshLambertMaterial({flatShading:true})
  const obj=new T.Object3D()
  function batch(){
    const group=new T.Group(),instances=new Map()
    scene.add(group)
    function add(geo,tint,x,y,z,w,h,a=0){
      if(!instances.has(geo))instances.set(geo,[])
      obj.position.set(x,y,z);obj.scale.set(w,h,w*.8)
      obj.rotation.set(.14,x*1.74,a,'ZXY');obj.updateMatrix()
      instances.get(geo).push([obj.matrix.clone(),new T.Color(tint)])
    }
    function finish(){
      for(const [geo,list] of instances){
        const rocks=new T.InstancedMesh(geo,material,list.length)
        list.forEach(([matrix,tint],i)=>{rocks.setMatrixAt(i,matrix);rocks.setColorAt(i,tint)})
        group.add(rocks)
      }
      return group
    }
    return {add,finish}
  }
  const roof=batch()
  for(const s of [-1,1]){
    for(let i=0;i<26;i++){
      const x=s*(2.03+i*.84)
      roof.add(dodeca,0x8adfff,x,4.4,-3,1.45,4.4+rand()*.58)
      roof.add(dodeca,rand()<.48?0x48c2ff:0x69edff,x,.84,-1,1.25,1.12+rand()*.68)
      roof.add(prism,rand()<.5?0x91f8ff:0x56deff,x,.02,-1,.22+rand()*.22,.5+rand()*1.2,3.14+.24*rand())
    }
  }
  roof.finish()
  const sides=[]
  for(const s of [-1,1]){
    function wall(start,length){
      const {add,finish}=batch()
      for(let i=0;i<length;i+=1.25){
        const depth=i+start,y=-depth,x=s*(.3*Math.sin(.82*depth+s)+.15*rand())
        const zone=depth<18?0:depth<41?1:2
        const shadow=[0x0756a1,0x103887,0x24236f][zone]
        const stone=[[0x137fbd,0x0f99bf],[0x1354a4,0x116baa],[0x323495,0x4d3ea9]][zone]
        const gem=[[0x1eefe9,0xbaffff],[0x6ba6ff,0x77ffdc],[0x9a68ff,0xff8cff]][zone]
        add(dodeca,shadow,x+s*4.4,y,-8,5.3,4.1,s*.28)
        add(dodeca,stone[rand()<.5?0:1],x+s*1.47,y,-4,1.84,1.93+rand(),s*.28)
        if(depth<1.5||i%5!==(s>0?2.5:0))continue
        const branch=rand()
        if(branch<.48){
          // Faceted ice crystals.
          for(let k=0;k<4;k++){
            const h=.75+rand()*1.16,a=s*(.16+k*.37)
            const dx=x-Math.sin(a)*h*.38,dy=y+Math.cos(a)*h*.38
            add(prism,gem[k%2],dx,dy,-1.83,.14+h*.055,h,a)
            add(dodeca,gem[k%2],dx-Math.sin(a)*h*.46,dy+Math.cos(a)*h*.46,-1.83,.15,h*.25,a)
          }
        }else if(branch<.77){
          // Sea grass bends towards the light.
          for(let k=0;k<8;k++){
            const a=s*(rand()*1.47-.3),h=.42+rand()*.88
            add(dodeca,zone===2?gem[k%2]:k%2?0x14e6b0:0x9df451,x-Math.sin(a)*h*.68,y+Math.cos(a)*h*.68,-1.76,.14,h,a)
          }
        }else{
          // Short branching corals give the blue walls a warm accent.
          const shade=zone===2?0xfb50bf:0xff6068
          for(let k=0;k<3;k++){
            const a=s*(k*.53+.12),h=.77+rand()*.6
            const dx=x-Math.sin(a)*h*.45,dy=y+Math.cos(a)*h*.45
            add(prism,shade,dx,dy,-1.61,.13,h,a)
            add(dodeca,0xffb57c,x-Math.sin(a)*h*.96,y+Math.cos(a)*h*.96,-1.61,.123,.14,a)
            add(prism,shade,dx-.18*s,dy+.12,-1.61,.092,.55,1.06*s)
            add(prism,shade,dx-.38*s,dy+.39,-1.61,.074,.36,.11*s)
          }
        }
        add(dodeca,shadow,x+s*.52,y-.28,-1,1.04,.46,s*.26)
      }
      return finish()
    }
    const top=wall(-5,65),deep=wall(60,30)
    const next=deep.clone();scene.add(next)
    sides.push({s,top,deep,next})
  }
  const decor=batch()
  for(const s of [-1,1]){
    for(let i=0;i<5;i++){
      const x=s*(2.9+i%2*.9), y=-21-i*4
      decor.add(prism,0x184064,x,y,-3,.29,7,.17*s)
      for(let j=0;j<4;j++){
        decor.add(prism,0x246486,x-.55*s,y+1.4-j*1.1,-3,.15,2.1,s*.87)
        decor.add(dodeca,0x46c9b3,x-1.42*s,y+2-j*1.1,-3,.65,.25,s*.11)
      }
    }
    for(let d=46;d<100;d+=14)for(let k=0;k<6;k++){
      const a=k*.28
      decor.add(dodeca,k%2?0x6694dd:0x8ddbf7,s*3.94*Math.cos(a),-d+3.46*Math.sin(a),-3,.6,1.02,s*a)
    }
    for(let j=0;j<40;j++){
      const y=-104-rand()*98,x=s*(.9+rand()*3.2)
      const col=j%3?0x13ffdb:0xec8dff
      decor.add(dodeca,col,x,y,-2,.25,.19)
      for(let k=0;k<3;k++)decor.add(prism,col,x+(k-1)*.095,y-.35,-2,.029,.64+rand()*.32,.12*(k-1))
    }
  }
  decor.finish()
  const obstacle=batch()
  for(const [d,x] of floes){
    obstacle.add(dodeca,0xb5f5ff,x,-d,.15,1,.62)
    obstacle.add(dodeca,0xeaffff,x-.12,-d+.24,.15,.69,.4)
  }
  obstacle.finish()
  return (w,y)=>{
    const tile=Math.max(0,Math.floor((-y-75)/30))
    for(const {s,top,deep,next} of sides){
      const x=s*(4.85+Math.max(0,w-11)*.165)
      top.position.x=deep.position.x=next.position.x=x
      deep.position.y=-30*tile;next.position.y=-30*(tile+1)
    }
  }
}

function bubbles(scene,rand){
  const map=texture(c=>{
    const g=c.createRadialGradient(128,128,0,128,128,116)
    g.addColorStop(.2,'#70f9ff11');g.addColorStop(.82,'#70f9ff44');g.addColorStop(.92,'#bbffff')
    g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,256,256)
    c.fillStyle='white';c.beginPath();c.arc(78,71,23,0,Math.PI*2);c.fill()
  })
  const groups=[4,8,14].map((size,i)=>{
    const dots=new Float32Array((mobile?[106,33,12]:[260,83,29])[i]*3)
    for(let j=0;j<dots.length;j+=3)dots.set([rand()*18-9,rand()*30-15,-.6],j)
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.BufferAttribute(dots,3))
    const layer=new T.Points(geo,new T.PointsMaterial({size,map,transparent:true,opacity:.68-i*.12,depthWrite:false}))
    scene.add(layer)
    const copy=layer.clone();scene.add(copy)
    return {layer,copy}
  })
  return (y,t)=>groups.forEach(({layer,copy},i)=>{
    const rise=t*(.19+i*.15)
    layer.position.y=rise+30*Math.floor((y-rise)/30)
    copy.position.y=layer.position.y+30
    layer.position.x=copy.position.x=.18*Math.sin(i+t*.96)
  })
}

function tackle(scene,hook){
  hook.scale.setScalar(5.5);scene.add(hook)
  // Small dark rim keeps the gold hook readable against the fish and the ice.
  let body
  hook.traverse(m=>{if(m.isMesh)body=m})
  const ink=new T.MeshBasicMaterial({color:0x1e254f})
  const rim=new T.InstancedMesh(body.geometry,ink,8)
  const offset=new T.Matrix4()
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4
    rim.setMatrixAt(i,offset.makeTranslation(Math.cos(a)*.006,Math.sin(a)*.006,-.06))
  }
  body.add(rim)
  const cylinder=new T.CylinderGeometry(1,1,1,8)
  const line=mesh(scene,cylinder,null,0,0,0,new T.MeshBasicMaterial({color:0xfaffff}))
  const shade=mesh(scene,cylinder,null,0,0,0,ink)
  const glow=halo(scene,0,0,0,0xffb326,2.6)
  const ticks=new T.InstancedMesh(new T.BoxGeometry(.20,.03,.04),ink,16)
  ticks.frustumCulled=false;scene.add(ticks)
  const tick=new T.Matrix4()
  const top=new T.Vector3(),end=new T.Vector3()
  return (run,pixel)=>{
    hook.position.set(run.x-.24,-run.depth+.78,2)
    for(let i=0;i<16;i++){
      const depth=Math.floor(run.depth)-i
      const x=(run.x-.24)*(depth+18)/(run.depth+17.22)
      ticks.setMatrixAt(i,tick.makeTranslation(x,depth>0?-depth:20,-.94))
    }
    ticks.instanceMatrix.needsUpdate=true
    top.set(0,18,-1)
    segment(line,top,end.copy(hook.position).setZ(-1),Math.max(pixel*.94,.014))
    segment(shade,top.setZ(-1.32),end.setZ(-1.32),Math.max(pixel*1.65,.028))
    glow.position.set(run.x,-run.depth+.21,-.7)
  }
}

export function underwater(assets,labels){
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-8,8,5,-5,.1,100)
  const light=new T.DirectionalLight(0xfff4dc,2.61)
  light.position.set(-3,8,6)
  scene.add(light,new T.HemisphereLight(0xf2ffff,0xa9d7ff,2.06))
  let seed=259
  const rand=()=>(seed=seed*16807%2147483647)/2147483647
  const sky=waterLight(scene),walls=canyon(scene,rand),dust=bubbles(scene,rand)
  const hook=tackle(scene,assets.hook.obj)
  const models=stock.map(({id,depth,side},i)=>{
    const m=assets[fish[id]],model=m.obj.clone()
    const mixer=new T.AnimationMixer(model)
    mixer.clipAction(Object.values(m.clips)[0].getClip()).play()
    scene.add(model)
    const size=new T.Box3().setFromObject(model,true).getSize(new T.Vector3())
    const length=stock[i].rarity===4?4.1:stock[i].rarity<2?2.34:2.88
    model.scale.setScalar(length/size.x)
    const tag=document.createElement('span')
    labels.append(tag)
    return {model,mixer,tag,side,depth,length,height:size.y*length/size.x}
  })
  // Leave room for the depth slider and the actions, including in landscape.
  const margins={}
  function measure(){
    margins.left=document.getElementById('depthControl').getBoundingClientRect().right+7
    margins.top=document.getElementById('meter').getBoundingClientRect().bottom+7
    margins.bottom=document.getElementById('action').getBoundingClientRect().top-7
  }
  const bounds=new ResizeObserver(measure)
  for(const id of ['depthControl','meter','action'])bounds.observe(document.getElementById(id))
  function caption(f,px,py,scale,selected){
    const {tag,height,length}=f
    const {top,bottom,left}=margins
    tag.hidden=!f.model.visible||py<top||py>bottom+height*.4*scale
    if(tag.hidden)return
    tag.classList.toggle('target',selected)
    if(!f.textWidth){
      f.textWidth=tag.offsetWidth;f.textHeight=tag.offsetHeight
    }
    const half=f.textWidth*.5
    let x=T.MathUtils.clamp(px,left+half,innerWidth-half-7)
    let y=py-Math.max(1.31*scale,height*.57*scale+f.textHeight*.5+7)
    if(y-f.textHeight*.5<top){
      // When the label would pass behind the meter, move it to the side.
      const shift=length*.55*scale+half+5
      x=px<innerWidth*.5?px-shift:px+shift
      y=Math.max(top+f.textHeight*.5,py)
      if(x-half<left||x+half>innerWidth-7){tag.hidden=true;return}
    }
    tag.style.left=x+'px';tag.style.top=y+'px'
  }
  function width(){return Math.max(10.7,10.95*innerWidth/innerHeight)}
  function pick(px,py){
    const x=(px/innerWidth-.5)*width()+camera.position.x
    const depth=(py-innerHeight*.5)*width()/innerWidth-camera.position.y
    const touch=22*width()/innerWidth
    const fish=models.findIndex(({model,tag,length,height})=>{
      if(!model.visible)return false
      if(!tag.hidden){
        const r=tag.getBoundingClientRect()
        if(px>=r.left&&px<=r.right&&py>=r.top&&py<=r.bottom)return true
      }
      return Math.abs(model.position.x-x)<length*.54&&Math.abs(model.position.y+depth)<Math.max(height*.6,.7,touch)
    })
    return {x,depth,fish}
  }
  return {width,pick,draw(run,dt,renderer){
    const w=width(),h=w*innerHeight/innerWidth
    if(!margins.bottom||run.time<=dt||w!==camera.right*2||h!==camera.top*2){
      measure()
      models.forEach(f=>f.textWidth=0)
    }
    const offset=T.MathUtils.smoothstep(run.limit-run.depth,0,Math.min(h*.64,run.limit))
    const start=Math.max(.34,margins.top/innerHeight+.18)
    const end=Math.min(.61,margins.bottom/innerHeight-.095)
    const y=-run.depth+Math.max(0,1-run.time*2)*2+h*(T.MathUtils.lerp(end,start,offset)-.5),target=nearby(run)
    Object.assign(camera,{left:-w/2,right:w/2,top:h/2,bottom:-h/2})
    camera.position.set(-Math.max(0,margins.left*w/innerWidth-1),y,15);camera.updateProjectionMatrix()
    sky(w,h,y,run);walls(w,y);dust(y,run.time);hook(run,w/innerWidth)
    models.forEach((f,i)=>{
      const {model,mixer,tag,side}=f
      const depth=stock[i].depth
      if(f.run!==run){
        f.run=run
        f.depth=depth;f.textWidth=0
        const block=blocked(run,i)
        tag.classList.toggle('locked',block>=0)
        tag.textContent=block>=0?'🔒 '+condition(run,block):names[stock[i].id]+'  ·  '+meters(depth)
      }
      const x=school(run,i),dy=-depth+.093*Math.sin(run.time*3+i)
      model.visible=depth<=run.limit&&Math.abs(dy-y)<h*.5+1.4
      caption(f,innerWidth*(.5+(x-camera.position.x)/w),innerHeight*(.5-(dy-y)/h),innerWidth/w,i===target||i===run.selected)
      if(!model.visible)return
      model.position.set(x,dy,0)
      model.rotation.set(stock[i].id===14?.59:.11,(side<0?Math.PI:0)+.18*Math.sin(run.time*2+i),.058*Math.cos(run.time*2))
      mixer.update(dt*(1+stock[i].rarity*.08))
    })
    renderer.render(scene,camera)
  }}
}
