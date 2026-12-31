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
  color:0xffffff,map:tintMap(DV.diff,DV.tint||0x535744),vertexColors:true,
  normalMap:DV.nor||null,normalScale:new T.Vector2(DV.norm||1.1,DV.norm||1.1),
  roughnessMap:DV.rough||null,roughness:1,metalness:0,
  sheen:DV.sheen??1,sheenColor:new T.Color(DV.sheenColor||0xa9ad96),sheenRoughness:DV.sheenRough??.55,
  envMapIntensity:.9
 })
 if(velvet.map)velvet.map.needsUpdate=true
 if(velvet.normalMap){velvet.normalMap.wrapS=velvet.normalMap.wrapT=T.RepeatWrapping;velvet.normalMap.repeat.copy(velvet.map?velvet.map.repeat:new T.Vector2(1,1))}
 if(velvet.roughnessMap){velvet.roughnessMap.wrapS=velvet.roughnessMap.wrapT=T.RepeatWrapping;velvet.roughnessMap.repeat.copy(velvet.map?velvet.map.repeat:new T.Vector2(1,1))}
 const lining=new T.MeshStandardMaterial({map:tintMap(DV.diff,0xd8cbae),normalMap:DV.nor||null,normalScale:new T.Vector2(.5,.5),roughness:.92,metalness:0,envMapIntensity:.45,side:T.DoubleSide})
 if(lining.normalMap){lining.normalMap.wrapS=lining.normalMap.wrapT=T.RepeatWrapping;lining.normalMap.repeat.set(2.4,4.6)}
 const rimMat=new T.MeshPhysicalMaterial({color:0x8f947e,roughness:.85,metalness:0,sheen:.6,sheenColor:new T.Color(0xa9ad96),envMapIntensity:.6})
 const rodX=2.886,rodY=3.415,zEdge=2.115,top=3.352,foot=.018,H=top-foot
 // One panel: u runs from the wall edge inward, v from the rail to the hem.
 const mkS=(side,seed,cfg)=>{
  const {W,tieV}=cfg
  return (u,v)=>{
   const gather=1-.46*exp(-((v-tieV)**2)/(2*.075**2))
   const proj=(.47+.30*v)*gather
   const folds=5.6-1.5*v+.30*sin(v*4.1+seed)
   const lam=proj/folds,kap=W/proj
   let amp=(lam/PI)*sqrt(Math.max(0,kap-1))
   amp*=1.10+.22*exp(-((v-tieV)**2)/.02)
   amp*=.86+.14*sin(u*9.3+v*5.1+seed*3)
   const th=tau*folds*u+.9*sin(u*6.7+seed*2.1)+.45*sin(v*7.3+seed*1.7)
   const lobe=Math.pow(.5+.5*cos(th),.72)
   const x=rodX-.030-amp*lobe-.052*v*v
   const y=top-v*H+.005*sin(u*4.3+seed)+.004*sin(u*11.7+seed*2)
   const z=side*(zEdge-proj*u)+side*.014*sin(v*3.1+u*1.9+seed)*v
   return [x,y,z,lobe]
  }
 }
 const panel=(side,seed,cfg)=>{
  const {nu,nv,tieV}=cfg
  const S3=mkS(side,seed,cfg)
  const nx=nu+1,ny=nv+1
  const pos=new Float32Array(nx*ny*3),bk=new Float32Array(nx*ny*3),nor=new Float32Array(nx*ny*3),uv=new Float32Array(nx*ny*2),clr=new Float32Array(nx*ny*3)
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
   const u=i/nu,v=j/nv,k=j*nx+i
   const p=S3(u,v)
   pos[k*3]=p[0];pos[k*3+1]=p[1];pos[k*3+2]=p[2]
   uv[k*2]=u;uv[k*2+1]=1-v
   const shade=(.70+.30*p[3])*(1-.10*v)
   clr[k*3]=shade;clr[k*3+1]=shade;clr[k*3+2]=shade
  }
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
   const u=i/nu,v=j/nv,k=j*nx+i,du=.5/nu,dv=.5/nv
   const a=S3(Math.max(0,u-du),v),b=S3(Math.min(1,u+du),v)
   const c=S3(u,Math.max(0,v-dv)),d=S3(u,Math.min(1,v+dv))
   const tx=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],ty=[d[0]-c[0],d[1]-c[1],d[2]-c[2]]
   let n0=[tx[1]*ty[2]-tx[2]*ty[1],tx[2]*ty[0]-tx[0]*ty[2],tx[0]*ty[1]-tx[1]*ty[0]]
   const len=Math.hypot(n0[0],n0[1],n0[2])||1
   n0[0]/=len;n0[1]/=len;n0[2]/=len
   nor[k*3]=n0[0];nor[k*3+1]=n0[1];nor[k*3+2]=n0[2]
   const t=.010+.009*Math.max(0,(v-.82))/.18
   bk[k*3]=pos[k*3]-n0[0]*t;bk[k*3+1]=pos[k*3+1]-n0[1]*t;bk[k*3+2]=pos[k*3+2]-n0[2]*t
  }
  const idx=[],bidx=[]
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){
   const a=j*nx+i,b=a+1,c=a+nx+1,d=a+nx
   idx.push(a,b,c,a,c,d)
   bidx.push(a,c,b,a,d,c)
  }
  const front=new T.BufferGeometry()
  front.setAttribute('position',new T.BufferAttribute(pos,3))
  front.setAttribute('normal',new T.BufferAttribute(nor,3))
  front.setAttribute('uv',new T.BufferAttribute(uv,2))
  front.setAttribute('color',new T.BufferAttribute(clr,3))
  front.setAttribute('color',new T.BufferAttribute(clr,3))
  front.setIndex(idx)
  const back=new T.BufferGeometry()
  const bnorm=new Float32Array(nor.length)
  for(let i=0;i<nor.length;i++)bnorm[i]=-nor[i]
  back.setAttribute('position',new T.BufferAttribute(bk,3))
  back.setAttribute('normal',new T.BufferAttribute(bnorm,3))
  back.setAttribute('uv',new T.BufferAttribute(uv,2))
  back.setIndex(bidx)
  // hem, sides and head: a rim closes the silhouette so the edge never reads as paper
  const rp=[],ri=[],loop=[]
  for(let i=0;i<nx;i++)loop.push(i)
  for(let j=1;j<ny;j++)loop.push(j*nx+nx-1)
  for(let i=nx-2;i>=0;i--)loop.push((ny-1)*nx+i)
  for(let j=ny-2;j>=1;j--)loop.push(j*nx)
  for(let t=0;t<loop.length;t++){
   const k=loop[t],k2=loop[(t+1)%loop.length],base=rp.length/3
   rp.push(pos[k*3],pos[k*3+1],pos[k*3+2],pos[k2*3],pos[k2*3+1],pos[k2*3+2])
   rp.push(bk[k*3],bk[k*3+1],bk[k*3+2],bk[k2*3],bk[k2*3+1],bk[k2*3+2])
   ri.push(base,base+1,base+2,base+2,base+1,base+3)
  }
  const rim=new T.BufferGeometry()
  rim.setAttribute('position',new T.Float32BufferAttribute(rp,3))
  rim.setIndex(ri);rim.computeVertexNormals()
  const mf=new T.Mesh(front,velvet),mb=new T.Mesh(back,lining),mr=new T.Mesh(rim,rimMat)
  for(const m of [mf,mb,mr]){m.castShadow=true;m.receiveShadow=true;S.add(m)}
 }
 const CFGS={'-1':{W:1.10,tieV:.664,seed:5.3,nu:low?44:76,nv:low?30:46},'1':{W:1.14,tieV:.688,seed:1.7,nu:low?44:76,nv:low?30:46}}
 for(const side of [-1,1])panel(side,CFGS[String(side)].seed,CFGS[String(side)])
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
 {const g=new T.TorusGeometry(.028,.0048,8,24),rings=new T.InstancedMesh(g,brass,16)
  let i=0
  for(const side of [-1,1])for(let j=0;j<8;j++)
   rings.setMatrixAt(i++,new T.Matrix4().makeTranslation(rodX,rodY+.004,side*(1.34+j*.108)))
  rings.castShadow=true;S.add(rings)}
 // Passementerie: a braid band cinching the gathered waist plus a hanging tassel.
 const braid=velvet.clone();braid.vertexColors=false
 for(const side of [-1,1]){
  const cfg=CFGS[String(side)],S3=mkS(side,cfg.seed,cfg)
  const ty=top-cfg.tieV*H
  const N=30,front=[]
  for(let i=0;i<=N;i++)front.push(S3(i/N,cfg.tieV))
  let maxx=-9
  for(const p of front)maxx=Math.max(maxx,p[0])
  const path=[]
  for(const p of front)path.push([p[0]-.013,p[2]])
  for(let i=N;i>=1;i--)path.push([maxx+.026,front[i][2]])
  // flat ribbon band: top and bottom rails swept along the closed path
  const bp=[],bi=[],half=.021
  for(let k=0;k<path.length;k++){
   bp.push(path[k][0],ty+half,path[k][1],path[k][0],ty-half,path[k][1])
  }
  for(let k=0;k<path.length;k++){
   const a=k*2,b=((k+1)%path.length)*2
   bi.push(a,b,b+1,a,b+1,a+1)
  }
  const band=new T.BufferGeometry()
  band.setAttribute('position',new T.Float32BufferAttribute(bp,3))
  band.setIndex(bi);band.computeVertexNormals()
  const bm=new T.Mesh(band,braid);bm.castShadow=true;bm.receiveShadow=true;S.add(bm)
  // a small brass clasp sits at the front of the sash
  let mi=0
  for(let i=1;i<front.length;i++)if(front[i][0]<front[mi][0])mi=i
  const hx=front[mi][0]-.026,hz=front[mi][2]
  const clasp=new T.Mesh(new T.TorusGeometry(.016,.0038,8,20),brass)
  clasp.position.set(hx,ty,hz);clasp.rotation.y=PI/2;clasp.castShadow=true;S.add(clasp)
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
 const vx=1.937,vz=-.432,vy=.844
 if(vase){
  const pot=vase.clone()
  pot.rotation.x=-PI/2
  pot.updateMatrixWorld(true)
  const bb=new T.Box3().setFromObject(pot),sz=new T.Vector3();bb.getSize(sz)
  const k=.242/sz.y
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
 }
 deskShadow(vx,vz,.128,.132,0)
}








