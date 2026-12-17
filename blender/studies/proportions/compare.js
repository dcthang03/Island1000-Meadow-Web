// Independent comparison. All panes use one camera and one fixed source rectangle.
const $ = id => document.getElementById(id)
const versions = ['A','B','C']
const names = ['Original','Refined','Architectural Realism']
const houses = ['cottage','town','villa']
const notes = {
  cottage:['Nhà vườn · Nắng','Theo dõi cột trắng ở mép hiên và khoảng trống bên dưới mái ngói. Cột neo tại hai đầu, thu theo đường kính. Ở đây lan can nằm trên tường rào.'],
  town:['Nhà phố · Nắng','Soi đố kính của cửa tầng trên, nét sắt rèn ở ban công và diềm của năm ô cửa mái. Nhà này có trụ ốp tường nên số đo cột là bề rộng trụ ốp.'],
  villa:['Biệt thự · Nắng','Quan sát chỗ tiếp giáp giữa đầu cột và vòm, cùng hàng cửa phía trên hồ bơi. Vòm giữ nguyên biên chịu lực bên ngoài. Cột được giảm ít hơn cột hiên nhà vườn.']
}
const metrics = {fascia:'Diềm mái',jamb:'Viền đá cửa sổ',stile:'Khung gỗ cửa sổ',bar:'Đố kính đứng',
  sash:'Thanh ngang kính',column:'Cột hiên',rail:'Tay vịn',baluster:'Thanh sắt đứng',
  mould:'Gờ tường',corbel:'Nẹp đỡ diềm',bevel:'Bevel diềm mái'}
const images = new Map()
let house='cottage', view='hd', zoom=1, pan=[0,0], focus=-1, running=false, drag, scheduled
const panels = versions.map((version,i)=>{
  const node=$('pane').content.firstElementChild.cloneNode(true)
  node.querySelector('strong').textContent=version
  node.querySelector('h2').textContent=names[i]
  $('panels').append(node)
  const canvas=node.querySelector('canvas')
  const link=node.querySelector('a')
  canvas.onpointerdown=e=>{
    stop()
    canvas.setPointerCapture(e.pointerId)
    drag=[e.clientX-pan[0],e.clientY-pan[1]]
  }
  canvas.onpointermove=e=>{
    if(!drag)return
    pan=[e.clientX-drag[0],e.clientY-drag[1]]
    refresh()
  }
  canvas.onlostpointercapture=()=>{drag=null}
  canvas.onwheel=e=>{
    e.preventDefault()
    const r=canvas.getBoundingClientRect()
    magnify(e.deltaY>0 ? 1/1.15 : 1.15,e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)
  }
  canvas.ondblclick=()=>zoom>1.01||focus>=0 ? reset() : magnify(2)
  return {canvas,link,version,list:node.querySelector('dl')}
})

