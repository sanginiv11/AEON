const canvas=document.querySelector('canvas'),hardware=canvas.getContext('webgl',{antialias:true}),note=document.querySelector('aside')
const gl=hardware||new Proxy({},{get:()=>()=>true})
const program=gl.createProgram()
function shader(type,src){let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(program,s)}
shader(gl.VERTEX_SHADER,`attribute vec3 p,c; uniform vec3 eye;uniform vec4 angle;uniform float aspect;varying vec3 col;
void main(){vec3 v=p-eye;float z=v.x*angle.x-v.z*angle.y;float d=z*angle.w+v.y*angle.z;
gl_Position=vec4(1.52*(v.x*angle.y+v.z*angle.x)/aspect,1.52*(v.y*angle.w-z*angle.z),1.002*d-.12,d);
col=mix(c,vec3(1.,.84,.65),smoothstep(6.,57.,length(v))*.76);}`)
shader(gl.FRAGMENT_SHADER,'precision mediump float;varying vec3 col;void main(){gl_FragColor=vec4(col,1.);}')
gl.linkProgram(program);gl.useProgram(program);gl.enable(gl.DEPTH_TEST)
const U=n=>gl.getUniformLocation(program,n),sin=Math.sin,cos=Math.cos,pi=Math.PI
let data=[],walls=[]
function quad(a,b,c,d,color,f=1){
 // Bake subtle variation into stone, timber and plaster on both renderers.
 if(Math.abs(a[1]-b[1])<.001 && Math.abs(b[1]-c[1])>.01)
   f*=.96+.04*Math.sin(a[0]*17+a[2]*11+a[1]*4)
 let n=parseInt(color,16),rgb=[n>>16,n>>8&255,n&255].map(v=>v*f/255);for(let v of [a,b,c,a,c,d])data.push(...v,...rgb)}
