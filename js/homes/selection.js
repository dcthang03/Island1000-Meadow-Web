let comparison = null

function closeComparison() {
  if (!comparison) return
  ;({s,X,Y,overview} = comparison.camera)
  comparison = null
  constrain()
}

function selectLot(l) {
  if (visit) return
  closeComparison()
  selected = l
  panel.hidden = !l
  enterBtn.hidden = action.hidden = removeHome.hidden = choices.hidden = true
  hint.hidden = true
  render()
  if (!l) return
  info.textContent = l.kind ? l.name : 'Lô '+String(l.id).padStart(3,'0')
  if (l.kind) return el('small',info,'',l.field)
  const h = homes[l.id], job = jobs.get(jobKey(l.id))
  if (job) return el('small',info,'',(h?'Đang mở rộng · ':'Đang xây · ')+homeName(job.target))
  const p=h && plans[h.variant]
  el('small',info,'',h ? homeName(h)+' · '+p.total+' m²' : 'Đất trống')
  el('small',info,'',plot.cellsPerSide+' × '+plot.cellsPerSide+' ô · '+plot.sideMeters.toLocaleString('vi-VN')+' m mỗi cạnh · '+plot.areaMeters2.toLocaleString('vi-VN')+' m²')
  if (h && !showing && state.migration[l.id]?.approx) el('small',info,'','Chuyển gần đúng · Đã giữ bản cũ')
  enterBtn.hidden = !h || houses.hidden
  action.textContent = showing ? 'Đảo của tôi' : h ? 'Mở rộng' : 'Xây nhà'
  action.hidden = showing ? !!h : !!p && !p.next.length
  removeHome.hidden = showing || !h
}

function choice(text,click,cls='') {
  const b=el('button',choices,cls,text)
  b.onclick=click
  return b
}

function summary(p) {
  return p.floors.length+' tầng · '+p.total+' m² · '+p.beds+' phòng ngủ'
}

// Every thumbnail uses the same zoom, including the wide B3 and tall B2.
const cardScale = Math.min(...Object.values(modular.frames).map(({bounds:[x,y,r,b]}) =>
  Math.min(338/(r-x),210/(b-y))))

function card(h, title, click) {
  const p=plans[h.variant], f=houseFrame(h)
  const b=choice('',click)
  const can=el('canvas',b)
  can.width=360
  can.height=226
  if (atlasReady) {
    const g=can.getContext('2d'), [left,top,right,bottom]=f.bounds
    const k=cardScale
    g.translate(180-(left+right)*k/2,113-(top+bottom)*k/2)
    g.scale(k,k)
    g.drawImage(sheet,...f.rect,0,0,f.rect[2]/modular.atlas.density,f.rect[3]/modular.atlas.density)
  }
  el('strong',b,'',title)
  b.title=summary(p)+' · '+p.use
  return b
}

function menu(play=true,core=null) {
  if (!selected || selected.kind || jobs.has(jobKey(selected.id))) return
  if (showing) {
    const {id}=selected
    const camera={X,Y,s,overview}
    showcase()
    ;({X,Y,s,overview}=camera)
    selectLot(plotAt(id,homes[id]))
    if (!homes[id]) menu(false)
    return
  }
  if (play) sound('build')
  closeComparison()
  enterBtn.hidden=action.hidden=removeHome.hidden=true
  choices.replaceChildren()
  choices.hidden=false
  choices.className=''
  const old=homes[selected.id]
  if (old) {
    info.textContent='Mở rộng · '+homeName(old)
    choices.className='branches'
    for(const id of plans[old.variant].next) {
      const h=residence(id,old.style), p=plans[id]
      const b=card(h,p.name+' +'+(p.total-plans[old.variant].total)+' m²',()=>previewHouse(h))
      el('small',b,'',p.use)
    }
  } else if (!core) {
    info.textContent='Xây nhà · Chọn kiến trúc'
    choices.className='families'
    for (const p of Object.values(plans).filter(p=>p.core===p.id)) {
      const b=card(residence(p.id,'nang'),p.id+' · '+p.name,()=>menu(false,p.id))
      el('small',b,'',summary(p))
    }
  } else {
    info.textContent=plans[core].name+' · Chọn phong cách'
    for (const [style,name] of Object.entries(styles)) {
      const h=residence(core,style)
      card(h,name,()=>previewHouse(h))
    }
    choice('← Kiến trúc',()=>menu(false),'back')
  }
  render()
}

function previewHouse(target) {
  const id=selected.id, before=homes[id]
  if (!allowedBuild(before,target)) return
  if (houses.hidden) toggle(document.querySelector('[data-action="showHomes"]'),houses)
  const f=houseFrame(target)
  comparison={camera:{s,X,Y,overview},before,view:target,
    afterImage:loadPlate(f.file),beforeImage:before && loadPlate(houseFrame(before).file),
    overlay:before && loadPlate(f.addition)}
  const p=plans[target.variant]
  const [left,top,right,bottom]=houseBounds(plotAt(id,target))
  choices.className='confirm'
  choices.replaceChildren()
  info.textContent=homeName(target)+' · '+summary(p)
  const areas=p.floors.map((f,i)=>(i?'Lầu 1':'Trệt')+' '+f.area+' m²').join(' · ')
  el('small',info,'',areas+' · '+p.use)
  if (p.next.length) el('small',info,'','Có thể mở rộng · '+p.next.map(k=>plans[k].name).join(' hoặc '))
  if (before) {
    el('small',info,'gain','Thêm '+(p.total-plans[before.variant].total)+' m²')
    const swap=choice('Xem trước khi nối',()=>{
      const after=comparison.view===target
      comparison.view=after?before:target
      swap.textContent=after?'Xem sau khi nối':'Xem trước khi nối'
      render()
    })
  }
  choice('Mặt bằng',()=>planDialog(comparison.view,0,!!before && comparison.view===target))
  choice('Chọn lại',()=>menu(false,before?null:p.core))
  choice('Hủy',()=>selectLot(selected))
  choice('Xác nhận',()=>place(target),'yes')
  overview=false
  const landscape=innerHeight<=540 && innerWidth>=620
  const y1=landscape?54:innerWidth<800?119:80, y2=landscape?innerHeight-70:panel.getBoundingClientRect().top-12
  const reserve=landscape?280:0
  s=Math.min(8,(innerWidth-40-reserve)/(right-left),Math.max(80,y2-y1)/(bottom-top))
  X=-(left+right)*s/2-reserve/2
  Y=(y1+y2-innerHeight-(top+bottom)*s)/2
  render()
}

function comparisonModel(l) {
  const after=comparison.view!==comparison.before
  const image=after ? comparison.afterImage : comparison.beforeImage
  if (image?.naturalWidth) c.drawImage(image,...frameBox(l))
  else model(l)
  if (after && comparison.overlay?.naturalWidth) {
    c.save()
    c.globalAlpha=.48
    c.drawImage(comparison.overlay,...frameBox(l))
    c.restore()
  }
}

function place(target) {
  if (showing || !selected || selected.kind || visit || jobs.has(jobKey(selected.id))) return
  const id=selected.id
  if (target===null) {
    if (!homes[id]) return
    delete personal[id]
    delete state.migration[id]
    sound('tap')
  } else {
    if (!allowedBuild(homes[id],target)) return
    sound('build')
    const work=state.work[id]={start:Date.now(),target}
    jobs.set(jobKey(id),{...work,id,map:personal})
    syncTools()
  }
  selectLot(null)
  saveIsland()
}
