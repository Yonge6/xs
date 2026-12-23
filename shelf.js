// Reuse the public collection's browser and player inside the workspace. No nested browsing context.
const Shelf=(()=>{
 let cleanup,requested=''
 const screen=()=>'<div class="pfSub"><h1>成品库</h1>'+'<div class="pfActions">'+btn('图 / 视频加 Logo','BrandExport.open()','stamp','outline')+(galleryPane==='private'?btn('查看公开作品',"go(12,'video')",'gallery-horizontal-end','outline'):btn('我的成品',"go(12,'private')",'lock-keyhole','outline'))+'</div></div>'+
  (galleryPane==='private'?gallery().replace(/^.*?<\/p>/s,''):'<xs-shelf></xs-shelf>')
 function reveal(key,pane){requested=key;go(12,pane)}
 function dispose(){cleanup?.();cleanup=null}
 function mount(){
  if(galleryPane==='private'){loadPreviews();return}
  const requestedKey=requested;requested=''
  const host=document.querySelector('xs-shelf'),scope=host.attachShadow({mode:'open'})
  const sectionTab=galleryPane==='image'?'art':galleryPane==='saved'?'saved':'films'
  const css=":host{--paper:#f8f8f3;--ink:#172f28;--line:#dfe3d9;--muted:#6b766f;--serif:\"Songti SC\",STSong,\"Source Han Serif SC\",\"Noto Serif CJK SC\",\"SimSun\",serif;--body:\"PingFang SC\",\"Hiragino Sans GB\",\"Microsoft YaHei\",sans-serif;color:var(--ink);background:var(--paper);font:14px/1.55 var(--body);font-synthesis-weight:none}\n*{box-sizing:border-box}body,h1,h2,h3,p{margin:0}a,button{color:inherit;text-decoration:none;cursor:pointer}button,input{background:none;border:none;font:inherit;padding:0}button,a{touch-action:manipulation}button,.tools,a.desk,.actions{display:inline-flex;align-items:center;justify-content:center;gap:9px}button,.desk{transition:color .18s,background .18s,border-color .18s}svg{width:18px;height:18px;stroke-width:1.65;flex:none}button:focus-visible,a:focus-visible{outline:3px solid #b98550;outline-offset:3px}.shell{width:min(1480px,91%);margin:auto}header{background:var(--paper);border-bottom:1px solid var(--line)}.mast,.identity,.bar,footer,.detailtop,.cardtext,.pager{display:flex;align-items:center;justify-content:space-between}.mast{height:82px;position:relative}.identity{gap:12px;font:700 21px/1.1 var(--serif);letter-spacing:.08em}.identity small{display:block;font:9px/1.1 Georgia;letter-spacing:.16em;margin-top:6px}.identity img{border-radius:12px}.tools{gap:22px}#find{padding:8px}#find svg{width:21px;height:21px}.desk{border:1px solid #aeb9af;padding:10px 17px;border-radius:30px;font-size:13px}.desk:hover{background:white}\n.bar{gap:24px;margin-bottom:22px}.bar h2{font:700 26px/1.4 var(--serif);letter-spacing:.025em;white-space:nowrap}.bar sup{font:15px Georgia;color:var(--muted);margin-left:8px;vertical-align:super}.filters{display:flex;align-items:center;gap:3px;margin-right:auto;flex-wrap:wrap}.filters button,#order{border-radius:22px;padding:8px 15px;color:#616f65;white-space:nowrap;font-size:13px}.filters button:hover,#order:hover,#find:hover{background:#ebece4}.filters button.active{background:#214439;color:#fff}#order{padding:8px 4px;margin-left:auto}#searchbox{padding:13px 17px;background:white;border-radius:10px;border:1px solid var(--line);margin:0 0 18px;align-items:center;gap:14px}#searchbox:not([hidden]){display:flex}input{flex:1;color:var(--ink);outline:none;min-width:0}\n#grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:32px 20px}article{min-width:0;position:relative}.poster{display:block;border-radius:12px;aspect-ratio:4/5;width:100%;position:relative;overflow:hidden;background:#e2e5dc}.poster img{object-fit:cover;width:100%;height:100%;display:block;transition:transform .55s cubic-bezier(.18,.65,.24,1)}.poster:hover img{transform:scale(1.045)}.poster.film{aspect-ratio:3/4}.poster.film:after{content:\"\";inset:60% 0 0;position:absolute;background:linear-gradient(transparent,#051a184d)}.duration,.save{position:absolute;z-index:1;display:flex;align-items:center;justify-content:center;gap:6px;background:#0a171c70;color:white;backdrop-filter:blur(10px)}.duration{left:12px;bottom:12px;border-radius:20px;padding:6px 10px;font:12px var(--body)}.duration svg{width:11px;height:11px;fill:currentColor}.save{top:12px;right:12px;border-radius:50%;width:32px;height:32px;background:#10201c55}.save svg{width:16px}.save[aria-pressed=true]{color:#fff2d8;background:#9e522f}.save[aria-pressed=true] svg{fill:currentColor}.save:hover{background:#1f392dcc}.cardtext{gap:6px;padding-top:11px}.cardtext h3{font:550 16px/1.55 var(--body);text-align:left;letter-spacing:.01em}.cardtext button{justify-content:start;text-align:left}.cardtext a{color:#737e76;padding:5px;align-self:start;flex:none}.cardtext a:hover{color:var(--ink)}article p{font-size:12px;color:var(--muted);margin-top:2px}.empty{border-top:1px solid var(--line);text-align:center;padding:12vh 10px;color:var(--muted)}footer{margin-top:65px;border-top:1px solid var(--line);padding:28px 0;color:var(--muted);font-size:12px;gap:15px;flex-wrap:wrap}footer span:first-child{margin-right:auto;letter-spacing:.09em}\ndialog{border:0;border-radius:18px;max-height:94dvh;background:var(--paper);color:var(--ink);padding:0;width:min(960px,93vw);overscroll-behavior:contain}dialog::backdrop{background:#0b1815c9;backdrop-filter:blur(8px)}body:has(dialog[open]){overflow:hidden}.viewerInner{display:grid;grid-template-columns:55% 45%;min-width:0}.frame{min-height:0;display:grid;place-items:center;background:#08110f;position:relative}.frame>video,.frame>img{width:100%;display:block;height:min(84dvh,860px);object-fit:contain}.details{padding:30px;min-width:0;display:flex;flex-direction:column;gap:20px;max-height:min(84dvh,860px);overflow:auto}.detailtop{color:var(--muted);font-size:13px}.details h2{font:600 27px/1.4 var(--serif);overflow-wrap:anywhere}.details p{white-space:pre-line;overflow-wrap:anywhere;color:#4e5d53;line-height:1.8}.actions{justify-content:start;flex-wrap:wrap}.actions>*{border-radius:30px;padding:9px 14px;display:inline-flex;align-items:center;gap:7px;border:1px solid var(--line);font-size:13px}.actions a{background:var(--ink);color:white}.pager{margin-top:auto;border-top:1px solid var(--line);padding-top:16px;gap:5px}.pager small{color:var(--muted)}.close{width:34px;height:34px;background:#ebeee7;border-radius:50%}#notice:not(:empty){position:fixed;bottom:22px;left:50%;transform:translateX(-50%);z-index:8;background:var(--ink);color:white;border-radius:32px;padding:10px 18px;white-space:nowrap}\n\n@media(max-width:1120px){#grid{grid-template-columns:repeat(4,minmax(0,1fr));gap:24px 16px}.bar{gap:12px}.filters button{padding:7px 11px}.mast{height:72px}}\n@media(max-width:850px){.shell{width:92%}.bar{flex-wrap:wrap;gap:12px}.filters{order:4;width:100%;overflow:auto;scrollbar-width:none;flex-wrap:nowrap}#grid{grid-template-columns:repeat(3,minmax(0,1fr))}.details{padding:20px}.desk{padding:8px 12px}.tools{gap:8px}}\n@media(max-width:670px){.mast{height:68px}.identity{font-size:18px;gap:9px}.identity small{font-size:8px}.identity img{width:35px;height:35px}.tools{margin-top:-1px}.bar h2{font-size:22px}.bar{margin-bottom:14px}#grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:22px 12px}.cardtext{padding-top:8px}.cardtext h3{font-size:14px}.cardtext a{padding:3px 0 3px 3px}.cardtext a svg{width:16px}.save{top:8px;right:8px;width:29px;height:29px}.duration{bottom:9px;left:9px;padding:5px 9px;font-size:11px}.viewerInner{display:flex;flex-direction:column}.frame>video,.frame>img{height:56dvh}.details{max-height:none;overflow:visible;padding:17px;gap:14px}.details h2{font-size:21px}.detailtop{font-size:12px}.close{position:absolute;right:10px;top:10px;z-index:2;background:#172a23c9;color:white}.pager{order:-1;border:0;padding:0}.details p{font-size:13px}.actions>*{font-size:12px;padding:8px 12px}footer{font-size:10px;gap:8px}footer span:nth-child(2){display:none}}\n@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}\n.tagline button{font:12px/1.5 Georgia;color:#537464;margin-top:7px;text-align:left;overflow-wrap:anywhere;display:block}.tagline button:hover{text-decoration:underline}.copytext .hashtags{padding-top:14px;color:#396650}.actions button:hover{background:#ebeee7}.details summary{cursor:pointer}\n.versionChoice{display:flex;border-radius:26px;padding:3px;background:#e8ece5;flex-wrap:wrap;align-self:start}.versionChoice button{border-radius:24px;font-size:13px;padding:7px 13px}.versionChoice [aria-pressed=true]{color:white;background:var(--ink)}.frame video:focus{outline-offset:-4px}\n\n.tools{gap:9px}.tools .dark{background:#1b483d;border-color:#1b483d;color:white}.tools .dark:hover{background:#25604d}.tools .desk{border-radius:9px;padding:9px 14px}\n@media(max-width:960px){.tools{gap:5px}.tools .desk{padding:8px 9px}}\n@media(max-width:790px){.mast{height:68px}.mast .tools{gap:5px}}\n@media(max-width:430px){.tools .desk{font-size:12px;padding:7px 8px}.mast .identity{font-size:16px;gap:7px}.mast .identity small{font-size:7px}.mast #find{padding:6px}}\n@media(max-width:355px){.tools .desk{padding:7px 5px}.mast .identity img{width:30px;height:30px}.mast #find{padding:4px}.mast .identity{font-size:15px;gap:4px}}\n\n/* Two equal collection tabs, with a live contact strip for each medium. */\nmain.shell{padding-top:26px}\n.channels{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin:0 0 18px}\n.channels a{display:flex;align-items:center;justify-content:space-between;padding:10px 12px 10px 22px;border-radius:14px;border:1px solid #d6dfd5;background:#fff;color:#204538;font:700 21px/1.35 var(--serif);letter-spacing:.05em;white-space:nowrap}\n.channels small{display:block;letter-spacing:.02em;font:400 12px/1.5 var(--body);margin-top:5px;color:#60756b;font-variant-numeric:tabular-nums}\n.channels a.active{background:#19473a;border-color:#19473a;color:#fff}\n.channels .active small{color:#d6e7db}\n.channels a:hover{border-color:#41725f}\n.covers{display:flex;gap:4px;height:74px;justify-content:flex-end}\n.covers img{border-radius:6px;object-fit:cover;aspect-ratio:4/5;display:block;height:100%;transition:transform .2s}\n.channels a:hover .covers img:first-child{transform:translateY(-3px)}\n#saved{display:inline-flex;align-items:center;gap:6px;white-space:nowrap;background:transparent;padding:8px;color:#546c61;font-size:13px;border-radius:8px}\n#saved:hover,#saved.active{background:#e0eae2;color:#164437}\n#saved.active svg{fill:currentColor}\n.bar{gap:12px;margin-bottom:16px}\n#heading{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}\n#find{order:3;border-radius:50%}\n#order{margin-left:0}\n@media(max-width:1000px){\n .channels a{padding:10px 12px;font-size:18px}\n .covers{height:62px}\n .channels{gap:12px}\n}\n@media(max-width:850px){\n #order{margin-left:auto}\n .bar{gap:6px}\n .channels{margin-bottom:10px}\n}\n@media(max-width:650px){\n .channels{gap:10px}\n .channels a{padding:9px 10px;font-size:17px;flex-direction:column-reverse;align-items:stretch;gap:8px;border-radius:11px}\n .covers{width:100%;height:auto;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:3px}\n .covers img{width:100%;height:auto;aspect-ratio:4/5;border-radius:5px}\n .channels small{font-size:11px;margin-top:2px}\n .filters button{padding:7px 9px;font-size:12px}\n #saved{padding-left:6px}\n .bar{margin-bottom:10px}\n}\n@media(max-width:360px){.filters button{padding:7px 6px}}\n:host{display:block;min-width:0;background:transparent;--paper:#f7f8f5}\n#grid{grid-template-columns:repeat(auto-fill,minmax(min(185px,100%),1fr));gap:24px 16px}\n.bar{flex-wrap:wrap}.poster{width:100%}#viewer::backdrop{background:#112823bf}#notice{bottom:92px}\n@media(max-width:1120px) and (min-width:851px){.filters button{padding:7px 9px}.bar{gap:6px}}\n@media(max-width:670px){#grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:20px 11px}.filters{padding-bottom:3px}}\n@media(min-width:761px) and (max-width:900px){\n .covers{height:clamp(43px,calc(14vw - 64px),62px)}\n .channels a{padding-inline:9px}\n .channels small{font-size:11px}\n .filters{order:4;flex-basis:100%}\n #order{margin-left:auto}\n}\n"
  const markup="\n <nav class=\"channels\" aria-label=\"作品类别\">\n  <a href=\"#films\" id=\"films\"><span>创意短片<small></small></span><span class=\"covers\" aria-hidden=\"true\"></span></a>\n  <a href=\"#art\" id=\"art\"><span>每日一图<small></small></span><span class=\"covers\" aria-hidden=\"true\"></span></a>\n </nav>\n <div class=\"bar\"><h2 id=\"heading\"></h2><div class=\"filters\" id=\"filters\"></div><a id=\"saved\" href=\"#saved\"><i data-lucide=\"heart\"></i>我的收藏</a>\n <button id=\"find\" aria-label=\"搜索作品\" title=\"搜索作品\"><i data-lucide=\"search\"></i></button><button id=\"order\"><i data-lucide=\"arrow-down-wide-narrow\"></i>推荐顺序</button></div>\n <div id=\"searchbox\" hidden><i data-lucide=\"search\"></i><input id=\"query\" placeholder=\"搜索片名、日期、配文…\" autocomplete=\"off\" aria-label=\"搜索作品\"><button aria-label=\"关闭搜索\" id=\"clear\"><i data-lucide=\"x\"></i></button></div>\n <div id=\"results\" aria-live=\"polite\"></div>\n <div id=\"grid\"></div>\n <footer><span>一休冥想　 /　YIXIU MEDITATION</span><span>含 AI 辅助创作</span><button onclick=\"window.scrollTo({top:0,behavior:'smooth'})\">回到顶部<i data-lucide=\"arrow-up\"></i></button></footer>\n\n<dialog id=\"viewer\" aria-label=\"作品预览\"></dialog>\n<div id=\"notice\" aria-live=\"polite\"></div>\n"
  scope.innerHTML='<style>'+css+'</style>'+markup
  for(const [id,pane] of Object.entries({films:'video',art:'image',saved:'saved'})){
   scope.getElementById(id).href='#12/'+pane
  }
  const $=s=>scope.querySelector(s)
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")
const icon=name=>'<i data-lucide="'+name+'"></i>'
const media=f=>'asset/'+encodeURIComponent(f.id)
const prefix='xishan.saved.v1'
const viewer=$('#viewer')
const two=n=>String(n).padStart(2,'0')
const duration=v=>Math.floor(v.seconds/60)+':'+two(v.seconds%60)
const formats={films:'创意短片',art:'每日一图',saved:'我的收藏'}
let all=[], list=[], tab='films', activeTag='', sort=0, current, toastTimer
let saved=new Set()
try {saved=new Set(JSON.parse(localStorage.getItem(prefix)||'[]'))}catch{}
function refresh(){lucide.createIcons({root:scope})}
function updateChannels(){
 for(const id of ['films','art']){
  const group=all.filter(v=>v.video===(id==='films')).sort((a,b)=>b.day.localeCompare(a.day))
  const link=$('#'+id)
  link.querySelector('small').textContent=group.length+(id==='art'?' 张':' 支')+(group.length?' · '+group[0].day.slice(5).replace('-','.')+' 更新':'')
  link.querySelector('.covers').innerHTML=group.slice(0,3).map(v=>'<img alt="" src="'+media(v.thumb||v.file)+'">').join('')
 }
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
 tab=sectionTab
 for(const a of scope.querySelectorAll('.channels a,#saved')){a.classList.toggle('active',a.id===tab);if(a.id===tab)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')}
 const group=all.filter(v=>tab==='saved'?saved.has(v.key):tab==='films'?v.video:!v.video)
 const filter=tab==='films'?['全部','奇想日常','动物主角','城市与自然',...(group.some(v=>v.transcript)?['双语新片']:[])]:tab==='art'?['全部',...new Set(group.map(x=>Number(x.day.slice(5,7))+' 月'))]:['全部','视频','图片']
 const query=$('#query').value.trim().toLowerCase()
 list=group.filter(v=>(!activeTag||v.genre===activeTag||(activeTag==='双语新片'&&v.transcript)||(activeTag==='视频'&&v.video)||(activeTag==='图片'&&!v.video))&&(!query||[v.title,v.day,v.caption,v.transcript,v.genre].join(' ').toLowerCase().includes(query)))
 if(sort) list.sort((a,b)=>(sort===1?1:-1)*b.day.localeCompare(a.day))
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
 const stampButton=scope.ownerDocument.createElement('button')
 stampButton.type='button'
 stampButton.textContent='加 Logo'
 stampButton.onclick=()=>{viewer.close();BrandExport.open(selected,v)}
 viewer.querySelector('.actions').append(stampButton)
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
scope.addEventListener('click',async e=>{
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
scope.addEventListener('keydown',e=>{
 if(viewer.open){if(e.target.tagName!=='VIDEO'&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}return}
 if(e.key==='Escape'&&!$('#searchbox').hidden)search(false)
 if(e.key==='/'&&e.target.tagName!=='INPUT'){e.preventDefault();search(true)}
})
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
 updateChannels()
 paint()
 if(!first)return
 const requested=new URLSearchParams(location.search).get('film')
 const id=new URLSearchParams(location.search).get('work')
 const entry=id?list.find(v=>v.key===id):requested && list.find(v=>v.video && v.slug===requested)
 if(entry)show(entry.key);else if(requestedKey)show(requestedKey)
}
function checkCollection(){
 loadCollection().catch(()=>{if(!collectionVersion)$('#results').innerHTML='<p class="empty">作品加载失败，请刷新页面再试。</p>'})
}
  checkCollection()
  const timer=setInterval(()=>{if(!document.hidden)checkCollection()},120000)
  const check=()=>{if(!document.hidden)checkCollection()}
  document.addEventListener('visibilitychange',check)
  cleanup=()=>{
   clearInterval(timer);clearTimeout(toastTimer)
   document.removeEventListener('visibilitychange',check)
   if(viewer.open)viewer.close()
   viewer.innerHTML=''
  }
 }
 return {screen,mount,dispose,reveal}
})()