function box(x,y,z,w,h,l,c,solid=false){
let a=x-w/2,b=x+w/2,r=z-l/2,s=z+l/2,t=y+h
if(solid)walls.push([a-.32,b+.32,r-.32,s+.32])
let A=[a,y,r],B=[b,y,r],C=[b,y,s],D=[a,y,s],E=[a,t,r],F=[b,t,r],G=[b,t,s],H=[a,t,s]
quad(A,B,F,E,c,.69);quad(B,C,G,F,c,.93);quad(C,D,H,G,c,.83);quad(D,A,E,H,c,.61);quad(E,F,G,H,c,1.13);quad(A,B,C,D,c,.48)}
function ring(x,y,z,r,h,t,c){for(let i=0;i<16;i++){let a=i*pi/8,b=a+pi/8;let v=(q,r,y)=>[x+r*cos(q),y,z+r*sin(q)];quad(v(a,r,y),v(b,r,y),v(b,t,y+h),v(a,t,y+h),c,.82+.24*cos(a-.5))}}
const red='bd6040',white='ffe1ab',wood='754333',gold='edac41',dark='38252b',teal='247977'
function dome(x,y,z,r){let last=1;for(let i=1;i<=8;i++){let a=i/8,t=Math.sqrt(1-a*a)*(1+.24*a);ring(x,y+(i-1)*r/7,z,last*r,r/7,t*r,white);last=t}ring(x,y+r*8/7,z,.12*r,.6*r,0,gold)}
function tower(x,z,h){ring(x,0,z,1.35,h,1.12,red);for(let y of [1,h-1,h])ring(x,y,z,1.4,.23,1.4,white);for(let i=0;i<8;i++)ring(x+cos(i*pi/4),h,z+sin(i*pi/4),.1,1.6,.1,red);ring(x,h+1.6,z,1.5,.2,1.5,red);dome(x,h+1.8,z,1.2)}
const key=new URLSearchParams(location.search),kind=key.get('scene')||'delhi'
const settings={
tawang:['Tawang · c. 1680','Mountain monastery','Painter','We grind the pigment and test it on a scrap before painting a panel.'],
pool:['Amritsar · 1790','Sacred pool','Embroiderer','Travellers bring new patterns to my workshop. I keep a small sampler for each one.'],
tram:['Calcutta · 1905','Swadeshi cloth district','Cloth seller','Customers ask where the cloth was woven. Some now insist on cloth made here.'],
salt:['Dandi · 1930','Salt coast','Salt worker','Sun and wind evaporate the water. Salt crystals form as the brine grows stronger.'],
stone:['Dholavira · c. 2500 BCE','Khadir island','Water carrier','When the rains come, channels carry water toward the reservoirs. Every dry season reminds us why we keep them clear.','c5986a'],
stupa:['Sanchi · c. 250 BCE','Mauryan period','Mason','The earthen mound rises in layers. Brickwork gives it a lasting outer face.','be8054'],
temple:key.get('year')==='1010'?['Thanjavur · 1010','Chola period','Sculptor','Each course of stone is a little narrower than the one below. Look up at the shape that makes.','ad7146']:['Hampi · 1520','Vijayanagara','Stoneworker','A row of pillars keeps the roof up and the market shaded during the hottest hours.','ae8268'],
coast:['Kozhikode · 1498','Malabar coast','Trader','The monsoon winds set our sailing calendar. Pepper waits in storehouses for ships bound west.','945339'],
pink:['Jaipur · 1727','Planned capital','Surveyor','A taut cord helps us mark straight streets. We leave space for the shops along each side.','c88654'],
wood:['Pune · 1732','Peshwa period','Carpenter','The upper floor rests on timber beams. Inside the house, rooms face a courtyard.','935438']}
const route=earthRoutes[kind.slice(6)]&&kind.startsWith("world-")?earthRoutes[kind.slice(6)]:null
const archiveScene=route||archiveWalks.find(w=>w[1]===kind)
if(archiveScene)settings[kind]=[archiveScene[2]+' · '+archiveScene[3],archiveScene[4]]
const idx=events.findIndex(e=>e[5]===kind&&e[0]===key.get('year'))
const record=kind.startsWith('visit')?events[idx]:null
if(record)settings[kind]=[record[2]+' · '+(record[0]<0?-record[0]+' BCE':record[0]),record[3]]
const setting=settings[kind]
if(setting){
document.title=setting[0]+' | AEON'
document.querySelector('strong').textContent=setting[0]
document.querySelector('small').textContent=setting[1]+' · Artistic interpretation'
document.body.style.background='linear-gradient(#538fa6,#ffe1ad 56%,#b98554)'
}
if(route){document.querySelector('a').href='./#walks';document.querySelector('a').textContent='World walks'}else if(archiveScene){document.querySelector('a').href='./#archive';document.querySelector('a').textContent='All archive walks'}else if(key.has('scene')){document.querySelector('a').href='india.html';document.querySelector('a').textContent='India timeline'}
const place=kind==='temple'?(key.get('year')==='1010'?'chola':'hampi'):kind
let residents=[]
if(setting&&!archiveScene){
const B=box,R=ring,W=white,D=dark,T=wood,G=gold
let seed=23;function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
const palettes={tawang:['839784','516da7','e4eff9'],pool:['dfbd95','9c608b','ffce86'],tram:['857976','65798c','ecd6ab'],salt:['e9cd97','6893b2','ffcf91'],stone:['d5ac74','759bad','ffe2a5'],stupa:['88a260','90bccf','ffebc3'],coast:['eac48a','3898bb','fff3d1'],wood:['bb8263','837694','ffb776'],pink:['d3976f','6491bd','ffdfac'],chola:['ce9966','d77a52','ffda81'],hampi:['ca9467','6988a7','fbd6ad']}
let [soil,sky,horizon]=palettes[place]||[['bf986a','7293bf','ffe7c4'],['a9ac68','446891','ffdb96'],['d5b897','bd745e','ffe0a0'],['99a668','597baa','d7efff']][idx%4]
document.body.style.background='linear-gradient(#'+sky+',#'+horizon+' 54%,#'+soil+')'
B(0,-.4,0,110,.39,110,soil)
function block(x,z,w,h,l,c){B(x,0,z,w,h,l,c,true)}
function roof(x,y,z,w,l,h,c){for(let i=0;i<8;i++)B(x,y+i*h/8,z,w-i*w/13,h/8+.01,l-i*l/10,c)}
function hill(x,z,r,h,c){R(x,-.2,z,r,h,.05,c)}
function tree(x,z,h,palm=false){
block(x,z,.32,h,.32,T)
if(palm)for(let i=0;i<10;i++){let a=i*.628,u=cos(a),v=sin(a);quad([x,h,z],[x+1.4*u-.43*v,h+.54,z+1.4*v+.43*u],[x+3*u,h-.7,z+3*v],[x+1.4*u+.43*v,h+.54,z+1.4*v-.43*u],i%2?'376643':'608342')}
else for(let i=0;i<5;i++){let a=x+cos(i*1.3),b=z+sin(i*1.3),c=['617f38','335942','779744'][i%3];R(a,h-2,b,.3,1.4,1.7,c);R(a,h-.6,b,1.7,1.8,.1,c)}}
function path(x,z,w,l,c){B(x,-.012,z,w,.014,l,c)}
function post(x,z,h,c){block(x,z,.35,h,.35,c);for(let y of [0,.32,h-.6,h-.25])B(x,y,z,.64,.23,.64,c)}
function guide(x,z,n,t){residents.push([x,z,n,t])}
function local(x,z){guide(x,z,setting[2],setting[3])}
for(let i=0;i<180;i++)B(rnd()*22-11,-.01,rnd()*40-20,.04+rnd()*.22,.018,.07,'996a46')
if(record){
 seed=101+idx*23
 const sand='cf9766',brick='ad5439',ash='889297',leaf='5a8443',milk='f4e9cc'
 function ridge(snow=false){
  for(let i=-6;i<=6;i++){let h=8+rnd()*17;hill(i*6,-28,10,h,snow?'768898':'547862');if(snow)R(i*6,h*.7-.2,-28,3,h*.3,0,milk)}
 }
 function grove(n=12,side=1,palm=false){
  for(let i=0;i<n;i++)tree(side*(5+rnd()*7),rnd()*36-18,4+rnd()*4,palm)
 }
 function water(side=0){
  let x=side*23,z=side?0:-25
  block(x,z,side?36:85,.035,side?85:34,'32869a')
  for(let i=0;i<130;i++)B(x+rnd()*34-17,.05,z+rnd()*32-16,.4+rnd()*2,.01,.048,'9ed5cc')
 }
 function sail(x,z){B(x,.16,z,5,.65,1.7,T);R(x,.7,z,.08,5,.08,T);quad([x,5.7,z],[x-2,1,z],[x+2,1,z],[x,5.7,z],milk)}
 function hall(x,z,w,h,c,style='flat'){
 block(x,z,w,h,4,c)
 for(let y=0;y<h-1.9;y+=2.8)for(let i=1;i<w;i+=1.6){
 let u=x-w/2+i
 B(u,y+.5,z+2.04,.85,1.4,.1,D);B(u,y+1.94,z+2.09,1.2,.12,.3,milk)}
 B(x,h,z,w+.6,.24,4.7,milk)
 if(style==='roof')roof(x,h+.24,z,w+1,5,1.7,brick)
 if(style==='cupola')dome(x,h+.24,z,Math.min(2.6,w/3))
 if(style==='porch'){for(let u=1;u<w;u+=2)post(x-w/2+u,z+3,h,milk);B(x,h,z+2.6,w+.7,.37,2,milk)}
 }
 function huts(s,n=4){for(let i=0;i<n;i++){let z=i*7-12;block(s*7,z,3.8,2.3,4,T);roof(s*7,2.3,z,5,5,2,'cc994a')}}
 function flags(z){for(let s of [-1,1])post(4*s,z,4,T);for(let i=-8;i<8;i++)B(i*.5,2.9+i*i*.01,z,.46,.68,.04,[teal,G,red,W,'5b63ab'][(i+8)%5])}
 function gate(z,c){for(let s of [-1,1]){block(3*s,z,2,5,2,c);R(3*s,5,z,1.4,1.7,.05,G)}B(0,4,z,8,1.3,2,c)}
 function assembly(z){for(let i=0;i<5;i++)for(let s of [-1,1]){block(s*3,z+i*2,3,.52,.55,T);B(s*3,.51,z+i*2+.25,3,.5,.09,T)}B(0,0,z-2,5,.7,2,T)}
 function road(){path(0,0,7,42,'555b64');for(let i=-9;i<=9;i++)B(0,.01,i*2,.1,.01,.95,milk)}
 function rock(x,z,r){block(x,z,r,.12,r,'836453');R(x,0,z,r*.63,r*.73,r*.45,'947465');R(x,r*.73,z,r*.45,r*.28,0,'ba9277')}
 function column(x,z,h){post(x,z,h,sand);R(x,h,z,.6,.45,.3,G)}
 function field(z){for(let i=-7;i<=7;i++)B(i,.01,z,.85,.08,5,i%2?'b6b753':leaf)}
 function beacon(x,z){block(x,z,2,.35,2,ash);for(let i=0;i<6;i++)R(x,i*1.2,z,1.4-i*.1,1.2,1.3-i*.1,i%2?milk:red);R(x,7.2,z,1,.85,1,G);R(x,8.05,z,1.4,1,0,T)}
 function banner(z){post(0,z,8,ash);[G,milk,leaf].forEach((c,i)=>B(1.35,7.5-i*.56,z,2.7,.56,.06,c));B(1.35,7.1,z+.05,.3,.3,.05,'203b78')}
 switch(idx){
 case 1:ridge();water(1);rock(-2,1,5);grove(9,-1);for(let i=0;i<8;i++)B(-2,1+i*.2,3.65,2.3,.05,.05,T);break
 case 3:water(-1);sail(-9,1);for(let j=0;j<5;j++)for(let i=0;i<3;i++)column(1+i*3,5-j*4,5);B(4,5.5,-3,10,.4,20,T);gate(-15,T);break
 case 4:water();sail(-4,-11);field(-3);huts(1,3);grove(10,-1);flags(7);break
 case 5:ridge(true);for(let s of [-1,1])for(let i=0;i<8;i++)column(s*6,i*3-12,5);hall(0,-13,8,8,ash);roof(0,8,-13,10,7,5,'897358');gate(2,sand);break
 case 7:ridge(true);flags(6);flags(-3);hall(-4,-9,7,4,milk);hall(4,-12,6,5,brick);for(let i=0;i<4;i++){R(4,.1,i*2,1,1.8,.4,W);R(4,1.9,i*2,.5,1,0,G)}break
 case 8:for(let i=0;i<5;i++){R(-4,i*3,-6,2-i*.3,3,1.7-i*.3,brick);R(-4,i*3+2.8,-6,2.2-i*.3,.24,2.2-i*.3,W)}gate(-11,brick);for(let i=0;i<7;i++)column(5,i*3-9,4);break
 case 9:ridge();water(1);field(2);field(-7);huts(-1);sail(8,-4);break
 case 10:for(let i=0;i<23;i++)rock((i%2?1:-1)*(5+rnd()*6),rnd()*32-16,2+rnd()*4);gate(-5,T);hill(0,-20,9,11,sand);break
 case 12:water();sail(1,-12);sail(-9,-18);grove(8,1,true);hall(-6,-4,5,4,W,'roof');gate(4,brick);break
 case 14:field(-12);for(let i=0;i<7;i++)R(i*2-6,0,-5,1.4,2.5,0,i%2?sand:milk);tree(-5,6,7);tree(6,9,5);break
 case 15:hall(0,-14,15,5,brick,'porch');for(let i=0;i<5;i++){let w=10-i*1.6;for(let s of [-1,1])post(-3+w*s/2,-4,2+i*2,brick);B(-3,2+i*2,-4,w+1,.3,w,brick)}dome(-3,10.3,-4,1);break
 case 16:for(let s of [-1,1])for(let k of [-1,1])tower(s*4,k*4,10);B(0,6,0,9,2,9,W);gate(-14,sand);break
 case 18:ridge();for(let s of [-1,1])for(let i=0;i<11;i++)block(s*6,i*3-14,2,2+i%2,3,'785449');gate(-9,T);post(0,-14,10,T);B(1.4,9,-14,2.8,1.4,.1,'ef8027');break
 case 22:water(-1);for(let i=0;i<5;i++)for(let j=0;j<3;j++)tree(j*4-3,i*5-13,5);break
 case 23:water(1);sail(10,-8);for(let i=-2;i<=2;i++)hall(-7,i*7,5,5,i%2?milk:'e7bc61','porch');break
 case 25:huts(-1);field(0);tree(4,4,7);gate(-12,T);break
 case 26:ridge();grove(12,1);grove(12,-1);for(let s of [-1,1])for(let i=0;i<16;i++)block(s*2,i-9,.16,1.4,.16,T);path(0,-1,4,16,T);break
 case 27:huts(1);huts(-1);tree(0,-3,8);field(-15);break
 case 28:road();for(let s of [-1,1])hall(s*6,-6,7,3,brick,'roof');grove(8,1);break
 case 29:gate(4,brick);hall(0,-14,16,6,sand,'porch');tower(-6,-3,8);break
 case 30:assembly(-5);hall(0,-12,14,7,W,'porch');grove(6,1,true);break
 case 31:ridge();hall(0,-10,11,4,red,'roof');flags(1);grove(8,-1);break
 case 33:for(let s of [-1,1])for(let j=-4;j<=4;j++)hall(s*7,j*4,5,9,'954531');tower(0,-19,10);break
 case 34:grove(19,-1);grove(18,1);huts(1,2);rock(0,-7,4);break
 case 35:for(let s of [-1,1]){block(s*8,0,1,5,38,brick);block(0,s*19,17,5,1,brick)}tree(-4,-6,6);path(0,0,4,36,'d3b18c');break
 case 36:ridge();grove(16,1);water(-1);rock(1,2,3);huts(1,2);break
 case 38:ridge(true);water(1);grove(12,-1);tree(1,-5,7);break
 case 39:assembly(0);grove(9,-1,true);grove(9,1,true);hall(0,-17,14,8,milk);break
 case 40:for(let s of [-1,1])for(let i=0;i<6;i++)R(5*s,0,i*5-13,2.4,3,0,milk);path(0,0,4,39,'b79775');break
 case 41:ridge(true);for(let j=-2;j<=2;j++)hall(j*5,-11+Math.abs(j)*4,5,5,W,'roof');grove(7,-1);break
 case 42:hall(0,-12,18,5,milk,'porch');dome(0,5.25,-12,3);for(let s of [-1,1])dome(s*7,5.25,-12,1.6);field(3);break
 case 43:hall(0,-15,20,6,sand,'cupola');banner(-5);for(let s of [-1,1])for(let i=-3;i<4;i++)column(s*6,i*4,3);break
 case 44:road();for(let s of [-1,1])for(let j=0;j<4;j++)hall(s*8,j*8-12,7,4+j*2,ash);break
 case 45:water();grove(9,-1,true);grove(8,1,true);sail(-2,-11);sail(6,-14);break
 case 46:water(-1);sail(-10,-4);hall(2,-11,9,6,milk,'roof');grove(10,1,true);banner(-6);break
 case 47:ridge();huts(-1);flags(4);hall(3,-8,8,4,T,'roof');break
 case 48:ridge(true);road();flags(-4);flags(9);for(let s of [-1,1])hall(s*7,-12,6,7,s===1?brick:milk,'roof');break
 case 49:ridge();for(let j=-2;j<=2;j++)hall(j*5,-10+j*2,4,4+j,teal,'roof');grove(7,1);break
 case 50:road();hall(0,-15,16,9,sand,'porch');for(let s of [-1,1]){hall(s*7,2,5,6,W);tree(s*5,9,6)}break
 case 51:grove(9,-1);hall(2,-10,13,6,brick,'porch');banner(-4);field(3);break
 case 52:road();for(let i=-3;i<=3;i++){hall(i*5,-17,4,10+rnd()*16,teal);tree(i*4,-10,5)}banner(-3);break
 case 53:water(1);beacon(-2,-4);block(-7,0,3,4,35,'765449');grove(5,-1,true);break
 case 54:water();block(0,-4,6,1,5,ash);R(0,1,-4,1,10,1,milk);R(0,11,-4,1,2,0,W);for(let s of [-1,1]){R(s,1,-4,.5,6,.5,milk);R(s,7,-4,.5,1,0,red)}for(let j=0;j<8;j++)B(-3,1+j*1.5,-5,2,1.5,2,j%2?W:red);grove(5,1,true);break
 }
 guide(-1.6,11,'History',record[4])
}

if(place==='tawang'){
 for(let i=-6;i<=6;i++){
  let h=14+rnd()*15
  hill(i*7,-29,11,h,'627a91')
  R(i*7,h*.65-.2,-29,3.88,h*.35,.03,'f1f6fa')
 }
 for(let s of [-1,1]){
  for(let j=0;j<18;j++){let x=s*(8+rnd()*7),z=rnd()*42-21
   block(x,z,.25,3,.25,T)
   for(let k=0;k<3;k++)R(x,1+k*1.15,z,1.7-k*.28,3,0,'285354')}
  block(s*5,-6,5,5,6,W)
  roof(s*5,5,-6,6,8,1.6,'683331')
  for(let j=0;j<6;j++)B(s*(3+j*.78),2,-2.95,.47,1.6,.15,D)
  block(s*4,7,.15,5,.15,T)
 }
 for(let i=-10;i<10;i++){let x=i*.4,y=3.4+.014*i*i
  B(x,y,7,.39,.62,.04,['b83e37','f5c952','29795a','4272b0',W][(i+10)%5])}
 path(0,2,3.5,40,'a59887')
 block(0,-12,10,8,6,'982f2c')
 for(let j=0;j<3;j++){B(0,2+j*2.5,-12,11,.32,7,G);for(let i=-3;i<=3;i++)B(i*1.3,.5+j*2.5,-8.95,.7,1.4,.2,D)}
 roof(0,8,-12,13,9,2,G);roof(0,10,-12,7,5,1.6,'bb632c')
 local(-2,9);guide(1.8,-5,'Carpenter','Follow the projecting roof edges. They carry rain away from the painted walls.')
}
if(place==='pool'){
 for(let s of [-1,1]){
  block(3.9*s,-1,4.8,.035,22,'26788b')
  for(let i=0;i<90;i++)B(s*(2+rnd()*3.9),.04,rnd()*21-11,.2+rnd(),.01,.045,i%3?'6eb5af':'ecd69e')
  for(let j=-4;j<=4;j++){
   block(s*10,j*4,2,4,3.99,'dac5a3')
   post(s*7.7,j*4,3.4,W);B(s*8.4,3.4,j*4,2.8,.25,4,W)
   B(s*8.95,.1,j*4+1, .2,2.7,1.4,T)
  }
  for(let j=-11;j<=9;j+=2)block(s*1.33,j,.12,.65,.12,W)
 }
 path(0,-1,2.8,22,'fff1cf')
 block(0,-5,6,4,6,'d6a375')
 for(let i=-2;i<=2;i++){B(i,0,-1.94,.65,2,.15,D);R(i,2,-1.9,.35,.5,.01,T)}
 B(0,4,-5,7,.32,7,W);dome(0,4.32,-5,2.15)
 for(let x of [-2.6,2.6])for(let z of [-7.6,-2.4])dome(x,4.32,z,.57)
 for(let i=-4;i<=4;i++)block(i*3,-18,3,4+rnd()*3,3,'bd7953')
 local(-3,12);guide(7,2,'Pilgrim','I walked around the pool first. From here the shrine looks as though it floats.')
}
if(place==='tram'){
 for(let s of [-1,1]){
  for(let x of [.8,2.6])B(s*x,.01,0,.1,.035,46,'535056')
  for(let j=-3;j<=3;j++){
   let z=j*6,h=8+rnd()*4
   block(s*8,z,4,h,6,['d9ba85','bc7354','a8b8a3'][j+3-(j> -1?3:0)]||W)
   for(let k=0;k<3;k++){
    B(s*6,3+k*2.9,z,1.8,.24,6,W)
    for(let u=-2;u<=2;u++){B(s*5.91,.55+k*2.9,z+u,.2,2,.72,'225049');B(s*5.1,3+k*2.9,z+u,.1,1,.1,D)}
    B(s*5.1,4+k*2.9,z,.1,.12,6,D)
   }
   post(4.6*s,z,6,D);B(0,6,z,9.2,.045,.04,D)
  }
 }
 B(0,5.8,0,.05,.05,45,D)
 block(-1.7,-2,2.5,3,8,'964533');B(-1.7,3,-2,2.8,.3,8.4,W)
 for(let j=-3;j<=3;j++)for(let s of [-1,1])B(-1.7+s*1.26,1.5,-2+j,.06,1.24,.8,'90bfbe')
 B(-1.7,1.55,2.05,2,1.1,.1,'97c3ca');B(-1.7,.88,2.06,.45,.45,.1,G)
 B(-1.7,3.3,-2,.09,2.5,.09,D)
 for(let j=0;j<5;j++)B(4,1,5+j*.8,.1,2,.75,[W,teal,red,G,T][j])
 local(3,10);guide(-3.8,-7,'Conductor','The tram runs on fixed rails. Look above the carriage to see where it draws power.')
}
if(place==='salt'){
 block(0,-27,98,.05,38,'538e9c')
 for(let i=0;i<220;i++)B(rnd()*40-20,.055,-8-rnd()*22,.5+rnd()*3,.01,.09,'e6f5e8')
 for(let i=-8;i<=8;i++)B(i*1.2,.04,-8+sin(i)*.24,1.25,.05,.7,'f7efe0')
 for(let j=0;j<4;j++)for(let s of [-1,1]){
 let x=5*s,z=j*5-3
 block(x,z,5,.1,4.3,'eae2d2');B(x,.11,z,4.5,.015,3.75,'a6c4bc')
 for(let i=0;i<3;i++)R(x+1.45*i-1.45,.14,z,.7,.5+rnd()*.6,0,'fffaf2')
 tree(s*(10+rnd()*3),z,5+rnd()*3,true)
 }
 for(let j=0;j<7;j++){let x=j*2-6;B(x,.01,-6,.74,.08,.3,T);B(x,.08,-6,.65,.06,.27,'d09254')}
 local(-1.6,8);guide(3,-6.9,'Walker','We have reached the sea. A handful of salt has come to stand for the right to make our own.')
}

if(place==='stone'){
for(let i=0;i<20;i++)hill(rnd()*70-35,-32,6+rnd()*9,3+rnd()*6,'b28559')
for(let s of [-1,1]){
let x=6*s;block(x,3,7,.045,18,'347e83')
for(let i=0;i<5;i++){for(let k of [-1,1]){B(x+k*(3.55-i*.31),-.01,3,.33,.69-i*.14,18,'c99359');B(x,-.01,3+k*(9-i*.4),7,.69-i*.14,.42,'be8652')}}
for(let j=0;j<10;j++)B(x+sin(j),.05,j*1.4-3,1.8,.01,.055,'94c3af')
for(let i=0;i<9;i++)block(s*(3+i*1.2),-13,1.19,5+rnd(),6,'b58554')
for(let j=0;j<9;j++)B(7*s,j*.54,-9.96,10,.048,.12,'845733')
block(s*2.6,-9,1.6,6,3,'94613e')}
B(0,5,-9,6,1,3,'c28e58');path(0,4,4,22,'dfba86');local(-1.4,10);guide(1.5,-7,'Stone cutter','The causeway leaves water on either side. Look at the stone courses in the gateway.')}
if(place==='stupa'){
for(let i=0;i<38;i++)tree((i%2?1:-1)*(8+rnd()*10),rnd()*50-25,4+rnd()*5)
for(let i=0;i<13;i++)tree(i*2-12,-17,5+rnd()*4)
path(0,12,4,18,'d6b37b')
for(let i=0;i<48;i++){let a=i*pi/24;B(6.5*cos(a),0,-2+6.5*sin(a),1.7,.015,1.7,'c89863')}
for(let i=0;i<22;i++){let h=i/22;R(0,1+5*h,-2,5*Math.sqrt(1-h*h),5/22,5*Math.sqrt(1-((i+1)/22)**2),i%2?'e7ae76':'e0a672')}
R(0,0,-2,5.3,1,5,'a96947');for(let i=0;i<12;i++)block(0,-2+i*.84-4.6,2*Math.sqrt(28-(i*.84-4.6)**2),.02,.85,'ae7745')
B(0,5.9,-2,2,.65,2,T);R(0,6,-2,.08,3,.08,T);for(let i=0;i<3;i++)R(0,7+i*.7,-2,1.1-i*.22,.18,.06,G)
for(let i=0;i<40;i++){let a=i*pi/20;if(Math.abs(cos(a))>.22)block(7.8*cos(a),-2+7.8*sin(a),.24,1.1,.24,T)}
local(2,9);guide(-6,-2,'Pilgrim','I follow the circular path with the mound on my right.')}
if(place==='coast'){
B(0,0,-13,95,.04,33,'20879c');walls.push([-50,-1.6,-40,3.6],[1.6,50,-40,3.6],[-2,2,-40,-7]);B(0,.05,-8,3.6,.34,12,T)
for(let i=0;i<19;i++)B(0,.4,3-i*.59,3.7,.04,.54,'98603c')
for(let i=0;i<190;i++)B(rnd()*60-30,.05,-rnd()*31+3,.3+rnd()*3,.01,.07,'81c9ba')
for(let [x,z,r] of [[-5,-2,1],[7,-7,1.3],[-12,-17,.8],[3,-21,.7]]){
B(x,.2,z,6*r,.82,1.8,T);B(x,1,z,6.6*r,.22,2,D);R(x,1,z,.1,7*r,.09,T)
quad([x,1+7*r,z],[x-2*r,2,z],[x+3*r,2.5,z],[x,1+7*r,z],W)}
for(let s of [-1,1])for(let j=0;j<5;j++){tree(s*(5+rnd()*4),5+4*j,4+rnd()*3,true);block(11*s,7+4*j,4,2.5,3.9,T);roof(11*s,2.5,7+4*j,6,5,2,'ad5735')}
for(let i=0;i<7;i++)block(-4+i%3,6+Math.floor(i/3),.93,1+rnd(),.94,'a46d39')
local(-1.8,8);guide(4,5,'Boatwright','The planks are sewn together with rope made from coconut fibre.')}
if(place==='hampi'){
for(let i=0;i<70;i++){let x=(i%2?1:-1)*(9+rnd()*10),z=rnd()*54-27,h=rnd()*7+1;R(x,0,z,3,h,2,'a05a43');R(x,h,z,2,1,.6,'bb7654')}
for(let j=0;j<7;j++)for(let s of [-1,1]){let z=j*5-15;for(let x of [4,7])post(s*x,z,3,'b08a70');B(s*5.5,3,z,4.4,.55,5,'d5ad82');B(s*5.5,3.55,z,3.9,.22,5,'936849')}
for(let s of [-1,1]){block(s*2.2,-12,1.8,5,3,'907058');tree(s*6,18,6,true)}
for(let i=0;i<7;i++)B(0,5+i*.68,-12,8-i*.8,.69,4-i*.34,i%2?W:'d6a87c')
path(0,0,6,41,'e4b989');local(2.7,10);guide(-2.7,-6,'Horse trader','The long street gives us room to lead horses past the pavilions.')}
if(place==='chola'){
for(let i=-9;i<10;i++)for(let j=-16;j<=16;j++)B(i*1.5,-.01,j*1.3,1.47,.016,1.27,i%2?'b57e50':'bd8957')
for(let s of [-1,1]){block(s*11,0,1,4,45,'a25636');for(let j=-10;j<=10;j++)post(s*9,2*j,3.4,'d39250');B(s*9,3.4,0,3,.4,43,'81422c')}
block(0,-10,12,4,11,'aa5733')
for(let i=0;i<13;i++){let w=12-i*.76,y=4+i*.95;B(0,y,-10,w,.95,w,'c57b42');B(0,y+.8,-10,w+.55,.21,w+.55,'8f4226');for(let j=-3;j<=3;j++)B(j*w/8,y,-10+w/2,.34,.72,.39,G)}
R(0,16.3,-10,1.8,1.6,.45,'e1964c');R(0,17.9,-10,.4,1.1,0,G)
block(0,-3,4,4,3,'87442c');B(0,0,-1.46,2.3,3.4,.1,D)
for(let s of [-1,1]){post(s*2,0,4,'bc7849');post(s*2,3,4,'bc7849')}B(0,4,1,5,.5,6,'e0a15b')
local(-3,9);guide(5,-2,'Bronze worker','The wax model disappears when the mould is heated, leaving a space for molten metal.')}
if(place==='wood'){
for(let s of [-1,1])for(let j=-3;j<=3;j++){
let x=s*9,z=j*5.8;block(x,z,4,6,5.8,'e2bb88');block(5.8*s,z,.32,6,.32,D)
for(let h of [3,6])B(8*s,h,z,5.8,.29,5.8,T)
for(let i=-3;i<=3;i++)B(5.6*s,3,z+i*.78,.12,1.1,.13,D)
B(5.6*s,4,z,.22,.18,5.8,T);roof(x,6.2,z,8,6,2,'9a432d')
block(j*3,s*20,3,6,3,'e2bb88');B(j*3,0,s*18.45,1.8,4,.18,T);roof(j*3,6,s*20,5,5,2,red)}
block(0,4,4,.55,5,'734336');B(0,.56,4,3.7,.04,4.7,teal);R(0,.6,4,.4,1,.16,W);R(0,1.6,4,1,.24,.3,G)
for(let x of [-4,4])tree(x,-9,5)
local(-3,10);guide(3,1,'Gardener','The courtyard gives the rooms around it light and air. I tend the trees at its far end.')}
if(place==='pink'){
for(let s of [-1,1])for(let t of [-1,1])for(let i=0;i<5;i++){
let z=t*(6+i*4),x=8*s;block(x,z,6,7,4,'cf8353')
for(let j=-1;j<=1;j++){B(4.93*s,4,z+j*1.15,.2,1.9,.76,D);B(4.77*s,5.9,z+j*1.15,.6,.15,1,W)}
B(4.9*s,0,z,.24,3,2.7,T);B(x,7,z,6.8,.28,4,W);B(x,3.3,z,8,.28,4,W)
if(i===0){block(s*10,t*5,12,5,2,'cf8353');dome(x,7.28,z,1.8)}}
for(let t of [-1,1]){path(0,t*10,8,20,'ebb878');block(0,22*t,20,7,2,red);B(0,0,20.9*t,4,6,.3,T);for(let j of [-1,1])tower(j*4,t*22,9)}
path(0,0,36,7,'ebba89')
for(let i=-8;i<=8;i++)quad([i*.5,5+Math.abs(i)*.14,7],[i*.5+.45,5+Math.abs(i)*.14,7],[i*.5+.22,4.3+Math.abs(i)*.14,7],[i*.5,5+Math.abs(i)*.14,7],i%2?gold:teal)
local(3,9);guide(-6,1,'Planner','Two streets meet here. Look along each one to see how the plots line up.')}
}else if(!archiveScene)buildDelhi(0)
function buildDelhi(era){
box(0,-.3,0,100,.29,100,'ce9e77')
for(let i=-10;i<=10;i++)for(let j=-20;j<=20;j++)box(i*1.2+(j%2)*.6,-.02,j,1.18,.02,.98,['d5ad83','d2a679','deb488'][(i+j+30)%3])
if(era){
 box(0,0,0,5,.015,42,era===3?'494352':'8e8175')
 for(let side of [-1,1]){
 if(era<3){
 box(.72*side,.015,0,.085,.02,42,'cbd1cd')
 box(.72*side,5,0,.032,.035,42,dark)
 }else for(let j=-9;j<=9;j++)box(2*side,.015,j*2,.09,.015,1,white)
 }
}
for(let sign of [-1,1]){
for(let j=0;j<12;j++){
let z=j*3.6-19.8,x=sign*(Math.abs(z)<5.5?11:7),h=4.1+(j*7%5)*.55
if(era){
 const modern=era===3
 const facade=modern?['58617a','a8826c','576977']:['caa477','dbcca8','a57a64']
 const floors=modern?3+j%4:1+j%2
 const front=x-sign*2.05
 box(x,0,z,4,3+floors*2.3,3.6,facade[j%3],true)
 for(let f=0;f<floors;f++){
   let y=3+f*2.3
   box(front,y,z,.7,.17,3.6,modern?'33465a':white)
   for(let k=-1;k<=1;k++)box(front,y+.48,z+k,.18,1.42,.8,modern&&(f+j+k)%3?'ffd578':'364353')
   if(!modern)for(let k=-6;k<=6;k++)box(front-sign*.3,y,z+k*.24,.07,.8,.05,dark)
 }
 box(front,0,z,.22,2.45,3.1,dark)
 box(front-sign*.35,2.3,z,1,.55,3.3,[teal,'ad3b32','405889'][j%3])
 box(x-sign*3.4,0,z,1.25,1,3,wood,true)
 for(let k=-1;k<=1;k++)box(x-sign*3.4,1,z+k,.78,.23+.12*(k+1),.86,modern?'86bdce':white)
 if(j%3===0){
   ring(x-sign*3.4,1,z,.06,3,.06,dark)
   box(x-sign*3.4,4,z,.4,.62,.4,'ffdc81')
   if(era===2)for(let k=0;k<3;k++)box(x-sign*3.4,3.65-k*.24,z+.63,.05,.24,1.25,['ed872d',white,'318658'][k])
 }
 continue
}
if(setting){h=kind==="stone"?2.9:kind==="coast"?3.2:kind==="temple"?3.4:h;box(x,0,z,4,h,3.6,setting[4],true)}else box(x,0,z,4,h,3.6,[red,'db9660','dbb380','af5539'][j%4],true)
box(x,h,z,4.5,.24,3.65,white)
for(let k=-1;k<=1;k++){box(x-sign*2.02,h-1.45,z+k,.1,1,.63,dark);box(x-sign*2.11,h-.49,z+k,.28,.09,.88,white)}
box(x-sign*2.02,0,z,.1,2.38,2.7,dark)
for(let k=-1;k<=1;k+=2)box(x-sign*4,0,z+k*1.45,.09,2.55,.09,wood)
if(setting&&["stone","temple","wood","stupa"].includes(kind)){box(x-sign*3,2.6,z,2.55,.25,3.55,kind==="wood"?wood:white);for(let j of [-1,1])box(x-sign*4,0,z+j*1.45,.27,2.6,.27,setting[4])}else for(let k=0;k<9;k++){let u=z-1.62+k*.36,c=k%2?white:[teal,'ab3443',gold][j%3]
quad([x-sign*2,3,u],[x-sign*4.2,2.5,u],[x-sign*4.2,2.5,u+.36],[x-sign*2,3,u+.36],c);box(x-sign*4.2,2.3,u,.04,.21,.36,c)}
box(x-sign*3.4,0,z,1.25,.78,3,wood,true)
for(let k=-1;k<=1;k++){ring(x-sign*3.5,.78,z+k,.44,.15,.46,'cb8545');ring(x-sign*3.5,.93,z+k,.41,.34,0,[gold,'ae3726','809644'][k+1])}
}
let z=sign*22
if(setting){
const color=setting[4]
box(0,0,z,25,2,1,color,true)
for(let j of [-1,1]){
for(let i=0;i<5;i++)box(j*(4+i*1.9),0,z, .48,4,.48,wood)
box(j*8,4,z,10,.4,1.6,white)
}
if(kind==='temple'){
for(let i=0;i<10;i++){
let w=9-i*.74
box(0,2+i*.94,z,w,.9,w*.65,color)
box(0,2.8+i*.94,z,w+.55,.18,w*.65+.55,white)
for(let k=-2;k<=2;k++)box(k*w/6,2+i*.94,z-sign*w*.33,.27,.7,.27,wood)}
ring(0,11.4,z,1.55,1.1,.52,gold)
}else if(kind==='stupa'){
for(let i=0;i<20;i++)ring(0,2+i*.26,z,Math.sqrt(400-i*i)*.26,.26,Math.sqrt(400-(i+1)**2)*.26,color)
box(0,7.2,z,2,.7,2,white);ring(0,7.9,z,.09,2,.09,wood)
for(let i=0;i<3;i++)ring(0,8.2+i*.6,z,1.1-i*.23,.15,.8-i*.2,gold)
}else if(kind==='stone'){
for(let i=-1;i<=1;i++)box(i*5,0,z,4.7,6-Math.abs(i),3,color)
for(let i=0;i<9;i++)box(0,0,z-sign*(2+i*.46),4,(9-i)*.21,.46,'a97751',true)
}else if(kind==='coast'){
for(let j of [-1,1]){let u=j*3;ring(u,0,z,.28,9,.12,wood)
quad([u,9,z],[u,3,z],[u+j*5,3,z],[u,9,z],white)}
box(0,1.98,z,24,.1,2,'288898')
}else{
for(let i=0;i<3;i++){let w=13-i*3;box(0,2+i*2,z,w,2,3,color)
for(let j=-2;j<=2;j++)box(j*w/6,2.3+i*2,z-sign*1.54,.7,1.2,.1,dark)
box(0,3.9+i*2,z,w+1,.25,4,kind==='wood'?wood:white)}
if(kind==='pink')for(let j=-1;j<=1;j++)dome(j*3,8.2,z,1)
else ring(0,8,z,4.4,1.7,.1,'9d442c')
}
box(0,0,z-sign*1.6,2.6,3,.22,dark)
}else{
box(0,0,z,26,6,1,red,true);box(0,6,z,26,.24,1.4,white)
for(let k=-12;k<=12;k++)box(k,6.2,z,.63,.55,.7,red)
for(let k of [-1,1])tower(k*5,z,9)
box(0,0,z,7,9,2,red);box(0,9,z,7.5,.34,2.5,white);dome(0,9.34,z,3)
for(let k=-30;k<=30;k++){let h=4.6+2.8*Math.sqrt(1-Math.abs(k/30)**1.5);box(k*.08,0,z-sign*1.04,.082,h,.1,dark);box(k*.08,h,z-sign*1.1,.09,.25,.13,white)}
}
box(sign*14,0,0,1,6,50,red,true)}
}
// Costume references are broad artistic interpretations. Keep anatomy and
// complexion independent of place. Work in local space with +Z facing forward.
let wardrobe,lookSeed=0,traveller=0,posing=false
const costumes=[
 'indus','drape','drape','drape','assam','mountain','silk','mountain','court','assam',
 'silk','coast','coast','silk','court','court','court','court','maratha','mountain',
 'desert','maratha','bengal','silk','punjab','drape','woven','woven','court','north',
 'maratha','woven','bengal','coast','woven','punjab','silk','khadi','mountain','khadi',
 'north','mountain','woven','north','punjab','coast','coast','woven','mountain','woven',
 'urban','urban','urban','urban','urban'
]
function dressFor(era){
 const delhi=place==='delhi'
 lookSeed=route?route.seed:archiveScene?archiveWalks.indexOf(archiveScene)+9:delhi?era+4:Math.max(0,idx)
 wardrobe=route?(route.remote?'urban':({east:'mountain',temple:'woven',river:'woven',savanna:'woven',tropic:'woven',high:'mountain',monsoon:'north',steppe:'mountain',sand:'desert'})[route.group]||(+route[3]<1850?'georgian':+route[3]<1965?'paris':'urban')):archiveScene?({republic:'north',rights:'georgian',postwar:'showa',fifth:'paris',democracy:'cape'})[kind]:
  delhi?['court','north','khadi','urban'][era]:costumes[idx]||({stone:'indus',stupa:'drape',wood:'maratha',temple:'silk',tram:'bengal',pink:'desert',pool:'punjab',tawang:'mountain',coast:'coast',salt:'khadi'})[kind]||'north'
}
function person(x,z,step=0,id=-1){
 const firstVertex=data.length,hero=id<0,n=hero?traveller:id
 const woman=n%2===0,i=(hero?6:n)+lookSeed*5
 const skin=['bc784e','80442e','e4a674','a96041','6c392c','cf895c','efba91'][(n*3+(hero?2:lookSeed))%7]
 const hair=['281b21','17121a','3e2722','21171b','594138','241b24','797173'][hero?1:n%7]
 const ink='241322',cream='fff1cd',metal='ffc85c',boot='472932'
 const mode=wardrobe
 const japanese=mode==='showa'&&n%3===0,geo=mode==='georgian'
 const city=['paris','cape','urban'].includes(mode)||mode==='showa'&&!japanese
 const cape=mode==='cape'&&woman&&n%4===0
 const robe=['court','desert','mountain','punjab'].includes(mode)
 const wrapped=['assam','woven','indus','drape'].includes(mode)
 const sari=woman&&!city&&!japanese&&!geo&&!robe&&!wrapped
 const palette=route?[route[6][5],route[6][4],route[6][3]]:{
  indus:['b24f34','edd39d','227573'],khadi:['f1e1be','cdceb1','446580'],bengal:['f8e7bb','9c2439','b37d37'],
  coast:['fff2c9','d9a141','226861'],silk:['b61f4c','128578','642860'],maratha:['5c3690','16765c','c94736'],
  desert:['dc3645','ef8b23','117b94'],court:['84204c','156461','313c81'],punjab:['208a84','c63865','e69c26'],
  mountain:['772036','2c4265','af5940'],woven:['313164','bf3745','f3c07b'],assam:['f5d898','ba3342','46776b'],
  drape:['cd6b31','ead0a3','883552'],north:['158780','9b2856','40578f'],urban:['264677','128686','c04558'],
  georgian:['42748a','602840','42503d'],paris:['b72347','283452','2c8e8e'],showa:['773964','303852','526355'],
  cape:['148183','884738','394078']
 }[mode]
 const textile=hero?0:(n+1)%3
 const fabric=palette[textile],accent=palette[(textile+1)%3],edge=city||geo?cream:metal
 const legs=!woman&&!japanese||woman&&(mode==='punjab'||mode==='urban'||mode==='cape'&&!cape||mode==='showa'&&!japanese&&n===2)
 const coat=geo||robe||japanese||!woman&&!city&&!wrapped
 const bottom=geo?'292841':city?'27304a':mode==='mountain'?'63253e':cream
 // Elliptical sections and faceted curved surfaces.
 function band(u,y,v,a,b,h,d,e,color,count=12){
  for(let j=0;j<count;j++){
   let q=j*2*pi/count,t=(j+1)*2*pi/count
   quad([u+a*cos(q),y,v+b*sin(q)],[u+a*cos(t),y,v+b*sin(t)],
    [u+d*cos(t),y+h,v+e*sin(t)],[u+d*cos(q),y+h,v+e*sin(q)],color,.9+.19*cos(q-.96))
  }
 }
 function oval(u,y,v,w,h,d,color){
  band(u,y-h,v,.001,.001,h*.55,w*.86,d*.86,color,8)
  band(u,y-.45*h,v,w*.86,d*.86,h*.9,w*.86,d*.86,color,8)
  band(u,y+.45*h,v,w*.86,d*.86,h*.55,.001,.001,color,8)
 }
 function strip(u,y,v,r,t,l,w,color){
  const len=Math.hypot(r-u,t-y)||1,dx=(t-y)*w/len,dy=(u-r)*w/len
  quad([u-dx,y-dy,v],[u+dx,y+dy,v],[r+dx,t+dy,l],[r-dx,t-dy,l],color,1.04)
 }
 const waist=woman?.192:.229,shoulder=woman?.245:.275
 for(const s of [-1,1]){
  const p=s*.116,foot=s*step*(legs?1:.48)
  box(p,0,foot+.035,.157,.097,.259,boot)
  band(p,.08,foot,.067,.076,legs?.46:.31,.094,.104,geo?cream:bottom,8)
  if(legs)band(p,.53,foot*.75,.095,.1,coat?.15:.34,.092,.085,bottom,8)
 }
 const hem=legs?(coat?.57:.85):mode==='paris'?.36:.115
 const flare=legs?.27:geo?.483:mode==='paris'||mode==='desert'?.41:japanese?.245:.313
 const skirt=japanese||sari||!legs||coat?fabric:bottom
 band(0,hem,0,flare,flare*.78,.954-hem,waist,.148,skirt,16)
 if(!legs||coat){
  band(0,hem+.012,0,flare+.003,flare*.78+.004,.028,flare-.002,flare*.78,edge,16)
  if(!city)band(0,hem+.057,0,flare-.004,flare*.78-.002,.012,flare-.006,flare*.78-.003,accent,16)
 }
 if(geo&&woman){
   for(let j=-3;j<3;j++){
    const point=(k,r,y)=>[sin(k*.203)*r,y,cos(k*.203)*r*.78+.014]
    quad(point(j,.467,.16),point(j+1,.467,.16),point(j+1,.195,.939),point(j,.195,.939),cream)
   }
  }
 if(sari||wrapped||cape||mode==='mountain'){
  for(let k=-2;k<=2;k++)strip(k*.049,hem+.09,flare*.78-.001,k*.023,.961,.154,.009,k%2?accent:edge)
 }
 const shirt=sari||wrapped?accent:fabric
 if(!woman&&!city&&!geo&&!japanese&&!robe){
  // Folded waist cloth with a contrasting woven edge.
  for(const side of [-1,1])strip(side*.142,.947,.152,side*.055,.59,.217,.043,cream)
  strip(-.104,.946,.174,.057,.598,.22,.013,accent)
 }
 band(0,.94,0,waist,.152,.305,shoulder,.168,shirt)
 band(0,1.245,0,shoulder,.168,.099,.11,.104,shirt)
 band(0,1.28,0,.092,.09,.174,.09,.086,skin)
 band(0,.926,0,waist+.016,.165,japanese?.14:.05,waist+.024,.171,japanese?accent:edge)
 if(japanese)box(0,1,-.201,.32,.193,.14,accent)
 if(sari||wrapped||japanese||robe||cape){
  for(const s of [-1,1]){
   strip(-.17,1.31,s*.145,.155,.95,s*.183,.074,japanese?cream:sari?fabric:accent)
   strip(-.124,1.338,s*.148,.201,.975,s*.186,.013,edge)
  }
  if(sari||robe){box(-.171,.52,-.193,.157,.79,.048,sari?fabric:accent);box(-.17,.547,-.221,.16,.024,.01,edge)}
 }else{
  quad([-.106,1.34,.125],[.106,1.34,.125],[0,1.111,.218],[0,1.111,.218],cream)
  if(!woman)strip(0,1.295,.18,0,1.096,.23,.025,geo?cream:accent)
  for(let k=0;k<3;k++)box(0,1.01+k*.042,.17,.018,.018,.018,edge)
 }
 for(const s of [-1,1]){
  const u=s*(shoulder+.042),v=-s*step*.62
  const sleeve=sari||wrapped||city&&woman?.23:.466
  oval(u,1.225,0,.111,.112,.118,shirt)
  band(u,1.24-sleeve,v*.48,.085,.085,sleeve,.098,.101,shirt,8)
  band(u,1.225-sleeve,v*.48,.09,.092,.031,.091,.09,edge,8)
  if(sleeve<.3)band(u,.755,v*.57,.054,.059,.26,.073,.071,skin,8)
  oval(u,.701,v,.069,.11,.064,skin)
  band(u,.761,v*.8,.068,.068,.025,.069,.072,edge,8)
 }
 // Jaw, cheekbones, hairline, eyelids, pupils and highlights.
 const w=.194+(i%4)*.009,h=1.595+(i%3)*.009
 band(0,h-.215,.021,.073,.088,.092,w*.91,.159,skin,16)
 band(0,h-.123,.009,w*.91,.169,.12,w,.191,skin,16)
 band(0,h-.003,.009,w,.191,.17,w*.94,.169,skin,16)
 band(0,h+.167,0,w,.18,.032,.1,.102,hair)
 const gap=.077+(n%3)*.006
 for(const s of [-1,1]){
  oval(s*w,h-.044,0,.04,.066,.051,skin)
  if(woman){oval(s*w,h-.121,.025,.028,.047,.03,edge)}
  const u=gap*s
  oval(u,h,.19,.054,.03,.014,'fff5e5')
  oval(u,h,.203,.026,.028,.009,i%3?'492732':'39463e')
  box(u-.006,h+.003,.213,.012,.011,.006,'fffdf7')
  strip(u-s*.046,h+.02,.211,u+s*.053,h+.028,.203,woman?.008:.006,ink)
  strip(u-s*.041,h+.078,.198,u+s*.021,h+.085,.186,woman?.009:.014,hair)
  strip(u+s*.021,h+.085,.186,u+s*.056,h+.063,.159,.008,hair)
  strip(0,h-.132,.181,s*.046,h-.116,.175,.009,woman?'9e3643':'7b3934')
 }
 oval(0,h-.061,.2,.026,.045,.03,skin)
 band(0,h+.121,0,w+.014,.196,.084,w,.193,hair)
 band(0,h+.205,0,w,.193,.045,.001,.001,hair)
 oval(0,h+.047,-.11,w*1.14,.228,.173,hair)
 for(const s of [-1,1])oval(s*w*.89,h+.087,.051,.068,.107,.108,hair)
 if(woman){
  if(!city&&!geo&&!japanese){
   for(const s of [-1,1])strip(s*.119,1.319,.14,0,1.197,.19,.009,metal)
   oval(0,1.187,.194,.037,.043,.02,metal)
   oval(0,1.187,.214,.019,.025,.009,'237a76')
  }
  if(sari||!route&&mode==='desert'||mode==='north')oval(0,h+.082,.196,.015,.018,.012,'bb2837')
  if(geo){
   band(0,h+.165,0,.27,.24,.115,.158,.14,cream)
   band(0,h+.28,0,.16,.14,.047,.001,.001,cream)
  }else if(!route&&mode==='paris'&&(hero||n%4===0)){
   oval(0,h-.029,-.139,.308,.245,.196,hair)
   oval(-.053,h+.245,0,.3,.102,.26,fabric)
  }else if(cape){
   band(0,h+.127,0,.245,.224,.169,.193,.165,accent)
   oval(.15,h+.262,.1,.131,.129,.124,fabric)
  }else if((sari||robe||wrapped)&&(hero||n%4===2)){
   for(let j=0;j<8;j++)oval(j%2?.023:-.023,h-.058-j*.081,-.241,.094-j*.005,.092,.078,hair)
   box(0,h-.573,-.249,.114,.036,.123,accent)
  }else{
   oval(0,h+.097,-.249,.163,.155,.13,hair)
   for(let j=-2;j<=2;j++)oval(j*.05,h+.025+j*j*.012,-.33,.033,.034,.036,japanese?'f2979e':cream)
  }
 }else{
  if(n%4===1&&!city&&!geo)for(const s of [-1,1])strip(0,h-.092,.195,s*.08,h-.109,.17,.015,hair)
  if(geo){
   band(0,h+.147,0,.32,.285,.036,.324,.29,ink,8)
   band(0,h+.18,0,.215,.18,.14,.18,.16,ink)
   band(0,h+.32,0,.18,.16,.02,0,0,ink)
  }else if(robe||mode==='maratha'||mode==='khadi'||mode==='north'){
   const hat=mode==='khadi'||mode==='north'?cream:accent
   for(let k=0;k<3;k++)band(0,h+.126+k*.052,0,.244-k*.014,.219-k*.015,.057,.237-k*.014,.21-k*.015,hat)
   band(0,h+.282,0,.22,.193,.065,0,0,hat)
  }else if(city&&n%4===3){
   oval(0,h+.196,.033,.268,.099,.257,accent)
   box(0,h+.143,.198,.32,.02,.158,accent)
  }
 }
 const angle=hero?(posing?0:pi)-yaw:Math.atan2(-x,(archiveScene||selectedYear!==baseYear)&&z>16?-3:3)
 const a=cos(angle),b=sin(angle),height=hero?1:.931+.028*(i%6)
 for(let k=firstVertex;k<data.length;k+=6){
  let dx=data[k],dz=data[k+2]
  data[k]=x+dx*a+dz*b;data[k+2]=z+dz*a-dx*b;data[k+1]*=height
 }
}
const people=[[-2.5,11,'Cloth merchant','Feel the weave of this cotton. The dyer kept one strip pale by tying it tightly before dipping it in indigo.'],[2.5,5,'Spice seller','Rub a cardamom pod between your fingers. The fragrance tells you more than its colour.'],[-5,0,'Potter','The clay stays cool as water seeps through tiny pores and evaporates.'],[2.5,-7,'Scribe','I cut a reed pen at an angle so a single stroke can change from thick to thin.'],[-2.5,-15,'Builder','Look up at the dome. We use temporary wooden supports while an arch takes shape.']]
if(setting)people.splice(0,people.length,...residents)
// Keep a continuous passage from the original landmark into the settlement.
let lots=[],districts=[],arrival=49
function buildWorld(w){
 const [country,id,,year,title,areas,colors]=w,{seed,style,group,remote,warm,lines}=w
 const [soil,sky,horizon,wall,trim,roof]=colors
 const B=box,R=ring,stone='efdcba',water='33889d',glass='2d394b'
 let state=seed
 const rand=()=>((state=state*16807%2147483647)/2147483647)
 districts=areas
 document.body.style.background='linear-gradient(#'+sky+',#'+horizon+' 52%,#'+soil+')'
 function lot(x,z,width,h,d,c){
  B(x,0,z,width,h,d,c,true);lots.push([x,z,width,d])
 }
 function peak(x,z,h,r){
  R(x,-.1,z,r,h,.15,remote?'849cae':'577568')
  if(!warm&&(remote||['alpine','high','north'].includes(group)))R(x,h*.67,z,r*.35,h*.34,.03,'f7ffff')
 }
 function palm(x,z){
  R(x,0,z,.22,4,.11,wood)
  for(let i=0;i<8;i++){
   let u=cos(i*pi/4),v=sin(i*pi/4)
   quad([x,4,z],[x+u-v*.41,4.6,z+v+u*.41],[x+u*2.5,3.5,z+v*2.5],[x+u+v*.41,4.6,z+v-u*.41],i%2?'3d8349':'629537')
  }
 }
 const terrain=w.terrain||({rights:'river',democracy:'bay',postwar:'bay',fifth:'river',republic:'plains'})[kind]||(group==='high'?'crags':group==='tropic'?'bay':'hills')
 const coast=['bay','reef','lake','river','fjord','gulf','cliffs'].includes(terrain)||style==='pier'
 const flat=['gulf','reef','plains','river','dunes'].includes(terrain)
 const ground=({gulf:'d5b891',reef:'e6d59e',dunes:'e1bd85',ice:'e2f1ff'})[terrain]||soil
 B(0,-.36,41,140,.35,156,ground)
 // Keep the relief beyond the walkable boundary, including along both flanks.
 for(let j=-4;j<=4;j++){
  const x=j*11, rise=({crags:25,cliffs:17,fjord:22,hills:10,ice:9,lake:7,dunes:3})[terrain]||1
  const y=rise*(.6+rand()*.8),c=terrain==='dunes'?'d4a96d':terrain==='ice'?'b3cede':terrain==='crags'?'887768':'547369'
  if(!coast||Math.abs(j)>1&&terrain!=='reef'&&terrain!=='gulf'){
   if(terrain==='cliffs')B(x,0,-31,12,y,9,'846f60')
   else R(x,-.1,-33,11,y,terrain==='dunes'?3:.2,c)
  }
  if(!flat)for(const side of [-1,1])R(side*45,0,45+j*13,11,y,terrain==='cliffs'?7:.3,c)
 }

 if(remote){
  arrivals=[[0,14,0],[0,25,pi],[0,50,pi],[0,70,pi],[0,90,pi]]
  B(0,0,-30,156,.04,61,water);B(-36,0,56,61,.04,115,water)
  for(let j=0;j<24;j++){
   const z=rand()*110
   peak(10+rand()*20,z,3+rand()*16,4+rand()*4)
   R(-6-rand()*12,0,z,1+rand(),.5+rand()*2,.6,warm?'7d6d55':'e0f5ff')
  }
  for(let k=0;k<5;k++){
   const v=[6,30,55,75,96][k]
   if(k===1||k===3)for(let s of [-1,1])R(s*4,0,v,3,.06,3,water)
   for(let j=0;j<8;j++){
    const x=(j%2?1:-1)*(2.4+rand()*3),z=v+rand()*6
    if(warm&&j%3===0)palm(x,z)
    else peak(x,z,k===2?3+rand()*4:.35+rand(),1.2)
   }
  }
  return
 }
 B(0,-.005,52,8,.024,115,year>=1950?'8e8980':'c4a485')
 if(coast)B(0,.01,-29,125,.024,48,water)

 function columns(z,h,n){
  for(let i=0;i<n;i++){
   const x=(i-(n-1)/2)*1.89
   R(x,0,z,.38,h,.31,stone);B(x,h-.42,z,.98,.42,.98,stone)
  }
  B(0,h,z,n*1.9,.61,3,wall)
 }
 function clock(y,z){
  B(0,y,z,2.5,2.5,.16,stone);B(0,y+1.19,z+.1,.76,.1,.14,glass);B(0,y+1.19,z+.1,.11,1,.14,glass)
 }
 const h=7+seed%4
 switch(style){
  case 'kabul': {
   // A stepped citadel above the valley, with a gap between the two bastions.
   for(let j=0;j<5;j++)B(0,j*1.1,-14,26-j*3,1.12,15-j*1.5,'947554',true)
   B(0,5.5,-14,15,4,6,wall)
   for(const side of [-1,1]){
    R(side*7,5,-11,2.25,6.3,1.75,'a97447')
    B(side*4,5.5,-10,5,3.6,2,'ce9865')
    for(let i=0;i<5;i++)B(side*(2+i),9,-10,.53,.83,1.9,wall)
   }
   B(0,5.5,-10,2.9,2.7,1,wood)
   for(let j=0;j<7;j++)B(0,j*.37,-4-j*.36,3,.38,.4,'af8c63',true)
   break
  }
  case 'baku': {
   const limestone='dac59d'
   R(-1,0,-9,4.35,14,3.75,limestone)
   walls.push([-5.5,3.5,-13.5,-4.5])
   for(let j=0;j<16;j++){
    const r=4.14-j*.019
    R(-1,6+j*.5,-9,r,.22,r,'bda47f')
   }
   for(let j=0;j<8;j++)B(4+j*.5,0,-9,.6,14-j*.62,3.2-j*.25,limestone,true)
   for(let j=0;j<4;j++)B(-1,2+j*3,-4.7-j*.12,.42,1.22,.28,glass)
   R(-1,14,-9,3.82,.18,0,limestone)
   for(let j=-10;j<=10;j++)B(j*1.5,0,-16,1.55,j%2?4:4.75,2,'c2aa85',true)
   break
  }
  case 'kuwait': {
   for(let j=0;j<12;j++)B(0,.04,-4-j*.48,2.7,.16,.45,wood)
   for(const side of [-1,1]){
    const a=side*6
    for(let j=0;j<4;j++)B(a,j*.24,-11,4+j*.98,.25,1+j*.42,wood)
    R(a,1,-11,.13,5,.08,wood)
    quad([a,6,-11],[a+3,1.4,-11],[a-2,1.4,-11],[a,6,-11],stone)
   }
   if(year>=1979)for(const [a,y] of [[-4,21],[1,17],[5,12]]){
    R(a,0,-20,.82,y,.04,'f6f4df')
    if(a===5)continue
    for(const level of a<0?[10,15]:[9]){
     const size=level===15?1.3:2.1
     for(let j=-5;j<5;j++){
      const width=n=>size*Math.sqrt(1-n*n/25)
      R(a,level+j*size/5,-20,width(j),size/5,width(j+1),j===2?glass:j%2?'288397':'54b5be')
     }
    }
   }
   break
  }
  case 'bridge':
   B(0,.01,-10,44,.04,12,water)
   for(let j=-10;j<=10;j++){
    const y=3.6-j*j*.035
    B(j,y,-9,1.04,.42,4,stone,true)
    B(j,y+.42,-7.1,.23,.78,.24,trim)
    if(j%5===0)B(j,0,-9,1.4,y,4,wall)
   }break
  case 'cape':
   for(let j=0;j<7;j++)R(4+j*1.3,0,-11,4,2+j*.65,2,'867465')
   R(6,3,-11,1.55,7,1,stone);R(6,10,-11,1.4,1.3,1.4,glass);R(6,11.3,-11,1.7,1,.1,trim)
   break
  case 'pier':case 'peak':
   if(style==='peak'&&!coast){
    for(let j=-2;j<=2;j++)peak(j*9,-16,7+(seed+7*j+41)%15,7)
    break
   }
   if(style==='peak'){
    const count=1+seed%3
    for(let j=0;j<count;j++)peak((j-(count-1)/2)*10,-21,8+(seed+j*5)%13,9)
    if(terrain==='fjord'||terrain==='lake')break
   }
   for(let j=0;j<19;j++)B(0,.04,-4-j*.45,3,.14,.42,wood)
   for(let s of [-1,1]){
    const a=s*5
    B(a,.08,-10,5,.74,2,trim);R(a,.8,-10,.09,6,.09,wood)
    quad([a,6.8,-10],[a-2.3,1,-10],[a+2.3,1,-10],[a,6.8,-10],stone)
    if(style==='pier'&&s===(seed%2?1:-1)){
     if(terrain==='river'||terrain==='reef'){
      for(let k of [-1,1])for(let p of [-1,1])B(a+k,0,-4+p,.21,3,.21,wood,true)
      R(a,3,-4,2.52,1.5,.08,roof)
     }else if(terrain==='gulf'){
      lot(a,-4,3,5,3,wall)
      for(let k=-1;k<=1;k++)B(a+k*.86,5,-4,.21,1.72,2,wall)
     }else{lot(a,-4,3,h-3,3,wall);R(a,h-3,-4,2.62,2,.12,roof)}
    }
   }break
  case 'pyramid':
   for(let i=0;i<16;i++)B(0,i*.67,-14,19-i*1.1,.69,19-i*1.1,wall,true)
   if(w.code!=='EG')lot(0,-14,3,12,3,trim)
   else for(let s of [-1,1])for(let j=0;j<12;j++)B(16*s,j*.6,-17,13-j,.61,13-j,stone)
   break
  case 'tier':
   for(let j=0;j<3;j++){
    let a=14-3*j,y=j*3.3
    B(0,y,-9,a-2,2.5,5,wall,true)
    for(let x=-2;x<=2;x++)B(x*(a-2)/5,y,-6.35,.32,2.5,.34,trim)
    for(let k=0;k<4;k++)B(0,y+2.45+.22*k,-9,a-k,.23,7-.7*k,roof)
    for(let s of [-1,1])B(s*(a/2-.19),y+2.52,-9,.37,.43,7,gold)
   }break
  case 'fort':case 'arch':
   for(let s of [-1,1]){
    lot(5*s,-7,5,h,4,wall)
    for(let j=-2;j<=2;j++)B(5*s+j,h,-5,.57,.71,.65,trim)
    if(style==='fort'){
     if(['crags','cliffs','hills'].includes(terrain)){
      lot(s*7,-5,3,h+3,3,wall)
      R(s*7,h+3,-5,2.55,w.house==='clay'?.3:3,.07,roof)
     }else{
      R(s*7,0,-5,1.86,h+2,1.63,wall)
      walls.push([s*7-2,s*7+2,-7,-3])
      R(s*7,h+2,-5,1.65,.15,0,trim)
     }
     for(let k=0;k<2+seed%4;k++)B(s*(9+k*2),0,-7-k*.65,2.1,h*.64,2,wall,true)
    }
    else for(let j=0;j<9;j++)B(s*(2.5-j*.14),4+j*.32,-7,.2+.28*j,.34,4,trim)
   }
   B(0,6.8,-7,6,1.6,4,roof);break
  case 'round':
   for(let j=-2;j<=2;j++){
    const x=j*5,z=-10+j*j*1.7
    R(x,0,z,2.47,3,2.4,wall);R(x,3,z,3.1,2.45,.1,roof);B(x,0,z+2.38,1.15,2,.15,trim)
   }break
  case 'dome':case 'pillars':
   lot(0,-12,15,6,6,wall);columns(-7,6,8)
   if(style==='dome'){
    dome(0,6,-12,3.6+seed%3*.65)
    for(let s of [-1,1]){
     if(['HU','UA','VA','EC','XK'].includes(w.code)){lot(s*6,-10,3,8,3,wall);dome(s*6,8,-10,1.8)}
     else R(s*9,0,-9,1,10+seed%7,.32,stone)
    }
   }
   else for(let j=0;j<9;j++)B(0,6.6+j*.32,-8,16-j*1.7,.33,6,stone)
   break
  case 'mill':
   R(0,0,-7,3,9,1.7,wall);R(0,9,-7,2.34,2,.07,roof)
   for(let i=0;i<4;i++){
    const a=i*pi/2+.41,u=cos(a),v=sin(a)
    quad([0,7,-4],[u*6,7+v*6,-4],[u*6-v,7+v*6+u,-4],[-v,7+u,-4],wood)
   }break
  case 'arena':case 'arcade':
   for(let j=0;j<(style==='arena'?3:1);j++){
    for(let i=-4;i<=4;i++){
     let z=-8+i*i*.18
     B(i*2.5,j*4,z,.75,4,1,wall,true);B(i*2.5,j*4+3.1,z,2.6,.9,2.6,stone)
    }
   }break
  default:
   lot(0,-8,4,h+2,4,wall);B(0,h+2,-8,5,.45,5,stone)
   R(0,h+2.45,-8,3,style==='spire'?7:4,.02,roof)
   if(style==='clock')clock(h-1,-5.9)
   else B(0,h-1,-5.94,1.5,2,.16,glass)
   for(let s of [-1,1])lot(s*6,-9,7,5,5,wall)
 }
 // Vary block spacing, setbacks and roof construction while leaving the central route clear.
 const form=w.house||({rights:"brick",democracy:"stepped",postwar:"tile",fifth:"mansard",republic:"terrace"})[kind]||({east:'tiered',port:'brick',med:'mansard',high:'chalet',monsoon:'court',tropic:'veranda'})[group]||'tile'
 const pitch=7.3+(seed%11)*.13, bend=seed%7+2
 const canopy=['veranda','stilts','gallery','chalet'].includes(form)
 const round=['felt','thatch'].includes(form)
 // The approach frames the first view. Keep a clear route down its middle.
 const side=seed%2?1:-1
 const bays=2+seed%4
 for(const sign of [-1,1]){
  const a=sign*(4.5+(sign===side?.65:0))
  const n=sign===side?bays:2
  if(form==='wind'||form==='court'||form==='clay'||form==='stone'||form==='flat'){
   const height=form==='wind'?6:form==='stone'?3.8:2.75
   for(let j=0;j<n;j++){
    const z=1+j*2.2
    B(a,0,z,.44,height, .46,wall,true)
    B(a,height,z,2,.29,2.3,form==='clay'?wood:stone)
    if(form==='wind')for(let k=-1;k<=1;k++)B(a+k*.5,height+.28,z,.15,1.6,1.6,trim)
    else for(let k=0;k<3;k++)B(a,height-.32*k,z+.22+k*.11,.49,.34,.5-k*.18,wall)
   }
  }else if(canopy||round||form==='turf'){
   for(let j=0;j<n;j++){
    const z=1+j*2.9
    if(terrain==='reef'||terrain==='bay'||terrain==='gulf'){
     if(j===0||sign!==side)palm(a,z)
     else {B(a,.15,z,1.6,.36,2.5,wood,true);B(a,.52,z,.95,.08,2.2,stone)}
    }else{
     B(a,0,z,.24,2.5,.24,wood,true)
     R(a,1.65,z,1.5,form==='turf'?3:1.3,.1,form==='turf'?'47664a':'71954a')
    }
   }
  }else if(form==='stepped'||form==='brick'||form==='mansard'||form==='slate'){
   for(let j=0;j<n;j++){
    const z=1+j*2
    B(a,0,z,.6,.82,.6,stone,true)
    R(a,.82,z,.18,2.7,.14,trim)
    R(a,3.52,z,.38,.62,.49,'ffdf9b');R(a,4.14,z,.55,.5,.02,trim)
    if(j)B(a,.52,z-1,.13,.25,2,trim)
   }
  }else{
   for(let j=0;j<n;j++){
    const z=1+j*2.3
    B(a,0,z,.18,3.75,.18,wood,true)
    B(a,3.6,z,1.8,.15,.16,wood)
    B(a,1.95,z,1.23,1.65,.08,j%2?trim:roof)
    B(a,2.23,z,1.24,.12,.09,stone)
   }
  }
 }
 for(const s of [-1,1])for(let j=0;j*pitch<108;j++){
  const z=j*pitch-2+(s>0?seed%4:0),x=s*(10+1.4*sin(j/bend*3+s)+rand()*2)
  if(z>85||Math.abs(z-55)<3){if(coast&&['reef','gulf','bay'].includes(terrain))palm(x,z);continue}
  const width=4.6+rand()*2.6,d=pitch-1.2-rand()*1.6,front=x-s*width/2
  const recent=year>=1970&&j%3===1
  const h=recent?6+2.6*((seed+j)%5):round||form==='stilts'?2.8:3+Math.floor(rand()*(year>=1900?3:2))*2.6
  const color=({stone:'cabda1',clay:'b48153',brick:'ae5e44',timber:'975b3b',turf:'553c2c',felt:'efe4cd'})[form]||(j%3?wall:stone)
  if(round&&!recent){
   R(x,0,z,2.5,h,2.5,color);R(x,h,z,3,form==='felt'?1:3,.35,form==='felt'?stone:'b38346')
   B(x-s*2.46,0,z,.18,2,.98,wood)
   walls.push([x-2.8,x+2.8,z-2.8,z+2.8]);lots.push([x,z,5,5]);continue
  }
  const lift=form==='stilts'&&!recent?1.4:0
  if(lift){
   for(const a of [-1,1])for(const b of [-1,1])B(x+a*width*.4,0,z+b*d*.4,.27,lift,.27,wood)
   B(x,lift,z,width,h,d,color,true);lots.push([x,z,width,d])
   for(let k=0;k<4;k++)B(front-s*k*.34,0,z,.36,lift-k*.33,1.4,wood,true)
  }else lot(x,z,width,h,d,recent?'b5b6af':color)
  const top=h+lift
  if(recent||['court','flat','wind','clay','terrace','stone'].includes(form)){
   B(x,top,z,width+.32,.24,d+.32,stone)
   if(!recent){
    for(const a of [-1,1])B(x,top,z+a*d*.49,width,.65,.22,color)
    if(form==='wind'){B(x,top,z,1.7,2.6,1.7,stone);for(let a=-1;a<=1;a++)B(x-s*.85,top+1,z+a*.48,.1,1.3,.27,glass)}
    if(form==='court'||form==='clay')for(let a=-2;a<=2;a++)B(front,top,z+a*.92,.8,.2,.2,wood)
    if(form==='terrace')B(x+s,top,z,width*.6,1.85,d*.6,color)
    if(form==='stone')for(let k=0;k<4;k++)B(front,top-.65+k*.2,z,.5,.11,d+.35,stone)
   }
  }else{
   const cap=({turf:'61754c',metal:'849aa2',slate:'454c5e',mansard:'44475b',timber:'563625'})[form]||roof
   const rise=form==='slate'?3.4:form==='chalet'?1.4:2.2
   for(const a of [-1,1]){
    const edge=z+a*(d/2+.6)
    quad([x-width/2-.6,top,edge],[x+width/2+.6,top,edge],[x+width/2+.6,top+rise,z],[x-width/2-.6,top+rise,z],cap,a<0?.75:1)
    const u=x+a*width/2
    quad([u,top,z-d/2],[u,top,z+d/2],[u,top+rise,z],[u,top,z-d/2],color)
   }
   if(form==='stepped')for(let k=0;k<5;k++)B(front,top+k*.55,z,.36,.58,d*(1-k*.2),color)
   if(form==='mansard')for(let a of [-1,1])B(front,top+.16,z+a,.42,1,.7,glass)
   if(form==='tiered')for(let k=0;k<3;k++)B(x,top+k*.65,z,width+2-k,.2,d+2-k,trim)
   if(form==='timber'||form==='brick')B(x,top,z+1,.78,2.75,.72,color)
  }
  if(canopy&&!recent){
   B(front,top-.35,z,2.65,.2,d+.45,wood)
   for(const a of [-1,1])B(front-s*1.16,0,z+a*d*.42,.18,top,.18,wood,true)
   if(h>4)B(front,2.7,z,2.6,.2,d,trim)
  }
  B(front,lift,z,.18,2,1.1,wood)
  for(let y=lift+.85;y<top-1;y+=2.6)for(const a of [-1,1]){
   const v=z+a*d*.32
   B(front,y,v,.21,1.24,recent?d*.34:.94,recent?'46687a':glass)
   B(front-s*.12,y,v,.17,.12,1.17,trim)
   if(!recent&&['clay','gallery','court','timber'].includes(form))
    for(let n=-1;n<=1;n++)B(front-s*.15,y,v+n*.27,.09,1.24,.065,wood)
  }
 }
 const stories=[title,'Earlier milestone · '+lines[0],areas[2]+' · '+country+' · '+year,areas[3]+' · '+title,areas[4]+' · '+country]
 for(let i=0;i<5;i++)people.push([i%2?-1.72:1.72,[12,27,52,72,92][i],areas[i],stories[i]])
}

