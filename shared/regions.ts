/** ISO 3166-1 alpha-2 countries served by the initial regional directory. */
export const countries=[
 ['US','United States'],['CA','Canada'],['BR','Brazil'],
 ['GB','United Kingdom'],['IE','Ireland'],['PT','Portugal'],['ES','Spain'],['FR','France'],['DE','Germany'],['IT','Italy'],['NL','Netherlands'],['BE','Belgium'],['LU','Luxembourg'],['CH','Switzerland'],['AT','Austria'],
 ['DK','Denmark'],['SE','Sweden'],['NO','Norway'],['FI','Finland'],['IS','Iceland'],['EE','Estonia'],['LV','Latvia'],['LT','Lithuania'],['PL','Poland'],['CZ','Czechia'],['SK','Slovakia'],['HU','Hungary'],['SI','Slovenia'],['HR','Croatia'],['RO','Romania'],['BG','Bulgaria'],['GR','Greece'],['CY','Cyprus'],['MT','Malta'],
 ['AL','Albania'],['BA','Bosnia and Herzegovina'],['ME','Montenegro'],['MK','North Macedonia'],['RS','Serbia'],['UA','Ukraine'],['MD','Moldova'],['TR','Türkiye'],
 ['AU','Australia'],['NZ','New Zealand'],['MX','Mexico'],['AR','Argentina'],['CL','Chile'],['CO','Colombia'],['UY','Uruguay'],['PE','Peru'],
] as const;
export type CountryCode=(typeof countries)[number][0];
export const countryCodes=new Set<string>(countries.map(([code])=>code));
export const isCountry=(value:unknown):value is CountryCode=>typeof value==='string'&&countryCodes.has(value);
export const countryName=(code:string)=>countries.find(item=>item[0]===code)?.[1]||code;
export const countryFlag=(code:string)=>isCountry(code)?String.fromCodePoint(...code.split('').map(letter=>127397+letter.charCodeAt(0))):'🌐';
export const countryLabel=(code:string)=>`${countryFlag(code)} ${countryName(code)}`;
const euroCountries=new Set(['IE','PT','ES','FR','DE','IT','NL','BE','LU','AT','FI','EE','LV','LT','SK','SI','HR','BG','GR','CY','MT','ME']);
const currencies:Record<string,string>={US:'USD',CA:'CAD',BR:'BRL',GB:'GBP',CH:'CHF',DK:'DKK',SE:'SEK',NO:'NOK',IS:'ISK',PL:'PLN',CZ:'CZK',HU:'HUF',RO:'RON',AL:'ALL',BA:'BAM',MK:'MKD',RS:'RSD',UA:'UAH',MD:'MDL',TR:'TRY',AU:'AUD',NZ:'NZD',MX:'MXN',AR:'ARS',CL:'CLP',CO:'COP',UY:'UYU',PE:'PEN'};
export const currencyForCountry=(country:string)=>euroCountries.has(country)?'EUR':currencies[country]||null;
export const localeForCountry=(country:string)=>({BR:'pt-BR',PT:'pt-PT',US:'en-US',CA:'en-CA',GB:'en-GB',IE:'en-IE',ES:'es-ES',FR:'fr-FR',DE:'de-DE',IT:'it-IT',NL:'nl-NL',BE:'nl-BE',LU:'fr-LU',CH:'de-CH',AT:'de-AT',DK:'da-DK',SE:'sv-SE',NO:'nb-NO',FI:'fi-FI',IS:'is-IS',EE:'et-EE',LV:'lv-LV',LT:'lt-LT',PL:'pl-PL',CZ:'cs-CZ',SK:'sk-SK',HU:'hu-HU',SI:'sl-SI',HR:'hr-HR',RO:'ro-RO',BG:'bg-BG',GR:'el-GR',CY:'el-CY',MT:'mt-MT',AU:'en-AU',NZ:'en-NZ',MX:'es-MX',AR:'es-AR',CL:'es-CL',CO:'es-CO',UY:'es-UY',PE:'es-PE'} as Record<string,string>)[country]||'en-US';
export const suggestedCountry=(locale:string)=>{const code=locale.split(/[-_]/)[1]?.toUpperCase();return isCountry(code)?code:''};
export const countryZones=(country:string):string[]=>{
 if(country==='US')return ['America/New_York','America/Chicago','America/Denver','America/Los_Angeles','America/Anchorage','Pacific/Honolulu'];
 if(country==='CA')return ['America/Toronto','America/Winnipeg','America/Edmonton','America/Vancouver','America/Halifax','America/St_Johns'];
 if(country==='BR')return ['America/Sao_Paulo','America/Manaus','America/Cuiaba','America/Recife'];
 const zone:Record<string,string>={GB:'Europe/London',IE:'Europe/Dublin',PT:'Europe/Lisbon',ES:'Europe/Madrid',FR:'Europe/Paris',DE:'Europe/Berlin',IT:'Europe/Rome',NL:'Europe/Amsterdam',BE:'Europe/Brussels',LU:'Europe/Luxembourg',CH:'Europe/Zurich',AT:'Europe/Vienna',DK:'Europe/Copenhagen',SE:'Europe/Stockholm',NO:'Europe/Oslo',FI:'Europe/Helsinki',IS:'Atlantic/Reykjavik',EE:'Europe/Tallinn',LV:'Europe/Riga',LT:'Europe/Vilnius',PL:'Europe/Warsaw',CZ:'Europe/Prague',SK:'Europe/Bratislava',HU:'Europe/Budapest',SI:'Europe/Ljubljana',HR:'Europe/Zagreb',RO:'Europe/Bucharest',BG:'Europe/Sofia',GR:'Europe/Athens',CY:'Asia/Nicosia',MT:'Europe/Malta',AL:'Europe/Tirane',BA:'Europe/Sarajevo',ME:'Europe/Podgorica',MK:'Europe/Skopje',RS:'Europe/Belgrade',UA:'Europe/Kyiv',MD:'Europe/Chisinau',TR:'Europe/Istanbul',AU:'Australia/Sydney',NZ:'Pacific/Auckland',MX:'America/Mexico_City',AR:'America/Argentina/Buenos_Aires',CL:'America/Santiago',CO:'America/Bogota',UY:'America/Montevideo',PE:'America/Lima'};
 return [zone[country]||'UTC'];
};
