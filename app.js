const $ = (q) => document.querySelector(q),
  dlg = $("dialog"),
  esc = (s) =>
    String(s ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
const icon = (i) => '<i data-lucide="' + i + '"></i>',
  btn = (s, f, i = "", c = "") =>
    '<button type="button" class="' +
    c +
    '" onclick="' +
    f +
    '">' +
    (i ? icon(i) : "") +
    s +
    "</button>",
  badge = (i, n = 0) =>
    '<span class="badge c' + (n % 4) + '">' + icon(i) + "</span>",
  tag = (s, c = "") => '<span class="tag ' + c + '">' + esc(s) + "</span>",
  opt = (a, v) =>
    a
      .map(
        (x) =>
          "<option " + (x === v ? "selected" : "") + ">" + esc(x) + "</option>",
      )
      .join(""),
  field = (n, t, v = "", k = "text", req = false) =>
    "<label>" +
    t +
    (Array.isArray(k)
      ? '<select name="' + n + '">' + opt(k, v) + "</select>"
      : k === "area"
        ? '<textarea name="' +
          n +
          '" ' +
          (req ? "required" : "") +
          ">" +
          esc(v) +
          "</textarea>"
        : '<input name="' +
          n +
          '" type="' +
          k +
          '" value="' +
          esc(v) +
          '" ' +
          (req ? "required" : "") +
          ">") +
    "</label>",
  check = (n, t) =>
    '<label><input type="checkbox" required name="' +
    n +
    '"> ' +
    t +
    "</label>";
const nav = [
    "工作台",
    "图文创作",
    "视频创作",
    "内容管理",
    "创始人 IP",
    "品牌资料库",
    "语料库",
    "积分中心",
    "体验套餐",
    "工作区设置",
    "内容企划",
    "发布复盘",
    "成品库","每日自动化","流量增长", "品牌与项目", "推广物料", "管理后台", "运营日历", "账号管理", "获客看板",
  ],
  icons = [
    "layout-dashboard",
    "square-pen",
    "video",
    "folder-open",
    "user-round",
    "library-big",
    "messages-square",
    "coins",
    "calculator",
    "settings-2",
    "layers",
    "chart-no-axes-combined",
    "gallery-horizontal-end","calendar-clock","chart-no-axes-combined", "panels-top-left", "images", "shield-check", "calendar-days", "contact-round", "chart-pie",
  ];
const types = [
    "小红书笔记",
    "公众号长文",
    "朋友圈图文",
    "商品详情图文",
    "UGC 带货",
    "数字人口播",
    "商品卖点",
    "品牌展示",
  ],
  symbols = [
    "notebook-pen",
    "newspaper",
    "images",
    "shopping-bag",
    "shopping-cart",
    "mic",
    "package",
    "clapperboard",
  ],
  details = [
    "场景切入 · 图文种草",
    "观点展开 · 长文叙事",
    "日常分享 · 私域互动",
    "细节展示 · 引导咨询",
    "生活场景 · 演示转化",
    "人物出镜 · 观点表达",
    "细节特写 · 功能演示",
    "品牌故事 · 视觉氛围",
  ];
const cats = [
  {
    人物档案: "姓名或称谓、行业角色、可公开履历、时间线",
    人类图: "类型、策略、权威、人生角色、定义、轮回交叉",
    表达底色: "本人认可的表达节奏、价值观、常用比喻、避免的语气",
    创业故事: "时间、转折、真实细节、得到的启发、可核实出处",
    观点与边界: "坚持与反对、争议话题、私生活禁区、可公开范围",
  },
  {
    品牌定位: "名称、别名、使命、愿景、定位、口号、差异化",
    历史与团队: "创立背景、里程碑、创始人关系、资质、权威出处",
    目标客群: "核心用户、需求、场景、顾虑、购买决策链",
    产品与服务: "SKU、规格、成分、用途、价格、库存、售后、有效期",
    卖点与证据: "卖点、证据原文、报告编号、适用条件、允许说法",
    视觉规范: "Logo 源文件、色值、字体许可、版式、包装、禁用规则",
    影像与声音: "实拍、场景、人物、声音、音乐、肖像许可范围",
    文案与调性: "品牌人格、关键词、惯用语、禁用词、正反例",
    案例与口碑: "真实场景、结果、原始记录、脱敏和客户授权",
    渠道与栏目: "平台、账号、受众、栏目、规格、频次、审核人",
    活动与转化: "活动价、时效、链接、咨询路径、跟进人",
    合规与授权: "商标、行业限制、版权、地域、可用渠道、撤回方式",
    竞品与复盘: "差异、历史内容、曝光、咨询、成交、复盘结论",
  },
  {
    创始人访谈: "问题、原话、说话人、时间码",
    口述与直播: "录音、逐字稿、口头禅、停顿、可摘录片段",
    历史作品: "原文、标题、平台、发布时间、作者、表现",
    客户问答: "脱敏提问、顾虑、标准回答、证据",
    销售对话: "场景、异议、回应、结果，请脱敏",
    用户反馈: "授权评价原文、来源、可使用范围",
    行业资料: "报告、发布方、日期、可引用段落",
    风格样本: "喜欢和不喜欢的写法、原因、原创改写要求",
    修改记录: "原稿、定稿、调整原因、适用范围",
  },
];
let S,
  B,
  page = 0,
  channels = [],
  models = [],
  cat = -1,
  filter = "",
  busy = false;
const now = () =>
    new Date()
      .toLocaleString("sv-SE", { timeZone: "Asia/Shanghai" })
      .slice(0, 16),
  month = () => now().slice(0, 7);
function brand(name) {
  return {
    name,
    items: [],
    jobs: [],
    plan: 0,
    base: 300,
    paid: 0,
    month: month(),
    logs: [[now(), "试用赠送", 300, 300]],
    cost: null,
  };
}
function demo() {
  let b = brand("山隐茶事 · 示例");
  [
    [0, "人物档案", "林舟 · 主理人", "制茶家庭长大，关注日常饮茶习惯。"],
    [0, "表达底色", "先讲现场，再讲观点", "用短句，少形容词，不说教。"],
    [1, "品牌定位", "山隐茶事", "给城市上班族的日常茶，主张轻松泡、慢慢喝。"],
    [1, "产品与服务", "春山白茶", "独立小袋装，每袋 3 克。"],
    [
      1,
      "视觉规范",
      "松绿与米白",
      "米白背景、自然侧光、松绿色包装，保留茶叶纹理。",
    ],
    [2, "创始人访谈", "办公室的一杯茶", "泡茶这件事，不必等到有空。"],
    [2, "客户问答", "办公桌上如何冲泡", "用一只透明杯，先放茶再注水。"],
  ].forEach(([g, c, t, v]) =>
    b.items.push({
      g,
      c,
      t,
      v,
      status: "已确认",
      source: "虚构示例",
      scope: "仅内部",
    }),
  );
  b.jobs = [
    ["一只杯子，泡出春天的味道", 0, 1],
    ["办公室拆袋冲泡演示", 4, 0],
    ["为什么我们坚持做小袋茶", 1, 2],
    ["从茶山到茶桌", 7, 0],
  ].map(([title, k, s]) => ({
    title,
    k,
    s,
    time: now(),
    text:
      "示例草稿 · " +
      title +
      "\n\n泡茶这件事，不必等到有空。\n今天从一只透明杯和一袋春山白茶开始。",
    refs: "示例资料",
  }));
  return b;
}
// The active workspace owns its previews. Only the main Yixiu workspace uses the public catalog.
const Latest=(()=>{
 let cleanup
 const types=['image','video']
 const name=k=>k==='image'?'最新图文':'最新短片'
 const label=k=>k==='image'?'查看大图':'播放短片'
 const timeOf=t=>String(t||'').slice(0,16)
 function sources(work,lib){
  const lists={image:[],video:[]}
  if(lib){
   for(const [k,list] of [['image',lib.dailyArtwork],['video',lib.videoArchive]]){
    lists[k]=list.filter(x=>!x.hidden)
   }
  }
  for(const job of work.jobs||[])for(const file of job.files||[]){
   if(!/^(?:g|p)-[a-f0-9-]{36}$/.test(file.id))continue
   const k=file.type==='video/mp4'?'video':/^image\/(?:png|webp|jpeg)$/.test(file.type)?'image':''
   if(!k)continue
   lists[k].push({private:true,file,day:timeOf(file.time||job.time),title:job.title||file.name,caption:job.caption||job.text||'',seconds:file.seconds})
  }
  // Stable ordering keeps the service’s newest-first order for same-day public films.
  for(const k of types)lists[k].sort((a,b)=>b.day.slice(0,10).localeCompare(a.day.slice(0,10))||Number(!!a.private)-Number(!!b.private)||b.day.localeCompare(a.day))
  return lists
 }
 function dispose(){cleanup?.();cleanup=null}
 function mount(){
  dispose()
  const hero=$('.hero'),work=B,main=Portfolio.daily(),session=XS.session
  if(!hero)return
  const rail=document.createElement('div')
  rail.className='newWorks'
  rail.setAttribute('aria-label','最新作品')
  const copy=document.createElement('div')
  copy.className='newIntro'
  let modal,urls=[],signature='',loading=false,closed=false
  function release(){for(const uri of urls)URL.revokeObjectURL(uri);urls=[]}
  function close(){
   if(!modal)return
   const el=modal;modal=null
   el.querySelector('video')?.pause()
   el.close();el.remove()
   if(!closed)paint()
  }
  function show(row,k,url){
   if(closed||!url)return
   close()
   const el=modal=document.createElement('dialog'),video=k==='video'
   el.className='newViewer'+(video?' newPlayer':'')
   el.setAttribute('aria-label',row.title)
   el.innerHTML='<div class="newViewMedia"></div><div class="newDetail"><div class="newDate">'+name(k)+'　·　'+esc(row.day.slice(0,10))+'</div><h2>'+esc(row.title)+'</h2><p>'+esc(row.caption||row.alt||'')+'</p><div class="newOptions">'+(row.caption?'<button type="button" class="primary" data-copy>'+icon('copy')+'复制文案</button>':'')+'<a class="outline" download="'+esc(row.file.name||row.title)+'" href="'+esc(url)+'">'+icon('download')+'下载'+(video?'短片':'图片')+'</a></div></div><button type="button" class="newClose" aria-label="关闭预览" autofocus>'+icon('x')+'</button>'
   const media=document.createElement(video?'video':'img')
   if(video){media.controls=true;media.playsInline=true;media.setAttribute('aria-label',row.title)}
   else media.alt=row.alt||row.title
   media.src=url
   el.querySelector('.newViewMedia').append(media)
   el.querySelector('.newClose').onclick=close
   el.onclick=e=>{if(e.target===el)close()}
   el.onclose=()=>{if(modal===el)close()}
   el.querySelector('[data-copy]')?.addEventListener('click',async e=>{
    const button=e.currentTarget
    try{await navigator.clipboard.writeText(row.caption);button.textContent='已复制'}
    catch{const range=document.createRange();range.selectNodeContents(el.querySelector('p'));const selection=getSelection();selection.removeAllRanges();selection.addRange(range);button.textContent='已选中，请复制'}
   })
   document.body.append(el);el.showModal();lucide.createIcons({root:el})
   if(video)media.play().catch(()=>{})
  }
  function tile(row,k,total){
   const card=document.createElement('article'),video=k==='video'
   card.className='newWork newWork-'+k
   const title=esc(row.title||row.file.name)
   card.innerHTML='<button class="newPoster" type="button" aria-label="'+label(k)+' · '+title+'" title="'+title+'"></button><button type="button" class="newCaption" aria-label="打开'+(video?'视频':'图文')+'成品库，'+total+' 份"><span><b>'+name(k)+'</b><span>'+esc(row.day.slice(5,10).replace('-',' / '))+'</span></span>'+icon('arrow-up-right')+'</button>'
   const trigger=card.querySelector('.newPoster')
   card.querySelector('.newCaption').onclick=()=>go(12,row.private&&main?'private':k)
   const useVideo=video&&!row.thumb
   const media=document.createElement(useVideo?'video':'img')
   if(useVideo){media.preload='metadata';media.muted=true;media.playsInline=true}
   else{media.alt=row.alt||row.title;media.fetchPriority='high'}
   trigger.append(media)
   if(video){
    const duration=Math.round(Number(row.seconds)||0)
    trigger.insertAdjacentHTML('beforeend','<span class="newPlay">'+icon('play')+(duration>0?Math.floor(duration/60)+':'+String(duration%60).padStart(2,'0'):'')+'</span>')
   }
   const failed=()=>{if(trigger.isConnected)trigger.innerHTML='<span class="newFailed">'+title+'<br>点击查看</span>'}
   media.onerror=failed
   function ready(url){
    trigger.onclick=()=>show(row,k,url)
    media.src=row.thumb?XS.asset(row.thumb.id):url+(useVideo?'#t=0.1':'')
   }
   if(!row.private)ready(XS.asset(row.file.id))
   else{
    trigger.disabled=true
    Portfolio.read(row.file).then(blob=>{
     if(closed||!trigger.isConnected)return
     const url=URL.createObjectURL(blob);urls.push(url);ready(url);trigger.disabled=false
    }).catch(()=>{if(trigger.isConnected){trigger.textContent='读取失败，点击重试';trigger.disabled=false;trigger.onclick=()=>{signature='';paint()}}})
   }
   return card
  }
  function paint(){
   if(closed||work!==B||!hero.isConnected||modal)return
   const lists=sources(work,main?session.lib:null)
   const next=JSON.stringify(types.map(k=>[lists[k][0],lists[k].length]))
   if(signature===next)return
   signature=next
   release()
   rail.replaceChildren()
   for(const k of types)if(lists[k].length)rail.append(tile(lists[k][0],k,lists[k].length))
   if(rail.childElementCount){
    if(!copy.isConnected){
     for(const child of [...hero.children])if(child.tagName!=='CANVAS')copy.append(child)
     hero.append(copy,rail);hero.classList.add('hasNewWorks')
    }
    lucide.createIcons({root:rail})
   }else if(copy.isConnected){
    hero.classList.remove('hasNewWorks');hero.append(...copy.children);copy.remove();rail.remove()
   }
  }
  async function refresh(){
   if(closed||loading||document.hidden||modal||work!==B||!main)return
   loading=true
   try{
    const data=await (session.admin?XS.request('catalog'):XS.json('./collection.json'))
    if(closed||work!==B||!hero.isConnected)return
    session.lib=data;paint()
   }catch{/* Keep the last successfully loaded previews during a connection failure. */}
   finally{loading=false}
  }
  paint()
  const timer=main?setInterval(refresh,60000):null
  if(main){
   document.addEventListener('visibilitychange',refresh)
   window.addEventListener('pageshow',refresh)
   if(!session.freshCatalog)refresh()
  }
  session.freshCatalog=false
  cleanup=()=>{closed=true;clearInterval(timer);document.removeEventListener('visibilitychange',refresh);window.removeEventListener('pageshow',refresh);close();release()}
 }
 return {mount,dispose}
})()

// The seven selected products. Existing accounts, work, edits and plans always win.
async function seedWorks(state,{make,time,file}){
 const data=[
 ['yixiu','一休冥想','yixiu','yixiu-image2','免费试听','想在阅读或睡前安静片刻的人','用一段自然声建立每天的休息习惯','阅读时如何试听自然声？','用耳机低音量播放一段海浪声，读完一页，再决定要不要继续。','读完这一页，听一会儿海。','小红书 Instagram Pinterest TikTok YouTube'],
 ['buer','不二见己','buer-doudoulong','human-design-image2','应用下载','希望把日常反思变成行动的记录者','用 AI 对话整理日常困惑，积累个人成长档案','每天的反思怎样变成下一步行动？','从今天的一次犹豫开始，和不二见己聊聊当时的选择。回看成长档案，挑一件明天能做的小事。','今天哪一刻，你差一点说出了真实想法？','小红书 微信公众号 视频号'],
 ['wendao','三慢问道','wendao','wendao-image2','应用下载','想读懂古典原文的通勤读者','通过原文和不同层次的解读，逐句读懂经典','读不懂古文，可以从哪里开始？','先读一句原文，看看自己理解了什么，再对照三慢问道的不同解读。一次只读一句也可以。','今天只读一句，看看它和你的生活有什么关系。','微信公众号 视频号 小红书'],
 ['xiazi','虾子曰 昨日世界','xiazi','xiazi-image2','官网阅读','关心国际动态和双语阅读的读者','以双语图文呈现昨日热点，分开事实和观点','哪里可以用中英双语回看昨天的热点？','打开虾子曰昨日世界，先看画面和中文摘要，再对照英文表述。讨论观点之前，先核对事件来源。','昨天，哪件事值得我们再看一眼？','微信公众号 小红书 Instagram'],
 ['style-atlas','艺术风格图鉴','style-atlas','style-atlas-image2','官网探索','需要视觉参考的设计师和插画爱好者','并排比较艺术风格，让选参考图有据可依','怎样区分画面很相似的两种风格？','在图鉴里各找一个例子，先比较颜色，再看轮廓、笔触和空间。试着用三个词说出它们的差别。','把两张图放在一起，你最先看到哪处不同？','小红书 Pinterest Instagram'],
 ['noon','NOONFALL 正午','noonfall','noonfall','游戏试玩','喜欢空间推理和光影解谜的玩家','转动太阳，用影子为提灯人搭出前往灯塔的路','正午里提灯人过不去，怎样找到路？','先别急着移动提灯人。试着转动太阳，观察浮岛的影子在哪里接上，再走向灯塔。','如果桥是影子做的，你会把太阳移到哪边？','抖音 TikTok YouTube'],
 ['star','星涡信使','swirlstar-courier','swirlstar-night','游戏试玩','喜欢艺术探索和轻松骑行的玩家','在画中骑行，沿路收集星光、点亮小屋','星涡信使里可以怎样探索画作？','骑车进入画中，沿途寻找星光。点亮小屋后停一停，看看熟悉的画面里藏了哪些细节。','骑进星夜，把捡到的第一束光送到窗前。','小红书 Instagram TikTok']
 ]
 const brands=state.brands,first=brands[0]
 if(first?.selectedWorksVersion>=1||!first)return false
 const uid=()=>crypto.randomUUID(),now=time()
 const find=(list,name,site)=>list.find(b=>b.name===name||site&&b.site?.replace(/\/$/,'')===site)
 function create(name){const b=make(name);brands.push(b);return b}
 let games=find(brands,'游戏')

 for(const [key,name,icon,cover,goal,audience,intent,q,answer,copy,channels] of data){
  const site=key==='xiazi'?'https://xiazishuo.com':'https://'+key+'.wonderelian.com'
  const game=['noon','star'].includes(key)
  if(key==='xiazi'&&!games)games=create('游戏')
  if(game)games.projects??=[]
  let w=key==='yixiu'?first:find(game?games.projects:brands,name,site)
  if(!w){
   if(game){w={name,uid:uid(),jobs:[],items:[],ownLibrary:true};games.projects.push(w)}
   else w=create(name)
  }
  w.site??=site;w.goal??=goal;w.kind??='应用演示';w.intent??=intent
  w.networks??=channels.split(' ');w.materials??=[]
  const material=(kind,name,text,tags,asset,link=site)=>w.materials.push({uid:uid(),version:uid(),kind,name,text,tags,file:asset,time:now,link})
  if(!w.logo&&key!=='yixiu'&&w.logo!==null){
   w.logo=await file('app-icon-'+icon)
   material('品牌标识',name+' · 应用图标','来自个人官网的产品图标。',name,w.logo)
  }
  material('产品图片',name+' · 官网主视觉',intent,name,await file('project-'+cover),'https://wonderelian.com/zh/')
  material('推广文案',name+' · 首期选题',copy+'\n\n'+answer,channels)
  material('落地页',name+' · 产品入口',q,w.goal)
  if(!game||w.ownLibrary){
   w.items??=[]
   for(const [g,c,t,v] of [[1,'产品与服务',name,intent],[1,'品牌定位',name+' · 定位',intent],[1,'目标客群','建议受众',audience],[2,'客户问答',q,answer]]){
    if(!w.items.some(x=>x.c===c))w.items.push({g,c,t,v,uid:uid(),version:'v1',time:now,source:c==='目标客群'?'推广建议':site,status:c==='目标客群'||g===2?'待核实':'已确认',exp:'',scope:'仅内部'})
   }
  }
  if(key!=='yixiu'&&!w.growth&&w.site===site)w.growth={site,goal:w.goal,topics:[{id:uid(),q,intent:'了解产品',url:site+'/',source:site+'/',answer,action:w.goal,target:site+'/',origin:'推广建议'}],links:[],checks:[],search:null}
 }
 first.selectedWorksVersion=1
 return true
}

async function api(path,data) {
  if(path==="asset"&&XS.session.admin) return XS.request("file",data);
  if(path!=="state") throw Error("请登录管理员账号后再上传附件。当前未启用付费生成。");
  if(data) return XS.save(data);
  const session=await XS.open();
  session.freshCatalog=true;
  let state=session.admin?(await XS.request('workspace')).state:XS.guest();
  if(!state){
    const starter=brand("一休冥想");
    const rows=await XS.json('./examples.json');
    starter.items=rows.map((r,k)=>({...r,uid:"sample"+k,version:"v1",status:"已确认",time:now(),exp:"",scope:"仅内部"}));
    starter.jobs=session.lib.videoArchive.filter(v=>v.transcript&&!v.hidden).map(v=>({title:v.title,creative:true,k:7,s:1,time:v.day,text:v.transcript,caption:v.caption,tags:v.tags,files:[v.file],model:"Gemini",refs:"一休冥想 · 创意短片"}));
    state={rev:0,active:0,brands:[starter]};
    if(session.admin)state.rev=(await XS.save(state)).rev;
  }
  if(!session.admin&&state.brands[0].logo===undefined)state.brands[0].logo={id:'xs-public-yixiu',type:'image/png',name:'一休冥想.png'};
  if(!session.admin&&await seedWorks(state,{make:brand,time:now,file:async n=>({id:'work-'+n+'.webp',name:n+'.webp',type:'image/webp'})}))state.rev=(await XS.save(state)).rev;
  return {state,models:[],channels:[]};
}
function mountPortal(){
  const admin=XS.session.admin;
  if(page===17)Manager.mount();
  const header=document.querySelector('header');
  const group=header.querySelector('.flex:last-child');
  group.innerHTML='<button class="spaceMode" onclick="go(9)" title="查看保存方式">'+icon(admin?'cloud-check':'monitor')+'<span>'+(admin?'云端保存':'访客 · 本机保存')+'</span></button>'+
    (admin?btn('管理后台','go(17)','shield-check','spaceLink')+btn('退出','XS.leave()','log-out','spaceLink'):btn('登录','loginInline()','user-round','spaceLink'));
  header.querySelector('.mobile').setAttribute('aria-label','打开工作台菜单');
  if(page===0){Ops.home();Latest.mount()}
  lucide.createIcons();
}
function settings(){
  const admin=XS.session.admin;
  return head('工作区设置',admin?'管理账号 · 云端保存':'访客体验 · 本机保存')+
    '<div class="box"><h2>'+(admin?'管理员工作区':'体验工作区')+'</h2><p>'+
    (admin?'已保存的品牌、稿件和附件仅供登录后访问。开启审核后发布的计划会在审核通过且到达发布时间后执行。可在管理后台调整公开成品库。':'访客的资料和稿件只保存在当前浏览器，与管理员资料分开。请勿录入敏感信息。登录后使用独立云端工作区，不会自动导入访客稿件。')+
    '</p><p class="muted">当前可用模板创作、审核和手工复盘。积分为模拟额度，未接入支付、自动投放和付费生成。</p><div class="flex">'+btn(admin?'管理后台':'管理员登录',admin?'go(17)':'loginInline()','shield-check','spaceLink dark')+
    (admin?btn('退出登录','XS.leave()','log-out'):btn('重置体验数据','XS.reset()','rotate-ccw'))+'</div></div>';
}
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelector('aside').classList.remove('show')});
window.addEventListener('unhandledrejection',e=>{if(e.reason?.message)alert(e.reason.message)});
window.addEventListener('hashchange',()=>{
  if(['#art','#saved','#films'].includes(location.hash))go(12,location.hash==='#saved'?'saved':location.hash==='#art'?'image':'video');
});

