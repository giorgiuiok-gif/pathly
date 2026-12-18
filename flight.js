// Procedural paper aircraft. Project a folded mesh after yaw, pitch and roll.
(()=>{
 const canvas=document.querySelector('#plane'),ctx=canvas.getContext('2d')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const vertices=[[140,0,0],[-77,-93,-5],[-54,-4,0],[-98,0,54],[-54,4,0],[-77,93,-5]]
 const faces=[
  [0,2,3,['#0020af','#02239e','#00145d']],
  [0,3,4,['#0032de','#104afa','#0025bf']],
  [0,1,2,['#779eff','#266bff','#0538f2']],
  [0,4,5,['#052dd6','#0b4fff','#779dff']]
 ]
 const {cos,sin}=Math
 function draw(t){
  const roll=.73+.26*sin(t*1.6),pitch=.24+.19*cos(t*1.2),yaw=0
  const pts=vertices.map(([x,y,z])=>{
   const v=y*cos(roll)+z*sin(roll),w=z*cos(roll)-y*sin(roll)
   const u=x*cos(pitch)+w*sin(pitch),depth=w*cos(pitch)-x*sin(pitch)
   const s=590/(610+depth+34*cos(t*1.2))
   return [180+(u*cos(yaw)-v*sin(yaw))*s,165+(u*sin(yaw)+v*cos(yaw))*s]
  })
  ctx.setTransform(2,0,0,2,0,0)
  ctx.clearRect(0,0,360,330)
  ctx.lineJoin='round'
  for(const [i,j,k,colors] of faces){
   const a=pts[i],b=pts[j],c=pts[k]
   const g=ctx.createLinearGradient(...b,...c)
   g.addColorStop(0,colors[0]);g.addColorStop(.45+.2*sin(t*1.6),colors[1]);g.addColorStop(1,colors[2])
   ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.lineTo(...c);ctx.closePath()
   ctx.fillStyle=g;ctx.strokeStyle=g;ctx.lineWidth=11;ctx.stroke();ctx.fill()
   ctx.strokeStyle='#ffffff42';ctx.lineWidth=1.6;ctx.stroke()
  }
 }
 // Fly up the left margin and cross the open sky above the headline.
 const hero=document.querySelector('.hero'),stage=document.querySelector('.stage')
 const sky=document.createElement('div')
 sky.setAttribute('aria-hidden','true')
 sky.style.cssText='position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:2'
 const main=document.querySelector('main')
 main.style.position='relative'
 main.prepend(sky)
 sky.append(canvas)
 document.querySelector('.trail').style.display='none'
 canvas.style.cssText='position:absolute;left:0;top:0;transform-origin:0 0;filter:drop-shadow(4px 9px 6px #09247433);will-change:transform'
 const ns='http://www.w3.org/2000/svg'
 const svg=document.createElementNS(ns,'svg'),trail=document.createElementNS(ns,'path')
 svg.style.cssText='position:absolute;top:0;left:0;width:100%;overflow:visible'
 trail.setAttribute('fill','none')
 trail.setAttribute('stroke','#20345b')
 trail.setAttribute('stroke-linecap','round')
 svg.append(trail);sky.prepend(svg)
 let frame,shown=true,path,length,w,base,small,homeY
 function layout(){
  w=main.clientWidth
  small=innerWidth<=700
  hero.style.paddingTop=small?'60px':'76px'
  const y=stage.offsetTop
  const margin=(w-document.querySelector('#editor').offsetWidth)/2
  const x=small?margin+12:Math.max(margin/2, w/2-690)
  const home=small?y-39:y+94
  homeY=home
  base=small?Math.min(83,w*.2):Math.min(margin*1.16,340)
  canvas.style.width=base+'px'
  trail.setAttribute('stroke-width',small?'1.4':'2')
  trail.setAttribute('stroke-dasharray',small?'4 6':'8 10')
  path=document.createElementNS(ns,'path')
  const top=small?29:37
  const r=small?35:Math.min(140,w*.11)
  path.setAttribute('d',[
   'M',-base,home+base*.52,
   'C',0,home+base*.46,x*.68,home+base*.27,x,home,
   'C',small?4:x*1.39,home-base*.33,small?-12:x*.46,top,w*.24,top,
   'C',w*.36,top,w*.41,top+12,w*.56,top,
   'S',w-r,top-10,w-r*.63,top+30,
   'C',w-r*.26,top+70,w-r*1.32,top+r*.88,w-r*.74,top+r*1.05,
   'Q',w-r*.2,top+r*1.22,w+base,top
  ].join(' '))
  length=path.getTotalLength()
  refresh()
 }
 const start=performance.now()
 function tick(ms){
  const t=(ms-start)/1000
  const cycle=small?6.4:8.6
  const phase=reduced.matches ? .17 :((t/cycle+.13)%1)
  const distance=length*phase
  const point=d=>path.getPointAtLength(Math.max(0,Math.min(length,d)))
  const p=point(distance),next=point(distance+2),last=point(distance-2)
  const angle=Math.atan2(next.y-last.y,next.x-last.x)
  const height=homeY
  const near=Math.max(0,Math.min(1,(p.y-60)/(height-60)))
  const scale=(small?39:Math.min(88,base*.64))/base
  const size=scale+(1-scale)*near**(small?5:2)
  const width=size*base
  canvas.style.transform='translate('+p.x+'px,'+p.y+'px) rotate('+angle+'rad) scale('+size+') translate(-50%,-50%)'
  let d=''
  for(let i=0;i<32;i++){
   const q=point(distance-width*.21-i*(small?3:7))
   d+=(i?'L':'M')+q.x+' '+q.y
  }
  trail.setAttribute('d',d)
  draw(reduced.matches?0:t)
  if(shown&&!reduced.matches)frame=requestAnimationFrame(tick)
 }
 function refresh(){cancelAnimationFrame(frame);tick(performance.now())}
 new IntersectionObserver(([entry])=>{shown=entry.isIntersecting;refresh()}).observe(hero)
 reduced.addEventListener('change',refresh)
 window.addEventListener('resize',layout)
 layout()
 // Presentation only. The existing app owns all matching and CV data.
 const icons={
  'Orbit Studio':['#1047ff','<ellipse cx="24" cy="24" rx="12" ry="16" transform="rotate(36 24 24)"/><ellipse cx="24" cy="24" rx="21" ry="6" transform="rotate(-30 24 24)"/>'],
  'Canonical':['#ff3138','<path fill="white" d="M24 7A17 17 0 0 0 7 24H24V41A17 17 0 0 0 41 24H24Z"/>'],
  'Kite Data':['#11a542','<path stroke-width="6" stroke-linecap="round" d="M13 35V24M24 35V17M35 35V10"/>']
 }
 function logos(){
   for(const el of document.querySelectorAll('.logo:not([data-icon])')){
    el.dataset.icon='1'
    const icon=icons[el.nextElementSibling.querySelector('small').textContent.split(' · ')[0]]
    if(!icon)continue
    el.style.background=icon[0]
    el.innerHTML='<svg aria-hidden="true" width="80%" viewBox="0 0 48 48" fill="none" stroke="white" stroke-width="2.5">'+icon[1]+'</svg>'
   }
 }
 const observer=new MutationObserver(logos)
 for(const id of ['cards','body'])observer.observe(document.getElementById(id),{childList:true})
 logos()
 document.querySelector('#run').addEventListener('click',()=>{
  if(document.querySelector('#results').hidden||reduced.matches)return
  document.querySelector('.dart').animate([{transform:'translate(45%,-26%)',opacity:0},{transform:'translate(0,0)',opacity:1,offset:.65},{transform:'rotate(-5deg)'},{transform:'none'}],{duration:680})
 })
})()
