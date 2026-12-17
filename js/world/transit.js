// Directed routes in world space. Distances include the full tangent arcs.
function createTransit(streets, plan, vehicles) {
  const graph = new Map(), stops = new Map(), routes = [], fleet = [], locks = new Map()
  const wrap = (a,b) => ((a%b)+b)%b
  const delta = (a,b,L) => wrap(b-a+L/2,L)-L/2
  const clamp = t => Math.min(1,Math.max(0,t))
  const check = (v,message) => { if (!v) throw Error(message) }
  function node(x,y) {
    const id = x+','+y
    if (!graph.has(id)) graph.set(id,{id,x,y,links:[],mask:0})
    return graph.get(id)
  }
  function link(a,b) {
    const length = Math.hypot(b.x-a.x,b.y-a.y)
    const u=(b.x-a.x)/length, v=(b.y-a.y)/length
    check(length && !(u*v),'Non-orthogonal street '+a.id)
    const index = u===1?0:v===1?1:u===-1?2:3
    a.links.push({a,b,u,v,length,index,id:a.id+'>'+b.id})
    a.mask |= 1<<index
  }
  for(const [x,y,a,b] of streets) {
    link(node(x,y),node(a,b))
    link(node(a,b),node(x,y))
  }
  for(const [id,[x,y,a,b]] of Object.entries(plan.stops)){
    const e=graph.get([x,y].join())?.links.find(e=>e.b.id===[a,b].join())
    check(e,'Missing stop edge '+id)
    const t=e.length/2
    stops.set(id,{id,e,t,lines:[],x:x+e.u*t,y:y+e.v*t,style:plan.central.includes(id)?0:plan.waterfront.includes(id)?2:1})
  }
  for(const [id,{via,stops:order,count,speed}] of Object.entries(plan.routes)){
    const kind=id[0], vehicle=vehicles[kind], edges=[]
    for(let j=0;j<via.length;j++){
      const [x,y]=via[j], [a,b]=via[(j+1)%via.length]
      const u=Math.sign(a-x),v=Math.sign(b-y)
      let n=graph.get([x,y].join())
      while(n && n.id!==[a,b].join()){
        const e=n.links.find(o=>o.u===u && o.v===v)
        check(e && e.length<=Math.hypot(a-n.x,b-n.y) && n.links.length>=2,'Broken route '+id+' at '+n.id)
        edges.push({...e})
        n=e.b
      }
      check(n,'Missing waypoint '+id)
    }
    for(const [i,e] of edges.entries()){
      const prev=edges.at(i-1)
      e.incoming=prev
      e.sign=prev.u*e.v-prev.v*e.u
      check(prev.b===e.a && prev.a!==e.b,'Reversal on '+id)
      e.cut=e.sign?(e.a.links.length===2?15:24):0
      // Leave 0.76 units for rounding the sprite heading (half a 5.625° step).
      const reach=vehicle.wheelbase/2+Math.max(vehicle.front,vehicle.rear)
      const safe=Math.sqrt((e.cut+9.24)**2-reach**2)-vehicle.width/2
      e.radius=e.sign ? Math.min(e.cut-e.sign*plan.lane,safe) : 0
      e.turnLane=e.sign ? (e.cut-e.radius)*e.sign : plan.lane
      e.arc=e.radius*Math.PI/2
    }
    let length=0
    const calls=[]
    for(const [i,e] of edges.entries()){
      e.next=edges[(i+1)%edges.length]
      e.start=length
      e.junction=length+e.arc/2
      length+=e.arc+e.length-e.cut-e.next.cut
      e.end=length
      for(const k of order){
        const stop=stops.get(k)
        if(stop.e.id!==e.id)continue
        check(stop.t>e.cut+42 && stop.t<e.length-e.next.cut-42,'Station in turn '+k)
        stop.lines.push(id)
        e.stop=stop
        calls.push({stop,d:e.start+e.arc+stop.t-e.cut-vehicle.door[0]})
      }
    }
    check(order.join()===calls.map(c=>c.stop.id).join(),'Wrong station order '+id)
    const route={id,kind,edges,calls,length,vehicle,speed:speed||plan.speed,count:count||plan.count}
    routes.push(route)
  }
  // One physical stop per directed kerb. Offset the centre of the vehicle by the door position.
  function at(route,d){
    const dist=wrap(d,route.length)
    const e=route.edges.find(e=>dist<e.end)||route.edges[0]
    const a=e.a,t=dist-e.start
    let {u,v}=e, x,y
    if(t<e.arc){
      const prev=e.incoming,theta=t/e.radius,cs=Math.cos(theta),sn=Math.sin(theta)
      u=prev.u*cs+e.u*sn
      v=prev.v*cs+e.v*sn
      x=a.x+e.cut*(e.u-prev.u)+e.sign*e.radius*v
      y=a.y+e.cut*(e.v-prev.v)-e.sign*e.radius*u
    }else{
      const along=e.cut+t-e.arc
      const easing=x=>x*x*(3-2*x)
      let lane=plan.lane+(e.turnLane-plan.lane)*easing(clamp(1-(along-e.cut)/22))
        +(e.next.turnLane-plan.lane)*easing(clamp(1-(e.length-e.next.cut-along)/22))
      if(e.stop){
        const f=clamp((37-Math.abs(along+route.vehicle.door[0]-e.stop.t))/30)
        lane+=(plan.dockLane-plan.lane)*f*f*(3-2*f)
      }
      x=a.x+e.u*along-e.v*lane
      y=a.y+e.v*along+e.u*lane
    }
    return {x,y,u,v,e}
  }
  function setDistance(bus,d){
    bus.d=wrap(d,bus.route.length)
    bus.p=at(bus.route,bus.d)
    bus.index=bus.route.calls.findIndex(c=>c.d>=bus.d-.001)
    if(bus.index<0)bus.index=0
  }
  for(const [j,route] of routes.entries()){
    const pause=plan.dwell+plan.doorTime*2+route.speed*(1/plan.acceleration+1/plan.brake)/2
    const duration=route.length/route.speed+route.calls.length*pause
    for(let i=0;i<route.count;i++){
      const bus={id:route.id+'-'+(i+1),route,d:0,speed:0,state:'cruise',door:0,signal:0,braking:false,visits:0,travel:0}
      let t=(i/route.count+[.065,.152,.019,.296][j])*duration
      t=wrap(t,duration)
      for(const call of route.calls)if(t>call.d/route.speed)t=Math.max(call.d/route.speed+.75,t-pause)
      let d=t*route.speed
      for(let tries=0;tries<50;tries++){
        setDistance(bus,d)
        const p=bus.p
        if(fleet.every(b=>Math.hypot(p.x-b.p.x,p.y-b.p.y)>82) &&
           route.calls.every(c=>Math.abs(delta(bus.d,c.d,route.length))>18))break
        d+=32
      }
      fleet.push(bus)
    }
  }
  function reserve(bus,e,dist){
    const key=e.a.id
    if(locks.has(key))return locks.get(key)===bus
    // Keep a full departure slot beyond the far crossing, even for a right turn.
    for(const other of fleet){
      if(other===bus)continue
      const p=other.p
      const dx=p.x-e.a.x,dy=p.y-e.a.y
      const forward=e.u*dx+e.v*dy
      const side=e.u*dy-e.v*dx
      if(forward>0 && forward<76 && side>0 && side<12 && p.u*e.u+p.v*e.v>.92)return false
      if(Math.abs(dx)<39 && Math.abs(dy)<39 && dist>42)return false
    }
    locks.set(key,bus)
    return true
  }
  function step(dt){
    for(const [key,bus] of locks){
      const p=graph.get(key)
      if(Math.max(Math.abs(p.x-bus.p.x),Math.abs(p.y-bus.p.y))>58)locks.delete(key)
    }
    for(const bus of fleet){
      const {route:r,p}=bus
      const call=r.calls[bus.index]
      const near=Math.max(0,delta(bus.d,call.d,r.length))
      const remaining=near===0 && Math.abs(call.d-bus.d)>.001?wrap(call.d-bus.d,r.length):near
      let limit=r.speed,space=remaining
      const e=p.e
      const junction=bus.d<e.start+e.arc/2?e:e.next
      const distance=delta(bus.d,junction.junction,r.length)
      if(distance>=0 && distance<97){
        if(junction.sign)limit=Math.min(limit,14+Math.max(0,distance-25)*.45)
        if(distance<=55 && !reserve(bus,junction,distance))space=Math.min(space,Math.max(0,distance-45))
      }
      if(e.sign && bus.d-e.start<e.arc+4)limit=Math.min(limit,14)
      for(const other of fleet){
        if(other===bus)continue
        const q=other.p
        if(p.u*q.u+p.v*q.v<.95)continue
        const dx=q.x-p.x,dy=q.y-p.y
        const ahead=dx*p.u+dy*p.v
        if(ahead>0 && Math.abs(dx*p.v-dy*p.u)<7.7)
          space=Math.min(space,Math.max(0,ahead-Math.max(plan.spacing,(r.vehicle.length+other.route.vehicle.length)/2+8)))
      }
      bus.signal=remaining<49?1:distance<41?junction.sign:0
      if(bus.state!=='cruise'){
        bus.timer+=dt
        bus.signal=1
        bus.braking=true
        if(bus.state==='opening'){
          bus.door=clamp(bus.timer/plan.doorTime)
          if(bus.door===1){bus.state='dwell';bus.timer=0}
        }else if(bus.state==='dwell' && bus.timer>=plan.dwell){
          bus.state='closing';bus.timer=0
        }else if(bus.state==='closing'){
          bus.door=1-clamp(bus.timer/plan.doorTime)
          if(!bus.door){bus.state='merge';bus.timer=0}
        }else if(bus.state==='merge'){
          bus.signal=-1
          if(bus.timer>.55 && !fleet.some(o=>o!==bus && Math.hypot(p.x-o.p.x,p.y-o.p.y)<31 && p.u*o.p.u+p.v*o.p.v>.8)){
            bus.state='cruise'
            bus.index=(bus.index+1)%r.calls.length
            bus.visits++
            bus.exit=2.4
          }
        }
        continue
      }
      if(bus.exit>0){bus.exit-=dt;bus.signal=-1}
      if(remaining<.002){
        bus.speed=0;bus.timer=0;bus.state='opening';bus.braking=true
        continue
      }
      const v=Math.min(limit,Math.sqrt(2*plan.brake*space))
      bus.braking=v<bus.speed-.02
      bus.speed=Math.min(bus.speed+plan.acceleration*dt,Math.max(bus.speed-plan.brake*dt,v),space/dt)
      const ds=bus.speed*dt
      bus.travel+=ds
      bus.d=wrap(bus.d+ds,r.length)
      bus.p=at(r,bus.d)
    }
  }
  let carry=0
  function advance(dt){
    carry+=Math.min(Math.max(dt,0),.25)
    while(carry>=.025-1e-10){step(.025);carry-=.025}
  }
  return {fleet,routes,stops,graph,locks,at,advance,setDistance}
}
