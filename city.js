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
const setting=settings[kind]
if(setting){
document.title=setting[0]+' | AEON'
document.querySelector('strong').textContent=setting[0]
document.querySelector('small').textContent=setting[1]+' · Artistic interpretation'
document.body.style.background='linear-gradient(#538fa6,#ffe1ad 56%,#b98554)'
}
if(key.has('scene')){document.querySelector('a').href='india.html';document.querySelector('a').textContent='India timeline'}
const place=kind==='temple'?(key.get('year')==='1010'?'chola':'hampi'):kind
let residents=[]
if(setting){
const B=box,R=ring,W=white,D=dark,T=wood,G=gold
let seed=23;function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
const palettes={tawang:['839784','516da7','e4eff9'],pool:['dfbd95','9c608b','ffce86'],tram:['857976','65798c','ecd6ab'],salt:['e9cd97','6893b2','ffcf91'],stone:['d5ac74','759bad','ffe2a5'],stupa:['88a260','90bccf','ffebc3'],coast:['eac48a','3898bb','fff3d1'],wood:['bb8263','837694','ffb776'],pink:['d3976f','6491bd','ffdfac'],chola:['ce9966','d77a52','ffda81'],hampi:['ca9467','6988a7','fbd6ad']}
let [soil,sky,horizon]=palettes[place]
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
}else buildDelhi(0)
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
function person(x,z,c,step=0){for(let s of [-1,1]){box(x+s*.14,0,z+s*step,.18,.55,.22,dark);box(x+s*.32,.7,z-s*step,.15,.62,.18,c)}
ring(x,.32,z,.41,1.06,.28,c);ring(x,.95,z,.35,.09,.34,gold);ring(x,1.36,z,.21,.36,.21,'a76546');ring(x,1.64,z,.27,.16,.25,white);ring(x,1.8,z,.25,.1,.08,white)}
const people=[[-2.5,11,'Cloth merchant','Feel the weave of this cotton. The dyer kept one strip pale by tying it tightly before dipping it in indigo.'],[2.5,5,'Spice seller','Rub a cardamom pod between your fingers. The fragrance tells you more than its colour.'],[-5,0,'Potter','The clay stays cool as water seeps through tiny pores and evaporates.'],[2.5,-7,'Scribe','I cut a reed pen at an angle so a single stroke can change from thick to thin.'],[-2.5,-15,'Builder','Look up at the dome. We use temporary wooden supports while an arch takes shape.']]
if(setting)people.splice(0,people.length,...residents)
function addPeople(){people.forEach(([x,z],i)=>{person(x,z,[teal,red,'8870aa',gold,'577855'][i]);walls.push([x-.56,x+.56,z-.56,z+.56])})
}
addPeople()
let world=data,ctx=hardware?null:canvas.getContext('2d')
let previous=''
function cpu(dist,s,c,moving,dt){
let id=[x,z,pitch,yaw,dist,innerWidth,innerHeight].join()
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
paintMesh(world);if(dist>1){data=[];phase+=dt*10;person(x,z,'36355c',moving?.17*sin(phase):0);paintMesh(data)}
ctx.putImageData(im,0,0)}
let staticBuffer=gl.createBuffer(),dynamic=gl.createBuffer(),count=data.length/6
gl.bindBuffer(gl.ARRAY_BUFFER,staticBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW)
function render(buf,n){gl.bindBuffer(gl.ARRAY_BUFFER,buf);for(let a of ['p','c']){let loc=gl.getAttribLocation(program,a);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,24,a==='p'?0:12)}gl.drawArrays(gl.TRIANGLES,0,n)}
let x=0,z=14,yaw=0,pitch=place==="chola"?.22:-.1,first=false,keys={},last=0,drag=null,phase=0,timeout
function free(a,b){return Math.abs(a)<(place==="pink"?15:8.5)&&Math.abs(b)<20.5&&!walls.some(([l,r,u,v])=>a>l&&a<r&&b>u&&b<v)}
function talkNow(){let p=people.find(([a,b])=>Math.hypot(a-x,b-z)<3.5);note.textContent=p?p[2]+' · Fictional dialogue — '+p[3]:'Walk closer to someone beside a stall.';clearTimeout(timeout);timeout=setTimeout(()=>note.textContent='',7500)}
document.querySelector('#talk').onclick=talkNow
document.querySelector('#view').onclick=function(){first=!first;this.textContent=first?'Third person':'First person'}
document.querySelector('#home').onclick=()=>{x=0;z=14;yaw=0;pitch=place==="chola"?.22:-.1;note.textContent=''}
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
    const i=+slider.value
    era.querySelector('output').textContent=years[i]
    slider.setAttribute('aria-valuetext',years[i])
    document.title=document.querySelector('strong').textContent='Delhi · '+years[i]
    document.querySelector('small').textContent=['Shahjahanabad','Colonial tram street','Independence era','Contemporary market'][i]+' · Artistic interpretation'
    note.textContent=''
    data=[];walls=[]
    buildDelhi(i)
    people[0].splice(2,2,...[
      ['Cloth merchant','Feel the weave of this cotton. The dyer tied strips tightly before dipping it in indigo.'],
      ['Tram conductor','Mind the rails as you cross. The bell carries far above the market noise.'],
      ['Printer','Everyone wants the latest edition. My hands are still black with ink from the morning run.'],
      ['Shopkeeper','My grandparents sold fabric here. Today I send photographs of new patterns to customers across the country.']
    ][i])
    people[3].splice(2,2,...(i===0?['Scribe','I cut a reed pen at an angle to make both broad and narrow lines.']:['Bookseller','Our shelves carry books in several languages. People stop by to read the headlines.']))
    addPeople()
    world=data;count=data.length/6;previous=''
    gl.bindBuffer(gl.ARRAY_BUFFER,staticBuffer)
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(world),gl.STATIC_DRAW)
    document.body.style.background=['linear-gradient(#458aa9,#fce3b5 56%,#af7752)','linear-gradient(#6f8799,#e8d7b6)','linear-gradient(#ae7365,#ffce8b)','linear-gradient(#1c2354,#eb946a)'][i]
  }
}

