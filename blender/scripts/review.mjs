// Run from the project root with Node 22+ and a local server on port 8000.
import vm from 'node:vm'
import {spawn} from 'node:child_process'
import {mkdirSync,mkdtempSync,readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {tmpdir} from 'node:os'
import {setTimeout as delay} from 'node:timers/promises'
import assert from 'node:assert/strict'

const version=JSON.parse(readFileSync('blender/config/architectural_realism_v1.json','utf8')).art_version
const streetRun=process.argv[2]?.startsWith('streets-')
const modularRun=process.argv[2]?.startsWith('modular')
const lotsRun=process.argv[2]?.startsWith('lots-')
const plotReport=lotsRun || process.env.MEADOW_REVIEW==='06'
const suite=plotReport?'plots':modularRun?'modular':streetRun?'streets':version
const reports='blender/reports/'+suite+'/'
const output=plotReport?reports+'images/':'blender/renders/'+suite+'/previews/'
const config=JSON.parse(readFileSync('blender/config/production.json','utf8'))
const library=JSON.parse(readFileSync('blender/reports/'+version+'/assets.json','utf8'))
const legacy=JSON.parse(readFileSync('blender/reports/assets.json','utf8'))
assert(library.length===87 && library.every(a=>a.art_version===version))
mkdirSync(output,{recursive:true})
const temp = mkdtempSync(resolve(tmpdir(),'island1000-review-'))
const chrome = spawn(process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', [
  '--headless=new','--no-first-run','--disable-background-networking','--disable-sync','--disable-extensions',
  '--remote-debugging-port=0','--mute-audio','--user-data-dir='+temp,'about:blank'
],{windowsHide:true})
const problems=[]
let client
try {
  const port = await new Promise((ok,fail)=>{
    const timer=setTimeout(()=>fail(Error('Chrome startup timeout')),18000)
    chrome.once('exit',code=>{clearTimeout(timer);fail(Error('Chrome exit '+code))})
    chrome.on('error',fail)
    chrome.stderr.on('data',b=>{
      const found=/DevTools listening on ws:\/\/127.0.0.1:(\d+)/.exec(b.toString())
      if (found) {clearTimeout(timer);ok(found[1])}
      else if (!client) console.log(b.toString().slice(0,300))
    })
  })
  const targets=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json()
  client=new WebSocket(targets.find(t=>t.type==='page').webSocketDebuggerUrl)
  await new Promise((ok,fail)=>{client.onopen=ok;client.onerror=fail})
  const queue=new Map(), requests=new Map()
  let id=0
  function send(method,params={}) {
    return new Promise((ok,fail)=>{
      queue.set(++id,{ok,fail})
      client.send(JSON.stringify({method,id,params}))
    })
  }
  client.onmessage=e=>{
    const msg=JSON.parse(e.data)
    if (msg.id) {
      const handler=queue.get(msg.id)
      queue.delete(msg.id)
      if (msg.error) handler.fail(Error(msg.error.message))
      else handler.ok(msg.result)
     } else if (msg.method==='Fetch.requestPaused' && run==='fallback') {
      const original=readFileSync('data/transit.js','utf8').replace('useMeadowStreets = true','useMeadowStreets = false')
      send('Fetch.fulfillRequest',{requestId:msg.params.requestId,responseCode:200,body:Buffer.from(original).toString('base64'),
        responseHeaders:[{name:'Content-Type',value:'application/javascript; charset=utf-8'}]})
    } else if (msg.method==='Network.requestWillBeSent') {
      requests.set(msg.params.requestId,msg.params.request.url)
    } else if (msg.method==='Network.loadingFailed' && !msg.params.canceled && msg.params.type==='Script') {
      problems.push(requests.get(msg.params.requestId)+' '+msg.params.errorText)
    } else if (msg.method==='Runtime.exceptionThrown') {
      problems.push(msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text)
    } else if (msg.method==='Network.responseReceived' && msg.params.response.status>=400) {
      problems.push(msg.params.response.url)
    } else if (msg.method==='Runtime.consoleAPICalled' && ['warning','error'].includes(msg.params.type)) {
      problems.push(msg.params.args.map(a=>a.value??a.description).join(' '))
    }
  }
  for (const domain of ['Page','Runtime','Network']) await send(domain+'.enable')
  async function js(expression) {
    const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true,userGesture:true})
    if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description ?? expression)
    return r.result.value
  }
  async function until(code,seconds=18) {
    const start=Date.now()
    while (Date.now()-start < seconds*1000) {
      if (problems.length) throw Error(problems.join('\n'))
      if (await js(code)) return
      await delay(150)
    }
    throw Error('Timeout '+code)
  }
  async function size(width,height) {
    await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false})
  }
  async function open(file) {
    await send('Page.navigate',{url:(modularRun ? process.env.MEADOW_URL || 'http://127.0.0.1:8000/' : 'http://127.0.0.1:8000/')+file})
    await delay(280)
    await until('document.readyState==="complete"')
  }
  async function capture(name) {
    await delay(350)
    const {data}=await send('Page.captureScreenshot',{format:'webp',quality:93})
    writeFileSync(output+name+'.webp',Buffer.from(data,'base64'))
    console.log(name)
  }
  await size(1440,940)
  const run=process.argv[2]?.replace(/^streets-/,'')
  if (modularRun || lotsRun) {
    const tests=await import(lotsRun?'./review_plots.mjs':'./review_modular.mjs')
    await tests.review({run,send,js,until,open,size,capture,reports,delay,assert,writeFileSync})
  }
  if(run==='baseline' && streetRun && readFileSync('index.html','utf8').includes('data/transit.js'))throw Error('The before-streets baseline is archived. Use streets-result.')
  if (run==='baseline' || run==='result' || run==='streetview'||run==='live'||['viewer','fallback','controls','report'].includes(run)) {
    const tests=await import('./review_streets.mjs')
    await tests.review({run,send,js,until,open,size,capture,reports,delay,assert,writeFileSync})
  }
  if (run==='before') throw Error('The phase A baseline is archived. Use after.')
  if (run==='startup') {
    const stats=[]
    for (const cold of [true,true,false,false]) {
      await send('Network.setCacheDisabled',{cacheDisabled:cold})
      await open('index.html')
      await until("typeof fx!=='undefined' && atlasReady && terrainReady && showing && gpu && painted.length===84")
      const data=await js(`({
        overlay:fx.id, atlas:sheet.src, ready:Math.round(performance.now()),
        webgl:document.documentElement.dataset.renderer,
        individual:performance.getEntriesByType('resource').filter(e=>e.name.includes('houses-blender/') &&
          !e.name.endsWith('/city.webp')).length
      })`)
      assert.equal(data.overlay,'dust')
      assert.equal(data.individual,0)
      assert.equal(data.webgl,'PixiJS WebGL')
      assert(data.atlas.includes('/'+version+'/'))
      stats.push({...data,cold})
    }
    writeFileSync(reports+'startup.json',JSON.stringify(stats,null,2))
  }
  if (run==='acceptance') {
    const observations=[]
    for (const device of ['desktop','mobile']) {
      if (device==='mobile') {
        await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true})
        await send('Emulation.setTouchEmulationEnabled',{enabled:true})
      }
      await open('index.html')
      await until('gpu && atlasReady && terrainReady && showing && painted.length===84 && atlasDay.filter(o=>o?.naturalWidth).length===10')
      assert(await js(`artVersion==='${version}' && sheet.src.endsWith(houseAtlas) &&
        [...houseModels[2],...houseModels[4]].every(h=>h.file.startsWith(artRoot) && h.lights.startsWith(artRoot)) &&
        [...wharfFiles,...shipLightFiles].every(u=>u.startsWith(artRoot)) &&
        landmarks.every(m=>m.day.startsWith(artRoot) && m.lights.startsWith(artRoot))`))
      if (device==='desktop') {
        const checks=await js(`(async()=>{
          const texImage=new Image()
          texImage.src=houseAtlas
          await texImage.decode()
          const app=new PIXI.Application()
          await app.init({preference:'webgl',width:240,height:240,backgroundAlpha:0,resolution:1,
            autoStart:false,antialias:false,sharedTicker:false})
          const gl=app.renderer.gl, src=PIXI.Texture.from(texImage).source
          const filtered=gpu.frames.get('2:0').source
          if(filtered.mipLevelCount<2 || filtered.style.mipmapFilter!=='linear') throw Error('Missing atlas mipmaps')
          const luminance=(p,i)=>.2126*p[i]+.7152*p[i+1]+.0722*p[i+2]
          const sample=(sprite,x,y)=>{
            sprite.position.set(x,y)
            app.render()
            const pixels=new Uint8Array(240*240*4)
            gl.readPixels(0,0,240,240,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
            return pixels
          }
          const results={}
          for(const [n,idx] of [[2,0],[2,1],[4,0],[2,13],[4,19]]){
            const id=houseModels[n][idx].name
            results[id]={}
            const {x:fx,y:fy,width:w,height:h}=atlasFrame(n,idx)
            for(const [view,factor] of [['island',1418/5180],['district',792/930]]){
              const records=[]
              for(let j=0;j<2;j++){
                const sprite=new PIXI.Sprite(new PIXI.Texture({source:j?filtered:src,frame:new PIXI.Rectangle(fx,fy,w,h)}))
                sprite.scale.set(factor/2)
                app.stage.addChild(sprite)
                const x=120-w*factor/4,y=120-h*factor/4
                const frames=Array.from({length:17},(_,i)=>sample(sprite,x+i/8,y))
                // Compare the centre sample to the same WebGL texture integrated over 8×8
                // subpixel positions. Only consider opaque interior pixels, away from the silhouette.
                const integral=new Float32Array(240*240),alpha=new Float32Array(240*240)
                for(let u=0;u<8;u++)for(let v=0;v<8;v++){
                  const pixels=sample(sprite,x+(u-3.5)/8,y+(v-3.5)/8)
                  for(let p=0;p<integral.length;p++){
                    integral[p]+=luminance(pixels,4*p)/64
                    alpha[p]+=pixels[4*p+3]/64
                  }
                }
                const errors=[],edge=[],alias=[]
                for(let p=0;p<integral.length;p++){
                  if(alpha[p]>=250 && frames[0][p*4+3]>=250){
                    alias.push(Math.abs(luminance(frames[0],4*p)-integral[p]))
                  }
                }
                for(let t=0;t<16;t+=8){
                  const a=frames[t],b=frames[t+8]
                  for(let i=4;i<a.length;i+=4){
                    if(a[i+3]<248||b[i+3]<248)continue
                    const u=luminance(a,i),v=luminance(b,i)
                    edge.push(Math.abs(u-v))
                    for(let step=1;step<8;step++){
                      errors.push(Math.abs(luminance(frames[t+step],i)-u-(v-u)*step/8))
                    }
                  }
                }
                const mean=a=>a.reduce((sum,x)=>sum+x,0)/a.length
                errors.sort((a,b)=>a-b)
                if(!errors.length)throw Error('Empty WebGL readback')
                records.push({filter:j?'mipmap':'linear',samples:errors.length,mean:mean(errors),
                  p95:errors[Math.floor(.95*errors.length)],edge:mean(edge),alias:mean(alias)})
                app.stage.removeChild(sprite)
                sprite.destroy()
              }
              results[id][view]=records
            }
          }
          app.destroy()
          return results
        })()`)
        writeFileSync(reports+'motion.json',JSON.stringify(checks,null,2))
        for (const row of Object.values(checks)) for (const pair of Object.values(row))
          assert(pair[1].mean<pair[0].mean && pair[1].alias<pair[0].alias)

      }
      for (const view of ['island','district','visit']) {
        if (view==='district') await js('districtView();draw()')
        if (view==='visit') {
          await js(`normalView();draw()
            const targetLot=plots.find(l=>l.n===4 && l.id%5 && homes[l.id]!=null && homes[l.id]>=5)
            selectLot(targetLot);enterBtn.click()`)
          await until('visit && !flight && hdImage.naturalWidth && !streamPanel.hidden')
          await js("document.getElementById('inspectHouse').click()")
          await until('!flight && !visit.wall && hdTex && hdImage.src.endsWith(houseModels[openLot.n][homes[openLot.id]].file)')
        }
        for (const [phase,label] of ['morning','afternoon','night','dawn'].entries()) {
          await js(`while (phase!==${phase}) nextSun();draw()`)
          await until('props[phase]?.naturalWidth && (phase<2 || glass.naturalWidth && (!visit || hdLights?.naturalWidth))')
          const stats=await js(`({phase,scale:s,renderer:document.documentElement.dataset.renderer,
             width:innerWidth,height:innerHeight,ratio,homes:painted.length,hd:openLot?hdImage.src:null,
             lights:phase>=2 && openLot ? hdLights.src : null,
             mipLevels:gpu.frames.get('2:0').source.mipLevelCount,
             stale:performance.getEntriesByType('resource').some(r=>r.name.includes('/assets/models/')&&!r.name.includes(artRoot))})`)
          assert.equal(stats.phase,phase)
          assert.equal(stats.stale,false)
          assert.equal(!!stats.hd,view==='visit')
          assert(stats.mipLevels>1)
          const file=[device,view,label].join('-')
          await capture(file)
          observations.push({device,view,file,...stats})
        }
      }
    }
    writeFileSync(reports+'acceptance.json',JSON.stringify(observations,null,2))
  }
  if (run==='after') {
    await send('Network.setCacheDisabled',{cacheDisabled:true})
    await open('index.html')
    await until('atlasReady && terrainReady && gpu && showing && atlasDay.filter(i=>i?.naturalWidth).length===10')
    const result=await js(`(async()=>{
      const ready=performance.now(), resources=performance.getEntriesByType('resource')
      const frames=[]
      for(let i=0;i<60;i++){
        await new Promise(requestAnimationFrame)
        const t=performance.now()
        draw()
        frames.push(performance.now()-t)
      }
      const fps=60000/(performance.now()-ready)
      frames.sort((a,b)=>a-b)
      return {readyMs:Math.round(ready),fps,medianDraw:frames[30],p95Draw:frames[56],
        count:painted.length, sprites:usedSprites,
        transfer:resources.reduce((s,r)=>s+r.transferSize,0),
        art:resources.filter(e=>e.name.includes('/models/')).map(e=>[e.name.split('/models/')[1],e.transferSize])}
    })()`)
    console.log(result.readyMs,result.fps,result.count,result.sprites)
    writeFileSync(reports+run+'.json',JSON.stringify(result,null,2))
    await capture(run+'-day')
    await js('nextSun();nextSun()')
    await until('glass.naturalWidth && atlasEvening.filter(i=>i?.naturalWidth).length===10')
    await capture(run+'-night')
  }
  if (run==='mobile') {
    await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true})
    await send('Emulation.setTouchEmulationEnabled',{enabled:true})
    await open('index.html')
    await until('atlasReady && terrainReady && gpu && painted.length===84 && atlasDay.filter(i=>i?.naturalWidth).length===10')
    const mobile=await js(`(async()=>{
      const ready=performance.now(),frames=[]
      for(let i=0;i<60;i++){
        await new Promise(requestAnimationFrame)
        const t=performance.now()
        draw()
        frames.push(performance.now()-t)
      }
      frames.sort((a,b)=>a-b)
      return {readyMs:Math.round(ready),fps:60000/(performance.now()-ready),medianDraw:frames[30],
        p95Draw:frames[56],count:painted.length,sprites:usedSprites,ratio,width:innerWidth,height:innerHeight}
    })()`)
    console.log(mobile)
    writeFileSync(reports+'mobile.json',JSON.stringify(mobile,null,2))
    await capture('mobile-day')
    await js('nextSun();nextSun()')
    await until('glass.naturalWidth && atlasEvening.filter(i=>i?.naturalWidth).length===10')
    await capture('mobile-night')
    await js('harborView()')
    await until('!packetLamps.hidden')
    await capture('mobile-berth')
  }
  if (!run || run==='journey') {
    await open('index.html')
    await until('atlasReady && terrainReady && portArt[0]?.naturalWidth && atlasDay.filter(i=>i?.naturalWidth).length===10')
    for (let i=0;i<10;i++){
      assert.equal(await js(`readPlace(${i}); document.getElementById("moname").textContent`),config[i].label)
      await delay(120)
      assert.equal(await js("cityHit(civic[monumentID].u,civic[monumentID].v)?.id"),i)
      if(i===0||i===5)await capture(config[i].id)
    }
    await js('leavePlace();nextSun();nextSun();readPlace(0)')
    await until('atlasEvening[0]?.naturalWidth')
    await capture('parliament-night')
    await js('leavePlace();nextSun();nextSun();readPlace(10)')
    assert(await js("wharfHit(wharfU,wharfV) && wharfHit(shipPose(0).u,shipPose(0).v) && !wharfHit(quayBox.x,quayBox.y)"))
    await capture('berth')
    await js('nextSun(); nextSun()')
    await until('portArt[1]?.naturalWidth && litFrame===0 && !packetLamps.hidden')
    await capture('berth-night')
    await js(`window.auditPacket=()=>{
      const original=c
      const counts={arc:0,ellipse:0,quadraticCurveTo:0,drawImage:0,fillRect:0}
      const probe=document.createElement('canvas').getContext('2d')
      probe.setTransform(ground.getContext('2d').getTransform())
      for(const name of Object.keys(counts)){
        const draw=probe[name].bind(probe)
        probe[name]=(...args)=>{counts[name]++;return draw(...args)}
      }
      try {c=probe;packet(performance.now())} finally {c=original}
      return counts
    }`)
    const berthed=await js('auditPacket()')
    assert.deepEqual(berthed,{arc:17,ellipse:0,quadraticCurveTo:2,drawImage:1,fillRect:64})
    await js('castOff.click()')
    await until('runTime>1')
    const time=await js('castOff.click();runTime')
    await delay(600)
    assert(await js('held && runTime==='+time))
    await js(`castOff.click()
      window.route={states:[],frames:[],zoom:[],elapsed:[],lampErrors:0}
      function sampleSailing(){
        const p=shipPose(runTime), frame=Math.round(p.angle*48/Math.PI)
        if(route.states.at(-1)!==sailingState.textContent){
          route.states.push(sailingState.textContent)
          route.elapsed.push(runTime)
          route.zoom.push(s)
        }
        if (!route.frames.includes(frame)) route.frames.push(frame)
        if (visibleAt(p.u,p.v,202) && p.u>-2900 && (packetLamps.hidden || litFrame!==frame)) route.lampErrors++
        if (underway) requestAnimationFrame(sampleSailing)
      }
      requestAnimationFrame(sampleSailing)`)
    await until('runTime>5.9')
    await capture('turn')
    await until('runTime>9.2')
    const sailing=await js('auditPacket()')
    assert.deepEqual(sailing,{arc:17,ellipse:138,quadraticCurveTo:0,drawImage:1,fillRect:64})
    await capture('outbound')
    await until('runTime>18.6',20)
    await capture('return')
    await until('!underway && !runTime && !held && !packetLamps.hidden')
    await capture('moored')
    const route=await js('route')
    route.effects={berthed,sailing,returned:await js('auditPacket()')}
    assert.deepEqual(route.effects.returned,berthed)
    console.log(route)
    assert.equal(route.states.length,6)
    assert(route.zoom[0]>route.zoom[2] && route.zoom.at(-1)>route.zoom[2])
    assert.equal(route.lampErrors,0)
    assert.equal(route.frames.length,49)
    writeFileSync(reports+'journey.json',JSON.stringify(route,null,2))
    await size(390,844)
    await capture('mobile-port')
    await js('leavePlace();nextSun();nextSun();readPlace(0)')
    await capture('mobile-parliament')
    await size(1440,940)
  }
  if (run==='gallery') {
    await open(reports+'index.html')
    await until('document.images.length===7 && [...document.images].every(i=>i.naturalWidth)')
    assert.equal(await js("document.querySelectorAll('.collection a').length"),87)
    await capture('gallery')
    await js('document.querySelector("#phases button:last-child").click();document.querySelector("#views button:last-child").click()')
    await until('document.querySelector("#mobile img").src.endsWith("mobile-visit-night.webp") && [...document.images].every(i=>i.naturalWidth)')
    await size(390,844)
    assert(await js('document.body.scrollWidth<=innerWidth'))
    await js("document.querySelector('#groups button:last-child').click()")
    assert.equal(await js("document.querySelectorAll('.collection a:not([hidden])').length"),25)
    await js("document.querySelector('.collection a:not([hidden])').click()")
    await until("typeof current!=='undefined' && current?.id==='villa' && !redraw")
  }
  if (!run || run==='preview') {
    await send('Network.setCacheDisabled',{cacheDisabled:false})
    await open('blender-preview.html')
    const ready='images.size>0 && [...images.values()].every(i=>i.naturalWidth) && !redraw'
    await until(ready)
    await capture('review')
    assert(await js(`cards.length===87 && images.size===1 && artLibrary.every(a=>a.art_version==='${version}')`))
    for(const [type,total] of Object.entries({all:87,'2x2':50,'4x4':25,landmarks:9,parliament:1,harbor:1,ships:1})){
      assert.equal(await js(`document.querySelector('[data-group="${type}"]').click(); cards.filter(c=>!c.hidden).length`),total)
      await until(ready)
    }
    await js("byId('play').click()")
    await until('frame>=5')
    const angle=await js("byId('play').click();frame")
    await delay(180)
    assert.equal(await js('frame'),angle)
    assert.equal(await js("byId('next').click();frame"),angle+1)
    await js("byId('prev').click();byId('angle').value=24; byId('angle').dispatchEvent(new Event('input')); byId('night').click(); byId('grid').click()")
    await until(ready)
    assert(await js("grid && night && frame===24 && byId('degrees').textContent.includes('90°')"))
    await capture('ship-preview')
    await js("byId('grid').click();byId('play').click()")
    await until('frame===48 && !timer')
    await until(ready)
    await js("byId('night').click(); byId('tabs').firstElementChild.click();byId('filter').value='nha doi';filter()")
    assert.equal(await js('cards.filter(c=>!c.hidden).length'),5)
    await js("byId('tabs').firstElementChild.click(); cards[78].click();byId('compare').click()")
    await until(ready)
    await capture('compare')
    await js("byId('night').click();byId('city').click()")
    await until(ready)
    assert(await js("city && town.length===87 && new Set(town.map(t=>t.m.id)).size===87 && !compare"))
    await capture('district-night')
    await js("byId('night').click()")
    await until(ready)
    await capture('district')
    await js("byId('plus').click();byId('minus').click();byId('fit').click();cards[12].click()")
    await size(390,844)
    await until(ready)
    await capture('mobile')
    assert(await js('document.body.scrollWidth<=innerWidth'))
    await js("byId('compare').click()")
    await until(ready)
    await capture('mobile-compare')
    await size(1440,940)
    await js("byId('night').click()")
    for(let i=0;i<87;i++){
      await js(`cards[${i}].click()`)
      await until(ready)
      assert.equal(await js("current.id"),library[i].id)
    }
    await open('catalog.html')
    assert(await js('[...houseModels[2],...houseModels[4]].filter(m=>m.lights).length===75 && categories["Đèn nhà"].length===75 && categories["Thương cảng"].length===8'))
    const catalog=await js("allItems.map(m=>m.file)")
    for(const a of library)for(const file of a.webp)assert(catalog.includes(file),file)
    console.log("All 87 comparisons, 178 sprites, mobile and catalog OK")
  }
  if (!run || run==='game') {
    const source=['data/world.js','data/landmarks.js','data/architecture.js','data/houses.js']
      .map(path=>readFileSync(path,'utf8')).join('\n')
    for (const enabled of [false,true]){
      const data=vm.runInNewContext(source.replace('const useBlenderHouses = true','const useBlenderHouses = '+enabled)
        +'\n;JSON.stringify({landmarks,houseModels,wharfFiles,shipLightFiles,houseAtlas,glassFile})')
      const bundle=JSON.parse(data)
      for (const a of library){
        const src=enabled?a.webp:legacy.find(v=>v.id===a.id).original
        if(a.n){
          const item=bundle.houseModels[a.n][a.index]
          assert.equal(item.name,a.label)
          assert.deepEqual(item.frame,enabled?a.frame:config.find(c=>c.id===a.id).frame)
          assert.equal(item.file,src[0])
          assert.equal(item.lights,enabled?src[1]:undefined)
        } else if(a.placement){
          const item=bundle.landmarks[a.index]
          assert.deepEqual(item.placement,a.placement)
          assert.deepEqual([item.day,item.lights],src)
          assert.deepEqual(item.bounds,enabled?a.bounds:config[a.index].bounds)
        } else {
          assert.deepEqual(a.kind==='ships'?[...bundle.wharfFiles.slice(2),...bundle.shipLightFiles]:bundle.wharfFiles.slice(0,2),src)
        }
      }
      console.log(enabled?'Production paths OK':'Legacy paths OK')
    }
    await send('Network.setCacheDisabled',{cacheDisabled:true})
    await open('index.html')
    await until('atlasReady && terrainReady && document.documentElement.dataset.renderer')
    const start=await js(`({renderer:document.documentElement.dataset.renderer,
      ready:Math.round(performance.now()),size:[sheet.width,sheet.height],
      resources:performance.getEntriesByType('resource').filter(e=>e.name.includes('/houses')).map(e=>[e.name,e.transferSize])})`)
    console.log(start)
    assert.equal(start.renderer,'PixiJS WebGL')
    assert.equal(start.resources.filter(([u])=>/\/(2x2|4x4|lights)\//.test(u)).length,0)
    assert.deepEqual(start.size,[2240,3240])
    for (const row of config.filter(a=>a.size)) {
      const n=row.size,idx=row.index
      const plan=await js(`(()=>{
        const p=plan(${n},${idx})
        return [p.blocks.map(b=>[b.a,b.b,b.w,b.h,b.k]),p.pools]
      })()`)
      assert.deepEqual(plan,[row.blocks,row.pools])
    }
    await capture('island')
    await js('if(showing)showcase();normalView();draw()')
    await js('selectLot(plots[7]);action.click()')
    await capture('menu')
    await js('selectLot(null)')
    const checkMenu=async (lot,m,n)=>{
      const label=await js(`(()=>{
        const l=plots[${lot-1}]
        X=l.b-l.a;Y=-(l.a+l.b+l.span)*.53
        draw();selectLot(plots[${lot-1}]);action.click()
        const b=Array.from(choices.children).find(b=>b.textContent===houseModels[${n}][${m}].name)
        if (!b) throw Error('Missing choice '+info.textContent)
        const canvas=b.firstElementChild
        if(!canvas.getContext('2d').getImageData(0,0,300,250).data.some((v,i)=>i%4===3&&v))throw Error('Empty menu')
        const title=b.textContent
        b.click()
        return [title,rank[${lot}],jobs.has(jobKey(${lot}))]
      })()`)
      assert(label[2])
      console.log(label)
    }
    await checkMenu(8,0,2)
    await checkMenu(9,0,2)
    await until('!jobs.size',23)
    const inspect=async (lot,key,levelsCount,shot=false)=>{
      const result=await js(`(()=>{
        const l=plots[${lot-1}]
        X=l.b-l.a;Y=-(l.a+l.b+l.span)*.53;draw()
        const hit=hitHome(l.a-l.b,(l.a+l.b+l.span)*.53)
        selectLot(l);enterBtn.click()
        return [hit?.id,plan(l.n,homes[l.id]).count]
      })()`)
      assert.deepEqual(result,[lot,levelsCount])
      await until('visit && !flight && !streamPanel.hidden && hdImage.naturalWidth>0')
      if (shot) await capture('wall-'+key)
      await js("document.getElementById('inspectHouse').click()")
      await until('!flight && !visit.wall')
      assert(await js('hdImage.src.endsWith(houseModels[openLot.n][homes[openLot.id]].file) && s>1 && (!gpu || !!hdTex)'))
      await capture('game-'+key)
      if (shot) {
        await js('nextSun();nextSun()')
        await until('glass.naturalWidth && hdLights?.naturalWidth')
        await capture('night-'+key)
        await js('nextSun();nextSun()')
      }
      await js('levels.children[1].click()')
      await until('!flight && level==='+levelsCount)
      if (shot) await capture('interior-'+key)
      await js('levels.children[0].click()')
      await until('!flight && level===0')
      await js('leaveVisit()')
      await until('!flight && !visit')
    }
    const finish=()=>js('for(const j of jobs.values())j.start-=duration;construction();draw()')
    await inspect(8,'cottage',1)
    await checkMenu(8,1,2)
    await checkMenu(9,2,2)
    await finish()
    await inspect(8,'town',2)
    await inspect(9,'brick',2)
    await checkMenu(8,0,4)
    await finish()
    await inspect(8,'villa',2,true)
    await checkMenu(8,3,4)
    await finish()
    await inspect(8,'mansion',2)
    await checkMenu(8,3,4)
    await finish()
    assert(await js('rank[8]===5 && plots[7].span===133 && homes[8]===3'))
    assert(await js('!!gpu && !gpu.hdSprite'))
    console.log('PixiJS through Tier 5 OK')
    await js('softwareMode();draw()')
    await inspect(8,'tier5-canvas',2)
    console.log('Canvas2D OK')
    // Read all model indices in the original save schema, in the temporary profile.
    const homes={},rank={}
    for (const [i,a] of config.filter(a=>a.size).entries()){
      homes[i+1]=a.index
      rank[i+1]=a.size===4 ? 3+i%3 : Math.max(...a.blocks.map(b=>b[4]))>1?2:1
    }
    await js(`localStorage.setItem(key, '${JSON.stringify(homes)}');localStorage.setItem(key+'.tier', '${JSON.stringify(rank)}')`)
    await open('index.html')
    await until('atlasReady && terrainReady && !showing && painted.length===75')
    const actual=await js("plots.slice(0,75).map(l=>[l.n,homes[l.id],houseModels[l.n][homes[l.id]].name,rank[l.id]])")
    assert.deepEqual(actual,config.filter(a=>a.size).map((a,i)=>[a.size,a.index,a.label,rank[i+1]]))
    await capture('old-save')
    await js('normalView();draw()')
    await inspect(67,'heritage',library.filter(a=>a.n)[66].floors,true)
    await inspect(48,'contemporary',library.filter(a=>a.n)[47].floors)
    assert.deepEqual(await js("[JSON.parse(localStorage.getItem(key)),JSON.parse(localStorage.getItem(key+'.tier'))]"),[homes,rank])
    console.log('Old save roundtrip OK')
  }
  assert.deepEqual(problems,[])
  writeFileSync(reports+'test-'+(run||'all')+'.json',JSON.stringify({art_version:version,passed:true,at:new Date(),errors:problems}))
  console.log('No JS exceptions, console warnings or HTTP errors')
  await send('Browser.close')
} finally {
  client?.close()
  if (!chrome.killed) chrome.kill()
}
