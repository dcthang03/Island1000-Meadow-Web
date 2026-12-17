// Plan and section use the same metre coordinates as Blender.
// Callers choose a common pixels-per-metre for comparisons.
function drawPlan(canvas,p,index,{furniture=true,labels=true,dimensions=true,addition=false,route,ppm}={}) {
  const g=canvas.getContext('2d'), f=p.floors[index], low=p.roof.low
  const left=Math.min(...p.blocks.map(b=>b.rect[0]))
  const right=Math.max(...p.blocks.map(({rect:[x,,w]})=>x+w))
  const bottom=Math.max(...p.blocks.map(({rect:[,y,,d]})=>y+d))
  const scale=ppm || Math.min(canvas.width/(right-left+2.6),canvas.height/(bottom+2.8))
  g.setTransform(scale,0,0,scale,canvas.width/2-(left+right)*scale/2,canvas.height/2-bottom*scale/2)
  const ink='#193d3c', wood='#b37543', paper='#fbf8ef', lineColor='#476864'
  g.fillStyle=paper
  g.fillRect(-30,-30,60,60)
  function rect(x,y,w,d,color,outline) {
    if (color) {g.fillStyle=color; g.fillRect(x,y,w,d)}
    if (outline) {g.strokeStyle=outline; g.lineWidth=.025; g.strokeRect(x,y,w,d)}
  }
  function line(x,y,u,v,col=lineColor,width=.025) {
    g.beginPath()
    g.moveTo(x,y)
    g.lineTo(u,v)
    g.strokeStyle=col
    g.lineWidth=width
    g.stroke()
  }
  function label(str,x,y,size=.29,col=ink) {
    g.font='600 '+size+'px system-ui'
    g.textAlign='center'
    g.textBaseline='middle'
    g.lineWidth=.11
    g.strokeStyle=paper
    g.strokeText(str,x,y)
    g.fillStyle=col
    g.fillText(str,x,y)
  }
  if (low && index) {
    g.setLineDash([.16,.13])
    rect(left,0,4-left,low.end,'#e8ebe5','#7e9994')
    for(let y=.4;y<low.end;y+=.4) line(left,y,4,y,'#c8d4cb')
    g.setLineDash([])
    if (labels) label('Mái gian trệt',(left+4)/2,low.end/2,.3,lineColor)
  }
  for (const part of f.parts) rect(...part,'#f3e6cf')
  if (addition && p.extra && f.parts.some(r=>r.every((v,i)=>p.extra[i]===v))) rect(...p.extra,'#f4b885')
  if (furniture) for (const [key,x,y,w,d] of f.furniture) {
    const bed=['single','double'].includes(key)
    const color=({sofa:'#86ada2',tea:'#edc393',desk:'#e3b583',chair:'#daa66e',table:'#e4b785',
      shower:'#c3e2e1',wc:'#fff',basin:'#fff',tv:'#374848',nightstand:'#eab388',
      sink:'#ccdfda',prep:'#ddede5',hob:'#73958e',fridge:'#d6ded8',washer:'#dbe6df'})[key]
    rect(x,y,w,d,bed?'#96b9b7':color || '#bb8956',lineColor)
    if (bed) {
      const horizontal=w>d
      for(let i=0;i<(key==='single'?1:2);i++) {
        const a=i*.78+.1
        rect(x+(horizontal?.09:a),y+(horizontal?a:.09),horizontal?.4:.64,horizontal?.64:.4,paper,lineColor)
      }
      if (horizontal) line(x+.6,y,x+.6,y+d,paper,.085)
      else line(x,y+.6,x+w,y+.6,paper,.085)
    } else if (key==='shower') {
      line(x,y,x+w,y+d)
      line(x+w,y,x,y+d)
    } else if (['hob','washer','wc','basin','sink'].includes(key)) {
      for (const k of key==='hob'?[.27,.73]:[.5]) {
        g.beginPath()
        g.arc(x+w*(w>d?k:.5),y+d*(w>d?.5:k),key==='hob'?.125:.19,0,Math.PI*2)
        g.stroke()
      }
    } else if (key==='sofa') {
      for(const t of [1/3,2/3]) {
        if (w>d) line(x+w*t,y,x+w*t,y+d)
        else line(x,y+d*t,x+w,y+d*t)
      }
    }
  }
  for (const s of f.stairs) {
    const [x,y,w,d]=s.void
    rect(x,y,w,d,'#eac9a1',wood)
    for(let i=0;i<10;i++) line(x,y+s.landing+i*s.run,x+w,y+s.landing+i*s.run,wood)
    rect(x+s.width,y+s.landing,s.gap,d-s.landing,ink)
    const a=x+(s.reverse?w-.5:.5), b=2*x+w-a
    line(a,y+d-.08,a,y+.54,ink,.04)
    line(a,y+.54,b,y+.54,ink,.04)
    line(b,y+.54,b,y+d-.08,ink,.04)
    for (const t of [-1,1]) line(b+t*.18,y+d-.38,b,y+d-.08,ink,.05)
  }
  for (const w of f.walls) {
    const {side,k,start,end,depth,holes}=w
    const vertical='WEV'.includes(side)
    const off=k-('ES'.includes(side)?depth:'NW'.includes(side)?0:depth/2)
    const strip=(a,b,color)=>vertical?rect(off,a,depth,b-a,color):rect(a,off,b-a,depth,color)
    strip(start,end,ink)
    for (const {kind,at,width} of holes) {
      const a=at-width/2, b=at+width/2
      strip(a,b,kind==='glass'?'#9edbdc':paper)
      if (kind==='open') continue
      const pen=kind==='glass'?'#308481':wood
      if (kind==='entry') {
        line(a,off,a,off-width,pen,.044)
        g.strokeStyle=pen
        g.lineWidth=.022
        g.beginPath()
        g.arc(a,off,width,-Math.PI/2,0)
        g.stroke()
        line(at-.16,k+.43,at,k+.2,wood,.07)
        line(at+.16,k+.43,at,k+.2,wood,.07)
      } else {
        for (const t of [.23,.77]) {
          const q=off+depth*t
          const lo=kind==='slider' && t>.5?at:a, hi=kind==='slider' && t<.5?at:b
          if (vertical) line(q,lo,q,hi,pen,.033)
          else line(lo,q,hi,q,pen,.033)
        }
      }
    }
  }
  if (route) {
    for (const [width,color] of [[.17,paper],[.09,'#c34d24']]) {
      g.beginPath()
      g.lineJoin=g.lineCap='round'
      g.lineWidth=width
      g.strokeStyle=color
      for (const [x,y] of route.path) g.lineTo(x,y)
      g.stroke()
    }
    for (const point of [route.path[0],route.path.at(-1)]) {
      g.fillStyle='#c34d24'
      g.beginPath()
      g.arc(...point,.14,0,2*Math.PI)
      g.fill()
    }
  }
  if (labels) for (const room of f.rooms) label(room.name,room.x,room.y)
  if (dimensions) {
    const segments=[...new Set(f.parts.flatMap(([x,,w])=>[x,x+w]))].sort((a,b)=>a-b)
    const depths=[...new Set(f.parts.flatMap(([,y,,d])=>[y,y+d]))].sort((a,b)=>a-b)
    for (let i=1;i<segments.length;i++) {
      const a=segments[i-1], b=segments[i]
      line(a,-.62,b,-.62)
      for (const x of [a,b]) line(x,-.79,x,-.19)
      label((b-a)+' m',(a+b)/2,-.62,.33)
    }
    for(let i=1;i<depths.length;i++) {
      const a=depths[i-1],b=depths[i]
      line(right+.63,a,right+.63,b)
      for(const y of [a,b]) line(right+.19,y,right+.8,y)
      label((b-a)+' m',right+.63,(a+b)/2,.33)
    }
    line(left,bottom+.85,left+1,bottom+.85,ink,.075)
    label('1 m',left+.5,bottom+.56,.26)
  }
}

