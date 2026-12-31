// Minimal GLB reader for the few static museum scans this study loads.
// Supports: binary glTF 2.0, triangle primitives, POSITION/NORMAL/TEXCOORD_0,
// unindexed or indexed geometry, one material per primitive with base colour,
// normal and metallic-roughness textures. No Draco, no skinning, no animation:
// all extension data is stripped at build time by tools/assets/opt.cjs.
export async function loadGLB(T,url){
 const buf=await (await fetch(url)).arrayBuffer()
 if(buf.byteLength<12||new DataView(buf).getUint32(0,true)!==0x46546c67)throw new Error('not a glb: '+url)
 let off=12,json=null,bin=null
 while(off<buf.byteLength){
  const len=new DataView(buf).getUint32(off,true),type=new DataView(buf).getUint32(off+4,true)
  const body=buf.slice(off+8,off+8+len)
  if(type===0x4e4f534a)json=JSON.parse(new TextDecoder().decode(body))
  else if(type===0x004e4942)bin=body
  off+=8+len
 }
 if(!json)throw new Error('glb json missing')
 const gltf=json
 const images=gltf.images||[],texs=gltf.textures||[],mats=gltf.materials||[]
 const cache=new Map()
 async function texture(i,srgb){
  if(i==null)return null
  if(cache.has(i)){const t=cache.get(i);return t}
  const img=images[texs[i].source]
  let tex=null
  if(img.bufferView!=null){
   const bv=gltf.bufferViews[img.bufferView]
   const blob=new Blob([new Uint8Array(bin,bv.byteOffset||0,bv.byteLength)],{type:img.mimeType||'image/png'})
   const bmp=await createImageBitmap(blob)
   tex=new T.Texture(bmp);tex.needsUpdate=true
   tex.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace
   tex.flipY=false
   tex.anisotropy=4
  }
  cache.set(i,tex)
  return tex
 }
 function primitive(nodes){
  const p=gltf.meshes[nodes.mesh].primitives[0]
  if(!p||p.mode!==undefined&&p.mode!==4)throw new Error('unsupported primitive')
  const acc=k=>gltf.accessors[k]
  const read=k=>{
   const a=acc(k),view=gltf.bufferViews[a.bufferView]
   const comp={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType]
   const n={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type]
   const stride=view.byteStride||n*comp.BYTES_PER_ELEMENT
   const base=(view.byteOffset||0)+(a.byteOffset||0)
   const out=new comp(a.count*n)
   if(stride===n*comp.BYTES_PER_ELEMENT)out.set(new comp(bin,base,a.count*n))
   else for(let i=0;i<a.count;i++)for(let c=0;c<n;c++)out[i*n+c]=new comp(bin,base+i*stride+c*comp.BYTES_PER_ELEMENT,1)[0]
   return out
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(read(p.attributes.POSITION),3))
  if(p.attributes.NORMAL!=null)geo.setAttribute('normal',new T.BufferAttribute(read(p.attributes.NORMAL),3))
  if(p.attributes.TEXCOORD_0!=null)geo.setAttribute('uv',new T.BufferAttribute(read(p.attributes.TEXCOORD_0),2))
  if(p.indices!=null)geo.setIndex(new T.BufferAttribute(read(p.indices),1))
  if(p.attributes.NORMAL==null)geo.computeVertexNormals()
  return {geo,mat:p.material}
 }
 const built=new Map()
 async function material(i){
  if(i==null)return defaultMat
  const key='m'+i
  if(built.has(key))return built.get(key)
  const m=mats[i]||{},pbr=m.pbrMetallicRoughness||{}
  const base=await texture(pbr.baseColorTexture?.index??(m.baseColorTexture?.index),true)
  const nr=await texture(m.normalTexture?.index,false)
  const mat=new T.MeshStandardMaterial({
   map:base,normalMap:nr,color:0xffffff,
   roughness:pbr.roughnessFactor??.5,metalness:pbr.metallicFactor??0,
   envMapIntensity:.9
  })
  mat.side=T.FrontSide
  built.set(key,mat)
  return mat
 }
 const defaultMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.6})
 const root=new T.Group()
 async function addNode(i,parent){
  const n=gltf.nodes[i]
  const g=new T.Group()
  if(n.matrix)g.matrix.fromArray(n.matrix)
  else{
   if(n.translation)g.position.fromArray(n.translation)
   if(n.rotation)g.quaternion.fromArray(n.rotation)
   if(n.scale)g.scale.fromArray(n.scale)
  }
  parent.add(g)
  if(n.mesh!=null&&gltf.meshes[n.mesh].primitives[0]){
   const {geo,mat}=primitive(n)
   const mesh=new T.Mesh(geo,await material(mat))
   mesh.castShadow=true;mesh.receiveShadow=true
   g.add(mesh)
  }
  for(const c of n.children||[])await addNode(c,g)
 }
 for(const n of gltf.scenes[gltf.scene??0].nodes)await addNode(n,root)
 return root
}

