// Run from the project root with Node 22+ and a local server on port 8000.
import {spawn} from 'node:child_process'
import {mkdirSync,mkdtempSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {tmpdir} from 'node:os'
import {setTimeout as delay} from 'node:timers/promises'
import assert from 'node:assert/strict'

const output='blender/studies/proportions/checks/'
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
  const queue=new Map()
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
    await send('Page.navigate',{url:'http://127.0.0.1:8000/'+file})
    await delay(280)
    await until('document.readyState==="complete"')
  }
  async function capture(name) {
    await delay(350)
    const {data}=await send('Page.captureScreenshot',{format:'webp',quality:96})
    writeFileSync(output+name+'.webp',Buffer.from(data,'base64'))
    console.log(name)
  }
  await size(1440,940)
  const run=process.argv[2]

  if (run==='map') {
    // Isolated profile. Suppress only the model on lot 16 when exporting its backdrop.
    await open('index.html')
    await until('gpu && showing && terrainReady && atlasReady && props[0].naturalWidth && atlasDay.filter(o=>o?.naturalWidth).length===10')
    const checks=await js(`(async()=>{
      const texImage=new Image()
      texImage.src='blender/studies/proportions/images/map.webp'
      await texImage.decode()
      const app=new PIXI.Application()
      await app.init({preference:'webgl',width:240,height:240,backgroundAlpha:0,resolution:1,
        autoStart:false,antialias:false,sharedTicker:false})
      const gl=app.renderer.gl, src=PIXI.Texture.from(texImage).source
      const luminance=(p,i)=>.2126*p[i]+.7152*p[i+1]+.0722*p[i+2]
      const sample=(sprite,x,y)=>{
        sprite.position.set(x,y)
        app.render()
        const pixels=new Uint8Array(240*240*4)
        gl.readPixels(0,0,240,240,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
        return pixels
      }
      const results={}
      for(const [index,id] of ['cottage','town','villa'].entries()){
        results[id]={}
        const w=index===2?448:224,h=index===2?392:256
        for(const [view,factor] of [['island',1418/5180],['district',792/930]]){
          const records=[]
          for(let j=0;j<3;j++){
            const sprite=new PIXI.Sprite(new PIXI.Texture({source:src,frame:new PIXI.Rectangle(j*448,index*256,w,h)}))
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
            records.push({version:'ABC'[j],samples:errors.length,mean:mean(errors),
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
    writeFileSync(output+'motion.json',JSON.stringify(checks,null,2))
    await js(`softwareMode()
      window.realModel=model
      model=(a,b,...rest)=>{
        const l=plots[15]
        if(a!==l.a||b!==l.b)realModel(a,b,...rest)
      }
      monumentNames=()=>{}
      showSites=false`)
    const framing={}
    for(const [idx,id] of ['cottage','town','villa'].entries()){
      framing[id]={}
      for(const view of ['island','district']){
        const data=await js(`(()=>{
          homes[16]=${idx===1?1:0}
          rank[16]=${[1,2,4][idx]}
          overview=${view==='island'?'true':"'district'"}
          constrain()
          draw()
          const l=plots[15]
          if (overview==='district') {
            X=-(l.a-l.b)*s
            Y=-(l.a+l.b+l.d)*.53*s
            draw()
          }
          const img=document.createElement('canvas')
          img.width=ground.width
          img.height=ground.height
          const g=img.getContext('2d')
          g.drawImage(ground,0,0)
          g.drawImage(houses,0,0)
          const transform=ground.getContext('2d').getTransform()
          const p=transform.transformPoint(new DOMPoint(l.a-l.b,(l.a+l.b)*.53))
          return {src:img.toDataURL('image/webp',.95).split(',')[1],x:p.x,y:p.y,s,span:l.span}
        })()`)
        const {src,...spec}=data
        framing[id][view]=spec
        writeFileSync(output+'../images/'+id+'-'+view+'.webp',Buffer.from(src,'base64'))
      }
    }
    writeFileSync(output+'../framing.js','const framing = '+JSON.stringify(framing,null,2)+';\n')
    console.log(framing)
  }
  if(run==='compare'){
    await open('blender/studies/proportions/')
    const ready='images.size && [...images.values()].every(im=>im.naturalWidth) && !scheduled'
    const choose=async (attr,id)=>{
      await js(`document.querySelector('button[data-${attr}="${id}"]').click()`)
      await until(ready)
    }
    await until(ready)
    await size(1600,940)
    for(const id of ['cottage','town','villa']){
      await choose('home',id)
      assert.equal(await js('document.querySelectorAll("article canvas").length'),3)
      for(const view of ['hd','island','district']){
        await choose('view',view)
        const distinct=await js('new Set(panels.map(p=>p.canvas.toDataURL())).size')
        assert.equal(distinct,3)
        if(view==='hd'||id==='town')await capture(id+'-'+view)
      }
      for(const [i,feature] of ['porch','window','fascia','rail'].entries()){
        await choose('focus',i)
        assert.equal(await js('focus'),i)
        if(i===0||id==='town'&&i===3||id==='cottage'&&i===1)await capture(id+'-'+feature)
      }
      await js("$('fit').click()")
    }
    await js("$('plus').click();$('motion').click()")
    await delay(500)
    assert(await js('running && zoom===1.25'))
    await js("$('motion').click();$('minus').click();$('geometry').open=true")
    await until(ready)
    assert(await js('zoom===1&&!running&&$("measures").rows.length===11'))
    await js("$('native').click()")
    await until(ready)
    assert(await js("zoom>1 && !running"))
    await js("$('fit').click()")
    for(const width of [1280,1024,901,820,768,360]){
      await size(width,810)
      await delay(100)
      assert(await js('document.documentElement.scrollWidth<=innerWidth'),String(width))
    }
    await size(390,844)
    await choose('home','town')
    await capture('mobile')
    assert(await js('document.documentElement.scrollWidth<=innerWidth'))
    await choose('focus',1)
    await capture('mobile-detail')
    await choose('view','island')
    assert(await js('document.documentElement.scrollWidth<=innerWidth'))
    assert(await js('!performance.getEntriesByType("resource").some(r=>r.name.endsWith(".blend"))'))
    console.log('All houses, 3 levels, details, motion and mobile width OK')
  }
  assert.deepEqual(problems,[])
  console.log('Chrome OK')
  await send('Browser.close')
} finally {
  client?.close()
  if (!chrome.killed) chrome.kill()
}