function buildArchive(walk){
 if(route)return buildWorld(route)
 const B=box,R=ring,[country,id,city,year,title,areas,colors,voices]=walk
 const [soil,sky,horizon,wall,trim,slate]=colors
 const india=id==='republic',usa=id==='rights',jp=id==='postwar',fr=id==='fifth',sa=id==='democracy'
 const ivory='f6e6c9',glass='34435a',iron='282f39'
 districts=areas
 document.body.style.background='linear-gradient(#'+sky+',#'+horizon+' 54%,#'+soil+')'
 function lot(x,z,w,h,d,color){
  B(x,0,z,w,h,d,color,true);lots.push([x,z,w,d])
 }
 function tree(x,z,h){
  R(x,0,z,.18,h,.1,'634739')
  R(x,h*.55,z,1.6,h*.63,jp?.12:1.1,sa?'437d59':'55763e')
  R(x,h,z,1.1,1,.35,'729448')
 }
 function cornice(x,y,z,w,d){B(x,y,z,w+.45,.2,d+.45,ivory);B(x,y+.2,z,w+.7,.14,d+.7,slate)}
 function steps(x,z,w,n){
  for(let i=0;i<n;i++)B(x,0,z+i*.34,w,(n-i)*.12,.4,trim)
 }
 function posts(x,z,n,spacing,h){
  for(let j=0;j<n;j++){
   const u=x+(j-(n-1)/2)*spacing
   R(u,0,z,.32,h,.24,ivory)
   B(u,h-.35,z,.8,.35,.8,ivory)
   B(u,0,z,.82,.45,.82,trim)
  }
 }
 B(0,-.34,40,155,.33,190,soil)
 B(0,-.01,44,8,.024,128,usa?'af8763':india?'cdae87':'79787b')
 for(const side of [-1,1]){
  B(side*4.65,0,44,1.3,.06,128,ivory)
  for(let i=0;i<11;i++){
   const z=i*10-5,x=side*4.25
   if(i>=3)break
   if(i%2===0){tree(side*5.5,z,4+i%3);continue}
   R(x,0,z,.085,3,.06,iron)
   R(x,3,z,.16,.46,.24,jp?'eb553b':'ffdf8a')
   R(x,3.46,z,.3,.24,.03,iron)
  }
 }
 // Landmark at the end of the northbound walk.
 if(india){
  lot(0,-13,34,5,6,wall)
  lot(0,-10,11,7,4,trim)
  posts(0,-7.4,8,1.36,6.6);cornice(0,6.55,-10,12,6);steps(0,-7,11,6)
  R(0,7,-11,3.7,1.65,3.7,wall);dome(0,8.65,-11,3.3)
  for(const s of [-1,1]){posts(s*11,-9.3,6,1.75,5);cornice(s*11,5,-13,11,8);R(s*14,5.4,-12,1,1,1,trim);dome(s*14,6.4,-12,1.1)}
 }else if(usa){
  lot(0,-11,21,6,6,wall);cornice(0,6,-11,21,6)
  for(let i=0;i<6;i++)B(0,6.3+i*.31,-11,21,.36,6-i*.93,slate)
  lot(0,-8,4,8,4,wall);cornice(0,8,-8,4,4)
  B(0,8.3,-8,2.8,2.7,2.8,ivory)
  B(0,9,-6.54,1.3,1.3,.15,glass)
  B(0,9.6,-6.43,.51,.07,.1,ivory);B(0,9.59,-6.43,.07,.52,.1,ivory)
  R(0,11,-8,1.95,1,1.1,slate);R(0,12,-8,.94,1.65,.94,ivory);R(0,13.65,-8,1.2,3,.01,slate)
 }else if(jp){
  lot(0,-13,36,5,6,'c9c1ae');lot(0,-10,11,8,6,'b6ac97')
  steps(0,-6,12,9);posts(0,-6.4,6,1.9,7.9)
  for(let i=0;i<10;i++)B(0,8+i*.79,-11,11-i*.93,.81,9-i*.72,i<3?'c7baab':'8b8177')
 }else if(fr){
  for(const s of [-1,1]){
   lot(s*5,-10,4,10,6,wall)
   for(let j=0;j<3;j++)B(s*5,1+j*2.4,-6.92,2.7,2.1,.22,trim)
   for(let j=0;j<12;j++){
    const gap=3*Math.sqrt(1-(j/12)**2)
    B(s*(gap+3)/2,7+j*.25,-10,3-gap,.28,6,wall)
   }
  }
  B(0,10,-10,14,2.8,6,wall);cornice(0,10.2,-10,14,6);cornice(0,12.8,-10,14,6)
  for(let j=-5;j<=5;j++)B(j,11,-6.97,.74,1.3,.16,trim)
 }else{
  for(let j=-3;j<=3;j++)B(j*8,0,-40,10,14-Math.abs(j)*1.25,12,'666783')
  lot(0,-12,28,6,6,'b96652');posts(0,-7.5,6,1.8,6.5);steps(0,-7,11,6)
  cornice(0,6,-12,28,6);cornice(0,6.4,-9,11,5)
  for(let j=0;j<8;j++)B(0,6.7+j*.28,-9,11-j*1.35,.3,5,ivory)
  R(0,7,-13,2.6,2.8,2.6,ivory);dome(0,9.8,-13,2.5)
 }
 if(!fr){
  for(const s of [-1,1])for(let j=0;j<4;j++)for(let y of [1,3.5])
   B(s*((usa?3:6.5)+j*2),y,usa?-7.95:sa?-8.94:-9.94,1,1.45,.16,glass)
  B(0,0,usa?-5.94:jp?-6.94:sa?-8.94:-7.94,1.9,3,.18,'51372b')
 }
 // Neighbourhoods open onto a continuous central avenue and cross streets.
 for(const s of [-1,1]){
  for(let i=0;i<14;i++){
   const z=i*8-2
   if([4,7,10,12,13].includes(i)||i===6||i===9&&usa)continue
   const x=s*(i<2?11:9),h=fr?10+i%3:jp?3+i%3:usa?5+i%2:4+i%4
   const paint=sa?['d66980','f2b854','47aca9','ac87bf'][i%4]:i%2?wall:trim
   lot(x,z,6,h,6,paint)
   const face=x-s*3
   if(jp){
    for(let k=0;k<5;k++)B(x,h+k*.32,z,8-k*.7,.34,7-k*.62,slate)
    for(let k=-3;k<=3;k++)B(face-s*.08,0,z+k*.93,.2,h,.1,'422e28')
    B(face-s*.25,2.1,z,.35,.68,4,'284670')
   }else{
    cornice(x,h,z,6,6)
    if(usa||fr){B(x,h+.33,z,5.8,1.35,5.8,slate);B(x+1,h+1,z,1,1.7,.9,wall)}
    if(india)posts(face-s*.6,z,1,1,3)
   }
   B(face-s*.07,0,z,.18,2,1.15,'513727')
   for(let y=1;y<h-1;y+=2.5)for(const a of [-1.85,1.85]){
    B(face-s*.1,y,z+a,.24,1.25,1.04,glass)
    B(face-s*.25,y,z+a,.1,1.25,.07,ivory)
    if(fr){B(face-s*.51,y-.08,z+a,.99,.14,1.7,ivory);B(face-s*.99,y,z+a,.07,.6,1.66,iron)}
   }
   if(i%3===0)for(let j=-3;j<=3;j++)B(face-s*.86,2.55,z+j*.58,2,.15,.58,j%2?slate:ivory)
  }
  for(const z of [24,44,68,92]){
   B(s*19,0,z,28,.018,4,'ac9983')
   for(let j=0;j<3;j++){
    const u=s*(15+j*7)
    if(z===92)tree(u,z+4,5)
    else{lot(u,z+6,5,5+j,5,j%2?wall:trim);cornice(u,5+j,z+6,5,5);B(u,0,z+3.46,1.45,2.5,.12,glass)}
   }
  }
  for(let j=0;j<6;j++)tree(s*(10+j*4),101,5+j%3)
 }
 for(let i=0;i<5;i++) people.push([i%2?-1.9:1.9,[12,27,52,72,92][i],...voices[i]])
}

