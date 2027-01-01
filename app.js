import {panel as windowPanel,sound,configure} from './environment.js'
import {books,themes} from './library.js'
import {file as jfile,ratio as jratio,source as jsource,label as jlabel} from './jackets.js?v=ed1'
const el=id=>document.getElementById(id),on=(id,f)=>el(id).onclick=f
const pick=v=>['zh','en'].includes(v)?v:null
const saved=(()=>{try{return localStorage.getItem('lxt-books-lang')}catch{}})()
const L=pick(new URLSearchParams(location.search).get('lang'))||pick(saved)||(/^zh/i.test(navigator.language||'')?'zh':'en')
try{localStorage.setItem('lxt-books-lang',L)}catch{}
const ZH=L==='zh'
document.documentElement.lang=ZH?'zh-CN':'en'
configure(ZH)
el('views').textContent=ZH?'窗景':'Views'
on('views',()=>{reset();windowPanel.showModal()})
let opened=false
function atWindow(){return p.x>2.38&&Math.abs(p.z)<.82&&Math.sin(p.yaw)<-.82}
function windowLabel(){
 const label=atWindow()?(opened?(ZH?'关窗':'Close'):(ZH?'推开窗':'Open')):(ZH?'到窗边':'Window')
 if(el('vista').textContent!==label)el('vista').textContent=label
}
function toggleWindow(){opened=scene.toggle();sound.click(opened);windowLabel()}
on('vista',()=>{
 if(!active||anim)return
 if(atWindow())return toggleWindow()
 walkingPoint=null;shelfView=null;seated=false;el('sit').textContent=T.sit
 go({x:2.44,y:1.6,z:0,yaw:-Math.PI/2,pitch:.025},windowLabel,true)
})
const HOME=ZH?'https://lxt-digital-space.pages.dev/zh/':'https://lxt-digital-space.pages.dev/'
const T=ZH?{
 kicker:'THE PRIVATE STUDY',title:'私人书房',
 lead:'这里收藏着一些塑造我思想的书。<br>如果你恰好有空，不妨坐一会儿。',
 enter:'推门而入',entering:'正在进入…',docTitle:'私人书房 · LXT Digital Space',
 home:'返回个人主页',reentry:'回到入口',all:'藏书目录',full:'全屏',lang:'EN',
 shelf:'走近书架',sit:'入座',stand:'起身',shelves:'书架',
 catalogKicker:'THE COLLECTION',catalog:'藏书目录',catalogNote:'三十六本藏书，六个主题。',
 private:'LXT 私人札记',search:'查书名、作者或主题',none:'没有找到这本',
 about:'关于这本书',asks:'这本书试图回答什么',why:'为什么在这里',
 contentsKicker:'CONTENTS',contents:'篇章目录',chapterSearch:'查找篇名或序号',noChapter:'未找到该篇章',
 editionKicker:'EDITION',edition:'版本来源',back:'返回本书',list:'全部藏书',collection:'返回藏书目录',
 start:'开始阅读',resume:'继续阅读',sitRead:'入座阅读',shut:'合上',prev:'上一篇',next:'下一篇',toc:'目录',
 h:'j',
 opening:t=>'正在翻开《'+t+'》…',fail:'暂时无法加载正文',retry:'返回本书重试',
 coverKicker:'BOOK COVER',enlarge:'放大封面',last:'上次读到',mark:'续读',
 stFull:'全文可读',stOfficial:'官方阅读',stIntro:'书籍介绍',
 official:'前往官方阅读 ↗',lookup:'在 Open Library 查看版本 ↗',
 noText:'这一本暂时没有可合法公开的全文。可以先读简介，或去官方入口看试读。',
 bodyNote:'正文取自公版语料，保留原文，重排段落与目录，与通行版本可能有出入。',
 guideTitle:'操作指南',
 guide:['拖动画面环顾四周。点击地面向前走，手机也可以拖动左下角摇杆。','电脑使用 W A S D 移动，方向键转头。按 E 靠近书架或打开藏书，按空格入座或起身。','点击书架上的封面选书，点击黄铜铭牌走近那个书架。也可从藏书目录选书。按 Esc 关闭阅读或返回入口。'],
 fullFail:'当前浏览器未允许全屏',glLost:'图形资源已释放，可先从藏书目录阅读。',
 webgl:'图形场景未就绪',webglBody:'请检查网络连接和浏览器的 WebGL 支持，关闭此窗口后重试。也可以直接打开藏书目录。',
 raw:'查看正文来源',theme:'书架'
}:{
 kicker:'THE PRIVATE STUDY',title:'The Private Study',
 lead:'Some of the books that shaped how I think.<br>Pull up a chair and stay a while.',
 enter:'Enter the study',entering:'Opening the door…',docTitle:'The Private Study · LXT Digital Space',
 home:'Back to LXT Digital Space',reentry:'Back to the entrance',all:'All books',full:'Fullscreen',lang:'中',
 shelf:'Browse the shelves',sit:'Sit down',stand:'Stand up',shelves:'Shelves',
 catalogKicker:'THE COLLECTION',catalog:'All books',catalogNote:'36 books · 6 themes',
 private:'Notes by LXT',search:'Search by title, author or shelf',none:'Nothing by that name',
 about:'About the book',asks:'What this book asks',why:'Why it is here',
 contentsKicker:'CONTENTS',contents:'Contents',chapterSearch:'Search chapters',noChapter:'No chapter found',
 editionKicker:'EDITION',edition:'Edition',back:'Back to the book',list:'All books',collection:'Back to the collection',
 start:'Start reading',resume:'Continue reading',sitRead:'Sit down and read',shut:'Close',prev:'Previous',next:'Next',toc:'Contents',
 opening:t=>'Opening '+t+'…',fail:'Could not load the text',retry:'Back to the book',
 coverKicker:'BOOK COVER',enlarge:'Enlarge cover',last:'Last read',mark:'Resume',
 stFull:'Full text',stOfficial:'Official',stIntro:'About the book',
 official:'Read at the official site ↗',lookup:'Check editions on Open Library ↗',
 noText:'There is no full text we can publish for this one yet. The introduction is here, and the official link may offer a sample.',
 bodyNote:'Public-domain text, kept as published, with paragraphs and contents re-set. It may differ from current editions.',
 guideTitle:'Controls',
 guide:['Drag to look around. Click the floor to walk forward; on a phone, drag the joystick in the bottom-left corner.','On a desktop, use W A S D to move and the arrow keys to look. Press E to approach a shelf or open the collection, and Space to sit down or stand up.','Click a cover on the shelf to pick a book; click a brass plaque to walk to that shelf. Or open All books. Press Esc to close the reader or return to the entrance.'],
 fullFail:'Fullscreen is not available in this browser',glLost:'Graphics released — you can still read from All books.',
 webgl:'The 3D room is not available',webglBody:'Check your connection and WebGL support, then close this window to retry. You can also open the collection directly.',
 raw:'View the text source',theme:'Shelf'
}
const volumes=[
 {i:0,h:'走出洞穴之后',hEn:'After the cave',paras:['如果有一天，我发现自己在墙上看了几十年的影子，第一件事会是什么？','我想我大概会先闭上眼睛。刚走到洞外，光线刺得人睁不开眼，而影子至少是熟悉的。','每次换一个方向，我都会想起这段路。最难的几步，往往是已经知道旧答案有问题，却还看不清新事物的时候。','留给下次阅读的问题：走出洞穴的人，怎样才能和仍在里面的朋友说话？']},
 {i:1,h:'那一对银烛台',hEn:'Those two candlesticks',paras:['我最想留在书房里的物件，是主教送给冉阿让的那一对银烛台。','他偷走银器，被警察送回来。主教替他解围之后，居然又把那一对烛台交到了他手上。','我常想，如果故事只写到主教没有追究，冉阿让会不会仍然把这次经历当成一次侥幸？多给的那一对烛台，让这场相遇在他往后的日子里有了重量。','重新开始，有时需要另一个人先相信你一次。']},
 {i:2,h:'第一间房',hEn:'The first room',paras:['一开始，我只是想给自己喜欢的几本书找个地方。','在一张很长的网页上，哲学、小说和我的笔记可以并排放着。可我还想记住读书时的光，窗边的椅子，以及走到书架前忽然改变主意、拿起另一本书的那个瞬间。','于是有了这间书房。窗户朝着树，桌上摊着一本还没写完的笔记。','先让第一位来访的朋友，找到一本他想翻开的书。']}
]
const book=i=>books[i]
const lang=i=>/德文/.test(book(i).ed.zh)?'de':(/英文/.test(book(i).ed.zh)?'en':'zh')
const title=i=>ZH?book(i).zh:book(i).en
const by=i=>ZH?book(i).by.zh:book(i).by.en
const edition=i=>ZH?book(i).ed.zh:book(i).ed.en
const count=i=>ZH?book(i).count.zh:book(i).count.en
const blurb=i=>ZH?book(i).blurb.zh:book(i).blurb.en
const asks=i=>ZH?book(i).asks.zh:book(i).asks.en
const theme=i=>themes.find(t=>t.id===book(i).theme)
const tname=t=>ZH?t.zh:t.en
const status=i=>book(i).status
const stLabel=s=>s==='full'?T.stFull:s==='official'?T.stOfficial:T.stIntro
const cover=jfile,coverRatio=jratio
const alt=i=>ZH?book(i).zh:book(i).en
const jacket=i=>'<span class="jacket" style="aspect-ratio:'+coverRatio(i)+'"><img src="'+cover(i)+'" alt="'+safe(alt(i))+'" decoding="async" onerror="this.parentNode.classList.add(\'noimg\')"></span>'
const official=i=>book(i).link||''
const lookup=i=>'https://openlibrary.org/search?q='+encodeURIComponent(book(i).en)

