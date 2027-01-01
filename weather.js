import * as T from './three.js'
import {ids,env,sound,rollback} from './environment.js'

const U=value=>({value}),mix=T.MathUtils.lerp,clamp=T.MathUtils.clamp
const phases=[ // hour, direct, ambient, night, altitude, lateral, light, outdoor
 [0,.11,.19,1,4,-2,0x97baff,0x334b78],
 [6.5,2.1,.56,.08,3,-1.5,0xffc592,0xffe6d4],
 [12,4,.74,0,7,.55,0xfff6e8,0xffffff],
 [15,3.35,.62,0,4.2,3.6,0xffeac9,0xffffff],
 [18.3,1.46,.46,.32,2.3,3,0xff954a,0xfda678],
 [20,.11,.19,1,4,-2,0x97baff,0x334b78],
 [24,.11,.19,1,4,-2,0x97baff,0x334b78]
]
function lighting(){
 const d=new Date(),h=[6.5,12,15,18.3,20,d.getHours()+d.getMinutes()/60][env.time]
 const i=phases.findIndex(a=>a[0]>h),a=phases[i-1],b=phases[i],t=(h-a[0])/(b[0]-a[0])
 return a.map((v,j)=>j<6?mix(v,b[j],t):new T.Color(v).lerp(new T.Color(b[j]),t))
}
const climates=[ // sun, sky, saturation, haze, rain, snow
 [1,1,1,0,0,0],[.32,.82,.63,.09,0,0],[.2,.71,.5,.12,.43,0],
 [.06,.52,.34,.23,1,0],[.26,.99,.32,.29,0,1],[.18,.95,.38,.58,0,0]
]
export function nature({S,sun,renderer,sky,glass,garden,bounce,sideFill,winFill,lampSpot}){
 const low=(navigator.deviceMemory||8)<=4||innerWidth<700||renderer.capabilities.maxTextureSize<4096
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
 const clock=U(0),flow=U(0),wind=U(0),rain=U(0),snow=U(0),haze=U(0),sat=U(1),tint=U(new T.Color()),plants=U(1)
 const sway=(mat,amount)=>{
  mat.onBeforeCompile=sh=>{
   sh.uniforms.tick=clock;sh.uniforms.flow=flow
   sh.vertexShader='uniform float tick,flow;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    float v=clamp(1.-position.y/3.4,0.,1.);
    float hem=smoothstep(.63,1.,v);
    float push=flow*${amount.toFixed(3)}*(hem+.23*sin(4.96*v)*sin(4.96*v))*(.42+.22*sin(1.6*tick+position.z*2.+v)+.18*sin(2.31*tick+position.z*4.-v)+.11*sin(tick*.73+v*7.));
    transformed.x-=push;
    transformed.z+=push*.24*sin(tick+position.z*3.);
    transformed.y+=push*push*.36;`)
  }
  mat.customProgramCacheKey=()=>String(amount)
 }

 // Reuse the main branch velvet, voile and embroidered edges.
 const fabrics=new Set()
 S.traverse(o=>{
  const m=o.material
  if(m?.name==='Drapery'||(m?.transparent&&m.opacity===.32&&o.geometry.type==='PlaneGeometry')||
     (o.geometry?.type==='TubeGeometry'&&o.geometry.parameters.radius===.0025))fabrics.add(m)
 })
 fabrics.forEach(m=>sway(m,m.transparent?.32:.16))
 // Keep the existing panorama orientation. Bend low elevation rays onto the garden floor
 // so nearby grass moves faster than the distant canopy as the camera translates.
 const sphere=sky.geometry,pos=sphere.attributes.position
 for(let i=0;i<pos.count;i++){
  const y=pos.getY(i),k=y<0?Math.min(1,1.86/-y):1
  pos.setXYZ(i,pos.getX(i)*k,y*k,pos.getZ(i)*k)
 }

 sky.material.onBeforeCompile=sh=>{
  Object.assign(sh.uniforms,{clock,wind,haze,sat,tint,plants,snow})
  sh.fragmentShader='uniform float clock,wind,haze,sat,plants,snow; uniform vec3 tint;\n'+sh.fragmentShader.replace('#include <map_fragment>',`
   vec2 st=vMapUv;
   vec3 c=texture2D(map,st).rgb;
   // Restrict flutter to chlorophyll hues. Hardscape and horizon are stationary.
   float foliage=plants*smoothstep(.003,.065,c.g-max(c.b,c.r*.78));
   vec2 q=st*vec2(970.,480.);
   float gust=sin(clock*1.29+q.x*.13+sin(q.y*.2))+.55*sin(clock*2.45+q.y*.53+q.x*.4);
   float grass=1.-smoothstep(.4,.51,st.y);
   vec2 shift=vec2(gust+.37*sin(q.y*4.+clock*3.),.51*sin(q.x+clock*1.5+gust))*(.00058+.00023*grass)*wind;
   vec3 detail=texture2D(map,st+shift).rgb;
   c=mix(c,detail,foliage);
   float lum=dot(c,vec3(.2126,.7152,.0722));
   c=mix(vec3(lum),c,sat);
   c=mix(c,vec3(.83,.89,.95),haze*(.45+.55*smoothstep(.22,.5,st.y)));
   c+=snow*grass*foliage*.17;
   diffuseColor.rgb*=c*tint;
  `)
 }
 // Rain uses local coordinates on each moving casement, including a flowing trail
 // and a separate field of smaller pinned beads.
 S.traverse(o=>{
  if(o.material!==glass)return
  const size=new T.Vector2(o.scale.z,o.scale.y)
  o.material=glass.clone()
  o.material.onBeforeCompile=sh=>{
   Object.assign(sh.uniforms,{clock,rain,pane:U(size)})
   sh.vertexShader='varying vec2 paneUv;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n paneUv=uv;')
   sh.fragmentShader=`varying vec2 paneUv; uniform vec2 pane; uniform float rain,clock;
   float seed(vec2 p){return fract(sin(dot(p,vec2(41.3,87.9)))*4327.123);}
   vec2 beads(vec2 p,float rate){
    float col=floor(p.x),n=seed(vec2(col,7.));
    p.y+=n*9.+rate*(clock*(.37+.8*n)+.11*sin(clock*3.+n*42.));
    vec2 id=floor(p);float h=seed(id);vec2 f=fract(p)-.5;
    f.x+=.49*(h-.5)+rate*.045*sin(p.y*4.+n);
    f.y*=1.75;
    float r=length(f),radius=(.048+.127*n)*(.62+rain*.38);
    float bead=1.-smoothstep(radius*.6,radius,r);
    float tail=rate*(1.-smoothstep(.008,.04,abs(f.x)))*smoothstep(.0,.07,f.y)*(1.-smoothstep(.12,.84,f.y));
    return vec2(bead+.28*tail,bead*smoothstep(-.06,.05,-f.y+.45*f.x))*step(h,.22+.48*rain);
   }
   \n`+sh.fragmentShader.replace('#include <opaque_fragment>',`
    if(rain>.005){
     vec2 m=paneUv*pane;
     vec2 d=beads(m*vec2(21.,5.),1.)+.62*beads(m*52.,0.);
     outgoingLight=mix(outgoingLight,vec3(.04,.064,.083),min(1.,d.x*1.9))+vec3(1.2)*d.y;
     diffuseColor.a+=min(.78,d.x*sqrt(rain));
    }
    #include <opaque_fragment>`)
  }
 })
 const flakes=precip(S,low,clock,wind,rain,snow)
 const hemi=S.children.find(o=>o.isHemisphereLight),lamps=S.children.filter(o=>o.isPointLight&&o!==winFill)
 const base=lamps.map(o=>o.intensity)

 const cool=new T.Color(0xb3d1ff),warm=new T.Color(0xdde6f0)
 // Moving projected canopy light applies only to the direct diffuse term.
 const materials=new Set()
 S.traverse(o=>{if(o.material?.isMeshStandardMaterial&&o.geometry?.type==="BoxGeometry"&&o.scale.x>.75&&o.position.y<.94&&o.receiveShadow&&!fabrics.has(o.material))materials.add(o.material)})
 for(const m of materials)m.onBeforeCompile=sh=>{
  Object.assign(sh.uniforms,{clock,wind})
  sh.vertexShader='varying vec3 wp;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n wp=(modelMatrix*vec4(position,1.)).xyz;')
  sh.fragmentShader='varying vec3 wp;uniform float clock,wind;\n'+sh.fragmentShader.replace('#include <lights_fragment_end>',`
   #include <lights_fragment_end>
   vec2 uvLight=wp.xz+wp.y*vec2(1.2,.53);
   float drift=wind*(sin(clock*.81+uvLight.x)+.43*sin(clock*2.1+uvLight.y));
   float shade=sin(uvLight.x*6.+drift+sin(uvLight.y*9.))+sin(uvLight.y*14.+.38*drift+sin(uvLight.x*12.));
   reflectedLight.directDiffuse*=1.-.17*smoothstep(.14,1.91,shade);
  `)
 }
 let view=0,wanted=0,serial=0
 const status=document.getElementById('forecast')
 async function load(i){
  wanted=i;const ticket=++serial
  status.textContent=document.documentElement.lang==='en'?'Loading…':'正在加载…'
  try{
   let map=garden
   if(i){
    map=await new T.TextureLoader().loadAsync('views/'+ids[i]+(low?'-2k':'')+'.webp')
    map.colorSpace=T.SRGBColorSpace;map.wrapS=T.RepeatWrapping;map.anisotropy=4
   }
   if(ticket!==serial){if(i)map.dispose();return}
   const old=sky.material.map;sky.material.map=map
   if(old!==garden&&old!==map)old.dispose()
   view=i;plants.value=[1,1,1,1,.18,.12,0][i];status.textContent=''
  }catch{
   if(ticket===serial){wanted=view;rollback(view);status.textContent=document.documentElement.lang==='en'?'Try again':'加载失败，请重试'}
  }
 }
 let night=0,elapsed=0,first=true,shadowTime=0,slow=0,period=low?1/20:1/30,phase=lighting(),stamp=-1
 const skyColor=new T.Color(),temp=new T.Color()
 return (dt,p,opening,force)=>{
  if(wanted!==env.view)load(env.view)
  elapsed+=Math.min(dt,.15)
  if(!first&&!force&&elapsed<period)return false
  if(dt>.064&&dt<10)slow++;else slow=Math.max(0,slow-.25)
  if(slow>9&&period<.06){
   period=1/16;renderer.setPixelRatio(Math.min(renderer.getPixelRatio(),dt>.25?.55:.85))
   flakes.lite()
  }
  const s=elapsed,k=first?1:1-Math.exp(-s*2.1)
  elapsed=0;clock.value+=s;shadowTime+=s
  const key=env.time===5?Math.floor(Date.now()/60000):env.time
  if(key!==stamp){phase=lighting();stamp=key}
  const [,direct,ambient,n,y,z,color,outside]=phase
  const [power,brightness,chroma,mist,water,ice]=climates[env.weather]
  night=mix(night,n,k)
  wind.value=mix(wind.value,env.wind*.01*(reduce?.18:1),k)
  flow.value=mix(flow.value,wind.value*opening,1-Math.exp(-s*1.65))
  rain.value=mix(rain.value,water,k);snow.value=mix(snow.value,ice,k)
  haze.value=mix(haze.value,mist,k);sat.value=mix(sat.value,chroma,k)
  skyColor.copy(outside).lerp(cool,(1-power)*.38).multiplyScalar(brightness*brightness)
  if(n>.1)skyColor.multiplyScalar(1-.51*n)
  if(view===6)skyColor.setScalar(.96*brightness)
  tint.value.lerp(skyColor,k)
  sun.color.lerp(temp.copy(color).lerp(cool,.8*(1-power)),k)
  sun.intensity=mix(sun.intensity,(direct+.42*opening*(1-night))*power*(1+.018*wind.value*Math.sin(clock.value*.65)),k)
  hemi.intensity=mix(hemi.intensity,ambient*(.68+.32*brightness),k)
  hemi.color.lerp(temp.copy(warm).lerp(cool,Math.max(n,1-power)*.8),k)
  if(shadowTime>.14||first){
   const step=first?1:1-Math.exp(-shadowTime*1.6)
   if(Math.abs(sun.position.y-y)+Math.abs(sun.position.z-z)>.01){
    sun.position.y=mix(sun.position.y,y,step);sun.position.z=mix(sun.position.z,z,step)
    renderer.shadowMap.needsUpdate=true
   }
   shadowTime=0
  }
  const dusk=night+(1-night)*(1-brightness)*.65
  lamps.forEach((o,i)=>o.intensity=base[i]*(1+dusk*(i===base.length-1?2:1.1)))
  lampSpot.intensity=1.32+1.1*dusk
  bounce.intensity=.85*(1-.65*dusk)
  sideFill.intensity=.34*(1-.58*dusk)
  winFill.intensity=1.2*brightness*(1-.88*night)
  flakes.update(night);sound.mix(p,opening,night,view);first=false
  return true
 }
}
function precip(S,low,clock,wind,rain,snow){
 const count=low?1450:3200,particles=[]
 for(let j=0;j<2;j++){
  const n=j?count>>1:count,positions=[],seeds=[]
  for(let i=0;i<n;i++){
   const x=3.58+Math.random()*9.2,y=Math.random()*9,z=(Math.random()-.5)*15,r=Math.random()
   for(let l=0;l<(j?1:2);l++){positions.push(x,y,z);seeds.push(r,l)}
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('seed',new T.Float32BufferAttribute(seeds,2))
  const mat=new T.ShaderMaterial({
   transparent:true,depthWrite:false,uniforms:{clock,wind,amount:j?snow:rain,light:U(1)},
   vertexShader:`uniform float clock,wind,amount;attribute vec2 seed;varying float opacity;
   void main(){
    vec3 p=position;
    float r=seed.x;
    ${j?`
     p.y=mod(p.y-clock*(.36+.52*r),9.)-1.;
     p.z+=sin(clock*1.32+r*91.)*.24+wind*sin(clock*.61+position.y)*.58;
     p.x+=.09*cos(r*53.+clock*.74);
    `:`
     p.y=mod(p.y-clock*(5.+r*3.),9.)-1.+seed.y*(.07+amount*.085);
     p.z+=p.y*(wind*.16+.02)+wind*.15*sin(position.x+clock);
    `}
    vec4 mv=modelViewMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*mv;
    gl_PointSize=clamp((3.+r*7.)/max(.3,-mv.z),1.3,10.);
    opacity=amount*(.52+r*.48)*${j?'1.':'(.43-seed.y*.33)'};
   }`,
   fragmentShader:`uniform float light;varying float opacity;
   void main(){
    float a=opacity;
    ${j?'a*=1.-smoothstep(.12,.5,length(gl_PointCoord-.5));':''}
    gl_FragColor=vec4(vec3(.86,.91,.98)*light,a);
   }`
  })
  const obj=j?new T.Points(geo,mat):new T.LineSegments(geo,mat)
  obj.frustumCulled=false;obj.renderOrder=-2;S.add(obj);particles.push(obj)
 }
 return {update(n){particles.forEach(o=>{o.visible=o.material.uniforms.amount.value>.006;o.material.uniforms.light.value=1-.46*n})},
 lite(){particles.forEach(o=>o.geometry.setDrawRange(0,Math.floor(o.geometry.attributes.position.count/4)*2))}}
}
