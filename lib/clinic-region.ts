import {isCountry} from '../shared/regions';

/** Suggests a clinic region from the current device location; the user confirms it before saving. */
export async function detectClinicRegion():Promise<{country:string;area:string}> {
 if(!navigator.geolocation)throw new Error('Este navegador não oferece localização. Escolha o país manualmente.');
 const position=await new Promise<GeolocationPosition>((resolve,reject)=>navigator.geolocation.getCurrentPosition(resolve,reject,{enableHighAccuracy:false,timeout:12000,maximumAge:0}));
 const url=new URL('https://api.bigdatacloud.net/data/reverse-geocode-client');
 url.searchParams.set('latitude',String(position.coords.latitude));
 url.searchParams.set('longitude',String(position.coords.longitude));
 url.searchParams.set('localityLanguage','en');
 const response=await fetch(url,{headers:{Accept:'application/json'}});
 if(!response.ok)throw new Error('Não foi possível identificar a região. Escolha o país manualmente.');
 const region=await response.json() as {countryCode?:unknown;principalSubdivision?:unknown};
 const country=typeof region.countryCode==='string'?region.countryCode.toUpperCase():'';
 if(!isCountry(country))throw new Error('Esta região não está na lista de países atendidos. Escolha o país manualmente.');
 return {country,area:typeof region.principalSubdivision==='string'?region.principalSubdivision.slice(0,80):''};
}