function expand(era=0){
 if(archiveScene)return buildArchive(archiveScene)
 const entry=events[idx]||events.find(e=>e[5]==='delhi')
 const year=place==='delhi'?[1650,1911,1947,2026][era]:+entry[0]
 const coastal=[11,12,23,33,37,45,46,53,54].includes(idx)
 const high=[5,7,18,19,26,31,36,38,41,47,48,49].includes(idx)
 const rural=[1,4,9,14,22,25,27,34,35,36,37,38].includes(idx)
 const modern=year>=1950&&!rural,fort=[8,15,16,17,18,20,21,28,29].includes(idx)
 const stone=year<1200,colonial=year>=1750&&!modern
 const shade=high?'837960':coastal?'d5b885':rural?'93a362':modern?'b6aa99':'cda87c'
 let seed=(idx+3)*8783
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 const pick=arr=>arr[Math.floor(random()*arr.length)]
 // Clip at the southern edge so old boundary walls never seal the new route.
 const core=[]
 for(let i=0;i<data.length;i+=18){
  let poly=[]
  for(let n=0;n<3;n++){
   let a=i+6*n,b=i+6*((n+1)%3),za=data[a+2],zb=data[b+2]
   if(za<=16)poly.push(data.slice(a,a+6))
   if((za<=16)!=(zb<=16)){
    let v=data.slice(a,a+6),f=(16-za)/(zb-za)
    v[0]+=f*(data[b]-v[0]);v[1]+=f*(data[b+1]-v[1]);v[2]=16;poly.push(v)
   }
  }
  for(let j=2;j<poly.length;j++)core.push(...poly[0],...poly[j-1],...poly[j])
 }
 data=core;walls=walls.filter(w=>w[2]<16).map(w=>[w[0],w[1],w[2],Math.min(w[3],16)])
 lots=[]
 const B=box
 B(0,-.32,62,175,.31,116,shade)
 const main=modern?'585968':high?'bfb4a2':stone?'e0c197':'e1ba89'
 B(0,-.01,61,7,.021,90,main)
 const offset=idx%3-1,span=coastal?29:38
 const lanes=[23,43+offset*3,66-offset*2,89]
 districts=['Landmark',coastal?'Quayside':high?'Hillside':'Workshops',rural?'Village green':'Central square',modern?'Civic quarter':fort?'Palace road':'Residential lanes',coastal?'Boat landing':high?'Mountain pass':'Outer gardens']
 for(const l of lanes)B(0,-.008,l,span*2,.017,5,main)
 for(const s of [-1,1])B(s*18,-.01,61,4,.018,88,main)
 function plant(u,v){
  B(u,0,v,.35,3.9,.35,wood,true)
  if(coastal)for(let k=0;k<8;k++){let a=k*.7854;quad([u,4,v],[u+cos(a)-.5*sin(a),4.4,v+sin(a)+.5*cos(a)],[u+3*cos(a),3,v+3*sin(a)],[u+cos(a)+.5*sin(a),4.4,v+sin(a)-.5*cos(a)],k%2?'508556':'326342')}
  else {ring(u,2,v,1.8,high?4:2,high?0:1.45,high?'285047':'456839');if(!high)ring(u,4,v,1.45,1,0,'6b963d')}
 }
 function house(u,v,w,d,s){
  let h=modern?5+Math.floor(random()*5)*3:high||rural?3:3+Math.floor(random()*3)*2
  let c=pick(modern?['dcd4c1','99b2bd','c97856','8d908f']:high?['eee0bb','963b32','d3b187']:coastal?['f1dcab','94bfae','db9961']:stone?['c59463','b4855a','deb37e']:['d79659','bf6443','dec398','9b5544'])
  B(u,0,v,w,h,d,c,true);lots.push([u,v,w,d])
  B(u,h,v,w+.55,.24,d+.55,modern?'575e69':white)
  let front=u-s*(w/2+.045)
  B(front,0,v,.11,2.3,1.45,wood)
  for(let j=0;j<h-1;j+=2.8)for(let k of [-1,1]){
   B(front,j+.8,v+k*d*.31,.13,1.25,modern?d*.31:.92,modern?'305167':dark)
   B(u+k*w*.26,j+.8,v,1.1,1.2,d+.09,dark)
  }
  if(high||rural||coastal||place==='wood'){
   for(let k of [-1,1])quad([u-w*.6,h+.25,v+k*d*.6],[u+w*.6,h+.25,v+k*d*.6],[u+w*.6,h+2.2,v],[u-w*.6,h+2.2,v],k===1?'ac5033':'743a2f')
  }else if(fort&&random()<.36)dome(u,h+.25,v,1.55)
  else if(colonial||modern){B(front,h,v,2,.22,d,white);for(let k of [-1,1])B(front-s*.85,0,v+k*d*.38,.23,h,.23,white)}
  else for(let k=-2;k<=2;k++)B(front,h+.22,v+k*d*.19,.42,.5,.54,c)
 }
 for(let s of [-1,1]){
  for(let j=0;j<4;j++){
   let lo=lanes[j]+3,hi=(lanes[j+1]||106)-3,mid=(lo+hi)/2
   for(let row=0;row<2;row++){
    let u=s*(row?25:10)
    if(!row&&j===3)continue
    if((coastal&&s===1&&row)||(!row&&j===1)||(rural&&row&&j%2)){
     for(let k=-1;k<=1;k++)plant(u+random()*3,mid+k*4)
     continue
    }
    if(row&&high){ring(u,0,mid,5,6+random()*8,.4,'716761');walls.push([u-5,u+5,mid-5,mid+5]);continue}
    let count=hi-lo>11?2:1
    for(let k=0;k<count;k++)house(u+s*(random()-.5)*2,lo+(k+.5)*(hi-lo)/count,6+random()*2,(hi-lo)/count-1,s)
   }
  }
  for(let j=0;j<10;j++){
   let v=20+j*9
   if(high)ring(s*48,0,v,13,15+random()*15,0,'73828a')
   else if(!(coastal&&s>0))house(s*38,v,7,8,s)
  }
 }
 if(coastal){B(52,0,63,44,.035,96,'247e90')
 for(let j=0;j<4;j++){let v=lanes[j];B(34,.08,v,11,.2,2,wood);B(38,.24,v+3,6,.62,2,wood);ring(38,.7,v+3,.09,6,.09,wood);quad([38,6.7,v+3],[35,1,v+3],[41,1,v+3],[38,6.7,v+3],white)}}
 const square=(lanes[1]+lanes[2])/2
 for(let s of [-1,1]){
  let u=s*7
  if(s<0){B(u,0,square,5,.45,6,stone?wood:white,true);B(u,.46,square,4.55,.05,5.5,teal);ring(u,.5,square,.5,1.3,.24,white);ring(u,1.8,square,1,.25,.25,gold)}
  else{for(let a of [-2,2])for(let b of [-2,2])B(u+a,0,square+b,.32,3.6,.32,wood,true)
  B(u,3.6,square,5,.3,5,white);if(fort)dome(u,3.9,square,2);else ring(u,3.9,square,3.3,2,0,red)}
  for(let j=0;j<6;j++)plant(s*(5+j*4),99)
  if(high||rural)for(let j=0;j<4;j++)for(let k=0;k<5;k++)B(31*s,.01,27+j*20+k,6,.08,.75,k%2?'8f9c42':'577737')
  if(modern&&!rural)for(let j=0;j<3;j++){let u=3.4*s,v=[20,41,63][j];B(u,0,v,1.45,.7,3.5,pick([red,white,teal]),true);B(u,.7,v,1.3,.6,2,'405864')}
  if(fort)for(let j=0;j<3;j++)tower(31*s,30+j*24,7)
  if(stone&&!high)for(let j=0;j<8;j++)B(16*s,0,48+j*2,.5,3,.5,'b69164',true)
 
 }
 for(let i=0;i<6;i++)if(modern)B(0,.015,28+i*11,.14,.015,3,white)
 for(let s of [-1,1])B(s*4,0,103,2,7,3,stone?sandstone():red,true)
 B(0,6,103,10,1.6,3,white)
 function sandstone(){return 'af8967'}
 for(let [i,[a,b]] of [[-1.78,28],[3,44],[-3,60],[1.83,73],[-1.7,92],[15,23],[-16,89]].entries())person(a,b,0,i+5+era*2)
}