const modal=el('modal'),page=el('page'),start={get x(){return innerWidth<innerHeight?-2.46:-1.45},y:1.47,z:2.08,get yaw(){return innerWidth<innerHeight?-1.151:-.77},pitch:-.155},seat={x:1.53,y:1.245,z:.63,get yaw(){return innerWidth<innerHeight?.636:.435},pitch:-.245}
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

function catalog(){
 if(anim)return
 focus=-1;dirty=true
 const rows=list=>list.map(b=>{
  const i=b.id,m=mark(i)
  return '<button class="row" data-i="'+i+'" data-q="'+safe((b.zh+' '+b.en+' '+b.by.zh+' '+b.by.en).toLowerCase())+'">'+jacket(i)+'<span><span class="title">'+title(i)+'</span><span class="by">'+by(i)+'</span><span class="note"><span class="st s-'+status(i)+'">'+stLabel(status(i))+'</span>　'+count(i)+(m?'　·　'+T.mark:'')+'</span></span></button>'
 }).join('')
 const groups=themes.map(t=>{
  const list=books.filter(b=>b.theme===t.id)
  return '<div class="group"><div class="ghead"><span class="gno">'+t.no+'</span><span class="gzh">'+tname(t)+'</span><span class="gen">'+t.en.toUpperCase()+'</span><span class="ghint">'+t.range+'</span></div><div class="library">'+rows(list)+'</div></div>'
 }).join('')
 show('<small>'+T.catalogKicker+'</small><h2>'+T.catalog+'</h2><p class="note">'+T.catalogNote+'</p><div class="search"><input type="search" placeholder="'+T.search+'" aria-label="'+T.search+'"></div><div id="shelves">'+groups+'</div><p class="epigraph">'+(ZH?'阅读塑造我的思想，创造呈现我的自我。':'What I read shapes how I think. What I create reveals who I am.')+'</p><button id="private">'+T.private+'</button>','list')
 page.querySelectorAll('.row').forEach(b=>b.onclick=()=>select(+b.dataset.i))
 on('private',()=>notes(2))
 const input=page.querySelector('input'),wrap=el('shelves')
 input.oninput=()=>{
  const q=input.value.trim().toLowerCase()
  wrap.querySelectorAll('.group').forEach(g=>{
   let n=0
   g.querySelectorAll('.row').forEach(r=>{const hit=!q||r.dataset.q.includes(q);r.hidden=!hit;if(hit)n++})
   g.hidden=!n
  })
 }
}

