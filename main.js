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
// A close view uses Web Mercator. Fetch only the visible tiles once motion settles.
const tiles=new Map(),credit=$('#credit')
let detail=null,tileTimer,settled=''
function merc(p){return .5-Math.asinh(Math.tan(Math.max(-85.0511,Math.min(85.0511,p))*rad))/(2*Math.PI)}
function unmerc(y){return Math.atan(Math.sinh(Math.PI*(1-2*y)))/rad}
function detailedMap(){
 detail=null
 credit.hidden=true
 if(zoom<3||Math.abs(lat)>84){clearTimeout(tileTimer);return false}
 const size=2*Math.PI*280*zoom*Math.cos(lat*rad)
 const level=Math.max(2,Math.min(18,Math.round(Math.log2(size/256))))
 const count=2**level,side=size/count,cx=(lon/360+.5)*count,cy=merc(lat)*count
 const key=[lat,lon,zoom].join()
 if(settled!==key){
  clearTimeout(tileTimer)
  tileTimer=setTimeout(()=>{settled=key;redraw()},250)
 }
 const batch=[]
 let loading=false
 for(let j=Math.floor(cy-280/side);j<=Math.floor(cy+280/side);j++)
 for(let i=Math.floor(cx-280/side);i<=Math.floor(cx+280/side);i++){
  const x=280+(i-cx)*side,y=280+(j-cy)*side
  if(Math.hypot(Math.max(0,x-280,280-x-side),Math.max(0,y-280,280-y-side))>280)continue
  if(j<0||j>=count)return false
  const path=level+'/'+((i%count+count)%count)+'/'+j+'.png'
  let tile=tiles.get(path)
  if(!tile){
   if(settled!==key)return false
   tile=new Image()
   tile.onload=tile.onerror=()=>{if(zoom>=3)redraw()}
   tile.src='https://tile.openstreetmap.org/'+path
   tiles.set(path,tile)
  }else{tiles.delete(path);tiles.set(path,tile)}
  if(!tile.complete||!tile.naturalWidth)loading=true
  batch.push({x,y,tile})
 }
 while(tiles.size>96)tiles.delete(tiles.keys().next().value)
 if(loading)return false
 detail={size,center:merc(lat)}
 credit.hidden=false
 if(cv.width!==1120)cv.width=cv.height=1120
 ctx.setTransform(2,0,0,2,0,0)
 ctx.imageSmoothingQuality='high'
 for(const {x,y,tile} of batch){
  const l=Math.round(x*2)/2,t=Math.round(y*2)/2
  ctx.drawImage(tile,l,t,Math.round((x+side)*2)/2-l,Math.round((y+side)*2)/2-t)
 }
 markers()
 return true
}
function draw(){
if(detailedMap())return
if(cv.width!==560)cv.width=cv.height=560
if(!map)return
for(let [k,a,b,z] of pixels){
let [p,q]=coords(a/zoom,b/zoom,zoom===1?z:Math.sqrt(1-(a*a+b*b)/(zoom*zoom))),m=4*(Math.min(img.height-1,Math.floor((90-p)/180*img.height))*img.width+Math.floor((180+q)/360*img.width)),v=frame.data,f=.79+.23*b-.15*a,h=135*(1-z)**4
v[k]=map[m]*f+h*.42;v[k+1]=map[m+1]*f+h*.8;v[k+2]=map[m+2]*f+h+9;v[k+3]=255}
ctx.putImageData(frame,0,0)
markers()}
let zoom=1,focusPin=null,visible=[],pending=false
const pins=[]
function pin(code,name,p,q,walk){
 let item=pins.find(o=>o.code===code&&o.name===name)
 if(!item){item={code,name,p,q,walks:[]};pins.push(item)}
 if(walk)item.walks.push(walk)
}
const indianPoints=[
[23.89,70.22],[20.19,85.84],[23.48,77.74],[25.61,85.14],[26.15,91.74],[33.75,75.22],[10.78,79.13],[34.22,77.17],[28.61,77.21],[26.94,94.77],[15.34,76.46],[11.26,75.78],[15.5,73.91],[15.34,76.46],[29.39,76.97],[27.09,77.66],[17.39,78.49],[28.61,77.21],[18.23,73.45],[27.59,91.86],[26.91,75.79],[18.52,73.86],[23.78,88.26],[11.94,79.81],[31.62,74.88],[20.18,85.62],[25.5,91.6],[24.87,87.59],[28.98,77.71],[28.61,77.21],[19.08,72.88],[24.82,93.94],[22.57,88.36],[11.67,92.74],[19.1,82.02],[31.62,74.88],[17.7,82.3],[20.89,72.8],[30.8,78.2],[19.08,72.88],[28.61,77.21],[31.1,77.17],[23.83,91.28],[28.61,77.21],[30.73,76.78],[10.57,72.64],[15.49,73.83],[25.67,94.11],[27.33,88.61],[23.73,92.72],[28.61,77.21],[23.34,85.31],[17.39,78.49],[20.4,72.83],[13.73,80.23]]
events.forEach((e,i)=>pin('IN',({Bombay:'Mumbai',Calcutta:'Kolkata',Pataliputra:'Patna',Pondicherry:'Puducherry',Shahjahanabad:'Delhi'})[e[2]]||e[2],...indianPoints[i],e))
for(let k of codes){
 let [p,q,z]=places[k]
 pin(k,z.split('/').pop().replaceAll('_',' '),p,q)
}
for(let row of `IN Surat 21.17 72.83
IN Nagpur 21.15 79.09
IN Nashik 20 73.79
IN Thane 19.22 72.98
IN Navi_Mumbai 19.03 73.03
IN Vadodara 22.31 73.18
IN Indore 22.72 75.86
IN Rajkot 22.3 70.8
IN Kanpur 26.45 80.33
IN Noida 28.54 77.39
IN Gurugram 28.46 77.03
IN Dehradun 30.32 78.03
IN Guwahati 26.14 91.74
IN Bhubaneswar 20.3 85.82
IN Visakhapatnam 17.69 83.22
IN Coimbatore 11 76.96
IN Madurai 9.93 78.12
IN Thiruvananthapuram 8.52 76.94
IN Raipur 21.25 81.63
IN Jodhpur 26.24 73.02
IN Mangaluru 12.91 74.86
IN Ludhiana 30.9 75.85
IN Jammu 32.73 74.86
IN Chennai 13.08 80.27
IN Bengaluru 12.97 77.59
IN Jabalpur 23.18 79.95
IN Varanasi 25.32 82.97
IN Agra 27.18 78.01
IN Ahmedabad 23.02 72.57
IN Srinagar 34.08 74.79
IN Kochi 9.93 76.27
IN Lucknow 26.85 80.95
IN Udaipur 24.58 73.68
IN Mysuru 12.3 76.64
IN Bhopal 23.26 77.41
US Chicago 41.88 -87.63
US Miami 25.76 -80.19
US Seattle 47.61 -122.33
US Denver 39.74 -104.99
US Boston 42.36 -71.06
US Atlanta 33.75 -84.39
US Dallas 32.78 -96.8
US Houston 29.76 -95.37
US Phoenix 33.45 -112.07
US Detroit 42.33 -83.05
US Philadelphia 39.95 -75.17
US Baltimore 39.29 -76.61
US Portland 45.52 -122.68
US San_Diego 32.72 -117.16
US Las_Vegas 36.17 -115.14
US Austin 30.27 -97.74
US San_Antonio 29.42 -98.49
US New_Orleans 29.95 -90.07
US Memphis 35.15 -90.05
US Nashville 36.16 -86.78
US Charlotte 35.23 -80.84
US Raleigh 35.78 -78.64
US Orlando 28.54 -81.38
US Tampa 27.95 -82.46
US Jacksonville 30.33 -81.65
US Indianapolis 39.77 -86.16
US Minneapolis 44.98 -93.27
US St._Louis 38.63 -90.2
US Kansas_City 39.1 -94.58
US Oklahoma_City 35.47 -97.52
US Salt_Lake_City 40.76 -111.89
US Albuquerque 35.08 -106.65
US Anchorage 61.22 -149.9
US Honolulu 21.31 -157.86
US Boise 43.62 -116.2
US Omaha 41.26 -95.94
US Pittsburgh 40.44 -80
US Cleveland 41.5 -81.69
US Milwaukee 43.04 -87.91
US Cincinnati 39.1 -84.51
US Columbus 39.96 -83
US Buffalo 42.89 -78.88
US San_Jose 37.34 -121.89
US Sacramento 38.58 -121.49
US Richmond 37.54 -77.44
US Santa_Fe 35.69 -105.94
US Fargo 46.88 -96.79
US Billings 45.78 -108.5
CA Montréal 45.5 -73.57
CA Toronto 43.65 -79.38
CA Québec_City 46.81 -71.21
CA Edmonton 53.55 -113.49
CA Calgary 51.05 -114.07
CA Winnipeg 49.9 -97.14
CA Halifax 44.65 -63.57
CA Victoria 48.43 -123.37
CA Whitehorse 60.72 -135.06
CA Yellowknife 62.45 -114.37
CA Saskatoon 52.13 -106.67
MX Guadalajara 20.67 -103.35
MX Monterrey 25.69 -100.32
MX Cancún 21.16 -86.85
MX Tijuana 32.51 -117.04
MX Puebla 19.04 -98.21
MX Oaxaca 17.07 -96.73
MX Mérida 20.97 -89.62
MX Veracruz 19.17 -96.13
CU Santiago_de_Cuba 20.02 -75.83
US Washington 38.9 -77.04
US Los_Angeles 34.05 -118.24
US San_Francisco 37.77 -122.42
CN Beijing 39.9 116.4
AU Canberra -35.28 149.13
AU Sydney -33.87 151.21
CA Ottawa 45.42 -75.7
CA Vancouver 49.28 -123.12
BR Brasília -15.79 -47.88
BR Rio_de_Janeiro -22.91 -43.17
JP Kyoto 35.01 135.77
ZA Cape_Town -33.92 18.42
EG Alexandria 31.2 29.92
IT Venice 45.44 12.33
TR Ankara 39.93 32.86
RU Moscow 55.75 37.62
ES Barcelona 41.39 2.17`.split('\n')){
 let [k,n,p,q]=row.split(' ');pin(k,n.replaceAll('_',' '),+p,+q)
}
const priority='Mumbai Delhi Kolkata Chennai Bengaluru Hyderabad Pune Ahmedabad Jaipur Kochi London Tokyo Paris Chicago Sydney Beijing Singapore'.split(' ')
const rank=o=>priority.includes(o.name)?priority.indexOf(o.name):100
pins.sort((a,b)=>rank(a)-rank(b))
const records=[
['India','1950','Constitution of India','The Constitution came into force on 26 January, establishing India as a republic.','https://legislative.gov.in/constitution-of-india/'],
['United States','1791','Bill of Rights','The first ten amendments were ratified on 15 December. They include protections for speech and religious freedom.','https://www.archives.gov/founding-docs/bill-of-rights'],
['Japan','1947','Constitution of Japan','The postwar constitution took effect on 3 May. It placed sovereignty with the people.','https://japan.kantei.go.jp/constitution_and_government_of_japan/constitution_e.html'],
['France','1958','Fifth Republic','The Constitution of 4 October established the Fifth Republic.','https://www.conseil-constitutionnel.fr/en'],
['South Africa','1996','Constitution of South Africa','Nelson Mandela signed the Constitution in December. Most provisions took effect in February 1997.','https://www.justice.gov.za/constitution/'],
['India','1991','Economic reforms','India eased industrial licensing and began opening more sectors to foreign investment.','https://www.rbi.org.in/']]
const slider=$('#era'),byYear=new Map()
function remember(year,code,name,p,q,title,walk,summary=''){
 year=Number(year)
 if(!byYear.has(year))byYear.set(year,[])
 byYear.get(year).push({year,code,name,p,q,title,walk,summary,walks:walk?[walk]:[]})
}
events.forEach(([year,,city,title,summary,scene],i)=>remember(year,'IN',city,...indianPoints[i],title,'delhi.html?scene='+scene+'&year='+year,summary))
const capitals=[['IN',28.61,77.21],['US',39.95,-75.17],['JP',35.68,139.69],['FR',48.86,2.35],['ZA',-33.92,18.42]]
archiveWalks.forEach(([,scene,city,year,title],i)=>{
 const [code,p,q]=capitals[i]
 remember(year,code,city,p,q,records[i][2],'delhi.html?scene='+scene,records[i][3])
})
for(const [code,items] of Object.entries(milestones)){
 for(const line of items){
  const year=parseInt(line),title=line.slice(line.indexOf(' ')+1)
  const [p,q]=places[code]
  remember(year,code,names.of(code),p,q,title,earthRoutes[code]?.[3]===String(year)?'delhi.html?scene=world-'+code:null,code==='IN'&&year===1991?records[5][3]:'')
 }
}
const stops=[...byYear.keys()].sort((a,b)=>a-b)
let momentPin=null,yearPins=[]
slider.max=stops.length;slider.value=slider.max
function selectMoment(o){
 momentPin=o;focusPin=null
 if(o){lat=o.p;lon=o.q}
 else{lat=20;lon=45}
 scaleGlobe(1)
}
function changeEra(){
 const year=stops[+slider.value]
 yearPins=byYear.get(year)||[]
 selectMoment(yearPins[0]||null)
 const date=year<0?-year+' BCE':year+' CE'
 const label=!momentPin?'Modern Earth':date+' · '+(yearPins.length===1?momentPin.name+' · '+momentPin.title:yearPins.length+' events worldwide')
 $('#eraLabel').textContent=label
 slider.setAttribute('aria-valuetext',label)
 $('#explore').textContent=!momentPin?'✧  Explore Earth':yearPins.length===1?'View event':'View all '+yearPins.length+' events'
}
slider.oninput=changeEra
for(const direction of [-1,1]){
 const step=document.createElement('button')
 step.textContent=direction<0?'‹':'›'
 step.setAttribute('aria-label',direction<0?'Previous year':'Next year')
 step.onclick=()=>{slider.value=+slider.value+direction;changeEra()}
 slider.insertAdjacentElement(direction<0?'beforebegin':'afterend',step)
}
$('#today').onclick=()=>{slider.value=slider.max;changeEra()}
function yearList(pin){
 const year=momentPin.year
 show('<h1>World events · '+(year<0?-year+' BCE':year+' CE')+'</h1><small>Selected records for this year. Country markers are approximate. Map geography is modern.</small><section></section>')
 for(const o of yearPins){
  const row=document.createElement('div');row.className='event'
  const b=document.createElement('h2')
  b.textContent=o.name+(o.walk&&o.name!==names.of(o.code)?' · '+names.of(o.code):'')
  const p=document.createElement('p');p.textContent=o.title
  row.append(b,p)
  if(o.summary){const detail=document.createElement('small');detail.textContent=o.summary;row.append(detail)}
  if(o.walk){const a=document.createElement('a');a.href=o.walk;a.className='visit';a.textContent='Enter 3D walk →';row.append(a)}
  const locate=document.createElement('button');locate.textContent='Show on Earth'
  locate.onclick=()=>{dlg.close();selectMoment(o)}
  row.append(locate);$('article section').append(row)
  if(o===pin)row.dataset.focus='true'
 }
 dlg.scrollTop=0
 if(pin)$('article [data-focus]')?.scrollIntoView({block:'nearest'})
}
function project(o){
 if(detail)return [280+((o.q-lon+540)%360-180)*detail.size/360,280+(merc(o.p)-detail.center)*detail.size]
 const u=o.p*rad,l=(o.q-lon)*rad,w=lat*rad
 if(Math.sin(u)*Math.sin(w)+Math.cos(u)*Math.cos(l)*Math.cos(w)<=0)return null
 return [280+280*zoom*Math.cos(u)*Math.sin(l),280-280*zoom*(Math.sin(u)*Math.cos(w)-Math.cos(u)*Math.cos(l)*Math.sin(w))]
}
function markers(){
 visible=[]
 const boxes=[]
 const active=document.body.classList.contains('atlas')?focusPin:null
 for(let o of (momentPin?[momentPin,...yearPins]:[active,...pins])){
  if(!o)continue
  let xy=project(o);if(!xy)continue
  let [x,y]=xy
  if(Math.hypot(x-280,y-280)>268||visible.some(v=>Math.hypot(x-v.x,y-v.y)<(zoom===1?14:12)))continue
  if(boxes.some(([l,t,r])=>x>l-9&&x<r+9&&Math.abs(y-t-10)<19))continue
  visible.push({x,y,o})
  ctx.beginPath();ctx.arc(x,y,o===active?10:o.walks.length?6:4,0,7)
  ctx.fillStyle=o===active?'white':o.walks.length?'#ffd16b':'#93e3fa'
  ctx.strokeStyle='#071933';ctx.lineWidth=3;ctx.fill();ctx.stroke()
  if(active||detail&&!momentPin||boxes.length>=12||(!momentPin&&zoom<2&&rank(o)>5))continue
  ctx.font='bold 19px Georgia'
  ctx.lineWidth=5;ctx.lineJoin='round';ctx.strokeStyle='#041022';ctx.fillStyle='#fff2cd'
   const w=ctx.measureText(o.name).width
   for(const [l,t] of [[x+10,y-10],[x-w-10,y-10],[x-w/2,y-33],[x-w/2,y+11]]){
    if([l,l+w].some(u=>Math.hypot(u-280,Math.abs(t+10-280)+11)>276))continue
    if(boxes.some(([a,b,r])=>l<r+5&&l+w>a-5&&Math.abs(t-b)<24))continue
    if(visible.some(v=>v.x>l-8&&v.x<l+w+8&&Math.abs(v.y-t-10)<18))continue
    ctx.strokeText(o.name,l,t+16);ctx.fillText(o.name,l,t+16);boxes.push([l,t,l+w]);break
   }

 }
 let a=visible[0]
 if(active&&a?.o===active){
  ctx.font='bold 22px Georgia'
  let width=ctx.measureText(active.name).width+24
  let x=Math.max(4,Math.min(556-width,a.x-width/2)),y=a.y<65?a.y+16:a.y-52
  ctx.fillStyle='#07152eee';ctx.fillRect(x,y,width,36);ctx.fillStyle='#ffe2a2';ctx.fillText(active.name,x+12,y+25)
 }
}
function redraw(){if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;draw()})}}
function scaleGlobe(value){zoom=Math.max(1,Math.min(512,value));$('#scale').textContent=+zoom.toFixed(1)+'×';redraw()}
const touches=new Map()
function distance(){let [a,b]=touches.values();return Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1]))}
cv.onwheel=e=>{e.preventDefault();scaleGlobe(zoom*Math.exp(-e.deltaY*.002))}
cv.onpointerdown=e=>{
 touches.set(e.pointerId,[e.clientX,e.clientY]);cv.setPointerCapture(e.pointerId)
 drag=touches.size===1?[e.clientX,e.clientY,lon,lat]:null
}
cv.onpointermove=e=>{
 if(!touches.has(e.pointerId))return
 let prev=touches.size===2?distance():0
 touches.set(e.pointerId,[e.clientX,e.clientY])
 if(prev)return scaleGlobe(zoom*distance()/prev)
 if(!drag)return
 let factor=115/cv.clientWidth/zoom
 lon=(drag[2]+(drag[0]-e.clientX)*factor/Math.max(.2,Math.cos(lat*rad))+3600)%360
 lat=Math.max(-89,Math.min(89,drag[3]+(e.clientY-drag[1])*factor));redraw()
}
cv.onpointercancel=e=>{touches.delete(e.pointerId);drag=null}
cv.onpointerup=e=>{
 touches.delete(e.pointerId)
 if(!drag)return
 let click=Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<5;drag=null;if(!click)return
 let r=cv.getBoundingClientRect(),x=560*(e.clientX-r.left)/r.width,y=560*(e.clientY-r.top)/r.height
 if(Math.hypot(x-280,y-280)>280)return
 let nearest=visible.map(v=>[Math.hypot(v.x-x,v.y-y),v.o]).sort((a,b)=>a[0]-b[0])[0]
 if(nearest&&nearest[0]<17){if(momentPin)return yearList(nearest[1]);if(zoom<2)scaleGlobe(3);return atlas(nearest[1])}
 let a=(x-280)/280/zoom,b=(280-y)/280/zoom
 let [p,q]=detail?[unmerc(detail.center+(y-280)/detail.size),(lon+(x-280)*360/detail.size+540)%360-180]:coords(a,b,Math.sqrt(Math.max(0,1-a*a-b*b)))
 lon=q;lat=p;scaleGlobe(zoom*1.6)
}
$('#plus').onclick=()=>scaleGlobe(zoom*1.6)
$('#minus').onclick=()=>scaleGlobe(zoom/1.6)
$('#scale').onclick=()=>{lat=momentPin?.p??focusPin?.p??20;lon=momentPin?.q??focusPin?.q??45;scaleGlobe(1)}
const titles=['Observatory','Archive','History','Simulation']
function reset(){clearTimeout(timer);dlg.close();document.body.className='';room=0;walker.style.transition='';x=50;y=10;move();draw();highlight()}
function highlight(){[...nav.children].forEach((b,i)=>b.classList.toggle('active',i===room))}
function show(html){article.innerHTML=html;if(!dlg.open)dlg.showModal()}
const north=new Set('US CA MX CU GL BM BZ GT HN SV NI CR PA BS HT DO JM PR AG AI AW BB BQ CW DM GD GP KN KY LC MF MQ MS SX TC TT VC VG VI BL PM'.split(' '))
function norm(t){return t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()}
function atlas(o){
 if(!document.body.classList.contains('atlas')){reset();document.body.className='atlas';dlg.show()}
 focusPin=o;selected=o.code;lat=o.p;lon=o.q;draw()
 article.innerHTML='<h1></h1><div id="nation"></div><input id="findPlace" placeholder="Find a city or country" aria-label="Find a city or country"><div id="matches"></div><select aria-label="Place"></select><div id="choices"></div><section></section>'
 $('article h1').textContent=o.name
 $('#nation').textContent=names.of(selected)+' · '+Math.abs(lat).toFixed(2)+(lat<0?'° S':'° N')+' · '+Math.abs(lon).toFixed(2)+(lon<0?'° W':'° E')
 let s=$('select'),input=$('#findPlace')
 function list(){
  s.replaceChildren()
  let query=norm(input.value.trim())
  pins.forEach((v,i)=>{
   let label=names.of(v.code)+' · '+v.name
   if(norm(label+' '+v.walks.map(w=>w[2]).join(' ') + (north.has(v.code)?' North America':'')+(v.code==='US'?' USA US United States of America':'')).includes(query))s.add(new Option(label,i,false,v===o))
  })
  $('#matches').textContent=query?s.length+' matches':''
  const choices=$('#choices');choices.replaceChildren()
  const list=query?[...s.options].map(opt=>pins[opt.value]):pins.filter(v=>v.code===selected&&v!==o)
  for(const city of list.sort((a,b)=>a.name.localeCompare(b.name))){
    let btn=document.createElement('button');btn.textContent=city.name;btn.onclick=()=>{scaleGlobe(Math.max(zoom,4));atlas(city)};choices.append(btn)
  }
  s.disabled=!s.length;if(query&&s.length){s.insertBefore(new Option('Choose a match',''),s.firstChild);s.selectedIndex=0}
 }
 list();input.oninput=list
 s.onchange=()=>{if(s.value!=='')atlas(pins[s.value])}
 input.onkeydown=e=>{if(e.key==='Enter'&&s.length)atlas(pins[s.value||s.options[1]?.value])}
 $('section').innerHTML=countryLink(selected)+o.walks.map(([y,r,c,t,p,w])=>'<a class="visit" href="delhi.html?scene='+w+'&year='+y+'">'+(y<0?-y+' BCE':y)+' · '+c+' · '+t+'</a>').join('')+(selected==='IN'?'<a href="india.html">All India walks</a>':'')+'<button id=read>Country history</button><small>Gold pins have 3D walks. Blue pins mark other places. Locations are approximate on this illustrated globe.</small>'
 $('#read').onclick=()=>enter(2,names.of(selected))
 dlg.scrollTop=0
}
$('#explore').onclick=()=>momentPin?yearList():atlas(focusPin||pins.find(p=>p.name==='Delhi'))
$('#close').onclick=reset;dlg.oncancel=e=>{e.preventDefault();reset()}
const countryWalks={...earthRoutes}
capitals.forEach(([code],i)=>countryWalks[code]=archiveWalks[i])
function countryLink(code){
 const w=countryWalks[code]
 return '<a class="visit" href="delhi.html?scene='+w[1]+'">Walk through '+w[2]+' · '+w[3]+' →</a>'
}
function worldDirectory(){
 show('<h1>World walks</h1><small>One featured walk per country or territory. Regional architecture and imagined districts illustrate selected years. Landscapes may differ from actual event locations.</small><input type="search" aria-label="Find a walk" placeholder="Country, year or milestone"><p id="totalWalks"></p><section></section>')
 const field=$('article input')
 field.oninput=()=>{
  const q=norm(field.value.trim())
  const hits=codes.filter(k=>norm([names.of(k),k,...countryWalks[k].slice(2,5),k==='GB'?'UK':k==='US'?'USA':''].join(' ')).includes(q))
  $('#totalWalks').textContent=hits.length+' of '+codes.length+' walks'
  $('article section').innerHTML=hits.map(k=>{
   const w=countryWalks[k]
   return '<a class="visit" href="delhi.html?scene='+w[1]+'">'+names.of(k)+' · '+w[3]+'<br><small>'+w[4]+'</small></a>'
  }).join('')
 }
 field.oninput();dlg.scrollTop=0;field.focus()
}
function walkLink(country){
 const walk=archiveWalks.find(w=>w[0]===country)
 return walk?'<a class="visit" href="delhi.html?scene='+walk[1]+'">Walk through '+walk[2]+' · '+walk[3]+' →</a>':''
}
function library(filter){if(room===2)return timelines(filter);
show('<h1>'+titles[room]+'</h1><button onclick="worldDirectory()">Browse all world walks →</button><input placeholder="Search records" aria-label="Search records"><section></section>')
let f=$('article input');f.value=filter;f.oninput=()=>{let list=records.filter(r=>(room===2||r[1]!=='1991')&&norm(r.join(' ')+' '+(archiveWalks.find(w=>w[0]===r[0])?.[2]||'')).includes(norm(f.value.trim()))).sort((a,b)=>room===2?a[1]-b[1]:a[0].localeCompare(b[0]))
$('section').innerHTML=list.map(([n,d,t,p,url])=>'<details><summary style="cursor:pointer;padding:15px 0;border-bottom:1px solid #fff3">'+(room===2?d+' · '+n:n+' · '+d)+' — '+t+'</summary><p>'+p+'</p><a target="_blank" href="'+url+'">Visit institution</a></details>'+walkLink(n)).join('')||'No matching entries in this starter collection. <button onclick="library(\'\')">All records</button>'};f.oninput()}
// Branches are authored counterfactuals. Two decisions compose a timeline.
const scenarios=[
 ['Republic Day is approaching. What if India postponed the Constitution’s start?','Keep the interim rules','Publish a transition timetable','Provinces have time to prepare, but rights under the new Constitution remain on hold.','People know when the new rules begin, but a tight deadline strains local offices.','Open district hearings','Train court clerks','Village petitions shape the transition. Disagreements over language slow consensus.','Courts prepare consistent procedures. Remote communities have less say in the rollout.'],
 ['What if the states delayed ratifying the Bill of Rights?','Seek state guarantees','Push for a national vote','Local safeguards develop unevenly. A printer faces different rules across state lines.','A shared standard looks possible, but delegates disagree over its wording.','Focus on press freedoms','Prioritize fair trials','Publishers gain a clearer defence while courtroom protections remain unsettled.','Defendants gain procedural protections while printers still face uncertain restrictions.'],
 ['What if Japan had phased in the 1947 constitution?','Begin in local councils','Begin in parliament','Councils test new procedures, but participation varies by district.','National rules take shape quickly. Local officials need guidance.','Hold public workshops','Publish a common handbook','Residents debate the reforms directly. The rollout takes longer.','Officials get consistent instructions. Citizens have fewer chances to question them.'],
 ['What if France had kept a stronger parliament in 1958?','Build a broad coalition','Form a minority cabinet','More parties share power, but the budget stalls in negotiations.','Ministers act quickly but need outside votes to pass a budget.','Negotiate a short budget','Call for an election','Public services continue while the long-term dispute remains open.','Voters get a say, but the cabinet risks another divided assembly.'],
 ['What if South Africa extended negotiations over its 1996 constitution?','Reopen public submissions','Set a firm negotiating deadline','More communities submit proposals. Negotiators need time to reconcile them.','The drafting team narrows the remaining disputes. Some communities feel excluded.','Fund local legal advice','Launch a national information campaign','Local advisers help residents bring claims, but coverage is uneven.','More people hear about their rights, but practical legal support remains scarce.']
]
function simulate(){
 show('<h1>Simulation</h1><button onclick="worldDirectory()">Browse all world walks →</button><a class="visit" href="india.html">Explore India · '+events.length+' historical walks →</a><h2>Archive walks</h2><small>Explore five artistic reconstructions. Walk up to a resident and press E to talk.</small>'+archiveWalks.map(w=>walkLink(w[0])).join('')+'<h2>What if history changed?</h2><p>Choose a country, then make two decisions. Each choice reveals one imagined consequence.</p><small>Fictional scenarios, not forecasts.</small><section></section>')
 records.slice(0,5).forEach(([country,date,title],i)=>{
  const b=document.createElement('button')
  b.textContent=country+' · '+date+' — '+title
  b.onclick=()=>branch(i,[])
  $('article section').append(b)
 })
 dlg.scrollTop=0
}
function branch(i,path){
 const [country,date,title,fact,url]=records[i],s=scenarios[i]
 show('<h1>'+country+' · '+date+'</h1>'+walkLink(country)+'<small>Historical record</small><p>'+fact+'</p><h2>'+s[0]+'</h2><section></section><button id="backSim">All simulations</button>')
 const panel=$('article section')
 path.forEach((choice,j)=>{
  const offset=j*4+choice
  panel.innerHTML+='<p class="event"><b>'+s[1+offset]+'</b>'+s[3+offset]+'</p>'
 })
 if(path.length<2){
  panel.insertAdjacentHTML('beforeend','<small>Decision '+(path.length+1)+' of 2</small>')
  for(const choice of [0,1]){
   const b=document.createElement('button')
   b.textContent=s[1+4*path.length+choice]
   b.onclick=()=>branch(i,[...path,choice]);panel.append(b)
  }
 }else panel.insertAdjacentHTML('beforeend','<p>End of this imagined timeline · <a target="_blank" rel="noopener" href="'+url+'">Explore the historical record</a></p>')
 if(path.length){
  const b=document.createElement('button');b.textContent='Change last decision'
  b.onclick=()=>branch(i,path.slice(0,-1));panel.append(b)
 }
 $('#backSim').onclick=simulate
 dlg.scrollTop=0
}
function enter(i,f=''){reset();if(!i){slider.value=slider.max;changeEra();return}room=i;highlight();walker.style.transition='all .65s';x=[5,19,81,95][i];y=31;move();timer=setTimeout(()=>i===3?simulate():library(f),660)}
titles.forEach((t,i)=>{let b=document.createElement('button');b.textContent=t;b.onclick=()=>enter(i);nav.append(b)})
function move(){walker.style.left=x+'%';walker.style.bottom=y+'%';walker.style.transform='translateX(-50%) scale('+(1-(y-10)/55)+')';walker.style.transformOrigin='bottom'}
$('#help').onclick=()=>{reset();show('<h1>Controls</h1>Drag Earth to rotate it. Click a location to open the atlas.<p>Move with WASD or arrow keys. Walk forward on the left for Archive, middle for History or right for Simulation. Press E to enter or choose a pillar.</p>Press Escape to return.')}
onkeydown=e=>{if(e.key==='Escape')return reset();if(dlg.open||e.target===slider)return;let k=e.key.toLowerCase();if(k==='e')return enter(x<35?1:x>65?3:2);x=Math.max(7,Math.min(93,x+(['d','arrowright'].includes(k)-['a','arrowleft'].includes(k))*3));y=Math.max(4,y+(['w','arrowup'].includes(k)-['s','arrowdown'].includes(k))*2);move();if(y>=31)enter(x<35?1:x>65?3:2)}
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
// Curved brass collars with a shared cylindrical highlight.
for(const [y,r,h] of [[143,65,13],[157,61,7],[697,61,8],[708,65,14],[791,61,9],[806,66,19]]){
 const mid=x+57.5
 const metal=c.createLinearGradient(mid-r,0,mid+r,0)
 ;['#100e1a','#97653a','#ffe4a0','#a37446','#39283a','#080e20'].forEach((v,i)=>metal.addColorStop(i/5,v))
 c.beginPath();c.moveTo(mid-r,y)
 c.bezierCurveTo(mid-r,y+13,mid+r,y+13,mid+r,y)
 c.lineTo(mid+r,y+h);c.bezierCurveTo(mid+r,y+h+13,mid-r,y+h+13,mid-r,y+h)
 c.closePath();c.fillStyle=metal;c.fill()
}
c.beginPath();c.arc(0,635,x,Math.PI*1.5,Math.PI*2);c.lineWidth=23;c.strokeStyle='#101527';c.stroke();c.lineWidth=2;c.strokeStyle='#be995b';c.stroke()
let l=c.createRadialGradient(x+57,530,0,x+57,530,160);l.addColorStop(0,'#fff4c5');l.addColorStop(.12,'#f8a43699');l.addColorStop(1,'#e97e2400');c.fillStyle=l;c.fillRect(x-110,370,330,320);c.fillStyle='#ffe3a6';c.fillRect(x+52,489,10,80)}
c.restore()}
document.body.style.background='url('+bg.toDataURL()+') center / 100% 100%'}
paint()
function timelines(filter){
show('<h1>History</h1><small>'+codes.length+' countries and territories · Selected milestones</small><input type=search aria-label="Search history" placeholder="City, country, region or event"><select aria-label="History by country"></select><section></section>')
const field=$('article input'),menu=$('select'),panel=$('section')
function render(){
const k=menu.value
if(!k){panel.textContent='No matching place. Try a shorter name.';return}
selected=k
const n=names.of(k),items=(milestones[k]||[]).slice()
for(const [country,date,title,desc] of records)if(country===n&&!items.some(x=>x.startsWith(date+' ')))items.push(date+' '+desc)
panel.innerHTML='<h2>'+n+'</h2>'+items.sort((a,b)=>parseInt(a)-parseInt(b)).map(item=>'<p class="event"><b>'+parseInt(item)+'</b>'+item.slice(item.indexOf(' ')+1)+'</p>').join('')+'<a target="_blank" rel="noopener" href="https://en.wikipedia.org/wiki/'+encodeURIComponent(({US:'United States',GB:'United Kingdom',CG:'Republic of the Congo',CD:'Democratic Republic of the Congo',PS:'State of Palestine',TR:'Turkey',CI:'Ivory Coast',VA:'Vatican City',GE:'Georgia (country)'})[k]||n)+'#History">Further reading on Wikipedia</a><button id="locate">Show on Earth</button>'
panel.insertAdjacentHTML('afterbegin',countryLink(k))
const city=matched.find(o=>o.code===k)
const walks=k==='IN'?events.filter(w=>query&&(w.slice(0,4).some(t=>norm(t).includes(query))||matched.some(o=>o.walks.includes(w)))):[]
if(city||walks.length){
 const block=document.createElement('div')
 if(city)block.innerHTML='<h2>'+city.name+' · '+n+'</h2><small>Local walks where available, followed by country history.</small>'
 for(const [y,r,c,t,,scene] of walks){
  const a=document.createElement('a')
  a.className='visit';a.href='delhi.html?scene='+scene+'&year='+y
  a.textContent=(y<0?-y+' BCE':y)+' · '+c+' · '+t
  block.append(a)
 }
 panel.prepend(block)
}
$('#locate').onclick=()=>{
 if(momentPin){slider.value=slider.max;changeEra()}
 const target=city||pins.find(o=>o.code===k)
 if(target){scaleGlobe(4);atlas(target)}
}
}
let matched=[],query=''
function populate(){
 query=norm(field.value.trim())
 const q=query==='bangalore'?'bengaluru':query==='madras'?'chennai':query
 matched=q?pins.filter(o=>norm(o.name).includes(q)||o.walks.some(w=>w.slice(0,4).some(t=>norm(t).includes(q)))).sort((a,b)=>Number(norm(b.name)===q)-Number(norm(a.name)===q)):[]
 const alias=({usa:'US','u.s.a.':'US',uk:'GB',bharat:'IN',bangalore:'IN',madras:'IN'})[q]
 const keys=new Set([...(alias&&codes.includes(alias)?[alias]:[]),...codes.filter(k=>norm(names.of(k))===q||k.toLowerCase()===q),...matched.map(o=>o.code),...codes.filter(k=>norm(names.of(k)).includes(q))])
 menu.replaceChildren(...[...keys].map(k=>new Option(names.of(k),k)))
 if(!q)menu.value=selected
 render()
}
menu.onchange=render;field.oninput=populate;populate()
}
const stageEl=$('#stage'),pause=$('#motion')
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches,restUntil=0
function syncMotion(){
 stageEl.classList.toggle('still',paused)
 pause.textContent=paused?'Resume motion':'Pause motion'
}
pause.onclick=()=>{paused=!paused;restUntil=0;syncMotion()}
syncMotion()
for(let i=0;i<42;i++){
 const fleck=document.createElement('span')
 fleck.className='fleck'
 fleck.style.cssText='left:'+Math.random()*100+'%;animation-duration:'+(8+Math.random()*14)+'s;animation-delay:-'+Math.random()*20+'s'
 stageEl.prepend(fleck)
}
for(let type of ['pointerdown','pointermove','wheel'])cv.addEventListener(type,()=>restUntil=Date.now()+8000)
let lastSpin=performance.now()
setInterval(()=>{
 const now=performance.now(),dt=Math.min(now-lastSpin,150);lastSpin=now
 if(momentPin||paused||document.hidden||dlg.open||touches.size||zoom>1||Date.now()<restUntil||cv.matches(':hover'))return
 lon=(lon+dt*.003+360)%360;redraw()
},85)
const tip=$('#pinTip')
cv.addEventListener('pointermove',e=>{
 const r=cv.getBoundingClientRect()
 let v=visible.find(v=>Math.hypot((e.clientX-r.left)*560/r.width-v.x,(e.clientY-r.top)*560/r.height-v.y)<13)
 tip.hidden=!v||!!drag
 if(v){tip.textContent=v.o.name+' · '+names.of(v.o.code);tip.style.left=Math.max(92,Math.min(innerWidth-92,e.clientX))+'px';tip.style.top=(e.clientY-45)+'px'}
})
cv.addEventListener('pointerleave',()=>tip.hidden=true)
cv.addEventListener('pointerdown',()=>tip.hidden=true)
// Four fluted shafts beneath stationary capitals. The flutes move around
// the cylinder using a repeated brass and lapis texture.
for(const left of [1.948,16.01,77.99,92.052]){
 const shaft=document.createElement('div')
 shaft.className='shaft'
 shaft.style.left=left+'%'
 shaft.setAttribute('aria-hidden','true')
 const drum=document.createElement('div')
 drum.className='drum'
 for(let i=0;i<16;i++){
  const face=document.createElement('span')
  face.style.transform='rotateY('+i*22.5+'deg) translateZ(2.92vw)'
  drum.append(face)
 }
 shaft.append(drum)
 stageEl.insertBefore(shaft,stageEl.firstChild)
}

if(location.hash==='#walks')worldDirectory()
if(location.hash==='#archive')enter(1)
