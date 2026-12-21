const events=`-2500|Gujarat|Dholavira|Harappan city life|Stone walls divided the settlement into distinct areas. Reservoirs collected scarce seasonal water on the island of Khadir.|stone
-260|Odisha|Dhauli|The Kalinga war|Ashoka’s inscriptions describe his remorse over the suffering caused by the conquest of Kalinga.
-250|Madhya Pradesh|Sanchi|A Buddhist sanctuary|The earliest core of the Great Stupa dates to the Mauryan period. Later patrons enlarged it and added carved gateways.|stupa
400|Bihar|Pataliputra|Gupta rule|The city remained an important centre on the Ganges as the Gupta dynasty ruled much of northern India.
630|Assam|Kamarupa|Bhaskaravarman’s court|The king maintained diplomatic ties with Harsha, linking the Brahmaputra valley to northern India.
750|Jammu and Kashmir|Martand|Sun temple|The Karkota dynasty sponsored a monumental stone temple overlooking the Kashmir Valley.
1010|Tamil Nadu|Thanjavur|Chola temple building|Rajaraja I’s great temple brought together sculptors, administrators and ritual specialists.|temple
1100|Ladakh|Alchi|Monastery workshops|Artists working across the western Himalayas filled shrines with paintings and sculptures.
1206|Delhi|Delhi|Delhi Sultanate|Qutb al-Din Aibak established an independent centre of power in northern India.
1228|Assam|Brahmaputra valley|Ahom beginnings|Sukapha crossed the Patkai hills and established a kingdom that would endure for centuries.
1336|Karnataka|Hampi|Vijayanagara rises|The traditional founding date marks the rise of a major imperial capital beside the Tungabhadra.
1498|Kerala|Kozhikode|Indian Ocean trade|Vasco da Gama reached an established trading port linking merchants across the Indian Ocean.|coast
1510|Goa|Old Goa|Portuguese conquest|Portuguese forces took Goa from the Bijapur Sultanate and developed it as a colonial capital.
1520|Karnataka|Hampi|The imperial bazaar|Long market streets and pillared pavilions linked commerce to temple precincts under Krishnadevaraya.|temple
1526|Haryana|Panipat|Mughal rule begins|Babur defeated Ibrahim Lodi, establishing a new dynasty in northern India.
1571|Uttar Pradesh|Fatehpur Sikri|Akbar’s court|Akbar developed a royal centre near the shrine of Salim Chishti.
1591|Telangana|Hyderabad|A new capital|Muhammad Quli Qutb Shah founded Hyderabad on the Musi River.
1650|Delhi|Shahjahanabad|The walled city|Shah Jahan’s new capital brought markets, workshops and residential lanes together near the Red Fort.|delhi
1674|Maharashtra|Raigad|Shivaji’s coronation|The coronation at Raigad affirmed Maratha sovereignty.
1680|Arunachal Pradesh|Tawang|Monastic foundation|Tawang monastery developed into a centre of Buddhist learning in the eastern Himalayas.|tawang
1727|Rajasthan|Jaipur|A planned capital|Sawai Jai Singh II founded Jaipur with broad avenues and planned commercial streets.|pink
1732|Maharashtra|Pune|Shaniwar Wada|The Peshwa residence became a centre of Maratha administration.|wood
1757|West Bengal|Plassey|Company power in Bengal|The East India Company’s victory shifted political power in Bengal.
1761|Puducherry|Pondicherry|Anglo-French rivalry|British forces captured the French settlement during the Seven Years’ War.
1790|Punjab|Amritsar|Commerce around the shrine|Trade and pilgrimage supported workshops and markets around the sacred pool.|pool
1817|Odisha|Khurda|Paika rebellion|Bakshi Jagabandhu led resistance against Company rule and changes to landholding.
1829|Meghalaya|Khasi Hills|Khasi resistance|Tirot Sing opposed British road construction and the expansion of colonial control.
1855|Jharkhand|Bhognadih|Santhal Hul|Sidhu and Kanhu helped lead an uprising against exploitation by colonial officials, landlords and moneylenders.
1857|Uttar Pradesh|Meerut|The uprising|A rebellion among Indian soldiers spread toward Delhi and became part of a wider challenge to Company rule.
1858|Delhi|Delhi|Crown rule|The British Crown assumed direct administration from the East India Company.
1885|Maharashtra|Bombay|Indian National Congress|The first session brought delegates together to discuss political reform.
1891|Manipur|Imphal|Anglo-Manipur War|British victory reshaped the political administration of the kingdom.
1905|West Bengal|Calcutta|Swadeshi movement|The partition of Bengal prompted protests and campaigns for locally manufactured goods.|tram
1906|Andaman and Nicobar Islands|Port Blair|Cellular Jail|The colonial prison was completed. Many independence activists were imprisoned here.
1910|Chhattisgarh|Bastar|Bhumkal uprising|Forest restrictions and colonial interference contributed to widespread resistance.
1919|Punjab|Amritsar|Jallianwala Bagh|British troops fired on a gathering of civilians. The massacre intensified opposition to colonial rule.
1922|Andhra Pradesh|Manyam|Rampa rebellion|Adivasi communities resisted colonial forest restrictions under Alluri Sitarama Raju’s leadership.
1930|Gujarat|Dandi|Salt March|Gandhi and fellow marchers challenged the colonial salt monopoly on the coast.|salt
1930|Uttarakhand|Tiladi|Forest rights protest|People gathered to oppose restrictions on access to forests in Tehri Garhwal.
1942|Maharashtra|Bombay|Quit India|The Congress called for an end to British rule at Gowalia Tank.
1947|Delhi|New Delhi|Independence and Partition|Independence came alongside the division of British India, mass migration and communal violence.
1948|Himachal Pradesh|Shimla hills|Himachal Pradesh formed|A group of princely states merged into a new administrative unit.
1949|Tripura|Agartala|Merger with India|The former princely state came under Indian administration.
1950|Delhi|New Delhi|Republic Day|The Constitution came into force on 26 January.
1953|Chandigarh|Chandigarh|A modern capital|Chandigarh began serving as Punjab’s new capital after Partition.
1956|Lakshadweep|Kavaratti|Island administration|The Laccadive, Minicoy and Amindivi islands became a union territory.
1961|Goa|Panaji|End of Portuguese rule|Goa came under Indian administration together with Daman and Diu.
1963|Nagaland|Kohima|Statehood|Nagaland became India’s sixteenth state.
1975|Sikkim|Gangtok|Statehood|Sikkim became an Indian state following a referendum.
1986|Mizoram|Aizawl|Mizoram Accord|The peace agreement paved the way for statehood the following year.
1991|Delhi|New Delhi|Economic reforms|Changes to industrial licensing and trade policy reshaped the economy.
2000|Jharkhand|Ranchi|Statehood|Jharkhand was formed from southern Bihar.
2014|Telangana|Hyderabad|Statehood|Telangana was formed from Andhra Pradesh.
2020|Dadra and Nagar Haveli and Daman and Diu|Daman|Territorial merger|Two union territories combined into one administrative unit.
2023|Andhra Pradesh|Sriharikota|Chandrayaan-3|The lunar mission launched from the Satish Dhawan Space Centre before landing near the Moon’s south pole.`.split('\n').map(s=>s.split('|'))
events.forEach((row,i)=>{if(!row[5])row[5]='visit'+i})
if(document.forms[0]){
const [q,region,era,walk]=document.forms[0].elements
const regions=[...new Set(events.map(e=>e[1]))].sort()
regions.forEach(n=>region.add(new Option(n,n)))
function refresh(){
let rows=events.filter(([y,r,c,t,p,w])=>(!walk.checked||!w.startsWith('visit'))&&(!region.value||region.value===r)&&(!era.selectedIndex||era.selectedIndex===(y<600?1:y<1500?2:y<1800?3:y<1947?4:5))&&[y,r,c,t,p].join(' ').toLowerCase().includes(q.value.trim().toLowerCase()))
document.querySelector('output').textContent=rows.length+' walkable settings'
document.querySelector('main').innerHTML=rows.map(([y,r,c,t,p,w])=>'<section><time>'+(y<1200?'c. ':'')+Math.abs(y)+(y<0?' BCE':'')+'</time><div><small>'+c+' · '+r+'</small><h2>'+t+'</h2><p>'+p+'</p>'+(w?'<a class=walk href="delhi.html?scene='+w+'&year='+y+'">Walk through '+c+' · '+(y<0?-y+' BCE':y)+'</a>':'')+'</div></section>').join('')||'No results. Try removing a filter.'
}
document.forms[0].oninput=refresh;document.forms[0].onsubmit=e=>e.preventDefault();document.forms[0].onreset=()=>setTimeout(refresh);refresh()

}
