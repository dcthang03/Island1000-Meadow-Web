// Ground-plane inspection, independent of the render resolution and transparent margins.
let surveyOn=false
const surveyScale=n=>n.toLocaleString('vi-VN',{maximumFractionDigits:2})
const groundPoint=(x,y)=>[x-y,(x+y)*slope]
const surveyShapes=new Map()

// Split coincident edges before discarding the interior partitions of a plan.
function surveyShape(p) {
  if (surveyShapes.has(p.id))return surveyShapes.get(p.id)
  const parts=p.floors[0].parts
  const xs=[...new Set(parts.flatMap(([x,,w])=>[x,x+w]))].sort((a,b)=>a-b)
  const ys=[...new Set(parts.flatMap(([,y,,d])=>[y,y+d]))].sort((a,b)=>a-b)
  const inside=(i,j)=>parts.some(([x,y,w,d])=>xs[i]>=x && xs[i]<x+w && ys[j]>=y && ys[j]<y+d)
  const edges=[]
  for(let i=0;i<xs.length;i++)for(let j=0;j<ys.length;j++) {
    if(inside(i,j)!==inside(i-1,j))edges.push([[xs[i],ys[j]],[xs[i],ys[j+1]]])
    if(inside(i,j)!==inside(i,j-1))edges.push([[xs[i],ys[j]],[xs[i+1],ys[j]]])
  }
  const roofs=[p.roof.outline]
  if(p.roof.low) {
    const {x,wall,overlap,end}=p.roof.low
    roofs.push([[x,-overlap],[wall,-overlap],[wall,end+overlap],[x,end+overlap]])
  }
  const shape={edges,roofs,w:xs.at(-1)-xs[0],d:ys.at(-1)-ys[0]}
  surveyShapes.set(p.id,shape)
  return shape
}

function drawSurvey() {
  const g=glowLayer.getContext('2d'), {sideUnits:w,halfUnits:r,cellUnits:cell}=plot
  const colors=['#fff0a1','#6cfff4','#ff985b','#fff']
  const line=(path,color,width,dashed=false,close=false)=>{
    g.beginPath()
    for (const pt of path)g.lineTo(...pt)
    if(close)g.closePath()
    g.setLineDash(dashed?[6/s,4/s]:[])
    g.lineWidth=width/s
    g.strokeStyle=color
    g.stroke()
  }
  let focus=null, distance=Infinity
  g.save()
  g.setTransform(ground.getContext('2d').getTransform())
  for(const l of plots){
    const {pa,pb}=l, [u,v]=groundPoint(pa+r,pb+r)
    if(!visibleAt(u,v,w))continue
    const job=jobs.get(jobKey(l.id))
    const origin=job?plotAt(l.id,job.target):l
    const d=selected?.id===l.id?-1:Math.hypot(u*s+X,v*s+Y)
    if(d<distance){focus=origin;distance=d}
    const at=(x,y)=>groundPoint(pa+x,pb+y)
    const border=[at(0,0),at(w,0),at(w,w),at(0,w)]
    g.beginPath()
    for (const pt of border)g.lineTo(...pt)
    g.fillStyle='#03273352';g.fill()
    if(s>.48)for(let i=1;i<plot.cellsPerSide;i++){
      const a=i*cell
      line([at(0,a),at(w,a)],'#ffffff8c',.9)
      line([at(a,0),at(a,w)],'#ffffff8c',.9)
    }
    line(border,colors[0],1.8,false,true)
    if (!origin.h || s<=.48)continue
    const shape=surveyShape(plans[origin.h.variant])
    const project=([a,b])=>projectHome(origin,a,b)
    for(const path of shape.roofs)line(path.map(project),colors[2],2,true,true)
    for(const path of shape.edges)line(path.map(project),colors[1],2)
    const [a,b]=projectHome(origin)
    g.beginPath();g.arc(a,b,4/s,0,2*Math.PI)
    g.fillStyle=colors[3];g.fill();g.setLineDash([])
    g.strokeStyle='#102d31';g.lineWidth=1.5/s;g.stroke()
  }
  g.setTransform(ratio,0,0,ratio,0,0)
  const narrow=innerWidth<=800
  const y=narrow?123:84, x=narrow?9:19
  g.translate(x,y)
  const span=Math.min(narrow?284:321,innerWidth-x*2)
  const caption=focus?.h?surveyShape(plans[focus.h.variant]):null
  const label=focus?'Lô '+String(focus.id).padStart(3,'0')+'   ·   '+(caption?
    focus.h.variant+'   '+caption.w+' × '+caption.d+' m   ·   '+surveyScale(plans[focus.h.variant].floors[0].area*100/plot.areaMeters2)+'% đất':'Đất trống'):'Phóng to để đo lô'
  const measured=units*s*Math.hypot(1,slope)
  g.fillStyle='#102f35f2'
  g.beginPath();g.roundRect(0,0,span,111,12);g.fill()
  g.font='600 13px system-ui';g.fillStyle='#fff7df';g.fillText(label,12,21)
  g.font='12px system-ui'
  g.fillText(plot.cellsPerSide+' × '+plot.cellsPerSide+' ô   ·   '+surveyScale(plot.sideMeters)+' m mỗi cạnh   ·   '+surveyScale(plot.areaMeters2)+' m²',12,41)
  g.font='600 11px system-ui'
  for(const [i,name] of ['Ranh đất','Tường','Mái','Neo'].entries()){
    const a=[12,99,175,234][i]
    g.fillStyle=colors[i]
    g.fillRect(a,58,i===3?6:13,3)
    g.fillText(name,a+(i===3?12:18),63)
  }
  // Straightened length of the projected +X ground axis, with one tick per metre.
  g.translate(13,83)
  g.fillStyle='#ffedac'
  for(let i=0;i<5;i++){
    g.fillStyle=i%2?'#6cfff4':'#fff3c2'
    g.fillRect(i*measured,-3,measured,4)
    g.fillRect(i*measured,-6,1,9)
  }
  g.fillRect(5*measured,-6,1,9)
  g.fillStyle='#fff'
  if(measured>=9){
    g.fillText('1 m',measured-7,17)
    g.fillText('5 m',measured*5-8,17)
  }else g.fillText('1 m mỗi vạch   ·   5 m',measured*5+10,3)
  g.restore()
}
