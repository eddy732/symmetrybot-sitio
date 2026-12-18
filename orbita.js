'use strict';
(()=>{
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const header=$('header'),menu=$('#menu'),nav=$('#nav'),links=all('#nav a')
function toggle(open){
 menu.setAttribute('aria-expanded',String(open))
 menu.setAttribute('aria-label',open?'Cerrar menú':'Abrir menú')
 nav.classList.toggle('open',open)
}
menu.onclick=()=>toggle(!nav.classList.contains('open'))
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){toggle(false);menu.focus()}})
header.addEventListener('focusout',e=>{if(!header.contains(e.relatedTarget))toggle(false)})
const sections=links.map(a=>$(a.hash))
let selected
function focusPill(a){
 nav.style.setProperty('--w',a.offsetWidth+'px');nav.style.setProperty('--x',a.offsetLeft+'px')
}
function update(){
 header.classList.toggle('scrolled',scrollY>50)
 const a=links.filter((_,i)=>sections[i].getBoundingClientRect().top<=innerHeight*.4).pop()||links[0]
 if(selected!==a){links.forEach(n=>n.removeAttribute('aria-current'));a.setAttribute('aria-current','location');selected=a;focusPill(a)}
}
links.forEach(a=>{a.onpointerenter=()=>focusPill(a);a.onfocus=()=>focusPill(a)})
nav.onpointerleave=nav.onfocusout=()=>focusPill(selected)
addEventListener('scroll',update,{passive:true});update()
new ResizeObserver(()=>focusPill(selected)).observe(nav)
document.fonts.ready.then(()=>focusPill(selected))
const pref=matchMedia('(prefers-reduced-motion: reduce)'),motion=$('.motion'),opaque=$('#opaque')
let paused=pref.matches
try{paused=paused||localStorage.getItem('sbMotion')==='off';opaque.checked=localStorage.getItem('sbGlass')==='off'}catch{}
function glass(){document.body.classList.toggle('opaque',opaque.checked)}
opaque.onchange=()=>{glass();try{localStorage.setItem('sbGlass',opaque.checked?'off':'on')}catch{}}
glass()
const hero=$('.hero'),panel=$('.panorama'),sky=$('#stars'),ctx=sky.getContext('2d')
let width,height,stars=[],time=0,last=0,frame=0,x=0,y=0,dx=0,dy=0,visible=true
function size(){
 const d=Math.min(devicePixelRatio||1,2)
 width=sky.clientWidth;height=sky.clientHeight
 sky.width=width*d;sky.height=height*d;ctx.setTransform(d,0,0,d,0,0)
 stars=Array.from({length:Math.min(780,Math.round(width*height/1350))},()=>({x:Math.random(),y:Math.random(),r:.28+Math.random()**3*1.1,phase:6.28*Math.random()}))
 paint()
}
function paint(){
 if(!width||!height)return
 ctx.clearRect(0,0,width,height)
 ctx.fillStyle='#cde4ff'
 for(const p of stars){
  const X=(p.x*width+time*.95*p.r+dx*p.r*6+width)%width,Y=p.y*height+dy*p.r*4
  ctx.globalAlpha=(.5+.28*Math.sin(time*.95+p.phase))*Math.min(1,p.r)
  ctx.beginPath();ctx.arc(X,Y,p.r,0,Math.PI*2);ctx.fill()
  if(p.r>1.24){ctx.globalAlpha*=.12;ctx.beginPath();ctx.arc(X,Y,p.r*3,0,Math.PI*2);ctx.fill()}
 }
 const k=(time+6.8)%8.4
 if(!paused&&k<1.5){
  const sx=width*(.94-.23*k),sy=height*(.02+.27*k)
  ctx.globalAlpha=.72*Math.sin(Math.PI*k/1.5)
  const g=ctx.createLinearGradient(sx,sy,sx+104,sy-54);g.addColorStop(0,'#e2f6ff');g.addColorStop(1,'#64aaff00')
  ctx.strokeStyle=g;ctx.lineWidth=1.35;ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(sx+104,sy-54);ctx.stroke()
 }
 ctx.globalAlpha=1
}
function tick(t){
 if(t-last>=32){
 time+=Math.min(.06,(t-last)/1000);last=t
 dx+=(x-dx)*.075;dy+=(y-dy)*.075
 panel.style.setProperty('--pan',(-dx*5)+'px');panel.style.setProperty('--tilt',(-dy*3)+'px')
 paint()
 }
 frame=requestAnimationFrame(tick)
}
function run(){cancelAnimationFrame(frame);if(visible&&!paused&&!document.hidden)frame=requestAnimationFrame(tick)}
function preference(){
 document.body.classList.toggle('paused',paused)
 motion.hidden=false;motion.title=paused?'Activar animación':'Pausar animación'
 motion.setAttribute('aria-label',motion.title)
 motion.querySelector('use').setAttribute('href',paused?'#play':'#pause')
 if(paused){panel.style.removeProperty('--pan');panel.style.removeProperty('--tilt');paint()}
 run()
}
motion.onclick=()=>{paused=!paused;preference();try{localStorage.setItem('sbMotion',paused?'off':'on')}catch{}}
pref.onchange=()=>{paused=pref.matches;preference()}
document.addEventListener('visibilitychange',run)
size();new ResizeObserver(size).observe(hero)
new IntersectionObserver(([e])=>{visible=e.isIntersecting;run()}).observe(hero)
hero.onpointermove=e=>{if(!paused&&e.pointerType==='mouse'){x=e.clientX/innerWidth*2-1;y=e.clientY/innerHeight*2-1}}
header.onpointermove=e=>{if(!paused)header.style.setProperty('--shine',(e.clientX-header.getBoundingClientRect().left)+'px')}
preference()
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');observer.unobserve(e.target)}}),{threshold:.06})
all('.chunk').forEach(el=>observer.observe(el))
const flows={
 plans:[0,'¿Qué incluye el plan Plus?','Responde por texto, entiende notas de voz y registra oportunidades de venta. Incluye hasta 2,000 respuestas mensuales.',[['Ver precio','price'],['Solicitar PDF','quote']]],
 price:[0,'¿Cuánto cuesta?','El plan Plus cuesta RD$5,990 al mes. La implementación cuesta RD$6,500 y se paga en dos partes. ¿Te preparo una cotización?',[['Sí, cotizar','quote'],['Hablar con asesor','human']]],
 quote:[1,'Quiero una cotización del plan Plus. Soy Ana, de Estudio Norte.','Ana, revisa los datos de Estudio Norte. Plan Plus · RD$5,990 al mes y RD$6,500 de implementación. ¿Confirmas el envío del PDF?',[['Confirmar envío','sent'],['Volver al catálogo','plans']]],
 sent:[1,'Sí, confirmo el envío.','Cotización de muestra · Estudio Norte.pdf. En WhatsApp recibirías aquí el documento. Solo te enviaremos un recordatorio si lo autorizas.',[['Hablar con asesor','human'],['Reiniciar','plans']]],
 human:[2,'Quiero hablar con una persona.','Dejé registrada tu solicitud de atención. El asistente queda en pausa en este chat para que el equipo continúe la conversación.',[['Reiniciar demo','plans'],['Ir a WhatsApp','wa']]]
}
const choices=all('.choices button'),feed=$('.conversation'),replies=$('.replies')
function simulate(step,focus=false){
 const [i,question,answer,buttons]=flows[step]
 choices.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
 const bubble=(text,cls)=>{const div=document.createElement('div');div.className=cls;div.textContent=text;return div}
 feed.replaceChildren(bubble(question,'sent'),bubble(answer,'received'));replies.replaceChildren()
 for(const [text,target] of buttons){
  const b=document.createElement(target==='wa'?'a':'button');b.textContent=text
  if(target==='wa'){b.href='https://wa.me/18099641618?text=Quiero%20hablar%20con%20un%20asesor';b.target='_blank';b.rel='noopener noreferrer'}
  else b.onclick=()=>simulate(target,true)
  replies.append(b)
 }
 if(focus)replies.firstElementChild.focus({preventScroll:true})
}
choices.forEach((b,i)=>b.onclick=()=>simulate(['plans','quote','human'][i]));simulate('plans')
const pricing=all('.switch button'),cards=all('article').map(el=>({el,monthly:el.querySelector('strong').textContent,once:el.querySelector('small').textContent.split(' ').pop()}))
pricing.forEach((b,i)=>b.onclick=()=>{
 pricing.forEach((n,j)=>n.setAttribute('aria-pressed',String(i===j)))
 cards.forEach(({el,monthly,once})=>{
  el.querySelector('strong').textContent=i?once:monthly
  el.querySelector('span').textContent=i?' pago único':' al mes'
  el.querySelector('small').textContent=i?'Mensualidad de '+monthly:'Implementación única de '+once
 })
})
function openTarget(){if(['#prueba','#validacion'].includes(location.hash))$(location.hash).open=true}
$('.terms a').onclick=()=>{$('#prueba').open=true}
addEventListener('hashchange',openTarget);openTarget()
})()
