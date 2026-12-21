const $=s=>document.querySelector(s),cv=$('canvas'),ctx=cv.getContext('2d'),dlg=$('dialog'),article=$('article'),walker=$('#walker'),nav=$('nav')
const names=new Intl.DisplayNames('en',{type:'region'}),codes=Object.keys(places).sort((a,b)=>names.of(a).localeCompare(names.of(b)))
let lon=45,lat=20,selected='IN',drag,x=50,y=10,room=0,timer
const rad=Math.PI/180,img=new Image(),N=560,frame=ctx.createImageData(N,N),pixels=[]
for(let j=0;j<N;j++)for(let i=0;i<N;i++){
let a=i/280-1,b=1-j/280,z=1-a*a-b*b
if(z>=0)pixels.push([4*(j*N+i),a,b,Math.sqrt(z)])}
let map
img.onload=()=>{let t=document.createElement('canvas');t.width=img.width;t.height=img.height;let c=t.getContext('2d');c.drawImage(img,0,0);map=c.getImageData(0,0,t.width,t.height).data;draw()}
img.src='map.png'
function coords(a,b,z){let l=lat*rad;return [Math.asin(Math.min(1,Math.max(-1,b*Math.cos(l)+z*Math.sin(l))))/rad,(lon+Math.atan2(a,z*Math.cos(l)-b*Math.sin(l))/rad+540)%360-180]}
function draw(){
if(!map)return
for(let [k,a,b,z] of pixels){
let [p,q]=coords(a,b,z),m=4*(Math.min(img.height-1,Math.floor((90-p)/180*img.height))*img.width+Math.floor((180+q)/360*img.width)),v=frame.data,f=.79+.23*b-.15*a,h=135*(1-z)**4
v[k]=map[m]*f+h*.42;v[k+1]=map[m+1]*f+h*.8;v[k+2]=map[m+2]*f+h+9;v[k+3]=255}
ctx.putImageData(frame,0,0)
if(document.body.className){let [p,q]=places[selected],l=(q-lon)*rad,u=p*rad,w=lat*rad
if(Math.sin(u)*Math.sin(w)+Math.cos(u)*Math.cos(l)*Math.cos(w)>0){ctx.beginPath();ctx.arc(280+280*Math.cos(u)*Math.sin(l),280-280*(Math.sin(u)*Math.cos(w)-Math.cos(u)*Math.cos(l)*Math.sin(w)),9,0,7);ctx.strokeStyle='white';ctx.lineWidth=3;ctx.stroke();ctx.fillStyle='gold';ctx.fill()}}}
cv.onpointerdown=e=>{drag=[e.clientX,e.clientY,lon,lat];cv.setPointerCapture(e.pointerId)}
cv.onpointermove=e=>{if(!drag)return;lon=(drag[2]+(drag[0]-e.clientX)*150/cv.clientWidth+3600)%360;lat=Math.max(-88,Math.min(88,drag[3]+(e.clientY-drag[1])*150/cv.clientWidth));draw()}
cv.onpointercancel=()=>drag=null
cv.onpointerup=e=>{if(!drag)return;let click=Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<5;drag=null;if(!click)return
let r=cv.getBoundingClientRect(),a=2*(e.clientX-r.left)/r.width-1,b=1-2*(e.clientY-r.top)/r.height
if(a*a+b*b>1)return
let [p,q]=coords(a,b,Math.sqrt(1-a*a-b*b)),score=-2
for(let k of codes){let [u,v]=places[k],s=Math.sin(p*rad)*Math.sin(u*rad)+Math.cos(p*rad)*Math.cos(u*rad)*Math.cos((q-v)*rad);if(s>score){score=s;selected=k}}
atlas()}
const titles=['Observatory','Archive','History','Simulation']
function reset(){clearTimeout(timer);dlg.close();document.body.className='';room=0;walker.style.transition='';x=50;y=10;move();draw();highlight()}
function highlight(){[...nav.children].forEach((b,i)=>b.classList.toggle('active',i===room))}
function show(html){article.innerHTML=html;if(!dlg.open)dlg.showModal()}
function atlas(){reset();document.body.className='atlas';dlg.show();article.innerHTML='<h1>Earth</h1><select aria-label="Country">'+codes.map(k=>'<option value="'+k+'">'+names.of(k)+'</option>').join('')+'</select><section></section>'
let s=$('select');s.value=selected;s.onchange=()=>{selected=s.value;[lat,lon]=places[selected];draw();$('section').innerHTML='<p>Map reference · '+places[selected][2].replaceAll('_',' ')+'</p><p>'+lat+'° latitude &nbsp; '+lon+'° longitude</p><small>Illustrated globe. Clicks select the nearest time-zone reference point. Use the list for exact selection.</small><p><a target="_blank" href="https://en.wikipedia.org/wiki/'+encodeURIComponent(names.of(selected))+'">Read about '+names.of(selected)+'</a></p><button id=read>View history</button>';if(selected==='IN')$('section').insertAdjacentHTML('afterbegin','<a class=visit href=india.html>Explore India · Timeline and walks</a>');$('#read').onclick=()=>{let n=names.of(selected);reset();enter(2,n)}};s.onchange()}
$('#explore').onclick=atlas
$('#close').onclick=reset;dlg.oncancel=e=>{e.preventDefault();reset()}
const records=[
['India','1950','Constitution of India','The Constitution came into force on 26 January, establishing India as a republic.','https://legislative.gov.in/constitution-of-india/'],
['United States','1791','Bill of Rights','The first ten amendments were ratified on 15 December. They include protections for speech and religious freedom.','https://www.archives.gov/founding-docs/bill-of-rights'],
['Japan','1947','Constitution of Japan','The postwar constitution took effect on 3 May. It placed sovereignty with the people.','https://japan.kantei.go.jp/constitution_and_government_of_japan/constitution_e.html'],
['France','1958','Fifth Republic','The Constitution of 4 October established the Fifth Republic.','https://www.conseil-constitutionnel.fr/en'],
['South Africa','1996','Constitution of South Africa','Nelson Mandela signed the Constitution in December. Most provisions took effect in February 1997.','https://www.justice.gov.za/constitution/'],
['India','1991','Economic reforms','India eased industrial licensing and began opening more sectors to foreign investment.','https://www.rbi.org.in/']]
function library(filter){if(room===2)return timelines(filter);
show('<h1>'+titles[room]+'</h1><input placeholder="Search records" aria-label="Search records"><section></section>')
let f=$('input');f.value=filter;f.oninput=()=>{let list=records.filter(r=>(room===2||r[1]!=='1991')&&r.join(' ').toLowerCase().includes(f.value.toLowerCase())).sort((a,b)=>room===2?a[1]-b[1]:a[0].localeCompare(b[0]))
$('section').innerHTML=list.map(([n,d,t,p,url])=>'<details><summary style="cursor:pointer;padding:15px 0;border-bottom:1px solid #fff3">'+(room===2?d+' · '+n:n+' · '+d)+' — '+t+'</summary><p>'+p+'</p><a target="_blank" href="'+url+'">Visit institution</a></details>').join('')||'No matching entries in this starter collection. <button onclick="library(\'\')">All records</button>'};f.oninput()}
function simulate(){
 show('<h1>India · 1991</h1><h2>What if reforms came later?</h2><small>Two hypothetical economies start at 100. Change one assumption at a time to compare their paths.</small>'+
 [['Delay in years',0,30,1,10],['Growth before reforms (%)',-2,9,.5,3],['Growth after reforms (%)',-2,9,.5,5],['Compare in',1992,2021,1,2021]].map(([n,min,max,step,v])=>'<label style="display:block;margin-top:12px">'+n+' · <b></b><input type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+v+'"></label>').join('')+
 '<div id="comparison"></div><output></output><small>Each year compounds at the selected rate. Both paths use the same post-reform rate. This illustration uses assumed growth, without historical GDP data or causal estimates.</small><button id="defaults">Reset assumptions</button>')
 const inputs=[...article.querySelectorAll('input')]
 function update(){
  const [delay,before,after,year]=inputs.map(i=>{i.previousElementSibling.textContent=i.value;return +i.value})
  const values=Array.from({length:year-1990},(_,i)=>[100*(1+after/100)**i,100*(1+before/100)**Math.min(i,delay)*(1+after/100)**Math.max(0,i-delay)])
  const [base,alt]=values.at(-1),max=Math.max(...values.flat()),min=Math.min(...values.flat())
  const lines=['#80caff','#ffc770'].map((c,k)=>'<polyline fill="none" stroke="'+c+'" stroke-width="3" '+(k?'stroke-dasharray="6 4"':'')+' points="'+values.map((v,i)=>[5+310*i/(values.length-1),93-85*(v[k]-min)/(max-min||1)].join(',')).join(' ')+'"/>').join('')
  $('#comparison').innerHTML='<svg aria-label="Compound growth paths" viewBox="0 0 320 116">'+lines+'<g fill="white" font-size="12"><text x="4" y="114">1991</text><text x="284" y="114">'+year+'</text></g></svg><span style="color:#80caff">Immediate '+base.toFixed(1)+'</span> · <span style="color:#ffc770">Delayed '+alt.toFixed(1)+'</span>'
  $('output').textContent='Difference in '+year+' · '+((alt/base-1)*100).toFixed(1)+'%'
 }
 inputs.forEach(i=>i.oninput=update)
 $('#defaults').onclick=()=>{inputs.forEach(i=>i.value=i.defaultValue);update()}
 update()
}
function enter(i,f=''){reset();if(!i)return;room=i;highlight();walker.style.transition='all .65s';x=i*25;y=31;move();timer=setTimeout(()=>i===3?simulate():library(f),660)}
titles.forEach((t,i)=>{let b=document.createElement('button');b.textContent=t;b.onclick=()=>enter(i);nav.append(b)})
function move(){walker.style.left=x+'%';walker.style.bottom=y+'%';walker.style.transform='translateX(-50%) scale('+(1-(y-10)/55)+')';walker.style.transformOrigin='bottom'}
$('#help').onclick=()=>{reset();show('<h1>Controls</h1>Drag Earth to rotate it. Click a location to open the atlas.<p>Move with WASD or arrow keys. Walk forward on the left for Archive, middle for History or right for Simulation. Press E to enter or use the navigation above.</p>Press Escape to return.')}
onkeydown=e=>{if(e.key==='Escape')return reset();if(dlg.open)return;let k=e.key.toLowerCase();if(k==='e')return enter(x<35?1:x>65?3:2);x=Math.max(7,Math.min(93,x+(['d','arrowright'].includes(k)-['a','arrowleft'].includes(k))*3));y=Math.max(4,y+(['w','arrowup'].includes(k)-['s','arrowdown'].includes(k))*2);move();if(y>=31)enter(x<35?1:x>65?3:2)}
highlight()
function paint(){
let bg=document.createElement('canvas'),w=bg.width=1920,h=bg.height=1080,c=bg.getContext('2d')
let g=c.createRadialGradient(960,680,20,960,680,990);['#9cbfda','#254374','#101b3b','#040616'].forEach((v,i)=>g.addColorStop(i/3,v));c.fillStyle=g;c.fillRect(0,0,w,h)
for(let i=0;i<5400;i++){c.fillStyle='rgba(244,232,202,'+Math.random()+')';c.beginPath();c.arc(Math.random()*w,Math.random()*780,Math.random()**4*2+.3,0,7);c.fill()}
c.fillStyle='#10182a';c.fillRect(0,765,w,330)
for(let i=1;i<75;i++){c.beginPath();c.ellipse(960,805,22*i,6*i,0,0,7);c.strokeStyle=i%5?'#283046':'#b18c51';c.stroke()}
for(let j of [-1,1]){c.save();c.translate(960,0);c.scale(j,1)
for(let x of [540,810]){
c.fillStyle='#080e20';c.strokeStyle='#af8c59';c.lineWidth=3;c.fillRect(x,0,115,830)
for(let a of [0,8,26,60,93,110]){c.fillStyle=a===8?'#866242':'#24304a';c.fillRect(x+a,0,5,830)}
for(let y of [135,148,700,760,785,820]){c.fillStyle='#16192b';c.fillRect(x-20,y,155,25);c.strokeRect(x-20,y,155,25)}
c.beginPath();c.arc(0,635,x,Math.PI*1.5,Math.PI*2);c.lineWidth=23;c.strokeStyle='#101527';c.stroke();c.lineWidth=2;c.strokeStyle='#be995b';c.stroke()
let l=c.createRadialGradient(x+57,530,0,x+57,530,160);l.addColorStop(0,'#fff4c5');l.addColorStop(.12,'#f8a43699');l.addColorStop(1,'#e97e2400');c.fillStyle=l;c.fillRect(x-110,370,330,320);c.fillStyle='#ffe3a6';c.fillRect(x+52,489,10,80)}
c.restore()}
document.body.style.background='url('+bg.toDataURL()+') center / 100% 100%'}
paint()
function timelines(filter){
show('<h1>History</h1><small>'+codes.length+' countries and territories · Selected milestones</small><input type=search aria-label="Find country" placeholder="Find a country or territory"><select aria-label="History by country"></select><section></section>')
const field=$('input'),menu=$('select'),panel=$('section')
function render(){
const k=menu.value
if(!k){panel.textContent='No matching place. Try a shorter name.';return}
selected=k
const n=names.of(k),items=milestones[k].slice()
for(const [country,date,title,desc] of records)if(country===n&&!items.some(x=>x.startsWith(date+' ')))items.push(date+' '+desc)
panel.innerHTML='<h2>'+n+'</h2>'+items.sort((a,b)=>parseInt(a)-parseInt(b)).map(item=>'<p class="event"><b>'+parseInt(item)+'</b>'+item.slice(item.indexOf(' ')+1)+'</p>').join('')+'<a target="_blank" rel="noopener" href="https://en.wikipedia.org/wiki/'+encodeURIComponent(({US:'United States',GB:'United Kingdom',CG:'Republic of the Congo',CD:'Democratic Republic of the Congo',PS:'State of Palestine',TR:'Turkey',CI:'Ivory Coast',VA:'Vatican City',GE:'Georgia (country)'})[k]||n)+'#History">Further reading on Wikipedia</a><button id="locate">Show on Earth</button>'
$('#locate').onclick=atlas
}
function populate(){const q=field.value.toLowerCase().trim();menu.innerHTML=codes.filter(k=>names.of(k).toLowerCase().includes(q)||k.toLowerCase()===q).map(k=>'<option value="'+k+'">'+names.of(k)+'</option>').join('');if(!q)menu.value=selected;render()}
menu.onchange=render;field.oninput=populate;populate()
}