// District sets use the same geometry and collisions as the rest of the walk.
// The avenue remains open through the middle of every set.
let arrivals=[]
function furnish(era){
 const B=box,R=ring,P='ffedc4',ink='253044',oak='754326',grass='578444',brass='e6ac49'
 const city=archiveScene?.[1],year=selectedYear
 const [cloth,trim]=archiveScene?archiveScene[6].slice(3):({
  silk:['b52e56','107567'],maratha:['a34527','71355e'],court:['147669','a64b39'],mountain:['862f38','c99138'],indus:['a65832','d9ac6c'],woven:['303754','b43439'],bengal:['b33532','f4dfb2'],desert:['cf5442','f2b04d']
 }[wardrobe]||[year<1800?'b46336':'22727b',year<1800?'c7a866':'bd4737'])
 const colors=[cloth,trim,brass,'284469','963744','33776a',P]
 const base=(u,v,w,d,h,col)=>{B(u,0,v,w,h,d,col,true);lots.push([u,v,w,d])}
 function bench(u,v,w=2.6){
  base(u,v,w,.67,.53,oak);B(u,.54,v,w+.14,.12,.78,trim)
  B(u,.72,v+.34,w,.43,.1,oak)
 }
 function stall(u,v,tint){
  for(const s of [-1,1])B(u+s*1.36,0,v,.1,2.83,.1,oak)
  for(let i=-3;i<=3;i++){
   const a=u+i*.438,c=i%2?tint:P
   B(a,2.78,v-.55,.44,.12,2.05,c);B(a,2.55,v-1.54,.44,.26,.1,c)
  }
  base(u,v-.55,2.68,1,.8,oak);B(u,.8,v-.55,2.8,.08,1.12,P)
 }
 function books(u,v,paris){
  const frame=paris?'245842':oak
  stall(u,v,paris?frame:'bb482f')
  B(u,.87,v,2.64,1.52,.18,frame)
  for(let k=0;k<3;k++){
   const y=.9+k*.488
   B(u,y,v-.19,2.64,.055,.42,frame)
   for(let i=0;i<13;i++){
    const a=u-1.18+i*.196,h=.25+.043*((i*3+k)%5)
    B(a,y+.054,v-.22,.176,h,.26,colors[(i+k*3)%7])
    B(a,y+h-.025,v-.353,.14,.024,.014,brass)
   }
  }
  for(let a of [-.88,.88])for(let k=0;k<4;k++){
   B(u+a,.88+k*.078,v-.78,.55,.074,.44,colors[(k+2)%7])
   B(u+a,.895+k*.078,v-1,.48,.045,.012,P)
  }
  for(let s of [-1,1]){
   B(u+s*.192,.9,v-.79,.38,.081,.46,P)
   for(let j=0;j<5;j++)B(u+s*.19,.945,v-.93+j*.063,.27,.009,.012,ink)
  }
 }
 function grove(u,v,type){
  B(u,0,v,.35,3.6,.35,oak,true)
  if(type==='pine'){for(let j=0;j<3;j++)R(u,1.1+j*1.15,v,1.9-j*.33,2.75,0,j%2?'34725b':'205843');return}
  R(u,1.9,v,.7,1.35,1.89,'406f37');R(u,3.25,v,1.89,1.75,.3,type==='chestnut'?'c17f32':'699046')
  if(type==='fruit')for(let i=0;i<12;i++)B(u+1.63*cos(i*2.4),2.95+i%3*.17,v+1.63*sin(i*2.4),.23,.27,.24,i%2?'cf3434':brass)
 }
 function bed(u,v){
  base(u,v,1.43,3,.29,'9a5940');B(u,.29,v,1.36,.14,2.9,grass)
  for(let i=0;i<9;i++)B(u+(i%2?-.3:.3),.42,v-1.15+i*.29,.31,.21,.29,['f5ad33','f6e5cf','c03655'][i%3])
 }
 function garden(v,type){
  for(const s of [-1,1]){
   B(s*10,.025,v+2,16,.063,15,grass)
   for(let j=0;j<3;j++){
    grove(s*(4+j%2),v-1+j*5,type)
    if(type==='fruit')grove(s*9,v+j*4,type)
    else if(type!=='pine')bed(s*2.4,v+j*4)
   }
   if(type==='pine')for(let j=0;j<4;j++)R(s*(2.4+j*.4),0,v+j*2,.66,.54,.31,'686e72')
  }
 }
 function flag(u,v){
  R(u,0,v,.067,6,.067,iron)
  ;['ef8d2e',P,'237343'].forEach((c,i)=>B(u+1.06,5.48-i*.47,v,2.12,.47,.04,c))
  B(u+1.06,5.1,v,.24,.24,.058,'23447c')
 }
 const iron='33353c'
 arrivals=[[0,14,0],[0,25,pi],[0,50,pi],[0,70,pi],[0,90,pi]]
 for(let k=1;k<5;k++){
  const name=districts[k],v=arrivals[k][1]+5
  const lawn=['Public square','Market green','Civic square','Village green','Central square','Fountain square','Station plaza'].includes(name)
  if(lawn)B(0,.025,v,13,.05,11,name.includes('green')?grass:'c8af8c')
  if(name==='Garden path'||name==='Bungalow gardens'||name==='Pine gardens'||name==='Orchards'||name==='Chestnut gardens'||name==='Outer gardens'){
   garden(v,name==='Pine gardens'?'pine':name==='Orchards'?'fruit':name==='Chestnut gardens'?'chestnut':wardrobe==='mountain'?'pine':'')
   if(name==='Bungalow gardens'){
    base(0,102,12,5,3.2,'ffe2ae')
    for(let j=0;j<6;j++)B(0,3.15+j*.29,101,14-j*1.5,.31,8-j*.91,'ac4c31')
    for(let j=-2;j<=2;j++){B(j*2.4,0,98,.22,3.26,.22,P);B(j*2.4,.6,99.45,1.2,1.7,.14,'285349')}
   }
   if(name==='Garden path')for(let z of [28,34]){for(let s of [-1,1])B(s*1.73,0,z,.16,3,.18,oak);B(0,3,z,4,.24,.46,grass)}
   continue
  }
  if(name==='Quayside'||name==='Boat landing'){
   const q=k===1?23:89
   arrivals[k]=[22,q,pi/2]
   for(let s of [-1,1]){
    for(let j=0;j<4;j++)B(28+j*1.6,0,q+1.25*s,.22,1.15,.22,oak,true)
    for(let j=0;j<3;j++)B(26+j*.99,0,q+s*2.4,.9,.7+j*.2,.94,k===1?oak:'b5a06f',true)
    R(32,.26,q+s*4,.6,.6,1.12,oak)
    B(32,.76,q+s*4,1.34,.22,4,trim)
    if(k===4)B(32,1,q+s*4,.09,4,.09,oak)
   }
   continue
  }
  if(name==='Mountain overlook'){
   for(let j=-3;j<=3;j++)B(j*7,0,116,7.4,10-Math.abs(j)*1.45,8,'636481')
   for(let j=-5;j<=5;j++)B(j*1.3,0,99,.15,1.18,.15,oak)
   B(0,1.14,99,13,.14,.15,oak,true);bench(3,96);bed(-3,95);continue
  }
  for(let s of [-1,1]){
   const u=3.14*s
   switch(name){
   case 'Book market':case 'Bookstalls':
    books(u,v,name==='Bookstalls')
    if(city==='fifth'){B(s*8,.069,v+6,12,.05,4,'478e9a');B(s*8,0,v+4,12,.76,.3,'acaa93',true)}
    else books(u,v+6,false)
    break
   case 'Print shops':
    base(u,v,2.46,1,.96,oak)
    for(let j of [-1,1])B(u+j,0,v,.21,2.9,.25,oak)
    B(u,2.61,v,2.46,.26,.37,oak);R(u,1.41,v,.13,1.4,.13,iron)
    B(u,1.58,v-.16,1.78,.2,.74,oak);B(u,2.05,v,1.68,.086,.1,iron);B(u,.97,v,1.8,.04,.85,P)
    for(let i=0;i<5;i++)B(u,.97+i*.3,v+1,1.62,.26,.07,P)
    break
   case 'Timber workshops':
    for(let j=0;j<6;j++)B(u,.16*j,v,2.75,.15,1,j%2?'daa665':oak,true)
    for(let j of [-1,1])B(u+j,0,v+.55,.18,3.18,.19,oak)
    B(u,3.11,v+.55,3.36,.25,.32,oak);B(u,1,v,.25,.35,.7,iron)
    break
   case 'Café terraces':
    for(let j=0;j<2;j++){
     const z=v+j*5
     R(u,.01,z,.12,.86,.12,iron);R(u,.86,z,.81,.085,.81,P)
     B(u,0,z,.06,2.97,.06,iron,true);R(u,2.48,z,1.58,.56,.11,j?P:'ba313b')
     for(let d of [-1,1]){B(u+d,0,z,.42,.47,.52,oak,true);B(u+d*1.21,.45,z,.09,.53,.52,oak);R(u+d*.4,.95,z,.095,.15,.115,trim)}
    }break
   case 'Colourful terraces':case 'Brick row':case 'Residential lanes':{
    const brick=name==='Brick row',cape=name==='Colourful terraces'
    for(let j=0;j<3;j++){
     const z=v+j*4,x=s*5.4,h=brick?5.2:cape?3.28:year<1500?2.5:3.6
     base(x,z,3.2,3.86,h,brick?'994336':cape?['ee7c94','299e91','ffd04b'][s>0?j:2-j]:colors[(j+2)%7])
     B(x,h,z,3.58,.21,4,P);B(s*3.75,0,z,.15,2,.96,oak)
     for(let a of [-1,1]){B(s*3.74,1.05,z+a*1.12,.18,.91,.75,ink);B(s*3.65,.99,z+a*1.12,.25,.1,.89,P)}
     if(brick){B(x,h+.2,z,3.3,1,3.85,ink);B(x,h+.7,z+1,.55,1.6,.5,'a4513b');for(let a of [-1,1])B(s*3.7,3.2,z+a,.22,1.36,.96,P)}
     B(s*3.44,0,z,.71,.25,1.25,P)
    }break}
   case 'Shopping lane':case 'Community shops':case 'Market green':
    stall(u,v,city==='postwar'?ink:cloth)
    for(let j=-3;j<=3;j++){
     if(city==='postwar'){
      B(u+j*.35,1.99,v-1.41,.33,.55,.05,'2b486a')
      R(u+j*.31,.89,v-.5,.108,.33,.13,j%2?P:trim)
     }else R(u+j*.32,.88,v-.57,.151,.27,.14,colors[j+3])
    }
    if(city==='postwar')R(u,2.88,v,.29,.65,.29,'e24638')
    if(city==='democracy')for(let j=0;j<4;j++)B(u,.93+j*.33,v+.02,2.4,.23,.29,colors[j])
    break
   case 'Station plaza':
    base(s*4.54,v+2,5.8,3,3.5,'91644b')
    B(s*4.54,3,v+2,6.5,.45,4.47,ink)
    for(let j=-1;j<=1;j++)B(s*4.54+j*1.55,.72,v+.2,1.27,1.66,.19,'314351')
    B(s*1.49,0,v+1,.21,4,.21,ink)
    B(s*.55,.085,v+4,.088,.07,14,iron)
    if(s===1){B(0,3.91,v+1,4,.55,.38,ink);B(0,4.26,v+.9,1.16,1.13,.28,P);B(0,4.75,v+.74,.09,.51,.08,ink);B(.16,4.75,v+.74,.39,.09,.08,ink)}
    break
   case 'Fountain square':
    if(s===1){
     const a=1.95
     base(a,v,3.5,3.5,.29,'c1aba1')
     for(let j=0;j<3;j++){const h=.3+j*.98,r=1.86-j*.61
      R(a,h,v,r*.63,.35,r,'e9d6ad');R(a,h+.35,v,r,.055,r,'4ebdc6');R(a,h+.39,v,.22,.66,.15,P)
      if(j)for(let i=0;i<9;i++)R(a+r*.93*cos(i*.698),h-.59,v+r*.93*sin(i*.698),.033,.98,.033,'86d6e3')
     }
    }else bench(u,v)
    break
   case 'Civic square':case 'Public square':
    bench(u,v);bed(s*4.2,v+3)
    if(city==='republic')flag(u,v+2)
    else{B(u,0,v+1,.12,3,.16,oak);B(u,1.25,v+1,2.8,1.6,.18,ink)
     for(let j=-1;j<=1;j++)B(u+j*.78,1.52,v+.89,.68,1.06,.08,colors[j+2])}
    break
   case 'Workshops':{
    const pottery=year<800||wardrobe==='desert'
    stall(u,v,cloth)
    if(pottery||s<0&&year<1900){
     for(let j=-2;j<=2;j++){
      const a=u+j*.5,t=j%2?'cc7041':'994833'
      R(a,.88,v-.58,.122,.285,.237,t);R(a,1.165,v-.58,.237,.185,.104,t);R(a,1.35,v-.58,.14,.05,.14,brass)
     }
    }else{
     for(let j=-1;j<=1;j++)B(u+j,1,v,.085,1.4,.16,oak)
     for(let j=0;j<8;j++)B(u,1+j*.165,v-.11,2.12,.154,.072,colors[(lookSeed+j)%7])
     for(let j=0;j<4;j++)B(u,.89+j*.105,v-.7,1.44,.099,.54,colors[j])
    }break}
   case 'Hillside':case 'Mountain pass':
    for(let j=0;j<3;j++){
     const a=s*(5+j%2),z=v+j*3
     R(a,.02,z,3,j+3+(k===4?4:0),.31,j%2?'83796d':'646262')
     if(k===4&&[7,19,41,48].includes(idx))R(a,j+5.35,z,1,1.8,.07,'fff9ed')
    }
    if(k===1)for(let j=0;j<4;j++)B(u,j*.28,v+j,2.2,.31,1.03,j%2?grass:'92856b')
    else for(let j=0;j<3;j++)R(s*1.92,j*.32,v,.62-j*.15,.32,.5-j*.14,'867769')
    break
   case 'Village green':
    if(s===1)grove(u,v,'fruit')
    else{
     R(u,0,v,1,.89,1,'997152');R(u,.89,v,1,.03,1,'316373')
     for(let j of [-1,1])B(u+j,0,v,.15,2.7,.15,oak,true)
     B(u,2.59,v,2.38,.16,.15,oak);B(u,.95,v,.043,1.64,.044,brass)
    }break
   case 'Central square':
    for(let j=0;j<3;j++)R(u,j*.33,v,1.1-j*.24,.34,.98-j*.24,year<1200?'b68c60':P)
    if(year>=1950&&!route&&(!archiveScene||kind==="republic"))flag(u,v)
    else{R(u,1,v,.28,2.5,.21,trim);R(u,3.5,v,.55,.35,.33,brass)}
    break
   case 'Civic quarter':
    base(s*4.6,v+3,5.8,4.8,4,P)
    for(let j=0;j<4;j++)B(s*(2.3+1.5*j),0,v+.52,.33,4.3,.45,'b36440',true)
    B(s*4.6,4.23,v+1,6.25,.5,2.87,trim);flag(u,v)
    break
   case 'Palace road':
    for(let j=0;j<3;j++){
     const z=v+j*4
     base(s*2.9,z,1.32,1.5,5.25,cloth)
     B(s*2.9,5.25,z,1.79,.38,1.85,P)
     if(['silk','maratha'].includes(wardrobe))R(s*2.9,5.63,z,1.19,1.32,.2,trim)
     else dome(s*2.9,5.63,z,.97)
     if(s===1)B(0,4.58,z,5.2,.58,.83,trim)
     B(s*2.9,2,z-.79,.65,2.39,.09,brass)
    }break
   default:throw Error('Unknown district '+name)
   }
  }
 }
}
// Every walk opens in its documented year. Other stops are illustrative.
const baseYear=Number(archiveScene?.[3]??events[idx]?.[0]??key.get('year')??1650)
const eraStops=[1650,1911,1947,2026]
const years=[...new Set([...eraStops,baseYear])].sort((a,b)=>a-b)
const yearText=y=>y<0?-y+' BCE':String(y)
const placeName=archiveScene?.[2]||events[idx]?.[2]||document.querySelector('strong').textContent.split(' · ')[0]
let selectedYear=baseYear
function addPeople(era=0){dressFor(era);expand(era);if(!route?.remote)furnish(era);people.forEach(([x,z],i)=>{person(x,z,0,i+era*2);walls.push([x-.56,x+.56,z-.56,z+.56])})
}
addPeople()
let world=data,ctx=hardware?null:canvas.getContext('2d')
let previous=''
function cpu(dist,s,c,moving,dt){
let id=[traveller,posing,x,z,pitch,yaw,dist,innerWidth,innerHeight].join()
if(id===previous&&!moving)return
previous=id
let w=canvas.width=Math.min(850,innerWidth),h=canvas.height=Math.round(w*innerHeight/innerWidth),im=ctx.createImageData(w,h),colors=new Uint32Array(im.data.buffer),depth=new Float32Array(w*h),cp=cos(pitch),sp=sin(pitch)
function paintMesh(mesh){
let points=[]
for(let i=0;i<mesh.length;i+=18){
points.length=0
for(let j=i;j<i+18;j+=6){let a=mesh[j]-x,b=mesh[j+1]-1.56-dist*.29,u=mesh[j+2]-z,l=a*s-u*c+dist
points.push([a*c+u*s,b*cp-l*sp,l*cp+b*sp])}
let poly=[]
for(let j=0;j<3;j++){let a=points[j],b=points[(j+1)%3];if(a[2]>.09)poly.push(a)
if((a[2]>.09)!=(b[2]>.09)){let r=(.09-a[2])/(b[2]-a[2]);poly.push([a[0]+r*(b[0]-a[0]),a[1]+r*(b[1]-a[1]),.09])}}
if(poly.length<3)continue
let color=0xff000000|Math.min(255,mesh[i+3]*255)|(Math.min(255,mesh[i+4]*255)<<8)|(Math.min(255,mesh[i+5]*255)<<16)
for(let p of poly){p[2]=1/p[2];p[0]=w/2+p[0]*h*.76*p[2];p[1]=h/2-p[1]*h*.76*p[2]}
for(let j=2;j<poly.length;j++){
let [a,b,d]=poly[0],[e,f,g]=poly[j-1],[k,l,m]=poly[j],det=(f-l)*(a-k)+(k-e)*(b-l)
if(!det)continue
let left=Math.max(0,Math.ceil(Math.min(a,e,k))),right=Math.min(w-1,Math.max(a,e,k)),bottom=Math.min(h-1,Math.max(b,f,l))
for(let y=Math.max(0,Math.ceil(Math.min(b,f,l)));y<=bottom;y++)for(let x=left;x<=right;x++){
let u=((f-l)*(x-k)+(k-e)*(y-l))/det,v=((l-b)*(x-k)+(a-k)*(y-l))/det
if(u<0||v<0||u+v>1)continue
let z=u*d+v*g+(1-u-v)*m,idx=y*w+x;if(z>depth[idx]){depth[idx]=z;colors[idx]=color}
}}}}
paintMesh(world);if(dist>1){data=[];phase+=dt*10;person(x,z,moving?.17*sin(phase):0);paintMesh(data)}
ctx.putImageData(im,0,0)}
let staticBuffer=gl.createBuffer(),dynamic=gl.createBuffer(),count=data.length/6
gl.bindBuffer(gl.ARRAY_BUFFER,staticBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW)
function render(buf,n){gl.bindBuffer(gl.ARRAY_BUFFER,buf);for(let a of ['p','c']){let loc=gl.getAttribLocation(program,a);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,24,a==='p'?0:12)}gl.drawArrays(gl.TRIANGLES,0,n)}
let x=0,z=archiveScene?14:49,yaw=0,pitch=archiveScene?.09:-.08,first=false,keys={},last=0,drag=null,phase=0,timeout
function free(a,b){return (b<16?Math.abs(a)<(place==="pink"?15:8.5)&&b> -20.5:Math.abs(a)<(b<19?8:33)&&b<105)&&!(b>=16&&a>29&&[11,12,23,33,37,45,46,53,54].includes(idx))&&!walls.some(([l,r,u,v])=>a>l&&a<r&&b>u&&b<v)}
function talkNow(){let p=people.find(([a,b])=>Math.hypot(a-x,b-z)<3.5);note.textContent=selectedYear!==baseYear&&place!=='delhi'?(p?p[2]+' · Fictional dialogue — '+p[3]:yearText(selectedYear)+' · '+districts[zone]+' · Imagined view'):route?(p?p[2]+' · '+p[3]:route.lines.join(' · ')):record?record[3]+' · '+record[4]:p?p[2]+' · Fictional dialogue — '+p[3]:'Walk closer to someone beside a stall.';clearTimeout(timeout);timeout=setTimeout(()=>note.textContent='',7500)}
document.querySelector('#talk').onclick=talkNow
document.querySelector('#view').onclick=function(){preview(false);first=!first;this.textContent=first?'Third person':'First person'}
document.querySelector('#home').onclick=()=>{preview(false);x=0;z=14;yaw=0;pitch=archiveScene?.09:place==="chola"?.22:-.1;note.textContent=''}
onkeydown=e=>{keys[e.key.toLowerCase()]=1;if(e.key.toLowerCase()==='e')talkNow()}
onkeyup=e=>keys[e.key.toLowerCase()]=0
onblur=()=>keys={}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=e}
canvas.onpointermove=e=>{if(drag){yaw+=(e.clientX-drag.clientX)*.006;pitch=Math.max(-.65,Math.min(.65,pitch-(e.clientY-drag.clientY)*.005));drag=e}}
canvas.onlostpointercapture=()=>drag=null
for(let k of 'awds'){let b=document.createElement('button');b.textContent=k.toUpperCase();b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys[k]=1};b.onlostpointercapture=()=>keys[k]=0;document.querySelector('#pad').append(b)}
if(place==='delhi'){
  const years=[1650,1911,1947,2026]
  const era=document.createElement('div')
  era.id='era'
  era.innerHTML='<label>Delhi · <output>1650</output><input aria-label="Delhi era" type="range" min="0" max="3" value="0"></label><div>1650 · 1911 · 1947 · 2026</div>'
  document.body.append(era)
  const slider=era.querySelector('input')
  slider.onkeydown=e=>e.stopPropagation()
  slider.oninput=()=>{
    const i=+slider.value;selectedYear=years[i]
    era.querySelector('output').textContent=years[i]
    slider.setAttribute('aria-valuetext',years[i])
    document.title=document.querySelector('strong').textContent='Delhi · '+years[i]
    document.querySelector('small').textContent=['Shahjahanabad','Colonial tram street','Independence era','Contemporary market'][i]+' · Artistic interpretation'
    note.textContent=''
    data=[];walls=[];mapKey=""
    buildDelhi(i)
    people[0].splice(2,2,...[
      ['Cloth merchant','Feel the weave of this cotton. The dyer tied strips tightly before dipping it in indigo.'],
      ['Tram conductor','Mind the rails as you cross. The bell carries far above the market noise.'],
      ['Printer','Everyone wants the latest edition. My hands are still black with ink from the morning run.'],
      ['Shopkeeper','My grandparents sold fabric here. Today I send photographs of new patterns to customers across the country.']
    ][i])
    people[3].splice(2,2,...(i===0?['Scribe','I cut a reed pen at an angle to make both broad and narrow lines.']:['Bookseller','Our shelves carry books in several languages. People stop by to read the headlines.']))
    addPeople(i)
    travel.replaceChildren(...districts.map((d,j)=>new Option(d,j)));zone=-1
    world=data;count=data.length/6;previous=''
    gl.bindBuffer(gl.ARRAY_BUFFER,staticBuffer)
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(world),gl.STATIC_DRAW)
    document.body.style.background=['linear-gradient(#458aa9,#fce3b5 56%,#af7752)','linear-gradient(#6f8799,#e8d7b6)','linear-gradient(#ae7365,#ffce8b)','linear-gradient(#1c2354,#eb946a)'][i]
  }
}