function loop(t){
let dt=Math.min(.05,(t-last)/1000);last=t
yaw+=dt*1.8*((keys.arrowright||0)-(keys.arrowleft||0))
let f=(keys.w||keys.arrowup||0)-(keys.s||keys.arrowdown||0),r=(keys.d||0)-(keys.a||0),s=sin(yaw),c=cos(yaw),v=dt*3.6/Math.max(1,Math.hypot(f,r))
let a=x+(f*s+r*c)*v,b=z+(r*s-f*c)*v;if(free(a,z))x=a;if(free(x,b))z=b
let dist=0;if(!first)while(dist<3.1&&free(x-s*(dist+.1),z+c*(dist+.1)))dist+=.1
if(!hardware){cpu(dist,s,c,f||r,dt);requestAnimationFrame(loop);return}
if(canvas.width!==innerWidth||canvas.height!==innerHeight){canvas.width=innerWidth;canvas.height=innerHeight;gl.viewport(0,0,innerWidth,innerHeight)}
gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform3f(U('eye'),x-s*dist,1.56+dist*.29,z+c*dist);gl.uniform4f(U('angle'),s,c,sin(pitch),cos(pitch));gl.uniform1f(U('aspect'),innerWidth/innerHeight)
render(staticBuffer,count)
if(dist>1){data=[];phase+=dt*10;person(x,z,'36355c',f||r?.17*sin(phase):0);gl.bindBuffer(gl.ARRAY_BUFFER,dynamic);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.DYNAMIC_DRAW);render(dynamic,data.length/6)}
requestAnimationFrame(loop)}
requestAnimationFrame(loop)
