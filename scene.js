import {file,frame} from './jackets.js'
import * as T from './three.js'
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
 const trim=material(0x482516),ebony=material(0x25130c),gold=material(0xc18a43,null,50),cream=material(0xead5ac),leather=material(0x79341c,null,35),black=material(0x1b110b)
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
 part(gold,a*.103,.51,.338,.035,.036,.04)
 }
 for(let y of [.1,.71,3.44,3.57])part(wood,0,y,.22,1.65,.087,.28)
 part(gold,0,3.32,.377,.65,.04,.09);part(gold,0,3.37,.3,.035,.14,.18)
 }
 for(let i of [-2.46,-.82,.82,2.46]){bay(i,-2.82,0);bay(i,2.82,Math.PI)}
 for(let z of [-1.65,0,1.65])bay(-3.21,z,Math.PI/2)
 for(let x of [-2.46,.82,2.46])glow(x,3.14,-2.34,.62,2.6,0xffeed8)
 glow(0,2.45,.5,.4,6.5,0xfff1dc)
 function painting(x,y,z,dir){
 for(let [m,j,w,h] of [[black,0,1.57,1.14],[gold,1,1.5,1.08],[trim,2,1.43,1],[gold,3,1.38,.95],[art,4,1.32,.89]])box(m,x,y,z+j*.024*dir,w,h,.05)
 }
 painting(.82,2.26,-2.48,1);painting(-.82,2.1,2.48,-1)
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
 let lx=1.76,brass=material(0x8a6836,null,45)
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
 // Face-out display, two wooden ledges with brass inlay
 const books=[],restZ=-2.543
 let dirty=true
 for(const y of [1.39,1.725]){
  box(wood,-.82,y,-2.535,1.47,.041,.179,false)
  box(gold,-.82,y,-2.444,1.43,.004,.003,false)
 }
 async function displayBook(i){
  const img=new Image()
  img.src=file(i)
  await img.decode()
  const c=document.createElement('canvas')
  const ratio=[2/3,2/3,2/3,2/3,2/3,.665,.702,.729,.615,.659][i]
  c.height=720;c.width=Math.round(720*ratio)
  const ctx=c.getContext('2d')
  const [x,y,w,h]=frame(i),W=img.naturalWidth,H=img.naturalHeight
  if(i<5)ctx.drawImage(img,0,0,c.width,c.height)
  else ctx.drawImage(img,x*W,y*H,w*W,h*H,0,0,c.width,c.height)
  const shade=ctx.createLinearGradient(0,0,c.width,0)
  for(const [stop,color] of [[0,'#1a0d0566'],[.016,'#fff7dd36'],[.037,'#190b0540'],[.052,'#0000'],[.985,'#0000'],[1,'#24120342']])shade.addColorStop(stop,color)
  ctx.fillStyle=shade;ctx.fillRect(0,0,c.width,c.height)
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const g=new T.Group(),height=.286,width=height*ratio,d=[.05,.068,.038,.041,.048,.027,.034,.023,.03,.039][i]
  g.position.set(-1.34+i%5*.26,(i<5?1.725:1.39)+.021+height/2,restZ)
  const binding=material([0x17443d,0x75201a,0x30344a,0x455035,0x684153,0x50402e,0x263f54,0x5c3025,0x426154,0x753528][i])
  function add(m,u,v,z,a,b,depth){g.add(box(m,u,v,z,a,b,depth,false))}
  add(cream,0,0,0,width-.009,height-.009,d-.006)
  for(const side of [-1,1])add(binding,0,0,side*(d/2-.002),width,height,.004)
  add(binding,-width/2+.002,0,0,.004,height,d)
  const face=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map,color:0xfff6e8}))
  face.position.z=d/2+.0006;g.add(face);S.add(g);books[i]=g
 }
 await Promise.all(Array.from({length:10},(_,i)=>displayBook(i)))
 function resize(){
 renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,low?1.2:1.5,Math.sqrt(1120000/innerWidth/innerHeight)))
 cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?75:62;cam.updateProjectionMatrix();dirty=true
 }
 resize();addEventListener('resize',resize);host.append(renderer.domElement)
 const ray=new T.Raycaster()
 return {canvas:renderer.domElement,books,
 render(p,selected,dt,force){
 let moved=false
 books.forEach((o,i)=>{
  const target=restZ+(selected===i?.13:0),gap=target-o.position.z
  if(Math.abs(gap)>.0001){moved=true;o.position.z+=gap*Math.min(1,dt*10)}
 })
 if(!force&&!dirty&&!moved)return false
 cam.position.set(p.x,p.y,p.z);cam.rotation.set(p.pitch,p.yaw,0,'YXZ');renderer.render(S,cam);dirty=false;return true},
 project(x,y,z){let v=new T.Vector3(x,y,z).project(cam);return v.z>1||v.z<0?null:[(1+v.x)*innerWidth/2,(1-v.y)*innerHeight/2]},
 hit(x,y){ray.setFromCamera(new T.Vector2(2*x/innerWidth-1,1-2*y/innerHeight),cam);let r=ray.intersectObjects(books,true)[0];if(r)return books.indexOf(r.object.parent);return ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3())}
 }
}
