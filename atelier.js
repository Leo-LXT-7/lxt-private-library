// Ornaments use local geometry plus two CC0 asset sets (see docs/V4.1-ASSETS.md).
export function furnish({T,S,box,rod,oval,std,brass,trim,walnut,ebony,turn,deskShadow,low,atlas,drape,vase}){
 const {PI,sin,cos,exp,sqrt,round}=Math,tau=PI*2
 let n=31
 const rand=()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296)
 const canvas=(w,h,draw)=>{
  const c=document.createElement('canvas');c.width=w;c.height=h
  draw(c.getContext('2d'))
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
 }
 // ---- R01 drapery ---------------------------------------------------------------
 // Velvet panels relaxed from the rail to a tied waist. Pleat depth is derived from
 // the compression ratio between the fabric width and the projected width, so the
 // folds deepen exactly where the panel is gathered and open out toward the floor.
 // Colour is normalised from the greyscale weave so one CC0 texture serves both
 // colourways without washing out the pile.
 const tintMap=(src,hex)=>{
  if(!src)return null
  const w=src.image.width,h=src.image.height
  const c=document.createElement('canvas');c.width=w;c.height=h
  const g=c.getContext('2d');g.drawImage(src.image,0,0)
  const d=g.getImageData(0,0,w,h),p=d.data
  let sum=0
  for(let i=0;i<p.length;i+=4)sum+=.2126*p[i]+.7152*p[i+1]+.0722*p[i+2]
  const mean=Math.max(8,sum/(p.length/4))
  const R=(hex>>16&255)/mean,G=(hex>>8&255)/mean,B=(hex&255)/mean
  for(let i=0;i<p.length;i+=4){
   const l=.2126*p[i]+.7152*p[i+1]+.0722*p[i+2]
   p[i]=Math.min(255,R*l);p[i+1]=Math.min(255,G*l);p[i+2]=Math.min(255,B*l)
  }
  g.putImageData(d,0,0)
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace
  t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;t.repeat.set(2.4,4.6)
  return t
 }
 const DV=drape||{}
 const velvet=new T.MeshPhysicalMaterial({
  side:T.DoubleSide,color:0x203545,map:tintMap(DV.diff,0xdcdcdc),vertexColors:true,
  normalMap:DV.nor||null,normalScale:new T.Vector2(.38,.38),
  roughnessMap:DV.rough||null,roughness:1,metalness:0,
  sheen:.46,sheenColor:new T.Color(0x8099ad),sheenRoughness:.7,
  envMapIntensity:.9
 })
 if(velvet.map)velvet.map.needsUpdate=true
 if(velvet.normalMap){velvet.normalMap.wrapS=velvet.normalMap.wrapT=T.RepeatWrapping;velvet.normalMap.repeat.copy(velvet.map?velvet.map.repeat:new T.Vector2(1,1))}
 if(velvet.roughnessMap){velvet.roughnessMap.wrapS=velvet.roughnessMap.wrapT=T.RepeatWrapping;velvet.roughnessMap.repeat.copy(velvet.map?velvet.map.repeat:new T.Vector2(1,1))}
 // Continuous folded edge, with the weave running along each hanging pleat.
 const rodX=2.864,rodY=3.415
 velvet.name='Drapery'
 const cord=std(0x9f7945,{roughness:.58,metalness:.31})
 const voile=std(0xf6ecd8,{side:T.DoubleSide,transparent:true,opacity:.32,depthWrite:false})
 const V=(...p)=>new T.Vector3(...p)
 for(const sign of [-1,1]){
  const phase=sign<0?.7:3.3
  function cloth(u,v,sheer=false){
   const gather=exp(-((v-.635)**2)/.093)
   const span=(1.19+.038*sign-.69*gather+.08*v**5)+(sheer?.245:0)
   const edge=2.16-.013*v
   const wave=tau*(5.32*u+.076*sin(10*u+phase)+.044*sin(20*u+v*3)+.15*v*sin(6*u+phase)+.11*v**4)
   const puff=((1+cos(wave))*.5)**.68
   const depth=.135+.032*v+.019*sin(8*u+phase)-.081*gather
   const x=rodX+.009+(sheer?.079:0)-depth*puff-.026*sin(PI*v)-.022*v**10
   const y=3.39-3.36*v+(.011*cos(wave)+.008*sin(12*u+phase))*v**12
   return V(x,y,sign*(edge-u*span+.012*sin(16*u+v*4)*v))
  }
  for(const thin of [false,true]){
   const nu=low?78:132,nv=78,geo=new T.PlaneGeometry(1,1,nu,nv)
   const p=geo.attributes.position,colors=[]
   for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
    const u=sign>0?i/nu:1-i/nu,v=j/nv,q=cloth(u,v,thin)
    p.setXYZ(j*(nu+1)+i,q.x,q.y,q.z)
    const k=Math.min(1,.27+5.4*(rodX-q.x))*(.78+.22*sin(PI*v))
    colors.push(k,k,k)
   }
   geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals()
   const mesh=new T.Mesh(geo,thin?voile:velvet)
   mesh.receiveShadow=!thin;S.add(mesh)
  }
  for(const u of [.967,.981]){
   const edge=new T.CatmullRomCurve3(Array.from({length:54},(_,j)=>cloth(u,j/53)))
   S.add(new T.Mesh(new T.TubeGeometry(edge,70,.0025,6,false),cord))
  }
  // Double braided holdback, a turned ferrule and a fan of silk threads.
  const line=(points,r,mat)=>S.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),48,r,7,false),mat))
  for(const dy of [0,.026]){
   const points=Array.from({length:33},(_,j)=>{
    const a=PI*j/32
    return V(2.879-.163*sin(a),1.33-.12*sin(a)+dy,sign*(1.899+.299*cos(a)))
   })
   line(points,.009,cord)
  }
  const z=sign*1.735
  line([V(2.738,1.245,z),V(2.697,1.20,z),V(2.698,1.105,z)],.007,cord)
  turn(cord,[[.043,0],[.034,.075],[.017,.149],[.025,.155],[.026,.166],[.017,.171],[.022,.187],[.016,.203],[.006,.207]],2.698,.905,z)
  for(let i=0;i<8;i++){
   const hoop=new T.Mesh(new T.TorusGeometry(.033,.004,7,20),brass)
   hoop.position.copy(cloth(i/7,0));hoop.position.x=rodX;hoop.position.y=rodY;S.add(hoop)
  }
 }
 // Rail, brackets, rings and turned finials.
 rod(brass,rodX,rodY,0,.017,4.5).rotation.x=PI/2
 for(const z of [-1.62,-.54,.54,1.62])rod(brass,rodX+.055,rodY-.035,z,.012,.115).rotation.x=PI/2
 for(const z of [-2.24,2.24]){
  box(brass,rodX+.09,rodY,z,.11,.075,.045)
  const finial=new T.Mesh(new T.LatheGeometry([[0,0],[.026,.004],[.034,.018],[.031,.038],[.020,.052],[.026,.062],[.030,.074],[.018,.088],[.005,.096],[0,.098]].map(p=>new T.Vector2(p[0],p[1])),24),brass)
  finial.rotation.x=z>0?-PI/2:PI/2
  finial.position.set(rodX,rodY,z+(z>0?.098:-.098))
  finial.castShadow=true;S.add(finial)
 }
 // Raised bindings and embossed bands batched into one draw.
 const spines=[]
 const crops=[[39,11,51,56],[54,16,67,56],[119,16,134,56],[138,20,151,56],[162,13,169,55],[191,12,199,56],[202,11,214,55],[18,75,27,112],[51,71,58,112],[120,79,133,112],[149,73,159,112],[175,71,180,112],[17,185,27,228],[32,182,46,229],[112,182,136,230],[176,184,189,229],[215,183,231,227]]
 for(const sign of [-1,1])for(const x of [-2.46,-.82,.82,2.46]){
  if(sign===1&&x===2.46)continue
  for(const row of [1,2,5,6]){
   let u=-.73
   while(u<.695){
    const w=.039+rand()*.048,h=.212+rand()*.078,y=.738+.335*row
    const z=sign*(2.82-.225-rand()*.022),px=x+u+w/2
    spines.push([px,y+h/2,z,w-.002,h,.07,crops[Math.floor(rand()*crops.length)]])
    u+=w
   }
  }
 }
 // Bake varied atlas UVs into a single static mesh.
 const bind=new T.BoxGeometry(),verts=[],uvs=[],normals=[],colors=[],indices=[]
 for(const [x,y,z,w,h,d,[x0,y0,x1,y1]] of spines){
  const a=bind.attributes,off=verts.length/3
  for(let i=0;i<a.position.count;i++){
   verts.push(x+w*a.position.getX(i),y+h*a.position.getY(i),z+d*a.position.getZ(i))
   normals.push(a.normal.getX(i),a.normal.getY(i),a.normal.getZ(i))
   const u=a.uv.getX(i),v=a.uv.getY(i)
   uvs.push((x0+u*(x1-x0))/480,1-(y1+v*(y0-y1))/480)
   const k=.72+.28*v
   colors.push(k,k,k)
  }
  for(const index of bind.index.array)indices.push(index+off)
 }
 const stacks=new T.BufferGeometry()
 for(const [key,data,dim] of [['position',verts,3],['normal',normals,3],['uv',uvs,2],['color',colors,3]])stacks.setAttribute(key,new T.Float32BufferAttribute(data,dim))
 stacks.setIndex(indices);bind.dispose()
 const books=new T.Mesh(stacks,std(0xf4e3ce,{map:atlas,vertexColors:true,roughness:.72}))
 books.receiveShadow=true;S.add(books)
 // Mantel and clock below the landscape, facing -Z.
 box(walnut,2.46,1.84,2.89,1.65,3.62,.21)
 box(trim,2.46,.97,2.64,1.64,.083,.52)
 box(ebony,2.46,.918,2.65,1.6,.025,.48)
 for(const x of [2.08,2.84])box(trim,x,.485,2.676,.69,.76,.054)
 const cx=2.46,cy=1.225
 box(ebony,cx,1.047,2.57,.51,.071,.209)
 box(brass,cx,1.092,2.57,.454,.019,.188)
 for(const [r,z,m] of [[.184,2.57,ebony],[.158,2.49,brass],[.142,2.48,ebony]])rod(m,cx,cy,z,r,z===2.57?.15:.025).rotation.x=PI/2
 const face=canvas(512,512,g=>{
  g.fillStyle='#efdfbb';g.fillRect(0,0,512,512);g.translate(256,256)
  g.fillStyle='#312417';g.textAlign='center';g.textBaseline='middle';g.font='36px Georgia,serif'
  for(let i=0;i<60;i++){g.fillRect(-2,-240,4,i%5?9:19);if(i%5===0)g.fillText('XII I II III IV V VI VII VIII IX X XI'.split(' ')[i/5],0,-188);g.rotate(tau/60)}
  for(const a of [-.94,1.05]){g.save();g.rotate(a);g.fillRect(-5,-(a<0?122:169),10,190);g.restore()}
 })
 const dial=new T.Mesh(new T.CircleGeometry(.132,48),std(0xffffff,{map:face}))
 dial.position.set(cx,cy,2.465);dial.rotation.y=PI;S.add(dial)
 for(let i=0;i<3;i++)box([trim,ebony,walnut][i],2.99,1.045+i*.068,2.59,.365,.064,.245).rotation.y=i*.11
 // ---- R02 blue-and-white porcelain ------------------------------------------------
 // Kangxi garniture vase (Freer F1980.194), CC0 photogrammetry from the Smithsonian
 // 3D programme, decimated and re-textured to 2048 px offline. The glaze is rebuilt
 // as a clear-coated physical material so the cobalt sits under a wet-looking surface.
 const vx=1.817,vz=-.746,vy=.844
 if(vase){
  const pot=vase.clone()
  pot.rotation.x=-PI/2
  pot.updateMatrixWorld(true)
  const bb=new T.Box3().setFromObject(pot),sz=new T.Vector3();bb.getSize(sz)
  const k=.26/sz.y
  pot.scale.setScalar(k)
  pot.updateMatrixWorld(true)
  const bb2=new T.Box3().setFromObject(pot),ctr=new T.Vector3();bb2.getCenter(ctr)
  pot.position.set(vx-ctr.x,vy-bb2.min.y+.0015,vz-ctr.z)
  pot.traverse(o=>{
   if(!o.isMesh)return
   const src=o.material
   o.material=new T.MeshPhysicalMaterial({
    map:src.map,normalMap:src.normalMap,
    roughness:.12,metalness:0,clearcoat:1,clearcoatRoughness:.04,
    envMapIntensity:1.35,side:T.DoubleSide
   })
   o.castShadow=true;o.receiveShadow=true
  })
  S.add(pot)
 // Two woody stems. The petals are individually curved, tapered surfaces.
 const bark=std(0x422918,{roughness:.87})
 const twigs=[
 [[0,-.045,0],[-.015,.052,.003],[-.074,.126,0],[-.093,.193,-.008],[-.151,.267,.004]],
 [[0,-.045,0],[.014,.042,-.008],[.064,.09,-.022],[.144,.119,-.032]],
 [[-.074,.126,0],[-.127,.136,.02],[-.179,.166,.035]],
 [[-.093,.193,-.008],[-.071,.225,.015],[-.049,.24,.02]],
 [[.064,.09,-.022],[.079,.136,-.014],[.074,.164,-.01]]
 ]
 const base=V(vx,vy+.254,vz)
 for(const [j,line] of twigs.entries()){
  const curve=new T.CatmullRomCurve3(line.map(p=>V(...p).multiplyScalar(.81).add(base)))
  const branch=new T.Mesh(new T.TubeGeometry(curve,16,j<2?.0034:.002,7,false),bark)
  branch.castShadow=true;S.add(branch)
 }
 const pos=[],tint=[],idx=[]
 function bloom(j,scale,spread,lean){
  const root=V(...twigs[j].at(-1)).multiplyScalar(.81).add(base)
  const tilt=new T.Euler(.24+.19*j,0,lean)
  const count=spread<.2?4:9
  for(let i=0;i<count;i++){
   const a=i*2.4+j,off=pos.length/3
   const reach=scale*(.92+.12*sin(i*4+j)),curl=spread*(1-i/count*.82)
   for(let k=0;k<=12;k++)for(let h=0;h<=6;h++){
    const t=k/12,w=h/3-1,r=Math.pow(Math.max(0,sin(PI*t)),.52)
    const width=(.014+.015*t)*r*scale
    const radial=scale*(.002+.012*r+.065*curl*t*t)-width*.44*w*w
    const p=V(width*w,.081*reach*t*(1-curl*.45*t)+.003*w*r,radial)
    p.applyAxisAngle(V(0,1,0),a).applyEuler(tilt).add(root)
    pos.push(...p.toArray())
    tint.push(.56+.44*t,.25+.72*Math.sqrt(t),.23+.66*Math.sqrt(t))
    if(k&&h){const m=off+k*7+h;idx.push(m-8,m-7,m,m-8,m,m-1)}
   }
  }
 }
 bloom(0,1.17,.76,.32);bloom(1,1.07,.92,-.73);bloom(2,.54,.09,.8);bloom(3,.46,.1,-.45);bloom(4,.67,.27,.15)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(tint,3))
 geo.setIndex(idx);geo.computeVertexNormals()
 const petals=new T.Mesh(geo,std(0xe0d6bf,{vertexColors:true,side:T.DoubleSide,roughness:.85,emissive:0x211707}))
 petals.castShadow=true;S.add(petals)

  deskShadow(vx,vz,.19,.18,0)
 }
}








