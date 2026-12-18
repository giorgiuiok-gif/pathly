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
  const roll=.73+.26*sin(t*1.6),pitch=.24+.19*cos(t*1.2),yaw=-.6+.19*sin(t*1.2)
  const pts=vertices.map(([x,y,z])=>{
   const v=y*cos(roll)+z*sin(roll),w=z*cos(roll)-y*sin(roll)
   const u=x*cos(pitch)+w*sin(pitch),depth=w*cos(pitch)-x*sin(pitch)
   const s=590/(610+depth+34*cos(t*1.2))
   return [166+23*sin(t*1.2)+(u*cos(yaw)-v*sin(yaw))*s,165-38*sin(t*1.2)+12*sin(t*2.4)+(u*sin(yaw)+v*cos(yaw))*s]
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
 let frame,shown=true
 function tick(ms){
   draw(reduced.matches?0:ms/1000)
   if(shown&&!reduced.matches)frame=requestAnimationFrame(tick)
 }
 function refresh(){cancelAnimationFrame(frame);tick(performance.now())}
 new IntersectionObserver(([entry])=>{shown=entry.isIntersecting;refresh()}).observe(canvas)
 reduced.addEventListener('change',refresh)
 refresh()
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
