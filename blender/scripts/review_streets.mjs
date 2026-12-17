export async function review({run,send,js,until,open,size,capture,reports,delay,assert,writeFileSync}){
  if(run==='report'){
    await open(reports+'index.html')
    await until("Array.from(document.images).every(i=>i.naturalWidth)")
    await capture('proof')
    await size(390,844)
    await delay(250)
    assert(await js('document.documentElement.scrollWidth<=innerWidth'))
  }
  if(run==='fallback'){
    // Substitute only the feature flag in this test profile. Production files stay untouched.
    await send('Fetch.enable',{patterns:[{urlPattern:'*data/transit.js*',resourceType:'Script'}]})
    await open('index.html')
    await until("gpu && terrainReady && !transit && painted.length===84 && fleet.length===32")
    await js("nextSun();nextSun()")
    await until("props[2].naturalWidth && glass.naturalWidth")
    assert(await js("!performance.getEntriesByType('resource').some(e=>e.name.includes('/streets/'))"))
    await capture('fallback')
  }
  if(run==='controls'){
    await open('index.html')
    await until('streetsReady() && gpu && painted.length===84 && terrainReady && fleet.length===8')
    const scale=await js('s')
    await send('Input.dispatchMouseEvent',{type:'mouseWheel',x:700,y:340,deltaY:-175,deltaX:0})
    await until('s>'+scale)
    const after=await js('s')
    await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true})
    await send('Emulation.setTouchEmulationEnabled',{enabled:true})
    for(const d of [20,40,60,90,120,150]){
      await send('Input.dispatchTouchEvent',{type:d===20?'touchStart':'touchMove',touchPoints:[{x:195-d,y:400,id:1},{x:195+d,y:400,id:2}]})
      await delay(80)
    }
    await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    await until('s>'+after)
    await js("if(showing)showcase();wideMap();draw()")
    await until("!showing && painted.length===0")
    const initial=await js("overview=true;constrain();draw();JSON.stringify(scenery)")
    await js("selectLot(plots[7]);place(residence(\"B1\",\"nang\"));for(const j of jobs.values())j.start-=duration;construction();draw()")
    await until("painted.length===1")
    assert.notEqual(await js("JSON.stringify(scenery)"),initial)
    await js("selectLot(plots[7]);place(null);draw()")
    assert(await js("painted.length===0 && !homes[8]"))
    assert.equal(await js("JSON.stringify(scenery)"),initial)
    await js('nextSun();nextSun();draw()')
    assert.equal(await js("JSON.stringify(scenery)"),initial)
    assert(await js("performance.getEntriesByType('resource').every(e=>!e.name.includes('.blend'))"))
    console.log('Wheel, touch, deterministic gardens, construction and demolition OK')
  }
  if(run==='streetview'){
    await open(reports+'pilot.html')
    await until('ready===true')
    await capture('pilot')
    await js('paint(true)')
    await capture('pilot-grid')
  }
  if(run==='viewer'){
    await open('street-preview.html')
    await until('kit.ready() && terrain.naturalWidth && !dirty')
    for (const [k,n] of Object.entries({green:20,street:19,roads:32,bus:2})){
      assert.equal(await js("group('"+k+"');el('list').children.length"),n)
      assert.ok(await js("Array.from(el('list').children).every(b=>b.textContent.length>1)"))
    }
    for (const [kind,name] of [['Y','yellow'],['E','electric']]){
      await js("select('"+kind+"');el('play').click()")
      await until('heading>=3')
      await js("for(let i=63;i>=0;i--){el('angle').value=i;el('angle').oninput();paint()}el('door').click()")
      await until("door===1&&!playing")
      for(const bg of ['green','road','studio']){
        await js("el('surface').value='"+bg+"';el('surface').onchange()")
        await until('!dirty')
        if(bg==='studio')await capture('bus-'+name)
      }
      await js("el('night').click()")
      await capture('light-'+name)
      await js("el('door').click();el('night').click()")
      await until('door===0')
    }
    await js("group('routes')")
    await capture('routes')
    await js("el('grid').click();select('shared')")
    await until("network.fleet.some(b=>b.door>0 && b.route.calls[b.index].stop.id==='S07')")
    await delay(2100)
    await capture('sweep')
    await js("select('E1')")
    await capture('route-e1')
    await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true})
    await js("group('bus');select('E');el('grid').click()")
    await capture('mobile-viewer')
    for (const category of ['bus','green','street','routes','roads']){
      await js("group('"+category+"')")
      await delay(180)
      assert.ok(await js("document.documentElement.scrollWidth<=innerWidth && view.clientHeight>120"),category)
    }
  }
  if(run==='live'){
    await open('index.html')
    await until('streetsReady() && gpu && painted.length===84 && terrainReady && fleet.length===8')
    await js(`window.centre=(x,y,k)=>{
      normalView();s=k;X=-(x-y)*k;Y=-(x+y)*.53*k+42;constrain();draw()
    }
    window.seek=(id,time,k)=>{
      const other=createTransit(streets,transitPlan,meadowArt.vehicles)
      for(let j=0;j<time*4;j++)other.advance(.25)
      for(const [i,b] of other.fleet.entries())Object.assign(fleet[i],b)
      transit.locks.clear()
      const {p}=fleet.find(b=>b.id===id)
      centre(p.x,p.y,k)
    }`)
    await capture('island-day')
    await js('nextSun();nextSun()')
    await until("glass.naturalWidth && atlasEvening.filter(i=>i?.naturalWidth).length===10")
    await capture('island-night')
    await js('nextSun();nextSun();districtView();draw()')
    await capture('district')
    await js("centre(1262,0,2.65)")
    await capture('gateway')
    await js("centre(-486,885,2.1)")
    await capture('promenade')
    const btn="document.querySelector('[data-action=showTraffic]')"
    const saved=await js(btn+".click();fleet.map(b=>b.d)")
    await delay(460)
    assert.deepEqual(await js("fleet.map(b=>b.d)"),saved)
    await js(btn+".click()")
    await until("fleet.some((b,i)=>b.d!=="+JSON.stringify(saved)+"[i])")
    await js(`window.moveNormally=advance
      advance=()=>{}
      window.jumpTo=(id,stop,style,k)=>{
        const m=createTransit(streets,transitPlan,meadowArt.vehicles),b=m.fleet.find(o=>o.id===id)
        for(let n=0;n<1600;n++){
          m.advance(.25)
          if(style==='corner'? b.p.e.cut===15&&b.d-b.p.e.start<b.p.e.arc*.58&&b.d-b.p.e.start>b.p.e.arc*.35 :
              b.state==='dwell'&&b.route.calls[b.index].stop.id===stop)break
        }
        for(const [i,q] of m.fleet.entries())Object.assign(fleet[i],q)
        centre(b.p.x,b.p.y,k)
        return [b.state,b.route.calls[b.index].stop.id,b.p.e.cut]
      }`)
    for(const [id,stop,name,k] of [['Y1-1','S02','yellow',6.3],['E1-1','S16','electric',8.9],['E1-1','','corner',6.1]]){
      const state=await js(`jumpTo('${id}','${stop}','${name}',${k})`)
      console.log(name,state)
      if(stop)assert.deepEqual(state.slice(0,2),['dwell',stop])
      if(!stop)assert.equal(state[2],15)
      await capture(name)
      if(name==='electric'){
        await js("nextSun();nextSun()")
        await capture('electric-night')
        await js("nextSun();nextSun()")
      }
    }
    await js("seek('E1-1',364,6);centre(0,355,6)")
    await capture('transfer')
    await js("centre(-6,378,9)")
    await capture('electric-seats')
    await js("seek('Y1-2',1074,6);centre(-397,0,6)")
    await capture('transfer-east')
    await js("advance=moveNormally;centre(-504,-420,3.5)")
    await delay(450)
    await capture('avenue')
    await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true})
    await js("advance=()=>{};jumpTo('E1-1','S16','stop',5.5)")
    await capture('mobile-electric')
    await js("nextSun();nextSun()")
    await capture('mobile-night')
  }
  if(run==='baseline'||run==='result'){
    const rows=[]
    await send('Network.setCacheDisabled',{cacheDisabled:true})
    for(const mobile of [false,true]){
      if(mobile)await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true})
      await open('index.html')
      await until('atlasReady&&gpu&&terrainReady&&painted.length===84&&atlasDay.filter(a=>a?.naturalWidth).length===10'+(run==='baseline'?'':'&&streetsReady()'))
      await delay(500)
      for(const wide of [true,false]){
        if(!wide)await js("districtView();draw()")
        await delay(350)
        await send('HeapProfiler.collectGarbage')
        const memory=await send('Runtime.getHeapUsage')
        const result=await js(`(async()=>{
          const t=performance.now()
          for(let i=0;i<120;i++)await new Promise(requestAnimationFrame)
          const fps=120000/(performance.now()-t)
          const start=performance.now()
          for(let i=0;i<40;i++){await new Promise(requestAnimationFrame);draw()}
          return {fps,redrawFps:40000/(performance.now()-start),transfer:performance.getEntriesByType("resource").reduce((n,e)=>n+e.transferSize,0)}
        })()`)
        rows.push({mobile,wide,...result,memory})
      }
    }
    writeFileSync(reports+run+'.json',JSON.stringify(rows,null,2))
    console.log(rows.map(r=>[r.mobile,r.wide,r.fps,r.transfer]))
  }
}