function select(i){
 focus=i;dirty=true
 const t=theme(i),m=mark(i),s=status(i)
 const ask=asks(i).map(a=>'<li>'+a+'</li>').join('')
 let main=''
 if(s==='full')main='<button class="primary" id="read">'+(m?T.resume:active&&!seated?T.sitRead:T.start)+'</button>'
 else if(s==='official')main='<a class="primary link" href="'+official(i)+'" target="_blank" rel="noopener">'+T.official+'</a>'
 else main='<a class="primary link ghost" href="'+lookup(i)+'" target="_blank" rel="noopener">'+T.lookup+'</a>'
 show('<small>'+t.en.toUpperCase()+'　'+String(t.no)+'</small>'
  +'<button id="inspect" class="volume" aria-label="'+T.enlarge+'">'+jacket(i)+'</button>'
  +'<h2>'+title(i)+'</h2>'
  +'<div class="author">'+by(i)+'</div>'
  +'<p class="meta2"><span class="st s-'+s+'">'+stLabel(s)+'</span>　'+tname(t)+'　·　'+(lang(i)==='zh'?'中文':lang(i)==='de'?(ZH?'德文':'German'):'English')+'</p>'
  +'<p class="edition">'+edition(i)+'<br>'+count(i)+'</p>'
  +(m?'<div class="resume">'+T.last+'　'+safe(m.title)+'</div>':'')
  +'<div class="blurb">'+blurb(i)+'</div>'
  +'<div class="asks"><small>'+T.asks+'</small><ul>'+ask+'</ul></div>'
  +(s==='intro'?'<p class="note">'+T.noText+'</p>':'')
  +'<div class="actions">'+main+(s==='full'?'<button id="contents">'+T.contents+'</button>':'')+'</div>'
  +'<div class="actions"><button id="list">'+T.list+'</button><button id="source">'+T.edition+'</button>'+(volumes.some(v=>v.i===i)?'<button id="note">'+(ZH?'私人札记':'Reading note')+'</button>':'')+'</div>','intro')
 on('inspect',()=>{
  show('<small>'+T.coverKicker+'</small><h2>'+title(i)+'</h2>'+jacket(i)+jsource(i)+'<div class="actions"><button id="back">'+T.back+'</button></div>','enlarged')
  on('back',()=>select(i))
 })
 on('list',catalog)
 if(s==='full')on('read',()=>begin(i,m?.j??([0,2].includes(i)?1:0),m?.ratio||0))
 if(s==='full')on('contents',()=>contents(i))
 if(volumes.some(v=>v.i===i))on('note',()=>notes(i))
 on('source',()=>{
  let extra=''
  if(s==='full'&&i<10&&IND[i])extra='<p>'+T.raw+'：<a href="'+IND[i]+'" target="_blank" rel="noopener">GitHub ↗</a></p>'
  show('<small>'+T.editionKicker+'</small><h2>'+title(i)+'</h2>'
   +'<p>'+by(i)+'　·　'+edition(i)+'</p>'
   +'<p>'+count(i)+'</p>'
   +jsource(i)
   +(s==='full'?'<p class="note">'+T.bodyNote+'</p>':'')
   +extra
   +'<div class="actions"><button id="back">'+T.back+'</button></div>','source')
  on('back',()=>select(i))
 })
}

