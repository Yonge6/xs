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
  const css=":host{--paper:#f8f8f3;--ink:#172f28;--line:#dfe3d9;--muted:#6b766f;--serif:\"Songti SC\",STSong,\"Source Han Serif SC\",\"Noto Serif CJK SC\",\"SimSun\",serif;--body:\"PingFang SC\",\"Hiragino Sans GB\",\"Microsoft YaHei\",sans-serif;color:var(--ink);background:var(--paper);font:14px/1.55 var(--body);font-synthesis-weight:none}\n*{box-sizing:border-box}body,h1,h2,h3,p{margin:0}a,button{color:inherit;text-decoration:none;cursor:pointer}button,input{background:none;border:none;font:inherit;padding:0}button,a{touch-action:manipulation}button,.tools,a.desk,nav,.actions{display:inline-flex;align-items:center;justify-content:center;gap:9px}button,nav a,.desk{transition:color .18s,background .18s,border-color .18s}svg{width:18px;height:18px;stroke-width:1.65;flex:none}button:focus-visible,a:focus-visible{outline:3px solid #b98550;outline-offset:3px}.shell{width:min(1480px,91%);margin:auto}header{background:var(--paper);border-bottom:1px solid var(--line)}.mast,.identity,.bar,footer,.detailtop,.cardtext,.featureend,.pager{display:flex;align-items:center;justify-content:space-between}.mast{height:82px;position:relative}.identity{gap:12px;font:700 21px/1.1 var(--serif);letter-spacing:.08em}.identity small{display:block;font:9px/1.1 Georgia;letter-spacing:.16em;margin-top:6px}.identity img{border-radius:12px}nav{position:absolute;left:50%;transform:translateX(-50%);gap:34px;height:100%;white-space:nowrap}nav a{height:100%;display:flex;align-items:center;position:relative;color:var(--muted)}nav a.active,nav a:hover{color:var(--ink);font-weight:600}nav .active:after{content:\"\";position:absolute;inset:auto 5% -1px;height:2px;background:var(--ink)}.tools{gap:22px}#find{padding:8px}#find svg{width:21px;height:21px}.desk{border:1px solid #aeb9af;padding:10px 17px;border-radius:30px;font-size:13px}.desk:hover{background:white}\n#feature:empty{display:none}.hero{display:grid;grid-template-columns:39% 61%;margin:30px 0 40px;border-radius:18px;overflow:hidden;color:#fffcf0;background:#19372e;position:relative;isolation:isolate}.heroText{padding:clamp(26px,3.15vw,52px);display:flex;flex-direction:column;align-items:flex-start;justify-content:center;min-width:0;background:radial-gradient(ellipse at 115% 70%,#335448,transparent 80%)}.kicker{font-size:12px;display:flex;align-items:center;gap:14px;letter-spacing:.16em;color:#e5e8d9}.kicker:before{content:\"\";width:7px;height:7px;border-radius:50%;background:#eaab72}.kicker span{font:italic 14px Georgia;letter-spacing:.025em;opacity:.78}.hero h1{font:600 clamp(31px,3.35vw,55px)/1.3 var(--serif);margin:clamp(20px,2.4vw,42px) 0 12px;letter-spacing:.035em}.heroText p{font-size:clamp(13px,1vw,16px);color:#d0ddd2;letter-spacing:.04em;max-width:25em;line-height:1.95}.play{border-radius:30px;margin:clamp(22px,2.2vw,38px) 0 28px;background:#faf7eb;color:var(--ink);padding:13px 22px;font-weight:550}.play:hover{background:#fff}.play svg,.duration svg{width:14px;height:14px;fill:currentColor}.play small{margin-left:3px;opacity:.72;font:13px Georgia;font-variant-numeric:tabular-nums}.reel{display:grid;grid-template-columns:repeat(3,1fr);gap:2px;background:#18271e;position:relative;overflow:hidden;border:0}.reel img{width:100%;height:100%;object-fit:cover;min-height:0;min-width:0;position:absolute;inset:0;transition:transform .9s}.reel span{position:relative;display:block;height:100%;overflow:hidden}.reel:hover img{transform:scale(1.035)}.featureend{margin-top:auto;width:100%;gap:12px}.featureend b{font:16px Georgia}.featureend span{font:14px Georgia;color:#c6d3c9}.rule{height:1px;background:#ffffff36;flex:1;margin:0 7px}.rule i{display:block;height:1px;background:#f6f3df;width:33.333%}.circ{width:36px;height:36px;flex:none;border:1px solid #ffffff54;border-radius:50%}.circ:hover{background:#ffffff22}\n.bar{gap:24px;margin-bottom:22px}.bar h2{font:700 26px/1.4 var(--serif);letter-spacing:.025em;white-space:nowrap}.bar sup{font:15px Georgia;color:var(--muted);margin-left:8px;vertical-align:super}.filters{display:flex;align-items:center;gap:3px;margin-right:auto;flex-wrap:wrap}.filters button,#order{border-radius:22px;padding:8px 15px;color:#616f65;white-space:nowrap;font-size:13px}.filters button:hover,#order:hover,#find:hover{background:#ebece4}.filters button.active{background:#214439;color:#fff}#order{padding:8px 4px;margin-left:auto}#searchbox{padding:13px 17px;background:white;border-radius:10px;border:1px solid var(--line);margin:0 0 18px;align-items:center;gap:14px}#searchbox:not([hidden]){display:flex}input{flex:1;color:var(--ink);outline:none;min-width:0}\n#feature:empty+.bar{margin-top:36px}#grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:32px 20px}article{min-width:0;position:relative}.poster{display:block;border-radius:12px;aspect-ratio:4/5;width:100%;position:relative;overflow:hidden;background:#e2e5dc}.poster img{object-fit:cover;width:100%;height:100%;display:block;transition:transform .55s cubic-bezier(.18,.65,.24,1)}.poster:hover img{transform:scale(1.045)}.poster.film{aspect-ratio:3/4}.poster.film:after{content:\"\";inset:60% 0 0;position:absolute;background:linear-gradient(transparent,#051a184d)}.duration,.save{position:absolute;z-index:1;display:flex;align-items:center;justify-content:center;gap:6px;background:#0a171c70;color:white;backdrop-filter:blur(10px)}.duration{left:12px;bottom:12px;border-radius:20px;padding:6px 10px;font:12px var(--body)}.duration svg{width:11px;height:11px}.save{top:12px;right:12px;border-radius:50%;width:32px;height:32px;background:#10201c55}.save svg{width:16px}.save[aria-pressed=true]{color:#fff2d8;background:#9e522f}.save[aria-pressed=true] svg{fill:currentColor}.save:hover{background:#1f392dcc}.cardtext{gap:6px;padding-top:11px}.cardtext h3{font:550 16px/1.55 var(--body);text-align:left;letter-spacing:.01em}.cardtext button{justify-content:start;text-align:left}.cardtext a{color:#737e76;padding:5px;align-self:start;flex:none}.cardtext a:hover{color:var(--ink)}article p{font-size:12px;color:var(--muted);margin-top:2px}.empty{border-top:1px solid var(--line);text-align:center;padding:12vh 10px;color:var(--muted)}footer{margin-top:65px;border-top:1px solid var(--line);padding:28px 0;color:var(--muted);font-size:12px;gap:15px;flex-wrap:wrap}footer span:first-child{margin-right:auto;letter-spacing:.09em}\ndialog{border:0;border-radius:18px;max-height:94dvh;background:var(--paper);color:var(--ink);padding:0;width:min(960px,93vw);overscroll-behavior:contain}dialog::backdrop{background:#0b1815c9;backdrop-filter:blur(8px)}body:has(dialog[open]){overflow:hidden}.viewerInner{display:grid;grid-template-columns:55% 45%;min-width:0}.frame{min-height:0;display:grid;place-items:center;background:#08110f;position:relative}.frame>video,.frame>img{width:100%;display:block;height:min(84dvh,860px);object-fit:contain}.details{padding:30px;min-width:0;display:flex;flex-direction:column;gap:20px;max-height:min(84dvh,860px);overflow:auto}.detailtop{color:var(--muted);font-size:13px}.details h2{font:600 27px/1.4 var(--serif);overflow-wrap:anywhere}.details p{white-space:pre-line;overflow-wrap:anywhere;color:#4e5d53;line-height:1.8}.actions{justify-content:start;flex-wrap:wrap}.actions>*{border-radius:30px;padding:9px 14px;display:inline-flex;align-items:center;gap:7px;border:1px solid var(--line);font-size:13px}.actions a{background:var(--ink);color:white}.pager{margin-top:auto;border-top:1px solid var(--line);padding-top:16px;gap:5px}.pager small{color:var(--muted)}.close{width:34px;height:34px;background:#ebeee7;border-radius:50%}#notice:not(:empty){position:fixed;bottom:22px;left:50%;transform:translateX(-50%);z-index:8;background:var(--ink);color:white;border-radius:32px;padding:10px 18px;white-space:nowrap}\n@media(min-width:1450px){.hero{min-height:445px}}\n@media(max-width:1120px){#grid{grid-template-columns:repeat(4,minmax(0,1fr));gap:24px 16px}.bar{gap:12px}.filters button{padding:7px 11px}.hero{grid-template-columns:42% 58%}.reel span:nth-child(2){display:none}.reel{grid-template-columns:1fr 1fr}.mast{height:72px}nav{gap:20px}}\n@media(max-width:850px){.shell{width:92%}.hero{margin:22px auto 30px;grid-template-columns:47% 53%}.hero h1{font-size:28px}.heroText{padding:24px}.bar{flex-wrap:wrap;gap:12px}.filters{order:4;width:100%;overflow:auto;scrollbar-width:none;flex-wrap:nowrap}#grid{grid-template-columns:repeat(3,minmax(0,1fr))}.details{padding:20px}.desk{padding:8px 12px}nav{font-size:13px}.tools{gap:8px}}\n@media(max-width:670px){.mast{height:105px;align-items:flex-start;padding-top:15px}.identity{font-size:18px;gap:9px}.identity small{font-size:8px}.identity img{width:35px;height:35px}.tools{margin-top:-1px}nav{top:58px;width:100%;height:47px;justify-content:start;gap:30px;font-size:14px}.hero{margin:17px auto 24px;grid-template-columns:100%;border-radius:14px}.heroText{padding:19px 20px 18px;display:grid;grid-template-columns:1fr auto;gap:0 8px}.kicker{grid-column:1/-1;font-size:11px}.kicker span{font-size:12px}.hero h1{grid-column:1/-1;font-size:26px;margin:12px 0 6px}.heroText p{grid-column:1/-1;font-size:12px;max-width:none}.play{padding:10px 16px;font-size:13px;margin:18px 0 0;justify-self:start}.featureend{gap:7px;justify-content:end;align-self:end}.rule{display:none}.circ{width:31px;height:31px}.featureend b,.featureend span{font-size:12px}.reel{height:clamp(152px,46vw,236px);grid-template-columns:repeat(3,1fr);grid-row:1}.reel span:nth-child(2){display:block}.bar h2{font-size:22px}.bar{margin-bottom:14px}#grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:22px 12px}.cardtext{padding-top:8px}.cardtext h3{font-size:14px}.cardtext a{padding:3px 0 3px 3px}.cardtext a svg{width:16px}.save{top:8px;right:8px;width:29px;height:29px}.duration{bottom:9px;left:9px;padding:5px 9px;font-size:11px}.viewerInner{display:flex;flex-direction:column}.frame>video,.frame>img{height:56dvh}.details{max-height:none;overflow:visible;padding:17px;gap:14px}.details h2{font-size:21px}.detailtop{font-size:12px}.close{position:absolute;right:10px;top:10px;z-index:2;background:#172a23c9;color:white}.pager{order:-1;border:0;padding:0}.details p{font-size:13px}.actions>*{font-size:12px;padding:8px 12px}footer{font-size:10px;gap:8px}footer span:nth-child(2){display:none}}\n@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}\n.tagline button{font:12px/1.5 Georgia;color:#537464;margin-top:7px;text-align:left;overflow-wrap:anywhere;display:block}.tagline button:hover{text-decoration:underline}.copytext .hashtags{padding-top:14px;color:#396650}.actions button:hover{background:#ebeee7}.details summary{cursor:pointer}\n.versionChoice{display:flex;border-radius:26px;padding:3px;background:#e8ece5;flex-wrap:wrap;align-self:start}.versionChoice button{border-radius:24px;font-size:13px;padding:7px 13px}.versionChoice [aria-pressed=true]{color:white;background:var(--ink)}.frame video:focus{outline-offset:-4px}\n\n.tools{gap:9px}.tools .dark{background:#1b483d;border-color:#1b483d;color:white}.tools .dark:hover{background:#25604d}.tools .desk{border-radius:9px;padding:9px 14px}\n@media(max-width:960px){.mast nav{gap:16px;left:46%}.tools{gap:5px}.tools .desk{padding:8px 9px}}\n@media(max-width:790px){.mast{height:105px;align-items:flex-start;padding-top:15px}.mast nav{top:58px;height:47px;justify-content:start;gap:30px;left:0;transform:none}.mast .tools{gap:5px}}\n@media(max-width:430px){.tools .desk{font-size:12px;padding:7px 8px}.mast .identity{font-size:16px;gap:7px}.mast .identity small{font-size:7px}.mast #find{padding:6px}}\n@media(max-width:355px){.tools .desk{padding:7px 5px}.mast .identity img{width:30px;height:30px}.mast #find{padding:4px}.mast .identity{font-size:15px;gap:4px}}\n:host{display:block;min-width:0;background:transparent;--paper:#f7f8f5}.inbar{display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid var(--line);margin-bottom:20px}.inbar nav{position:static;transform:none;height:50px;width:auto;gap:24px}.inbar nav a{font-size:14px;color:#335548}.hero{margin:10px 0 28px}.heroText{padding:22px 28px}.hero h1{font-size:clamp(24px,2.3vw,38px)}#grid{grid-template-columns:repeat(auto-fill,minmax(min(185px,100%),1fr));gap:24px 16px}.bar{flex-wrap:wrap}.bar h2{font-size:22px}.poster{width:100%}#viewer::backdrop{background:#112823bf}#notice{bottom:92px}\n@media(max-width:1120px){.filters{order:4;flex-basis:100%;overflow:auto}.hero{grid-template-columns:48% 52%}.heroText{padding:18px}.featureend{gap:8px}.heroText h1{font-size:23px}.heroText p{font-size:13px}}\n@media(max-width:670px){#grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:20px 11px}.inbar nav{gap:18px}.inbar nav a{font-size:13px}.hero{grid-template-columns:100%}.heroText{padding:15px}.featureend{gap:5px}.heroText p{font-size:12px}.featureend span,.featureend b{display:none}.play{padding:8px 12px}.play small{display:none}.filters{padding-bottom:3px}.inbar{margin-bottom:12px}}\n"
  const markup="\n <div id=\"feature\"></div>\n <div class=\"bar\"><h2 id=\"heading\"></h2><div class=\"filters\" id=\"filters\"></div><button id=\"order\"><i data-lucide=\"arrow-down-wide-narrow\"></i>推荐顺序</button></div>\n <div id=\"searchbox\" hidden><i data-lucide=\"search\"></i><input id=\"query\" placeholder=\"搜索片名、日期、配文…\" autocomplete=\"off\" aria-label=\"搜索作品\"><button aria-label=\"关闭搜索\" id=\"clear\"><i data-lucide=\"x\"></i></button></div>\n <div id=\"results\" aria-live=\"polite\"></div>\n <div id=\"grid\"></div>\n <footer><span>一休冥想　 /　YIXIU MEDITATION</span><span>含 AI 辅助创作</span><button onclick=\"window.scrollTo({top:0,behavior:'smooth'})\">回到顶部<i data-lucide=\"arrow-up\"></i></button></footer>\n\n<dialog id=\"viewer\" aria-label=\"作品预览\"></dialog>\n<div id=\"notice\" aria-live=\"polite\"></div>\n"
  scope.innerHTML='<style>'+css+'</style><div class="inbar"><nav aria-label="作品类别"><a href="#12/video" id="films">创意短片</a><a href="#12/image" id="art">每日一图</a><a href="#12/saved" id="saved">我的收藏</a></nav><button id="find" aria-label="搜索作品">'+iconForSearch()+'</button></div>'+markup
  function iconForSearch(){return '<i data-lucide="search"></i>'}
  const $=s=>scope.querySelector(s)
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
function refresh(){lucide.createIcons({root:scope})}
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
 tab=sectionTab
 for(const a of scope.querySelectorAll('nav a')){a.classList.toggle('active',a.id===tab);if(a.id===tab)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')}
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
