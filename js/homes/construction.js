// Progress is derived from a timestamp, including when the tab was closed.
const jobs = new Map(), fx = document.getElementById('dust'), duration = buildSeconds * 1000
function jobKey(id) {
  return (showing ? 'demo' : 'mine') + id
}

function restoreWork() {
  for (const [id, work] of Object.entries(state.work)) {
    if (sites[id-1]) jobs.set('mine'+id, {...work,id:Number(id),map:personal})
  }
  construction()
}

function construction() {
  fx.hidden = houses.hidden || !jobs.size
  if (!jobs.size) return
  const now = Date.now(), old = c
  c = fx.getContext('2d')
  c.resetTransform()
  c.clearRect(0,0,fx.width,fx.height)
  c.setTransform(ground.getContext('2d').getTransform())
  let dirty = false, notify = false
  for (const [key,j] of jobs) {
    const t = Math.max(0,now-j.start)
    if (t >= duration) {
      jobs.delete(key)
      j.map[j.id] = j.target
      if (j.map === personal) {
        delete state.work[j.id]
        dirty = true
      }
      if (j.map === homes) {
        notify = true
        if (selected?.id === j.id && !selected.kind) selectLot(plotAt(j.id,j.target))
      }
      continue
    }
    if (j.map !== homes || houses.hidden) continue
    const lot = plotAt(j.id,j.target), p = plans[j.target.variant]
    const blocks = j.map[j.id] ? p.blocks.slice(-1) : p.blocks
    for (const {rect:[a,b,w,d],floors} of blocks) {
      const x=lot.a+a*units, y=lot.b+b*units, width=w*units, depth=d*units
      const h = (1 + t/duration*modular.storey*floors)*units*2*slope
      rect(x,y,width,depth,'#ba925d')
      for (const i of [x,x+width-1]) for (const k of [y,y+depth-1]) box(i,k,1,1,h,'#996538')
      for (let z=2; z<h; z+=5) {
        for (const i of [x,x+width-1]) box(i,y,1,depth,.7,'#edbc72',z)
        for (const k of [y,y+depth-1]) box(x,k,width,1,.7,'#eabc72',z)
      }
      for (let i=0;i<16;i++) {
        const r=(i*.618+t*.0006)%1
        const [u,v]=projectHome(lot,a+w*(i*.37%1),b+d*(i*.57%1),r*3)
        c.fillStyle='#eee1c974'
        c.beginPath()
        c.arc(u,v,.8+r*2,0,Math.PI*2)
        c.fill()
      }
    }
    const [a,b,w,d]=blocks.at(-1).rect
    const [u,v]=projectHome(lot,a+w/2,b+d/2,p.floors.length*modular.storey+2)
    c.save()
    c.translate(u,v)
    c.scale(1/Math.min(s,2),1/Math.min(s,2))
    c.fillStyle='#142f32'
    c.fillRect(-34,-21,68,21)
    c.fillStyle='#ffca5b'
    c.fillRect(-33,-3,66*t/duration,3)
    c.fillStyle='#fff'
    c.font='bold 12px system-ui'
    c.textAlign='center'
    c.fillText('⚒  '+Math.ceil((duration-t)/1000)+'s',0,-7)
    c.restore()
  }
  c=old
  if (dirty) saveIsland()
  if (notify) {
    sound('done')
    render()
  }
  if (!jobs.size && source) {
    source.stop()
    source=null
  }
}
