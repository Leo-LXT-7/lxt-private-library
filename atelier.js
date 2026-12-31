// All ornaments use local geometry. No additional image downloads.
export function furnish({T,S,box,rod,oval,std,brass,trim,walnut,ebony,turn,deskShadow,low,atlas}){
 const {PI,sin,cos,exp}=Math,tau=PI*2
 let n=31
 const rand=()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296)
 const canvas=(w,h,draw)=>{
  const c=document.createElement('canvas');c.width=w;c.height=h
  draw(c.getContext('2d'))
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
 }
 const cloth=std(0x483727,{roughness:.99,side:T.DoubleSide})
 const linen=std(0xfff3d8,{transparent:true,opacity:.36,side:T.DoubleSide,depthWrite:false})
 const piping=std(0xaf8951,{roughness:.72,side:T.DoubleSide})
 rod(brass,2.89,3.42,0,.021,4.43).rotation.x=PI/2
 // Sweep both layers from the rail to a weighted, scalloped hem.
 for(const side of [-1,1]){
  oval(brass,2.89,3.42,side*2.24,.049,.049,.074)
  for(let j=0;j<8;j++)rod(brass,2.89,3.39,side*(1.325+j*.109),.016,.087)
  function panel(mat,start,end,layer,top=0,bottom=1){
   const geo=new T.PlaneGeometry(1,1,Math.ceil(96*(end-start)),32)
   const {position:p,uv}=geo.attributes
   for(let i=0;i<p.count;i++){
    const u=start+uv.getX(i)*(end-start),v=top+(1-uv.getY(i))*(bottom-top)
    const pull=exp(-((v-.625)**2)/.038)
    const a=tau*(u*7+.10*sin(6*u+v*5)+.085*v)
    const w=(.81-.415*pull+.075*v)*(layer===1?1.24:1)
    p.setXYZ(i,2.88+layer*.114+cos(a)*(.072-.038*pull)-.046*v,3.38-3.31*v+.014*sin(a)*v,side*(2.115-w*(1-u)))
   }
   geo.computeVertexNormals()
   const mesh=new T.Mesh(geo,mat);mesh.receiveShadow=true;S.add(mesh)
  }
  panel(linen,0,1,1);panel(cloth,0,1,0);panel(piping,.002,.021,-.076);panel(piping,0,1,-.145,.612,.633)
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
 // Cobalt porcelain, with painted branches wrapped around a turned profile.
 const glaze=canvas(768,512,g=>{
  g.fillStyle='#eeeadd';g.fillRect(0,0,768,512);g.strokeStyle=g.fillStyle='#164578'
  for(const y of [19,25,47,375,385,475,489])g.fillRect(0,y,768,5)
  for(let j=0;j<12;j++){
   g.beginPath();g.moveTo(j*64,370);g.quadraticCurveTo(j*64-36,248,j*64+32,112);g.lineWidth=3;g.stroke()
   for(let k=0;k<8;k++){g.beginPath();g.ellipse(j*64+8+cos(k*PI)*15+22*(k/8)**3,349-29*k,6,25,cos(k*PI)*.77,0,tau);g.fill()}
  }
 })
 const vx=1.937,vz=-.435
 turn(std(0xffffff,{map:glaze,roughness:.2}),[[.055,0],[.061,.01],[.087,.122],[.084,.158],[.071,.189],[.038,.222],[.036,.255],[.044,.265],[.032,.265]],vx,.844,vz)
 deskShadow(vx,vz,.255,.25,0)
 const green=std(0x35472a)
 const count=low?38:68
 const bloom=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),std(0xffffff,{roughness:.96}),count*3)
 for(let j=0;j<3;j++){
  const a=j*tau/3,x=vx+.086*cos(a),y=1.23+.04*j,z=vz+.086*sin(a)
  const stem=rod(green,(vx+x)/2,(1.09+y)/2,(vz+z)/2,.004,Math.hypot(.086,y-1.09))
  stem.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(x-vx,y-1.09,z-vz).normalize())
  const leaf=oval(green,x,1.156+j*.027,z,.096,.014,.039);leaf.rotation.set(0,-a,.45)
  for(let i=0;i<count;i++){
   const t=1-2*i/count,r=Math.sqrt(1-t*t),k=i+j*count,sz=(low?.032:.026)*(.84+rand()*.36)
   bloom.setMatrixAt(k,new T.Matrix4().makeScale(sz,sz*.82,sz).setPosition(x+.081*r*cos(i*2.4),y+.073*t,z+.081*r*sin(i*2.4)))
   bloom.setColorAt(k,new T.Color(0xe2ddbf).multiplyScalar(.77+rand()*.27))
  }
 }
 bloom.castShadow=true;bloom.receiveShadow=true;S.add(bloom)
}
