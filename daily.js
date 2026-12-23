// Only the administrator receives the private platform ledger.
function createDaily(root, options){
  const {dialog,modal,note,edit,signIn,refresh,fill,items}=options;
  let timer,watch,stopped=false;
  function footer(){
    if(!options.browse)return;
    const trigger=root.querySelector('.flowFoot a');
    trigger.outerHTML='<button type="button" class="link" id="browseDays">浏览每日一图 '+icon('arrow-down')+'</button>';
    root.querySelector('#browseDays').onclick=options.browse
  }
  const networks = {instagram:'Instagram',pinterest:'Pinterest',tiktok:'TikTok',youtube:'YouTube'};
  const labels = {asset_ready:'素材就绪',draft_saved_verified:'已存草稿',scheduled_verified:'已排期',published_verified:'已发布',blocked:'受阻',paused_by_user:'已暂停',queued_for_heartbeat:'等待执行',unverified:'待核验'};
  const notes = {login:'账号需要重新登录。',verification:'需要完成平台验证。',handoff:'当时浏览器由用户接管，平台状态未核验。',blocked:'平台操作受阻，请在原任务中检查。',paused:'原任务已暂停。',missing:'未收到平台回执。',conflict:'平台记录与排期清单不一致。',evidence:'缺少可核验的排期时间或公开链接。'};
  const clock = (value,day=false) => value?new Date(value).toLocaleString('sv-SE',{timeZone:'Asia/Shanghai'}).slice(day?5:11,16):'—';
  let report, selected=options.initial, loading=false;
  const original=typeof Schedules==='undefined'||Schedules.legacy('image');
  const description=original?'每日自动化':'原日图任务记录';
  function guest(){
    root.innerHTML=`<div class="flowHead"><h2>${icon('calendar-clock')}一休冥想 · 每日自动化</h2><button class="primary" id="enterDaily">${icon('lock-keyhole')}登录查看发布状态</button></div>
    <div class="journey"><div><b>08:30</b><strong>每日出图</strong><p>生成一张品牌日图，核对画面与品牌标识。</p></div>
    <div><b>定稿后</b><strong>自动入库</strong><p>同一张图匹配四份平台文案，校验后收录到成品库。</p></div>
    <div><b>20:30</b><strong>发布与核验</strong><p>核对平台排期、账号与公开链接，逐个平台记录结果。</p></div></div>
    <div class="flowFoot"><p>北京时间　·　Instagram / Pinterest / TikTok / YouTube</p><a href="#catalog">浏览每日一图 ${icon('arrow-up-right')}</a></div>`;
    if(!original){root.querySelector('h2').textContent='一休冥想 · '+description;root.querySelector('.journey').remove();root.querySelector('.flowFoot p').textContent='登录后查看原有回执'}
    root.querySelector('#enterDaily').onclick=()=>{signIn(false)};
    footer();refresh();
  }
  function draw(){
    const {rows,today,synced}=report;
    const current=rows.find(r=>r.day===today);
    const row=rows.find(r=>r.day===selected)||rows[0];
    const logoStatus=({applied:'已自动加 Logo',existing:'已有 Logo，保留原件',disabled:'本次未启用加标'})[row?.logoState];
    const now=clock(Date.now());
    const headline=!original?'原日图回执':current?(current.hidden?'今日已入库 · 已隐藏':'今日已入库'):(now<'08:30'?'今日等待出图':'今日成品尚未回传');
    if(!row){root.innerHTML='<h2>一休冥想 · 每日自动化</h2><p>尚未回传原日图任务记录。</p>';return}
    const counts=status=>Object.values(row.channels).filter(v=>v.status===status).length;
    root.innerHTML=`<div class="flowHead"><div><h2>${icon('calendar-clock')}一休冥想 · ${description}</h2><p>${original?'北京时间 08:30 制作与排期　/　20:30 发布与核验':'仅展示历史记录。新任务请查看上方计划执行记录。'}</p></div>
     <div class="flowTools"><select aria-label="查看日期" id="pickDay">${rows.map(r=>'<option value="'+esc(r.day)+'" '+(r.day===row.day?'selected':'')+'>'+esc(r.day)+(r.day===today?' · 今天':'')+'</option>').join('')}</select>
     <button class="border" id="pullDaily" title="刷新发布状态" aria-label="刷新发布状态">${icon('refresh-cw')}</button></div></div>
     <div class="flowNotice"><strong>${esc(today.slice(5))} · ${headline}</strong><span>最近同步　${clock(synced,true)}</span></div>
     ${report.accountCheck?'<div class="accountCheck"><b>'+clock(report.accountCheck.at)+' 账号检查</b>'+Object.entries(networks).map(([key,name])=>{
        const state=report.accountCheck.channels[key]
        return '<span class="'+(state==='login'?'attention':'')+'">'+name+' · '+({login:'待登录',access:'已见操作入口'}[state]||'待核验')+'</span>'
     }).join('')+'</div>':''}
     <div class="flowGrid">
      <div class="flowArt"><img src="${XS.asset(row.image)}" alt="${esc(row.title)}">
        <div><strong>${esc(row.title)}</strong><p>${esc(row.day)} · ${row.hidden?'成品已隐藏':'已入成品库'}${logoStatus?' · '+esc(logoStatus):''}</p><button class="link" id="editDaily">${icon('pencil-line')}编辑成品</button></div>
      </div>
      <div class="flowStates"><div class="rollup"><b>${esc(row.day)} · 平台回执</b><span>已核验发布 ${counts('published_verified')}/4　已排期 ${counts('scheduled_verified')}　受阻 ${counts('blocked')}</span></div>
       ${Object.entries(networks).map(([key,name])=>{
         const ch=row.channels[key];
         const info=notes[ch.reason]||({asset_ready:'等待平台操作',scheduled_verified:'已核实定时任务',published_verified:'已核实公开链接',draft_saved_verified:'草稿已回读'})[ch.status]||'尚无可核验结果';
         return `<div class="network"><div><strong>${name}</strong><small>@${esc(ch.account)}</small></div>
          <div class="slot"><small>${ch.url&&ch.checked?(ch.format==="video"?"短片":"图文")+" · 已核验":"计划时间"}</small>${clock(ch.url&&ch.checked?ch.checked:ch.planned,true)}</div>
          <div class="networkResult"><span class="flag ${esc(ch.status)}">${labels[ch.status]||'待核验'}</span>${ch.url?'<a rel="noopener noreferrer" target="_blank" href="'+esc(ch.url)+'">查看原帖 '+icon('external-link')+'</a>':'<small>'+esc(info)+'</small>'}</div>
          <button class="link" data-network="${key}">文案${icon('chevron-right')}</button></div>`;
       }).join('')}
      </div>
     </div>
     <div class="flowFoot"><p>平台状态取自原任务的核验记录。成品入库不代表已在社媒发布。</p><a href="#catalog">查看每日一图 ${icon('arrow-up-right')}</a></div>`;
    root.querySelector('#pickDay').onchange=e=>{selected=e.target.value;options.select?.(selected);draw()};
    root.querySelector('#pullDaily').onclick=()=>load(true);
    root.querySelector('#editDaily').onclick=()=>{
      const item=items().find(r=>r.file.id===row.image);
      if(item)edit(item);else note('日图正在同步，稍后请刷新状态。');
    };
    for(const button of root.querySelectorAll('[data-network]')){
      button.onclick=()=>{
        const key=button.dataset.network, ch=row.channels[key];
        modal(networks[key]+' · 发布文案','<p>'+esc(row.day)+'　@'+esc(ch.account)+'　'+esc(labels[ch.status])+'</p><h3>'+esc(ch.title)+'</h3><p class="copy">'+esc(ch.caption||'未收到该平台文案')+'</p><p>平台核验时间　'+clock(ch.checked,true)+'</p>',ch.caption?'复制文案与标签':'关闭',async()=>{
          if(ch.caption){await navigator.clipboard.writeText(ch.caption);note('文案已复制')}
        });
      }
    }
    footer();refresh();
  }
  async function load(force=false){
    if(stopped)return;
    if(!XS.session.admin){guest();return}
    if(loading||dialog.open)return;
    loading=true;
    try{
      const incoming=await XS.request('yixiu');
      if(stopped)return;
      if(force||!report||incoming.accountCheck?.at!==report.accountCheck?.at||incoming.synced!==report.synced||incoming.today!==report.today){
        if(report){XS.session.lib=await XS.request('catalog');fill()}
        report=incoming;draw();
      }
      if(force)note('发布状态已刷新');
    }catch(error){root.textContent=error.message+' 请刷新页面或重新登录。';report=null}
    finally{loading=false}
  }
  function syncEdit(){
    if(!report||stopped)return;
    for(const r of report.rows){
      const v=items().find(v=>v.file.id===r.image);
      if(v){r.hidden=!!v.hidden;r.title=v.title}
    }
    draw();
  }
  function focus(){if(location.hash==='#daily')root.scrollIntoView({block:'start'})}
  async function start(){
    await load();if(stopped)return;focus();
    window.addEventListener('hashchange',focus);
    if(XS.session.admin){
      watch=()=>{if(!document.hidden&&!root.contains(document.activeElement))load()};
      timer=setInterval(watch,90000);document.addEventListener('visibilitychange',watch);
    }
  }
  function dispose(){stopped=true;clearInterval(timer);if(watch)document.removeEventListener('visibilitychange',watch);window.removeEventListener('hashchange',focus)}
  return {start,syncEdit,dispose}
}
