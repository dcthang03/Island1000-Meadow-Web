// Self-contained viewer, with its own clock and no access to the player's save.
const el=id=>document.getElementById(id)
const view=el('view'),g=view.getContext('2d')
const label={Y:'Bus vàng',E:'Bus điện',lime:'Cây tán rộng',laurel:'Nguyệt quế',flame:'Cây hoa đỏ',
  plumeria:'Sứ trắng',almond:'Bàng biển',cypress:'Hoàng đàn',juniper:'Bách xù',coconut:'Dừa biển',fan:'Cọ quạt',
  jacaranda:'Cây hoa hồng',elm:'Du',pine:'Thông',palm:'Cọ biển',hedge:'Bụi cắt tỉa',bougainvillea:'Hoa giấy',
  saltbush:'Bụi chịu gió',grass:'Cỏ biển',rock:'Đá ven bờ',bin:'Thùng rác',planter:'Bồn hoa',lamp:'Đèn đường',
  parkLamp:'Đèn công viên',bench:'Ghế gỗ ngang',benchY:'Ghế gỗ dọc',fountain:'Đài phun nước',gate:'Cổng đảo',
  beacon:'Hải đăng',all:'Bản đồ bốn tuyến',shared:'S07 · Trung chuyển',Y1:'Y1 · Khu tri thức',Y2:'Y2 · Khu ở',
  E1:'E1 · Đi thương cảng',E2:'E2 · Đi cổng đảo'}
