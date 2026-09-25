import {Platform} from 'react-native';
import * as SecureStore from 'expo-secure-store';
import type {Booking,MobileSnapshot,Establishment,EstablishmentAvailability,EstablishmentBooking,PersonalPetInput,ShopCatalog,ShopOrderInput,ShopOrderReceipt} from '../../shared/mobile-contract';
import {accountToken} from './firebase';

const base=(process.env.EXPO_PUBLIC_API_URL||'').replace(/\/$/,'');
const key='petsina.session.v1';
export class ApiError extends Error {constructor(message:string,public status=0){super(message)}}
export const session={
 read:()=>Platform.OS==='web'?Promise.resolve(null):SecureStore.getItemAsync(key),
 write:(token:string)=>Platform.OS==='web'?Promise.resolve():SecureStore.setItemAsync(key,token,{keychainAccessible:SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY}),
 clear:()=>Platform.OS==='web'?Promise.resolve():SecureStore.deleteItemAsync(key),
};
export async function request<T>(token:string|null,query='',body?:unknown,method=body?'POST':'GET'):Promise<T>{
 if(token?.includes('.'))token=await accountToken()||token;
 if(!base&&Platform.OS!=='web')throw new ApiError('A conexão com sua clínica ainda não está disponível nesta versão. Você pode conhecer o app na demonstração.');
 if(base&&!/^https:\/\//.test(base)&&!__DEV__)throw new ApiError('A conexão segura com a clínica precisa ser configurada.');
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),15000);
 try{
  const r=await fetch(base+'/api/mobile'+query,{method,headers:{Accept:'application/json',...(body?{'Content-Type':'application/json'}:{}),...(token?{Authorization:'Bearer '+token}:{})},body:body?JSON.stringify(body):undefined,signal:controller.signal});
  if(!r.headers.get('content-type')?.includes('application/json'))throw new ApiError('A conexão da clínica está indisponível. Tente novamente mais tarde.',r.status);
  const result=await r.json();if(!r.ok)throw new ApiError(result.error||'Não foi possível concluir.',r.status);return result;
 }catch(e){if(e instanceof ApiError)throw e;throw new ApiError('Não foi possível conectar. Verifique sua internet e tente novamente.')}finally{clearTimeout(timeout)}
}
export const fetchSnapshot=(token:string)=>request<MobileSnapshot>(token);
export const redeem=(code:string,tenantId?:string)=>request<{token:string}>(null,'',{action:'redeem',code:code.trim(),tenantId});
export const searchEstablishments=(query:string,country='BR',categories:string[]=[])=>request<{establishments:Establishment[]}>(null,'/establishments?'+new URLSearchParams({q:query,country,categories:categories.join(',')}));
export interface NearbyPlace {id:string;name:string;address:string;latitude?:number;longitude?:number;mapsUrl:string;type:string}
export const nearbyPlaces=(latitude:number,longitude:number,language:string)=>request<{places:NearbyPlace[]}>(null,'/nearby?'+new URLSearchParams({lat:String(latitude),lng:String(longitude),lang:language}));
export const establishmentAvailability=(tenantId:string,selection?:{service?:string;unit?:string;professional?:string})=>request<EstablishmentAvailability>(null,'/establishments?'+new URLSearchParams({tenantId,...selection}).toString());
export const createEstablishmentBooking=(token:string,record:EstablishmentBooking)=>request<MobileSnapshot>(token,'/establishments',{action:'book',record});
export const shopCatalog=(tenantId:string)=>request<ShopCatalog>(null,'/shop?'+new URLSearchParams({tenantId}));
export const createShopOrder=(token:string,record:ShopOrderInput)=>request<ShopOrderReceipt>(token,'/shop',record);
export const createBooking=(token:string,revision:number,record:Booking)=>request<MobileSnapshot>(token,'',{action:'book',revision,record});
export const savePersonalPet=(token:string,pet:PersonalPetInput)=>request<MobileSnapshot>(token,'',{action:'personal-pet',pet});
export const saveCare=(token:string,body:unknown)=>request<MobileSnapshot&{invite?:{code:string;expiresAt:number}}>(token,'/care',body);
export async function uploadPetPhoto(token:string,asset:{uri:string;file?:File|null;fileName?:string|null;mimeType?:string|null}){
 const fresh=await accountToken()||token,form=new FormData();
 if(Platform.OS==='web'&&asset.file)form.append('file',asset.file,asset.file.name);else form.append('file',{uri:asset.uri,name:asset.fileName||'pet.jpg',type:asset.mimeType||'image/jpeg'} as any);
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),20000);
 try{const response=await fetch(base+'/api/mobile/file',{method:'POST',headers:{Authorization:'Bearer '+fresh},body:form,signal:controller.signal});const result=await response.json();if(!response.ok)throw new ApiError(result.error||'Não foi possível enviar a foto.',response.status);return result.url as string}finally{clearTimeout(timeout)}
}
export function photoSource(path:string,token:string|null){
 if(!path)return undefined;
 if(path==='demo:dog')return require('../assets/onboarding-dog-park.jpg');
 if(path==='demo:cat')return require('../assets/onboarding-cat-home.jpg');
 // Tenant uploads go through a bearer-authenticated file route. Never send tokens to other hosts.
 if((path.startsWith('/api/files?')||path.startsWith('/api/mobile/file?'))&&(base||Platform.OS==='web')&&token){const key=new URL('https://local'+path).searchParams.get('key');return key?{uri:base+'/api/mobile/file?key='+encodeURIComponent(key),headers:{Authorization:'Bearer '+token}}:undefined;}
 return undefined;
}
