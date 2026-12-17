// Offline 06 regression. All distances before projection are in world units.
import vm from 'node:vm'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const out='blender/reports/plots/'
const read=f=>JSON.parse(readFileSync(f,'utf8'))
const before=read(out+'before.json'), after=read(out+'after.json')
const files=['data/settings','data/modular','data/map','data/transit','data/streets-art','js/world/transit',
  'js/homes/plots','js/homes/exterior','js/homes/survey','js/world/gardens','js/world/meadow']
const source=files.map(f=>readFileSync(f+'.js','utf8')).join('\n')
const key='Island1000.meadow100.modular.v1', backup=key+'.before-plots-06', social='meadow100.social.v1'
const store={}, writes=[]
function boot(fail=false) {
  const localStorage={getItem:k=>store[k]??null,setItem(k,v){
    if(fail)throw Error('quota')
    assert([key,backup].includes(k))
    store[k]=v
    writes.push(k)
  }}
  return vm.runInNewContext(source+`
    plots=sites.map((_,i)=>plotAt(i+1))
    ;({state,saveBlocked,plans,plot,modular,sites,streets,originalStreets,transit,publicGreens,housingRows,
       streetSetback,approaches,plotAt,parcelAt,projectHome,frameBox,lotPlants,clearStop,gardenReservations,
       surveyShape,residence,units})
  `,{localStorage,Image:class {},document:{createElement:()=>({style:{}})},poles:[],makeMeadowKit:()=>({}),glowLayer:{after(){}}})
}

const {plans,plot,modular,sites,streets,originalStreets,transit,publicGreens,housingRows,
  streetSetback,approaches,plotAt,parcelAt,projectHome,frameBox,lotPlants,clearStop,gardenReservations,
  surveyShape,residence,units}=boot()
const compare=(a,b)=>assert.deepEqual(JSON.parse(JSON.stringify(a)),JSON.parse(JSON.stringify(b)))
const near=(a,b)=>assert(Math.abs(a-b)<1e-7,a+' vs '+b)
const W=plot.sideUnits
const art=read('blender/config/architectural_realism_v1.json')
const compiled=read('blender/config/modular_houses.json')
compare(compiled.plot,plot)
near(art.camera.mPerUnit,1/units)
compare([sites.length,units,plot.cellsPerSide,plot.cellMeters,plot.cellUnits,W,plot.halfUnits,W/units,plot.areaMeters2],
        [100,4,5,4.5,18,90,45,22.5,506.25])
compare(originalStreets,before.streets)
compare(sites,after.sites)
compare(streets,after.streets)
for(const k of ['vehicles','speed','stops','routes','camera','frame','atlas','styles'])compare(before[k],after[k])
for(const k of ['street','bounds','station']){
  for(const name of ['size','zoom','phase','X','Y']) compare(before.views[k][name],after.views[k][name])
  before.views[k].oneMeter.forEach((n,i)=>near(n,after.views[k].oneMeter[i]))
  near(before.views[k].widthPx,after.views[k].widthPx)
}
near(before.views.fit.lotPx,after.views.fit.lotPx)
near(after.views.fit.widthPx/before.views.fit.widthPx,1.5)
const stats={lots:sites.length,rows:housingRows.length,shared:0,parks:publicGreens.length,
  models:0,expansions:0,entrances:0,unchangedTrees:0,relocated:0,areas:{},vehicles:{},
  closures:before.streets.filter(e=>!streets.some(s=>String(s)===String(e)))}
