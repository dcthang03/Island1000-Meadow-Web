// Use lots-before on the 05.1 working tree. Keep the measurements with the images.
export async function review({run,send,js,until,open,size,capture,reports,delay,assert,writeFileSync}) {
  const before=run==='lots-before', tag=before?'before':'after'
  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]})
  if(run==='lots-report') {
    await open(reports+'index.html')
    for(const width of [1440,390]) {
      await size(width,width===390?844:940)
      for (const mode of ['fit','station','bounds','street']) {
        await js('document.querySelector("[data-view='+mode+']").click();divider.value=60;divider.oninput({target:divider})')
        await until('current.naturalWidth && document.getElementById("old").naturalWidth')
        assert(await js('document.documentElement.scrollWidth<=innerWidth && getComputedStyle(document.querySelector("figure")).getPropertyValue("--cut").trim()==="60%"'))
      }
      await js('Promise.all([...document.images].map(img=>{img.loading="eager";return img.decode()}))')
      await capture('report-'+width)
    }
    return
  }
  await open('index.html')
  await until('gpu && atlasReady && terrainReady && streetsReady() && plots.length===100 && showing')
  const side=before?135:await js('plot.sideUnits')
  assert.equal(await js('typeof plot'),before?'undefined':'object')
  await js(`normalView(); hint.hidden=true
    homes[3]=residence('A1','nang'); homes[4]=residence('B3','bien'); homes[5]=residence('C3','dao')
    transit.advance=()=>{}
    for(const bus of transit.fleet){
      const stop=bus.route.calls.find(c=>c.stop.id==='S03')
      transit.setDistance(bus,stop && bus===transit.fleet[0]?stop.d:bus.route.length*(bus===transit.fleet[0]?.15:.56))
      bus.door=bus===transit.fleet[0]?1:0
    }
    draw()`)
  const data=await js(`(()=>({
    side:${side},sideMeters:${side}*modular.camera.mPerUnit,
    sites,streets,vehicles:meadowArt.vehicles,speed:transitPlan.speed,
    stops:stopsOnMap.map(o=>[o.id,...meadow.position(o)]),
    routes:transit.routes.map(r=>[r.id,r.length,r.edges.map(e=>[e.id,e.radius])]),
    camera:modular.camera,styles,plans:Object.values(plans).map(p=>[p.id,p.anchor,p.floors[0].parts,p.total]),
    frame:houseFrame(homes[3]).anchor,atlas:modular.atlas.density
  }))()`)
  data.views={}
  const shoot=async (name,x,y,k)=>{
    const view=await js(`(()=>{s=${k}; X=-(${x}-(${y}))*s; Y=-(${x}+(${y}))*s*slope; draw()
      const l=plots[2],p=plans.A1, [a,b]=projectHome(l),[u,v]=projectHome(l,1,0)
      return {size:[innerWidth,innerHeight],X,Y,zoom:s,phase,oneMeter:[(u-a)*s,(v-b)*s],
        widthPx:Math.hypot(u-a,v-b)*9*s,lotPx:Math.hypot(u-a,v-b)*${side}/units*s,door:projectHome(l,p.entries[0],p.front)}
    })()`)
    data.views[name]=view
    await capture(tag+'-'+name)
  }
  await shoot('street',168,-1071,2.6)
  await shoot('station',252,-1008,4.25)
  await js('document.querySelector("[data-action=showLots]").click()')
  await shoot('bounds',168,-1071,2.6)
  const [x,y]=data.sites[2]
  await shoot('fit',x+side/2,y+side/2,540/side)
  writeFileSync(reports+tag+'.json',JSON.stringify(data,null,2)+'\n')
  if(!before) {
    await extra({send,js,until,size,capture,assert,delay})
    // An in-progress B1 to B3 job authored using 05.1 lot-relative origins.
    const snapshot=await js(`(()=>{
      const old=variant=>({...residence(variant,'bien'),anchor:[36,46]})
      const raw=JSON.stringify({version:1,lots:{69:old('B1')},work:{69:{start:Date.now(),target:old('B3')}}})
      localStorage.setItem(homeKey,raw)
      localStorage.setItem(storeKey,'{"mine-69-mail":[{"text":"saved"}]}')
      return raw
    })()`)
    await open('index.html')
    await until('!showing && atlasReady && terrainReady && streetsReady() && jobs.size===1')
    assert.equal(await js("localStorage.getItem(homeKey+'.before-plots-06')"),snapshot)
    assert(await js("personal[69].variant==='B1' && jobs.get('mine69').target.variant==='B3' && jobs.get('mine69').start===JSON.parse(localStorage.getItem(homeKey+'.before-plots-06')).work[69].start"))
    const entry=await js('projectHome(plots[68],plans.B1.entries[0],7)')
    await js("jobs.get('mine69').start-=duration;construction();normalView();draw()")
    const finished=await js("localStorage.getItem(homeKey)")
    await open('index.html')
    await until('atlasReady && !showing && terrainReady && streetsReady()')
    assert(await js("personal[69].variant==='B3' && !jobs.size && JSON.parse(localStorage.getItem(storeKey))['mine-69-mail'][0].text==='saved'"))
    assert.equal(await js("localStorage.getItem(homeKey)"),finished)
    assert.deepEqual(await js('projectHome(plots[68],plans.B3.entries[0],7)'),entry)
    await js("normalView();s=4.8;X=-(plots[68].pa-plots[68].pb)*s;Y=-(plots[68].pa+plots[68].pb+plot.sideUnits)*s*slope;draw()")
    await capture('B3-S14')
    await open('blender-preview.html')
    await js('document.getElementById("city").click()')
    await until('city && cityKit.ready() && town.length===87')
  }
}

