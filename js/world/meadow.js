// The island silhouette, forests, mountains and coast are already on terrain.webp.
const transit = useMeadowStreets ? createTransit(streets,transitPlan,meadowArt.vehicles) : null
const meadow = transit && makeMeadowKit(()=>{if(mapStarted)render()})
const streetsReady = () => !!meadow?.ready()
const scenery = [], gardensNearRoad = []
let roadLayer = null, collectingGarden = false
const stopsOnMap=transit?[...transit.stops.values()]:[]
function clearStop(u,v) {
  return stopsOnMap.every(stop=>{
    const du=u-(stop.x-stop.y), dv=v-(stop.x+stop.y)*.53
    return Math.abs(du)>32 || dv< -15 || dv>47
  })
}
const streetPoles = poles.filter(([u,v])=>clearStop(u,v))
function meadowObject(name,u,v,k=1,height=0,width=0) {
  if(height>20&&width>8){
    const z=height*k
    const dx=[.69,1.69,.32,-1.73][phase]*z,dy=[.16,-.24,.05,.14][phase]*z
    c.save()
    c.strokeStyle=['#28392854','#291e276b','#14213b35','#2e254555'][phase]
    c.lineWidth=k*1.4
    c.beginPath();c.moveTo(u,v);c.lineTo(u+dx*.72,v+dy*.72);c.stroke()
    for(let j=0;j<3;j++){
      c.fillStyle=['#13281c19','#39282122','#0c143219','#30234020'][phase]
      c.beginPath()
      for(let i=0;i<44;i++){
        const a=i*Math.PI/22,q=width*k*(1+.08*Math.cos(7*a)+.075*Math.sin(a*13)+j*.14)
        c.lineTo(u+dx*.78+q*Math.cos(a)+dx*.21*Math.cos(a),v+dy*.8+q*.62*Math.sin(a))
      }
      c.fill()
    }
    c.restore()
  }else if(height)cast(u,v,height*k,width*k)
  meadow.stamp(c,name,u,v,k)
  if(c===ground.getContext('2d') || collectingGarden){
    const list=collectingGarden?gardensNearRoad:scenery
    list.push({name,u,v,k})
  }
}

function drawRoads(edges){
  // The continuous subgrade also covers subpixel seams in the transparent paving flags.
  function paint(visible) {
    pavement(edges,12,'#c6bfae')
    pavement(edges,10,'#857f78')
    meadow.lanes(c,transit,visible)
  }
  if(s*ratio>1.08){paint(visibleAt);return}
  if(!roadLayer){
    roadLayer=document.createElement('canvas')
    roadLayer.width=4016
    roadLayer.height=1920
    const old=c
    c=roadLayer.getContext('2d')
    c.translate(1920,864)
    try{paint(()=>true)}finally{c=old}
  }
  c.drawImage(roadLayer,-1920,-864)
}

function promenade(){
  // Existing approach to Meadow Customs, with a pedestrian gap at the landing.
  for(const [a,b,w,d] of [[-812,860,293,9],[-489,860,269,9],[1154,-29,135,8],[1210,21,78,8]]){
    rect(a,b,w,d,'#c7b396')
    meadow.pavementTile(c,a,b,w,d,2)
  }
}
function shoreTrees(){
  for(let j=0;j<13;j++){
    const x=-794+j*47,y=858+(j%3)*2.37
    if(Math.abs(x+504)<29)continue
    const u=x-y,v=(x+y)*.53
    if(visibleAt(u,v,66) && clearStop(u,v)){
      meadowObject(['coconut','fan','almond','palm'][j%4],u,v,.71+(j%3)*.08,32,11)
      meadowObject('saltbush',u+5,v+3,.82)
      if(j%2)meadowObject('bench',u+16,v+7,.81,6,5)
    }
  }
  for(const [x,y,k] of coastPlanting){
    const u=x-y,v=(x+y)*.53
    if(visibleAt(u,v,62))meadowObject(k,u,v,.81,k==='rock'?3:k==='grass'?0:26,9)
  }
}

function streetside(){
  for(const [x,y] of streetPoles)if(visibleAt(x,y,37))meadowObject('lamp',x,y,1,21,1.78)
  for(const stop of stopsOnMap){
    const [x,y]=meadow.position(stop)
    const u=x-y,v=(x+y)*.53
    if(!visibleAt(u,v,45))continue
    meadowObject('stop'+(4*stop.style+stop.e.index),u,v,1,11,6)
  }
}
function stationLight(g,halo){
  for(const stop of stopsOnMap){
    const [x,y]=meadow.position(stop)
    const u=x-y,v=(x+y)*.53
    if(!visibleAt(u,v,50))continue
    halo(u,v,13,5,.45)
    halo(u,v-11,8,3,.67)
    meadow.label(g,stop,0,true)
  }
}

