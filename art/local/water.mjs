import * as T from 'three'
import {halo,mesh,segment,texture} from '../game/world.mjs'
import {fish,names,localCatch} from './catalog.mjs'
import {school,stock,nearby,fishDepth} from './rules.mjs'

// Water is drawn straight to the display. The gradients below are in sRGB.
function waterLight(scene){
  const mat=new T.ShaderMaterial({
    uniforms:{region:{value:0},depth:{value:0},clock:{value:0},size:{value:new T.Vector2()},cameraY:{value:0}},
    vertexShader:'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.999,1.); }',
    fragmentShader:`varying vec2 v; uniform float depth,clock,cameraY,region; uniform vec2 size;
      void main(){
        vec2 p=(v-.5)*size;
        float y=p.y+cameraY;
        float twilight=smoothstep(14.,42.,depth);
        float abyss=smoothstep(38.,62.,depth);
        vec3 low=mix(vec3(.015,.25,.62),vec3(.11,.10,.53),twilight);
        vec3 high=mix(vec3(.03,.91,.97),vec3(.06,.63,1.),twilight);
        high=mix(high,vec3(.42,.36,.99),abyss);
        low=mix(low,vec3(.16,.045,.42),abyss);
        if(region==1.){
          low=mix(vec3(.01,.24,.28),vec3(.02,.07,.17),twilight);
          high=mix(vec3(.55,.91,.48),vec3(.02,.66,.63),twilight);
        }else if(region==2.){
          low=mix(vec3(.24,.08,.53),vec3(.075,.035,.28),twilight);
          high=mix(vec3(.38,.72,1.),vec3(.68,.27,.87),twilight);
        }else if(region==3.){
          low=mix(vec3(.38,.08,.24),vec3(.12,.05,.22),twilight);
          high=mix(vec3(.97,.51,.21),vec3(.84,.16,.31),twilight);
        }
        float u=v.y*.87+.06;
        vec3 c=mix(low,high,u);
        // Sunbeams appear to diverge from the opening above.
        float ray=p.x/(1.-min(y,0.)*.022)-p.y*.13;
        float t=clock*.31;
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
  return (w,h,y,run,location)=>{
    mat.uniforms.region.value={bay:0,forest:1,aurora:2,volcano:3}[location]
    mat.uniforms.depth.value=run.depth;mat.uniforms.clock.value=run.time
    mat.uniforms.size.value.set(w,h);mat.uniforms.cameraY.value=y
  }
}

// Fixed pools keep the canyon continuous even below the first 60 m.
const waterPalettes={
  forest:[0x033344,[0x075853,0x19555d],[0x9ceb40,0xffac20]],
  aurora:[0x25185b,[0x392c9f,0x474ad4],[0x5dfff9,0xfc94fc]],
  volcano:[0x351536,[0x572038,0x381d42],[0xff570c,0xffbe38]]
}
function canyon(scene,rand,location){
  const palette=waterPalettes[location]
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
        const shadow=palette?.[0]??[0x0756a1,0x103887,0x24236f][zone]
        const stone=palette?.[1]??[[0x137fbd,0x0f99bf],[0x1354a4,0x116baa],[0x323495,0x4d3ea9]][zone]
        const gem=palette?.[2]??[[0x1eefe9,0xbaffff],[0x6ba6ff,0x77ffdc],[0x9a68ff,0xff8cff]][zone]
        add(dodeca,shadow,x+s*4.4,y,-8,5.3,4.1,s*.28)
        add(dodeca,stone[rand()<.5?0:1],x+s*1.47,y,-4,1.84,1.93+rand(),s*.28)
        if(depth<1.5||i%5!==(s>0?2.5:0))continue
        const branch=rand()
        if(location==='forest'){
          // Broken trunks, forked roots and fans of underwater leaves.
          const x0=x-s*.49
          add(prism,0x613a34,x0,y-.22,-2.4,.43,3.83,s*.21)
          for(let k=0;k<4;k++){
            const y0=y+k*.68-1.42,x1=x0-s*(.4+k*.14)
            add(prism,0x8e5732,x1,y0,-2.17,.142,1.52,s*1.03)
            for(let j=0;j<3;j++)add(dodeca,gem[(k+j)%2],x1-s*.59,y0+.52,-2.04,.146,.51,s*(j*.62-.07))
          }
        }else if(location==='volcano'){
          // Basalt chimneys with molten lips and rising sparks.
          for(let k=0;k<3;k++){
            const x1=x-k*s*.56,h=1.18+rand()*2.6
            add(prism,stone[k%2],x1,y-.9,-2,.54,h)
            add(prism,gem[k%2],x1,y-.9+h*.5,-2,.33,.213)
            for(let j=0;j<4;j++)add(dodeca,gem[j%2],x1+.31*rand()-.16,y-.58+h*.5+.28*j,-1.89,.062,.1)
          }
        }else if(location==='aurora'||branch<.48){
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
    const dots=new Float32Array([260,83,29][i]*3)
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
  const top=new T.Vector3(),end=new T.Vector3()
  return (run,pixel)=>{
    hook.position.set(run.x-.24,-run.depth+.78,2)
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
  const sky=waterLight(scene),dust=bubbles(scene,rand),canyons=new Map()
  let current
  const hook=tackle(scene,assets.hook.obj)
  const models=stock.map(({id,depth,side},i)=>{
    const m=assets[fish[id]],model=m.obj.clone()
    const mixer=new T.AnimationMixer(model)
    mixer.clipAction(Object.values(m.clips)[0].getClip()).play()
    scene.add(model)
    const size=new T.Box3().setFromObject(model,true).getSize(new T.Vector3())
    const length=depth<=19?2.34:2.88
    model.scale.setScalar(length/size.x)
    const tag=document.createElement('span')
    labels.append(tag);tag.textContent=names[id]+'  ·  '+depth+' м'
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
  return {width,pick,draw(run,dt,renderer,location){
    if(current?.location!==location){
      if(current)scene.remove(current.group)
      if(!canyons.has(location)){
        const group=new T.Group()
        seed=259
        canyons.set(location,{location,group,walls:canyon(group,rand,location)})
      }
      current=canyons.get(location);scene.add(current.group)
      models.forEach(f=>{f.depth=-1})
    }
    const w=width(),h=w*innerHeight/innerWidth
    if(!margins.bottom||run.time<=dt||w!==camera.right*2||h!==camera.top*2){
      measure()
      models.forEach(f=>f.textWidth=0)
    }
    const offset=T.MathUtils.smoothstep(run.limit-run.depth,0,Math.min(h*.64,run.limit))
    const start=Math.max(.34,margins.top/innerHeight+.18)
    const end=Math.min(.61,margins.bottom/innerHeight-.095)
    const y=-run.depth+h*(T.MathUtils.lerp(end,start,offset)-.5),target=nearby(run)
    Object.assign(camera,{left:-w/2,right:w/2,top:h/2,bottom:-h/2})
    camera.position.set(-Math.max(0,margins.left*w/innerWidth-1),y,15);camera.updateProjectionMatrix()
    sky(w,h,y,run,location);current.walls(w,y);dust(y,run.time);hook(run,w/innerWidth)
    models.forEach((f,i)=>{
      const {model,mixer,tag,side}=f
      const depth=fishDepth(i,run.depth)
      if(f.depth!==depth){
        f.depth=depth;f.textWidth=0
        const special=localCatch(location,stock[i].id)
        tag.classList.toggle('special',special)
        tag.textContent=names[stock[i].id]+'  ·  '+depth+' м'+(special?'  ★×2':'')
      }
      const x=school(run,i),dy=-depth+.093*Math.sin(run.time*3+i)
      model.visible=depth<=run.limit&&Math.abs(dy-y)<h*.5+1.4
      caption(f,innerWidth*(.5+(x-camera.position.x)/w),innerHeight*(.5-(dy-y)/h),innerWidth/w,i===target||i===run.selected)
      if(!model.visible)return
      model.position.set(x,dy,0)
      model.rotation.set(.11,(side<0?Math.PI:0)+.18*Math.sin(run.time*2+i),.058*Math.cos(run.time*2))
      mixer.update(dt)
    })
    renderer.render(scene,camera)
  }}
}