const avatar=document.querySelector('#avatar'),pose=document.querySelector('#pose')
let savedPitch
function preview(on){
 if(on&&!posing)savedPitch=pitch
 if(!on&&posing)pitch=savedPitch
 posing=on
 if(on){
  first=false;pitch=-.405
  document.querySelector('#view').textContent='First person'
 }
 pose.textContent=on?'Resume walk':'View outfit'
}
avatar.onchange=()=>{traveller=+avatar.value;preview(true);avatar.blur()}
avatar.onkeydown=e=>e.stopPropagation()
pose.onclick=()=>{preview(!posing);pose.blur()}
const travel=document.createElement('select')
travel.id='travel';travel.setAttribute('aria-label','Travel to district')
travel.innerHTML=districts.map((d,i)=>'<option value="'+i+'">'+d+'</option>').join('')
document.body.append(travel)
travel.onchange=()=>{
 preview(false)
 const k=+travel.value
 ;[x,z,yaw]=arrivals[k]
 pitch=k===0&&archiveScene?.09:k===4&&districts[k]==='Mountain pass'?.06:-.115
 keys={};note.textContent=''
}
if(archiveScene){
 const pos=archiveWalks.indexOf(archiveScene)
 const next=route?worldList[(worldList.indexOf(route)+1)%worldList.length]:archiveWalks[(pos+1)%archiveWalks.length]
 const link=document.createElement('a')
 link.href='delhi.html?scene='+next[1]
 link.textContent='Next · '+next[2]+' →'
 link.style.cssText='position:fixed;bottom:14%;right:3%;font-size:14px;background:#10192de6;padding:8px'
 document.body.append(link)
 if(route){document.querySelector('#talk').textContent='History';document.querySelector('footer span').textContent='WASD · Drag to look · E for history'}
 note.textContent=route?route[3]+' · '+route[4]+' · Imagined landscape and streets': 'Press E or Talk to meet a resident. Use the district menu to explore.'
 timeout=setTimeout(()=>note.textContent='',6500)
}
let zone=-1
const mini=document.createElement('canvas')
mini.id='mini';mini.width=166;mini.height=260
mini.title=route?.remote?'Gold shows your position':archiveScene?'Blue dots mark residents · Gold shows your position':'District map · Gold shows your position'
document.body.append(mini)
let mapKey=''
const homeScene={world,walls,lots,districts,arrivals,people:people.map(p=>p.slice()),wardrobe,lookSeed,
 sky:document.body.style.background,title:document.title,name:document.querySelector('strong').textContent,caption:document.querySelector('small').textContent}

