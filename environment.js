import {soundscape} from './sound.js'
export const panel=document.querySelector('#climate')
export const ids=['lawn','alps','garden','lake','sea','town','city']
export const env={view:0,weather:0,time:2,wind:46,volume:44,mute:false}
try{Object.assign(env,JSON.parse(localStorage.getItem('lxt.study.v1')))}catch{}
export const sound=soundscape(env)
let zh=true
export function configure(ZH){
 zh=ZH
const group=(key,labels)=>'<div class="'+key+'">'+labels.split('|').map((s,i)=>'<button data-key="'+key+'" data-index="'+i+'">'+(key==='view'?'<img loading="lazy" alt="" src="views/'+ids[i]+'-thumb.webp">':'')+s+'</button>').join('')+'</div>'
panel.innerHTML=`<div class="cap"><h2>${ZH?'窗景':'Views'}</h2><span role="status" id="forecast"></span><button aria-label="${ZH?'关闭窗景':'Close views'}" id="hideView">×</button></div>
${group('view',ZH?'郊野草坪|雪山草甸|日式庭院|森林湖泊|海滨别墅|欧洲小镇|城市夜景':'Garden|Alps|Japan|Lake|Coast|Old town|Skyline')}
<h3>${ZH?'天气':'Weather'}</h3>${group('weather',ZH?'晴天|多云|小雨|大雨|下雪|薄雾':'Clear|Cloudy|Drizzle|Rain|Snow|Mist')}
<h3>${ZH?'时光':'Time'}</h3>${group('time',ZH?'清晨|正午|午后|黄昏|夜晚|自动':'Dawn|Noon|Afternoon|Dusk|Night|Local')}
<small id="autoTime">${ZH?'跟随本地时间':'Follows local time'}</small>
<label>${ZH?'微风':'Breeze'}<input type="range" id="wind" value="${env.wind}"><output></output></label>
<label>${ZH?'音量':'Volume'}<input type="range" id="volume" value="${env.volume}"><output></output></label>
<div class="cap"><button id="mute"></button><a href="credits.txt" target="_blank" rel="noopener">${ZH?'影像与录音来源':'Photo and sound credits'}</a></div>`
update()
}
function update(){
 for(let b of panel.querySelectorAll('[data-key]'))b.setAttribute('aria-pressed',env[b.dataset.key]===+b.dataset.index)
 for(let r of panel.querySelectorAll('input'))r.nextSibling.textContent=env[r.id]+'%'
 panel.querySelector('#autoTime').hidden=env.time!==5
 panel.querySelector('#mute').textContent=env.mute?(zh?'恢复声音':'Unmute'):(zh?'静音':'Mute')
 try{localStorage.setItem('lxt.study.v1',JSON.stringify(env))}catch{}
}
panel.oninput=e=>{env[e.target.id]=+e.target.value;if(e.target.id==='volume')env.mute=false;update();sound.start()}
panel.onclick=e=>{
 let b=e.target.closest('button')
 if(!b){
 if(e.target===panel){let r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()}return}
 if(b.id==='hideView')return panel.close()
 if(b.id==='mute')env.mute=!env.mute
 else{
  let k=b.dataset.key,i=+b.dataset.index
  if(k==='view'&&env.view!==i){
   if(i===5)env.weather=2
   else if(env.view===5)env.weather=0
   if(i===6)env.time=4
   else if(env.view===6)env.time=2
  }
  env[k]=i
 }
 update();sound.start()
}
export function rollback(view){env.view=view;update()}
