/** Public tutor API. Never expose the administrative tenant payload to the app. */
export interface PetPreferences {food:string;activities:string;personality:string;birth?:string}
export interface Pet {id:string;name:string;species:string;breed:string;sex:string;birth:string;weight:number;allergies:string;photo?:string;preferences?:PetPreferences;ownerUid?:string;foodRestrictions?:string}
export interface CareRoutine {id:string;petId:string;kind:'food'|'play';title:string;time:string;brand:string;quantity:string;notes:string;enabled:number}
export interface CareCompletion {id:string;petId:string;routineId:string;date:string;completedBy:string;completedAt:number;memberName:string}
export interface PetMemory {id:string;petId:string;creatorUid:string;title:string;kind:'birthday'|'grooming'|'milestone'|'other';note:string;photo:string;date:string;createdAt:number;memberName:string}
export interface FamilyMember {petId:string;memberUid:string;name:string}
export interface CareSnapshot {routines:CareRoutine[];completions:CareCompletion[];memories:PetMemory[];family:FamilyMember[];petTimeZones?:Record<string,string>}
export interface Appointment {id:string;petId:string;date:string;time:string;service:string;professional:string;status:string;unit:string;establishment?:string;tenantId?:string}
export interface Vaccine {id:string;petId:string;name:string;date:string;next:string;batch:string;professional:string;crmv:string;establishment?:string;unit?:string;origin?:'clinic'}
export interface PetDocument {id:string;petId:string;type:string;date:string;content:string;professional:string;crmv:string;verification:string;establishment?:string;unit?:string;country?:string;origin?:'clinic'}
export interface Visit {id:string;petId:string;date:string;professional:string;reason:string;conduct:string;establishment?:string;unit?:string;origin?:'clinic'}
export interface MobileSnapshot {
 tenantId:string;revision:number;
 clinic:{name:string;subtitle:string;color:string;logo?:string;phone:string;email:string;address:string;instagram?:string;facebook?:string;website?:string;whatsapp?:string;showSina:boolean;bookingEnabled:boolean;clinicalEnabled:boolean};
 tutor:{id:string;name:string;email:string;country?:string;area?:string;timeZone?:string;locale?:'pt'|'en'|'es'};
 pets:Pet[];appointments:Appointment[];vaccines:Vaccine[];documents:PetDocument[];visits:Visit[];care?:CareSnapshot;
 weights:{id:string;petId:string;date:string;weight:number;establishment?:string;unit?:string;origin?:'clinic'}[];
 units:{id:string;name:string}[];professionals:{id:string;name:string;role:string}[];
}
export interface PersonalPetInput {id?:string;name:string;species:string;breed:string;sex:string;photo:string}
export interface Booking {id:string;petId:string;date:string;time:string;service:string;professional:string;unit:string;notes:string}
export const mobileServices=['Consulta veterinária','Retorno','Vacinação','Exame','Banho e tosa','Banho','Tosa','Pet shop'];
export const establishmentCategories=['Clínica veterinária','Banho e tosa','Pet shop','ONG de adoção','Canil'] as const;
export type EstablishmentCategory=typeof establishmentCategories[number];
export interface Establishment {id:string;name:string;subtitle:string;address:string;phone:string;category?:EstablishmentCategory;hasCatalog?:boolean}
export interface ShopProduct {id:string;name:string;description:string;petType:string;price:number;quantity:number;unit:string}
export interface ShopCatalog {establishment:Establishment;currency:string;pickup:boolean;delivery:boolean;deliveryFee:number;deliveryArea:string;units:{name:string;address:string}[];products:ShopProduct[]}
export interface ShopOrderInput {id:string;tenantId:string;unit:string;fulfillment:'pickup'|'delivery';address?:string;notes?:string;items:{productId:string;quantity:number}[]}
export interface ShopOrderReceipt {id:string;status:string;total:number;currency:string;fulfillment:'pickup'|'delivery'}
export interface EstablishmentAvailability {
 establishment:Establishment;bookingEnabled:boolean;
 units:{id:string;name:string}[];professionals:{id:string;name:string;role:string}[];services:string[];
 dates:{date:string;slots:string[]}[];
}
export interface EstablishmentBooking {tenantId:string;accountPetId:string;service:string;unit:string;professional:string;date:string;time:string;notes?:string;id:string}
