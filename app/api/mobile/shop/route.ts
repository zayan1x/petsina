import {database,AppError} from '@/lib/vet-store';
import {firebaseIdentity} from '@/lib/firebase-identity';
import type {VetData} from '@/lib/vet-data';
import {recordUnit} from '@/lib/unit-scope';
import {currencyForCountry} from '@/shared/regions';
import type {ShopOrderInput} from '@/shared/mobile-contract';

export const dynamic='force-dynamic';
const headers={'Cache-Control':'no-store'};
const validId=(value:unknown)=>typeof value==='string'&&/^[-\w:]{16,64}$/.test(value);
const clean=(value:unknown,max:number)=>typeof value==='string'?value.trim().slice(0,max):'';
const available=(data:VetData,item:any,unit:string)=>item.saleVisibility==='Publicado'&&item.category==='Produtos'&&item.archived!==true&&recordUnit(data,'inventory',item)===unit&&Number(item.quantity)>0&&Number(item.price)>0&&(!item.expiry||item.expiry>=new Date().toISOString().slice(0,10));

async function tenantRow(id:string){return database().prepare("SELECT id,payload,revision FROM tenants WHERE id=? AND status='Ativa' AND json_extract(payload,'$.settings[0].mobileDirectory')=1").bind(id).first<{id:string;payload:string;revision:number}>()}
function catalog(tenantId:string,data:VetData){
 const b=data.settings[0],units=data.units.filter(u=>u.active!==false).map(u=>({name:String(u.name),address:String(u.address||b.address||'')}));
 const currency=currencyForCountry(b.country||'')||'';
 const products=currency?data.inventory.filter(i=>units.some(u=>available(data,i,u.name))).map(i=>({id:String(i.id),name:String(i.name||''),description:String(i.saleDescription||''),petType:String(i.petType||'Todos'),price:Number(i.price),quantity:Number(i.quantity),unit:recordUnit(data,'inventory',i)})):[];
 return {establishment:{id:tenantId,name:String(b.name||''),subtitle:String(b.subtitle||''),address:String(b.address||''),phone:String(b.phone||''),hasCatalog:products.length>0},currency,pickup:b.shopPickupEnabled!==false,delivery:b.shopDeliveryEnabled===true,deliveryFee:Number(b.shopDeliveryFee||0),deliveryArea:String(b.shopDeliveryArea||''),units,products};
}

export async function GET(request:Request){try{
 const id=new URL(request.url).searchParams.get('tenantId');if(!validId(id))throw new AppError('Estabelecimento inválido.');
 const row=await tenantRow(id!);if(!row)throw new AppError('Estabelecimento não encontrado.',404);
 return Response.json(catalog(id!,JSON.parse(row.payload) as VetData),{headers});
}catch(error){return failure(error)}}

