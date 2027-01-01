// Mono field recordings mixed into a single acoustic opening in the wall.
export function soundscape(env){
 let ctx,master,glass,near,pan,active=false,last=-1,action=0
 const buffers=new Map(),tracks=new Map()
 function clip(name){
  if(!buffers.has(name))buffers.set(name,fetch('sounds/'+name+'.mp3').then(r=>{
   if(!r.ok)throw Error(name)
   return r.arrayBuffer()
  }).then(b=>ctx.decodeAudioData(b)).catch(e=>{
   console.warn('Audio unavailable',name,e);buffers.delete(name)
   document.querySelector('#forecast').textContent='部分声音加载失败'
  }))
  return buffers.get(name)
 }
 function loop(name){
  const gain=ctx.createGain();gain.gain.value=0;gain.connect(glass)
  tracks.set(name,gain)
  clip(name).then(buffer=>{
   if(!buffer){tracks.delete(name);return}
   const source=ctx.createBufferSource();source.buffer=buffer;source.loop=true
   source.connect(gain);source.start(0,Math.random()*buffer.duration)
  })
 }
 function resume(){
  if(!ctx)return
  if(!active||document.hidden||env.mute||!env.volume){
   master.gain.setTargetAtTime(0,ctx.currentTime,.04)
   setTimeout(()=>{if(!active||document.hidden||env.mute||!env.volume)ctx.suspend()},260)
  }else ctx.resume().catch(()=>{})
 }
 document.addEventListener('visibilitychange',resume)
 function start(){
  active=true
  if(!ctx&&!env.mute&&env.volume){
   try{
    ctx=new (window.AudioContext||window.webkitAudioContext)()
    master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination)
    pan=ctx.createStereoPanner();pan.connect(master)
    near=ctx.createGain();near.connect(pan)
    glass=ctx.createBiquadFilter();glass.type='lowpass';glass.Q.value=-3;glass.connect(near)
   }catch{ctx=null;document.querySelector('#forecast').textContent='浏览器不支持空间音效';return}
  }
  resume();last=-1
 }
 function mix(p,open,night,view){
  if(!ctx||!active||env.mute||!env.volume||document.hidden)return
  const now=ctx.currentTime
  if(now-last<.07)return
  last=now
  const rain=[0,0,.42,1,0,0][env.weather],wind=env.wind/100,dist=Math.hypot(3.42-p.x,p.z)
  const nature=[1,.62,1,.93,.18,.34,.02][view],quiet=(1-rain*.89)*(env.weather===4?.25:1)
  const levels={
   birds:nature*quiet*(1-night)*.53,crickets:night*quiet*nature*.48,
   wind:(.12+wind*.43+rain*.12),leaves:wind*quiet*nature*.55,
   rain:rain*.93,city:view===6?.56:view===5?.13:0,
   waves:view===4?.82:0,stream:view===2?.33:view===3?.19:0
  }
  for(const [name,v] of Object.entries(levels)){
   if(v>.01&&!tracks.has(name))loop(name)
   tracks.get(name)?.gain.setTargetAtTime(v,now,.62)
  }
  master.gain.setTargetAtTime(env.volume/100,now,.09)
  near.gain.setTargetAtTime((.37+.78*open)/(1+.33*Math.max(0,dist-.84)),now,.17)
  glass.frequency.setTargetAtTime(1050+15900*open*open,now,.15)
  pan.pan.setTargetAtTime(.68*((3.42-p.x)*Math.cos(p.yaw)+p.z*Math.sin(p.yaw))/dist,now,.12)
 }
 async function click(open){
  start()
  if(!ctx||env.mute||!env.volume)return
  const id=++action
  const [b,latch]=await Promise.all([clip(open?'open':'close'),clip('latch')])
  if(id!==action||!b||!active)return
  const s=ctx.createBufferSource();s.buffer=b;s.playbackRate.value=.97+Math.random()*.06
  s.connect(pan);s.start(ctx.currentTime+(open?.13:0))
  if(latch){const l=ctx.createBufferSource(),g=ctx.createGain();l.buffer=latch;g.gain.value=.45;l.connect(g);g.connect(pan);l.start(ctx.currentTime+(open?0:.89))}
 }
 return {start,mix,click,stop(){active=false;resume()}}
}