async function extra({send,js,until,size,capture,assert,delay}) {
  const btn='document.querySelector("[data-action=survey]")'
  assert.equal(await js('surveyOn'),false)
  await js('document.querySelector("[data-action=showLots]").click();'+btn+'.click();draw()')
  assert(await js('surveyOn && '+btn+'.ariaPressed==="true"'))
  await capture('survey')
  const frame=async (index,k)=>js(`(()=>{const [x,y]=sites[${index}];s=${k};X=-(x-y)*s;Y=-(x+y+plot.sideUnits)*s*slope;draw()})()`)
  await frame(3,5)
  await capture('survey-B3')
  await frame(4,5)
  await capture('survey-C3')
  await js(btn+'.click();nextSun();nextSun()')
  await until('glass.naturalWidth')
  await frame(3,3.2)
  await capture('plots-night')
  await js('nextSun();nextSun();draw()')
  // Test every party line in both directions through the real screen projection.
  const clicks=await js(`(()=>{
    let n=0
    for(const r of housingRows)for(let i=1;i<r.count;i++){
      const x=r.start+plot.sideUnits*i, y=r.back+plot.halfUnits
      s=4; X=-(x-y)*s; Y=-(x+y)*s*slope
      for(const delta of [-.1,.1]){
        pick(innerWidth/2+delta*s,innerHeight/2+delta*s*slope)
        if(selected?.id!==r.first+i-(delta<0?1:0)) throw Error('wrong lot '+selected?.id+' near '+x+','+y)
        n++
      }
    }
    selectLot(null)
    return n
  })()`)
  console.log(clicks,'boundary clicks')
  assert(clicks>=80)
  await js('softwareMode()')
  await size(390,844)
  await frame(4,1.91)
  await js(btn+'.click();draw()')
  await capture('mobile-survey')
  await js(btn+'.click();draw()')
  await frame(2,1.91)
  const click=async(x,y)=>{
    for(const type of ['mousePressed','mouseReleased'])await send('Input.dispatchMouseEvent',{type,button:'left',x,y,clickCount:1})
    await delay(130)
  }
  await click(195,422)
  assert.equal(await js('selected?.id'),3)
  await capture('mobile-selected')
  await js('selectLot(null);draw()')
  await send('Emulation.setTouchEmulationEnabled',{enabled:true})
  const boundary=await js(`(()=>{const [x,y]=sites[3];s=3;X=-(x-y-plot.halfUnits)*s;Y=-(x+y+plot.halfUnits)*s*slope;draw();return [innerWidth/2,innerHeight/2]})()`)
  for(const delta of [-1,1]) {
    await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{id:1,x:boundary[0]+delta*2,y:boundary[1]+delta} ]})
    await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    await delay(160)
    assert.equal(await js('selected?.id'),delta===1?4:3)
    await js('selectLot(null)')
  }
  await send('Emulation.setTouchEmulationEnabled',{enabled:false})
  await frame(2,1.91)
  await js('selectLot(null);nextSun();nextSun()')
  await until('glass.naturalWidth')
  await capture('plots-mobile-night')
  await size(1440,940)
  await js('nextSun();nextSun();normalView();s=1.4;X=-1200*s;Y=445*s;draw()')
  await capture('plots-district')
}