function drawSection(canvas,p) {
  const g=canvas.getContext('2d'), roof=p.roof, low=roof.low
  const s=canvas.width/16
  g.setTransform(s,0,0,-s,s*4.5,canvas.height-s*.87)
  function line(x,y,u,v,color='#194743',width=.12) {
    g.beginPath()
    g.moveTo(x,y)
    g.lineTo(u,v)
    g.strokeStyle=color
    g.lineWidth=width
    g.stroke()
  }
  function note(t,x,y) {
    g.save()
    g.scale(1,-1)
    g.fillStyle='#214945'
    g.font='600 .32px system-ui'
    g.fillText(t,x,-y)
    g.restore()
  }
  const left=low.x+low.overlap, z=p.floors[1].z
  const height=x=>low.high+(x-low.wall)*low.pitch
  line(left,-.1,10,-.1,'#214945',.2)
  line(left+.1,0,left+.1,height(left)-low.thickness,'#214945',.2)
  line(4,z-.1,10,z-.1,'#214945',.2)
  // Slice across the opening at y = 4.25 m.
  const opening=p.floors[0].walls.find(w=>w.side==='V' && w.k===low.wall).holes[0]
  line(4.1,opening.head,4.1,z*2,'#214945',.2)
  line(4,z*2,10,z*2,'#214945',.15)
  line(9.9,0,9.9,z*2,'#214945',.2)
  line(low.x,height(low.x),4,low.high,'#b95830',low.thickness)
  line(4,low.high,4,low.high+.18,'#b95830',.08)
  const ridge=roof.eave+(3+roof.overhang)*roof.pitch
  for (const x of [4-roof.overhang,10+roof.overhang]) line(x,roof.eave,7,ridge,'#b95830',.18)
  line(4,opening.head,4,0,'#94aa98',.025)
  note('Bếp · Ăn',left+.6,1.4)
  note('Ô mở '+opening.width.toLocaleString('vi-VN')+' m',2.96,1.94)
  note('Khách',6.14,1.4)
  note('Ngủ đôi',6.14,z+1.45)
  note('±0,000 m',3.2,-.59)
  note('+3,25 m',10.12,z-.1)
  note('x = 4 m',2.13,4.24)
}