const IND={
 0:'https://github.com/GITenberg/The-Republic_1497',
 1:'https://github.com/GITenberg/Les-Mis-rables_135',
 2:'https://github.com/GITenberg/Meditations_2680',
 3:'https://github.com/GITenberg/Walden-and-On-The-Duty-Of-Civil-Disobedience_205',
 4:'https://github.com/GITenberg/Pride-and-Prejudice_1342',
 5:'https://github.com/gujilab/chinese-classical-corpus/blob/HEAD/output/sishu/lunyu.json',
 6:'https://github.com/gujilab/chinese-classical-corpus/blob/HEAD/output/sishu/mengzi.json',
 7:'https://github.com/gujilab/chinese-classical-corpus/blob/HEAD/output/sishu/daxue.json',
 8:'https://github.com/gujilab/chinese-classical-corpus/blob/HEAD/output/sishu/zhongyong.json',
 9:'https://github.com/gujilab/chinese-classical-corpus/blob/HEAD/output/wujing/shijing.json'
}

function notes(i){let v=volumes.find(x=>x.i===i)
 show('<small>'+T.catalogKicker+'</small><h2>'+(ZH?v.h:v.hEn)+'</h2><div class="note">'+(ZH?'《'+title(i)+'》　·　'+T.private:`From ${book(i).en} · ${T.private}`)+'</div><div class="reading">'+v.paras.map(t=>'<p>'+t+'</p>').join('')+'</div><div class="actions"><button class="primary" id="back">'+(i===2?T.catalog:T.back)+'</button><button id="done">'+T.shut+'</button></div>','read')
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
 show('<small>'+T.contentsKicker+'</small><h2>'+title(i)+'</h2><div class="search"><button id="back">'+T.back+'</button><input type="search" placeholder="'+T.chapterSearch+'" aria-label="'+T.chapterSearch+'"></div><div id="chapters"></div>','toc')
 on('back',()=>select(i))
 const input=page.querySelector('input')
 function filter(){
 const q=input.value.trim().toLowerCase()
 el('chapters').innerHTML=entries.map((entry,j)=>{let t=label(i,entry)
 if(q&&!t.toLowerCase().includes(q)&&String(j+1)!==q)return ''
 return '<button data-j="'+j+'" class="'+(last?.j===j?'current':'')+'"><span>'+(j+1)+'</span>'+safe(t)+'</button>'}).join('')||'<p>'+T.noChapter+'</p>'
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
 let t=label(i,entry),n=entries.length,lg=lang(i),en=lg!=='zh'
 show('<div class="rbar"><button id="back">'+title(i)+'</button><button id="contents">'+T.toc+'</button><button id="minus" aria-label="A−">A−</button><button id="plus" aria-label="A+">A+</button></div><article id="paper" tabindex="0" lang="'+(lg==='de'?'de':lg==='en'?'en':'zh-CN')+'"><h2>'+safe(t)+'</h2>'+text.split(en?/\n\n+/:/\n+/).map(p=>'<p>'+safe(p)+'</p>').join('')+'<button id="end">'+(j+1<n?(ZH?'读下一篇':'Read the next one'):T.collection)+'</button></article><div class="rbar foot"><button id="prev" '+(!j?'disabled':'')+'>'+T.prev+'</button><span>'+(j+1)+' / '+n+'</span><button id="next" '+(j+1===n?'disabled':'')+'>'+T.next+'</button><button id="done">'+T.shut+'</button></div>','reader')
 let paper=el('paper')
 const fraction=()=>paper.scrollTop/Math.max(1,paper.scrollHeight-paper.clientHeight)
 function save(){if(mode==='reader'&&paper.isConnected){set(i,JSON.stringify({j,ratio:fraction(),title:t}))}}
 function size(d,r=fraction()){scale=clamp(scale+d,16,30);paper.style.fontSize=scale+'px';set('size',scale);paper.scrollTop=r*(paper.scrollHeight-paper.clientHeight);save()}
 size(0,ratio);paper.onscroll=save;paper.focus({preventScroll:true})
 on('plus',()=>size(2));on('minus',()=>size(-2));on('back',()=>select(i));on('contents',()=>contents(i))
 on('prev',()=>read(i,j-1));on('next',()=>read(i,j+1));on('done',close);on('end',()=>j+1<n?read(i,j+1):catalog())
 }catch{if(k===request)error(i)}
}
el('about').textContent=ZH?'关于书房':'About the study'
on('about',()=>show('<h2>'+el('about').textContent+'</h2><p>'+T.catalogNote+'</p><p>'+(ZH?'点击书架上的黄铜铭牌，走近一排书。选择一本，翻看封面和版本来源。':'Choose a brass plaque to approach a shelf, then a book to see its cover and edition.')+'</p><p>'+el('creditText').innerHTML+'</p>','help'))
function guide(){if(anim)return;show('<small>'+(ZH?'VISITOR GUIDE':'CONTROLS')+'</small><h2>'+T.guideTitle+'</h2>'+T.guide.map(t=>'<p>'+t+'</p>').join('')+'<div class="actions"><button class="primary" id="ok">'+(ZH?'知道了':'Got it')+'</button></div>','help');on('ok',close)}
on('guide',guide);on('catalog',catalog)
on('lang',()=>{const n=ZH?'en':'zh';try{localStorage.setItem('lxt-books-lang',n)}catch{};const u=new URL(location.href);u.searchParams.set('lang',n);location.href=u.href})
on('home',()=>{location.href=HOME})
on('reentry',()=>home())
if(!document.fullscreenEnabled)el('full').style.display='none'
on('full',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{say(T.fullFail)}})
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
function clear(x,z){return x>=-2.57&&x<=2.75&&z>=-2.1&&z<=2.12&&!(x>-.39&&x<2.36&&z>-1.12&&z<.4)&&!(x>1.03&&x<2.69&&z>.55&&z<2.13)}
let walkingPoint=null,shelfView=null
function slide(dx,dz){
 if(walkingPoint){
  const exit=walkingPoint;walkingPoint=null;shelfView=null
  if(!clear(p.x,p.z)){go(exit,null,true);return}
 }
 if(clear(p.x+dx,p.z))p.x+=dx;if(clear(p.x,p.z+dz))p.z+=dz;dirty=true}