// A walking path, benches and planting occupy the rear and end of each row.
// Keep their footprints inside the public land, clear of shelters and corners.
function drawSharedGardens() {
  const objects=[], connectors=[]
  for (const [i,[x,y,w,d]] of publicGreens.entries()) {
    if (!visibleAt(x-y+(w-d)/2,(x+y+(w+d)/2)*slope,(w+d)/2+60)) continue
    const rear=d===streetPitch-2*streetSetback-plot.sideUnits
    const garden=w===d
    const along=rear || garden, length=along?w:d, across=along?d:w
    const point=(a,b)=>along?[x+a,y+b]:[x+b,y+a]
    const path=(a,b,l,h)=>{
      const [u,v]=point(a,b), [dx,dy]=along?[l,h]:[h,l]
      rect(u,v,dx,dy,'#cdbc99')
      if(streetsReady() && s>1.15)meadow.pavementTile(c,u,v,dx,dy,1)
    }
    const mid=across/2
    rect(x+1,y+1,w-2,d-2,'#5a773112')
    const toWalk=streetSetback-12
    const extension=along?toWalk:(streetPitch-2*streetSetback-plot.sideUnits)/2
    path(-extension,mid-2.5,length+extension+toWalk,5)
    if(garden) path(length/2-2.5,-toWalk,5,across+2*toWalk)
    else if(!rear)connectors.push([x+mid,y-extension,y+d])
    if(!streetsReady()) continue
    const add=(a,b,name,k,tall=false)=>{
      const [u,v]=point(a,b)
      if(!clearStop(u-v,(u+v)*slope))return
      objects.push({x:u,y:v,u:u-v,v:(u+v)*slope,k,name,tall})
    }
    if(garden){
      const [a,b]=point(length/2,mid)
      disk(a-b,(a+b)*slope,25,'#a3927a')
      disk(a-b,(a+b)*slope,23,'#eadabd')
      disk(a-b,(a+b)*slope,15,'#87a65d')
      add(length/2,mid,'jacaranda',.88,true)
      for(const sign of [-1,1]){
        add(length/2+sign*6,mid,'planter',.9)
        add(length/2+sign*15,mid+9,'benchY',1)
      }
    }
    const count=Math.max(1,Math.floor(length/36))
    for(let j=0;j<count;j++){
      const a=length*(j+.5)/count
      if(garden && Math.abs(a-length/2)<13) continue
      const edge=(j+i)%2 ? 10 : across-10
      const species=['laurel','jacaranda','fan','elm','lime','flame'][(i+j*5)%6]
      add(a,edge,species,.72+(i+j)%3*.08,true)
      add(a+6,edge+2,j%3?'grass':'bougainvillea',.82)
      if(across>68) add(a,across-edge,'plumeria',.81,true)
      if(j%3===0) add(a,mid+(edge<mid?6:-6),along?'bench':'benchY',1)
      else if(across<=68) add(a,across-edge,'saltbush',.81)
    }
  }
  for(const t of objects.sort((a,b)=>a.v-b.v)){
    const margin=t.tall?10:5
    if(connectors.some(([x,y,b])=>Math.abs(x-t.x)<margin && t.y>=y-margin && t.y<=b+margin))continue
    meadowObject(t.name,t.u,t.v,t.k,t.tall?32:5,t.tall?11:4)
  }
}

function streetSigns(){
  if(!streetsReady()||ground.hidden||s<1.68||visit)return
  const g=glowLayer.getContext('2d')
  g.save();g.setTransform(ground.getContext('2d').getTransform())
  for(const stop of stopsOnMap)meadow.label(g,stop,s,false)
  g.restore()
}
const busLightCanvas=document.createElement('canvas')
busLightCanvas.hidden=true
busLightCanvas.style.pointerEvents='none'
if(transit)glowLayer.after(busLightCanvas)
function lightSurface(){
  busLightCanvas.hidden=!carsOn||ground.hidden||phase<2
  if(busLightCanvas.hidden)return null
  if(busLightCanvas.width!==ground.width||busLightCanvas.height!==ground.height){
    busLightCanvas.width=ground.width;busLightCanvas.height=ground.height
    busLightCanvas.style.width=innerWidth+'px';busLightCanvas.style.height=innerHeight+'px'
  }
  const g=busLightCanvas.getContext('2d')
  g.resetTransform();g.clearRect(0,0,busLightCanvas.width,busLightCanvas.height)
  g.setTransform(ground.getContext('2d').getTransform())
  return g
}
function paintTransit(ms){
  const glow=lightSurface()
  const list=[]
  for(const bus of transit.fleet){
    const {x,y}=bus.p,u=x-y,v=(x+y)*.53
    if(visibleAt(u,v,33))list.push({bus,u,v})
  }
  for(const {bus,u,v} of list.sort((a,b)=>a.v-b.v)){
    meadow.vehicle(c,bus,s*ratio,phase,ms,false,glow?'body':'both')
    if(glow)meadow.vehicle(glow,bus,s*ratio,phase,ms,false,'lights')
    // The traffic canvas is between the static plate and buildings. Cut out only
    // foreground silhouettes inside this sprite, revealing the original lit ground.
    for(const surface of glow?[c,glow]:[c]){
      surface.save()
      surface.beginPath();surface.rect(u-23,v-24,46,39);surface.clip()
      surface.globalCompositeOperation='destination-out'
      for(const line of [scenery,gardensNearRoad])for(const o of line){
        if(o.v<=v||o.v-v>58||Math.abs(o.u-u)>49)continue
        meadow.stamp(surface,o.name,o.u,o.v,o.k)
      }
      surface.restore()
    }
  }
}
