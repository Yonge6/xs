// Shared by the workspace, the authenticated automation endpoint and the local renderer.
globalThis.LogoRules=(()=>{
 const places=['左上','上居中','右上','左下','下居中','右下']
 const valid=f=>f&&['image/jpeg','image/png','image/webp'].includes(f.type)&&typeof f.id==='string'
 const num=(n,a,b,d)=>Number.isFinite(n)?Math.max(a,Math.min(n,b)):d
 function marks(root,scope=root){
  const rows=[],seen=new Set()
  const add=(file,label)=>{
   if(!valid(file)||seen.has(file.id))return
   seen.add(file.id);rows.push({file,label})
  }
  add(scope.logo,scope===root?'品牌 Logo':'项目 Logo');add(root.logo,'品牌 Logo')
  for(const b of new Set([scope,root]))for(const m of b.materials||[])if(m.kind==='品牌标识')add(m.file,m.name)
  return rows
 }
 function policy(root,scope,type){
  const own=scope.autoLogo?.[type],inherit=scope!==root&&(!own||own==='inherit')
  const base=inherit?root:scope,mode=base.autoLogo?.[type]||'on'
  const raw=base.logoStyles?.[type]||{}
  const all=marks(root,scope)
  const mark=(inherit&&valid(scope.logo)?'':raw.mark)||''
  const file=mark?all.find(x=>x.file.id===mark)?.file:scope.logo||root.logo
  const state=mode==='off'?'off':valid(file)?'on':'missing'
  return {type,state,inherit,file:valid(file)?file:null,mark,style:{
   place:Math.floor(num(raw.place,0,5,2)),width:num(raw.width,5,70,14),
   edge:num(raw.edge,0,15,4),opacity:num(raw.opacity,10,100,100),tail:type==='video'&&raw.tail===true
  }}
 }
 function box(w,h,lw,lh,s){
  const factor=Math.min(w*s.width/100/lw,h*.42/lh),width=Math.max(1,Math.round(lw*factor)),height=Math.max(1,Math.round(lh*factor))
  const edge=Math.round(Math.min(w,h)*s.edge/100)
  return {width,height,x:[edge,Math.round((w-width)/2),w-width-edge][s.place%3],y:s.place<3?edge:h-height-edge}
 }
 const frameSize=(w,h)=>{const f=Math.min(1,288/Math.min(w,h),540/Math.max(w,h));return [Math.round(w*f),Math.round(h*f)]}
 function times(duration){
  const count=Math.min(50,Math.max(3,Math.ceil(duration*1.5)))
  return [...new Set([Math.max(0,duration-.12),Math.max(0,duration-1),0,duration/2,...Array.from({length:count},(_,i)=>duration*(i+.35)/count)])]
 }
 // Select opaque points across the whole design, including colour contrasts.
 function template({data,width:w,height:h}){
  const list=[],inner=[]
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const i=4*(y*w+x)
   if(data[i+3]<155)continue
   const p={x:(x+.5)/w,y:(y+.5)/h,r:data[i],g:data[i+1],b:data[i+2]}
   list.push(p)
   if(x<2||x>=w-2||y<2||y>=h-2)continue
   let diff=0
   for(const k of [i-4,i+4,i-4*w,i+4*w])diff+=Math.abs(data[k]-p.r)+Math.abs(data[k+1]-p.g)+Math.abs(data[k+2]-p.b)+255-data[k+3]
   if(diff<195)inner.push(p)
  }
  if(inner.length>36)list.splice(0,list.length,...inner)
  if(!list.length)throw Error('Logo 过于透明，请用清晰的原标识。')
  const selected=[],step=Math.max(1,Math.floor(list.length/750))
  for(let n=0;n<52;n++){
   let best=-1,point
   for(let ix=0;ix<list.length;ix+=step){
    const p=list[ix]
    let d=n?10:1-Math.abs(p.x-.5)-Math.abs(p.y-.5)
    for(const q of selected)d=Math.min(d,(p.x-q.x)**2+(p.y-q.y)**2+((p.r-q.r)**2+(p.g-q.g)**2+(p.b-q.b)**2)/140000)
    if(d>best){best=d;point=p}
   }
   if(!point||best<=0)break
   selected.push(point)
  }
  if(selected.length<6)throw Error('Logo 细节不足，请手动核对。')
  const range=arr=>Math.max(...arr)-Math.min(...arr)
  const plain=Math.max(...['r','g','b'].map(k=>range(selected.map(p=>p[k]))))<48
  // Contrast samples on a transparent logo's outside edge distinguish it from a flat background.
  const fringe=[]
  if(plain){
   for(const p of selected){
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
     for(let i=2;i<=Math.max(w,h);i+=2){
      const x=Math.floor(p.x*w+dx*i),y=Math.floor(p.y*h+dy*i)
      if(x<0||x>=w||y<0||y>=h||data[4*(y*w+x)+3]<25){
       fringe.push({x:(x+.5)/w,y:(y+.5)/h});break
      }
     }
    }
   }
  }
  return {selected,plain,fringe,w,h}
 }
 function probe({data,width:w,height:h},t,style){
  const points=t.selected
  const sizes=new Set([box(w,h,t.w,t.h,style).width])
  for(const p of [5,7,9,10,12,14,16,18,20,24,28,32,36,39.2,42,46,50,55,60,65,70])sizes.add(Math.round(w*p/100))
  let peak=0
  for(const width of sizes){
   const height=Math.round(width*t.h/t.w)
   if(width<8||height<4||height>h*.48)continue
   const offsets=points.map(p=>4*(Math.floor(p.y*height)*w+Math.floor(p.x*width)))
   const delta=(i,n)=>Math.abs(data[i]-points[n].r)+Math.abs(data[i+1]-points[n].g)+Math.abs(data[i+2]-points[n].b)
   const limit=points.length
   for(let y=0;y<=h-height;y++)for(let x=0;x<=w-width;x++){
    const start=4*(y*w+x)
    if(delta(start+offsets[0],0)>242&&delta(start+offsets[1],1)>215||delta(start+offsets[2],2)>254&&delta(start+offsets[3],3)>208)continue
    let cost=0,n=0
    for(;n<limit;n++){
     cost+=Math.min(245,delta(start+offsets[n],n))
     if(n===6&&cost>935||cost>95*limit)break
    }
    if(n<limit)continue
    const mean=cost/limit
    if(t.plain){
     let edge=0,total=0
     for(const p of t.fringe){
      const a=x+Math.floor(p.x*width),b=y+Math.floor(p.y*height)
      if(a>=0&&a<w&&b>=0&&b<h){total++;if(delta(4*(b*w+a),0)>120)edge++}
     }
     if(!total||edge/total<.39)continue
    }
    peak=Math.max(peak,1-mean/255)
    if(peak>=.90)return peak
   }
  }
  return peak
 }
 return {policy,marks,box,places,template,probe,frameSize,times}
})()
