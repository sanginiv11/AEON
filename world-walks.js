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
const earthRoutes={}
for(const row of routeGroups.split('\n')){
 const [group,...ids]=row.split(' ')
 for(const code of ids){
  const country=new Intl.DisplayNames('en',{type:'region'}).of(code)
  const lines=milestones[code],last=lines.at(-1),year=last.split(' ')[0],title=last.slice(year.length+1)
  const seed=code.charCodeAt(0)*31+code.charCodeAt(1)
  const [shape,base,soil,roof,end]=routeStyles[group].split(' ')
  const [style,label]=(routeLandmarks[code]||shape+' '+base+'_'+({bell:'tower',arch:'gate',pier:'jetty',round:'court',fort:'walls',tier:'pavilion',arcade:'arcades',spire:'tower',cape:'ridge'})[shape]).split(' ')
  const remote=group==='polar',warm=['UM','IO'].includes(code)
  const names=remote?['Shoreline','Rock pools','Coastal ridge','Sheltered bay','Lookout']:[
   label.replaceAll('_',' '),['temple','tropic','east','high','north','alpine'].includes(group)?'Timber workshops':'Workshops',
   ['river','savanna','island'].includes(group)?'Market green':seed%2?'Central square':'Fountain square',
   ['med','colonial','timber'].includes(group)&&year>=1800?'Café terraces':['east','tropic'].includes(group)?'Shopping lane':'Residential lanes',end.replaceAll('_',' ')]
  const colors=[warm?'ebd49b':soil,['5380af','619fbc','837ca3','468fa9'][seed%4],['fce1b8','ffe2ce','f0e9d4'][seed%3],['cf9162','dfc38e','dca38b','e3d9b7','b46749'][seed%5],['386967','76402e','344665','874043'][seed%4],roof]
  const walk=[country,'world-'+code,country,year,title,names,colors,[]]
  Object.assign(walk,{code,seed,style,group,remote,warm,lines})
  earthRoutes[code]=walk
 }
}
const worldList=Object.values(earthRoutes).sort((a,b)=>a[0].localeCompare(b[0]))
