import {jacket,label as coverLabel,source} from './jackets.js?v=01c10b'
const el=id=>document.getElementById(id),on=(id,f)=>el(id).onclick=f
const pick=v=>['zh','en'].includes(v)?v:null
const saved=(()=>{try{return localStorage.getItem('lxt-books-lang')}catch{}})()
const L=pick(new URLSearchParams(location.search).get('lang'))||pick(saved)||(/^zh/i.test(navigator.language||'')?'zh':'en')
try{localStorage.setItem('lxt-books-lang',L)}catch{}
const ZH=L==='zh'
document.documentElement.lang=ZH?'zh-CN':'en'
const HOME=ZH?'https://lxt-digital-space.pages.dev/zh/':'https://lxt-digital-space.pages.dev/'
const T=ZH?{
 kicker:'THE PRIVATE STUDY',title:'私人书房',
 lead:'这里放着一些我愿意反复阅读的书。<br>如果你恰好有空，不妨坐一会儿。',
 enter:'推门而入',entering:'正在进入…',docTitle:'私人书房 · LXT Digital Space',
 home:'返回个人主页',reentry:'回到入口',all:'藏书目录',full:'全屏',lang:'EN',
 shelf:'走近书架',sit:'坐下',stand:'起身',
 catalogKicker:'THE COLLECTION',catalog:'藏书目录',catalogNote:'十本藏书　·　阅读进度保存在当前浏览器',private:'LXT 私人札记',
 notesKicker:'READING NOTES',sample:'示例札记',notesLang:'',
 contentsKicker:'CONTENTS',contents:'篇章目录',search:'查找篇名或序号',none:'未找到该篇章',
 editionKicker:'EDITION',edition:'版本来源',back:'返回本书',list:'全部藏书',collection:'返回藏书目录',
 start:'开始阅读',resume:'继续阅读',sitRead:'坐下阅读',shut:'合上',prev:'上一篇',next:'下一篇',toc:'目录',
 opening:t=>'正在翻开《'+t+'》…',fail:'暂时无法加载正文',retry:'返回本书重试',
 coverKicker:'BOOK COVER',enlarge:'放大封面',last:'上次读到',mark:'续读',
 guideTitle:'操作指南',
 guide:['拖动画面环顾四周。点击地面向前走，手机也可以拖动左下角摇杆。','电脑使用 W A S D 移动，方向键转头。按 E 靠近书架或查看藏书，按空格坐下或起身。','点击书架上的封面选书，也可从藏书目录选书。按 Esc 关闭阅读或返回入口。'],
 fullFail:'当前浏览器未允许全屏',glLost:'图形资源已释放，可先从藏书目录阅读。',
 webgl:'图形场景未就绪',webglBody:'请使用支持 WebGL 的浏览器重新进入。你也可以直接阅读十本藏书。',
 src:'公版英文文本取自 GitHub 上的 GITenberg，保留正文，重排段落及目录。',
 srcZh:'古籍原文取自 GujiLab 的 chinese-classical-corpus，结构化数据以 CC0 1.0 发布，上游为 chinese-poetry。保留所收字形和标点。',
 extra:['导言可从目录打开。','按五部分卷，含序言。','导言与附录可从目录打开。','收录《瓦尔登湖》本篇，不含合订的另一篇文章。',''],
 raw:'查看 GitHub 原文件'
}:{
 kicker:'THE PRIVATE STUDY',title:'The Private Study',
 lead:'These are books I keep coming back to.<br>Pull up a chair and stay a while.',
 enter:'Enter the study',entering:'Opening the door…',docTitle:'The Private Study · LXT Digital Space',
 home:'Back to LXT Digital Space',reentry:'Back to the entrance',all:'All books',full:'Fullscreen',lang:'中',
 shelf:'Browse the shelves',sit:'Sit down',stand:'Stand up',
 catalogKicker:'THE COLLECTION',catalog:'All books',catalogNote:'Ten books · progress is saved in this browser',private:'Notes by LXT',
 notesKicker:'READING NOTES',sample:'Sample note',notesLang:'Written in Chinese',
 contentsKicker:'CONTENTS',contents:'Contents',search:'Search chapters',none:'No chapter found',
 editionKicker:'EDITION',edition:'Edition',back:'Back to the book',list:'All books',collection:'Back to the collection',
 start:'Start reading',resume:'Continue reading',sitRead:'Sit down and read',shut:'Close',prev:'Previous',next:'Next',toc:'Contents',
 opening:t=>'Opening '+t+'…',fail:'Could not load the text',retry:'Back to the book',
 coverKicker:'BOOK COVER',enlarge:'Enlarge cover',last:'Last read',mark:'Resume',
 guideTitle:'Controls',
 guide:['Drag to look around. Click the floor to walk forward; on a phone, drag the joystick in the bottom-left corner.','On a desktop, use W A S D to move and the arrow keys to look. Press E to approach the shelf or open the collection, and Space to sit down or stand up.','Click a cover on the shelf to pick a book, or open All books. Press Esc to close the reader or return to the entrance.'],
 fullFail:'Fullscreen is not available in this browser',glLost:'Graphics released — you can still read from All books.',
 webgl:'The 3D room is not available',webglBody:'Try a browser with WebGL, or read the ten books straight from the collection.',
 src:'Public-domain English text from GITenberg, with paragraphs and contents re-set.',
 srcZh:'Classical Chinese text from GujiLab’s chinese-classical-corpus, released as CC0 1.0 via chinese-poetry. Characters and punctuation preserved.',
 extra:['The introduction opens from the contents.','Five parts, with a preface.','The introduction and appendix open from the contents.','This edition contains Walden only, not the paired essay.',''],
 raw:'View the source on GitHub'
}
const books=[
 {zh:'理想国',en:'The Republic',zhBy:'柏拉图',enBy:'Plato',c:'#20453b',ed:{zh:'英文正文 · Benjamin Jowett 译',en:'English text · trans. Benjamin Jowett'},n:{zh:'10 卷及导言',en:'10 books and an introduction'}},
 {zh:'悲惨世界',en:'Les Misérables',zhBy:'维克多·雨果',enBy:'Victor Hugo',c:'#78362a',ed:{zh:'英文正文 · Isabel F. Hapgood 译',en:'English text · trans. Isabel F. Hapgood'},n:{zh:'5 部 · 365 章及序言',en:'5 parts · 365 chapters'}},
 {zh:'沉思录',en:'Meditations',zhBy:'马可·奥勒留',enBy:'Marcus Aurelius',c:'#34364a',ed:{zh:'英文正文 · George Long 译',en:'English text · trans. George Long'},n:{zh:'12 卷及附录',en:'12 books and an appendix'}},
 {zh:'瓦尔登湖',en:'Walden',zhBy:'亨利·戴维·梭罗',enBy:'Henry David Thoreau',c:'#455035',ed:{zh:'英文正文',en:'English text'},n:{zh:'18 章',en:'18 chapters'}},
 {zh:'傲慢与偏见',en:'Pride and Prejudice',zhBy:'简·奥斯汀',enBy:'Jane Austen',c:'#684153',ed:{zh:'英文正文',en:'English text'},n:{zh:'61 章',en:'61 chapters'}},
 {zh:'论语',en:'The Analects',zhBy:'孔子弟子及再传弟子辑',enBy:'Confucius’s disciples',c:'#50402e',ed:{zh:'中文原文',en:'Classical Chinese'},n:{zh:'20 篇',en:'20 books'}},
 {zh:'孟子',en:'Mencius',zhBy:'孟子及其弟子',enBy:'Mencius and his disciples',c:'#263f54',ed:{zh:'中文原文',en:'Classical Chinese'},n:{zh:'14 篇',en:'14 books'}},
 {zh:'大学',en:'The Great Learning',zhBy:'曾子（传）',enBy:'attributed to Zengzi',c:'#5c3025',ed:{zh:'中文原文',en:'Classical Chinese'},n:{zh:'全篇',en:'complete text'}},
 {zh:'中庸',en:'The Doctrine of the Mean',zhBy:'子思（传）',enBy:'attributed to Zisi',c:'#426154',ed:{zh:'中文原文',en:'Classical Chinese'},n:{zh:'全篇',en:'complete text'}},
 {zh:'诗经',en:'The Book of Songs',zhBy:'佚名',enBy:'anonymous',c:'#753528',ed:{zh:'中文原文',en:'Classical Chinese'},n:{zh:'305 首',en:'305 poems'}}
]
const volumes=[
 {zh:'理想国',en:'The Republic',h:'走出洞穴之后',hEn:'After the cave',paras:['如果有一天，我发现自己在墙上看了几十年的影子，第一件事会是什么？','我想我大概会先闭上眼睛。刚走到洞外，光线刺得人睁不开眼，而影子至少是熟悉的。','每次换一个方向，我都会想起这段路。最难的几步，往往是已经知道旧答案有问题，却还看不清新事物的时候。','留给下次阅读的问题：走出洞穴的人，怎样才能和仍在里面的朋友说话？']},
 {zh:'悲惨世界',en:'Les Misérables',h:'那一对银烛台',hEn:'Those two candlesticks',paras:['我最想留在书房里的物件，是主教送给冉阿让的那一对银烛台。','他偷走银器，被警察送回来。主教替他解围之后，居然又把那一对烛台交到了他手上。','我常想，如果故事只写到主教没有追究，冉阿让会不会仍然把这次经历当成一次侥幸？多给的那一对烛台，让这场相遇在他往后的日子里有了重量。','重新开始，有时需要另一个人先相信你一次。']},
 {zh:'私人札记',en:'Notes by LXT',h:'第一间房',hEn:'The first room',paras:['一开始，我只是想给自己喜欢的几本书找个地方。','在一张很长的网页上，哲学、小说和我的笔记可以并排放着。可我还想记住读书时的光，窗边的椅子，以及走到书架前忽然改变主意、拿起另一本书的那个瞬间。','于是有了这间书房。窗户朝着树，桌上摊着一本还没写完的笔记。','先让第一位来访的朋友，找到一本他想翻开的书。']}
]
const modal=el('modal'),page=el('page'),start={x:-.66,y:1.58,z:2.10,yaw:-.22,pitch:-.113},seat={x:1.86,y:1.19,z:1.29,yaw:.55,pitch:-.09},near={x:-.82,y:1.72,z:-1.54,yaw:0,pitch:0}
let p={...start},scene,active=false,seated=false,previous,focus=-1,keys={},joy=[0,0],anim=null,dirty=true,mode='',last=0,timer,loading=false,drag,idle
function say(t){el('status').textContent=t;clearTimeout(timer);timer=setTimeout(()=>el('status').textContent='',3000)}
function show(html,m){request++;keys={};joy=[0,0];mode=m;modal.className=m;page.innerHTML=html;if(!modal.open)modal.showModal();modal.scrollTop=0;el('close').focus({preventScroll:true})}
function close(){request++;modal.close();focus=-1;mode='';dirty=true}
on('close',close);modal.oncancel=e=>{e.preventDefault();close()};modal.onclick=e=>{if(e.target===modal){let r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}}
let request=0,scale=+get('size')||20
function get(k){try{return localStorage.getItem('lxt-books-'+k)}catch{}}
function set(k,v){try{localStorage.setItem('lxt-books-'+k,v)}catch{}}
function mark(i){try{return JSON.parse(get(i))||null}catch{return null}}
const safe=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const title=i=>ZH?books[i].zh:books[i].en
const by=i=>ZH?books[i].zhBy:books[i].enBy
const edition=i=>ZH?books[i].ed.zh:books[i].ed.en
const count=i=>ZH?books[i].n.zh:books[i].n.en
function catalog(){
 if(anim)return
 focus=-1;dirty=true
 let rows=[5,6,7,8,9,0,1,2,3,4].map(i=>{
 const m=mark(i)
 return '<button class="row" data-i="'+i+'">'+jacket(i)+'<span><span class="title">'+title(i)+'</span><span class="by">'+by(i)+'</span><span class="note">'+edition(i).split(' · ')[0]+'　·　'+count(i)+'</span>'+(m?'<span class="bookmark">'+T.mark+' · '+safe(m.title)+'</span>':'')+'</span></button>'
 })
 show('<small>'+T.catalogKicker+'</small><h2>'+T.catalog+'</h2><p class="note">'+T.catalogNote+'</p><div class="library">'+rows.join('')+'</div><button id="private">'+T.private+'</button>','list')
 page.querySelectorAll('.row').forEach(b=>b.onclick=()=>select(+b.dataset.i))
 on('private',()=>notes(2))
}
function select(i){
 focus=i;dirty=true
 let m=mark(i)
 show('<small>'+books[i].en.toUpperCase()+'</small><button id="inspect" class="volume" aria-label="'+T.enlarge+'">'+jacket(i,coverLabel[i])+'</button><h2>'+title(i)+'</h2><div class="author">'+by(i)+'</div>'+'<p class="edition">'+edition(i)+(i===7?(ZH?' · 合订本封面，仅收《大学》':' · Combined cover, The Great Learning only'):'')+'<br>'+count(i)+'</p>'+(m?'<div class="resume">'+T.last+'　'+safe(m.title)+'</div>':'')+'<div class="actions"><button class="primary" id="read">'+(m?T.resume:active&&!seated?T.sitRead:T.start)+'</button><button id="contents">'+T.contents+'</button>'+(i<2?'<button id="note">'+(ZH?'札记':'Reading note')+'</button>':'')+'</div><div class="actions"><button id="list">'+T.list+'</button><button id="source">'+T.edition+'</button></div>','intro')
 on('inspect',()=>{
  show('<small>'+T.coverKicker+'</small><h2>'+title(i)+'</h2>'+jacket(i,coverLabel[i])+source(i)+'<div class="actions"><button id="back">'+T.back+'</button></div>','enlarged')
  on('back',()=>select(i))
 })
 on('list',catalog);on('contents',()=>contents(i));on('read',()=>begin(i,m?.j??([0,2].includes(i)?1:0),m?.ratio||0))
 if(i<2)on('note',()=>notes(i))
 on('source',async()=>{
  let k=request
  try{
   let meta=(await data('index'))[i];if(k!==request)return
   show('<small>'+T.editionKicker+'</small><h2>'+title(i)+'</h2><p>'+by(i)+'　·　'+edition(i)+'</p><p>'+(i<5?T.src:T.srcZh)+T.extra[i]+'</p><a href="'+meta.url+'" target="_blank" rel="noopener">'+T.raw+'</a>'+source(i)+'<div class="actions"><button id="back">'+T.back+'</button></div>','source')
   on('back',()=>select(i))
  }catch{if(k===request)error(i)}
 })
}
function notes(i){let v=volumes[i]
 show('<small>'+T.notesKicker+'</small><h2>'+(ZH?v.h:v.hEn)+'</h2><div class="note">'+(ZH?'《'+v.zh+'》　·　'+T.sample:'From '+v.en+' · '+T.sample+(T.notesLang?' · '+T.notesLang:''))+'</div>'+'<div class="reading">'+v.paras.map(t=>'<p>'+t+'</p>').join('')+'</div><div class="actions"><button class="primary" id="back">'+(i===2?T.catalog:T.back)+'</button><button id="done">'+T.shut+'</button></div>','read')
 on('back',()=>i===2?catalog():select(i));on('done',close)
}
const cache=new Map()
async function data(k){if(cache.has(k))return cache.get(k);let r=await fetch('./books/'+k+'.json');if(!r.ok)throw Error();let d=await r.json();cache.set(k,d);return d}
function error(i){show('<h2>'+T.fail+'</h2><button id="back">'+T.retry+'</button>','error');on('back',()=>select(i))}
const label=(i,entry)=>(i===1?(ZH?'第'+(entry[1]+1)+'部 · ':'Part '+(entry[1]+1)+' · '):'')+entry[0].replaceAll('--',' — ')
async function contents(i){
 let k=request
 try{
 let entries=await data(i);if(k!==request)return
 let last=mark(i)
 show('<small>'+T.contentsKicker+'</small><h2>'+title(i)+'</h2><div class="search"><button id="back">'+T.back+'</button><input type="search" placeholder="'+T.search+'" aria-label="'+T.search+'"></div><div id="chapters"></div>','toc')
 on('back',()=>select(i))
 const input=page.querySelector('input')
 function filter(){
 const q=input.value.trim().toLowerCase()
 el('chapters').innerHTML=entries.map((entry,j)=>{let t=label(i,entry)
 if(q&&!t.toLowerCase().includes(q)&&String(j+1)!==q)return ''
 return '<button data-j="'+j+'" class="'+(last?.j===j?'current':'')+'"><span>'+(j+1)+'</span>'+safe(t)+'</button>'}).join('')||'<p>'+T.none+'</p>'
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
 show('<p>'+T.opening(title(i))+'</p>','loading')
 let k=request
 try{
 let entries=await data(i),entry=entries[j],text=(await data(i+'-'+entry[1]))[j]
 if(k!==request)return
 if(!text)throw Error()
 let t=label(i,entry),n=entries.length
 show('<div class="rbar"><button id="back">'+title(i)+'</button><button id="contents">'+T.toc+'</button><button id="minus" aria-label="A−">A−</button><button id="plus" aria-label="A+">A+</button></div><article id="paper" tabindex="0" lang="'+(i<5?'en':'zh-CN')+'"><h2>'+safe(t)+'</h2>'+text.split(i<5?/\n\n+/:/\n+/).map(p=>'<p>'+safe(p)+'</p>').join('')+'<button id="end">'+(j+1<n?(ZH?'读下一篇':'Read the next one'):T.collection)+'</button></article><div class="rbar foot"><button id="prev" '+(!j?'disabled':'')+'>'+T.prev+'</button><span>'+(j+1)+' / '+n+'</span><button id="next" '+(j+1===n?'disabled':'')+'>'+T.next+'</button><button id="done">'+T.shut+'</button></div>','reader')
 let paper=el('paper')
 const fraction=()=>paper.scrollTop/Math.max(1,paper.scrollHeight-paper.clientHeight)
 function save(){if(mode==='reader'&&paper.isConnected){set(i,JSON.stringify({j,ratio:fraction(),title:t}))}}
 function size(d,r=fraction()){scale=clamp(scale+d,16,30);paper.style.fontSize=scale+'px';set('size',scale);paper.scrollTop=r*(paper.scrollHeight-paper.clientHeight);save()}
 size(0,ratio);paper.onscroll=save;paper.focus({preventScroll:true})
 on('plus',()=>size(2));on('minus',()=>size(-2));on('back',()=>select(i));on('contents',()=>contents(i))
 on('prev',()=>read(i,j-1));on('next',()=>read(i,j+1));on('done',close);on('end',()=>j+1<n?read(i,j+1):catalog())
 }catch{if(k===request)error(i)}
}
function guide(){if(anim)return;show('<small>'+(ZH?'VISITOR GUIDE':'CONTROLS')+'</small><h2>'+T.guideTitle+'</h2>'+T.guide.map(t=>'<p>'+t+'</p>').join('')+'<div class="actions"><button class="primary" id="ok">'+(ZH?'知道了':'Got it')+'</button></div>','help');on('ok',close)}
on('guide',guide);on('catalog',catalog)
on('lang',()=>{const n=ZH?'en':'zh';try{localStorage.setItem('lxt-books-lang',n)}catch{};const u=new URL(location.href);u.searchParams.set('lang',n);location.href=u.href})
on('home',()=>{location.href=HOME})
on('reentry',()=>home())
if(!document.fullscreenEnabled)el('full').style.display='none'
on('full',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{say(T.fullFail)}})
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
function clear(x,z){return x>=-2.57&&x<=3&&z>=-2.1&&z<=2.12&&!(x>-.39&&x<2.36&&z>-1.12&&z<.4)&&!(x>1.03&&x<2.69&&z>.55&&z<2.13)}
function slide(dx,dz){if(clear(p.x+dx,p.z))p.x+=dx;if(clear(p.x,p.z+dz))p.z+=dz;dirty=true}
function go(to,cb,fade=false){
 let from={...p};from.yaw=to.yaw+Math.atan2(Math.sin(p.yaw-to.yaw),Math.cos(p.yaw-to.yaw))
 anim={began:performance.now(),from,to,cb,fade,t:0,d:matchMedia('(prefers-reduced-motion:reduce)').matches?.01:fade?.52:.92}
}
function sit(value,cb){if(!active||anim)return
 if(value&&!seated)previous={...p};seated=value;el('sit').textContent=value?T.stand:T.sit;go(value?seat:previous,cb,true)}
on('sit',()=>sit(!seated))
function approach(){if(anim)return;if(seated){seated=false;el('sit').textContent=T.sit}
 const aspect=innerWidth/innerHeight
 const spread=Math.tan((aspect<1?75:62)*Math.PI/360)
 near.z=-2.50+Math.max(.88,.71/(aspect*spread),.51/spread)
 go(near,null,p.x>-.39||p.z< -1.8)}
const shelfPin=document.createElement('button')
shelfPin.className='pin';shelfPin.textContent=T.shelf;shelfPin.onclick=approach
el('markers').append(shelfPin)
function markers(){
 const pt=scene.project(-.82,1.29,-2.44)
 shelfPin.hidden=!!anim||modal.open||Math.hypot(p.x+.82,p.z+2.5)<2.4||!pt||pt[1]<84||pt[1]>innerHeight-84||pt[0]<12||pt[0]>innerWidth-12
 if(!shelfPin.hidden){const half=Math.max(56,shelfPin.offsetWidth/2+10);shelfPin.style.left=clamp(pt[0],half,innerWidth-half)+'px';shelfPin.style.top=pt[1]+'px'}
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
 c.onpointerdown=e=>{if(anim)return;c.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:p.yaw,pitch:p.pitch};wake()}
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
 c.addEventListener('webglcontextlost',e=>{e.preventDefault();home();say(T.glLost);scene=null;c.remove()})
}
const stick=el('stick')
function moveStick(e){let r=stick.getBoundingClientRect(),x=e.clientX-r.left-52,y=e.clientY-r.top-52,n=Math.max(33,Math.hypot(x,y));joy=[x/n,y/n];stick.firstChild.style.transform='translate('+joy[0]*34+'px,'+joy[1]*34+'px)'}
stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);moveStick(e)}
stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))moveStick(e)}
function reset(){keys={};joy=[0,0];stick.firstChild.style.transform='';drag=null}
stick.onlostpointercapture=reset;window.onblur=reset
function home(){active=false;anim=null;reset();el('landing').hidden=false;el('guide').hidden=false;el('hud').hidden=true;el('room').style.opacity=1;el('reentry').hidden=true;focus=-1;seated=false;el('sit').textContent=T.sit}
on('enter',async()=>{
 if(loading)return;loading=true;let b=el('enter'),label=b.innerHTML;b.textContent=T.entering
 try{
 if(!scene){scene=await (await import('./scene.js?v=01c10b')).build(el('room'));bind(scene.canvas)}
 active=true;p={...start};dirty=true;el('landing').hidden=true;el('hud').hidden=false;el('reentry').hidden=false;b.blur();frame(performance.now())
 }catch(err){console.error(err);home();show('<h2>'+T.webgl+'</h2><p>'+T.webglBody+'</p><button id="fallback" class="primary">'+T.catalog+'</button>','fallback');on('fallback',catalog)}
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
el('eyebrow').textContent=T.kicker
el('study-title').textContent=T.title
el('study-lead').innerHTML=T.lead
el('enter-label').textContent=T.enter
el('catalog-label').textContent=T.catalog
document.title=T.docTitle
el('home').setAttribute('aria-label',T.home);el('home').title=T.home
el('reentry').setAttribute('aria-label',T.reentry);el('reentry').title=T.reentry
el('full').setAttribute('aria-label',T.full);el('full').title=T.full
el('guide').setAttribute('aria-label',T.guideTitle);el('guide').title=T.guideTitle
el('lang').textContent=T.lang
el('sit').textContent=T.sit
function wake(){clearTimeout(idle);el('dock').style.opacity='1';idle=setTimeout(()=>{if(active&&!modal.open)el('dock').style.opacity='.28'},4200)}
window.addEventListener('pointerdown',wake,{passive:true});window.addEventListener('keydown',wake)
wake()
