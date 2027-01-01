import {furnish} from './atelier.js?v=indigo1'
import {loadGLB} from './glb.js'
import * as T from './three.js'
import {books as LIB, themes} from './library.js'
import {file as jfile} from './jackets.js?v=ed1'
const coverSrc=jfile

const SHELVES=[
 {t:'philosophy',x:-2.46,z:-2.82,rot:0},
 {t:'civilization',x:-.82,z:-2.82,rot:0},
 {t:'discovery',x:.82,z:-2.82,rot:0},
 {t:'creation',x:2.46,z:-2.82,rot:0},
 {t:'independence',x:.82,z:2.82,rot:Math.PI},
 {t:'literature',x:-.82,z:2.82,rot:Math.PI},
 {t:'more',x:-2.46,z:2.82,rot:Math.PI}
]
export const plates=SHELVES.map(s=>({theme:s.t,x:s.x,z:s.z,rot:s.rot}))

const ROOM={w:7,d:6.2,h:3.78}
const WIN={z:1.75,y0:.065,y1:3.38}
const DESK={x:.98,z:-.37}

export async function build(host,report=()=>{},paint=async()=>{}){
 const low=matchMedia('(max-width:760px)').matches||(navigator.hardwareConcurrency||8)<=4
 const renderer=new T.WebGLRenderer({antialias:!low,powerPreference:'high-performance'})
 renderer.outputColorSpace=T.SRGBColorSpace
 renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.toneMappingExposure=1.22
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 renderer.shadowMap.autoUpdate=false
 const S=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.025,40),loader=new T.TextureLoader()
 S.background=new T.Color(0x0c0805)
 // Weighted milestones: modules 10%, room assets 40%, geometry 10%, books 32%, first render 8%.
 const setName=new URLSearchParams(location.search).get('drape')==='linen'?'linen':'velvet'
 const drapeSet=setName
 let done=0
 const files=['atlas.webp','assets/garden.webp','assets/scroll.webp','assets/art.webp',...['diff','nor','rough'].map(x=>'assets/drape-'+setName+'-'+x+'.webp'),'assets/portrait-main.webp','assets/life-guitar.webp']
 const jobs=files.map((url,i)=>loader.loadAsync(url).catch(e=>{if(i<7)throw e;return null}))
 jobs.push(loadGLB(T,'assets/porcelain-vase.glb').catch(()=>null))
 let resources
 try{
  resources=await Promise.all(jobs.map(async job=>{const value=await job;if(done>=0)report(10+4*++done,1);return value}))
 }catch(e){done=-1;renderer.dispose();throw e}
 const [atlas,garden,scroll,oilTex,dDiff,dNor,dRough,portrait,guitar,vaseModel]=resources
 for(const t of [atlas,garden,scroll,oilTex]){t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())}
 report(50,2)
 const covers=LIB.map(async b=>{try{const r=await fetch(coverSrc(b.id));return await createImageBitmap(await r.blob())}catch{return null}})
 await paint()
 dDiff.colorSpace=T.SRGBColorSpace
 for(const t of [dDiff,dNor,dRough]){t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())}
 // ---- environment capture: a small warm interior with a bright window on one side
 const env=(()=>{
  const c=document.createElement('canvas');c.width=512;c.height=256
  const x=c.getContext('2d')
  const g=x.createLinearGradient(0,0,0,256)
  g.addColorStop(0,'#efe6d8');g.addColorStop(.40,'#b6ab9c');g.addColorStop(.58,'#6b5a49');g.addColorStop(1,'#241d16')
  x.fillStyle=g;x.fillRect(0,0,512,256)
  const w=x.createRadialGradient(432,104,8,432,104,180)
  w.addColorStop(0,'rgba(255,251,242,1)');w.addColorStop(.45,'rgba(247,244,232,.55)');w.addColorStop(1,'rgba(255,242,216,0)')
  x.fillStyle=w;x.fillRect(0,0,512,256)
  const t=new T.CanvasTexture(c);t.mapping=T.EquirectangularReflectionMapping;t.colorSpace=T.SRGBColorSpace
  const pm=new T.PMREMGenerator(renderer)
  const rt=pm.fromEquirectangular(t)
  t.dispose();pm.dispose()
  return rt.texture
 })()
 S.environment=env
 const plasterTex=(()=>{
  const c=document.createElement('canvas');c.width=c.height=512
  const x=c.getContext('2d')
  x.fillStyle='#f7efe2';x.fillRect(0,0,512,512)
  for(let i=0;i<12000;i++){
   const a=Math.random()*.055
   x.fillStyle='rgba('+((168+Math.random()*46)|0)+','+((152+Math.random()*46)|0)+','+((124+Math.random()*46)|0)+','+a.toFixed(3)+')'
   x.fillRect(Math.random()*512,Math.random()*512,2+Math.random()*4,1+Math.random()*3)
  }
  const g=x.createRadialGradient(256,256,40,256,256,380)
  g.addColorStop(0,'rgba(255,248,232,.10)');g.addColorStop(1,'rgba(120,96,70,.14)')
  x.fillStyle=g;x.fillRect(0,0,512,512)
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.repeat.set(3,3);t.anisotropy=8
  return t
 })()

 // ---- material kit
 const std=(color,o={})=>new T.MeshStandardMaterial(Object.assign({color,roughness:.8,metalness:0,envMapIntensity:.85},o))
 const material=(color,map=null,shine=14)=>std(color,{map,roughness:T.MathUtils.clamp(1-shine/100,.16,.95),envMapIntensity:.7})
 function tex(x,y,w,h,rough=.8,metal=0,src=atlas,color=0xffffff){
  const m=src.clone();m.repeat.set(w,h);m.offset.set(x,1-y-h);m.needsUpdate=true
  return std(color,{map:m,roughness:rough,metalness:metal,envMapIntensity:.8})
 }
 const wood=tex(.51,.01,.48,.48,.58,0,atlas,0xa08a76)
 const shelf=tex(.003,.003,.492,.49,.84)
 const rug=tex(.003,.505,.492,.49,.92,0,atlas,0xc0ada0)
 const trim=tex(.51,.01,.48,.48,.55,0,atlas,0xad947a)
 const walnut=tex(.51,.01,.48,.48,.62,0,atlas,0x9c8468)
 const darkWood=std(0x2b1e15,{roughness:.56})
 const darkWalnut=std(0x33241a,{roughness:.5})
 const deskTop=(()=>{const m=atlas.clone();m.repeat.set(.42,.24);m.offset.set(.55,1-.01-.24);m.needsUpdate=true;return std(0x97715a,{map:m,roughness:.61,envMapIntensity:.68})})()
 const cream=std(0xded0b4,{roughness:.94,envMapIntensity:.35})
 const creamDeep=std(0xc9bda6,{roughness:.96,envMapIntensity:.25})
 const plaster=std(0xffffff,{map:plasterTex,roughness:.97,envMapIntensity:.35})
 const brass=std(0xa8894d,{roughness:.34,metalness:1,envMapIntensity:1.25})
 const brassDark=std(0x8b6a39,{roughness:.42,metalness:1,envMapIntensity:1.15})
 const gold=std(0xc09a55,{roughness:.34,metalness:1,envMapIntensity:1.1})
 const leather=std(0x63301f,{roughness:.76,envMapIntensity:.6})
 const greenLeather=std(0x182820,{roughness:.82,envMapIntensity:.35})
 const ebony=std(0x1c1109,{roughness:.6})
 const paper=std(0xe3d4b4,{roughness:.94,envMapIntensity:.3})
 const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,24,16)
 function shape(g,m,x,y,z,w,h,d,cast=true){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(w,h,d);o.castShadow=cast;o.receiveShadow=true;S.add(o);return o}
 function box(...a){return shape(cube,...a)}
 function oval(...a){return shape(ball,...a)}
 function rod(m,x,y,z,r,h){return shape(new T.CylinderGeometry(r,r,h,18),m,x,y,z,1,1,1)}

 // ---- light rig: one sun through the window, a floor bounce that lifts the ceiling, soft fills
 S.add(new T.HemisphereLight(0xdde6f0,0x655144,.62))
 const sun=new T.DirectionalLight(0xffeac9,3.35)
 sun.position.set(7.2,4.2,3.6);sun.target.position.set(-1.6,.5,-2.4)
 S.add(sun,sun.target);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-5.6,right:5.6,bottom:-5.6,top:5.6,near:.2,far:24})
 const ss=low?1024:1536
 sun.shadow.radius=2.4;sun.shadow.mapSize.set(ss,ss);sun.shadow.bias=-.00012;sun.shadow.normalBias=.013
 const bounce=new T.DirectionalLight(0xfff6e8,.85)
 bounce.position.set(.4,.4,.6);bounce.target.position.set(0,6,0);S.add(bounce,bounce.target)
 const sideFill=new T.DirectionalLight(0xc9d8e8,.34);sideFill.position.set(-6,3,0);S.add(sideFill)
 const winFill=new T.PointLight(0xe9f1e6,1.2,9);winFill.position.set(3.05,2.25,0);S.add(winFill)
 function glow(x,y,z,v,d=2.2,color=0xffe2bd){const l=new T.PointLight(color,v,d);l.position.set(x,y,z);S.add(l);return l}

 // ---- shell
 box(ebony,0,-.075,0,ROOM.w,.13,ROOM.d)
 const plankRows=26
 for(let j=0;j<plankRows;j++){
  const t=atlas.clone();t.repeat.set(.26,.11);t.offset.set(.53+((j*7)%15)*.013,.87-((j*5)%12)*.028);t.needsUpdate=true
  const pm=std(0xb39b84,{map:t,roughness:.62,envMapIntensity:.7})
  box(pm,0,-.018,j*(ROOM.d/plankRows)-ROOM.d/2+ROOM.d/plankRows/2,ROOM.w-.08,.036,ROOM.d/plankRows*.97,false)
 }
 box(darkWood,0,.004,0,4.62,.008,3.82,false)
 box(rug,0,.0105,0,4.5,.014,3.7,false)
 box(std(0x3b2617,{roughness:.7}),0,.0025,0,4.72,.004,3.92,false)

 box(walnut,0,ROOM.h/2,-ROOM.d/2-.02,ROOM.w,ROOM.h,.08)
 box(walnut,0,ROOM.h/2,ROOM.d/2+.02,ROOM.w,ROOM.h,.08)
 box(walnut,-ROOM.w/2-.02,ROOM.h/2,0,.08,ROOM.h,ROOM.d)

 // ---- P0-01 coffered ceiling: cream plaster field, walnut beams, stepped cornice
 const TY=ROOM.h
 box(plaster,0,TY-.055,0,ROOM.w,.11,ROOM.d,false)
 for(const x of [-1.65,0,1.65]){
  box(darkWalnut,x,TY-.20,0,.15,.30,ROOM.d,false)
  box(trim,x,TY-.062,0,.235,.05,ROOM.d,false)
  box(darkWood,x,TY-.355,0,.10,.018,ROOM.d,false)
 }
 for(const z of [-1.03,1.03]){
  box(darkWalnut,0,TY-.20,z,ROOM.w,.30,.15,false)
  box(trim,0,TY-.062,z,ROOM.w,.05,.235,false)
  box(darkWood,0,TY-.355,z,ROOM.w,.018,.10,false)
 }
 for(const [y,out,th,mat] of [[TY-.075,.06,.06,trim],[TY-.13,.125,.07,plaster],[TY-.20,.08,.08,cream]]){
  box(mat,0,y,-ROOM.d/2+out/2,ROOM.w,th,out,false)
  box(mat,0,y,ROOM.d/2-out/2,ROOM.w,th,out,false)
  box(mat,-ROOM.w/2+out/2,y,0,out,th,ROOM.d,false)
  box(mat,ROOM.w/2-out/2,y,0,out,th,ROOM.d,false)
 }
 // soft ambient-occlusion rims inside each coffer so the ceiling is not a flat sheet
 const aoTex=(()=>{
  const c=document.createElement('canvas');c.width=c.height=256
  const x=c.getContext('2d')
  const g=x.createRadialGradient(128,128,30,128,128,150)
  g.addColorStop(0,'rgba(52,34,20,0)');g.addColorStop(.62,'rgba(52,34,20,.07)');g.addColorStop(.88,'rgba(46,30,17,.24)');g.addColorStop(1,'rgba(40,26,15,.34)')
  x.fillStyle=g;x.fillRect(0,0,256,256)
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace
  return t
 })()
 for(const [x0,x1] of [[-3.5,-1.725],[-1.575,-.075],[.075,1.575],[1.725,3.5]])
  for(const [z0,z1] of [[-3.1,-1.105],[-.955,.955],[1.105,3.1]]){
   const m=new T.Mesh(new T.PlaneGeometry(x1-x0-.02,z1-z0-.02),new T.MeshBasicMaterial({map:aoTex,transparent:true,depthWrite:false}))
   m.rotation.x=Math.PI/2;m.position.set((x0+x1)/2,TY-.052,(z0+z1)/2);S.add(m)
  }
 rod(brassDark,0,TY-.38,0,.07,.09)
 rod(brass,0,TY-.50,0,.017,.18)
 const dome=new T.Mesh(new T.SphereGeometry(.225,28,18),std(0xfdf4e4,{roughness:.45,emissive:0xffd9a4,emissiveIntensity:.34,envMapIntensity:1.0,transparent:true,opacity:.97}))
 const ring=new T.Mesh(new T.TorusGeometry(.155,.016,10,26),brass);ring.rotation.x=Math.PI/2;ring.position.set(0,TY-.55,0);S.add(ring)
 const cup=new T.Mesh(new T.CylinderGeometry(.128,.075,.085,26),brassDark);cup.position.set(0,TY-.50,0);S.add(cup)
 dome.position.set(0,TY-.60,0);dome.scale.set(1,1.02,1);S.add(dome)
 rod(brass,0,TY-.62,0,.055,.03)
 glow(0,TY-.78,0,.5,5.4,0xffe7bf)

 // ---- P0-02 window: one walnut frame, cream jamb lining, glass, sill, brass levers, garden beyond
 const HW=ROOM.w/2
 box(walnut,HW-.02,1.9,-2.42,.18,3.72,1.34)
 box(walnut,HW-.02,1.9,2.42,.18,3.72,1.34)
 box(walnut,HW-.02,WIN.y0/2,0,.18,WIN.y0,WIN.z*2)
 box(walnut,HW-.02,(WIN.y1+3.72)/2,0,.18,3.72-WIN.y1,WIN.z*2)
 // jamb lining so the reveal reads as architecture, not a cut wall
 box(cream,HW-.09,WIN.y1-.02,0,.18,.05,WIN.z*2)
 box(cream,HW-.09,WIN.y0+.02,0,.18,.05,WIN.z*2)
 box(cream,HW-.09,(WIN.y0+WIN.y1)/2,-WIN.z+.02,.18,WIN.y1-WIN.y0,.05)
 box(cream,HW-.09,(WIN.y0+WIN.y1)/2,WIN.z-.02,.18,WIN.y1-WIN.y0,.05)
 const CW=HW-.15
 for(const z of [-WIN.z,WIN.z])box(trim,CW,(WIN.y0+WIN.y1)/2,z,.10,WIN.y1-WIN.y0,.10)
 for(const y of [WIN.y0,WIN.y1])box(trim,CW,y,0,.10,.10,WIN.z*2)
 box(trim,CW-.004,(WIN.y0+WIN.y1)/2,0,.085,WIN.y1-WIN.y0,.07)
 for(const z of [-.875,.875])box(trim,CW-.004,(WIN.y0+WIN.y1)/2,z,.075,WIN.y1-WIN.y0,.045)
 for(const y of [.65,2.72])box(trim,CW-.004,y,0,.075,.045,WIN.z*2)
 const glass=new T.Mesh(new T.PlaneGeometry(WIN.z*2,WIN.y1-WIN.y0),std(0xd8e6e2,{roughness:.04,transparent:true,opacity:.05,envMapIntensity:.22}))
 glass.position.set(HW-.06,(WIN.y0+WIN.y1)/2,0);glass.rotation.y=-Math.PI/2;S.add(glass)
 box(trim,HW-.16,.022,0,.24,.044,WIN.z*2)
 box(brass,HW-.255,.046,0,.032,.006,WIN.z*2)
 for(const side of [-1,1]){
  const z=side*.018
  box(brass,CW-.052,1.08,z,.012,.15,.026)
  box(brass,CW-.077,1.08,z,.05,.02,.02)
  box(brass,CW-.102,1.08,z+side*.06,.024,.021,.14)
 }
 // Project the bottom of the garden onto the ground up to the sill.
 const lawn=new T.PlaneGeometry(3.15,18,48,96)
 lawn.rotateX(-Math.PI/2);lawn.translate(4.825,-.025,0)
 {
  const {position:p,uv}=lawn.attributes
  for(let i=0;i<p.count;i++){
   const r=6.4/p.getX(i)
   uv.setXY(i,.5+p.getZ(i)*r/18,(1.9-1.5*(r-1)-.025*r)/10.1)
  }
 }
 S.add(new T.Mesh(lawn,new T.MeshBasicMaterial({map:garden})))
 // the garden photo gets feathered edges and sits in front of a soft sky gradient, so a rake
 // angle never catches a hard rectangle of backdrop or a bare void
 const gardenSoft=(()=>{
  const c=document.createElement('canvas');c.width=1536;c.height=864;const g=c.getContext('2d')
  g.drawImage(garden.image,0,0,1536,864)
  g.globalCompositeOperation='destination-in'
  const lg=g.createLinearGradient(0,0,1536,0)
  lg.addColorStop(0,'rgba(0,0,0,0)');lg.addColorStop(.26,'rgba(0,0,0,1)')
  lg.addColorStop(.74,'rgba(0,0,0,1)');lg.addColorStop(1,'rgba(0,0,0,0)')
  g.fillStyle=lg;g.fillRect(0,0,1536,864)
  const vg=g.createLinearGradient(0,0,0,864)
  vg.addColorStop(0,'rgba(0,0,0,.35)');vg.addColorStop(.14,'rgba(0,0,0,1)')
  vg.addColorStop(.9,'rgba(0,0,0,1)');vg.addColorStop(1,'rgba(0,0,0,.75)')
  g.fillStyle=vg;g.fillRect(0,0,1536,864)
  g.globalCompositeOperation='source-over'
  const t=new T.Texture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.needsUpdate=true;return t
 })()
 const skyCanvas=document.createElement('canvas');skyCanvas.width=8;skyCanvas.height=256
 {const g=skyCanvas.getContext('2d');const gr=g.createLinearGradient(0,0,0,256)
  gr.addColorStop(0,'#c9d7de');gr.addColorStop(.42,'#b9c6a9');gr.addColorStop(1,'#7f8d6a')
  g.fillStyle=gr;g.fillRect(0,0,8,256)}
 const skyTex=new T.Texture(skyCanvas);skyTex.colorSpace=T.SRGBColorSpace;skyTex.needsUpdate=true
 S.background=skyTex
 const back=new T.Mesh(new T.PlaneGeometry(18,10.1),new T.MeshBasicMaterial({map:gardenSoft,transparent:true,depthWrite:false,color:0xf6f2e6,opacity:.97}))
 back.position.set(6.4,3.15,0);back.rotation.y=-Math.PI/2;S.add(back)

 const contactMat=new T.MeshBasicMaterial({color:0x120a05,transparent:true,opacity:.36})
 let seed=7
 const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff}
 // P0-03: every crop stays strictly inside the atlas book region, mirrored for variety
 const REG={x:.003,y:.003,w:.492,h:.49}
 const shelfTex=(()=>{const m=atlas.clone();m.repeat.set(REG.w,REG.h);m.offset.set(REG.x,1-REG.y-REG.h);m.needsUpdate=true;return m})()
 function shelfVar(){
  const cw=REG.w*.97,ch=REG.h*.97
  const ox=REG.x+rnd()*(REG.w-cw)
  const ty=rnd()*(REG.h-ch)
  const flip=rnd()<.5
  const t=shelfTex.clone()
  t.repeat.set(flip?-cw:cw,ch)
  t.offset.set(flip?ox+cw:ox,1-(REG.y+ty+ch))
  t.needsUpdate=true
  return std(0xffffff,{map:t,roughness:.86,envMapIntensity:.55,color:new T.Color().setScalar(.86+rnd()*.14)})
 }
 function bay(x,z,rot){
  const c=Math.cos(rot),s=Math.sin(rot)
  function part(m,u,y,v,w,h,d,cast=true){const o=box(m,x+u*c+v*s,y,z-u*s+v*c,w,h,d,cast);o.rotation.y=rot;return o}
  part(walnut,0,1.85,0,1.65,3.7,.32)
  for(let j=0;j<2;j++)part(shelfVar(),0,1.431+j*1.34,.177,1.53,1.33,.035)
  for(let j=0;j<=8;j++){
   part(trim,0,.72+j*.335,.205,1.6,.036,.13)
   part(contactMat,0,.72+j*.335-.026,.20,1.59,.006,.124,false)
  }
  // Inset walnut cabinet doors
  for(const a of [-1,1]){
   part(trim,a*.798,1.85,.238,.108,3.7,.155)
   part(walnut,a*.394,.40,.222,.74,.64,.09)
   part(ebony,a*.394,.40,.272,.66,.54,.028)
   part(wood,a*.394,.40,.292,.633,.515,.022)
   oval(brass,x+a*.117*c+.329*s,.55,z-a*.117*s+.329*c,.022,.022,.022)
   part(walnut,a*.394,.75,.30,.68,.06,.028)
  }
  for(const y of [.1,3.44,3.57])part(walnut,0,y,.22,1.65,.087,.28)
 }
 for(const i of [-2.46,-.82,.82,2.46]){bay(i,-2.82,0);if(i!==2.46)bay(i,2.82,Math.PI)}
 for(const z of [-1.65,1.65])bay(-3.21,z,Math.PI/2)
 for(const x of [-2.46,.82,2.46])glow(x,3.05,-2.42,.2,2.0,0xffe9cc)

 // ---- left wall art panel (the bay at z=0 is left open for the ink scroll)
 box(cream,-3.14,1.86,0,.24,3.72,1.66)
 for(const z of [-.845,.845])box(trim,-3.03,1.86,z,.09,3.72,.09)
 box(trim,-3.03,3.62,0,.09,.09,1.78)
 box(trim,-3.03,.09,0,.09,.09,1.78)
 box(walnut,-3.09,.55,0,.06,.86,1.66)
 box(trim,-3.03,.98,0,.07,.06,1.66)

 // ---- P1-04: oil landscape on the back wall, Chinese ink scroll on the left wall
 function pictureLight(x,y,z,nx,nz){
  const arm=rod(brass,x+nx*.10,y+.70,z+nz*.10,.011,.24)
  arm.rotation.set(nz*1.15,0,-nx*1.15)
  rod(brass,x+nx*.22,y+.66,z+nz*.22,.035,.48).rotation.set(nx*Math.PI/2,0,nz*Math.PI/2)
  glow(x+nx*.22,y+.54,z+nz*.22,.20,1.0)
 }
 function oil(x,y,z,ry){
  const g=new T.Group()
  for(const [m,inset] of [[darkWood,0],[gold,.026],[trim,.05]]){
   const w=1.70-inset*2,h=1.14-inset*2
   for(const [pw,ph,px,py] of [[w,.05,0,h/2-.025],[w,.05,0,-h/2+.025],[.05,h-.1,w/2-.025,0],[.05,h-.1,-w/2+.025,0]]){
    const b=new T.Mesh(new T.BoxGeometry(pw,ph,.045),m);b.position.set(px,py,inset*.35);b.castShadow=true;b.receiveShadow=true;g.add(b)
   }
  }
  const p=new T.Mesh(new T.PlaneGeometry(1.50,.955),std(0xffffff,{map:oilTex,roughness:.6,envMapIntensity:.4}))
  p.position.z=.012;g.add(p)
  g.position.set(x,y,z);g.rotation.y=ry;S.add(g)
  pictureLight(x,y,z,Math.sin(ry),Math.cos(ry))
 }
 function inkScroll(x,y,z,ry){
  const g=new T.Group()
  for(const [m,inset] of [[darkWood,0],[gold,.02],[trim,.04]]){
   const w=.96-inset*2,h=1.56-inset*2
   for(const [pw,ph,px,py] of [[w,.042,0,h/2-.021],[w,.042,0,-h/2+.021],[.042,h-.084,w/2-.021,0],[.042,h-.084,-w/2+.021,0]]){
    const b=new T.Mesh(new T.BoxGeometry(pw,ph,.04),m);b.position.set(px,py,inset*.35);b.castShadow=true;b.receiveShadow=true;g.add(b)
   }
  }
  const p=new T.Mesh(new T.PlaneGeometry(.775,1.395),std(0xf4ecdb,{map:scroll,roughness:.88,envMapIntensity:.25}))
  p.position.z=.008;g.add(p)
  g.position.set(x,y,z);g.rotation.y=ry;S.add(g)
  pictureLight(x,y,z,Math.sin(ry),Math.cos(ry))
 }
 oil(2.46,2.12,2.715,Math.PI)
 inkScroll(-2.965,2.02,0,Math.PI/2)

 // ---- desk
 const X=DESK.x,Z=DESK.z
 box(deskTop,X,.79,Z,2.32,.108,1.05)
 for(const a of [-1,1]){
  const rim=rod(brassDark,X,.736,Z+a*.514,.004,2.287)
  rim.rotation.z=Math.PI/2
  const bead=rod(trim,X,.744,Z+a*.514,.009,2.29)
  bead.rotation.z=Math.PI/2
 }
 box(trim,X,.725,Z,2.24,.055,1)
 box(walnut,X,.63,Z,2.18,.15,.91)
 for(const a of [-1,1]){
  const x=X+a*.83
  box(wood,x,.36,Z,.49,.66,.86);box(ebony,x,.08,Z,.53,.12,.92)
  for(const y of [.23,.435,.64]){box(trim,x,y,Z+.441,.444,.184,.052);box(wood,x,y,Z+.47,.38,.138,.018);oval(gold,x,y,Z+.50,.012,.011,.021)}
 }
 box(greenLeather,X,.849,Z,.88,.012,.56)
 for(const a of [-1,1]){box(gold,X+a*.418,.857,Z,.010,.002,.53,false);box(gold,X,.857,Z+a*.256,.82,.002,.009,false)}
 box(trim,X,.846,Z+.512,2.3,.022,.03)
 // open book: two page blocks, each with its own gutter-shaded page so the spread reads as a book
 const mkPage=(mirror)=>{
  const c=document.createElement('canvas');c.width=512;c.height=680
  const x=c.getContext('2d')
  x.fillStyle='#efe5cf';x.fillRect(0,0,c.width,c.height)
  for(let i=0;i<4200;i++){x.fillStyle='rgba(120,100,72,'+(Math.random()*.05).toFixed(3)+')';x.fillRect(Math.random()*512,Math.random()*680,2,2)}
  x.fillStyle='#2b2118';x.font='italic 16px Georgia,serif';x.textAlign='center'
  x.fillText('CHAPTER IV',c.width/2,52)
  x.fillStyle='#241c14';x.font='14px Georgia,serif';x.textAlign='left'
  const lines=['It is not the length of the road that','tires the traveller, but the weight','he carries in his mind. Every room','we enter leaves a shadow of itself','upon the next; and the quietest','library is loud with all the voices','it has ever held.','','He who reads slowly, reads twice.','','The lamp is lit. The hour is late.']
  let y=94
  for(const l of lines){ if(l)x.fillText(l,58,y); y+=25 }
  const col2=['A shelf is a promise made to the','future by a man who is no longer','quite sure of his own present.','','To sit here is to agree that the','afternoon is enough.','','—— notebook, 1891']
  y=94;for(const l of col2){ if(l)x.fillText(l,282,y); y+=25 }
  const gg=x.createLinearGradient(mirror?c.width:0,0,mirror?0:c.width,0)
  gg.addColorStop(0,'rgba(58,42,24,.5)');gg.addColorStop(.13,'rgba(84,64,40,.16)')
  gg.addColorStop(.55,'rgba(255,250,236,.12)');gg.addColorStop(1,'rgba(255,252,240,.2)')
  x.fillStyle=gg;x.fillRect(0,0,c.width,c.height)
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
  return t
 }
 const pageMatL=std(0xc9b99b,{map:mkPage(true),roughness:.9,envMapIntensity:.14})
 const pageMatR=std(0xc9b99b,{map:mkPage(false),roughness:.9,envMapIntensity:.14})
 const edgeTex=(()=>{
  const c=document.createElement('canvas');c.width=64;c.height=256
  const x=c.getContext('2d');x.fillStyle='#e6d8bd';x.fillRect(0,0,64,256)
  for(let yy=0;yy<256;yy+=1.6){x.fillStyle='rgba(120,98,66,'+(.10+Math.random()*.14).toFixed(3)+')';x.fillRect(0,yy,64,1)}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace
  return t
 })()
 const edgeMat=std(0xffffff,{map:edgeTex,roughness:.95,envMapIntensity:.2})
 for(const a of [-1,1]){
  const g=new T.Group()
  g.position.set(X+a*.145,.87,Z+.14);g.rotation.z=a*.07
  const top=a<0?pageMatL:pageMatR
  const blk=new T.Mesh(new T.BoxGeometry(.288,.030,.372,24,1,1),[edgeMat,edgeMat,top,paper,edgeMat,edgeMat])
  const vertices=blk.geometry.attributes.position
  for(let i=0;i<vertices.count;i++){
   const u=.5+a*vertices.getX(i)/.288
   const lift=vertices.getY(i)>0?.027*Math.sin(Math.PI*Math.pow(u,.62))-.014*u:.010*(1-u)
   vertices.setY(i,vertices.getY(i)+lift)
  }
  blk.geometry.computeVertexNormals()
  blk.castShadow=true;blk.receiveShadow=true;g.add(blk)
  S.add(g)
 }
 box(ebony,X,.852,Z+.14,.604,.008,.40)
 box(std(0x7d1820),X+.012,.859,Z+.367,.021,.001,.071,false)
 // loose correspondence on the blotter: a few real sheets and an opened letter, so the desk looks lived in
 const sheetMat=std(0xd8c8a8,{roughness:.95,envMapIntensity:.12})
 for(const [dx,dz,rz,w,d] of [[-.34,.20,.07,.21,.28],[-.30,.15,-.04,.21,.28],[-.36,.26,.14,.19,.26]]){
  const sh=box(sheetMat,X+dx,.8563,Z+dz,w,.0012,d,false);sh.rotation.y=rz
 }
 const letter=box(sheetMat,X+.40,.8755,Z-.13,.20,.0014,.24,false);letter.rotation.y=-.22
 box(leather,X+.40,.867,Z-.13,.215,.006,.255,false).rotation.y=-.22
 const pen=new T.Mesh(new T.CylinderGeometry(.004,.008,.15,10),std(0x1a1816,{roughness:.22,metalness:.55}))
 pen.position.set(X+.60,.851,Z+.04);pen.rotation.set(0,.6,Math.PI/2);pen.castShadow=true;S.add(pen)
 for(const d of [-.057,.047,.052]){
  const ring=rod(brass,pen.position.x-d*Math.cos(.6),.851,pen.position.z+d*Math.sin(.6),.0081,.002)
  ring.rotation.copy(pen.rotation)
 }
 box(brass,1.624,.858,-.36,.042,.002,.003).rotation.y=.6

 // Desk collection · LXT Digital Space, Li River and stage portraits
 const bronze=std(0xb18a51,{metalness:.86,roughness:.32})
 const rosewood=std(0x3a1b11,{roughness:.34})
 const mount=std(0xf1e4cb,{roughness:.95})
 const topY=.844
 // A closed profile swept around mitred corners, dimensions in metres.
 function moulding(parent,w,h,profile,mat){
  const pos=[],idx=[]
  for(const [i,[s,z]] of profile.entries()){
   for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]) pos.push(u*(w/2-s),v*(h/2-s),z)
   if(i)for(let j=0;j<4;j++){
    const a=4*i-4+j,b=4*i-4+(j+1)%4
    idx.push(a,b,b+4,a,b+4,a+4)
   }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx)
  const rim=new T.Mesh(geo.toNonIndexed(),mat);rim.geometry.computeVertexNormals()
  rim.castShadow=rim.receiveShadow=true;parent.add(rim);geo.dispose()
 }
 const ao=document.createElement('canvas');ao.width=ao.height=128
 const ac=ao.getContext('2d'),ag=ac.createRadialGradient(64,64,0,64,64,64)
 ag.addColorStop(0,'#190a04dd');ag.addColorStop(.5,'#190a0480');ag.addColorStop(1,'#190a0400')
 ac.fillStyle=ag;ac.fillRect(0,0,128,128)
 const contact=new T.MeshBasicMaterial({map:new T.CanvasTexture(ao),transparent:true,depthWrite:false})
 function deskShadow(x,z,w,h,yaw){
  const o=new T.Mesh(new T.PlaneGeometry(w,h),contact)
  o.rotation.set(-Math.PI/2,yaw,0,'YXZ');o.position.set(x,topY+.0006,z);S.add(o)
 }
 async function photo(name,x,z,w,yaw,large){
  const t=name==='portrait-main'?portrait:guitar;if(!t)return
  t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
  const h=w*t.image.height/t.image.width,W=w+.064,H=h+.064
  const g=new T.Group(),tilt=.145
  g.rotation.set(-tilt,yaw,0,'YXZ')
  g.position.set(x,topY+H/2*Math.cos(tilt)+.002,z);S.add(g)
  const part=(mat,a,b,d,y,depth)=>{const o=box(mat,0,y,depth,a,b,d);g.add(o);return o}
  part(rosewood,W-.002,H-.002,.014,0,-.007)
  part(mount,W-.024,H-.024,.002,0,.001)
  moulding(g,W,H,[[0,-.014],[0,.006],[.002,.009],[.004,.01],[.006,.009],[.009,.005],[.013,.005],[.014,.002]],large?rosewood:bronze)
  moulding(g,W,H,[[.009,.005],[.010,.007],[.012,.007],[.013,.005]],large?bronze:rosewood)
  moulding(g,W,H,[[.030,.002],[.031,.003],[.032,.002]],bronze)
  const print=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,toneMapped:false,color:0xede4d8}))
  print.position.z=.0023;g.add(print)
  const leg=part(rosewood,W*.24,H*.60,.009,-H*.202,-H*.189)
  leg.rotation.x=.57
  part(bronze,W*.24,.014,.006,H*.04,-.017)
  deskShadow(x,z,W*1.55,.155,yaw)
 }
 await Promise.all([photo('portrait-main',.236,-.566,.203,.71,true),photo('life-guitar',.548,-.68,.222,.53,false)]).catch(e=>console.warn('Photo unavailable',e))
 // Routed walnut edge and brass stringing
 box(rosewood,X,.772,Z,2.34,.026,1.073)
 box(bronze,X,.789,Z,2.329,.003,1.058)
 box(ebony,X,.748,Z,2.306,.010,1.045)
 for(const a of [-1,1]){
  const x=X+a*.83
  for(const y of [.23,.435,.64]){
   const plate=rod(bronze,x,y,Z+.486,.032,.009);plate.rotation.x=Math.PI/2
   const pull=new T.Mesh(new T.TorusGeometry(.038,.004,8,32),bronze)
   pull.position.set(x,y-.031,Z+.516);pull.rotation.x=.17;S.add(pull)
  }
 }
 // Turned bronze foot, split yoke and a blown green glass shade
 const lx=1.50,lz=-.72
 deskShadow(lx,lz,.42,.4,0)
 function turn(mat,profile,x,y,z){
  const o=new T.Mesh(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),40),mat)
  o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;S.add(o)
 }
 turn(bronze,[[.11,0],[.114,.004],[.114,.011],[.108,.015],[.105,.016],[.103,.021],[.085,.026],[.054,.03],[.036,.039],[.034,.044],[.022,.046],[.018,.057],[.021,.062],[.016,.071],[.011,.08],[.011,.242],[.017,.249],[.017,.255],[.009,.265],[0,.265]],lx,topY,lz)
 const tube=(points,r,mat)=>{
  const path=new T.CatmullRomCurve3(points.map(([x,y,z])=>new T.Vector3(lx+x,y,lz+z)))
  const o=new T.Mesh(new T.TubeGeometry(path,28,r,10,false),mat);o.castShadow=true;S.add(o)
 }
 for(const a of [-1,1]){
  tube([[0,1.09,0],[a*.062,1.11,0],[a*.148,1.14,.028],[a*.173,1.192,.075],[a*.173,1.222,.082]],.006,bronze)
  rod(brass,lx+a*.165,1.222,lz+.082,.014,.038).rotation.z=Math.PI/2
 }
 const shadeMat=std(0x02351f,{roughness:.12,side:T.DoubleSide,envMapIntensity:1.25,emissive:0x044023,emissiveIntensity:.21})
 const lampCurve=new T.Shape()
 lampCurve.moveTo(-.094,-.044);lampCurve.bezierCurveTo(-.089,.114,.089,.114,.094,-.044);lampCurve.lineTo(-.094,-.044)
 const shade=new T.Mesh(new T.ExtrudeGeometry(lampCurve,{depth:.276,bevelThickness:.014,bevelSize:.009,bevelSegments:6,curveSegments:26}),shadeMat)
 shade.rotation.y=Math.PI/2;shade.position.set(lx-.138,1.222,lz+.082);S.add(shade)
 const diffuser=box(new T.MeshBasicMaterial({color:0xffe9b4}),lx,1.168,lz+.082,.28,.003,.185,false)
 for(const a of [-1,1])box(bronze,lx,1.169,lz+.082+a*.101,.28,.003,.003)
 glow(lx,1.147,lz+.085,.14,1.34,0xffddb0)
 const lampSpot=new T.SpotLight(0xffe3ba,1.32,2.6,1.06,.88,1.6)
 lampSpot.position.set(lx,1.157,lz+.085);lampSpot.target.position.set(1.13,.84,-.23);S.add(lampSpot,lampSpot.target)
 rod(bronze,lx+.119,1.094,lz+.1,.0014,.152)
 oval(bronze,lx+.119,1.016,lz+.1,.006,.013,.006)
 furnish({T,S,box,rod,oval,std,brass,trim,walnut,ebony,turn,deskShadow,low,atlas,
  drape:drapeSet==='linen'
   ?{diff:dDiff,nor:dNor,rough:dRough,tint:0x8b7a63,norm:1.0,sheen:.35,sheenColor:0xd8cbb2,sheenRough:.72}
   :{diff:dDiff,nor:dNor,rough:dRough,tint:0x555a44,norm:1.15,sheen:1,sheenColor:0xa9ad96,sheenRough:.55},
  vase:vaseModel})
 // Reading chair. Local front faces -Z. Measurements in metres.
 {
  const chair=new T.Group()
  chair.position.set(1.73,0,1.16);chair.rotation.y=.64;S.add(chair)
  const {sin,cos,PI,abs,pow,sqrt,exp}=Math, tau=2*PI
  const power=(x,k)=>Math.sign(x)*pow(abs(x),k)
  const V=(...a)=>new T.Vector3(...a)
  const noise=new Uint8Array(256*256*4)
  let seed=274
  for(let i=0;i<noise.length;i+=4){
   seed=(Math.imul(1664525,seed)+1013904223)>>>0
   noise[i]=noise[i+1]=noise[i+2]=168+(seed>>>26);noise[i+3]=255
  }
  const grain=new T.DataTexture(noise,256,256)
  grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.magFilter=T.LinearFilter
  grain.generateMipmaps=true;grain.minFilter=T.LinearMipmapLinearFilter;grain.needsUpdate=true
  const hide=std(0x54271a,{map:grain,bumpMap:grain,bumpScale:.00065,roughness:.51,envMapIntensity:.75,vertexColors:true,side:T.DoubleSide})
  const welt=std(0x331309,{roughness:.43}),oak=std(0x33190d,{roughness:.33})
  const metal=std(0xa07840,{metalness:.83,roughness:.4})
  const studs=[],buttons=[]
  function put(geo,mat){
   const o=new T.Mesh(geo,mat);o.receiveShadow=o.castShadow=true;chair.add(o);return o
  }
  // Sweep through the cushion cross sections, carrying colour into seams.
  function skin(nx,ny,point){
   const pos=[],rgb=[],uv=[],ix=[]
   for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
    const u=i/nx,v=j/ny,[x,y,z,k=1]=point(u,v),a=j*(nx+1)+i
    pos.push(x,y,z);rgb.push(k,k,k);uv.push(5*u,3*v)
    if(j&&i)ix.push(a-nx-2,a-nx-1,a,a-nx-2,a,a-1)
   }
   const g=new T.BufferGeometry()
   for(const [name,values,n] of [['position',pos,3],['color',rgb,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(values,n))
   g.setIndex(ix);g.computeVertexNormals();put(g,hide)
  }
  function piping(path,r=.004,mat=welt,closed=false){
   const c=new T.CatmullRomCurve3(path,closed)
   put(new T.TubeGeometry(c,path.length*2,r,7,closed),mat)
  }
  const path=(count,fn)=>Array.from({length:count},(_,i)=>fn(i/(count-1)))
  // Diamond pleats meet at recessed buttons in one continuous upholstered shell.
  function back(u,v,outside=false){
   const a=abs(u),edge=Math.min(1,(1-a)*10,v*16,(1-v)*16)
   const rim=1-sqrt(1-(1-edge)**2)
   const x=u*(.335+.081*v+.035*sin(v*PI))
   const y=.38+v*(.95-.065*u*u)
   const z=.273+.118*v-.153*u*u*(.53+.47*v)
   if(outside)return [x,y,z+.085-.06*rim,.9-.18*a]
   const f=2.5*u+3.5*v,g=2.5*u-3.5*v
   const p=sin(PI*f),q=sin(PI*g),s=p*p+q*q
   const fold=exp(-p*p*18)+exp(-q*q*18)
   const tuck=exp(-s*2.7),loft=pow(abs(p*q),.52)
   const weight=Math.min(1,edge*1.6)
   return [x,y,z-.063+.068*rim+weight*(.029*tuck+.006*fold-.025*loft),
     (.84+.18*loft-.38*tuck-.128*fold)*(.66+.34*edge)]
  }
  for(const outer of [false,true])skin(outer?32:low?88:144,outer?30:low?88:144,(u,v)=>back(2*u-1,v,outer))
  for(let j=1;j<7;j++)for(let i=-4;i<=4;i++){
   if((i+j)%2)continue
   const [x,y,z]=back(i/5,j/7)
   buttons.push(V(x,y,z-.012))
  }
  for(const a of [-1,1]){
   const seam=v=>{let [x,y,z]=back(a,v);return V(x,y,z+.010)}
   piping(path(45,seam),.012)
   piping(path(45,v=>{const [x,y,z]=back(a*.964,v);return V(x,y,z-.003)}),.005)
   for(const p of path(23,i=>seam(.39+i*.58)))studs.push(p.add(V(a*.009,0,-.004)))
  }
  for(const v of [0,1])piping(path(51,i=>{const [x,y,z]=back(i*2-1,v);return V(x,y,z+.010)}),.012)
  // Soft boxed seat, lower upholstered apron, paired welt cords.
  function cushion(y,w,d,h,centre){
   const section=(t,b)=>{
    const r=power(Math.max(0,cos(b)-1e-12),.29),u=power(cos(t),.29),v=power(sin(t),.29)
    return [w*u*r,y+h*power(sin(b),.42),centre+d*v*r,.82+.16*sin(b)]
   }
   skin(72,24,(u,v)=>section(u*tau,(v-.5)*PI))
   for(const b of [-.47,.47])piping(Array.from({length:72},(_,i)=>V(...section(i*tau/72,b))),.004,welt,true)
  }
  cushion(.307,.434,.399,.082,-.014)
  cushion(.451,.323,.349,.084,-.082)
  for(const a of [-1,1]){
   // Rolled arms taper into the back; the fronts are edged in brass tacks.
   function arm(u,v){
    const f=power(sin(v),.36),r=power(Math.max(0,cos(v)-1e-12),.32),t=(f+1)/2
    const h=.695+.178*t**3+.023*exp(-t*8)
    const k=power(cos(u),.55)*r,l=power(sin(u),.56)*r
    const roll=exp(-((l-.60)**2)*7)
    return [a*(.367+.017*l+(.073+.033*roll)*k),.327+(h-.327)*(.5+.5*l),-.07+.348*f,.73+.19*l-.12*roll]
   }
   skin(52,38,(u,v)=>arm(u*tau,(v-.5)*PI))
   const edge=t=>V(...arm(t*tau,-.715))
   piping(Array.from({length:56},(_,i)=>edge(i/56)),.005,welt,true)
   const outline=new T.CatmullRomCurve3(Array.from({length:80},(_,i)=>V(...arm(i*tau/80,-.86))),true)
   for(let i=0;i<29;i++)studs.push(outline.getPointAt(i/29).add(V(0,0,-.003)))
   piping(path(35,v=>V(...arm(1.18,-.708+v*1.416))),.0035)
   for(const b of [-1,1]){
    const leg=put(new T.LatheGeometry([[.026,0],[.028,.019],[.028,.038],[.039,.122],[.043,.14],[.039,.155],[.049,.171],[.052,.183],[.052,.25]].map(p=>new T.Vector2(...p)),20),oak)
    leg.position.set(a*.34,.016,b*.319-.014)
    leg.rotation.z=a*.073;leg.rotation.x=-b*.077
    const foot=put(new T.CylinderGeometry(.03,.027,.036,20),metal)
    foot.position.copy(leg.position);foot.position.y=.032
    const shadow=new T.Mesh(new T.PlaneGeometry(.25,.25),contact)
    shadow.rotation.x=-PI/2;shadow.position.set(leg.position.x,.022,leg.position.z);chair.add(shadow)
    const ring=put(new T.TorusGeometry(.044,.004,8,24),metal)
    ring.position.copy(leg.position).add(V(-a*.011,.147,-b*.011));ring.rotation.x=PI/2
   }
  }
  for(const [points,r,mat] of [[studs,.0065,metal],[buttons,.013,welt]]){
   const o=new T.InstancedMesh(new T.SphereGeometry(r,12,8),mat,points.length)
   points.forEach((p,i)=>o.setMatrixAt(i,new T.Matrix4().makeTranslation(p.x,p.y,p.z)))
   o.receiveShadow=true;chair.add(o)
  }
  const shade=new T.Mesh(new T.PlaneGeometry(1.52,1.32),contact)
  shade.rotation.x=-PI/2;shade.position.y=.021;chair.add(shade)
 }
 // ---- face-out displays, brass bookends, brass plaques
 const groups=[],plateMeshes=[]
 for(const s of SHELVES){
  const c=Math.cos(s.rot),sn=Math.sin(s.rot)
  const set=LIB.filter(b=>b.theme===s.t)
  const step=Math.min(.30,1.42/set.length)
  set.forEach((b,k)=>{
   const u=(k-(set.length-1)/2)*step,v=.30
   b.slot={x:s.x+u*c+v*sn,z:s.z-u*sn+v*c,level:1.725,rot:s.rot}
  })
  const end=(set.length-1)/2*step+step*.60
  for(const a of [-1,1]){
   const u=a*end,v=.30
   const px=s.x+u*c+v*sn,pz=s.z-u*sn+v*c
   const plate=new T.Mesh(new T.BoxGeometry(.012,.13,.16),brass);plate.position.set(px,1.725+.063,pz);plate.rotation.y=s.rot;plate.castShadow=true;S.add(plate)
   const foot=new T.Mesh(new T.BoxGeometry(.012,.012,.19),brass);foot.position.set(px,1.725+.006,pz);foot.rotation.y=s.rot;S.add(foot)
  }
 }
 const plateCanvas=theme=>{
  const c=document.createElement('canvas');c.width=1024;c.height=260
  const x=c.getContext('2d')
  const g=x.createLinearGradient(0,0,0,c.height)
  g.addColorStop(0,'#3a2a1b');g.addColorStop(.5,'#241a12');g.addColorStop(1,'#1c130c')
  x.fillStyle=g;x.fillRect(0,0,c.width,c.height)
  x.strokeStyle='#b98d4d';x.lineWidth=3;x.strokeRect(14,14,c.width-28,c.height-28)
  x.strokeStyle='rgba(185,141,77,.4)';x.lineWidth=1;x.strokeRect(26,26,c.width-52,c.height-52)
  const spaced=(t,y,size,color,weight)=>{
   x.fillStyle=color;x.font=weight+' '+size+'px Georgia,"Times New Roman",serif';x.textBaseline='middle'
   const ls=size*.42,total=[...t].reduce((a,ch)=>a+x.measureText(ch).width+ls,0)-ls
   let cx=(c.width-total)/2
   for(const ch of t){x.fillText(ch,cx,y);cx+=x.measureText(ch).width+ls}
  }
  spaced(theme.en.toUpperCase(),86,34,'#e8d3ac','600')
  x.fillStyle='#c9a76a';x.fillRect(c.width/2-120,116,240,2)
  x.fillStyle='#f0e6d2';x.font='400 54px "Songti SC",SimSun,serif';x.textAlign='center';x.textBaseline='middle'
  x.fillText(theme.zh,c.width/2,152)
  x.fillStyle='#b08c55';x.font='400 26px Georgia,serif'
  x.fillText(theme.no+'   ·   '+theme.range,c.width/2,214)
  return c
 }
 for(const s of SHELVES){
  const theme=themes.find(t=>t.id===s.t)
  const map=new T.CanvasTexture(plateCanvas(theme));map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  const c=Math.cos(s.rot),sn=Math.sin(s.rot)
  const m=new T.Mesh(new T.PlaneGeometry(.74,.188),new T.MeshBasicMaterial({map,color:0xf6ead6}))
  m.position.set(s.x+.40*sn,2.24,s.z+.40*c);m.rotation.y=s.rot
  m.userData={plate:s.t}
  S.add(m);plateMeshes.push(m)
 }
 async function displayBook(b,i){
  const bmp=await covers[i]
  const ratio=bmp?bmp.width/bmp.height:2/3
  const c=document.createElement('canvas')
  c.height=720;c.width=Math.round(720*ratio)
  const ctx=c.getContext('2d')
  if(bmp){ctx.drawImage(bmp,0,0,c.width,c.height);bmp.close()}
  else{
   ctx.fillStyle=b.c;ctx.fillRect(0,0,c.width,c.height)
   ctx.fillStyle='#f0e6d2';ctx.font='400 64px "Songti SC",SimSun,serif';ctx.textAlign='center'
   ctx.fillText(b.zh.slice(0,6),c.width/2,c.height/2)
  }
  const gradient=ctx.createLinearGradient(0,0,c.width,0)
  for(const [stop,color] of [[0,'#1a0d0566'],[.016,'#fff7dd36'],[.037,'#190b0540'],[.052,'#0000'],[.985,'#0000'],[1,'#24120342']])gradient.addColorStop(stop,color)
  ctx.fillStyle=gradient;ctx.fillRect(0,0,c.width,c.height)
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  const g=new T.Group()
  const height=.300+(b.id%5)*.009+(b.id%3)*.005,width=height*ratio
  const depth=.042+((b.id*37)%13)/13*.034
  const sl=b.slot
  const zj=((b.id%3)-1)*.011
  g.position.set(sl.x,sl.level+.021+height/2,sl.z+zj)
  g.rotation.y=sl.rot
  g.userData={rest:{x:sl.x,y:sl.level+.021+height/2,z:sl.z+zj},rot:sl.rot,id:b.id}
  const binding=new T.Color(b.c)
  function add(m,u,v,z,a,bb,d){const o=box(m,u,v,z,a,bb,d,false);g.add(o);return o}
  add(std(binding,{roughness:.55,envMapIntensity:.5}),0,0,0,width-.008,height-.008,depth)
  const face=new T.Mesh(new T.PlaneGeometry(width,height),std(0xffffff,{map,roughness:.86,envMapIntensity:.14,color:0xe7dfd2}))
  face.position.z=depth/2+.0006;g.add(face)
  const sbShade=new T.Mesh(new T.PlaneGeometry(width+.06,height+.06),new T.MeshBasicMaterial({color:0x0d0603,transparent:true,opacity:.42}))
  sbShade.position.z=-depth/2-.006;g.add(sbShade)
  add(new T.MeshBasicMaterial({color:0x1b120a}),0,-height/2+.004,depth/2+.002,width+.004,.008,.006)
  S.add(g);groups.push(g)
 }
 report(60,3);await paint()
 let count=0
 await Promise.all(LIB.map(async(b,i)=>{await displayBook(b,i);report(60+Math.floor(32*++count/LIB.length),3)}))

 function resize(){
  renderer.setSize(innerWidth,innerHeight)
  renderer.setPixelRatio(Math.min(devicePixelRatio,low?1.35:1.75,Math.sqrt(1600000/innerWidth/innerHeight)))
  cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?76:60;cam.updateProjectionMatrix();dirty=true
 }
 let dirty=true
 resize();addEventListener('resize',resize);host.append(renderer.domElement)
 const ray=new T.Raycaster()
 if(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname))window.__study={cam,groups,plates:plateMeshes,scene:S,renderer,glass,back,T}
 renderer.shadowMap.needsUpdate=true
 return {canvas:renderer.domElement,books:groups,plates:plateMeshes,
 render(p,selected,dt,force){
  let moved=false
  groups.forEach((o)=>{
   const rest=o.userData.rest,rot=o.userData.rot,push=selected===o.userData.id?.14:0
   const tx=rest.x+push*Math.sin(rot),tz=rest.z+push*Math.cos(rot)
   const gx=tx-o.position.x,gz=tz-o.position.z
   if(Math.abs(gx)>.0001||Math.abs(gz)>.0001){moved=true;o.position.x+=gx*Math.min(1,dt*10);o.position.z+=gz*Math.min(1,dt*10)}
  })
  if(!force&&!dirty&&!moved)return false
  cam.position.set(p.x,p.y,p.z);cam.rotation.set(p.pitch,p.yaw,0,'YXZ');renderer.render(S,cam);dirty=false;return true},
 project(x,y,z){let v=new T.Vector3(x,y,z).project(cam);return v.z>1||v.z<0?null:[(1+v.x)*innerWidth/2,(1-v.y)*innerHeight/2]},
 hit(x,y){
  ray.setFromCamera(new T.Vector2(2*x/innerWidth-1,1-2*y/innerHeight),cam)
  let r=ray.intersectObjects(groups,true)[0]
  if(r)return {t:'book',i:r.object.parent.userData.id}
  let q=ray.intersectObjects(plateMeshes,true)[0]
  if(q)return {t:'plate',theme:q.object.userData.plate}
  return ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3())
 }
 }
}

