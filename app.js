import {jacket,label as coverLabel,source} from './jackets.js'
const el=id=>document.getElementById(id),on=(id,f)=>el(id).onclick=f
const volumes=[
['理想国','柏拉图','PHILOSOPHY','#20453b','走出洞穴之后','如果有一天，我发现自己在墙上看了几十年的影子，第一件事会是什么？','我想我大概会先闭上眼睛。刚走到洞外，光线刺得人睁不开眼，而影子至少是熟悉的。','每次换一个方向，我都会想起这段路。最难的几步，往往是已经知道旧答案有问题，却还看不清新事物的时候。','留给下次阅读的问题：走出洞穴的人，怎样才能和仍在里面的朋友说话？'],
['悲惨世界','维克多·雨果','LITERATURE','#78362a','那一对银烛台','我最想留在书房里的物件，是主教送给冉阿让的那一对银烛台。','他偷走银器，被警察送回来。主教替他解围之后，居然又把那一对烛台交到了他手上。','我常想，如果故事只写到主教没有追究，冉阿让会不会仍然把这次经历当成一次侥幸？多给的那一对烛台，让这场相遇在他往后的日子里有了重量。','重新开始，有时需要另一个人先相信你一次。'],
['私人札记','LXT','NOTEBOOK','#34364a','第一间房','一开始，我只是想给自己喜欢的几本书找个地方。','在一张很长的网页上，哲学、小说和我的笔记可以并排放着。可我还想记住读书时的光，窗边的椅子，以及走到书架前忽然改变主意、拿起另一本书的那个瞬间。','于是有了这间书房。窗户朝着树，桌上摊着一本还没写完的笔记。','先让第一位来访的朋友，找到一本他想翻开的书。']]
const modal=el('modal'),page=el('page'),start={x:-.66,y:1.58,z:2.10,yaw:-.22,pitch:-.113},seat={x:1.86,y:1.19,z:1.29,yaw:.55,pitch:-.09},near={x:-.82,y:1.72,z:-1.54,yaw:0,pitch:0}
let p={...start},scene,active=false,seated=false,previous,focus=-1,keys={},joy=[0,0],anim=null,dirty=true,mode='',last=0,timer,loading=false,drag
function say(t){el('status').textContent=t;clearTimeout(timer);timer=setTimeout(()=>el('status').textContent='',3000)}
function show(html,m){request++;keys={};joy=[0,0];mode=m;modal.className=m;page.innerHTML=html;if(!modal.open)modal.showModal();modal.scrollTop=0;el('close').focus({preventScroll:true})}
function close(){request++;modal.close();focus=-1;mode='';dirty=true}
on('close',close);modal.oncancel=e=>{e.preventDefault();close()};modal.onclick=e=>{if(e.target===modal){let r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}}
const books=[
 ['理想国','柏拉图','The Republic','#20453b','英译本 · Benjamin Jowett','10 卷及导言'],
 ['悲惨世界','维克多·雨果','Les Misérables','#78362a','英译本 · Isabel F. Hapgood','5 部 · 365 章及序言'],
 ['沉思录','马可·奥勒留','Meditations','#34364a','英译本','12 卷及附录'],
 ['瓦尔登湖','亨利·戴维·梭罗','Walden','#455035','英文原著','18 章'],
 ['傲慢与偏见','简·奥斯汀','Pride and Prejudice','#684153','英文原著','61 章'],
 ['论语','孔子弟子及再传弟子辑','The Analects','#50402e','中文原典','20 篇'],
 ['孟子','孟子及其弟子','Mencius','#263f54','中文原典','14 篇'],
 ['大学','曾子（传）','The Great Learning','#5c3025','中文原典','全篇'],
 ['中庸','子思（传）','The Doctrine of the Mean','#426154','中文原典','全篇'],
 ['诗经','佚名','The Book of Songs','#753528','中文原典','305 首']
]
let request=0,scale=+get('size')||20
function get(k){try{return localStorage.getItem('lxt-books-'+k)}catch{}}
function set(k,v){try{localStorage.setItem('lxt-books-'+k,v)}catch{}}
function mark(i){try{return JSON.parse(get(i))||null}catch{return null}}
const safe=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function catalog(){
 if(anim)return
 focus=-1;dirty=true
 let rows=[5,6,7,8,9,0,1,2,3,4].map(i=>{
 const [t,a,en,c,v,n]=books[i],m=mark(i)
 return '<button class="row" data-i="'+i+'">'+jacket(i)+'<span><span class="title">'+t+'</span><span class="by">'+a+'</span><span class="note">'+v.split(' · ')[0]+'　·　'+n+'</span>'+(m?'<span class="bookmark">续读 · '+safe(m.title)+'</span>':'')+'</span></button>'
 })
 show('<small>THE COLLECTION</small><h2>藏书目录</h2><p class="note">十本藏书　·　阅读进度保存在当前浏览器</p><div class="library">'+rows.join('')+'</div><button id="private">LXT 私人札记</button>','list')
 page.querySelectorAll('.row').forEach(b=>b.onclick=()=>select(+b.dataset.i))
 on('private',()=>notes(2))
}
function select(i){
 focus=i;dirty=true
 let [t,a,en,c,v,n]=books[i],m=mark(i)
 show('<small>'+en.toUpperCase()+'</small><button id="inspect" class="volume" aria-label="放大封面">'+jacket(i,coverLabel[i])+'</button><h2>'+t+'</h2><div class="author">'+a+'</div>'+([0,5,7,8].includes(i)?'<div class="caption">封面选自 '+coverLabel[i]+'</div>':'')+'<p class="edition">'+v+'<br>'+n+'</p>'+(m?'<div class="resume">上次读到　'+safe(m.title)+'</div>':'')+'<div class="actions"><button class="primary" id="read">'+(m?'继续阅读':active&&!seated?'坐下阅读':'开始阅读')+'</button><button id="contents">篇章目录</button>'+(i<2?'<button id="note">札记</button>':'')+'</div><div class="actions"><button id="list">全部藏书</button><button id="source">版本来源</button></div>','intro')
 on('inspect',()=>{
  show('<small>BOOK COVER</small><h2>'+t+'</h2>'+jacket(i,coverLabel[i])+source(i)+'<div class="actions"><button id="back">返回本书</button></div>','enlarged')
  on('back',()=>select(i))
 })
 on('list',catalog);on('contents',()=>contents(i));on('read',()=>begin(i,m?.j??([0,2].includes(i)?1:0),m?.ratio||0))
 if(i<2)on('note',()=>notes(i))
 on('source',async()=>{
  let k=request
  try{
   let meta=(await data('index'))[i];if(k!==request)return
   show('<small>EDITION</small><h2>'+t+'</h2><p>'+a+'　·　'+v+'</p><p>'+(i<5?'公版英文文本，取自 GitHub 上的 GITenberg。保留正文，重排段落及目录。'+['导言可从目录打开。','按五部分卷，含序言。','导言与附录可从目录打开。','收录《瓦尔登湖》本篇，不含合订的另一篇文章。',''][i]:'古籍原文取自 GujiLab 的 chinese-classical-corpus，结构化数据以 CC0 1.0 发布，上游为 chinese-poetry。保留所收字形和标点。')+'</p><a href="'+meta.url+'" target="_blank" rel="noopener">查看 GitHub 原文件</a>'+source(i)+'<div class="actions"><button id="back">返回本书</button></div>','source')
   on('back',()=>select(i))
  }catch{if(k===request)error(i)}
 })
}
function notes(i){let [t,a,en,c,h,...paras]=volumes[i]
 show('<small>READING NOTES</small><h2>'+h+'</h2><div class="note">《'+t+'》　·　示例札记</div><div class="reading">'+paras.map(t=>'<p>'+t+'</p>').join('')+'</div><div class="actions"><button class="primary" id="back">'+(i===2?'藏书目录':'返回本书')+'</button><button id="done">合上</button></div>','read')
 on('back',()=>i===2?catalog():select(i));on('done',close)
}
const cache=new Map()
async function data(k){if(cache.has(k))return cache.get(k);let r=await fetch('./books/'+k+'.json');if(!r.ok)throw Error();let d=await r.json();cache.set(k,d);return d}
function error(i){show('<h2>暂时无法加载正文</h2><button id="back">返回本书重试</button>','error');on('back',()=>select(i))}
const label=(i,entry)=>(i===1?'第'+(entry[1]+1)+'部 · ':'')+entry[0].replaceAll('--',' — ')
async function contents(i){
 let k=request
 try{
 let entries=await data(i);if(k!==request)return
 let last=mark(i)
 show('<small>CONTENTS</small><h2>'+books[i][0]+'</h2><div class="search"><button id="back">返回本书</button><input type="search" placeholder="查找篇名或序号" aria-label="查找篇名或序号"></div><div id="chapters"></div>','toc')
 on('back',()=>select(i))
 const input=page.querySelector('input')
 function filter(){
 const q=input.value.trim().toLowerCase()
 el('chapters').innerHTML=entries.map((entry,j)=>{let t=label(i,entry)
 if(q&&!t.toLowerCase().includes(q)&&String(j+1)!==q)return ''
 return '<button data-j="'+j+'" class="'+(last?.j===j?'current':'')+'"><span>'+(j+1)+'</span>'+safe(t)+'</button>'}).join('')||'<p>未找到该篇章</p>'
 }
 filter();input.oninput=filter
 el('chapters').onclick=e=>{let b=e.target.closest('button');if(b)begin(i,+b.dataset.j,0)}
 if(last)page.querySelector('.current')?.scrollIntoView({block:'center'})
 }catch{if(k===request)error(i)}
}
function begin(i,j,ratio=0){
 if(active&&!seated){modal.close();sit(true,()=>read(i,j,ratio))}else read(i,j,ratio)
}
async function read(i,j,ratio=0){
 show('<p>正在翻开《'+books[i][0]+'》…</p>','loading')
 let k=request
 try{
 let entries=await data(i),entry=entries[j],text=(await data(i+'-'+entry[1]))[j]
 if(k!==request)return
 if(!text)throw Error()
 let t=label(i,entry),n=entries.length
 show('<div class="rbar"><button id="back">'+books[i][0]+'</button><button id="contents">目录</button><button id="minus" aria-label="减小字号">A−</button><button id="plus" aria-label="增大字号">A+</button></div><article id="paper" tabindex="0" lang="'+(i<5?'en':'zh-CN')+'"><h2>'+safe(t)+'</h2>'+text.split(i<5?/\n\n+/:/\n+/).map(p=>'<p>'+safe(p)+'</p>').join('')+'<button id="end">'+(j+1<n?'读下一篇':'返回藏书目录')+'</button></article><div class="rbar foot"><button id="prev" '+(!j?'disabled':'')+'>上一篇</button><span>'+(j+1)+' / '+n+'</span><button id="next" '+(j+1===n?'disabled':'')+'>下一篇</button><button id="done">合上</button></div>','reader')
 let paper=el('paper')
 const fraction=()=>paper.scrollTop/Math.max(1,paper.scrollHeight-paper.clientHeight)
 function save(){if(mode==='reader'&&paper.isConnected){set(i,JSON.stringify({j,ratio:fraction(),title:t}))}}
 function size(d,r=fraction()){scale=clamp(scale+d,16,30);paper.style.fontSize=scale+'px';set('size',scale);paper.scrollTop=r*(paper.scrollHeight-paper.clientHeight);save()}
 size(0,ratio);paper.onscroll=save;paper.focus({preventScroll:true})
 on('plus',()=>size(2));on('minus',()=>size(-2));on('back',()=>select(i));on('contents',()=>contents(i))
 on('prev',()=>read(i,j-1));on('next',()=>read(i,j+1));on('done',close);on('end',()=>j+1<n?read(i,j+1):catalog())
 }catch{if(k===request)error(i)}
}
function guide(){if(anim)return;show('<small>VISITOR GUIDE</small><h2>漫游指南</h2><p>拖动画面环顾四周。点击地面向前走，手机也可以拖动左下角摇杆。</p><p>电脑使用 W A S D 移动，方向键转头。按 E 靠近书架或查看藏书，按空格坐下或起身。</p><p>点击书架上的封面选书，也可从藏书目录选书。按 Esc 关闭阅读或返回入口。</p><div class="actions"><button class="primary" id="ok">知道了</button></div>','help');on('ok',close)}
on('guide',guide);on('help',guide);on('catalog',catalog)
if(!document.fullscreenEnabled)el('full').style.display='none'
on('full',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{say('当前浏览器未允许全屏')}})
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
function clear(x,z){return x>=-2.57&&x<=3&&z>=-2.1&&z<=2.12&&!(x>-.39&&x<2.36&&z>-1.12&&z<.4)&&!(x>1.03&&x<2.69&&z>.55&&z<2.13)}
function slide(dx,dz){if(clear(p.x+dx,p.z))p.x+=dx;if(clear(p.x,p.z+dz))p.z+=dz;dirty=true}
function go(to,cb,fade=false){
 let from={...p};from.yaw=to.yaw+Math.atan2(Math.sin(p.yaw-to.yaw),Math.cos(p.yaw-to.yaw))
 anim={began:performance.now(),from,to,cb,fade,t:0,d:matchMedia('(prefers-reduced-motion:reduce)').matches?.01:fade?.52:.92}
}
function sit(value,cb){if(!active||anim)return
 if(value&&!seated)previous={...p};seated=value;el('sit').textContent=value?'起身':'坐下';go(value?seat:previous,cb,true)}