const sync = async () => {
  try { S.rev = (await api("state", S)).rev; }
  catch(e){document.querySelector("header .spaceMode")?.replaceChildren("未保存 · 请刷新后重试");throw e;}
};
async function init() {
  const d = await api("state");
  channels = d.channels;
  models = d.models;
  S = d.state || { rev: 0, active: 0, brands: [demo()] };
  Portfolio.setActive();
  if (!d.state) await sync();
  await renew();
  if(/^#14\/[1-4]$/.test(location.hash))return Growth.open(+location.hash.slice(-1));
  go(+location.hash.slice(1).split("/")[0] || 0, location.hash.split("/")[1]);
}
const plans = ["基础版", "进阶版", "高级版"],
  quota = [300, 1200, 3600];
async function renew() {
  if (B.month !== month()) {
    B.month = month();
    B.base = quota[B.plan];
    B.logs.unshift([now(), "月度额度重置", B.base, B.base + B.paid]);
    await sync();
  }
}
function modal(title, html, fn, submit = "保存") {
  dlg.className = "";
  dlg.innerHTML =
    '<div class="row"><h2>' +
    title +
    "</h2>" +
    btn("", "dlg.close()", "x") +
    "</div><form>" +
    html +
    (fn ? '<button class="primary">' + submit + "</button>" : "") +
    "</form>";
  dlg.querySelector("form").onsubmit = async (e) => {
    e.preventDefault();
    if (!fn || busy) return;
    let el = e.submitter || dlg.querySelector("form .primary");
    busy = true;
    el.disabled = true;
    try {
      await fn(Object.fromEntries(new FormData(e.target)));
      dlg.close();
      go(page);
    } catch (err) {
      alert(err.message);
    } finally {
      el.disabled = false;
      busy = false;
    }
  };
  lucide.createIcons();
  dlg.showModal();
  dlg.scrollTop = 0;
}
function go(p, pane = "daily") {
  galleryPane = p === 12 && ["video","image","saved","private"].includes(pane) ? pane : "daily";
  filmFilter = "";
  if (p !== 10) studioDraft = null;
  if (p !== 11) reviewFilter = "";
  page = nav[p] ? p : 0;
  location.replace("#" + page + (galleryPane === "daily" ? "" : "/" + galleryPane));
  cat = -1;
  filter = "";
  $("aside").classList.remove("show");
  $("aside").innerHTML = studioMenu();
  $("header").innerHTML =
    '<div class="flex">' +
    btn(
      "",
      "document.querySelector('aside').classList.toggle('show')",
      "menu",
      "mobile",
    ) +
    '</div><div class="flex"><small class="desktop">本地工作区</small>' +
    btn(String(B.base + B.paid), "go(7)", "coins") +
    '<span class="avatar">溪</span></div>';
  render();
  mountPortal();
  window.scrollTo(0, 0);
}
function switchBrand(i){return Portfolio.enter(i)}
function addBrand(){Portfolio.newBrand()}
const head = (t, s) => "<h1>" + t + '</h1><p class="muted">' + s + "</p>",
  table = (h, rows) =>
    '<div class="box table"><table><thead><tr>' +
    h
      .split("|")
      .map((x) => "<th>" + x + "</th>")
      .join("") +
    "</tr></thead><tbody>" +
    rows
      .map(
        (a) => "<tr>" + a.map((x) => "<td>" + x + "</td>").join("") + "</tr>",
      )
      .join("") +
    "</tbody></table>" +
    (!rows.length ? '<p class="notice">暂无记录</p>' : "") +
    "</div>";
const states = ["草稿", "待审核", "已通过", "需修改"];
function jobs(home = false) {
  return table(
    "内容标题|内容类型|状态|更新时间|操作",
    B.jobs
      .map((j, i) => [
        badge(symbols[j.k], j.k) +
          btn(esc(j.title), "edit(" + i + ")", "", "jobLink"),
        (j.growthId?'搜索落地页':j.creative?'创意短片':types[j.k]),
        jobTag(j),
        esc(j.time),
        nextAction(j, i),
      ])
      .filter((_, i) => home || filter === "" || B.jobs[i].s === +filter)
      .slice(0, home ? 4 : undefined),
  );
}
function cards(indices) {
  return (
    '<div class="grid">' +
    indices
      .map(
        (k, i) =>
          '<button class="card" onclick="create(' +
          k +
          ')"><div class="row">' +
          badge(symbols[k], i) +
          "<small>" +
          icon("arrow-up-right") +
          "</small></div><b>" +
          types[k] +
          "</b><small>" +
          details[k] +
          "</small></button>",
      )
      .join("") +
    "</div>"
  );
}
function landscape() {
  const canvas = $("canvas");
  if (!canvas) return;
  const c = canvas.getContext("2d");
  canvas.width = 2400;
  canvas.height = 520;
  c.scale(2, 2);
  let seed = 87;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  c.fillStyle = "#de9972";
  c.beginPath();
  c.arc(910, 75, 31, 0, 7);
  c.fill();
  for (let n = 0; n < 6; n++) {
    let y = 0,
      pts = [],
      j = 0;
    for (let x = 0; x <= 1200; x++) {
      j = j * 0.95 + (rnd() - 0.5) * 3;
      y =
        115 +
        24 * n +
        Math.sin(x * 0.014 + n * 2) * 24 +
        Math.sin(x * 0.035 + n) * 8 +
        Math.sin(x * 0.092) * 2 +
        j +
        Math.max(0, 715 - x) * 0.35 -
        Math.max(0, x - 940) * 0.28;
      pts.push(y);
    }
    let grad = c.createLinearGradient(0, 65 + n * 25, 0, 210 + n * 22);
    grad.addColorStop(
      0,
      ["#b9cabb", "#9fb8ab", "#799e90", "#568477", "#345f56", "#19483f"][n],
    );
    grad.addColorStop(1, n < 4 ? "#e3ecdf" : "#6c9586");
    c.fillStyle = grad;
    c.beginPath();
    pts.forEach((v, x) => c.lineTo(x, v));
    c.lineTo(1200, 330);
    c.lineTo(0, 330);
    c.fill();
    if (n > 2)
      pts.forEach((v, x) => {
        if (rnd() > 0.54) {
          let h = rnd() * n * 3;
          c.beginPath();
          c.moveTo(x - 2, v + 3);
          c.lineTo(x, v - h);
          c.lineTo(x + 2, v + 3);
          c.fill();
        }
      });
  }
  c.strokeStyle = "#405f56";
  for (let i = 0; i < 7; i++) {
    let x = 675 + rnd() * 130,
      y = 40 + rnd() * 45;
    c.beginPath();
    c.moveTo(x - 6, y - 2);
    c.quadraticCurveTo(x - 1, y - 2, x, y + 2);
    c.quadraticCurveTo(x + 2, y - 3, x + 7, y - 4);
    c.stroke();
  }
  for (let i = 0; i < 56000; i++) {
    c.fillStyle = rnd() > 0.5 ? "#ffffff13" : "#203d3010";
    c.fillRect(rnd() * 1200, rnd() * 260, 1, 1);
  }
}
function render() {
  stopInlineDaily();Shelf.dispose();Ops.stop();Latest.dispose();
  releasePreviews();
  Portfolio.dispose();
  $("section").innerHTML = page===15 ? Portfolio.center() : page===16 ? Portfolio.shelf() :
    page>=18 ? Ops.screen() : page===17 ? Manager.screen() : page===13 ? dailyScreen() : page===14 ? growthScreen() : page === 12
      ? (Portfolio.daily() ? Shelf.screen() : gallery())
      : page === 10
        ? studio()
        : page === 11
          ? reviewPage()
          : page === 0
            ? ownerHome()
            : page < 3
              ? createMenu(page)
              : page === 3
                ? head(nav[page], "编辑、审核和导出文稿与分镜") +
                  '<div class="tabs">' +
                  ["全部", ...states]
                    .map((x, i) =>
                      btn(
                        x,
                        "filter=" + (i ? i - 1 : "''") + ";render()",
                        "",
                        String(filter) === (i ? String(i - 1) : "") ? "on" : "",
                      ),
                    )
                    .join("") +
                  "</div>" +
                  jobs()
                : page <= 6
                  ? library(page - 4)
                  : page === 7
                    ? wallet()
                    : page === 8
                      ? cost()
                      : settings();
  if (page === 8 && $("[name=tier]")) calcInit();
  if (page === 10 && studioDraft) bindStudio();
  if(page>=18)Ops.mount();else if([11,13,17].includes(page))Ops.prepare();
  if(page===13)startInlineDaily();
  if(page===14)mountGrowth();
  if(page===12&&Portfolio.daily()) Shelf.mount();else if(page===12)loadPreviews();
  if(page!==0)Portfolio.panel();
  workSection();
  Portfolio.menu();
  landscape();
  lucide.createIcons();
}
const usable = (r) =>
    r.status === "已确认" && (!r.exp || r.exp >= now().slice(0, 10)),
  expired = (r) => r.exp && r.exp < now().slice(0, 10);
function library(g) {
  const keys = Object.keys(cats[g]),
    a = B.items.filter((r) => r.g === g),
    done = keys.filter((c) => a.some((r) => r.c === c && usable(r))).length;
  return (
    head(
      nav[g + 4],
      [
        "人类图仅供本人确认表达偏好，不能作为经历、能力或健康的证据。",
        "按类别建立品牌档案。每类可录入多条记录，产品、活动与授权分别管理。",
        "保存原话、文稿与正反例。附件仅归档，供生成使用的部分请填入正文。",
      ][g],
    ) +
    '<div class="row"><div class="flex">' +
    tag("已确认 " + done + " / " + keys.length + " 类") +
    tag(a.length + " 条记录", "gray") +
    '</div><div class="flex">' +
    (!g ? btn("录入人类图", "chartForm()", "orbit", "outline") : "") +
    btn("录入资料", "record(" + g + ")", "plus", "primary") +
    '</div></div><div class="flex tabs">' +
    ["全部", ...keys]
      .map((c, i) =>
        btn(
          c + (i ? " · " + a.filter((r) => r.c === c).length : ""),
          "cat=" + (i - 1) + ";render()",
          "",
          cat === i - 1 ? "on" : "outline",
        ),
      )
      .join("") +
    "</div>" +
    (cat >= 0 ? '<p class="notice">' + cats[g][keys[cat]] + "</p>" : "") +
    '<input placeholder="检索标题、内容、来源" oninput="searchItems(this.value)"><br><div class="grid two">' +
    B.items
      .map((r, i) =>
        r.g !== g || (cat >= 0 && keys[cat] !== r.c)
          ? ""
          : '<article class="box"><div class="row">' +
            tag(r.c, "gray") +
            tag(expired(r) ? "已过期" : r.status, usable(r) ? "" : "warn") +
            "</div><h2>" +
            esc(r.t) +
            '</h2><p class="pre">' +
            esc(r.v.slice(0, 170)) +
            "</p><small>" +
            esc(r.source) +
            " · " +
            esc(r.scope) +
            '</small><div class="row">' +
            (r.id
              ? '<a href="' +
                XS.asset(r.id) +
                '" download="' +
                esc(r.file) +
                '">' +
                esc(r.file) +
                "</a>"
              : "<span></span>") +
            btn("编辑", "record(" + g + "," + i + ")", "pencil") +
            "</div></article>",
      )
      .join("") +
    "</div>"
  );
}
function searchItems(s) {
  document
    .querySelectorAll("article")
    .forEach(
      (x) =>
        (x.hidden = !x.textContent.toLowerCase().includes(s.toLowerCase())),
    );
}
function record(g, i = -1, pre = {}) {
  const r = B.items[i] || pre,
    keys = Object.keys(cats[g]);
  modal(
    "录入 · " + nav[g + 4],
    field("c", "分类", r.c || keys[cat], keys) +
      '<p id="hint" class="notice"></p>' +
      field("t", "标题 / SKU / 人物", r.t, "text", true) +
      field("v", "资料正文或转写摘录", r.v, "area", true) +
      field("source", "来源、版本与授权凭据", r.source, "text", true) +
      '<div class="grid two">' +
      field("status", "确认状态", r.status, ["待核实", "已确认", "已撤回"]) +
      field("scope", "允许使用范围", r.scope, [
        "仅内部",
        "已授权国内模型",
        "已授权指定境内外模型",
      ]) +
      "</div>" +
      field("exp", "到期日（可选）", r.exp, "date") +
      (XS.session.admin?field("asset","私有附件 ≤ 64 MB · 留空保留原附件","","file"):'<p class="muted">仅在当前浏览器保存文字资料。登录管理员账号后可上传附件。</p>') +
      (i >= 0 ? btn("删除记录", "removeRecord(" + i + ")", "trash-2") : ""),
    async (d) => {
      let { asset, ...data } = d;
      if (asset?.size) {
        data.id = (await api("asset", asset)).id;
        data.file = asset.name;
      }
      let row = {
        ...r,
        ...data,
        g,
        time: now(),
        uid: r.uid || crypto.randomUUID(),
        version: crypto.randomUUID(),
      };
      if (i < 0) B.items.unshift(row);
      else B.items[i] = row;
      await sync();
    },
  );
  let sel = dlg.querySelector("select");
  sel.onchange = () => ($("#hint").textContent = cats[g][sel.value]);
  sel.onchange();
}
async function removeRecord(i) {
  if (confirm("移除资料记录？已生成的稿件与附件仍保留。")) {
    B.items.splice(i, 1);
    await sync();
    dlg.close();
    go(page);
  }
}
function chartForm(){cat=1;record(0)}
const routes = [
  "图文编辑",
  "深度写作",
  "短文编辑",
  "产品编辑",
  "Higgsfield · UGC 场景优先评测",
  "授权数字人服务 · 对口型",
  "Seedance · 图生视频",
  "Gemini / Veo · 氛围镜头",
];
const shots = [
  ["封面标题", "场景痛点", "三个细节", "评论互动"],
  ["开篇故事", "核心观点", "事实与案例", "结尾行动"],
  ["当下细节", "真实感受", "轻量邀请"],
  ["首屏主张", "规格与证据", "使用方法", "下单与售后"],
  ["前 3 秒 · 日常困扰", "手持展示包装", "演示使用过程", "细节与购买提示"],
  ["正面开场", "核心观点", "插入产品画面", "口播收尾"],
  ["成品特写", "功能展示", "证据近景", "规格与购买"],
  ["环境远景", "人物和工艺", "品牌理念", "标志与落款"],
];
const rates = [8, 15, 5, 10, 20, 15, 12, 22],
  perSec = [0, 0, 0, 0, 40, 30, 25, 45];
function mediaInfo() {
  return (
    "<h2>制作规格</h2>" +
    table(
      "类型|制作步骤|参考积分",
      types
        .map((t, k) => [
          t,
          shots[k].join(" → "),
          rates[k] +
            " 分 / " +
            (k > 3 ? "脚本，成片另估 " + perSec[k] + " 分/秒" : "稿"),
        ])
        .slice(page === 1 ? 0 : 4, page === 1 ? 4 : 8),
    ) +
    '<p class="notice">' +
    (page === 2
      ? "审核通过后可按配置生成单镜头。整片合成待接入，按生成秒数单独预算，未发起渲染不扣成片积分。"
      : "当前输出正文和配图说明，审核通过后可按配置生成配图。") +
    "</p>" +
    btn("查看模型与配置", "go(9)", "settings-2", "outline")
  );
}
function create(k) {
  const vid = k > 3;
  let eligible = B.items
    .map((r, i) =>
      usable(r) && r.c !== "人类图"
        ? '<label><input type="checkbox" name="r' +
          i +
          '"> ' +
          esc(r.c + " · " + r.t + " / " + r.scope) +
          "</label>"
        : "",
    )
    .join("");
  modal(
    types[k] + " · 新建",
    '<p class="notice">' +
      routes[k] +
      "　｜　" +
      shots[k].join(" → ") +
      "</p>" +
      field("title", "想推广什么？", "", "text", true) +
      field(
        "brief",
        [
          "受众、场景与想分享的细节",
          "核心观点、论据与受众",
          "当下场景与表达目的",
          "规格、卖点与凭据",
          "目标人群、开场困扰、实物演示、购买入口",
          "出镜形象、口吻、语速、授权编号",
          "商品外观、核心卖点、实拍证明",
          "品牌故事、环境、人物、片尾标志",
        ][k],
        "",
        "area",
        true,
      ) +
      (vid
        ? '<div class="grid two">' +
          field("duration", "目标时长（秒）", "15", ["15", "30", "60"]) +
          field("ratio", "画幅", "9:16", ["9:16", "16:9", "1:1"]) +
          '</div><p id="estimate"></p>'
        : "") +
      (k === 4
        ? field("mode", "内容来源", "", [
            "AI 情景演绎，非真实评价",
            "真实用户授权素材",
          ]) + check("ugc", "已核对素材使用权，不虚构真人体验、评价和效果")
        : k === 5
          ? check("face", "已取得肖像与声音的相应用途授权")
          : "") +
      '<details class="writingOptions"><summary>更多选项 · 引用资料和行动引导</summary>' + field("cta","希望读者下一步做什么","了解更多，请私信咨询") + '<p>可引用已确认且未过期的资料</p><div style="max-height:145px;overflow:auto">' +
      (eligible || "暂无可选资料") +
      "</div>" +
      Portfolio.selector() + field("model", "文案与脚本引擎", "", ["本地模板（免费）", ...models]) +
      "<small>API 草稿 " +
      rates[k] +
      " 积分。只发送选题、要求和选中条目的正文，请先去除个人信息。人类图仅通过已确认的表达底色参与。</small></details>",
    async (d) => {
      await renew();
      const remote = d.model !== "本地模板（免费）",
        price = remote ? rates[k] : 0;
      if (price > B.base + B.paid) throw Error("积分不足");
      const records = B.items.filter((r, i) => d["r" + i]);
      if (
        records.some(
          (r) =>
            !usable(r) ||
            (remote &&
              (r.scope === "仅内部" ||
                (d.model !== "qwen" && r.scope !== "已授权指定境内外模型"))),
        )
      )
        throw Error("选中资料未授权给此模型或已过期");
      const refs = records
          .map((r, i) => "[" + (i + 1) + "] " + r.c + " / " + r.t)
          .join("\n"),
        info = records
          .map((r, i) => "[" + (i + 1) + "] " + r.c + "：" + r.v)
          .join("\n");
      const spec = [
        types[k],
        d.mode,
        d.duration ? d.duration + "秒 " + d.ratio : "",
        d.title,
        d.brief,
        d.cta,
        shots[k].join(" → "),
      ]
        .filter(Boolean)
        .join("\n");
      let text =
          types[k] +
          " ｜ " +
          d.title +
          "\n" +
          (d.mode || "") +
          "\n" +
          (vid ? d.duration + "秒 · " + d.ratio + "\n" : "") +
          shots[k]
            .map((s, i) => {
              let start = (x) =>
                k === 4 && x > 0
                  ? Math.round(3 + ((d.duration - 3) * (x - 1)) / 3)
                  : Math.round((d.duration * x) / 4);
              return (
                "\n" +
                (vid ? start(i) + "–" + start(i + 1) + "s  " : "") +
                s +
                "\n" +
                (i === shots[k].length - 1
                  ? d.cta
                  : i === 0
                    ? d.title + " · " + d.brief
                    : records[i - 1]
                      ? records[i - 1].v.slice(0, 200) + " [" + i + "]"
                      : "待补充经核实的素材") +
                "\n" +
                (vid ? "画面 / 字幕：" : "配图：") +
                s
              );
            })
            .join("\n"),
        model = "本地模板";
      if (remote) {
        if (
          !confirm(
            "确认向 " +
              d.model +
              " 发送选题、要求及 " +
              records.length +
              " 条资料正文并扣除 " +
              price +
              " 积分？",
          )
        )
          throw Error("已取消");
        const out = await api("write", {
          prompt: spec + "\n资料：\n" + info,
          model: d.model,
        });
        text = out.result;
        model = out.model;
        let used = Math.min(B.base, price);
        B.base -= used;
        B.paid -= price - used;
        B.logs.unshift([
          now(),
          types[k] + " · 基础 " + used + " / 购买 " + (price - used),
          -price,
          B.base + B.paid,
        ]);
      }
      B.jobs.unshift({
        ...Portfolio.stampAsset(d), promotionBrief:d.brief, promotionAction:d.cta,
        title: d.title,
        k,
        s: 0,
        time: now(),
        text,
        refs,
        sources: stamp(records),
        model,
        spec,
      });
      await sync();
      page = 3;
      setTimeout(() => edit(0), 0);
    },
    vid ? "生成脚本与分镜" : "生成图文草稿",
  );
  FirstRun.prefill(dlg.querySelector("form"));dlg.querySelector("[name=title]").placeholder=B.name;
  dlg.querySelector("[name=brief]").placeholder="写给谁看？最想让对方记住哪一点？";
  if (vid) {
    const s = dlg.querySelector("[name=duration]");
    s.onchange = () =>
      ($("#estimate").textContent =
        "成片预算 " + s.value * perSec[k] + " 积分 / 一次生成 · 不含重试");
    s.onchange();
  }
}
function edit(i) {
  if(B.jobs[i]?.press)return FirstRun.preview(i)
  const j = B.jobs[i];
  modal(
    (j.growthId?'搜索落地页':j.creative?'创意短片':types[j.k]) + " · " + states[j.s],
    "<small>" +
      esc(j.model || "本地示例") +
      '</small><details><summary>创作要求与引用</summary><p class="pre">' +
      esc((j.spec || "") + "\n" + j.refs) +
      "</p></details>" +
      Portfolio.references(j,i) + reviewChecks(j) +
      (!j.result&&!j.automation&&!j.files?.length&&!j.growthId&&!outdated(j)?btn(j.k>=4?'做成短片':'做成海报','FirstRun.fromDraft('+i+')',j.k>=4?'video':'image','outline'):'')+
      (channels.length?mediaPanel(i):'') +
      filesPanel(j) +
      (j.creative?'<details><summary>成品配文与话题标签</summary><p class="pre">'+esc(j.caption)+'</p></details>':"") + field("title", "标题", j.title, "text", true) +
      field("text", "内容", j.text, "area", true) +
      field("note", "审核意见", j.note) +
      field(
        "status",
        "保存为",
        states[j.s],
        j.s === 1
          ? states
          : j.s === 2
            ? [states[2], states[0], states[1]]
            : [states[0], states[1]],
      ) +
      btn("导出当前稿", "downloadDraft(" + i + ")", "download") +
      btn("删除", "deleteJob(" + i + ")", "trash"),
    async (d) => {
      if (j.result) throw Error("已登记发布，请先撤销发布记录或复制企划。");
      if (d.status === "已通过" && (j.title !== d.title || j.text !== d.text))
        throw Error("正文或标题已修改，请先保存为待审核，再复核新版本。");
      if (d.status === "已通过" && outdated(j))
        throw Error("引用已变更、过期或撤回，请使用最新资料重建草稿。");
      if (d.status === "已通过" && j.campaign && j.s === 1 && !d.checked)
        throw Error("请先逐项核对发布条件。");
      if (
        d.status === "已通过" &&
        !confirm("已核对事实、价格、授权、AI 标识及平台要求，确认通过？")
      )
        throw Error("尚未通过");
      const uploads = [...(dlg.querySelector("[name=deliverables]")?.files||[])];
      const saved = [];
      for (const f of uploads) {
        if (!assetTypes.includes(f.type) || f.size > 64 * 1024 * 1024)
          throw Error("仅支持单个不超过 64 MB 的 PNG、JPEG、WebP 和 MP4");
        const done=await AutoLogo.processFile(f,d.hasLogo==='on')
        if(![...(j.files||[]),...saved].some(x=>x.sha256===done.sha256))saved.push(done)
      }
      if (saved.length) {
        j.files = [...(j.files || []), ...saved];
        if (d.status === "已通过") d.status = "待审核";
      }
      if (j.text !== d.text || j.title !== d.title) {
        (j.revisions ??= []).push({
          title: j.title,
          text: j.text,
          time: j.time,
        });
      }
      Object.assign(j, {
        title: d.title,
        text: d.text,
        note: d.note,
        s: states.indexOf(d.status),
        time: now(),
      });
      await sync();
    },
  );
  dlg.querySelector("textarea").style.height = "250px";
  if (j.result) {
    dlg
      .querySelectorAll("input,textarea,select")
      .forEach((e) => (e.disabled = true));
    dlg.querySelector("form .primary").hidden = true;
    dlg.querySelector("form .primary").style.display = "none";
  }

  if (!j.result && (j.s === 2 || j.s === 1))
    for (const el of dlg.querySelectorAll("[name=title],[name=text]"))
      el.oninput = () => (dlg.querySelector("[name=status]").value = "待审核");
}
async function deleteJob(i) {
  if (B.jobs[i].result || B.jobs[i].renders?.some((r) => r.status === "生成中"))
    return alert("请先撤销发布记录或结清生成任务。");
  if (confirm("删除这份内容？")) {
    B.jobs.splice(i, 1);
    await sync();
    dlg.close();
    go(page);
  }
}
function downloadDraft(i) {
  if (outdated(B.jobs[i])) return alert("资料已变更，请复核来源后重建稿件。");
  const f = dlg.querySelector("form").elements,
    a = document.createElement("a");
  a.download = f.title.value + ".txt";
  a.href = URL.createObjectURL(
    new Blob([
      "AI 辅助创作 · 导出稿，发布前请复核\n" +
        f.title.value +
        "\n" +
        f.text.value,
    ]),
  );
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function wallet() {
  return (
    head("积分中心", "体验账本 · 模拟购买不会产生真实支付") +
    '<div class="grid three">' +
    ["可用积分", "本月剩余基础额度", "购买积分余额"]
      .map(
        (t, i) =>
          '<div class="box">' +
          t +
          '<div class="big">' +
          [B.base + B.paid, B.base, B.paid][i] +
          "</div><small>" +
          [
            plans[B.plan] + " · " + esc(B.name),
            "每月初重置为 " + quota[B.plan] + " 分",
            "优先使用基础额度，购买积分结转",
          ][i] +
          "</small></div>",
      )
      .join("") +
    "</div>" +
    spendingExamples() +
    '<h2>购买积分</h2><div class="grid three">' +
    [100, 500, 1000]
      .map(
        (n) =>
          '<div class="box"><h3>' +
          n +
          " 积分</h3>" +
          btn("模拟购买 ¥" + n / 10, "buy(" + n + ")", "plus", "outline") +
          "</div>",
      )
      .join("") +
    '</div><p class="notice">模板免费。API 草稿成功后扣分。异步任务受理后预留额度，失败返还有效积分。整片仅估算。正式支付需接入商户和服务端账本。</p>' +
    btn("切换体验套餐", "businessView=1;go(8)", "arrow-right") +
    "<h2>积分流水</h2>" +
    table(
      "时间|项目|变动或重置值|变动后余额",
      B.logs.map((a) => a.map(esc)),
    )
  );
}
async function buy(n) {
  if (confirm("模拟购买 " + n + " 积分，实际支付 0 元？")) {
    B.paid += n;
    B.logs.unshift([now(), "模拟购买", n, B.base + B.paid]);
    await sync();
    go(7);
  }
}
async function choose(i) {
  if (reserved()) return alert("存在预留积分，请等待任务结束后再切换。");
  if (confirm("切换将重置本月赠送额度，保留购买积分。确认体验？")) {
    B.plan = i;
    B.base = quota[i];
    B.logs.unshift([now(), plans[i] + " 额度重置", B.base, B.base + B.paid]);
    await sync();
    go(7);
  }
}

function mediaPanel(i) {
  const j = B.jobs[i],
    vid = j.k >= 4;
  const tools = (vid ? ["Higgsfield", "Seedance", "Veo"] : ["Seedream"]).filter(
    (x) => channels.includes(x),
  );
  const rows = (j.renders || []).map((r, n) => [
    esc(r.provider),
    esc(r.status)+(r.logoNote?'<br><small>'+esc(r.logoNote)+'</small>':''),
    r.status === "生成中"
      ? btn("查询", "poll(" + i + "," + n + ")", "refresh-cw")
      : r.link?.startsWith("https://")
        ? '<a rel="noreferrer" target="_blank" href="' +
          esc(r.link) +
          '">查看结果</a>'
        : "—",
  ]);
  return (
    "<details><summary>生成" +
    (vid ? "视频镜头" : "配图") +
    " · " +
    rows.length +
    ' 条任务</summary><div class="notice">' +
    (tools.length
      ? "请先保存草稿，按单次任务结算。"
      : "当前无可用渠道，需配置服务端密钥。") +
    (vid
      ? " 单镜头测试，不合成整片。Higgsfield 调用 Seedance 文生视频，未接专用数字人或 UGC 模板。Veo 结果可能需要凭证下载。"
      : " 生成一张 2K 图片。") +
    "</div>" +
    (tools.length
      ? btn("新建生成任务", "renderDialog(" + i + ")", "play", "outline")
      : "") +
    table("渠道|状态|结果", rows) +
    "</details><br>"
  );
}
function renderDialog(i) {
  const j = B.jobs[i],
    vid = j.k >= 4;
  if (outdated(j)) return alert("引用有变更，请重新核查");
  if (j.s !== 2) return alert("请先保存、提交审核并通过脚本，再生成素材");
  const tools = (vid ? ["Higgsfield", "Seedance", "Veo"] : ["Seedream"]).filter(
    (x) => channels.includes(x),
  );
  modal(
    "生成单个素材",
    field("provider", "渠道", "", tools) +
      (vid ? field("ratio", "画幅", "", ["9:16", "16:9"]) : "") +
      field(
        "prompt",
        "仅发送下列提示，勿含个人资料及未授权内容",
        "",
        "area",
        true,
      ) +
      '<p class="notice" id="bill"></p>' +
      check(
        "consent",
        "已核实此渠道的地区、数据与素材权限，知悉将真实调用付费接口",
      ),
    async (d) => {
      let price = quote();
      await renew();
      if (price > B.base + B.paid) throw Error("体验积分不足");
      const result = await api("media", d);
      const r = { ...result, provider: d.provider, price };
      (j.renders ??= []).unshift(r);
      if (r.status === "生成中") reserve(r);
      else settle(r);
      await sync();
      if(r.status==='完成')await AutoLogo.fromProvider(j,r)
      setTimeout(() => edit(i), 0);
    },
    "确认付费调用",
  );
  let s = dlg.querySelector("select");
  function quote() {
    return vid ? perSec[j.k] * (s.value === "Veo" ? 8 : 5) : 12;
  }
  s.onchange = () =>
    ($("#bill").textContent =
      (vid ? (s.value === "Veo" ? 8 : 5) + " 秒镜头" : "一张图") +
      " · 成功后扣 " +
      quote() +
      " 体验积分，异步任务先预留。供应商另按实际账单收费。");
  s.onchange();
}
async function poll(i, n) {
  if (busy) return;
  busy = true;
  try {
    let r = B.jobs[i].renders[n];
    await renew();
    if (!r.hold && B.base + B.paid < r.price)
      throw Error("体验积分不足，请先补足再查询");
    Object.assign(r, await api("media", { provider: r.provider, id: r.task }));
    settle(r);
    await sync();
    if(r.status==='完成')await AutoLogo.fromProvider(B.jobs[i],r)
    edit(i);
    dlg.querySelectorAll("details")[1].open = true;
    go(page);
  } catch (e) {
    alert(e.message);
  } finally {
    busy = false;
  }
}

document.addEventListener("click", (e) => {
  if (!$("aside").contains(e.target) && !e.target.closest(".mobile"))
    $("aside").classList.remove("show");
});
window.addEventListener("hashchange", () => {
  const [raw,pane="daily"] = location.hash.slice(1).split("/");
  const p = Number(raw);
  if (nav[p] && (p !== page || (p === 12 && galleryPane !== pane))) go(p,pane);
});

// All existing route IDs remain valid, including saved links to hidden tool groups.
function studioMenu(){
 const link=(id,label=nav[id],glyph=icons[id],selected=page===id)=>btn(label,'go('+id+')',glyph,selected?'on':'')
 const group=(title,glyph,ids)=>'<details class="navFold" '+(ids.includes(page)?'open':'')+'><summary>'+icon(glyph)+title+icon('chevron-down')+'</summary>'+ids.map(i=>link(i)).join('')+'</details>'
 return '<div class="logo"><img width="39" height="39" src="mark.svg" alt=""><div>溪山文化<small>XISHAN STUDIO</small></div></div>'+
 '<nav aria-label="工作台导航" class="studioNav">'+link(0,'首页','house')+link(1,'做内容','square-pen',[1,2,3,10].includes(page))+link(12)+link(18,'看发布','calendar-days',[18,11,13,19].includes(page))+link(20,'看效果','chart-no-axes-combined',[20,14].includes(page))+
 '<hr>'+link(15)+group('资料与素材','folder-open',[16,5,4,6])+'</nav><div class="grow"></div>'+
 '<div class="studioNav">'+group('设置与管理','settings-2',[7,8,9,17])+'</div>'
}
function workTabs(groups){
 return '<div class="workTabs">'+groups.map(([i,title])=>btn(title,'go('+i+')','',page===i?'on':'')).join('')+'</div>'
}
function workSection(){
 const tabs=[[[1,'图文'],[2,'视频'],[10,'批量企划'],[3,'我的稿件']],[[18,'发布日历'],[13,'每日自动化'],[19,'账号管理'],[11,'发布复盘']],[[20,'获客看板'],[14,'流量增长']]]
 const links=tabs.find(list=>list.some(([id])=>id===page))
 if(!links)return
 const el=$('section')
 el.insertAdjacentHTML('afterbegin',workTabs(links))
}
function ownerHome(){
 const date=new Intl.DateTimeFormat('zh-CN',{month:'long',day:'numeric',weekday:'long',timeZone:'Asia/Shanghai'}).format(new Date()).replace("星期"," · 星期")
 const basic=!Portfolio.daily()&&!B.jobs.length&&!B.intent&&!pick('产品与服务')
 const recent=B.jobs.slice(0,3)
 const tasks=recent.map((j,i)=>'<button class="draftLine" onclick="edit('+i+')">'+icon(j.k>3||j.creative?'video':'image')+'<span>'+esc(j.title)+'</span>'+jobTag(j)+icon('chevron-right')+'</button>').join('')
 return '<div class="hero ownerHero"><canvas></canvas><small>'+esc(date)+'</small><h1>'+esc(B.name)+'</h1><p>'+(basic?'从一句卖点开始，做第一份推广。':'今天想做什么内容？')+'</p><div class="flex">'+
 (Portfolio.daily()?btn('写图文','go(1)','image','primary')+btn('做视频','go(2)','video','outline'):btn('做海报','FirstRun.open(false)','image','primary')+btn('做短片','FirstRun.open(true)','video','outline'))+'</div></div>'+
 '<div class="deskGrid"><div id="oxBody" class="todayList"></div><div class="todayList"><div class="row"><h2>最近稿件</h2>'+btn('全部稿件','go(3)','arrow-up-right')+'</div>'+
 (tasks||'<div class="startHere"><p>写好第一篇内容，就能在这里继续编辑。</p>'+btn('添加推广物料','go(16)','plus','outline')+'</div>')+'</div></div>'
}
function createMenu(k){
 return '<div class="createMenu"><h1>'+(k===1?'想写哪种图文？':'想做哪种视频？')+'</h1><p>'+(k===1?'可以直接生成海报，也可以先写一篇文案。':'可以直接制作短片，也可以先写视频脚本。')+'</p>'+
 '<div class="pressStart"><div><b>'+(k===1?'直接做成海报':'直接做成竖屏短片')+'</b><small>使用品牌资料和模板，可下载 '+(k===1?'PNG 图片':'8 秒无声 MP4')+'</small></div>'+btn(k===1?'做海报':'做短片','FirstRun.open('+(k===2)+')',k===1?'image':'video','primary')+'</div><h2>'+(k===1?'先写文案':'先写脚本')+'</h2>'+
 cards(k===1?[0,1,2,3]:[4,5,6,7])+
 '<details class="creationHelp"><summary>素材与生成说明</summary>'+mediaInfo()+'</details></div>'
}

// Shared compositor for live preview, downloadable PNG and browser-encoded MP4.
const PressArt=(()=>{
 const palettes=[
  ['山色','#f8f6e7','#dae6d3','#132f2b','#204b42','#db703c'],
  ['晚霞','#fff3dc','#f5c9a6','#522e27','#803e3c','#e16332'],
  ['海风','#f4f5ed','#bdddec','#13304a','#1d4e73','#ed9952']
 ]
 const clamp=t=>Math.min(1,Math.max(0,t))
 const smooth=t=>clamp(t)**2*(3-2*clamp(t))
 function textLines(c,s,width,size,weight,family){
  c.font=weight+' '+size+'px '+family
  const out=[]
  let line=''
  for(const char of s.trim().replace(/\s+/g,' ')){
   if(line&&c.measureText(line+char).width>width){out.push(line);line=''}
   line+=char
  }
  if(line)out.push(line)
  return out
 }
 function paint(canvas,info,t=8){
  const {video,brand,title,desc,cta,photo,logo,rule}=info
  const [,paper,sky,ink,green,red]=palettes[info.color]
  const w=canvas.width,h=canvas.height,c=canvas.getContext('2d',{alpha:false}),H=h*1080/w
  const serif='"Songti SC",STSong,"Noto Serif CJK SC",serif',sans='"PingFang SC","Microsoft YaHei",sans-serif'
  c.save();try{c.scale(w/1080,w/1080)
  const skyFill=c.createLinearGradient(0,0,0,H)
  skyFill.addColorStop(0,paper);skyFill.addColorStop(.68,sky);skyFill.addColorStop(1,green)
  c.fillStyle=skyFill;c.fillRect(0,0,1080,H)
  const end=H-165
  const rect=logo?LogoRules.box(1080,H,logo.width,logo.height,rule.style):null
  const topMark=rect&&rule.style.place<3
  const header=topMark?Math.max(116,rect.y+rect.height+64):112
  const footer=rect&&!topMark?Math.min(end,rect.y-83):end
  const maxTitle=video?122:112
  const bodyTop=header+(video?161:112)
  function fit(text,width,limit,size,weight,font){
   let lines
   do{lines=textLines(c,text,width,size,weight,font);if(lines.length<=limit)break;size-=3}while(size>=24)
   if(lines.length>limit)throw Error('文字过长，请精简后再试。')
   return {lines,size}
  }
  function block(text,base,width,limit,size,weight,font,step,delay){
   const l=fit(text,width,limit,size,weight,font)
   c.save()
   l.lines.forEach((line,i)=>{
    const a=video?smooth((t-delay-i*.16)/.9):1
    c.globalAlpha=.52+.48*a
    c.fillText(line,82,base+i*l.size*step+28*(1-a))
   })
   c.restore()
   return base+(l.lines.length-1)*l.size*step
  }
  c.fillStyle=ink;c.textBaseline='middle'
  block(brand,header,900,1,36,600,sans,1,0)
  c.fillStyle=red;c.fillRect(84,header+50,86,5)
  c.fillStyle=ink
  const titleY=block(title,bodyTop+46,906,2,maxTitle,700,serif,1.17,.12)
  const descY=block(desc,titleY+119,900,3,43,400,sans,1.52,1.02)
  const lower=descY+80,bottom=footer-88
  if(bottom-lower<115&&photo)throw Error('照片空间不足，请精简文字或调小 Logo。')
  if(bottom-lower<15)throw Error('请精简文字或调小 Logo，避免相互遮挡。')
  if(photo){
   const height=bottom-lower
   c.save()
   c.beginPath();c.roundRect(80,lower,920,height,32);c.clip()
   c.fillStyle=green;c.fillRect(80,lower,920,height)
   const scale=Math.min(920/photo.width,height/photo.height)
   const pw=photo.width*scale,ph=photo.height*scale
   c.globalAlpha=.13;c.fillStyle=paper;c.fillRect(80,lower,920,height)
   c.globalAlpha=1;c.drawImage(photo,(1080-pw)/2,lower+(height-ph)/2,pw,ph)
   c.restore()
  }else{
   const span=bottom-lower
   const radius=Math.min(118,span*.22)
   c.fillStyle=red;c.beginPath();c.arc(790,lower+span*(.37-.12*t/8),radius,0,2*Math.PI);c.fill()
   for(let j=0;j<5;j++){
    c.fillStyle=green;c.globalAlpha=.17+j*.14;c.beginPath();c.moveTo(0,H)
    for(let x=0;x<=1090;x+=3){
     const z=x+35*j+t*(3+j*1.4)
     const height=span*(.45+j*.143+.115*Math.sin(z*.006+j*3)+.056*Math.cos(z*.016+j)+.016*Math.sin(z*.05)+.003*Math.sin(z*4.62))
     c.lineTo(x,lower+height)
    }
    c.lineTo(1090,H);c.closePath();c.fill()
   }
   c.globalAlpha=1
   for(let i=0;i<4;i++){
    const x=205+60*i+t*15,y=lower+span*.2+Math.cos(i*4+t*.8)*18
    c.strokeStyle=ink;c.lineWidth=3
    c.beginPath();c.moveTo(x-16,y-7);c.quadraticCurveTo(x-3,y-6,x,y+4)
    c.quadraticCurveTo(x+4,y-5,x+17,y-7);c.stroke()
   }
  }
  c.fillStyle=green;c.fillRect(0,footer-62,1080,H-footer+62)
  c.fillStyle=paper;block(cta,footer+14,800,1,43,600,sans,1,2.2)
  c.strokeStyle=paper;c.lineWidth=4;c.beginPath()
  const dx=video?8*Math.sin(t*2):0;c.moveTo(916+dx,footer+12);c.lineTo(990+dx,footer+12);c.lineTo(965+dx,footer-13)
  c.moveTo(990+dx,footer+12);c.lineTo(965+dx,footer+37);c.stroke()
  if(rect&&(!rule.style.tail||t>=5)){
   c.globalAlpha=rule.style.opacity/100
   c.drawImage(logo,rect.x,rect.y,rect.width,rect.height)
  }
  }finally{c.restore()}
 }
 async function file(info,progress,signal){
  const canvas=document.createElement('canvas')
  canvas.width=1080;canvas.height=info.video?1920:1350
  const name=info.title.replace(/[\\/:*?"<>|]/g,'-')
  if(!info.video){
   paint(canvas,info)
   const blob=await new Promise(ok=>canvas.toBlob(ok,'image/png'))
   if(!blob)throw Error('浏览器无法导出图片。')
   return new File([blob],name+'.png',{type:'image/png'})
  }
  if(!window.VideoEncoder)throw Error('当前浏览器不支持视频编码，请用新版 Chrome 打开，或先制作海报。')
  const M=await import('./mediabunny.js')
  const output=new M.Output({target:new M.BufferTarget(),format:new M.Mp4OutputFormat()})
  const source=new M.CanvasSource(canvas,{codec:'avc',bitrate:3800000,keyFrameInterval:2})
  output.addVideoTrack(source,{frameRate:24})
  try{
   await output.start()
   for(let n=0;n<192;n++){
    signal.throwIfAborted()
    paint(canvas,info,n/24)
    await source.add(n/24,1/24)
    if(n%6===0)progress(Math.round(100*n/192))
   }
   source.close()
   await output.finalize()
   return new File([output.target.buffer],name+'.mp4',{type:'video/mp4'})
  }catch(e){await output.cancel().catch(()=>{});throw e}
 }
 return {paint,file,palettes}
})()

// A first promotion lives in the same workspace, asset store and results ledger as other jobs.
const FirstRun=(()=>{
 const goalsText=['私信咨询','查看商品，立即下单','私信预约到店','免费试听','下载体验','了解订阅','开始试玩','阅读完整内容','访问官网']
 const img=f=>/^image\//.test(f?.type)
 const symbol=v=>v?'video':'image'
 function seed(){
  const product=!Portfolio.sub()||B.ownLibrary?pick('产品与服务'):null
  return {title:product?.t||B.primaryProduct||B.name,desc:product?.v||B.intent||'',product}
 }
 function brandFields(){
  return field('product','主推产品或服务（选填）')+field('intent','一句话介绍卖点（选填）')+
   '<label class="firstAgree"><input type="checkbox" name="verifiedProduct"> 我已核实以上产品资料，存入品牌资料库供内部创作</label>'
 }
 function newProfile(d,dest){
  if(!d.verifiedProduct){dest.primaryProduct=d.product.trim();return}
  if(!d.product.trim()||!d.intent.trim())throw Error('请填写产品和卖点，或取消资料确认，稍后再录入。')
  dest.items.unshift({g:1,c:'产品与服务',t:d.product.trim(),v:d.intent.trim(),status:'已确认',scope:'仅内部',source:'品牌创建人确认',uid:crypto.randomUUID(),version:crypto.randomUUID(),exp:'',time:now()})
 }
 function prefill(form){
  const {title,desc}=seed()
  if(!Portfolio.daily()||desc){
   form.elements.title.value=title
   form.elements.brief.value=desc
   form.elements.cta.value=goalsText[goals.indexOf(Portfolio.purpose())]||'了解更多，请私信咨询'
  }
 }
 function fromDraft(i){
  const j=B.jobs[i],video=j?.k>=4
  if(!j||outdated(j)){alert('这份稿件引用的资料已变化，请先复核。');return}
  const f=dlg.querySelector('form').elements
  if(f.title.value!==j.title||f.text.value!==j.text){alert('请先保存你刚才的修改，再制作成品。');return}
  dlg.close()
  open(video,{press:{title:j.title,desc:j.promotionBrief||seed().desc,cta:j.promotionAction,photo:j.promo?.uid},draft:j})
 }
 function host(title){
  const box=document.createElement('dialog');box.className='pressBox'
  box.setAttribute('aria-label',title)
  document.body.append(box)
  box.addEventListener('close',()=>box.remove(),{once:true})
  return box
 }
 function pixels(bitmap,w,h){
  const el=document.createElement('canvas')
  el.width=Math.max(1,w);el.height=Math.max(1,h)
  const ctx=el.getContext('2d',{willReadFrequently:true})
  ctx.drawImage(bitmap,0,0,el.width,el.height)
  return ctx.getImageData(0,0,el.width,el.height)
 }
 function marked(photo,logo,style){
  const scale=96/Math.max(logo.width,logo.height)
  const t=LogoRules.template(pixels(logo,Math.round(logo.width*scale),Math.round(logo.height*scale)))
  return t&&LogoRules.probe(pixels(photo,...LogoRules.frameSize(photo.width,photo.height)),t,style)>=.72
 }
 function open(video=false,from){
  const scope=B,initial=seed(),old=from?.press
  const box=host(video?'制作短片':'制作海报')
  const rule=LogoRules.policy(Portfolio.root(),B,video?'video':'image')
  const goal=Portfolio.purpose(),photos=Portfolio.items().filter(m=>m.kind!=='品牌标识'&&img(m.file))
  const asset=photos.find(x=>x.uid===old?.photo)
  const title=old?.title||initial.title,desc=old?.desc||initial.desc
  box.innerHTML='<form class="pressEditor"><div class="pressView"><canvas aria-label="成品预览"></canvas><small>'+(video?'竖屏短片 · 8 秒 · 无声 MP4':'竖版海报 · 1080 × 1350 PNG')+'</small></div>'+
   '<div class="pressFields"><div class="row"><h2>'+(video?'制作短片':'制作海报')+'</h2>'+ '<button type="button" aria-label="关闭" class="pressX">'+icon('x')+'</button>' +'</div>'+
   '<small>'+esc(scope.name)+'　·　模板制作，不扣积分</small>'+
   field('headline','标题',title.slice(0,26),'text',true)+field('detail','想告诉顾客什么？',desc.slice(0,55),'area',true)+
   field('action','希望顾客下一步做什么？',old?.cta||goalsText[goals.indexOf(goal)]||'了解更多','text',true)+
   '<div class="pressColors">'+PressArt.palettes.map(([n,,,ink],i)=>'<label><input type="radio" name="color" value="'+i+'" '+((old?.color??0)===i?'checked':'')+'><i style="background:'+ink+'"></i>'+n+'</label>').join('')+'</div>'+
   '<label>配图<select name="photo"><option value="">使用山水插画</option>'+photos.map(m=>'<option value="'+esc(m.uid)+'" '+(asset===m?'selected':'')+'>'+esc(m.name)+'</option>').join('')+'<option value="upload">上传产品照片…</option></select></label>'+
   '<div hidden data-file><input aria-label="产品照片" type="file" name="upload" accept="image/png,image/jpeg,image/webp"><small>保存后可在推广物料中复用。</small></div>'+
   '<label class="firstAgree" data-has hidden><input type="checkbox" name="hasLogo"> 照片中已有 Logo</label>'+
   '<small data-logo></small><div role="status" class="pressNote"></div><button class="primary" type="submit">生成并预览'+(video?'短片':'海报')+'</button></div></form>'
  box.querySelector('.pressX').onclick=()=>box.close()
  const form=box.querySelector('form'),f=form.elements,canvas=form.querySelector('canvas'),note=box.querySelector('.pressNote'),submit=box.querySelector('[type=submit]')
  canvas.width=video?720:648;canvas.height=video?1280:810
  f.headline.maxLength=26;f.detail.maxLength=55;f.action.maxLength=24
  f.detail.placeholder='例如，周六下午来店里，亲手挑三种当季鲜花。'
  const ctl=new AbortController()
  let photo,logo,existing=false,pending=true,working=false,frame,rev=0,invalid=false
  const info=()=>({brand:scope.name,video,rule,photo,logo:existing||f.hasLogo.checked?null:logo,title:f.headline.value.trim(),desc:f.detail.value.trim(),cta:f.action.value.trim(),color:+f.color.value})
  function refresh(){
   cancelAnimationFrame(frame)
   const value=info()
   const caption=form.querySelector('[data-logo]')
   caption.textContent=existing||f.hasLogo.checked?'照片含标识，已跳过加标':rule.state==='on'?(rule.style.tail?'Logo 将在片尾出现':'自动使用当前品牌或项目的 Logo'):rule.state==='off'?'已按设置关闭 Logo':'未上传 Logo，使用品牌名称'
   const draw=()=>{
    canvas.getContext('2d',{alpha:false}).resetTransform()
    try{
     PressArt.paint(canvas,{...value,title:value.title||'填写标题',desc:value.desc||'用一句话介绍产品或服务',cta:value.cta||'了解更多'},video&&!matchMedia('(prefers-reduced-motion: reduce)').matches?(performance.now()/1000)%8:8)
    }catch(err){note.textContent=err.message;submit.disabled=true;return}
    if(video&&box.open&&!working&&!matchMedia('(prefers-reduced-motion: reduce)').matches)frame=requestAnimationFrame(draw)
   }
   if(!invalid&&!working)note.textContent=''
   submit.disabled=invalid||working||pending
   draw()
  }
  async function load(){
   const token=++rev
   pending=true;invalid=false;submit.disabled=true
   const upload=f.photo.value==='upload'
   form.querySelector('[data-file]').hidden=!upload
   form.querySelector('[data-has]').hidden=!f.photo.value||rule.state!=='on'
   f.upload.required=upload;f.hasLogo.checked=!!(asset&&asset.uid===f.photo.value&&old?.hasLogo)
   photo?.close();photo=null;existing=false;cancelAnimationFrame(frame)
   try{
    if(rule.state==='on'&&!logo){
     const bitmap=await createImageBitmap(await Portfolio.read(rule.file))
     if(token!==rev){bitmap.close();return}
     logo=bitmap
    }
    if(f.photo.value){
     const blob=upload?f.upload.files[0]:await Portfolio.read(photos.find(m=>m.uid===f.photo.value).file)
     if(blob){
      await Portfolio.validate(blob,true)
      const bitmap=await createImageBitmap(blob)
      if(token!==rev){bitmap.close();return}
      photo=bitmap
      existing=!!(logo&&marked(photo,logo,rule.style))
     }
    }
   }catch(e){if(token===rev){invalid=true;note.textContent='图片读取失败，请重新选择。'+e.message}}
   finally{if(token===rev){pending=false;refresh()}}
  }
  form.oninput=e=>{if(!working&&!['photo','upload'].includes(e.target.name))refresh()}
  f.photo.onchange=f.upload.onchange=load
  box.oncancel=e=>{if(working)e.preventDefault()}
  box.addEventListener('close',()=>{rev++;cancelAnimationFrame(frame);ctl.abort();photo?.close();logo?.close()},{once:true})
  form.onsubmit=async e=>{
   e.preventDefault()
   if(invalid||pending||working||scope!==B)return
   const data=info()
   if(!data.title||!data.desc||!data.cta){note.textContent='请填写标题、卖点和行动引导。';return}
   working=true;cancelAnimationFrame(frame)
   const lock=v=>{for(const el of form.elements)el.disabled=v}
   lock(true);note.textContent='正在制作…'
   try{
    const out=await PressArt.file(data,n=>note.textContent='正在制作短片 '+n+'%',ctl.signal)
    const hash=await AutoLogo.digest(out)
    const match=B.jobs.findIndex(j=>j.press&&!outdated(j)&&j.files?.some(x=>x.sha256===hash))
    if(scope!==B||!box.open)throw Error('工作区已切换，请重新制作。')
    if(match!==-1){box.close();preview(match);return}
    const uploaded=f.photo.value==='upload'
    const material=uploaded?{name:data.title,kind:'产品图片',uid:crypto.randomUUID(),version:crypto.randomUUID(),time:now(),file:await Portfolio.saveFile(f.upload.files[0])}:photos.find(m=>m.uid===f.photo.value)
    const file={...await Portfolio.saveFile(out),sha256:hash,time:now(),logoState:data.logo?'applied':existing?'existing':f.hasLogo.checked?'confirmed':rule.state==='off'?'disabled':'missing',mark:data.logo?rule.file:undefined,seconds:video?8:undefined}
    if(scope!==B||!box.open)throw Error('工作区已切换，请重新制作。')
    const text=[data.title,data.desc,data.cta,'#'+scope.name.replace(/[^\p{L}\p{N}]/gu,'')].join('\n\n')
    const product=initial.product
    const job={title:data.title,model:'本机模板',text,caption:text,s:1,time:now(),k:video?7:2,creative:video,files:[file],brandLogo:rule.file,press:{video,title:data.title,desc:data.desc,cta:data.cta,color:data.color,photo:material?.uid,hasLogo:existing||f.hasLogo.checked},refs:from?.draft?.refs||product?.t||scope.name,sources:from?.draft?.sources||stamp(product?[product]:[]),promo:material}
    await Portfolio.change(()=>{if(uploaded)(B.materials??=[]).unshift(material);B.jobs.unshift(job)})
    box.close();go(12,Portfolio.daily()?'private':video?'video':'image');preview(0)
   }catch(err){working=false;lock(false);refresh();note.textContent=err.message}
  }
  box.showModal();lucide.createIcons({root:box});load()
 }
 function preview(index){
  const scope=B,j=B.jobs[index],file=j?.files?.[0]
  if(!j?.press||!file)return
  const video=j.press.video,box=host('成品预览'),locked=!!j.result,review=j.s!==2&&!locked
  const urlSlot={};let busy=false
  const close='<button type="button" class="pressX" aria-label="关闭" data-close>'+icon('x')+'</button>'
  box.innerHTML='<div class="pressEditor"><div class="pressView">'+(video?'<video controls playsinline muted autoplay loop></video>':'<img alt="'+esc(j.title)+'">')+'<small>已存入成品库 · '+(video?'MP4':'PNG')+'</small></div><div class="pressFields"><div class="row"><h2>'+(locked?'发布记录':review?'确认成品':'准备发布')+'</h2>'+close+'</div><small>'+esc(B.name)+'　·　'+(locked?'已登记':review?'待审核':'已审核')+'</small><label>发布配文<textarea aria-label="发布配文" '+(review?'':'readonly')+'>'+esc(j.text)+'</textarea></label>'+
   '<div class="pressTools"><button data-get>'+icon('download')+'下载'+(video?'短片':'海报')+'</button><button data-copy>'+icon('copy')+'复制配文</button></div>'+
   (review?'<label class="firstAgree"><input type="checkbox" data-ok> 已核对内容、素材授权和平台标识要求</label>':'<p>'+(locked?esc(j.result.platform+' · '+j.result.day+' · '+j.result.period):'下载成品并复制配文，到平台发布后再回来登记。登记不会代发。')+'</p>')+
   '<div role="status" class="pressNote"></div><button class="primary" data-next disabled>'+(locked?'填写或更新效果':review?'审核通过，准备发布':'已在平台发布，登记链接')+'</button><div class="pressTools"><button data-again>'+icon('square-pen')+'另做一版</button><button data-other>'+icon(video?'image':'video')+'同款做'+(video?'海报':'短片')+'</button></div>'+
   (locked?'<button data-board>查看推广效果</button>':!j.automation&&!j.destinations?.length?'<button data-discard>'+icon('trash-2')+'删除这份作品</button>':'')+'</div></div>'
  const q=s=>box.querySelector(s),note=q('.pressNote'),next=q('[data-next]')
  q('[data-close]').onclick=()=>box.close()
  q('[data-again]').onclick=()=>{box.close();open(video,j)}
  q('[data-other]').onclick=()=>{box.close();open(!video,j)}
  const discard=q('[data-discard]')
  if(discard)discard.onclick=async()=>{
   if(busy||scope!==B||B.jobs[index]!==j||j.result||j.automation||j.destinations?.length)return
   if(!confirm('从稿件和成品库删除《'+j.title+'》的这份'+(video?'短片':'海报')+'？原始物料将保留。'))return
   busy=true;discard.disabled=true
   try{
    await Portfolio.change(()=>B.jobs.splice(index,1))
    box.close();go(page,Portfolio.daily()?'private':'daily')
   }catch(e){busy=false;note.textContent=e.message+' 请关闭后重试。'}
  }
  if(locked)q('[data-board]').onclick=()=>{box.close();Ops.viewResults(j.result);go(20)}
  q('[data-get]').onclick=()=>Portfolio.download(file)
  q('[data-copy]').onclick=async e=>{
   try{await navigator.clipboard.writeText(q('textarea').value);e.currentTarget?.setAttribute('title','已复制');note.textContent='配文已复制'}
   catch{q('textarea').select();note.textContent='请复制选中的配文'}
  }
  next.onclick=async()=>{
   if(scope!==B||busy||B.jobs[index]!==j)return
   if(!review){box.close();logResult(index);return}
   const text=q('textarea').value.trim()
   if(!text||!q('[data-ok]').checked){note.textContent='请先核对配文并勾选确认。';return}
   if(outdated(j)){note.textContent='引用资料已变更，请重新制作。';return}
   busy=true;next.disabled=true;box.querySelectorAll('button').forEach(b=>b.disabled=true)
   try{
    await Portfolio.change(()=>Object.assign(j,{s:2,caption:text,text,time:now()}))
    box.close();go(12,Portfolio.daily()?'private':video?'video':'image');preview(index)
   }catch(e){busy=false;box.querySelectorAll('button').forEach(b=>b.disabled=false);note.textContent=e.message}
  }
  box.oncancel=e=>{if(busy)e.preventDefault()}
  box.onclose=()=>{q('video')?.pause();if(urlSlot.url)URL.revokeObjectURL(urlSlot.url)}
  box.showModal();lucide.createIcons({root:box})
  Portfolio.read(file).then(blob=>{
   if(!box.open)return
   const media=q('video,img')
   media.onerror=()=>note.textContent='无法预览，请检查文件后重试。'
   media.addEventListener(video?'loadeddata':'load',()=>{next.disabled=false},{once:true})
   media.src=urlSlot.url=URL.createObjectURL(blob)
  }).catch(e=>note.textContent=e.message)
 }
 function resultForm(j,r){
  const f=dlg.querySelector('form'),el=f.elements
  const learn=dlg.querySelector('#numbers')
  const apply=()=>{
   const key=metricKey(j.goal||el.goal?.value||Portfolio.purpose())
   const waiting=el.period.value==='待回填'
   learn.hidden=waiting
   for(const input of learn.querySelectorAll('input')){
    const shown=[key,'views','clicks','spend'].includes(input.name)||el.moreMetrics.checked
    input.closest('label').hidden=!shown
    input.required=!waiting&&[key,'views'].includes(input.name)
   }
   el.moreMetrics.parentNode.hidden=waiting
   el.lesson.closest('label').hidden=waiting
   el.traffic.closest('label').hidden=waiting&&(!r.traffic||r.traffic==='自然')
  }
  learn.insertAdjacentHTML('afterend','<label class="firstAgree"><input type="checkbox" name="moreMetrics"> 填写其他指标</label>')
  f.addEventListener('change',apply);apply()
 }
 function prepareBrand(){
  const e=dlg.querySelector('form').elements
  e.kind.value='实物商品';e.product.maxLength=26;e.product.placeholder='如，周末手作花束'
  e.intent.placeholder='如，周六到店自选三种当季鲜花'
  e.site.addEventListener('invalid',()=>e.site.closest('details').open=true)
 }
 return {open,preview,fromDraft,brandFields,newProfile,prefill,resultForm,prepareBrand}
})()
