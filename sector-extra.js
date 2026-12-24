// Curated historical comparisons: values in GBP millions; comparable rows are for the SAME named reporting entity.
export const COMPANY_HISTORY = {
 'Tesco': {entity:'Tesco PLC (consolidated group)',source:'https://www.tescoplc.com/preliminary-results-202526',rows:[{year:'FY 2024/25',revenue:69916,profit:2215},{year:'FY 2025/26',revenue:73712,profit:2403}]},
 "Sainsbury’s": {entity:"Sainsbury’s Supermarkets Ltd (operating company)",source:'https://corporate.sainsburys.co.uk/media/55ofdjoq/2026-sainsburys-supermarkets-ltd-annual-accounts.pdf',rows:[{year:'FY 2024/25',revenue:28544,profit:313},{year:'FY 2025/26',revenue:29384,profit:201}]},
 'BT Group': {entity:'BT Group plc (consolidated group)',source:'https://www.bt.com/about/annual-reports/2026summary/',rows:[{year:'FY 2024/25',revenue:20358,profit:1334},{year:'FY 2025/26',revenue:19654,profit:1436}]}
};
export const SUBMARKETS = {
 food: [
 {id:'groceries',title:'Grocery retailers',scope:'Great Britain · take-home grocery spending',basis:'Worldpanel by Numerator, 12 weeks to 29 November 2026; retailers strictly above 5%',count:'7',countLabel:'grocers above 5%; other outlets excluded from this count',source:'https://worldpanelbynumerator.com/insights/christmas-grocery-spend-14-billion-inflation-rises-2026',note:'This compares grocery retailers, not farms, food processors or wholesalers. M&S is outside this specific till-roll methodology. Company accounts cover different corporate entities and periods; they are NOT grocery-only profits.',operators:[
 ['Tesco','£73,712m','£2,403m','28 Feb 2026','Tesco PLC (group)','https://www.tescoplc.com/preliminary-results-202526','28.0%','Group includes fuel and non-UK operations'],
 ["Sainsbury’s",'£29,384m','£201m','28 Feb 2026',"Sainsbury’s Supermarkets Ltd",'https://corporate.sainsburys.co.uk/media/55ofdjoq/2026-sainsburys-supermarkets-ltd-annual-accounts.pdf','15.7%','Operating company includes non-food sales'],
 ['Asda',null,null,null,'Asda group reporting entity to verify','https://corporate.asda.com/','11.2%','Awaiting like-for-like accounts check'],
 ['Aldi',null,null,null,'Aldi UK reporting entity to verify','https://www.aldi.co.uk/','10.4%','Private company; confirm UK entity and accounts'],
 ['Lidl',null,null,null,'Lidl GB reporting entity to verify','https://corporate.lidl.co.uk/','8.5%','Private company; confirm UK entity and accounts'],
 ['Morrisons',null,null,null,'Morrisons reporting entity to verify','https://www.morrisons-corporate.com/','8.3%','Group boundaries and debt require care'],
 ['Co-op',null,null,null,'Co-operative Group / retail segment to verify','https://www.co-operative.coop/','5.2%','Group includes non-food businesses']
 ]},
 {id:'supply',title:'Farms & processing',scope:'UK · food production and processing',basis:'No single comparable national market',note:'Agricultural holdings, dairy processors, meat packing and branded foods have different markets. An arbitrary company share threshold is inappropriate.',operators:[]}
 ],
 communication:[
 {id:'broadband',title:'Fixed broadband retail',scope:'UK · active retail fixed-broadband connections',basis:'Ofcom company-level connection shares collected 2024 and published July 2025; rounded',count:'4',countLabel:'named companies with confirmed shares over 5%',source:'https://www.ofcom.org.uk/phones-and-broadband/telecoms-infrastructure/telecommunications-market-data-update?language=en',note:'This is a dated *retail* snapshot, not the infrastructure market. “Other” is a combined 21% category and cannot be treated as one provider. Vodafone and other brands may exceed the threshold in later periods; this published company-level dataset cannot confirm all of them. BT/TalkTalk ownership subsequently changed.',operators:[
 ['BT Group','£19,654m','£1,436m','31 Mar 2026','BT Group plc (consolidated)','https://www.bt.com/about/annual-reports/2026summary/','30%','Share = 2024 retail lines; FY26 accounts include networks, enterprise and mobile'],
 ['Sky',null,null,null,'Sky UK reporting entity to verify','https://www.skygroup.sky/','20%','Share = retail lines; financial entity not yet reconciled'],
 ['Virgin Media O2',null,null,null,'VMO2 reporting entity to verify','https://news.virginmediao2.co.uk/','20%','Share = retail lines; not the same as network coverage'],
 ['TalkTalk',null,null,null,'TalkTalk reporting entity to verify','https://www.talktalkgroup.com/','8%','Share = 2024 retail lines; later acquisition changes ownership']
 ]},
 {id:'mobile',title:'Mobile networks',scope:'UK · physical mobile network operators',basis:'Network ownership, not shares of retail brands',count:'3',countLabel:'principal mobile network groups since Vodafone–Three merger',source:'https://www.gov.uk/cma-cases/vodafone-slash-ck-hutchison-jv-merger-inquiry',note:'EE, Virgin Media O2 and VodafoneThree own the principal nationwide radio networks. VodafoneThree became wholly Vodafone-owned in July 2026. Many consumer brands are virtual operators using these networks. Shares are withheld until one consistent subscriptions measure is verified.',operators:[
 ['EE / BT Group',null,null,null,'BT Group / EE','https://www.bt.com/about/','Network operator','Host for several virtual brands'],
 ['Virgin Media O2',null,null,null,'VMO2','https://news.virginmediao2.co.uk/','Network operator','O2 network and wholesale partners'],
 ['VodafoneThree',null,null,null,'VodafoneThree','https://www.vodafonethree.com/','Network operator','Combined Vodafone and Three network group']
 ]},
 {id:'infrastructure',title:'Fibre & ducts',scope:'UK · fixed-network infrastructure',basis:'Premises passed, connections and wholesale access are separate measures',note:'Openreach, Virgin Media O2, CityFibre and altnets differ by build footprint and wholesale model; retail broadband subscription share cannot describe infrastructure concentration.',operators:[]}
 ]
};