function timeStreets(i,year){
 const old=i===0,modern=i===3
 const seed=route?.seed||37*(idx+3)+kind.charCodeAt(0)
 const mountain=[5,7,18,19,26,31,36,38,41,47,48,49].includes(idx)
 const shore=[11,12,23,33,37,45,46,53,54].includes(idx)
 const rural=mountain||[0,1,2,9,10,13,14,18,22,25,27,34,35,36,37,38].includes(idx)||['round','peak'].includes(route?.style)||route?.group==='island'
 const group=route?.group||({postwar:'east',fifth:'med',rights:'port',democracy:'port',republic:'monsoon'})[kind]||(shore?'tropic':mountain?'high':'monsoon')
 const colors=archiveScene?.[6].slice()||[mountain?'a6b79b':shore?'dfc996':'caac82','809ac3','fae3ca',['c77b54','ddae73','a98b71'][seed%3],['306465','984b37','b88144'][seed%3],'8b4934']
 colors[1]=['688cb3','9a8894','688da7','314578'][i]
 colors[2]=['ffdead','ffd29c','fff1c4','ff9e83'][i]
 const garden=mountain?'Mountain pass':group==='north'||group==='east'?'Pine gardens':old?'Orchards':'Outer gardens'
 const localStyle=mountain?'peak':shore?'pier':wardrobe==='court'?'arch':wardrobe==='silk'?'tier':wardrobe==='maratha'?'fort':'arcade'
 let shape=route?.style||({postwar:'tier',fifth:'arcade',rights:'pier',democracy:'peak',republic:'arch'})[kind]||localStyle
 if(old&&['clock','spire'].includes(shape))shape=group==='east'?'tier':'arcade'
 const preserve=archiveScene&&!route&&year>baseYear
 const nature=route?.remote||old&&(['rights','democracy'].includes(kind)||['AU','NZ','CA','SG','HK','FK','NF','PN','SC','MU','RE'].includes(route?.code))
 const areas=[['kabul','baku','kuwait'].includes(shape)?route[5][0]:preserve?archiveScene[5][0]:shape==='peak'?'Mountain shore':shape==='pier'?'Waterfront':'Old quarter',
  old?'Timber workshops':i===1?'Workshops':i===2?'Print shops':'Community shops',
  rural?'Village green':old?'Market green':i===1?'Market green':i===2?'Central square':'Fountain square',
  old?'Residential lanes':i===1?'Market green':i===2?'Book market':'Shopping lane',garden]
 if(nature){
  const polar=route?.remote&&!route?.warm
  Object.assign(colors,{0:polar?'cddde3':'a7b988'})
  buildWorld(Object.assign([placeName,kind,placeName,year,'',route?.[5]&&route.remote?route[5]:['Coast','Pools','Ridge','Bay','Lookout'],colors],{terrain:route?.terrain,seed,style:'cape',group,remote:true,warm:!polar}))
  // Weather and light distinguish landscape studies without inventing settlements.
  for(let j=0;j<=4;j++){
   const v=j?arrivals[j][1]+6:4
   for(let a=0;a<4+i;a++)ring(-6-a*1.7,.04,v+a*1.7,.9,.15+i*.19,.36,polar?'f4ffff':'8a7656')
  }
  return 'Landscape study · '+['Morning','Late afternoon','Midday','Twilight'][i]
 }
 if(preserve){
  buildArchive(archiveScene)
  districts=areas
 }else{
  buildWorld(Object.assign([placeName,kind,placeName,year,'',areas,colors],{code:route?.code,terrain:route?.terrain,house:route?.house,seed,style:shape,group,lines:['']}))
 }
 document.body.style.background='linear-gradient(#'+colors[1]+',#'+colors[2]+' 55%,#'+colors[0]+')'
 furnish(i)
 const B=box,R=ring,iron='313443',lamp='ffda76',linen='ffedce'
 // Reuse street alignments so the same intersection is easy to recognise.
 for(const s of [-1,1]){
  for(const v of [6,21,46,66,87]){
   const u=s*3.7
   if(old){
    B(u,0,v,.15,2.75,.15,wood,true)
    B(u,2.55,v,1.75,.12,.11,wood)
    for(let j=-2;j<=2;j++)B(u+j*.31,1.8,v,.31,.76,.06,j%2?colors[4]:linen)
    R(u,.02,v+1,.32,.57,.46,colors[3]);R(u,.59,v+1,.46,.24,.18,wood)
   }else{
    R(u,0,v,.091,modern?4:3,.06,iron)
    if(modern){
     B(u-s*.63,4,v,1.4,.08,.17,iron);B(u-s*1.1,3.93,v,.53,.09,.25,'fffada')
    }else{
     R(u,3,v,.13,.5,.24,lamp);R(u,3.5,v,.32,.21,.01,iron)
    }
   }
  }
  if(i===1||i===2){
   for(const v of [2,42,82]){
    const u=s*2.48
    B(u,.35,v,1.44,.64,2.45,i===1?wood:colors[4],true)
    B(u,1,v+.36,1.33,.72,1.52,i===1?linen:'527388')
    B(u,1.72,v+.36,1.45,.11,1.65,i===1?wood:iron)
    for(const a of [-1,1])for(const b of [-1,1])B(u+a*.687,.045,v+b*.76,.19,.62,.58,iron)
   }
  }
  if(modern){
   for(let j=0;j<9;j++){
    const u=s*(rural?21:19+seed%5),v=j*13-18,h=rural?3.1:8+(seed+13*j)%22
    B(u,0,v,5,h,6,'39465c',true)
    for(let y=1;y<h-.5;y+=2.25){
     B(u,y,v,5.06,.92,6.06,(j+Math.floor(y))%3?'789fb3':lamp)
     B(u,y+1,v,5.19,.17,6.16,iron)
    }
    if(rural)B(u,h,v,4.1,.18,3.7,'254276')
   }
   for(const v of [3,41,64,85]){
    const u=s*2.29
    B(u,.28,v,1.56,.58,3.36,s>0?'cf4536':'d4dedf',true)
    B(u,.86,v,1.45,.55,2,'233e54');B(u,1.41,v,1.46,.1,2,linen)
    for(const a of [-1,1])for(const b of [-1,1]){
     B(u+a*.71,.04,v+b, .23,.54,.58,iron)
     B(u+a*.49,.58,v+b*1.69,.29,.13,.07,b===s?lamp:'da3238')
    }
   }
  }
 }
 if(modern){
  B(0,.026,49,6.8,.007,106,'414550')
  for(let z=-2;z<101;z+=4)B(0,.034,z,.11,.012,1.81,linen)
  for(let v of [9,39,62,83])for(let j=-3;j<=3;j++)B(j*.88,.038,v,.48,.01,1.89,linen)
 }
 const flavour=[
  ['Trader','I unroll the cloth under the awning before the sun reaches the lane.'],
  ['Craft worker','The cart is ready. We load the small bundles first and tie them down.'],
  ['Printer','The first sheets are drying. We keep a copy for the people who gather in the square.'],
  ['Shopkeeper','I check the orders on my phone before opening the shutters.']
 ][i]
 people.forEach((p,j)=>p.splice(2,2,...(j===0?flavour:['Resident','I use the '+districts[j].toLowerCase()+' as a meeting point. Look for the '+['','stalls','open space','shopfronts','trees'][j]+'.'])))
 return ['Handcrafts and trade','Workshops and carts','Print and public life','Contemporary streets'][i]
}

