import {env} from 'cloudflare:workers';

export const dynamic='force-dynamic';
const headers={'Cache-Control':'no-store'};
type GooglePlace={id?:string;displayName?:{text?:string};formattedAddress?:string;location?:{latitude?:number;longitude?:number};googleMapsUri?:string;primaryType?:string};

export async function GET(request:Request){
 const url=new URL(request.url),latitude=Number(url.searchParams.get('lat')),longitude=Number(url.searchParams.get('lng'));
 if(!Number.isFinite(latitude)||!Number.isFinite(longitude)||Math.abs(latitude)>90||Math.abs(longitude)>180||!url.searchParams.has('lat')||!url.searchParams.has('lng'))return Response.json({error:'Localização inválida.'},{status:400,headers});
 const key=env.GOOGLE_MAPS_API_KEY;
 if(!key)return Response.json({error:'A busca de locais próximos ainda não está configurada.'},{status:503,headers});
 if(!env.DB)return Response.json({error:'Busca temporariamente indisponível.'},{status:503,headers});
 const language=url.searchParams.get('lang')||'en';
 try{
  // Keep this feature below Google's monthly free-usage cap and limit repeated public requests.
  const ip=request.headers.get('cf-connecting-ip')||'unknown',digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(ip)),ipHash=Array.from(new Uint8Array(digest)).map(byte=>byte.toString(16).padStart(2,'0')).join('').slice(0,20);
  const minute=Math.floor(Date.now()/60000),month=new Date().toISOString().slice(0,7);
  const perClient=await env.DB.prepare('INSERT INTO google_nearby_usage (bucket,requests) VALUES (?,1) ON CONFLICT(bucket) DO UPDATE SET requests=requests+1 WHERE requests<12 RETURNING requests').bind(`ip:${minute}:${ipHash}`).first();
  if(!perClient)return Response.json({error:'Muitas buscas. Tente novamente em um minuto.'},{status:429,headers:{...headers,'Retry-After':'60'}});
  if(minute%60===0)await env.DB.prepare("DELETE FROM google_nearby_usage WHERE bucket LIKE 'ip:%' AND bucket < ?").bind(`ip:${minute-1440}:`).run();
  const monthly=await env.DB.prepare('INSERT INTO google_nearby_usage (bucket,requests) VALUES (?,1) ON CONFLICT(bucket) DO UPDATE SET requests=requests+1 WHERE requests<4500 RETURNING requests').bind(`month:${month}`).first();
  if(!monthly)return Response.json({error:'A busca de locais próximos atingiu o limite mensal. Busque pelo nome da clínica.'},{status:503,headers});
  const response=await fetch('https://places.googleapis.com/v1/places:searchNearby',{
   method:'POST',headers:{'Content-Type':'application/json','X-Goog-Api-Key':key,'X-Goog-FieldMask':'places.id,places.displayName,places.formattedAddress,places.location,places.googleMapsUri,places.primaryType'},
   body:JSON.stringify({includedTypes:['veterinary_care','pet_store'],maxResultCount:20,rankPreference:'DISTANCE',locationRestriction:{circle:{center:{latitude,longitude},radius:15000}},languageCode:/^(pt|en|es|fr|de|it)$/.test(language)?language:'en'}),
  });
  if(!response.ok)return Response.json({error:'Não foi possível consultar o Google Maps agora.'},{status:502,headers});
  const payload=await response.json() as {places?:GooglePlace[]};
  return Response.json({places:(payload.places||[]).filter(place=>place.id&&place.displayName?.text).map(place=>({id:place.id,name:place.displayName!.text,address:place.formattedAddress||'',latitude:place.location?.latitude,longitude:place.location?.longitude,mapsUrl:place.googleMapsUri||`https://www.google.com/maps/place/?q=place_id:${encodeURIComponent(place.id!)}`,type:place.primaryType||''}))},{headers});
 }catch{return Response.json({error:'Não foi possível consultar o Google Maps agora.'},{status:502,headers});}
}