export async function POST(request:Request){try{
 if(Number(request.headers.get('content-length'))>8000)throw new AppError('Pedido muito grande.',413);
  const identity=await firebaseIdentity(request),body=await request.json() as ShopOrderInput;
  if(!body||typeof body!=='object')throw new AppError('Pedido inválido.');
 const id=body.id,tenantId=body.tenantId,unit=clean(body.unit,100),fulfillment=body.fulfillment,address=clean(body.address,300),notes=clean(body.notes,500);
 if(!validId(id)||!validId(tenantId)||!unit||!['pickup','delivery'].includes(fulfillment)||!Array.isArray(body.items)||!body.items.length||body.items.length>20)throw new AppError('Revise o pedido.');
  const quantities=new Map<string,number>();for(const item of body.items){if(typeof item?.productId!=='string'||!/^[\w:-]{1,64}$/.test(item.productId)||!Number.isInteger(item.quantity)||item.quantity<1||item.quantity>20||quantities.has(item.productId))throw new AppError('Quantidade ou produto inválido.');quantities.set(item.productId,item.quantity)}
 const db=database(),account=await db.prepare('SELECT name,email FROM mobile_accounts WHERE uid=?').bind(identity.uid).first<{name:string;email:string}>();
 for(let attempt=0;attempt<4;attempt++){
  const row=await tenantRow(tenantId);if(!row)throw new AppError('Estabelecimento não encontrado.',404);
  const data=JSON.parse(row.payload) as VetData;data.shopOrders ||= [];
  const existing=data.shopOrders.find(o=>o.id===id);if(existing){if(existing.customerUid!==identity.uid)throw new AppError('Pedido não autorizado.',403);return Response.json({id:existing.id,status:existing.status,total:existing.total,currency:existing.currency,fulfillment:existing.fulfillment},{headers})}
  const tenMinutesAgo=Date.now()-10*60_000;
  if(data.shopOrders.filter(o=>o.customerUid===identity.uid&&Date.parse(o.createdAt||'')>tenMinutesAgo).length>=3)throw new AppError('Aguarde alguns minutos antes de enviar outro pedido.',429);
  const store=catalog(tenantId,data);
  if(!store.units.some(u=>u.name===unit))throw new AppError('Unidade indisponível.',409);
  if(fulfillment==='pickup'&&!store.pickup||fulfillment==='delivery'&&!store.delivery)throw new AppError('Esta opção de entrega não está disponível.',409);
  if(fulfillment==='delivery'&&address.length<10)throw new AppError('Informe o endereço completo para entrega.');
  const lines=[] as {productId:string;name:string;quantity:number;unitPrice:number}[];
  for(const [productId,quantity] of quantities){const item=data.inventory.find(i=>i.id===productId);if(!item||!available(data,item,unit)||Number(item.quantity)<quantity)throw new AppError('Um produto ficou indisponível. Atualize a loja.',409);lines.push({productId,name:String(item.name),quantity,unitPrice:Number(item.price)})}
  const fee=fulfillment==='delivery'?store.deliveryFee:0;
  if(!Number.isFinite(fee)||fee<0)throw new AppError('Taxa de entrega indisponível.',409);
  const total=Math.round((lines.reduce((sum,line)=>sum+line.quantity*line.unitPrice,0)+fee)*100)/100;
  const order={id,unit,customerUid:identity.uid,customerName:account?.name||identity.email.split('@')[0],customerEmail:account?.email||identity.email,createdAt:new Date().toISOString(),status:'Novo',fulfillment,address:fulfillment==='delivery'?address:'',notes,items:lines,deliveryFee:fee,total,currency:store.currency,source:'PetSINA'};
  for(const line of lines){const item=data.inventory.find(i=>i.id===line.productId)!;item.quantity-=line.quantity;data.movements.push({id:crypto.randomUUID(),itemId:line.productId,date:new Date().toISOString().slice(0,10),quantity:-line.quantity,reason:'Pedido '+id,unit})}
  data.shopOrders.unshift(order);data.audit.unshift({id:crypto.randomUUID(),at:order.createdAt,actor:order.customerName,action:'Pedido pelo aplicativo',kind:'shopOrders',recordId:id,before:null,after:order,unit});
  const payload=JSON.stringify(data);if(new TextEncoder().encode(payload).length>750000)throw new AppError('A loja atingiu o limite de armazenamento.',413);
  const result=await db.prepare('UPDATE tenants SET payload=?,revision=revision+1 WHERE id=? AND revision=?').bind(payload,tenantId,row.revision).run();
  if(result.meta.changes===1)return Response.json({id,status:order.status,total,currency:order.currency,fulfillment},{headers});
 }
 throw new AppError('O estoque mudou. Atualize a loja e tente novamente.',409);
}catch(error){return failure(error)}}

function failure(error:unknown){return Response.json({error:error instanceof AppError?error.message:'Não foi possível concluir o pedido.'},{status:error instanceof AppError?error.status:503,headers})}
