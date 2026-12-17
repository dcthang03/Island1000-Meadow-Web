import {readFileSync,writeFileSync} from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
const [sim,plan,roads,sites,plot]=vm.runInNewContext(['data/modular','data/map','data/transit','data/streets-art','js/world/transit']
  .map(f=>readFileSync(f+'.js','utf8')).join('\n')+';[createTransit(streets,transitPlan,meadowArt.vehicles),transitPlan,streets,sites,plot]')
const {fleet,routes,stops,graph,at}=sim
assert.equal(fleet.length,8)
assert.equal(stops.size,20)
assert.equal([...stops.values()].filter(s=>s.lines.length===2).length,4)
const stats={routes:{},seconds:960,opens:0,closes:0,tests:0,stalls:0,overlaps:0,minSeparation:Infinity,offRoad:0,examples:[],stations:[]}
for(const stop of stops.values()){
  const {e,x,y}=stop
  for(let t=-10;t<=10;t+=1)for(const off of [10.5,15.9]){
    const a=x+t*e.u-e.v*off,b=y+t*e.v+e.u*off
    assert(!sites.some(([u,v])=>a>=u&&a<u+plot.sideUnits&&b>=v&&b<v+plot.sideUnits),stop.id+' intrudes on lot')
  }
  stats.stations.push([stop.id,...stop.lines,x-e.v*13.3,y+e.u*13.3])
}
function onRoad(x,y,node){
  const h=x-node.x,k=y-node.y,ax=Math.abs(h),ay=Math.abs(k)
  const bend=[3,6,9,12].includes(node.mask)
  const a=node.links.some(e=>e.u*h>0),b=node.links.some(e=>e.v*k>0)
  if(bend){
    const x1=h*node.links.find(e=>e.u).u,y1=k*node.links.find(e=>e.v).v
    if(x1<=15 && y1<=15)return Math.abs(Math.hypot(15-x1,15-y1)-15)<=10.02
  }
  if(ax<=10.02&&ay<=10.02 || a&&ay<=10.02 || b&&ax<=10.02)return true
  return a&&b&&ax<24&&ay<24&&Math.hypot(24-ax,24-ay)>=13.98
}
for(const r of routes){
  const v=r.vehicle
  for(let d=0;d<r.length;d+=.25){
    const p=at(r,d),n=Math.hypot(p.x-p.e.a.x,p.y-p.e.a.y)<Math.hypot(p.x-p.e.b.x,p.y-p.e.b.y)?p.e.a:p.e.b
    assert(p.e.a.links.length>1)
    const step=Math.PI*2/v.headings, a=Math.round(Math.atan2(p.v,p.u)/step)*step
    for(const [ux,uy] of [[p.u,p.v],[Math.cos(a),Math.sin(a)]])
    for(const side of [-1,1])for(const f of [-v.length/2,-v.wheelbase/2,0,v.wheelbase/2,v.length/2]){
      const x=p.x+ux*f-side*uy*v.width/2,y=p.y+uy*f+side*ux*v.width/2
      stats.tests++
      if(!onRoad(x,y,n)){
        stats.offRoad++
        if(stats.examples.length<4)stats.examples.push([r.id,n.id,d,x,y,f,side])
      }
    }
  }
  const end=at(r,r.length-.001),start=at(r,0)
  assert(Math.hypot(start.x-end.x,start.y-end.y)<.002)
  stats.routes[r.id]={segments:r.edges.length,length:r.length,vehicles:[]}
}
function intersection(a,b){
  const dx=b.p.x-a.p.x,dy=b.p.y-a.p.y
  if(Math.hypot(dx,dy)>27)return false
  for(const k of [a.p,b.p])for(const [u,v] of [[k.u,k.v],[-k.v,k.u]]){
    const extent=o=>Math.abs(o.p.u*u+o.p.v*v)*o.route.vehicle.length/2+Math.abs(o.p.v*u-o.p.u*v)*o.route.vehicle.width/2
    if(Math.abs(dx*u+dy*v)>extent(a)+extent(b))return false
  }
  return true
}
for(const b of fleet){
  b.next=b.index;b.still=0;b.history=[];b.edgeVisits=0
}
for(let j=0;j<stats.seconds*40 || stats.opens!==stats.closes;j++){
  assert(j<40000)
  stats.elapsed=(j+1)/40
  for(const b of fleet){b.last=b.p;b.old=b.state}
  sim.advance(.025)
  for(const b of fleet){
    const {p,last,route:r}=b
    assert(Math.hypot(p.x-last.x,p.y-last.y)<.91,b.id+' jump')
    if(p.e!==last.e){assert.equal(p.e.id,last.e.next.id);b.edgeVisits++}
    if(b.door>0)assert.equal(b.speed,0)
    if(b.state==='opening' && b.old==='cruise'){
      assert.equal(b.index,b.next)
      const c=r.calls[b.index],stop=c.stop
      const x=p.x+p.u*r.vehicle.door[0]+p.v*plan.dockLane
      const y=p.y+p.v*r.vehicle.door[0]-p.u*plan.dockLane
      assert(Math.hypot(x-stop.x,y-stop.y)<.003)
      b.history.push(stop.id)
      b.next=(b.next+1)%r.calls.length
      stats.opens++
    }
    if(b.state==='merge'&&b.old==='closing')stats.closes++
    if(!b.speed&&b.state==='cruise'){
      b.still++
      if(b.still>1 && [p.e.a,p.e.b].some(n=>Math.hypot(n.x-p.x,n.y-p.y)<32)){
        if(stats.stalls===0)console.log('Junction stop',j,b.id,p.e.id,p.x,p.y)
        stats.stalls++
      }
      assert(b.still<800,b.id+' stuck')
    }else b.still=0
  }
  for(const [i,b] of fleet.entries())for(const o of fleet.slice(i+1)){
    stats.minSeparation=Math.min(stats.minSeparation,Math.hypot(b.p.x-o.p.x,b.p.y-o.p.y))
    if(intersection(b,o)){
      if(!stats.overlaps)console.log('Collision',j,b.id,o.id)
      stats.overlaps++
    }
  }
}
for(const b of fleet){
  const r=b.route
  assert(b.travel/r.length>=3&&b.visits>=18&&b.edgeVisits>=3*r.edges.length)
  stats.routes[r.id].vehicles.push({name:b.id,laps:b.travel/r.length,edges:b.edgeVisits,stops:b.history,departures:b.visits})
}
console.log(stats.opens,stats.closes,stats.overlaps,stats.stalls,stats.offRoad,stats.examples)
assert.equal(stats.overlaps+stats.stalls+stats.offRoad,0)
// Identical travelled distances under different frame clocks. A stalled tab advances by at most .25 s.
const sample=hz=>vm.runInNewContext(['data/modular','data/map','data/transit','data/streets-art','js/world/transit']
  .map(f=>readFileSync(f+'.js','utf8')).join('\n')+
  ';const m=createTransit(streets,transitPlan,meadowArt.vehicles);for(let i=0;i<60*hz;i++)m.advance(1/hz);m.advance(pause);JSON.stringify(m.fleet.map(b=>[b.d,b.state,b.door]))',{hz,pause:hz===60?.25:360})
for(const hz of [24,30,144])assert.equal(sample(hz),sample(60))
stats.frameRates=[24,30,60,144]
writeFileSync('blender/reports/streets/transit.json',JSON.stringify(stats,null,2))