for(let i=0;i<12;i++)label['stop'+i]=['Trạm trung tâm','Trạm phố','Trạm ven cảng'][Math.floor(i/4)]+' · '+(i%4)*90+'°'
for(const key of Object.keys(meadowArt.models))if(!label[key]){
  const [,family,code]=key.match(/([a-z]+)(\d+)/),n=Number(code)
  const count=n.toString(2).split('1').length-1
  label[key]=({node:count===4?'Ngã tư':count===3?'Ngã ba':count===1?'Cuối đường':[5,10].includes(n)?'Nút thẳng':'Góc bo',
    street:['Phố trung tâm','Phố dân cư','Đường cảng'][n>>1],path:'Đá lát',bay:'Điểm đón',short:'Đoạn ngắn',approach:'Lối tiếp giáp'})[family]+' · '+code
}
let category='bus',current='Y',zoom=1,px=0,py=0,drag=null,night=false,grid=false,playing=false,heading=0,door=0,goal=0,network
let last=performance.now(),dirty=true,clock=0
const kit=makeMeadowKit(()=>{dirty=true;thumbnails()})
const terrain=new Image()
terrain.onload=()=>dirty=true
terrain.src='assets/world/terrain.webp'
const xy=(x,y)=>[x-y,.53*(x+y)]
const groups={bus:'Xe buýt',routes:'Tuyến & trạm',green:'Cây xanh',street:'Tiện ích',roads:'Đường phố'}
function busFor(kind,i=0,open=0){
  const a=i*Math.PI/32
  return {route:{kind,vehicle:meadowArt.vehicles[kind]},p:{x:0,y:0,u:Math.cos(a),v:Math.sin(a)},door:open,signal:open?1:0,braking:open>0}
}
function still(ctx,key,w,h,thumb=false){
  const bus=!!meadowArt.vehicles[key]
  const [,,sw,sh,u,v,k]=bus?[0,0,44,36,22,23,1]:meadowArt.models[key]
  const scale=Math.min(w*k/sw,h*k/sh)*(thumb?.89:.76)
  ctx.save()
  ctx.translate(w/2+(u-sw/(2*k))*scale,h/2+(v-sh/(2*k))*scale)
  ctx.scale(scale,scale)
  if(bus)kit.vehicle(ctx,busFor(key,thumb?0:heading,thumb?0:door),thumb?1:8,!thumb&&night?2:0,clock,!thumb&&grid)
  else kit.stamp(ctx,key,0,0)
  if(grid&&!thumb){
    ctx.lineWidth=1.5/scale;ctx.strokeStyle='#c1436e'
    ctx.beginPath()
    for(const t of [-1,1]){ctx.moveTo(-17,t*9.01);ctx.lineTo(17,-t*9.01)}
    ctx.stroke()
    if(bus){
      const info=meadowArt.vehicles[key],a=heading*Math.PI/32
      for(const x of [-1,1])for(const y of [-1,1]){
        const l=x*info.wheelbase/2,b=y*3.24
        ctx.beginPath();ctx.arc(...xy(l*Math.cos(a)-b*Math.sin(a),l*Math.sin(a)+b*Math.cos(a)),.27,0,Math.PI*2)
        ctx.fillStyle='#d0416f';ctx.fill()
      }
    }
  }
  ctx.restore()
}
function thumbnails(){
  for(const c of el('list').querySelectorAll('canvas')){
    const m=c.getContext('2d')
    m.clearRect(0,0,c.width,c.height)
    still(m,c.dataset.item,c.width,c.height,true)
  }
}
function reset(){zoom=1;px=py=0;dirty=true}
function select(key){
  current=key;reset()
  for(const b of el('list').children)b.setAttribute('aria-pressed',b.dataset.item===key)
  el('title').textContent=label[key]
  heading=door=goal=clock=0
  el('angle').value=0;el('door').textContent='Mở cửa'
  playing=category==='routes' && key!=='all'
  if(category==='routes'){
    network=createTransit(streets,transitPlan,meadowArt.vehicles)
    if(key==='shared')for(let i=0;i<1446;i++)network.advance(.25)
    el('details').textContent='4 tuyến · 8 xe · 20 trạm'
  }else if(category==='bus'){
    const v=meadowArt.vehicles[key]
    el('details').textContent=v.length+' × '+v.width+' · 64 hướng'
  }else el('details').textContent=key+' · Blender'
}
function group(k){
  category=k
  for(const b of el('groups').children)b.setAttribute('aria-pressed',b.dataset.group===k)
  const keys=k==='bus'?['Y','E']:k==='routes'?['all','shared','Y1','Y2','E1','E2']:Object.keys(meadowArt.models).filter(key=>meadowArt.models[key][7]===k)
  el('list').replaceChildren()
  for(const key of keys){
    const b=document.createElement('button')
    b.dataset.item=key
    b.onclick=()=>select(key)
    if(k!=='routes'){
      const c=document.createElement('canvas')
      c.width=156;c.height=110;c.dataset.item=key;b.append(c)
    }
    b.append(label[key]);el('list').append(b)
  }
  el('summary').textContent=groups[k]+' · '+keys.length
  for(const id of ['door','angle','degrees'])el(id).hidden=k!=='bus'
  el('surface').hidden=k==='routes'
  el('play').hidden=!['bus','routes'].includes(k)
  select(keys[0]);thumbnails()
}
function routes(w,h){
  const focus=network.fleet.find(b=>b.route.id===current)
  const k=(focus||current==='shared'?Math.min(w/130,h/93):Math.min(w/4390,h/2090))*zoom
  const [u,v]=focus?xy(focus.p.x,focus.p.y):current==='shared'?xy(0,354):[72,70]
  g.translate(w/2+px-u*k,h/2+py-v*k)
  g.scale(k,k)
  if(terrain.naturalWidth)g.drawImage(terrain,-2800,-1650,5600,3100)
  const visible=(a,b,r)=>Math.abs((a-u)*k+px)<w/2+r*k && Math.abs((b-v)*k+py)<h/2+r*k
  kit.lanes(g,network,visible)
  for(const stop of network.stops.values())kit.shelter(g,stop)
  function stroke(points,color,width){
    g.strokeStyle=color;g.lineWidth=width;g.beginPath()
    for(const p of points)g.lineTo(...p)
    g.stroke()
  }
  if(grid)for(const [x,y,a,b] of streets)stroke([xy(x,y),xy(a,b)],'#fff',1.6/k)
  for(const route of network.routes){
    if(focus && route!==focus.route || !grid && current!=='all')continue
    const color={Y1:'#ffcd51',Y2:'#e76832',E1:'#30c9da',E2:'#3469be'}[route.id]
    const points=[],arrows=[]
    for(let d=0;d<=route.length+2;d+=2){
      const p=network.at(route,d),a=xy(p.x,p.y)
      points.push(a)
      if(grid && d%12===0){
        g.beginPath()
        for(const [m,n] of [[1,1],[1,-1],[-1,-1],[-1,1]]){
          const l=m*route.vehicle.length/2,b=n*route.vehicle.width/2
          g.lineTo(...xy(p.x+l*p.u-b*p.v,p.y+l*p.v+b*p.u))
        }
        g.fillStyle='#ffb51831';g.fill()
      }
      if(grid && d%84===0){
        const angle=Math.atan2((p.u+p.v)*.53,p.u-p.v)
        arrows.push([[-8,-5],[0,0],[-8,5]].map(([x,y])=>[a[0]+(x*Math.cos(angle)-y*Math.sin(angle))/k,a[1]+(x*Math.sin(angle)+y*Math.cos(angle))/k]))
      }
    }
    if(grid || current==='all')stroke(points,color,2.25/k)
    for(const arrow of arrows)stroke(arrow,'#302a18',2.5/k)
  }
  if(night){g.fillStyle='#071c3e8c';g.fillRect(-3000,-1800,6000,3600)}
  for(const b of network.fleet)kit.vehicle(g,b,k,night?2:0,clock,grid)
  for(const stop of network.stops.values()){
    kit.label(g,stop,k,night)
    if(grid || current==='all'){
      const [a,b]=xy(stop.x,stop.y)
      g.fillStyle='#172f30';g.beginPath();g.arc(a,b,4/k,0,Math.PI*2);g.fill()
      if(k<1.68){
        g.font='bold '+(12/k)+'px sans-serif'
        g.fillStyle='#102b2c';g.fillRect(a-14/k,b-20/k,30/k,15/k)
        g.fillStyle='white';g.fillText(stop.id,a-10/k,b-8/k)
      }
    }
  }
}
function paint(){
  const w=view.clientWidth,h=view.clientHeight,q=Math.min(devicePixelRatio,2)
  if(view.width!==Math.round(w*q)||view.height!==Math.round(h*q)){view.width=Math.round(w*q);view.height=Math.round(h*q)}
  g.setTransform(q,0,0,q,0,0)
  g.fillStyle=night?'#28404b':({green:'#91ab69',road:'#797970',studio:'#e3ebdf'})[el('surface').value]
  g.fillRect(0,0,w,h);g.save()
  if(category==='routes')routes(w,h)
  else{
    g.translate(px+w/2,py+h/2);g.scale(zoom,zoom);g.translate(-w/2,-h/2)
    if(night&&category!=='bus')g.filter='brightness(.68)'
    still(g,current,w,h)
  }
  g.restore()
  el('play').textContent=playing?'Tạm dừng':category==='bus'?'Xoay':'Chạy'
  el('degrees').textContent=heading*5.625+'°'
  el('legend').hidden=!grid||category!=='routes'
}
function loop(ms){
  const dt=Math.min(.1,(ms-last)/1000)
  last=ms
  if(playing || category==='bus')clock+=dt*1000
  if(category==='routes'&&playing){
    network.advance(dt);dirty=true
    if(current==='shared'&&clock>13800)select(current)
  }
  if(category==='bus'){
    if(playing){heading=Math.floor(clock/126)%64;el('angle').value=heading;dirty=true}
    if(goal!==door){door+=Math.sign(goal-door)*Math.min(Math.abs(goal-door),dt/.76);dirty=true}
  }
  if(dirty){paint();dirty=false}
  requestAnimationFrame(loop)
}
for(const [k,name] of Object.entries(groups)){
  const btn=document.createElement('button');btn.dataset.group=k;btn.textContent=name
  btn.onclick=()=>group(k);el('groups').append(btn)
}
el('surface').onchange=()=>dirty=true
el('grid').onclick=()=>{grid=!grid;el('grid').setAttribute('aria-pressed',grid);dirty=true}
el('night').onclick=()=>{night=!night;el('night').setAttribute('aria-pressed',night);dirty=true}
el('angle').oninput=()=>{playing=false;heading=Number(el('angle').value);goal=door=0;el('door').textContent='Mở cửa';dirty=true}
el('play').onclick=()=>{
  playing=!playing
  if(category==='bus'){goal=door=0;clock=heading*126;el('door').textContent='Mở cửa'}
  dirty=true
}
el('door').onclick=()=>{
  playing=false;heading=Math.round(heading/16)*16%64;el('angle').value=heading
  goal=1-goal;el('door').textContent=goal?'Đóng cửa':'Mở cửa';dirty=true
}
function magnify(n){zoom=Math.max(.23,Math.min(32,zoom*n));dirty=true}
el('fit').onclick=reset
el('plus').onclick=()=>magnify(1.35)
el('minus').onclick=()=>magnify(1/1.35)
view.onwheel=e=>{e.preventDefault();magnify(e.deltaY>0?.85:1/.85)}
view.onpointerdown=e=>{drag=[e.clientX-px,e.clientY-py];view.setPointerCapture(e.pointerId)}
view.onpointermove=e=>{if(drag){px=e.clientX-drag[0];py=e.clientY-drag[1];dirty=true}}
view.onlostpointercapture=()=>drag=null
new ResizeObserver(()=>dirty=true).observe(view)
group('bus')
requestAnimationFrame(loop)
