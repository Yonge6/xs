// Non-destructive, scope-aware postprocessing of a newly produced asset.
const AutoLogo=(()=>{
 const P=Portfolio,R=LogoRules
 const kinds=['image','video'],names={image:'图片',video:'视频'}
 const labels={applied:'已自动加 Logo',existing:'已有 Logo · 未重复添加',confirmed:'已确认有 Logo · 保留原件',disabled:'已关闭自动加标',manual:'已手动加 Logo',missing:'未设置 Logo',review:'疑似已有 Logo · 请核对原件'}
 const policy=k=>R.policy(P.root(),B,k)
 const digest=async f=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await f.arrayBuffer())),x=>x.toString(16).padStart(2,'0')).join('')
 const label=f=>f?.logoState?'<div class="alResult">'+esc(labels[f.logoState])+(f.original&&/^[a-f0-9]{64}$/.test(f.sha256)?btn('原件',"AutoLogo.original('"+esc(f.sha256)+"')",'download','bare'):'')+'</div>':''
 const rows=()=>B.jobs.flatMap(j=>j.files||[])
 function original(hash){const f=rows().find(v=>v.sha256===hash&&v.original);if(f)P.download(f.original)}
 const uploadHint=()=>'<label class="alCheck"><input name="hasLogo" type="checkbox"> 附件本身已有 Logo，直接保留</label><small>默认按本项目规则检查并添加标识，疑似重复时保留原件待核对。</small>'
 function summary(k){
  const {style:s,state,inherit}=policy(k)
  return (inherit?'沿用品牌 · ':'')+(state==='on'?R.places[s.place]+' · '+s.width+'%'+(k==='video'?(s.tail?' · 片尾 3 秒':' · 全程'):''):state==='off'?'已关闭':'未设标识')
 }
 function card(){
  return '<div class="alCard"><div class="alHeader">'+icon('stamp')+'<div><strong>自动加 Logo</strong><small>已有标识时跳过</small></div></div>'+
   kinds.map(k=>'<div class="alState">'+icon(k==='image'?'image':'video')+'<div><strong>'+names[k]+'</strong><small>'+esc(summary(k))+'</small></div></div>').join('')+
   '<div class="pfActions">'+btn('设置规则','AutoLogo.settings()','sliders-horizontal','outline')+btn('导入成品','AutoLogo.ingest()','upload','outline')+'</div></div>'
 }
 function update(){for(const el of document.querySelectorAll('.alCard'))el.outerHTML=card();lucide.createIcons()}
 function settings(){
  const choices=R.marks(P.root(),B)
  const section=k=>{
   const p=policy(k),s=p.style,mode=p.inherit?'inherit':p.state==='off'?'off':'on'
   const opt=(value,t,on)=>'<option value="'+esc(value)+'" '+(on?'selected':'')+'>'+esc(t)+'</option>'
   const range=(key,label,from,to,step=1)=>'<label>'+label+' <output>'+s[key]+'%</output><input name="'+k+key+'" type="range" min="'+from+'" max="'+to+'" step="'+step+'" value="'+s[key]+'"></label>'
   return '<fieldset class="alRules" data-kind="'+k+'"><div class="row"><strong>'+icon(k==='image'?'image':'video')+names[k]+'</strong><select name="'+k+'mode" aria-label="'+names[k]+'自动加标">'+
    (P.sub()?opt('inherit','沿用品牌',mode==='inherit'):'')+opt('on','自动添加',mode==='on')+opt('off','关闭',mode==='off')+'</select></div>'+
    '<small class="alSummary">'+esc(summary(k))+'</small><div class="alFields">'+
    '<label>使用标识<select name="'+k+'mark">'+opt('',P.sub()?'当前项目 Logo（未设时用品牌）':'当前品牌 Logo',!p.mark)+
    choices.map(x=>opt(x.file.id,x.file.name?.includes(x.label)?x.label:x.label+' · '+x.file.name,x.file.id===p.mark)).join('')+'</select></label>'+
    '<div class="grid two"><label>位置<select name="'+k+'place">'+R.places.map((v,i)=>opt(i,v,i===s.place)).join('')+'</select></label>'+
    (k==='video'?'<label>显示时段<select name="videoWhen">'+opt('all','全程显示',!s.tail)+opt('tail','仅片尾 3 秒',s.tail)+'</select></label>':'')+'</div>'+
    '<div class="alRanges">'+range('width','宽度',5,70,.1)+range('edge','边距',0,15,.05)+range('opacity','不透明度',10,100)+'</div></div></fieldset>'
  }
  modal('自动加 Logo','<p class="muted">'+esc(P.fullname())+'　/　仅处理新成品，保留原件。'+(P.guest()?'访客设置只在本机生效。':P.daily()?'一休定时任务在定稿时读取这里的设置。':'')+'</p>'+
   kinds.map(section).join('')+'<p class="muted">已处理的文件和识别到已有标识的内容会跳过。检测结果不明确时请人工核对。</p>',async d=>{
    const options={},styles={...B.logoStyles}
    for(const k of kinds){
     const mode=options[k]=d[k+'mode']
     if(mode==='inherit'){delete styles[k];continue}
     if(mode==='off')continue
     const mark=d[k+'mark']||''
     const file=mark?choices.find(x=>x.file.id===mark)?.file:P.identity()
     if(!file)throw Error('请先上传 Logo，或关闭'+names[k]+'自动添加。')
     await P.validate(await P.read(file),true)
     styles[k]={mark,place:+d[k+'place'],width:+d[k+'width'],opacity:+d[k+'opacity'],edge:+d[k+'edge'],tail:k==='video'&&d.videoWhen==='tail'}
    }
    await P.change(()=>Object.assign(B,{autoLogo:options,logoStyles:styles}))
   },'保存规则')
  for(const section of dlg.querySelectorAll('.alRules')){
   const toggle=section.querySelector('select'),k=section.dataset.kind
   toggle.onchange=()=>{
    section.querySelector('.alFields').hidden=toggle.value!=='on'
    section.querySelector('.alSummary').hidden=toggle.value!=='inherit'
    if(toggle.value==='inherit'){
     const brand=R.policy(P.root(),P.root(),k)
     section.querySelector('.alSummary').textContent=brand.state==='on'?'沿用品牌的样式，项目 Logo 优先。':'品牌当前未启用自动加标。'
    }
   }
   toggle.onchange()
   for(const input of section.querySelectorAll('input'))input.oninput=()=>input.previousElementSibling.value=input.value+'%'
  }
 }
 async function loadMedia(file,video,urls){
  const url=URL.createObjectURL(file);urls.push(url)
  if(!video){const img=new Image();img.src=url;await img.decode();return img}
  const el=document.createElement('video');el.muted=true;el.playsInline=true;el.preload='auto'
  await new Promise((resolve,reject)=>{
   el.onloadeddata=resolve;el.onerror=()=>reject(Error('无法解码该视频，请上传兼容的 MP4。'));el.src=url
  })
  if(!Number.isFinite(el.duration)||el.duration<=0)throw Error('无法读取视频时长。')
  return el
 }
 function pixels(media,w,h){
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  ctx.imageSmoothingQuality='high'
  return ()=>{ctx.drawImage(media,0,0,w,h);return ctx.getImageData(0,0,w,h)}
 }
 async function seek(el,t){
  if(Math.abs(el.currentTime-t)<.001)return
  await new Promise((resolve,reject)=>{
   const id=setTimeout(()=>{el.onseeked=null;reject(Error('无法核对视频画面，请检查原片。'))},12000)
   el.onseeked=()=>{clearTimeout(id);el.onseeked=null;resolve()};el.currentTime=t
  })
 }
 async function processFile(f,confirmed=false,progress=()=>{}){
  const scope=B,root=P.root(),video=f.type==='video/mp4',type=video?'video':'image'
  const rule=policy(type),s=rule.style,urls=[]
  const check=()=>{if(scope!==B)throw Error('工作区发生变化，已中止入库。')}
  await P.validate(f)
  if(!assetTypes.includes(f.type))throw Error('仅支持图片或 MP4。')
  const hash=await digest(f)
  check()
  const previous=rows().find(x=>x.sha256===hash&&['applied','manual','existing','confirmed'].includes(x.logoState))
  if(previous)return previous
  const ruleKey=JSON.stringify([rule.file?.id,s])
  const cached=rows().find(x=>x.inputHash===hash&&x.ruleKey===ruleKey&&x.logoState==='applied')
  if(!confirmed&&rule.state==='on'&&cached)return cached
  async function keep(logoState){
   check()
   return {...await P.saveFile(f),logoState,sha256:hash,time:now()}
  }
  if(confirmed)return keep('confirmed')
  if(rule.state!=='on')return keep(rule.state==='off'?'disabled':'missing')
  progress('正在检查已有标识…')
  try{
   const src=await loadMedia(f,video,urls),w=video?src.videoWidth:src.naturalWidth,h=video?src.videoHeight:src.naturalHeight
   const files=R.marks(root,scope).map(x=>x.file)
   const templates=[]
   let logo
   for(const file of [rule.file,...files.filter(x=>x.id!==rule.file.id)]){
    const img=await loadMedia(await P.read(file),false,urls)
    if(!logo)logo=img
    const scale=96/Math.max(img.naturalWidth,img.naturalHeight)
    const px=pixels(img,Math.max(1,Math.round(img.naturalWidth*scale)),Math.max(1,Math.round(img.naturalHeight*scale)))
    templates.push(R.template(px()))
   }
   const frame=pixels(src,...R.frameSize(w,h))
   let score=0
   for(const t of video?R.times(src.duration):[0]){
    check()
    if(video)await seek(src,t)
    const p=frame()
    for(const template of templates){
     score=Math.max(score,R.probe(p,template,s))
     if(score>=.80)return keep('existing')
    }
   }
   if(score>=.72)return keep('review')
   check();progress('正在合成…')
   const scale=video?Math.min(1,1920/Math.max(w,h),1080/Math.min(w,h)):1
   const paint=BrandExport.painter(video?Math.round(w*scale/2)*2:w,video?Math.round(h*scale/2)*2:h,logo,s,video?src.duration:0)
   let blob
   if(video)blob=await BrandExport.encode(f,paint,new AbortController().signal,p=>progress('正在合成视频　'+p+'%'))
   else{
    paint.ctx.drawImage(src,0,0,w,h);paint.stamp(0)
    blob=await new Promise(resolve=>paint.canvas.toBlob(resolve,'image/png'))
   }
   if(!blob?.size||blob.size>64*1024**2)throw Error('副本无法入库，请缩小原件后重试。')
   const copy=new File([blob],f.name.replace(/\.[^.]+$/,'')+' · '+B.name+(video?'.mp4':'.png'),{type:blob.type})
   check()
   const original=await P.saveFile(f)
   check()
   return {...await P.saveFile(copy),logoState:'applied',mark:rule.file,style:s,original,time:now(),ruleKey,inputHash:hash,sha256:await digest(copy)}
  }finally{urls.forEach(u=>URL.revokeObjectURL(u))}
 }
 function ingest(){
  modal('导入成品','<p class="muted">'+esc(P.fullname())+'　/　按当前规则处理并存入待审核。不会自动发布。</p>'+
   '<label>选择新图片或视频 · 最大 64 MB<input type="file" name="source" required accept="image/jpeg,image/png,image/webp,video/mp4"></label>'+uploadHint()+
   '<p id="alProgress" role="status"></p>',async d=>{
    const scope=B,progress=$('#alProgress')
    const f=await processFile(d.source,d.hasLogo==='on',msg=>progress.textContent=msg)
    if(scope!==B)throw Error('当前工作区已改变。')
    const found=rows().some(x=>x.sha256===f.sha256)
    if(!found)await P.change(()=>B.jobs.unshift({title:d.source.name.replace(/\.[^.]+$/,''),text:d.source.name,k:f.type==='video/mp4'?7:2,s:1,time:now(),files:[f],brandLogo:f.mark,stamp:f.style,model:'成品导入',refs:labels[f.logoState]}))
    if(typeof inlineNotice!=='undefined')inlineNotice(found?'成品已存在，未重复入库。':labels[f.logoState])
    setTimeout(()=>go(12,P.daily()?'private':f.type==='video/mp4'?'video':'image'),0)
   },'处理并入库')
 }
 async function fromProvider(job,r){
  if(!r?.link?.startsWith('https://')||r.logoDone||!B.jobs.includes(job))return
  const scope=B
  try{
   const res=await fetch(r.link,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(60000)})
   if(!res.ok||Number(res.headers.get('content-length'))>64*1024**2)throw Error()
   const blob=await res.blob()
   if(B!==scope||!assetTypes.includes(blob.type))throw Error()
   const file=await processFile(new File([blob],job.title+'.'+blob.type.split('/')[1],{type:blob.type}))
   if(B!==scope)return
   if(!(job.files||[]).some(x=>x.sha256===file.sha256))(job.files??=[]).push(file)
   job.s=1;r.logoDone=true;r.logoNote=labels[file.logoState]
  }catch{r.logoNote='结果未自动入库，请下载原件并从附件导入。'}
  if(B===scope)await sync()
 }
 return {card,settings,ingest,processFile,fromProvider,digest,uploadHint,update,label,original}
})()
