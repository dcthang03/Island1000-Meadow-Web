// Offline regression suite. No browser profile or real saves.
import {readFileSync,writeFileSync} from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
const code=['data/settings.js','data/modular.js','js/homes/plots.js'].map(path=>readFileSync(path,'utf8')).join('\n')
const old='Island1000.meadow100.v1', key='Island1000.meadow100.modular.v1'
const records=JSON.parse(readFileSync('blender/config/production.json')).filter(r=>r.size===2||r.size===4)
const houses={},ranks={}
for (const [i,r] of records.entries()) {
  houses[i+1]=r.index
  ranks[i+1]=r.size===4?3+i%3:1+i%2
}
const seed={[old]:JSON.stringify(houses),[old+'.tier']:JSON.stringify(ranks),[old+'.work']:'[]','meadow100.social.v1':'{"mine-1-mail":[{"text":"Meadow"}]}'}
const files={...seed}
let writes=0
function boot(extra='',quota=false) {
  const localStorage={
    getItem:k=>files[k]??null,
    setItem(k,v) {
      if(quota) throw Error('quota')
      assert([key,key+'.backup'].includes(k))
      files[k]=v
      writes++
    }
  }
  return JSON.parse(vm.runInNewContext(code+'\n'+extra+'\nJSON.stringify({state,storageNotice})',{localStorage,hint:{}}))
}
const data=boot().state
assert.equal(writes,2)
assert.equal(Object.keys(data.lots).length,75)
const counts={}
for (const [i,r] of records.entries()) {
  const h=data.lots[i+1]
  assert(r.name.endsWith('-'+h.style))
  const heights=r.blocks.map(b=>b[4])
  if(Math.max(...heights)===1) assert.equal(h.core,'A1')
  if(heights.every(n=>n===2)) assert.equal(h.core,'B1')
  if(Math.max(...heights)>2) assert(data.migration[i+1].approx)
  counts[h.variant]=(counts[h.variant]||0)+1
}
assert.deepEqual(boot().state,data)
assert.equal(writes,2)
const bad=structuredClone(data)
bad.lots[1].modules.push('wrong')
bad.work[2]={target:bad.lots[1],start:Date.now()}
files[key]=JSON.stringify(bad)
const restored=boot().state
assert(!restored.lots[1] && !restored.work[2] && restored.preserved['lot-1'])
files[key]='{"version":100}'
assert(boot('saveIsland()').storageNotice)
assert.equal(files[key],'{"version":100}')
delete files[key]
delete files[key+'.backup']
const tmp=boot('',true)
assert(tmp.storageNotice && Object.keys(tmp.state.lots).length===75)
assert.deepEqual(files,seed)
console.log(counts)
writeFileSync('blender/reports/modular/storage.json',JSON.stringify({records:records.length,counts,
  approximate:Object.values(data.migration).filter(r=>r.approx).length,
  secondLoadWrites:0,invalidCombinationRejected:true,unknownVersionPreserved:true,quotaFailureHandled:true},null,2))
