// Only the deployed XS host may request credentials. GitHub Pages is a standalone demo.
const XS = (() => {
  const online = location.origin === "https://xs.wonderelian.com" || location.origin === "http://127.0.0.1:18938";
  const guestKey = 'xs.guest.workspace.1';
  const bus = typeof BroadcastChannel==='function' ? new BroadcastChannel('xs.role') : null;
  if(bus) bus.onmessage=()=>location.reload();
  addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
  const session={online,admin:false,lib:null};
  const json=async(url,init)=>{
    const response=await fetch(url,{cache:'no-store',...init});
    const output=await response.json().catch(()=>({error:'服务暂时不可用，请稍后重试。'}));
    if(!response.ok||output.error)throw new Error(output.error||'请求失败，请刷新后重试。');
    return output;
  };
  const request=(name,data)=>{
    if(!online)throw Error('请在正式域名使用管理功能。');
    return json('/api/'+name,data===undefined?{}:{method:'POST',headers:{'X-XS':'1','Content-Type':data instanceof File?'application/octet-stream':'application/json'},body:data instanceof File?data:JSON.stringify(data)});
  };
  async function open(){
    if(online)session.admin=(await request('session')).admin;
    session.lib=await (session.admin?request('catalog'):json('./collection.json'));
    return session;
  }
  async function leave(){
    if(!confirm('退出管理账号？未保存的编辑会丢失。'))return;
    try{
      await request('logout',{});
      bus?.postMessage('guest');
      if(typeof Manager!=='undefined'){session.admin=false;session.lib=null;await init();return}
      location.replace('./');
    }catch(e){alert(e.message)}
  }
  function guest(){
    try{return JSON.parse(localStorage.getItem(guestKey)||'null')}
    catch{return null}
  }
  function reset(){
    if(!confirm('清空当前浏览器中的访客资料和稿件，恢复一休案例？'))return;
    localStorage.removeItem(guestKey);Portfolio.resetLocal();if(typeof Manager!=='undefined')return init();location.replace('./');
  }
  async function save(data){
    if(session.admin)return request('workspace',data);
    if((guest()?.rev||0)!==data.rev)throw Error('另一窗口已更新体验数据，请复制当前修改后刷新。');
    const saved={...data,rev:data.rev+1};
    try{localStorage.setItem(guestKey,JSON.stringify(saved))}
    catch{throw Error('当前浏览器无法保存，请检查浏览器存储空间或权限。')}
    return {rev:saved.rev};
  }
  const asset=id=>(/^p-[a-f0-9-]{36}$/.test(id)?'/api/file/':'./asset/')+encodeURIComponent(id);
  return {session,open,request,json,leave,guest,save,reset,asset,announce:()=>bus?.postMessage('admin')};
})();
