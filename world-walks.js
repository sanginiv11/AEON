// Each route is anchored to the last milestone in the local historical index.
// Regional sets are visual interpretations, not surveyed city plans.
const routeGroups=`alpine AD AT CH LI SI SK
stone AL AM BA BG GE HR MD ME MK RO RS SM XK
sand AE BH DJ DZ EG EH IL IQ IR JO KW LB LY MA MR OM PS QA SA SD SY TN YE
steppe AF AZ KG KZ MN TJ TM UZ
island AG AI AS AW BB BL BQ BS CC CK CW CX DM FJ FM GD GP GU JM KI KN KY LC MF MH MP MQ MS MU MV NC NF NR NU PF PG PN PW RE SB SC SX TC TK TO TT TV VC VG VI VU WF WS YT
savanna AO BF BI BJ BW CF CM ET KE LS ML MW NA NE RW SS SZ TD UG ZM ZW
river CD CG CI GA GH GM GN GQ GW LR MG MZ NG SL SN ST TG TZ
polar AQ BV GS HM IO SJ TF UM
north AX CA DK EE FI FO GL IS LT LV NO SE
colonial AR BO BR CL CO CR CU DO EC GF GT GY HN HT MX NI PA PE PR PY SR SV UY VE
high BT NP
monsoon BD LK PK
temple KH LA MM TH
port AU BM BZ CV ER FK GB GG GI IE IM JE KM MT NZ PM SH SO
timber BE CZ DE HU LU NL PL
square BY MC RU UA
med CY ES GR IT PT TR VA
east CN HK KP KR MO TW VN
tropic BN ID MY PH SG TL`
const routeStyles={
 alpine:'bell Alpine 91af85 73452e Mountain_pass',
 stone:'fort Hilltop cda981 a24f39 Mountain_overlook',
 sand:'arch Courtyard e0b783 b77244 Outer_gardens',
 steppe:'arch Caravan d5b580 267990 Mountain_pass',
 island:'pier Lagoon 8ecfca d66440 Garden_path',
 savanna:'round Gathering d1a562 a64f32 Mountain_overlook',
 river:'round Market 90a864 8f4939 Outer_gardens',
 polar:'cape Coastal cbdbe1 5e788e Mountain_overlook',
 north:'bell Timber 89a59a 984139 Pine_gardens',
 colonial:'arcade Plaza d8b971 b34e35 Garden_path',
 high:'tier Ridge a0b1a1 974034 Mountain_pass',
 monsoon:'arch Riverside a4bc73 a75540 Outer_gardens',
 temple:'tier Pavilion 91ae68 b95430 Garden_path',
 port:'pier Harbour 799da9 a14037 Outer_gardens',
 timber:'bell Guild c1ac87 633a27 Orchards',
 square:'spire Civic 9ea784 975c41 Chestnut_gardens',
 med:'arcade Terrace e0cfa0 cc6746 Outer_gardens',
 east:'tier Gate b5b197 a73729 Pine_gardens',
 tropic:'tier Veranda 75ae7a 8d4324 Garden_path'
}
const routeLandmarks={
 EG:'pyramid Giza_plateau',GB:'clock Thames_clock_tower',IT:'arena Roman_arcades',DE:'pillars Brandenburg_Gate',GR:'pillars Acropolis_hill',MX:'pyramid Stepped_temple',PE:'pyramid Andean_terraces',CN:'tier Beijing_gatehouse',BR:'peak Rio_bay',CA:'clock Parliament_hill',AU:'pier Sydney_harbour',NL:'mill Windmill_path',TR:'dome Istanbul_skyline',RU:'spire Moscow_square',AE:'pier Creek_landing',NP:'tier Kathmandu_square',KH:'tier Temple_court',ES:'arcade Plaza_arcades',PT:'pier Lisbon_waterfront',CH:'peak Alpine_lake',NZ:'peak Mountain_inlet',MA:'arch Medina_gate',PK:'dome Courtyard_gardens',UZ:'arch Tiled_portal',IE:'fort Stone_keep',IS:'peak Volcanic_shore',VA:'dome Basilica_square',AR:'spire Plaza_obelisk',BD:'pier Delta_jetty',TH:'tier Riverside_pavilion',KR:'tier Palace_gate',VN:'tier Citadel_gate',KE:'round Highland_market',NG:'pier Lagoon_wharf',SE:'pier Baltic_quay',ID:'tier Island_pavilion',SG:'pier River_quay',BT:'fort Valley_fortress',NO:'peak Fjord_path',FI:'bell Lake_chapel',DK:'pier Canal_wharf',CL:'peak Pacific_ridge',HK:'peak Harbour_heights',AT:'clock Old_town_clock',PL:'bell Market_tower',CZ:'clock Clock_square',BE:'arcade Guild_square'
}
// Entrance silhouette, surrounding landform and residential construction.
// These combinations describe illustrative walks, not national architectural categories.
const walkDesigns=Object.fromEntries(`AD bell crags slate
AT clock hills mansard
CH peak crags chalet
LI fort crags chalet
SI spire lake slate
SK fort hills slate
AL fort bay tile
AM bell crags stone
BA bridge hills timber
BG spire hills timber
GE fort crags gallery
HR arcade bay stone
MD clock plains tile
ME fort fjord stone
MK bridge lake tile
RO spire crags timber
RS fort river tile
SM fort hills stone
XK dome hills stone
AE pier gulf wind
BH fort gulf wind
DJ pier gulf flat
DZ arch bay terrace
EG pyramid dunes flat
EH fort dunes flat
IL arcade hills stone
IQ arch river brick
IR dome crags court
JO fort dunes stone
KW kuwait gulf court
LB pillars bay gallery
LY arcade dunes flat
MA arch hills court
MR round dunes clay
OM fort gulf court
PS arch hills stone
QA pier gulf court
SA fort dunes gallery
SD pyramid river clay
SY arch plains court
TN dome bay terrace
YE fort crags brick
AF kabul crags clay
AZ baku gulf stone
KG round crags felt
KZ spire plains timber
MN round plains felt
TJ fort crags court
TM arch dunes brick
UZ arch plains tile
AG pier bay gallery
AI cape reef veranda
AS peak bay thatch
AW bell dunes stepped
BB mill reef gallery
BL pier hills tile
BQ cape gulf stepped
BS pier reef gallery
CC pier reef thatch
CK round reef thatch
CW arcade bay stepped
CX peak cliffs stilts
DM peak crags veranda
FJ round bay thatch
FM pier hills stilts
GD fort hills gallery
GP bell hills veranda
GU fort bay veranda
JM arcade hills gallery
KI cape reef thatch
KN fort crags veranda
KY pier reef veranda
LC peak crags gallery
MF bell bay tile
MH pier reef stilts
MP cape cliffs thatch
MQ fort bay gallery
MS peak cliffs gallery
MU mill crags veranda
MV dome reef flat
NC peak reef veranda
NF cape cliffs timber
NR cape reef flat
NU cape cliffs veranda
PF peak bay stilts
PG round hills stilts
PN peak cliffs timber
PW peak reef thatch
RE peak crags tile
SB pier bay stilts
SC peak bay veranda
SX pier bay stepped
TC mill reef veranda
TK round reef stilts
TO arch reef thatch
TT clock bay gallery
TV cape reef stilts
VC fort hills veranda
VG pier hills gallery
VI fort bay stepped
VU round crags thatch
WF bell reef thatch
WS round hills thatch
YT dome hills veranda
AO fort bay flat
BF round plains clay
BI round lake thatch
BJ arch plains clay
BW round dunes thatch
CF round river thatch
CM peak hills thatch
ET fort crags stone
KE round crags clay
LS round crags stone
ML arch river clay
MW bell lake thatch
NA clock dunes slate
NE arch dunes clay
RW round hills clay
SS round river clay
SZ round plains thatch
TD fort plains clay
UG clock hills veranda
ZM bridge plains thatch
ZW fort hills thatch
CD pier river metal
CG bridge river veranda
CI arcade bay veranda
GA pier bay metal
GH fort gulf gallery
GM pier river thatch
GN peak bay metal
GQ bell bay veranda
GW fort river veranda
LR cape bay gallery
MG spire crags brick
MZ fort reef tile
NG pier gulf stilts
SL clock hills gallery
SN arch gulf gallery
ST bell crags veranda
TG pier gulf veranda
TZ arch reef gallery
AQ cape ice none
BV cape cliffs none
GS cape fjord none
HM cape crags none
IO cape reef none
SJ cape lake none
TF cape hills none
UM cape bay none
AX mill bay timber
CA clock lake slate
DK pier bay brick
EE spire bay slate
FI bell lake timber
FO cape fjord turf
GL peak fjord timber
IS peak cliffs turf
LT bell river brick
LV spire river stepped
NO peak fjord slate
SE pier lake timber
AR spire plains mansard
BO arch crags clay
BR peak bay tile
CL peak cliffs metal
CO bell crags gallery
CR arcade hills veranda
CU arcade bay gallery
DO fort gulf tile
EC dome crags gallery
GF pier river gallery
GT arch crags tile
GY clock river stilts
HN fort river gallery
HT fort crags timber
MX pyramid lake clay
NI bell lake tile
PA bridge bay gallery
PE pyramid crags stone
PR fort gulf terrace
PY arcade river tile
SR bell river gallery
SV peak hills tile
UY clock gulf mansard
VE arcade crags tile
BT fort crags tiered
NP tier crags brick
BD pier river stilts
LK tier bay tile
PK dome river brick
KH tier lake stilts
LA tier river timber
MM dome plains stilts
TH tier river stilts
AU pier bay slate
BM fort reef terrace
BZ pier gulf timber
CV cape crags tile
ER arcade crags flat
FK pier cliffs metal
GB clock river slate
GG fort cliffs stone
GI peak cliffs terrace
IE fort plains slate
IM mill hills stone
JE fort reef stone
KM dome crags veranda
MT fort bay terrace
NZ peak fjord metal
PM pier cliffs timber
SH fort cliffs tile
SO arch gulf flat
BE arcade river stepped
CZ clock hills stepped
DE pillars plains timber
HU dome river mansard
LU bridge cliffs slate
NL mill river stepped
PL bell plains stepped
BY fort lake brick
MC arcade cliffs mansard
RU spire plains brick
UA dome hills brick
CY arch bay tile
ES arcade plains tile
GR pillars hills terrace
IT arena hills tile
PT pier hills terrace
TR dome gulf timber
VA dome hills tile
CN tier plains court
HK peak bay terrace
KP arch river tile
KR tier hills court
MO arcade gulf tile
TW tier crags tile
VN tier river brick
BN dome river stilts
ID tier hills thatch
MY pier gulf metal
PH bell bay stilts
SG pier reef stepped
TL peak hills stilts`.split('\n').map(row=>{
 const [code,entrance,terrain,house]=row.split(' ')
 return [code,{entrance,terrain,house}]
}))
const earthRoutes={}
for(const row of routeGroups.split('\n')){
 const [group,...ids]=row.split(' ')
 for(const code of ids){
  const country=new Intl.DisplayNames('en',{type:'region'}).of(code)
  const lines=milestones[code],last=lines.at(-1),year=last.split(' ')[0],title=last.slice(year.length+1)
  const seed=code.charCodeAt(0)*31+code.charCodeAt(1)
  const [shape,base,soil,roof,end]=routeStyles[group].split(' ')
  const [,label]=(routeLandmarks[code]||shape+' '+base+'_'+({bell:'tower',arch:'gate',pier:'jetty',round:'court',fort:'walls',tier:'pavilion',arcade:'arcades',spire:'tower',cape:'ridge'})[shape]).split(' ')
  const {entrance:style,terrain,house}=walkDesigns[code]
  const remote=group==='polar',warm=['UM','IO'].includes(code)
  const names=remote?['Shoreline','Rock pools','Coastal ridge','Sheltered bay','Lookout']:[
   ({AF:'Kabul · Citadel hill',AZ:'Baku · Maiden Tower',KW:'Kuwait City · Waterfront'})[code]||
   (routeLandmarks[code]?label.replaceAll('_',' '):({bell:'Bell tower',arch:'Arched gateway',pier:'Landing stage',round:'Gathering circle',fort:'Fort walls',tier:'Pavilion',arcade:'Arcades',spire:'Tower square',cape:'Headland',peak:'Ridge',clock:'Clock square',bridge:'Bridge approach',dome:'Domed court',mill:'Mill yard',pillars:'Colonnade',pyramid:'Stepped terraces'})[style]),['temple','tropic','east','high','north','alpine'].includes(group)?'Timber workshops':'Workshops',
   ['river','savanna','island'].includes(group)?'Market green':seed%2?'Central square':'Fountain square',
   ['med','colonial','timber'].includes(group)&&year>=1800?'Café terraces':['east','tropic'].includes(group)?'Shopping lane':'Residential lanes',(code==='AZ'?'Outer gardens':null)||end.replaceAll('_',' ')]
  const colors=[warm?'ebd49b':soil,['5380af','619fbc','837ca3','468fa9'][seed%4],['fce1b8','ffe2ce','f0e9d4'][seed%3],['cf9162','dfc38e','dca38b','e3d9b7','b46749'][seed%5],['386967','76402e','344665','874043'][seed%4],roof]
  if(code==='AF')colors.splice(3,3,'bc895d','614431','947451')
  if(code==='AZ')colors.splice(3,3,'e3cca0','77614d','b59a77')
  if(code==='KW')colors.splice(3,3,'efdbb0','266971','9e7651')
  const walk=[country,'world-'+code,country,year,title,names,colors,[]]
  Object.assign(walk,{code,seed,style,terrain,house,group,remote,warm,lines})
  earthRoutes[code]=walk
 }
}
const worldList=Object.values(earthRoutes).sort((a,b)=>a[0].localeCompare(b[0]))
