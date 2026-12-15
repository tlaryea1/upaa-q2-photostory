const menu=document.querySelector('#menu'), links=document.querySelector('#links')
function toggle(open){
 links.hidden=!open
 menu.setAttribute('aria-expanded',String(open))
}
menu.onclick=()=>toggle(links.hidden)
document.addEventListener('click',e=>{if(!menu.contains(e.target)) toggle(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!links.hidden){toggle(false);menu.focus()}})
const all=s=>Array.from(document.querySelectorAll(s))
const one=s=>document.querySelector(s)
const steps=all('article'), frames=steps.map(step=>{
 const image=step.querySelector('img').cloneNode(false)
 image.loading='eager'
 one('.stage').appendChild(image)
 return image
})
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
const cinematic=matchMedia('(prefers-reduced-motion:no-preference) and (min-height:480px)')
const hero=one('.hero img'),bar=one('#progress')
const values=all('.scenes figure'),letters=all('.key a'),cues=all('.cue'),beats=all('.beat')
const years=all('.rivalry li'),wheel=one('.trophy svg'),year=one('.trophy span')
const screenPanel=one('.screen')
const lenses=all('.lens'),timeline=one('.rivalry')
const clamp=n=>Math.max(0,Math.min(1,n))
function indexAt(nodes,line){
 let index=0
 nodes.forEach((el,i)=>{if(el.getBoundingClientRect().top<=line)index=i})
 return index
}
let pending=false,current=-1,activeValue=-1,activeYear=-1
function paint(){
 pending=false
 const h=innerHeight,y=scrollY
 const progress=clamp(y/Math.max(1,document.documentElement.scrollHeight-h))
 const value=indexAt(cinematic.matches?cues:values,h*.46)
 const i=indexAt(steps,h*.5),j=indexAt(years,h*.52)
 const rect=timeline.getBoundingClientRect()
 const turn=clamp((h*.5-rect.top)/rect.height)
 const panel=screenPanel.getBoundingClientRect()
 const positions=lenses.map(el=>el.getBoundingClientRect())
 screenPanel.classList.toggle('in-view',panel.top<h*.31 && panel.bottom>0)
 bar.style.transform='scaleX('+progress+')'
 hero.style.transform=reduced.matches?'none':'scale('+(1+.04*clamp(y/h))+')'
 wheel.style.transform=reduced.matches?'none':'rotate('+(turn*180)+'deg)'
 if(activeYear!==j){
   year.textContent=years[j].querySelector('h3').textContent
   years.forEach((node,k)=>node.classList.toggle('past',k<=j))
   activeYear=j
 }
 if(activeValue!==value){
   letters.forEach((link,k)=>{
     if(k===value)link.setAttribute('aria-current','step')
     else link.removeAttribute('aria-current')
     values[k].classList.toggle('show',k===value)
   })
   activeValue=value
 }
 if(current!==i){frames.forEach((f,k)=>f.classList.toggle('active',i===k));current=i}
 if(!reduced.matches)positions.forEach((box,k)=>{
   if(box.top>h+20||box.bottom< -20)return
   const p=clamp((h-box.top)/(h+box.height))
   lenses[k].style.setProperty('--zoom',1+.038*p)
   lenses[k].style.setProperty('--inset',12*clamp(box.top/h)+'%')
 })
}
function update(){if(!pending){pending=true;requestAnimationFrame(paint)}}
function configure(){
 document.body.classList.toggle('cinema',cinematic.matches)
 letters.forEach((link,k)=>{
   const target=link.hash.slice(1)
   const marker=cinematic.matches?cues[k]:beats[k]
   const other=cinematic.matches?beats[k]:cues[k]
   other.removeAttribute('id')
   marker.id=target
 })
 paint()
}
letters.forEach((link,k)=>link.addEventListener('click',e=>{
 if(!cinematic.matches||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
 e.preventDefault()
 cues[k].scrollIntoView({behavior:'instant',block:'start'})
 paint()
}))
document.body.classList.add('ready')
configure()
if('IntersectionObserver' in window){
 const observer=new IntersectionObserver(entries=>{
   for(const entry of entries)if(entry.isIntersecting){
     entry.target.classList.add('entered')
     observer.unobserve(entry.target)
   }
 },{rootMargin:'0px 0px -6%'})
 all('.intro h2,.spread h2,#saturdays h2,.profile h3,.team blockquote,.wall blockquote,.coda h2,footer h2').forEach(el=>observer.observe(el))
}
addEventListener('scroll',update,{passive:true})
addEventListener('resize',update)
addEventListener('load',update)
cinematic.addEventListener('change',configure)
reduced.addEventListener('change',update)

// Keep the editorial sequence and contact sheet independent.
const rollItems=all('.frame'), filters=all('[data-filter]')
const viewer=one('#viewer'), media=one('#media'), info=one('#info')
const external=one('#external'), arrows=one('.arrows'), titleNode=one('#viewer-title')
const galleryRoot='assets/gallery/full/'
const essay=all("figure:not([data-letter])")
let readingEssay=false
let selection=rollItems, position=0, startTouch=null
one('#roll').addEventListener('toggle',update)
filters.forEach(button=>button.addEventListener('click',()=>{
 const game=button.dataset.filter
 filters.forEach(f=>f.setAttribute('aria-pressed',String(f===button)))
 selection=rollItems.filter(item=>{
   item.hidden=game!=='all' && item.dataset.game!==game
   return !item.hidden
 })
 one('#result').textContent=selection.length+' photographs'
 update()
}))
function describe(text,detail){
 const credit=document.createElement('span')
 credit.textContent=detail
 info.replaceChildren(text,credit)
}
function displayPhoto(index){
 const pool=readingEssay?essay:selection
 position=(index+pool.length)%pool.length
 const item=pool[position], data=item.dataset
 arrows.hidden=false
 external.hidden=true
 titleNode.textContent=(readingEssay?'Photo essay':'The full roll')+'  /  '+(position+1)+' of '+pool.length
 const source=item.querySelector('img')
 const image=new Image()
 image.alt=source.alt
 image.src=source.src
 media.replaceChildren(image)
 if(readingEssay){
   const caption=item.querySelector('figcaption')
   describe(caption.firstChild.textContent.trim(),'Photograph by '+caption.querySelector('span').textContent)
   return
 }
 const by='Photograph by '+data.credit
 describe(data.caption,by+' · Preview')
 const large=new Image()
 large.alt=image.alt
 large.onload=()=>{
   if(media.firstChild!==image)return
   media.replaceChildren(large)
   describe(data.caption,by)
 }
 large.onerror=()=>{
   if(media.firstChild===image) describe(data.caption,by+' · Full size unavailable')
 }
 large.src=galleryRoot+data.file
}
// Only add enlargement controls where a native modal is available.
if(viewer.showModal) essay.forEach((figure,index)=>{
 const image=figure.querySelector('img')
 const open=document.createElement('button')
 open.type='button'
 open.className='enlarge'
 open.setAttribute('aria-label','Enlarge photograph. '+image.alt)
 open.setAttribute('aria-haspopup','dialog')
 image.replaceWith(open)
 open.appendChild(image)
 open.addEventListener('click',()=>{
   readingEssay=true
   displayPhoto(index)
   viewer.showModal()
 })
})
rollItems.forEach(item=>item.addEventListener('click',()=>{
 if(!viewer.showModal){window.open(galleryRoot+item.dataset.file,'_blank','noopener');return}
 readingEssay=false
 displayPhoto(selection.indexOf(item))
 viewer.showModal()
}))
all('[data-film]').forEach(link=>link.addEventListener('click',event=>{
 if(!viewer.showModal||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return
 const [,id,hash]=new URL(link.href).pathname.split('/')
 if(!id||!hash)return
 event.preventDefault()
 arrows.hidden=true
 external.hidden=false
 external.href=link.href
 titleNode.textContent=link.dataset.film
 describe('Film by Ethan Lachinski',link.hasAttribute('aria-describedby')?'Contains flashing lights':'Vimeo · Internet required')
 const player=document.createElement('iframe')
 player.title=link.dataset.film
 player.allow='autoplay; fullscreen; picture-in-picture'
 player.allowFullscreen=true
 player.src='https://player.vimeo.com/video/'+id+'?h='+hash+'&autoplay=1&dnt=1&title=0&byline=0&portrait=0'
 media.replaceChildren(player)
 viewer.showModal()
}))
one('.exit').onclick=()=>viewer.close()
viewer.addEventListener('close',()=>{if(viewer.open)return;media.replaceChildren();startTouch=null;readingEssay=false;update()})
arrows.children[0].onclick=()=>displayPhoto(position-1)
arrows.children[1].onclick=()=>displayPhoto(position+1)
viewer.addEventListener('keydown',event=>{
 if(arrows.hidden||!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return
 event.preventDefault()
 if(event.key==='Home')return displayPhoto(0)
 if(event.key==='End')return displayPhoto(-1)
 displayPhoto(position+(event.key==='ArrowRight'?1:-1))
})
media.addEventListener('touchstart',event=>{
 startTouch=event.touches.length===1&&!arrows.hidden?event.touches[0]:null
},{passive:true})
media.addEventListener('touchend',event=>{
 if(!startTouch)return
 const end=event.changedTouches[0],dx=end.clientX-startTouch.clientX,dy=end.clientY-startTouch.clientY
 startTouch=null
 if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5)displayPhoto(position+(dx<0?1:-1))
},{passive:true})
media.addEventListener('touchcancel',()=>{startTouch=null})

// Season margins. Keep all twelve scores in the markup for offline use.
const games=all('.game')
games.forEach((game,i)=>{
 game.addEventListener('click',()=>{
   games.forEach(other=>other.setAttribute('aria-pressed',String(other===game)))
   one('.readout').textContent=game.getAttribute('aria-label')
 })
 game.addEventListener('keydown',event=>{
   if(!['ArrowRight','ArrowLeft','Home','End'].includes(event.key))return
   event.preventDefault()
   const next=event.key==='Home'?0:event.key==='End'?games.length-1:
     (i+games.length+(event.key==='ArrowRight'?1:-1))%games.length
   games[next].focus()
   games[next].click()
 })
})
if('IntersectionObserver' in window){
 const reveal=new IntersectionObserver(entries=>{
   for(const entry of entries)if(entry.isIntersecting){
     entry.target.classList.add('visible')
     reveal.unobserve(entry.target)
   }
 },{threshold:.15})
 all('.bars,.final-score,.closing-mark,.numbers,.stands').forEach(el=>reveal.observe(el))
}

// Scroll through the cumulative scores, then register the drawing to the photograph.
function directStory(){
 const cover=one('.opening'),board=one('.final-score'),match=one('.match')
 const photo=match.querySelector('img'),trace=one('.tracing')
 const score=all('.result-line b'),label=one('.result-line span'),splits=all('.splits span')
 const captions=['Tied at seven at halftime.','Kent State took the lead with 1:12 left in the third quarter.','Kent State scored 28 points in the second half. The Wheel would stay in Kent.']
 const states=[[7,7,'Halftime'],[21,17,'After 3'],[35,20,'Final']]
 const motion=matchMedia('(prefers-reduced-motion:no-preference) and (min-height:660px) and (min-width:340px)')
 let last=-1,queued=false
 function progress(node,span){
   const rect=node.getBoundingClientRect()
   return clamp(-rect.top/(rect.height*span))
 }
 function render(){
   queued=false
   const on=motion.matches
   const intro=on?progress(cover,45/145):0
   const game=on?progress(board,.5):1
   const beat=game<.22?0:game<.57?1:2
   const turn=on?progress(match.parentElement,90/190):1
   const width=match.clientWidth,height=match.clientHeight
   const size=(getComputedStyle(photo).objectFit==='contain'?Math.min:Math.max)(width,1.5*height)
   trace.style.left=width/2+.045*size+'px'
   trace.style.top=height/2+.10*size/1.5+'px'
   trace.style.width=.61*size+'px'
   cover.style.setProperty('--edge',intro*3+'%')
   cover.style.setProperty('--lift',-intro*26+'px')
   if(beat!==last){
     const [home,away,period]=states[beat]
     score[0].textContent=home
     score[1].textContent=away
     label.textContent=period
     board.querySelector('p').textContent=captions[beat]
     splits.forEach((node,i)=>node.classList.toggle('now',i===beat))
     last=beat
   }
   match.style.setProperty('--size',.48+.52*clamp(turn/.55))
   match.style.setProperty('--spin',-56*(1-clamp(turn/.55))+'deg')
   match.style.setProperty('--ink',1-clamp((turn-.5)/.28))
   match.style.setProperty('--photo',clamp((turn-.28)/.42))
 }
 function schedule(){if(!queued){queued=true;requestAnimationFrame(render)}}
 function setup(){document.body.classList.toggle('directed',motion.matches);render()}
 motion.addEventListener('change',setup)
 addEventListener('resize',schedule)
 addEventListener('scroll',schedule,{passive:true})
 setup()
}
directStory()

// Use the existing chapter controls so sticker targets follow reduced-motion changes.
all('.stickers a').forEach((sticker,i)=>sticker.addEventListener('click',event=>{
 if(event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return
 event.preventDefault()
 letters[i].click()
 letters[i].focus({preventScroll:true})
}))

// Links to #roll open the full gallery before scrolling to it.
function openRoll(){const roll=document.getElementById('roll');if(roll)roll.open=true}
document.querySelectorAll('a[href="#roll"]').forEach(link=>link.addEventListener('click',openRoll))
if(location.hash==='#roll')openRoll()