function setYear(year){
 if(!years.includes(year)||year===selectedYear)return
 const wasZone=Math.max(0,zone),i=eraStops.indexOf(year)
 selectedYear=year;keys={};clearTimeout(timeout);note.textContent=''
 preview(false)
 data=[];walls=[];lots=[];people.length=0
 const original=year===baseYear
 if(original){
  world=homeScene.world;walls=homeScene.walls;lots=homeScene.lots;districts=homeScene.districts;arrivals=homeScene.arrivals
  people.push(...homeScene.people.map(p=>p.slice()))
  wardrobe=homeScene.wardrobe;lookSeed=homeScene.lookSeed
  document.body.style.background=homeScene.sky
  document.title=homeScene.title
  document.querySelector('strong').textContent=homeScene.name
  document.querySelector('small').textContent=homeScene.caption
 }else{
  lookSeed=homeScene.lookSeed+i+1
  const region=route?.group
  wardrobe=i===3?'urban':route?.remote?'mountain':
    kind==='postwar'?'showa':kind==='fifth'||kind==='rights'||kind==='democracy'?(i===0?'georgian':'paris'):
    region?({east:'mountain',high:'mountain',steppe:'mountain',river:'woven',sand:'desert',tropic:'woven',temple:'woven',savanna:'woven'})[region]||(i===0?'georgian':'paris'):
    i===0?(homeScene.wardrobe==='urban'?'court':homeScene.wardrobe):i===1?'north':'khadi'
  const heading=timeStreets(i,year)
  people.forEach(([a,b],j)=>{person(a,b,0,j+i*2);walls.push([a-.56,a+.56,b-.56,b+.56])})
  world=data
  document.title=document.querySelector('strong').textContent=placeName+' · '+yearText(year)
  document.querySelector('small').textContent=heading+' · Imagined era'
 }
 document.querySelector('#talk').textContent=original&&(record||route)?'History':'Talk'
 document.querySelector('footer span').textContent='WASD · Drag to look · E to interact'
 count=world.length/6;previous='';mapKey=''
 gl.bindBuffer(gl.ARRAY_BUFFER,staticBuffer)
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(world),gl.STATIC_DRAW)
 travel.replaceChildren(...districts.map((d,j)=>new Option(d,j)));zone=-1
 if(!free(x,z)||Math.abs(x)>18||wasZone!== (z<16?0:z<40?1:z<66?2:z<88?3:4)){
  travel.value=String(wasZone);travel.onchange()
 }
}
if(place!=='delhi'){
 const era=document.createElement('div')
 era.id='era'
 era.innerHTML='<label>Era · <output></output><input aria-label="Walk era" type="range" min="0" max="'+(years.length-1)+'" step="1"></label><div></div>'
 document.body.append(era)
 const slider=era.querySelector('input'),ticks=era.querySelector('div')
 const buttons=years.map((year,i)=>{
  const button=document.createElement('button')
  button.textContent=yearText(year)
  button.title=year===baseYear?'Original walk':'Imagined era'
  button.onclick=()=>{slider.value=i;slider.oninput()}
  ticks.append(button);return button
 })
 slider.onkeydown=e=>e.stopPropagation()
 slider.oninput=()=>{
  const year=years[+slider.value],label=yearText(year)+(year===baseYear?' · Original':' · Imagined')
  slider.setAttribute('aria-valuetext',label)
  era.querySelector('output').textContent=label
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===+slider.value))
  setYear(year)
 }
 slider.value=years.indexOf(baseYear);slider.oninput()
}

function locate(){
 let k=[x,z,yaw,lots.length].join()
 if(k===mapKey)return
 mapKey=k
 const m=mini.getContext('2d')
 m.fillStyle='#171623db';m.fillRect(0,0,166,260)
 m.fillStyle='#a78a5d';m.fillRect(80,74,6,174)
 for(let l of archiveScene?[24,44,68,92]:[23,43+(idx%3-1)*3,66-(idx%3-1)*2,89])m.fillRect(20,42+l*2,126,3)
 m.fillStyle='#e1c69b'
 for(let [u,v,w,d] of lots)m.fillRect(83+2*u-w,44+2*v-d,2*w,2*d)
 m.fillStyle='#90c4cb'
 if(archiveScene){
  for(const [px,pz] of people){m.beginPath();m.arc(83+2*px,44+2*pz,3,0,7);m.fill()}
 }else m.fillRect(67,5,32,69)
 m.fillStyle='#fff';m.font='13px Georgia';m.fillText('Landmark',5,22)
 m.save();m.translate(83+2*x,44+2*z);m.rotate(yaw);m.fillStyle='#ffcf58';m.strokeStyle='#21160b';m.beginPath();m.moveTo(0,-10);m.lineTo(7,7);m.lineTo(0,4);m.lineTo(-7,7);m.closePath();m.fill();m.stroke();m.restore()
}

function loop(t){
locate()
let district=z<16?0:z<40?1:z<66?2:z<88?3:4
if(zone!==district){zone=district;travel.value=String(zone)}

if(posing&&(drag||keys.w||keys.s||keys.a||keys.d||keys.arrowup||keys.arrowdown||keys.arrowleft||keys.arrowright))preview(false)
let dt=Math.min(.05,(t-last)/1000);last=t
yaw+=dt*1.8*((keys.arrowright||0)-(keys.arrowleft||0))
let f=(keys.w||keys.arrowup||0)-(keys.s||keys.arrowdown||0),r=(keys.d||0)-(keys.a||0),s=sin(yaw),c=cos(yaw),v=dt*(keys.shift?10:4.8)/Math.max(1,Math.hypot(f,r))
let a=x+(f*s+r*c)*v,b=z+(r*s-f*c)*v;if(free(a,z))x=a;if(free(x,b))z=b
let dist=0;if(!first)while(dist<3.1&&free(x-s*(dist+.1),z+c*(dist+.1)))dist+=.1
if(!hardware){cpu(dist,s,c,f||r,dt);requestAnimationFrame(loop);return}
if(canvas.width!==innerWidth||canvas.height!==innerHeight){canvas.width=innerWidth;canvas.height=innerHeight;gl.viewport(0,0,innerWidth,innerHeight)}
gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform3f(U('eye'),x-s*dist,1.56+dist*.29,z+c*dist);gl.uniform4f(U('angle'),s,c,sin(pitch),cos(pitch));gl.uniform1f(U('aspect'),innerWidth/innerHeight)
render(staticBuffer,count)
if(dist>1){data=[];phase+=dt*10;person(x,z,f||r?.17*sin(phase):0);gl.bindBuffer(gl.ARRAY_BUFFER,dynamic);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.DYNAMIC_DRAW);render(dynamic,data.length/6)}
requestAnimationFrame(loop)}
requestAnimationFrame(loop)

if(idx>=0){
 const bar=document.createElement('div')
 bar.style.cssText='position:fixed;bottom:12%;right:3%;display:flex;gap:5px;font-size:14px'
 for(let i of [idx-1,idx+1])if(events[i]){
 const a=document.createElement('a')
 a.href='delhi.html?scene='+events[i][5]+'&year='+events[i][0]
 a.textContent=i<idx?'Previous':'Next'
 a.title=events[i][2]+' · '+events[i][0]
 bar.append(a)}
 document.body.append(bar)
 if(record){document.querySelector('#talk').textContent='History';document.querySelector('footer span').textContent='WASD · Shift to run · Drag to look · E for history'}
}