function go(to,cb,fade=false){
 let from={...p};from.yaw=to.yaw+Math.atan2(Math.sin(p.yaw-to.yaw),Math.cos(p.yaw-to.yaw))
 anim={began:performance.now(),from,to,cb,fade,t:0,d:matchMedia('(prefers-reduced-motion:reduce)').matches?.01:fade?.52:.92}
}
function sit(value,cb){if(!active||anim)return
 if(value&&!seated)previous={...p};seated=value;el('sit').textContent=value?T.stand:T.sit;go(value?seat:previous,cb,true)}
on('sit',()=>sit(!seated))
function view(id){
 if(anim)return
 if(seated){seated=false;el('sit').textContent=T.sit}
 const s=plates.find(x=>x.theme===id)||plates[0]
 if(!walkingPoint&&clear(p.x,p.z))walkingPoint={...p}
 shelfView=id
 const aspect=innerWidth/innerHeight
 const spread=Math.tan((aspect<1?76:60)*Math.PI/360)
 const back=Math.min(3.6,.39+Math.max(.87/(aspect*spread),.71/spread))
 const front=s.rot===0
 go({x:s.x,y:1.96,z:s.z+(front?back:-back),yaw:front?0:Math.PI,pitch:.028},null,p.x>-.39||p.z<-1.8)
}
window.addEventListener('resize',()=>{if(active&&!seated&&shelfView&&!anim)view(shelfView)})
const nearest=()=>{
 let best=plates[0],d=1e9
 for(const s of plates){const v=Math.hypot(p.x-s.x,p.z-s.z);if(v<d){d=v;best=s}}
 return best
}
function approach(){view(nearest().theme)}
const shelfPin=document.createElement('button')
shelfPin.className='pin';shelfPin.textContent=T.shelf;shelfPin.onclick=approach
el('markers').append(shelfPin)
function markers(){
 windowLabel()
 const s=nearest(),pt=scene.project(s.x,2.545,s.z+(s.rot===0?.42:-.42))
 shelfPin.hidden=!!walkingPoint||!!anim||modal.open||Math.hypot(p.x-s.x,p.z-s.z)<1.9||!pt||pt[1]<84||pt[1]>innerHeight-84||pt[0]<12||pt[0]>innerWidth-12
 if(!shelfPin.hidden){const half=Math.max(56,shelfPin.offsetWidth/2+10);shelfPin.style.left=clamp(pt[0],half,innerWidth-half)+'px';shelfPin.style.top=pt[1]+'px'}
 el('dock').classList.toggle('near',!seated&&Math.hypot(p.x-1.86,p.z-1.34)<1.55)
 el('dock').classList.toggle('seated',seated)
}
function frame(now){
 if(!active)return
 const delta=Math.max(0,(now-last)/1000),dt=Math.min(.08,delta);last=now
 if(anim){
 let a=anim;a.t=(now-a.began)/1000;let t=clamp(a.t/a.d,0,1),f=a.fade?+(t>=.5):t*t*(3-2*t)
 for(let k in p)p[k]=a.from[k]*(1-f)+a.to[k]*f
 el('room').style.opacity=a.fade?Math.abs(t*2-1):1;dirty=true
 if(t>=1){anim=null;a.cb?.()}
 }else if(!modal.open&&!windowPanel.open){
 let u=(keys.KeyD||0)-(keys.KeyA||0)+joy[0],v=(keys.KeyW||0)-(keys.KeyS||0)-joy[1],l=Math.max(1,Math.hypot(u,v))
 let speed=dt*1.65/l,sy=Math.sin(p.yaw),cy=Math.cos(p.yaw)
 if(u||v){if(seated)sit(false);else slide((cy*u-sy*v)*speed,(-sy*u-cy*v)*speed)}
 let y=(keys.ArrowLeft||0)-(keys.ArrowRight||0),x=(keys.ArrowUp||0)-(keys.ArrowDown||0)
 if(y||x){p.yaw+=y*dt*1.5;p.pitch=clamp(p.pitch+x*dt,-1.3,1.3);dirty=true}
 }
 if(scene.render(p,focus,delta,dirty)){markers();dirty=false}
 requestAnimationFrame(frame)
}
let plates=[]
if(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname))window.__go=(o,seatMe)=>{if(seatMe!==undefined)seated=!!seatMe;Object.assign(p,o);dirty=true}
function bind(c){
 c.onpointerdown=e=>{if(anim)return;c.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:p.yaw,pitch:p.pitch};wake()}
 c.onpointermove=e=>{if(!drag&&e.pointerType==='mouse'){const h=scene.hit(e.clientX,e.clientY);c.style.cursor=h&&h.t?'pointer':''}if(drag?.id!==e.pointerId||anim)return;let dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(Math.abs(dx)+Math.abs(dy)>5)drag.changed=true
 p.yaw=drag.yaw-dx*.004;p.pitch=clamp(drag.pitch-dy*.004,-1.35,1.35);dirty=true}
 c.onpointercancel=()=>drag=null
 c.onpointerup=e=>{if(drag?.id!==e.pointerId)return;let tap=!drag.changed;drag=null;if(!tap||anim)return
 let h=scene.hit(e.clientX,e.clientY)
 if(h?.t==='window'){toggleWindow();return}
 if(h&&h.t==='book'){select(h.i);return}
 if(h&&h.t==='plate'){view(h.theme);return}
 if(seated||!h||h.t)return
 if(walkingPoint&&!clear(p.x,p.z)){slide(0,0);return}
 walkingPoint=null;shelfView=null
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
function home(){sound.stop();windowPanel.close();walkingPoint=null;shelfView=null;active=false;anim=null;reset();el('landing').hidden=false;el('guide').hidden=false;el('hud').hidden=true;el('room').style.opacity=1;el('reentry').hidden=true;focus=-1;seated=false;el('sit').textContent=T.sit}
const stages=ZH?['正在开启书房','正在加载室内陈设','正在布置书房','正在整理藏书','正在渲染光影','书房已就绪']:['Opening the study','Loading furnishings','Preparing the room','Shelving the books','Rendering light and shadow','Welcome in']
const paint=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
function progress(n,step){
 const stage=el('stage')
 if(stage.textContent!==stages[step])stage.textContent=stages[step]
 el('percent').textContent=n+'%'
 el('track').setAttribute('aria-valuenow',n)
 el('fill').style.width=n+'%'
}
on('enter',async()=>{
 if(loading)return
 sound.start();loading=true
 const b=el('enter'),panel=el('arrival')
 try{
 if(!scene){
  b.hidden=true;panel.hidden=false;progress(0,0)
  const m=await import('./scene.js?v=casement7')
  plates=m.plates;progress(10,1);await paint()
  opened=false;scene=await m.build(el('room'),progress,paint)
  progress(94,4);await paint()
  scene.render(start,-1,0,true);bind(scene.canvas)
  progress(100,5);await paint()
 }
 active=true;p={...start};dirty=true;el('landing').hidden=true;el('hud').hidden=false;el('reentry').hidden=false;b.blur();frame(performance.now())
 }catch(err){scene?.canvas.remove();scene=null;console.error(err);home();show('<h2>'+T.webgl+'</h2><p>'+T.webglBody+'</p><button id="fallback" class="primary">'+T.catalog+'</button>','fallback');on('fallback',catalog)}
 finally{loading=false;panel.hidden=true;b.hidden=false}
})
window.onkeydown=e=>{
 if(!active||windowPanel.open||modal.open||anim||e.altKey||e.metaKey||e.ctrlKey)return
 keys[e.code]=1;if(e.repeat)return
 if(e.code==='Escape')home()
 if(e.code==='KeyF')toggleWindow()
 if(e.code==='KeyE'){const s=nearest();if(Math.hypot(p.x-s.x,p.z-s.z)<2.2)catalog();else view(s.theme)}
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
function wake(){clearTimeout(idle);document.body.classList.remove('quiet');idle=setTimeout(()=>{if(active&&!modal.open&&!drag)document.body.classList.add('quiet')},3600)}
window.addEventListener('pointerdown',wake,{passive:true});window.addEventListener('keydown',wake)
wake()

