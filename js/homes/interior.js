let openLot = null, level = 0, painted = [], floorImage = null
const levels = document.getElementById('levels')
const drawing = document.getElementById('drawing')
function planDialog(h, initial = 0, addition = false) {
  const p = plans[h.variant]
  let index = initial, route = null
  const canvas = drawing.querySelector('canvas')
  const tabs = drawing.querySelector('.planTabs')
  const refresh = () => {
    const options = {addition,route}
    for (const el of drawing.querySelectorAll('input')) options[el.name]=el.checked
    const current=p.floors[index]
    drawing.querySelector('h2').textContent=homeName(h)
    drawing.querySelector('output').textContent=current.area+' m² phủ bì · '+(index?'+3,25':'±0,00')+' m'
    for (const [i,b] of [...tabs.children].entries()) b.setAttribute('aria-pressed',i===index)
    canvas.width=1360
    canvas.height=p.blocks.some(b=>b.rect[1])?1470:850
    drawPlan(canvas,p,index,options)
    const matrix=canvas.getContext('2d').getTransform().inverse()
    canvas.onclick=e=>{
      const bounds=canvas.getBoundingClientRect()
      const k=Math.min(bounds.width/canvas.width,bounds.height/canvas.height)
      const pt=matrix.transformPoint(new DOMPoint(
        canvas.width/2+(e.clientX-bounds.left-bounds.width/2)/k,
        canvas.height/2+(e.clientY-bounds.top-bounds.height/2)/k))
      const distance=r=>{
        const [x,y]=r.path.at(-1)
        return Math.hypot(pt.x-x,pt.y-y)
      }
      const near=[...current.routes].sort((a,b)=>distance(a)-distance(b))[0]
      route=near!==route && distance(near)<2 ? near : null
      refresh()
    }
  }
  tabs.replaceChildren()
  for (const i of p.floors.keys()) {
    const b=document.createElement('button')
    b.textContent=i?'Lầu 1':'Trệt'
    b.onclick=()=>{index=i; route=null; refresh()}
    tabs.append(b)
  }
  drawing.onchange=refresh
  refresh()
  drawing.showModal()
}
