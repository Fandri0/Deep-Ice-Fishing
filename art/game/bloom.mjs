import * as T from 'three'
// One bilinear mip-chain sample per blur radius keeps the full-screen pass inexpensive.
export function bloom(renderer,scene,camera,mobile){
 const out=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const target=new T.WebGLRenderTarget(1,1,{samples:mobile?0:2,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 const mat=new T.ShaderMaterial({
  uniforms:{image:{value:target.texture},power:{value:1}},
  vertexShader:'varying vec2 v; void main(){ v=uv;gl_Position=vec4(position.xy,0.,1.); }',
  fragmentShader:`uniform sampler2D image; uniform float power; varying vec2 v;
  void main(){
   vec3 c=texture2D(image,v).rgb;
   vec3 a=textureLod(image,v,2.6).rgb,b=textureLod(image,v,4.8).rgb;
   vec3 glow=max(a-.79,0.)*.32+max(b-.67,0.)*.18;
   gl_FragColor=vec4(c+glow*power,1.);
   #include <colorspace_fragment>
  }`
 })
 out.add(new T.Mesh(new T.PlaneGeometry(2,2),mat))
 let limited=mobile,slow=0
 return (warm,dt)=>{
  if(!limited&&dt>.048)slow++;else slow=Math.max(0,slow-2)
  if(slow>64){limited=true;target.dispose()}
  if(limited){renderer.render(scene,camera);return}
  const {width,height}=renderer.domElement
  if(target.width!==width||target.height!==height)target.setSize(width,height)
  mat.uniforms.power.value=.88+warm*1.24
  renderer.setRenderTarget(target);renderer.render(scene,camera)
  renderer.setRenderTarget(null);renderer.render(out,cam)
 }
}