on('sit',()=>sit(!seated))
function approach(){if(anim)return;if(seated){seated=false;el('sit').textContent='坐下'}
 const aspect=innerWidth/innerHeight
 const spread=Math.tan((aspect<1?75:62)*Math.PI/360)
 near.z=-2.50+Math.max(.88,.71/(aspect*spread),.51/spread)
 go(near,null,p.x>-.39||p.z< -1.8)}
on('shelf',approach)
const shelfPin=document.createElement('button')
shelfPin.className='pin';shelfPin.textContent='探索书架';shelfPin.onclick=approach
el('markers').append(shelfPin)
function markers(){
 const pt=scene.project(-.82,1.29,-2.44)
 shelfPin.hidden=!!anim||modal.open||Math.hypot(p.x+.82,p.z+2.5)<2.4||!pt||pt[1]<84||pt[1]>innerHeight-84||pt[0]<12||pt[0]>innerWidth-12
 if(!shelfPin.hidden){shelfPin.style.left=clamp(pt[0],53,innerWidth-53)+'px';shelfPin.style.top=pt[1]+'px'}
}
function frame(now){
 if(!active)return
 const delta=Math.max(0,(now-last)/1000),dt=Math.min(.08,delta);last=now
 if(anim){
 let a=anim;a.t=(now-a.began)/1000;let t=clamp(a.t/a.d,0,1),f=a.fade?+(t>=.5):t*t*(3-2*t)
 for(let k in p)p[k]=a.from[k]*(1-f)+a.to[k]*f
 el('room').style.opacity=a.fade?Math.abs(t*2-1):1;dirty=true
 if(t>=1){anim=null;a.cb?.()}
 }else if(!modal.open){
 let u=(keys.KeyD||0)-(keys.KeyA||0)+joy[0],v=(keys.KeyW||0)-(keys.KeyS||0)-joy[1],l=Math.max(1,Math.hypot(u,v))
 let speed=dt*1.65/l,sy=Math.sin(p.yaw),cy=Math.cos(p.yaw)
 if(u||v){if(seated)sit(false);else slide((cy*u-sy*v)*speed,(-sy*u-cy*v)*speed)}
 let y=(keys.ArrowLeft||0)-(keys.ArrowRight||0),x=(keys.ArrowUp||0)-(keys.ArrowDown||0)
 if(y||x){p.yaw+=y*dt*1.5;p.pitch=clamp(p.pitch+x*dt,-1.3,1.3);dirty=true}
 }
 if(scene.render(p,focus,delta,dirty)){markers();dirty=false}
 requestAnimationFrame(frame)
}
function bind(c){
 c.onpointerdown=e=>{if(anim)return;c.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:p.yaw,pitch:p.pitch}}
 c.onpointermove=e=>{if(!drag&&e.pointerType==="mouse")c.style.cursor=typeof scene.hit(e.clientX,e.clientY)==="number"?"pointer":"";if(drag?.id!==e.pointerId||anim)return;let dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(Math.abs(dx)+Math.abs(dy)>5)drag.changed=true
 p.yaw=drag.yaw-dx*.004;p.pitch=clamp(drag.pitch-dy*.004,-1.35,1.35);dirty=true}
 c.onpointercancel=()=>drag=null
 c.onpointerup=e=>{if(drag?.id!==e.pointerId)return;let tap=!drag.changed;drag=null;if(!tap||anim)return
 let h=scene.hit(e.clientX,e.clientY);if(typeof h==='number'){select(h);return}
 if(seated||!h)return
 let dx=h.x-p.x,dz=h.z-p.z,n=Math.ceil(Math.hypot(dx,dz)*20);if(n>400)return
 let q={...p};for(let i=0;i<n;i++){if(!clear(q.x+dx/n,q.z+dz/n))break;q.x+=dx/n;q.z+=dz/n}
 if(Math.hypot(q.x-p.x,q.z-p.z)>.04)go(q)
 }
 c.addEventListener('webglcontextlost',e=>{e.preventDefault();home();say('图形资源已释放，可先从藏书目录阅读。');scene=null;c.remove()})
}
const stick=el('stick')
function moveStick(e){let r=stick.getBoundingClientRect(),x=e.clientX-r.left-52,y=e.clientY-r.top-52,n=Math.max(33,Math.hypot(x,y));joy=[x/n,y/n];stick.firstChild.style.transform='translate('+joy[0]*34+'px,'+joy[1]*34+'px)'}
stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);moveStick(e)}
stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))moveStick(e)}
function reset(){keys={};joy=[0,0];stick.firstChild.style.transform='';drag=null}
stick.onlostpointercapture=reset;window.onblur=reset
function home(){active=false;anim=null;reset();el('landing').hidden=el('guide').hidden=false;el('hud').hidden=true;el('room').style.opacity=1;focus=-1;seated=false;el('sit').textContent='坐下'}
on('home',home)
on('enter',async()=>{
 if(loading)return;loading=true;let b=el('enter'),label=b.innerHTML;b.textContent='正在进入…'
 try{
 if(!scene){scene=await (await import('./scene.js')).build(el('room'));bind(scene.canvas)}
 active=true;p={...start};dirty=true;el('landing').hidden=el('guide').hidden=true;el('hud').hidden=false;b.blur();frame(performance.now())
 }catch(err){console.error(err);home();show('<h2>图形场景未就绪</h2><p>请使用支持 WebGL 的浏览器重新进入。你也可以直接阅读十本藏书。</p><button id="fallback" class="primary">藏书目录</button>','fallback');on('fallback',catalog)}
 finally{loading=false;b.innerHTML=label}
})
window.onkeydown=e=>{
 if(!active||modal.open||anim||e.altKey||e.metaKey||e.ctrlKey)return
 keys[e.code]=1;if(e.repeat)return
 if(e.code==='Escape')home()
 if(e.code==='KeyE'){if(Math.hypot(p.x+.82,p.z+2.5)<1.95)catalog();else approach()}
 if(e.code==='Space'){e.preventDefault();sit(!seated)}
}
window.onkeyup=e=>delete keys[e.code]
