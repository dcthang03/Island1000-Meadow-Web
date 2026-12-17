const selector=document.querySelector('#styles'), grid=document.querySelector('main')
const modal=document.querySelector('dialog'), compare=document.querySelector('#added')
const modes=['Ngoại thất','Mái','Trệt','Lầu 1','Mặt bằng trệt','Mặt bằng lầu','Đèn tối','Mặt cắt C']
let mode=0
const names={A1:'Nhà trệt ngang',A2:'Nối thêm một gian',A3:'Trệt chữ L',B2:'Hai tầng chữ L',B3:'Nhà đôi',C2:'Gian trệt mở ngang',C3:'Gian trệt chữ L'}
function node(parent,tag,text='') {
  const el=document.createElement(tag)
  el.textContent=text
  parent.append(el)
  return el
}
for (const [style,name] of Object.entries(modular.styles)) node(selector,'option',name).value=style
const buttons=modes.map((text,i)=>{
  const b=node(document.querySelector('#views'),'button',text)
  b.onclick=()=>{mode=i;refresh()}
  return b
})
function figure(parent,p) {
  const figure=node(parent,'figure'), frame=modular.frames[p.id+'-'+selector.value]
  const add=compare.checked && p.extra
  if (mode===4 || mode===5 || mode===7) {
    const canvas=node(figure,'canvas')
    canvas.width=1344
    canvas.height=mode===7?816:1024
    if (mode===7) drawSection(canvas,p)
    else drawPlan(canvas,p,mode-4,{ppm:64,addition:add})
  } else {
    const image=url=>{
      const el=node(figure,'img')
      el.src=url
      el.alt=p.id+' · '+modes[mode]
      return el
    }
    if (mode===1) {
      image(modular.frames[p.id+'-nang'].file.replace('.webp','-roof.webp'))
    } else {
      figure.className='iso'
      image(mode===2 || mode===3 ? frame.floors[mode-2] : frame.file)
      if (mode===6) {
        figure.classList.add('night')
        image(frame.lights)
      } else if (mode===0 && add) image(frame.addition).className='overlay'
    }
  }
  return figure
}
function refresh() {
  grid.replaceChildren()
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===mode))
  if (mode===1) selector.value='nang'
  selector.disabled=[1,4,5,7].includes(mode)
  compare.disabled=![0,4,5].includes(mode)
  selector.title=mode===1?'Hình mái dùng bộ Nắng cho cả chín cấu hình':'Phong cách'
  for(const p of Object.values(modular.plans)) {
    if ((mode===3 || mode===5) && p.floors.length<2 || mode===7 && !p.roof.low) continue
    const cell=node(grid,'article'), head=node(cell,'header')
    node(head,'b',p.id)
    node(head,'span',p.floors.map((f,i)=>(i?'Lầu ':'Trệt ')+f.area+' m²').join(' + '))
    const drawing=figure(cell,p)
    drawing.tabIndex=0
    drawing.setAttribute('aria-label','Xem '+p.id)
    drawing.onclick=()=>{
      const body=modal.querySelector('div')
      body.replaceChildren()
      figure(body,p)
      modal.showModal()
    }
    drawing.onkeydown=e=>{if (e.key==='Enter') drawing.click()}
    const title=node(cell,'h2',names[p.id] || p.name)
    node(title,'span',p.total+' m²')
    node(cell,'p',p.use)
  }
}
modal.onclick=()=>modal.close()
selector.onchange=compare.onchange=refresh
refresh()
