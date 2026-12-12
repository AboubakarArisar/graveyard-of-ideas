const canvas=document.querySelector('canvas')
const stage=document.querySelector('header')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const art=document.querySelector('#art')
let targetX=0,targetY=0,px=0,py=0
stage.addEventListener('pointermove',e=>{
 const rect=stage.getBoundingClientRect()
 targetX=(e.clientX/rect.width-.5)*2; targetY=((e.clientY-rect.top)/rect.height-.5)*2
})
stage.addEventListener('pointerleave',()=>{targetX=targetY=0})
// Anchor each interactive point to a location in the original landscape.
function layout(){
 const w=stage.clientWidth,h=stage.clientHeight
 const mobile=w<760
 const width=mobile?Math.max(w,h*.53*1672/941):Math.max(w,h*1672/941)
 const height=width*941/1672
 Object.assign(art.style,{width:width+'px',height:height+'px',left:(w-width)*(mobile?.81:.68)+'px',top:(mobile?0:(h-height)*.36)+'px'})
}
new ResizeObserver(layout).observe(stage);layout()
const reveal=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('seen')}),{threshold:.015})
for(const el of document.querySelectorAll('section,footer'))reveal.observe(el)
function night(){
 if(reduced.matches||!window.THREE)return
 const T=window.THREE
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(48,1,.1,60)
 camera.position.z=9
 const fit=()=>{camera.aspect=stage.clientWidth/stage.clientHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(stage.clientWidth,stage.clientHeight,false)}
 new ResizeObserver(fit).observe(stage);fit()
 const geo=new T.BufferGeometry(),pos=[],seed=[]
 for(let i=0;i<330;i++){pos.push(Math.random()*34-17,Math.random()*14-7,Math.random()*13-7);seed.push(Math.random()*100)}
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('seed',new T.Float32BufferAttribute(seed,1))
 const clock={value:0}
 const fire=new T.ShaderMaterial({uniforms:{t:clock},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`uniform float t;attribute float seed;varying float intensity;
 void main(){
 vec3 p=position;
 p.x+=.42*sin(seed+t*.47)+.21*cos(seed*.2+t*.8);
 p.y+=.38*cos(seed+t*.45)+.18*sin(seed*.2+t);
 vec4 v=modelViewMatrix*vec4(p,1.);
 intensity=.52+.45*sin(t*(.7+fract(seed))+seed);
 gl_PointSize=clamp((45.+70.*fract(seed))/-v.z,3.,35.);
 gl_Position=projectionMatrix*v;}`,
 fragmentShader:`varying float intensity;void main(){
 float d=length(gl_PointCoord-.5);
 float g=exp(-9.*d)+.9*(1.-smoothstep(.035,.105,d));
 gl_FragColor=vec4(1.,.69,.27,g*intensity);}`})
 scene.add(new T.Points(geo,fire))
 const shape=new T.Shape()
 shape.moveTo(0,-.11);shape.quadraticCurveTo(.105,.02,0,.12);shape.quadraticCurveTo(-.085,.01,0,-.11)
 const leafGeo=new T.ShapeGeometry(shape,5)
 const leaves=[]
 for(let i=0;i<23;i++){
 const m=new T.Mesh(leafGeo,new T.MeshStandardMaterial({color:i%2?0xe69038:0xb55e21,side:T.DoubleSide,roughness:.65}))
 m.position.set(Math.random()*24-12,Math.random()*14-7,Math.random()*8-5)
 m.scale.setScalar(.32+Math.random()*.65);leaves.push([m,m.position.x,m.position.y]);scene.add(m)
 }
 scene.add(new T.HemisphereLight(0xffedcd,0x6c8895,1.1))
 const sun=new T.PointLight(0xffb35e,75);sun.position.set(4,1,3);scene.add(sun)
 let active=true,last=0
 new IntersectionObserver(([e])=>{active=e.isIntersecting}).observe(stage)
 function frame(time){
 requestAnimationFrame(frame)
 if(!active||document.hidden||time-last<30||reduced.matches)return
 last=time;const t=time*.001;clock.value=t
 px+=(targetX-px)*.045;py+=(targetY-py)*.045
 camera.position.x=px*.6;camera.position.y=-py*.35;camera.lookAt(0,0,0)
 sun.intensity=73+7*Math.sin(t*3.7)+4*Math.sin(t*8)
 leaves.forEach(([m,x,y],i)=>{
 m.position.x=x+Math.sin(i+t*.59)*.75+Math.cos(t*.24)*1.1
 m.position.y=7-((y+7+t*(.23+.04*(i%6)))%14)
 m.rotation.set(i+t*.91,i+t*.63,i+Math.sin(t+i)*1.3)
 })
 renderer.render(scene,camera)
 }
 requestAnimationFrame(frame)
}
try{night()}catch{canvas.hidden=true}

