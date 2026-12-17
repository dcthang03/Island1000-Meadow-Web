// Shared by the live map and the independent review page.
function makeMeadowKit(redraw) {
  const cache={}, plan=transitPlan
  function image(name){
    if(cache[name])return cache[name]
    const img=cache[name]=new Image()
    img.onload=redraw
    img.onerror=()=>console.error('Meadow asset unavailable',name)
    img.src=meadowArt.files[name]
    return img
  }
  const sheet=image('meadow'), fleet=image('fleet')
  const ready=()=>!!(sheet.naturalWidth&&fleet.naturalWidth)
  function stamp(g,key,u,v,k=1) {
    if(!sheet.naturalWidth)return
    const [x,y,w,h,ax,ay,f]=meadowArt.models[key]
    g.drawImage(sheet,x,y,w,h,u-ax*k,v-ay*k,w*k/f,h*k/f)
  }
  function world(g,key,x,y,k=1){stamp(g,key,x-y,(x+y)*.53,k)}
  function pavementTile(g,x,y,w,d,zone){
    if(!sheet.naturalWidth)return
    g.save()
    g.beginPath()
    for(const [a,b] of [[x,y],[x+w,y],[x+w,y+d],[x,y+d]])g.lineTo(a-b,(a+b)*.53)
    g.clip()
    for(let i=0;i<w;i+=16)for(let j=0;j<d;j+=16)world(g,'path'+zone,x+i+8,y+j+8)
    g.restore()
  }
  function lanes(g,network,visible){
    // Junction arm ends are at 26. Rescale along the road only, including short end pieces.
    for(const node of network.graph.values()){
      if(visible(node.x-node.y,(node.x+node.y)*.53,65))world(g,'node'+node.mask,node.x,node.y)
      for(const e of node.links){
        if(e.u<0||e.v<0)continue
        if(!visible(e.a.x-e.a.y,(e.a.x+e.a.y)*.53,300))continue
        const vertical=!!e.v
        const zone=e.a.x<=-336&&e.a.y>=672?2:Math.max(Math.abs(e.a.x),Math.abs(e.a.y))<=504?0:1
        const span=e.length-52,count=Math.max(1,Math.round(span/28))
        const axis=vertical?1:0
        const key=e.length===65?'short'+axis:e.length===118?'approach'+axis:'street'+(2*zone+axis)
        const scale=(span/count+.34)/(key.startsWith('short')?14:28)
        const A=(scale+1)/2, B=(scale-1)/2*(vertical?-1:1)
        for(let j=0;j<count;j++){
          const t=26+span*(j+.5)/count,x=e.a.x+e.u*t,y=e.a.y+e.v*t
          if(!visible(x-y,(x+y)*.53,43))continue
          g.save()
          g.transform(A,B*.53,B/.53,A,x-y,(x+y)*.53)
          stamp(g,key,0,0)
          g.restore()
        }
      }
    }
    for(const {x,y,e} of network.stops.values())
      world(g,'bay'+e.index,x-e.v*10.34,y+e.u*10.34)
  }
  function position(stop,d=13.3) {
    const {x,y,e}=stop
    return [x-e.v*d,y+e.u*d]
  }
  function shelter(g,stop) {
    const [x,y]=position(stop)
    world(g,'stop'+(stop.style*4+stop.e.index),x,y)
  }
  function label(g,stop,scale,night){
    const [x,y]=position(stop)
    const u=x-y,v=(x+y)*.53
    if(night){
      g.save()
      g.shadowBlur=9;g.shadowColor='#ffe780';g.fillStyle='#fff2bb'
      g.beginPath();g.ellipse(u,v-11,2.21,.67,0,0,Math.PI*2);g.fill()
      g.restore()
    }
    if(scale<1.68)return
    g.save()
    g.translate(u,v-22)
    const k=Math.min(.84,1.25/scale)
    g.scale(k,k)
    const text=stop.id+'  ·  '+stop.lines.join(' / ')
    g.font='bold 11px "Segoe UI",sans-serif'
    const width=g.measureText(text).width+14
    g.fillStyle='#103431ed'
    g.beginPath();g.roundRect(-width/2,-18,width,18,5);g.fill()
    g.fillStyle='#fff8d9';g.textAlign='center';g.textBaseline='middle'
    g.fillText(text,0,-9)
    g.restore()
  }
  function vehicle(g,bus,scale,phase,now,debug=false,pass="both"){
    const {route:r,p}=bus, info=r.vehicle,kind=r.kind
    let heading=(Math.round(Math.atan2(p.v,p.u)*info.headings/(2*Math.PI))+info.headings)%info.headings
    const step=Math.round(bus.door*3)
    if(step)heading=Math.round(heading/16)*16%64
    const local=step?64+heading/16*3+step-1:heading
    const index=info.offset+local
    const u=p.x-p.y,v=(p.x+p.y)*.53
    g.save();g.translate(u,v)
    const project=([x,y,z=0])=>[(p.u-p.v)*x-(p.u+p.v)*y,.53*((p.u+p.v)*x+(p.u-p.v)*y)-1.06*z]
    function frame(img,no,n,k){
      if(!img.naturalWidth)return
      g.drawImage(img,(no%n)*44*k,Math.floor(no/n)*36*k,44*k,36*k,-22,-23,44,36)
    }
    function dot(pt,radius,color,blur=0){
      g.save();g.beginPath();g.arc(...project(pt),radius,0,Math.PI*2)
      g.shadowBlur=blur;g.shadowColor=color;g.fillStyle=color;g.fill();g.restore()
    }
    function pair(pos,color,size,blur){
      for(const side of [-1,1])dot([pos[0],side*pos[1],pos[2]],size,color,blur)
    }
    if(pass!=='lights'){
      g.fillStyle=['#10272854','#36252264','#0e192c67','#31264459'][phase]
      g.beginPath()
      const shift=[2.7,5.1,.81,-5.2][phase]
      for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
        const [a,b]=project([x*(info.length*.49),y*3.66])
        g.lineTo(a+shift,b+.77)
      }
      g.closePath();g.fill()
      const detail=scale>4?image('detail'+kind):null
      if(detail?.naturalWidth)frame(detail,local,10,8)
      else frame(fleet,index,16,4)
    }
    if(pass==='body'){g.restore();return}
    const evening=phase>=2
    if(evening){
      g.globalAlpha=phase===2?.56:.25
      frame(image('saloon'),index,16,2)
      g.globalAlpha=1
      if(p.u+p.v>-.1)pair(info.head,'#fff7c4',.56,7)
    }
    if((evening||bus.braking)&&p.u+p.v<.15)pair(info.tail,bus.braking?'#ff3821':'#fa784c',bus.braking?.58:.37,5)
    if(bus.signal&&now%800<415){
      for(const pt of [info.indicator,info.tail]){
        if((pt[0]>0?1:-1)*(p.u+p.v)<-.15)continue
        dot([pt[0],bus.signal*pt[1],pt[2]],.56,'#ffac23',6)
      }
    }
    if(debug)dot(info.door,.81,'#ff459a')
    g.restore()
  }
  return {sheet,fleet,ready,stamp,world,pavementTile,lanes,position,shelter,label,vehicle}
}