function asset(file){
  if(!images.has(file)){
    const im=new Image()
    im.onload=refresh
    im.onerror=()=>{
      $('notice').hidden=false
      $('notice').textContent='Không đọc được ảnh '+file
    }
    im.src='images/'+file
    images.set(file,im)
  }
  return images.get(file)
}
function refresh(){
  if(!scheduled)scheduled=requestAnimationFrame(paint)
}
function paint(now){
  scheduled=0
  const {size:[w,h],bounds:[left,top,right,bottom],points}=measurements[house]
  const dx=pan[0]+(running?Math.sin(now/830)*12:0)
  const dy=pan[1]+(running?Math.cos(now/1100)*5:0)
  for(const [index,p] of panels.entries()){
    const el=p.canvas
    const width=el.clientWidth,height=el.clientHeight,dpi=Math.min(3,window.devicePixelRatio||1)
    if(!width||!height)continue
    const W=Math.round(width*dpi),H=Math.round(height*dpi)
    if(el.width!==W||el.height!==H){el.width=W;el.height=H}
    const ctx=el.getContext('2d')
    ctx.setTransform(W/width,0,0,H/height,0,0)
    ctx.clearRect(0,0,width,height)
    ctx.imageSmoothingQuality='high'
    if(view==='hd'){
      const im=asset(house+'-'+p.version+'.png')
      if(!im.naturalWidth)continue
      // The same fit and details are defined in A coordinates, even if one alpha edge changes by a pixel.
      const [x,y,span]=points[focus]||[(left+right)/2,(top+bottom)/2,right-left]
      const k=(focus>=0 ? width/span : .94*Math.min(width/span,height/(bottom-top)))*zoom
      ctx.drawImage(im,width/2+dx-x*k,height/2+dy-y*k,w*k,h*k)
    }else{
      const back=asset(house+'-'+view+'.webp'), atlas=asset('map.webp')
      if(!back.naturalWidth||!atlas.naturalWidth)continue
      const {x,y,s,span}=framing[house][view]
      const anchor=house==='villa'?80:68
      const cy=y+span*.53*s
      function layer(){
        ctx.drawImage(back,0,0)
        ctx.drawImage(atlas,index*448,houses.indexOf(house)*256,w/4,h/4,x-w*s/16,y-anchor*s,w*s/8,h*s/8)
      }
      let cut=0
      if(view==='island'){
        const fit=Math.min(width/back.width,height*.6/back.height)
        cut=fit*back.height
        ctx.save()
        ctx.fillStyle='#113c50'
        ctx.fillRect(0,0,width,height)
        ctx.translate((width-fit*back.width)/2,0)
        ctx.scale(fit,fit)
        layer()
        ctx.strokeStyle='#fff1a2'
        ctx.lineWidth=1.6/fit
        ctx.beginPath()
        ctx.arc(x,cy,span*s+7/fit,0,Math.PI*2)
        ctx.stroke()
        ctx.restore()
      }
      ctx.save()
      ctx.beginPath()
      ctx.rect(0,cut,width,height-cut)
      ctx.clip()
      const mid=(cut+height)/2
      ctx.translate(width/2+dx,mid+dy)
      ctx.scale(zoom,zoom)
      ctx.translate(-x,-cy)
      layer()
      ctx.restore()
      if(cut){
        ctx.fillStyle='#fdf6e4'
        ctx.fillRect(0,cut,width,2)
      }
      // Registration marks stay outside the sprite and move with the selected lot.
      const a=s*zoom*span
      ctx.save()
      ctx.beginPath()
      ctx.rect(0,cut,width,height-cut)
      ctx.clip()
      ctx.translate(width/2+dx,mid+dy)
      ctx.lineWidth=1.8
      ctx.strokeStyle='#fff6ba'
      const rx=a+5,ry=a*.76+4,leg=Math.min(a*.32,11)
      for(const u of [-1,1])for(const v of [-1,1]){
        ctx.beginPath()
        ctx.moveTo(u*(rx-leg),v*ry)
        ctx.lineTo(u*rx,v*ry)
        ctx.lineTo(u*rx,v*(ry-leg))
        ctx.stroke()
      }
      ctx.restore()
    }
  }
  if(running)refresh()
}
function stop(){
  running=false
  $('motion').textContent='Thử lia máy'
  $('motion').setAttribute('aria-pressed','false')
  refresh()
}
function reset(){
  stop()
  zoom=1
  pan=[0,0]
  focus=-1
  update()
}
function magnify(factor,x=0,y=0){
  const next=Math.max(view==='hd' ? .55 : 1,Math.min(zoom*factor,8))
  pan=[x+(pan[0]-x)*next/zoom,y+(pan[1]-y)*next/zoom]
  zoom=next
  $('zoom').value=Math.round(zoom*100)+'%'
  refresh()
}
const val=x=>x.toLocaleString('vi-VN',{maximumFractionDigits:4})
function update(){
  document.body.dataset.view=view
  const {values,size}=measurements[house]
  const labels={...metrics,column:house==='town'?'Trụ ốp':'Cột hiên'}
  const rate=(letter,key)=>'−'+Math.round(100*(1-values[letter][key]/values.A[key]))+'%'
  for(const [attr,value] of [['home',house],['view',view],['focus',String(focus)]]){
    for(const b of document.querySelectorAll('[data-'+attr+']')){
      if(b.tagName==='BUTTON')b.setAttribute('aria-pressed',b.dataset[attr]===value)
    }
  }
  $('notesTitle').textContent=notes[house][0]
  $('notes').textContent=notes[house][1]
  $('zoom').value=Math.round(zoom*100)+'%'
  $('native').hidden=view!=='hd'
  $('size').textContent=size.join(' × ')+' px · Cycles · 48 mẫu'
  $('hint').textContent=view==='island' ? 'Toàn đảo ở trên · Vùng chọn ở dưới, tỷ lệ game 27,4%.' :
    view==='district' ? 'Lô 16 · Tỷ lệ khu phố 85,2% ở mức 100%.' :
    '100% vừa khung · 1:1 xem pixel gốc · Kéo để di chuyển.'
  $('measures').innerHTML=Object.entries(labels).map(([key,title])=>
    '<tr><td>'+title+'</td>'+versions.map(l=>'<td>'+val(values[l][key])+
    (l==='A'?'':'<span>'+rate(l,key)+'</span>')+'</td>').join('')+'</tr>').join('')
  for(const {link,version,list,canvas} of panels){
    link.href='images/'+house+'-'+version+'.png'
    link.setAttribute('aria-label','Mở ảnh HD '+notes[house][0]+' '+version)
    canvas.setAttribute('aria-label',notes[house][0]+' · Phiên bản '+version)
    list.innerHTML=['fascia','bar','column'].map(key=>'<div><dt>'+labels[key]+'</dt><dd>'+
      (version==='A'?val(values.A[key])+'<small>BU</small>':rate(version,key))+'</dd></div>').join('')
  }
  refresh()
}
for(const b of document.querySelectorAll('[data-home]'))b.onclick=()=>{
  house=b.dataset.home
  stop()
  zoom=1
  pan=[0,0]
  update()
}
for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>{
  view=b.dataset.view
  reset()
}
for(const b of document.querySelectorAll('[data-focus]'))b.onclick=()=>{
  const region=Number(b.dataset.focus)
  const clear=focus===region
  view='hd'
  stop()
  zoom=1
  pan=[0,0]
  focus=clear?-1:region
  update()
}
$('plus').onclick=()=>magnify(1.25)
$('minus').onclick=()=>magnify(.8)
$('native').onclick=()=>{
  stop()
  const {bounds:[x,y,r,b],points}=measurements[house], el=panels[0].canvas
  const scale=focus>=0 ? el.clientWidth/points[focus][2] : .94*Math.min(el.clientWidth/(r-x),el.clientHeight/(b-y))
  pan=[0,0]
  zoom=1/(scale*Math.min(3,window.devicePixelRatio||1))
  $('zoom').value=Math.round(zoom*100)+'%'
  refresh()
}
$('fit').onclick=reset
$('motion').onclick=()=>{
  if(running)return stop()
  running=true
  $('motion').textContent='Dừng lia'
  $('motion').setAttribute('aria-pressed','true')
  refresh()
}
window.addEventListener('keydown',e=>{
  if(e.key==='Escape') reset()
  if(e.key==='+'||e.key==='=')magnify(1.25)
  if(e.key==='-')magnify(.8)
})
new ResizeObserver(refresh).observe($('panels'))
update()
