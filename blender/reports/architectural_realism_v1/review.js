const root = '../../renders/architectural_realism_v1/previews/'
let view = 'district', phase = 'morning'
function picker(id, choices, initial, onChange) {
  const parent = document.getElementById(id)
  for (const [key,label] of Object.entries(choices)) {
    const button = document.createElement('button')
    button.textContent = label
    button.setAttribute('aria-pressed',key===initial)
    button.onclick = () => {
      for (const sibling of parent.children) sibling.setAttribute('aria-pressed',sibling===button)
      onChange(key)
    }
    parent.append(button)
  }
}
function show() {
  for (const device of ['desktop','mobile']) {
    const link = document.getElementById(device)
    link.href = root + [device,view,phase].join('-') + '.webp'
    link.firstElementChild.src = link.href
  }
}
picker('views',{island:'Toàn đảo',district:'Khu dân cư',visit:'Ghé thăm HD'},view,key=>{view=key;show()})
picker('phases',{dawn:'Rạng sáng',morning:'Buổi sáng',afternoon:'Buổi chiều',night:'Ban đêm'},phase,key=>{phase=key;show()})
show()
for (const [file,label] of Object.entries({'berth-night':'Neo tại cảng',turn:'Quay đầu',outbound:'Ra khơi',return:'Trở về',moored:'Cập bến'})) {
  const shot = document.createElement('a')
  shot.href = root+file+'.webp'
  const img = new Image()
  img.alt = label
  img.src = shot.href
  const title = document.createElement('figcaption')
  title.textContent = label
  shot.append(img,title)
  document.querySelector('.strip').append(shot)
}
const cards = artLibrary.map((item,i)=>{
  const link = document.createElement('a')
  link.href = '../../../blender-preview.html?model='+encodeURIComponent(item.id)
  const stage = document.createElement('div'), tile = document.createElement('i')
  stage.className = 'art'
  tile.style.backgroundPosition = -(i%10)*156+'px '+(-Math.floor(i/10)*116)+'px'
  stage.append(tile)
  link.append(stage,item.label)
  document.querySelector('.collection').append(link)
  return link
})
picker('groups',{all:'Tất cả',parliament:'Quốc hội',landmarks:'Biểu tượng',harbor:'Thương cảng',ships:'Tàu hơi nước','2x2':'Nhà 2×2','4x4':'Nhà 4×4'},'all',key=>{
  cards.forEach((card,i)=>{card.hidden=key!=='all' && artLibrary[i].kind!==key})
})
