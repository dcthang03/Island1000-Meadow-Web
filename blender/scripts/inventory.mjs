// Read the game's actual lot plans without a DOM or player save.
import fs from 'node:fs'
import vm from 'node:vm'
import {createHash} from 'node:crypto'
const read = p=>fs.readFileSync(p,'utf8')
const hash = p=>createHash('sha256').update(fs.readFileSync(p)).digest('hex')
if(fs.existsSync('blender/config/approved.json') || fs.existsSync('blender/config/production.json')){
  throw Error('Initial inventory already locked. Use render.bat status or verify.py.')
}
const core = ['data/world.js','data/landmarks.js','data/houses.js','js/homes/exterior.js','js/homes/interior.js'].map(read).join('\n').replace('const useBlenderHouses = true','const useBlenderHouses = false')
const {lots,places} = vm.runInNewContext(core+`
const designsPerStyle={2:10,4:5}
let c, seed
const lots=[]
for(const n of [2,4])houseModels[n].forEach((m,i)=>{
 const p=plan(n,i)
 lots.push({size:n,index:i,label:m.name,name:m.file.split('/').pop().slice(0,-5),
    frame:m.frame,blocks:p.blocks.map(b=>[b.a,b.b,b.w,b.h,b.k]),
    porches:p.porches,trees:p.trees,pools:p.pools})
})
;({lots,places:landmarks})
`,{Image:class {},rect(){},box(){},tree(){},document:{getElementById(){},createElement(){return {getContext(){return {}}}}}})
const approved=JSON.parse(read('blender/config/houses.json'))
const lock={}
for(const l of lots){
 const group=l.size+'x'+l.size, pilot=approved.find(a=>a.name===l.name)
 l.id=pilot?.id || l.name
 l.seed=pilot?.seed || (100000+l.size*1000+l.index)
 l.kind=group
 l.phase=pilot?'A':l.size===2?'F':'G'
 if(!pilot) continue
 const rel=group+'/'+l.name+'.blend'
 for(const path of ['blender/models/'+rel,'blender/renders/hd/'+l.id+'.png','blender/renders/lights/'+l.id+'.png',
   'assets/models/houses-blender/'+group+'/'+l.name+'.webp','assets/models/houses-blender/lights/'+l.name+'.webp']){
   lock[path]=hash(path)
 }
 fs.mkdirSync('blender/models/houses/'+group,{recursive:true})
 fs.copyFileSync('blender/models/'+rel,'blender/models/houses/'+rel)
}
const list=places.map((l,i)=>({id:l.day.split('/').pop().slice(0,-5),index:i,kind:i?'landmarks':'parliament',
  phase:i?'C':'B',seed:150000+i,label:l.name,placement:l.placement,bounds:l.bounds}))
list.push({id:'quay',label:'Thương cảng Meadow',kind:'harbor',phase:'D',seed:160000},
 {id:'steamship',label:'Tàu hơi nước Meadow',kind:'ships',phase:'E',seed:170000})
function bytes(dir){
 return fs.readdirSync(dir,{withFileTypes:true}).reduce((s,e)=>s+(e.isDirectory()?bytes(dir+'/'+e.name):fs.statSync(dir+'/'+e.name).size),0)
}
const size=Object.fromEntries(['assets','js','css','data','vendor','index.html','catalog.html','blender-preview.html'].map(d=>[d,d.includes('.')?fs.statSync(d).size:bytes(d)]))
for(const [f,data] of [['production',list.concat(lots)],['approved',{lock,size}]]){
 fs.writeFileSync('blender/config/'+f+'.json',JSON.stringify(data,null,2),{flag:'wx'})
}
console.log(size,list.length,lots.length)