const overlap=([x,y,w,h],[a,b,u,v])=>x<a+u && a<x+w && y<b+v && b<y+h
const yards=sites.map(([x,y])=>[x,y,W,W])
const strips=streets.map(([x,y,a,b])=>[x-12,y-12,a-x+24,b-y+24])
const shelters=[...transit.stops.values()].map(({x,y,e})=>{
  const a=x-e.v*13.3,b=y+e.u*13.3
  return e.u?[a-11,b-2.5,22,5]:[a-2.5,b-11,5,22]
})
for(const [i,rect] of yards.entries()){
  assert(!yards.slice(0,i).some(r=>overlap(r,rect)))
  for(const r of [...strips,...publicGreens,...shelters])assert(!overlap(r,rect),i+1+' overlaps '+r)
  const [x,y]=rect, road=y+W+streetSetback
  near(y+W,before.sites[i][1]+before.side)
  if(i && before.sites[i-1][1]===before.sites[i][1])assert(x>yards[i-1][0])
  for(let j=0;j<=W;j+=.5)assert(streets.some(([a,b,c,d])=>b===road && b===d && a<=x+j && x+j<=c))
  for(const v of [.01,W/2,W-.01])for(const q of [.01,W/2,W-.01])assert.equal(parcelAt(x+v,y+q)?.id,i+1)
  if(i && x===yards[i-1][0]+W && y===yards[i-1][1]){
    stats.shared++
    assert.equal(parcelAt(x-.001,y+1).id,i)
    assert.equal(parcelAt(x,y+1).id,i+1)
    assert.equal(parcelAt(x+.001,y+1).id,i+1)
  }
  for(const frame of Object.values(modular.frames)){
    const p=plans[frame.code], base=plans[p.core]
    const home=plan=>plotAt(i+1,residence(plan.id,frame.style))
    const l=home(p),core=home(base)
    const {w,d}=surveyShape(p)
    const area=p.floors[0].parts.reduce((s,[,,w,d])=>s+w*d,0)
    const orig=before.plans.find(a=>a[0]===p.id)
    compare(p.floors[0].parts,orig[2])
    compare(p.anchor,compiled.plans[p.id].anchor)
    near(area,p.floors[0].area)
    near(p.total,orig[3])
    stats.areas[p.id]={w,d,area,widthPercent:+(100*w/plot.sideMeters).toFixed(2),areaPercent:+(100*area/plot.areaMeters2).toFixed(2)}
    compare(projectHome(core),projectHome(l))
    compare(projectHome(core,base.entries[0],base.front),projectHome(l,p.entries[0],p.front))
    compare(frameBox(core),frameBox(l))
    if(p.id==='B3') {
      assert.equal(p.entries.length,2)
      near((l.a-x)/units,2.25)
      near((x+W-l.a)/units-w,2.25)
    }
    if(p.core==='C1'){
      near(p.floors[1].area,42)
      near(p.floors[0].z,0)
      near(p.floors[1].z,3.25)
    }
    const paths=approaches(l)
    compare(paths[0],approaches(core)[0])
    for(const path of paths) {
      assert(path.gate>=x+5 && path.gate<=x+W-5)
      for(const tile of path.tiles){
        assert(tile[2]>0 && tile[3]>0)
        assert(!shelters.some(r=>overlap(tile,r)))
      }
      near(path.tiles[2][1]+path.tiles[2][3],road-12)
      stats.entrances++
    }
    if(paths.length>1) assert(paths[1].gate-paths[0].gate>=8)
    const ob=gardenReservations(l)
    for(const [a,b,u,v] of ob) {
      assert(a>=x && b>=y && a+u<=x+W)
      assert(b+v<=y+W || paths.some(path=>String(path.tiles[2])===String([a,b,u,v])))
    }
    const plants=lotPlants(l)
    const conflict=t=>ob.some(r=>overlap(r,[t.x-t.r,t.y-t.r,t.r*2,t.r*2]))
    for(const t of plants){
      assert(!conflict(t))
      assert(clearStop(t.x-t.y,(t.x+t.y)*modular.camera.ground))
      assert(t.x>=x+t.r && t.x<=x+W-t.r && t.y>=y+t.r && t.y<=y+W-t.r)
    }
    if(p.extra){
      stats.expansions++
      for(const t of lotPlants(core)){
        const same=plants.find(a=>a.i===t.i && a.x===t.x && a.y===t.y && a.k===t.k && a.name===t.name)
        if(same)stats.unchangedTrees++
        else {
          assert(conflict(t),'unnecessary move '+p.id+' '+t.i)
          assert(plants.some(a=>a.i===t.i && a.k===t.k && a.name===t.name),'plant lost on '+l.id+' '+p.id+' '+t.i)
          stats.relocated++
        }
      }
    }
    stats.models++
  }
}
assert.equal(stats.models,4500)
assert.equal(stats.expansions,3000)
assert.equal(stats.areas.A1.widthPercent,40)
assert.equal(stats.areas.B1.areaPercent,12.44)
assert.equal(stats.areas.B3.widthPercent,80)
compare(stats.areas.C3,{w:10,d:13,area:94,widthPercent:44.44,areaPercent:18.57})
// Check full swept rectangles at the simulated angle and at the nearest exported heading.
const manifests=read('blender/streets-manifest.json')
const checked=read('blender/reports/streets/models.json')
for(const [id,v] of Object.entries(after.vehicles)){
  for(const [k,n] of Object.entries(manifests[id].vehicle))compare(v[k],n)
  assert(Math.abs(checked.models[id].wheelbase-v.wheelbase)<1e-4 && v.door[1]>0)
  stats.vehicles[id]={length:v.length/units,width:v.width/units,wheelbase:v.wheelbase/units,speed:after.speed/units}
}
let swept=0
for(const route of transit.routes) {
  const v=route.vehicle,step=2*Math.PI/v.headings
  const around=route.edges.map(e=>[e,[...yards,...shelters].filter(r=>overlap(r,[
    Math.min(e.a.x,e.b.x)-55,Math.min(e.a.y,e.b.y)-55,Math.abs(e.a.x-e.b.x)+110,Math.abs(e.a.y-e.b.y)+110]))])
  const obstacles=new Map(around)
  for(let d=0;d<route.length;d+=.25){
    const p=transit.at(route,d),q=Math.round(Math.atan2(p.v,p.u)/step)*step
    for(const [a,b] of [[p.u,p.v],[Math.cos(q),Math.sin(q)]]) {
      for(const [x,y,w,h] of obstacles.get(p.e)){
        const dx=x+w/2-p.x,dy=y+h/2-p.y
        if(Math.abs(dx)>w/2+15 || Math.abs(dy)>h/2+15)continue
        assert([[1,0],[0,1],[a,b],[-b,a]].some(([u,t])=>
          Math.abs(dx*u+dy*t)>(Math.abs(u)*w+Math.abs(t)*h+Math.abs(u*a+t*b)*v.length+Math.abs(t*a-u*b)*v.width)/2),
          route.id+' overlap '+[p.x,p.y,x,y])
      }
      swept++
    }
  }
}
stats.swept=swept
// Load every 05.1 frame plus a pending expansion and verify idempotence and quota handling.
const saved={version:1,lots:{},work:{},preserved:{custom:'intact'},migration:{}}
const legacy=(code,style)=>({...residence(code,style),anchor:before.plans.find(a=>a[0]===code)[1]})
for(const [i,f] of Object.values(modular.frames).entries())saved.lots[i+1]=legacy(f.code,f.style)
saved.lots[100]=legacy('B1','dao')
saved.work[100]={target:legacy('B3','dao'),start:Date.now()}
const raw=JSON.stringify(saved)
store[key]=raw
store[social]='{"mine-100-wall":[{"text":"TEST"}]}'
assert(boot(true).saveBlocked)
assert.equal(store[key],raw)
const loaded=boot().state
compare(writes,[backup,key])
assert.equal(store[backup],raw)
assert.equal(store[social],'{"mine-100-wall":[{"text":"TEST"}]}')
for(const [i,h] of Object.entries(saved.lots))compare(loaded.lots[i],residence(h.variant,h.style))
compare(loaded.work[100],{start:saved.work[100].start,target:residence('B3','dao')})
compare(loaded.preserved,saved.preserved)
compare(boot().state,loaded)
assert.equal(writes.length,2)
stats.migration={lots:Object.keys(loaded.lots).length,work:1,repeatedWrites:0,backup:true,quota:true}
writeFileSync(out+'geometry.json',JSON.stringify(stats,null,2)+'\n')
console.log(stats)
