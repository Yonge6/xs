const $=s=>document.querySelector(s)
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")
const icon=name=>'<i data-lucide="'+name+'"></i>'
const media=f=>'asset/'+encodeURIComponent(f.id)
const prefix='xishan.saved.v1'
const viewer=$('#viewer')
const two=n=>String(n).padStart(2,'0')
const duration=v=>Math.floor(v.seconds/60)+':'+two(v.seconds%60)
const formats={films:'创意短片',art:'每日一图',saved:'我的收藏'}
let all=[], list=[], tab='films', activeTag='', sort=0, slide=0, current, toastTimer
let featureCount=3, saved=new Set()
try {saved=new Set(JSON.parse(localStorage.getItem(prefix)||'[]'))}catch{}
const features=[
 ['大象练习轻一点','当大象踮起脚尖，地板也悄悄松了手。','elephant'],
 ['月亮今晚休假','海面上漂着一只浴缸。今晚，月亮也要泡个澡。','moon'],
 ['把闪电熨平','一只蜗牛，花了一整个下午，把一道闪电熨平。','lightning']
]
function refresh(){lucide.createIcons()}
function hero(){
 const box=$('#feature')
 if(tab!=='films'||!$('#searchbox').hidden || activeTag){box.innerHTML='';return}
 const pool=features.map(([name,desc,key],i)=>({desc,key,item:all.find(v=>v.file.id===['story-6919dc8870e8.mp4','film-24d178289b39.mp4','story-0797abe867cb.mp4'][i])})).filter(x=>x.item)
 if(!pool.length){box.innerHTML='';return}
 featureCount=pool.length
 slide=(slide+featureCount)%featureCount
 const {desc,key,item}=pool[slide],title=esc(item.title)
 box.innerHTML=`<div class="hero">
  <div class="heroText">
   <div class="kicker">一休冥想　·　精选<span>Yixiu Meditation</span></div>
   <h1>${title}</h1><p>${desc}</p>
   <button class="play" data-open="${item.key}">${icon('play')} 播放短片 <small>${duration(item)}</small></button>
   <div class="featureend"><b>${two(slide+1)}</b><div class="rule"><i style="margin-left:${slide*100/featureCount}%"></i></div><span>${two(featureCount)}</span>
   <button class="circ" aria-label="上一部精选" data-slide="-1">${icon('arrow-left')}</button><button class="circ" aria-label="下一部精选" data-slide="1">${icon('arrow-right')}</button></div>
  </div><button class="reel" data-open="${item.key}" aria-label="播放精选短片 ${title}">${[0,1,2].map(n=>'<span><img fetchpriority="high" alt="" src="asset/'+key+n+'.jpg"></span>').join('')}</button></div>`
}
function hearts(item) {
 return '<button class="save" data-save="'+item.key+'" aria-label="'+(saved.has(item.key)?'取消收藏':'收藏')+esc(item.title)+'" aria-pressed="'+saved.has(item.key)+'">'+icon('heart')+'</button>'
}
function card(v){
 const cover=v.thumb||v.file
 return `<article><button data-open="${v.key}" aria-label="${v.video?'播放':'查看'} ${esc(v.title)}" class="poster ${v.video?'film':''}">
 <img alt="${esc(v.alt||v.title)}" loading="lazy" decoding="async" src="${media(cover)}">
 ${v.video?`<span class="duration">${icon("play")}${duration(v)}</span>`:''}</button>
 ${hearts(v)}
 <div class="cardtext"><h3><button data-open="${v.key}">${esc(v.title)}</button></h3>
 <a aria-label="下载 ${esc(v.title)}" download="${esc(v.file.name)}" href="${media(v.file)}">${icon("download")}</a></div>
 <p>${v.day.replaceAll('-','.')}　·　${v.video?(v.transcript?'英文旁白 · 双语字幕':'创意短片'):'每日一图'}</p>
 <div class="tagline"><button data-open="${v.key}" title="查看配文与话题">${esc(v.tags.slice(0,2).join('  '))}</button></div></article>`
}
function paint(){
 tab=Object.hasOwn(formats,location.hash.slice(1))?location.hash.slice(1):'films'
 for(const a of document.querySelectorAll('nav a')){a.classList.toggle('active',a.id===tab);if(a.id===tab)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')}
 const group=all.filter(v=>tab==='saved'?saved.has(v.key):tab==='films'?v.video:!v.video)
 const filter=tab==='films'?['全部','奇想日常','动物主角','城市与自然',...(group.some(v=>v.transcript)?['双语新片']:[])]:tab==='art'?['全部',...new Set(group.map(x=>Number(x.day.slice(5,7))+' 月'))]:['全部','视频','图片']
 const query=$('#query').value.trim().toLowerCase()
 list=group.filter(v=>(!activeTag||v.genre===activeTag||(activeTag==='双语新片'&&v.transcript)||(activeTag==='视频'&&v.video)||(activeTag==='图片'&&!v.video))&&(!query||[v.title,v.day,v.caption,v.transcript,v.genre].join(' ').toLowerCase().includes(query)))
 if(sort) list.sort((a,b)=>(sort===1?1:-1)*b.day.localeCompare(a.day))
 hero()
 $('#heading').innerHTML=formats[tab]+'<sup>'+list.length+'</sup>'
 $('#filters').innerHTML=filter.map((name,i)=>`<button class="${(activeTag||'全部')===name?'active':''}" data-filter="${i?esc(name):''}">${name}</button>`).join('')
 $('#order').innerHTML=icon(sort===2?'arrow-up-narrow-wide':'arrow-down-wide-narrow')+['推荐顺序','最新在前','最早在前'][sort]
 $('#grid').innerHTML=list.map(card).join('')
 $('#results').innerHTML=list.length?'':'<p class="empty">'+(tab==='saved'&&!group.length?'点作品右上角的爱心，收藏会保存在当前浏览器。':'没有找到匹配的作品。试试其他关键词。')+'</p>'
 refresh()
}
function tell(msg){
 clearTimeout(toastTimer);$('#notice').textContent=msg;toastTimer=setTimeout(()=>$('#notice').textContent='',1600)
}
function show(key,original=false){
 current=list.find(v=>v.key===key)
 if(!current)return
 const v=current, pos=list.indexOf(v),selected=original?v.alternate:v.file,file=media(selected)
 const caption=v.caption.replace(/#[\p{L}\p{N}_]+/gu,'').trim()
 viewer.innerHTML=`<div class="viewerInner">
 <div class="frame">${v.video?`<video controls playsinline autoplay src="${file}" poster="${media(v.thumb)}" aria-label="${esc(v.title)}"></video>`:`<img alt="${esc(v.alt)}" src="${file}">`}</div>
 <div class="details">
 <div class="detailtop"><span>${v.day}　·　${esc(v.captionSource||'Instagram 原配文')}</span><button class="close" data-close aria-label="关闭">${icon('x')}</button></div>
 <h2>${esc(v.title)}</h2>
 ${v.alternate?`<div class="versionChoice"><button data-ver="new" aria-pressed="${!original}">英语旁白 · 中英字幕</button><button data-ver="old" aria-pressed="${original}">历史原片</button></div>`:''}
 <div class="copytext"><p>${esc(caption)}</p><p class="hashtags">${esc(v.tags.join(' '))}</p></div>
 <div class="actions">
 <button data-copy="full">${icon('copy')}复制文案和标签</button>
 <button data-copy="tags">只复制标签</button>
 <a href="${file}" download="${esc(selected.name)}">${icon('download')}下载${v.video?'短片':'图片'}</a>
 ${v.subtitle&&!original?`<a href="${media(v.subtitle)}" download="${esc(v.subtitle.name)}">下载字幕</a>`:''}
 </div>${v.transcript&&!original?'<details><summary>中英字幕</summary><p>'+esc(v.transcript)+'</p></details>':''}
 <div class="pager"><button data-step="-1">${icon('arrow-left')}上一个</button><small>${pos+1} / ${list.length}</small><button data-step="1">下一个${icon('arrow-right')}</button></div>
 </div></div>`
 if(!viewer.open)viewer.showModal()
 viewer.scrollTop=0
 viewer.querySelector('.close').focus({preventScroll:true})
 refresh()
}
function step(n){
 show(list[(list.indexOf(current)+n+list.length)%list.length].key)
}
viewer.addEventListener('close',()=>{
 viewer.innerHTML='';current=null
 const url=new URL(location.href)
 if(url.searchParams.has('film')){url.searchParams.delete('film');history.replaceState(null,'',url)}
})
viewer.addEventListener('click',e=>{if(e.target===viewer){const r=viewer.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)viewer.close()}})
let start
viewer.addEventListener('touchstart',e=>{start=e.touches[0]},{passive:true})
viewer.addEventListener('touchend',e=>{
 if(!start||e.target.closest('video,button,a'))return
 const t=e.changedTouches[0], dx=t.clientX-start.clientX
 if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(t.clientY-start.clientY)*1.7)step(dx<0?1:-1)
 start=null
},{passive:true})
document.addEventListener('click',async e=>{
 const b=e.target.closest('button')
 if(!b)return
 const d=b.dataset
 if(d.open)show(d.open)
 if(d.ver)show(current.key,d.ver==='old')
 if('close' in d)viewer.close()
 if(d.step)step(Number(d.step))
 if(d.save){
  const has=saved.has(d.save)
  has?saved.delete(d.save):saved.add(d.save)
  try{localStorage.setItem(prefix,JSON.stringify([...saved]));tell(has?'已取消收藏':'已收藏到本机')}catch{tell('收藏仅在本次浏览期间有效')}
  if(tab==='saved')paint()
  else {b.outerHTML=hearts(all.find(v=>v.key===d.save));refresh()}
 }
 if('filter' in d){activeTag=d.filter;paint()}
 if(d.slide){slide=(slide+Number(d.slide)+featureCount)%featureCount;hero();refresh()}
 if(d.copy){
  const text=d.copy==='full'?current.caption:current.tags.join(' ')
  try{await navigator.clipboard.writeText(text);b.textContent='已复制'}
  catch{const range=document.createRange();range.selectNodeContents($(d.copy==='full'?'.copytext':'.hashtags'));window.getSelection().removeAllRanges();window.getSelection().addRange(range);b.textContent='请手动复制'}
 }
})
$('#order').onclick=()=>{sort=(sort+1)%3;paint()}
function search(open){
 $('#searchbox').hidden=!open;$('#query').value='';paint()
 if(open){$('#query').focus();window.scrollTo(0,0)}
}
$('#find').onclick=()=>search($('#searchbox').hidden)
$('#clear').onclick=()=>search(false)
$('#query').oninput=paint
document.addEventListener('keydown',e=>{
 if(viewer.open){if(e.target.tagName!=='VIDEO'&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}return}
 if(e.key==='Escape'&&!$('#searchbox').hidden)search(false)
 if(e.key==='/'&&e.target.tagName!=='INPUT'){e.preventDefault();search(true)}
})
window.addEventListener('hashchange',()=>{if(viewer.open)viewer.close();sort=0;activeTag='';search(false);window.scrollTo(0,0)})
let collectionVersion=''
async function loadCollection(){
 if(viewer.open||document.hidden&&collectionVersion)return
 const res=await fetch('collection.json',{cache:'no-cache'})
 if(!res.ok)throw Error('加载失败')
 const data=await res.json(),version=JSON.stringify(data)
 if(collectionVersion===version||viewer.open)return
 const first=!collectionVersion
 collectionVersion=version
 all=[...data.videoArchive.map(v=>({...v,video:true})),...data.dailyArtwork.map(v=>({...v,video:false,genre:Number(v.day.slice(5,7))+' 月'}))].map(v=>({...v,key:v.file.id,tags:v.caption.match(/#[\p{L}\p{N}_]+/gu)||[]}))
 paint()
 if(!first)return
 const requested=new URLSearchParams(location.search).get('film')
 const id=new URLSearchParams(location.search).get('work')
 const entry=id?list.find(v=>v.key===id):requested && list.find(v=>v.video && v.slug===requested)
 if(entry) show(entry.key)
}
function checkCollection(){
 loadCollection().catch(()=>{if(!collectionVersion)$('#results').innerHTML='<p class="empty">作品加载失败，请刷新页面再试。</p>'})
}
checkCollection()
if(location.hostname==='xs.wonderelian.com'||location.hostname==='127.0.0.1'){
 setInterval(checkCollection,120000)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkCollection()})
}
