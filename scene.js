import * as T from './three.js'
import {books as LIB, themes} from './library.js'
import {file as jfile} from './jackets.js?v=v2'
const coverSrc=id=>id<10?jfile(id):'covers/'+id+'.webp'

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

export async function build(host){
 const renderer=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance'})
 const S=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.025,30),loader=new T.TextureLoader()
 let [atlas,photo]=await Promise.all(['atlas.png','study.png'].map(x=>loader.loadAsync(x)))
 for(let t of [atlas,photo]){t.colorSpace=T.SRGBColorSpace;t.anisotropy=4}
 renderer.shadowMap.enabled=true
 const low=matchMedia('(max-width:760px)').matches||(navigator.hardwareConcurrency||8)<=4
 renderer.shadowMap.type=low?T.PCFShadowMap:T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
 const material=(color,map=null,shine=14)=>new T.MeshPhongMaterial({color,map,shininess:shine,specular:0x191612})
 function tex(x,y,w,h,src=atlas,lit=false){
 let m=src.clone();m.repeat.set(w,h);m.offset.set(x,1-y-h);m.needsUpdate=true
 return lit?new T.MeshBasicMaterial({map:m}):material(0xffffff,m)
 }
 const wood=tex(.51,.01,.48,.48),shelf=tex(.003,.003,.492,.49),rug=tex(.003,.505,.492,.49),art=tex(.505,.505,.49,.49),windowMat=tex(.831,.005,.16,.50,photo,true)
 const trim=material(0x482516),ebony=material(0x25130c),gold=material(0xc18a43,null,50),brass=material(0x8a6836,null,45),cream=material(0xead5ac),leather=material(0x79341c,null,35),black=material(0x1b110b)
 const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,24,16)
 function shape(g,m,x,y,z,w,h,d,cast=true){let o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(w,h,d);o.castShadow=cast;o.receiveShadow=true;S.add(o);return o}
 function box(...a){return shape(cube,...a)}
 function oval(...a){return shape(ball,...a)}
 function rod(m,x,y,z,r,h){return shape(new T.CylinderGeometry(r,r,h,18),m,x,y,z,1,1,1)}
 S.add(new T.HemisphereLight(0xfffaf3,0xb0a294,1.35))
 let sun=new T.DirectionalLight(0xfff3e1,2.7);sun.position.set(7.4,6.3,1.05);sun.target.position.set(0,1.15,-1.45);S.add(sun,sun.target);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-5,right:5,bottom:-5,top:5,near:.1,far:20});sun.shadow.mapSize.set(low?512:1024,low?512:1024);sun.shadow.bias=-.0002;sun.shadow.normalBias=.009
 function glow(x,y,z,v,d=2.2,color=0xffe2bd){let l=new T.PointLight(color,v,d);l.position.set(x,y,z);S.add(l);return l}
 // floor, coffered ceiling and walls
 box(ebony,0,-.07,0,7,.12,6.2)
 for(let j=0;j<30;j++){let t=wood.clone();t.color.setScalar(.65+.2*Math.sin(j*103));box(t,0,-.02,j*.2-2.9,6.9,.04,.198,false)}
 box(rug,0,.009,0,4.3,.016,3.55,false)
 box(wood,0,3.78,0,7,.16,6.2)
 for(let i=-3;i<=3;i++)box(trim,i,3.64,0,.115,.12,6)
 box(wood,0,1.85,-3.04,7,3.7,.1)
 box(wood,-3.45,1.85,0,.15,3.7,6)
 box(wood,0,1.85,3.04,7,3.7,.1)
 for(let sign of [-1,1]){
 box(wood,3.45,1.85,sign*2.37,.18,3.7,1.44)
 box(wood,3.45,1.85,sign*.88,.15,3.7,.1)
 box(wood,3.39,1.85,sign*1.68,.28,3.7,.15)
 }
 box(wood,3.45,.4,0,.18,.8,3.5);box(wood,3.45,3.53,0,.2,.42,3.6)
 box(windowMat,3.53,2.05,0,.04,2.65,3.45,false)
 for(let j=-3;j<=3;j++)box(trim,3.39,2.06,j*.43,.09,2.57,.045)
 for(let j=0;j<6;j++)box(trim,3.39,.8+j*.51,0,.1,.06,3.4)
 box(cream,3.28,.78,0,.42,.09,3.55)
 const contactMat=new T.MeshBasicMaterial({color:0x150c06,transparent:true,opacity:.28})
 let seed=7
 const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff}
 function shelfVar(){const t=shelf.map.clone()
  t.offset.x=.003+rnd()*.34;t.offset.y=.507+(rnd()-.5)*.015
  t.repeat.x=.492*(.94+rnd()*.12);t.repeat.y=.49*(.94+rnd()*.1)
  t.needsUpdate=true
  return new T.MeshPhongMaterial({map:t,shininess:14,specular:0x191612,color:new T.Color().setScalar(.82+rnd()*.17)})}
 function bay(x,z,rot){
 let c=Math.cos(rot),s=Math.sin(rot)
 function part(m,u,y,v,w,h,d){let o=box(m,x+u*c+v*s,y,z-u*s+v*c,w,h,d);o.rotation.y=rot;return o}
 part(wood,0,1.85,0,1.65,3.7,.32)
 for(let j=0;j<2;j++)part(shelfVar(),0,1.395+j*1.34,.177,1.53,1.35,.035)
 for(let j=0;j<=8;j++){part(wood,0,.72+j*.335,.21,1.61,.041,.14);part(contactMat,0,.72+j*.335-.027,.205,1.6,.006,.132)}
 for(let a of [-1,1]){
 part(trim,a*.798,1.85,.238,.112,3.7,.155)
 part(wood,a*.394,.38,.225,.735,.59,.096)
 part(trim,a*.394,.38,.28,.624,.47,.026)
 part(wood,a*.394,.38,.30,.56,.413,.022)
 }
 for(let y of [.1,.71,3.44,3.57])part(wood,0,y,.22,1.65,.087,.28)
 }
 for(let i of [-2.46,-.82,.82,2.46]){bay(i,-2.82,0);bay(i,2.82,Math.PI)}
 for(let z of [-1.65,0,1.65])bay(-3.21,z,Math.PI/2)
 for(let x of [-2.46,.82,2.46])glow(x,3.14,-2.34,.62,2.6,0xffeed8)
 glow(0,2.45,.5,.4,6.5,0xfff1dc)
 function painting(x,y,z,dir){
 for(let [m,j,w,h] of [[black,0,1.57,1.14],[gold,1,1.5,1.08],[trim,2,1.43,1],[gold,3,1.38,.95],[art,4,1.32,.89]])box(m,x,y,z+j*.024*dir,w,h,.05)
 }
 painting(2.46,2.12,2.46,-1)
 // desk with drawers, blotter, open journal and banker's lamp
 let X=.98,Z=-.37
 box(wood,X,.79,Z,2.32,.108,1.05);box(trim,X,.72,Z,2.24,.055,1);box(wood,X,.63,Z,2.18,.15,.91)
 for(let a of [-1,1]){
 let x=X+a*.83;box(wood,x,.36,Z,.49,.66,.86);box(ebony,x,.08,Z,.53,.12,.92)
 for(let y of [.23,.435,.64]){box(trim,x,y,Z+.441,.444,.184,.052);box(wood,x,y,Z+.47,.38,.138,.018);oval(gold,x,y,Z+.50,.065,.017,.027)}
 }
 box(black,X,.851,Z,.95,.012,.63)
 box(trim,X,.848,Z+.505,2.3,.022,.032)
 const pen=new T.Mesh(new T.CylinderGeometry(.0042,.0085,.16,10),material(0x1b1917,null,70))
 pen.position.set(X+.6,.851,Z+.18);pen.rotation.set(0,.62,Math.PI/2);pen.castShadow=true;S.add(pen)
 for(let a of [-1,1]){box(cream,X+a*.145,.89,Z+.05,.295,.038,.383).rotation.z=a*.105;for(let j=0;j<14;j++)box(trim,X+a*.145,.911,Z-.10+j*.019,.19*(1-j*.03),.001,.0025,false).rotation.z=a*.105}
 let lx=1.76
 oval(brass,lx,.862,Z,.115,.026,.115);rod(brass,lx,1.07,Z,.013,.4);oval(material(0x0b562d,null,80),lx,1.29,Z,.198,.092,.102);glow(lx,1.212,Z+.03,.55,1.25,0xffd9a8)
 box(new T.MeshBasicMaterial({color:0xffeed0}),lx,1.244,Z,.165,.005,.082,false)
 // leather club chair facing bookshelves
 let cx=1.86,cz=1.34
 for(let a of [-1,1]){
 for(let b of [-1,1])rod(ebony,cx+a*.39,.15,cz+b*.34,.06,.27)
 oval(leather,cx+a*.471,.56,cz,.139,.22,.526)
 }
 box(leather,cx,.306,cz,1,.24,.9);oval(leather,cx,.43,cz,.505,.134,.55);oval(leather,cx,.746,cz+.388,.6,.61,.17)
 for(let i=-2;i<=2;i++)for(let j=0;j<3;j++)oval(leather,cx+i*.18,.72+j*.165,cz+.288,.113,.106,.079)
 // themed face-out displays on the seven shelf units
 const groups=[],plateMeshes=[]
 let dirty=true
 for(const s of SHELVES){
  const c=Math.cos(s.rot),sn=Math.sin(s.rot)
  const put=(m,u,y,v,w,h,d)=>{const o=box(m,s.x+u*c+v*sn,y,s.z-u*sn+v*c,w,h,d,false);o.rotation.y=s.rot;return o}
  const set=LIB.filter(b=>b.theme===s.t)
  const step=Math.min(.30,1.42/set.length)
  set.forEach((b,k)=>{
   const u=(k-(set.length-1)/2)*step,v=.30
   b.slot={x:s.x+u*c+v*sn,z:s.z-u*sn+v*c,level:1.725,rot:s.rot}
  })
 }
 // brass plaque with the theme name, set into the top row of each unit
  let plateCanvas=theme=>{
  const c=document.createElement('canvas');c.width=1024;c.height=260
  const x=c.getContext('2d')
  x.fillStyle='#241a12';x.fillRect(0,0,c.width,c.height)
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
  x.fillText(theme.zh, c.width/2, 152)
  x.fillStyle='#b08c55';x.font='400 26px Georgia,serif'
  x.fillText(theme.no+'   ·   '+theme.range, c.width/2, 214)
  return c
 }
 for(const s of SHELVES){
  const theme=themes.find(t=>t.id===s.t)
  const map=new T.CanvasTexture(plateCanvas(theme));map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const c=Math.cos(s.rot),sn=Math.sin(s.rot)
  const m=new T.Mesh(new T.PlaneGeometry(.74,.188),new T.MeshBasicMaterial({map,color:0xf2e6d4}))
  m.position.set(s.x+.40*sn,2.24,s.z+.40*c);m.rotation.y=s.rot
  m.userData={plate:s.t}
  S.add(m);plateMeshes.push(m)
  if(!low)glow(s.x+.1*sn,2.42,s.z+.72*c,.26,1.5,0xffe0b4)
 }
 async function displayBook(b){
  let bmp=null
  try{const r=await fetch(coverSrc(b.id));bmp=await createImageBitmap(await r.blob())}catch{}
  const ratio=bmp?bmp.width/bmp.height:2/3
  const c=document.createElement('canvas')
  c.height=720;c.width=Math.round(720*ratio)
  const ctx=c.getContext('2d')
  if(bmp)ctx.drawImage(bmp,0,0,c.width,c.height)
  else{
   ctx.fillStyle=b.c;ctx.fillRect(0,0,c.width,c.height)
   ctx.fillStyle='#f0e6d2';ctx.font='400 64px "Songti SC",SimSun,serif';ctx.textAlign='center'
   ctx.fillText(b.zh.slice(0,6),c.width/2,c.height/2)
  }
  const shade=ctx.createLinearGradient(0,0,c.width,0)
  for(const [stop,color] of [[0,'#1a0d0566'],[.016,'#fff7dd36'],[.037,'#190b0540'],[.052,'#0000'],[.985,'#0000'],[1,'#24120342']])shade.addColorStop(stop,color)
  ctx.fillStyle=shade;ctx.fillRect(0,0,c.width,c.height)
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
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
  add(material(binding, null, 20),0,0,0,width-.008,height-.008,depth)
  const face=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map,color:0xfff6e8}))
  face.position.z=depth/2+.0006;g.add(face)
  const sbShade=new T.Mesh(new T.PlaneGeometry(width+.06,height+.06),new T.MeshBasicMaterial({color:0x100804,transparent:true,opacity:.42}))
  sbShade.position.z=-depth/2-.006;g.add(sbShade)
  add(new T.MeshBasicMaterial({color:0x1b120a}),0,-height/2+.005,depth/2+.002,width+.004,.010,.006)
  S.add(g);groups.push(g)
 }
 await Promise.all(LIB.map(displayBook))
 function resize(){
 renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,low?1.2:1.5,Math.sqrt(1120000/innerWidth/innerHeight)))
 cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?75:62;cam.updateProjectionMatrix();dirty=true
 }
 resize();addEventListener('resize',resize);host.append(renderer.domElement)
 const ray=new T.Raycaster()
 if(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname))window.__study={cam,groups,plates:plateMeshes,scene:S}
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
