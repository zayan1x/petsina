import type {RecordData,VetData} from './vet-data';

export const ALL_UNITS='Todas as unidades';

// Company configuration stays shared. Every operational collection is scoped.
const companyWide=new Set(['settings','units','plans','companies','coupons']);
export const unitScopedKinds=new Set([
 'tutors','pets','appointments','inventory','vaccines','admissions','transactions',
 'consultations','weights','documents','movements','blocks','team','tickets','audit','shopOrders',
]);

const validUnit=(data:VetData,value:unknown)=>typeof value==='string'&&data.units.some(unit=>unit.name===value);
export const defaultUnit=(data:VetData)=>String(data.units.find(unit=>unit.active!==false)?.name||data.units[0]?.name||'');
export const isSelectedUnit=(data:VetData,value:unknown)=>value===ALL_UNITS||validUnit(data,value);

/** Resolve legacy records that predate unit ownership without exposing them in every unit. */
export function recordUnit(data:VetData,kind:string,record?:RecordData|null):string{
 if(!record)return defaultUnit(data);
 if(validUnit(data,record.unit))return String(record.unit);
 if(record.appointmentId){const appointment=data.appointments.find(item=>item.id===record.appointmentId);if(validUnit(data,appointment?.unit))return String(appointment!.unit)}
 if(record.itemId||record.inventoryId){const item=data.inventory.find(value=>value.id===(record.itemId||record.inventoryId));if(validUnit(data,item?.unit))return String(item!.unit)}
 if(record.petId){
  const pet=data.pets.find(value=>value.id===record.petId);
  if(validUnit(data,pet?.unit))return String(pet!.unit);
  const appointment=data.appointments.find(value=>value.petId===record.petId&&validUnit(data,value.unit));
  if(appointment)return String(appointment.unit);
 }
 if(kind==='pets'){
  const appointment=data.appointments.find(value=>value.petId===record.id&&validUnit(data,value.unit));
  if(appointment)return String(appointment.unit);
 }
 if(kind==='tutors'){
  const pet=data.pets.find(value=>value.tutorId===record.id);
  if(pet)return recordUnit(data,'pets',pet);
 }
 if(kind==='team'){
  const appointment=data.appointments.find(value=>value.professional===record.name&&validUnit(data,value.unit));
  if(appointment)return String(appointment.unit);
 }
 if(kind==='audit')return recordUnit(data,String(record.kind||''),record.after||record.before);
 return defaultUnit(data);
}

export function recordBelongsToUnit(data:VetData,kind:string,record:RecordData,unit:string){
 if(Array.isArray(record.units)&&record.units.includes(unit))return true;
 if(kind==='team'&&data.appointments.some(value=>value.professional===record.name&&value.unit===unit))return true;
 return recordUnit(data,kind,record)===unit;
}

export function scopeVetData(source:VetData,unit:string):VetData{
 if(unit===ALL_UNITS||!isSelectedUnit(source,unit))return source;
 const scoped:VetData={};
 for(const [kind,rows] of Object.entries(source))scoped[kind]=companyWide.has(kind)||!unitScopedKinds.has(kind)?rows:rows.filter(record=>recordBelongsToUnit(source,kind,record,unit));

 // Keep the identities needed by records from this unit, while clinical and financial
 // histories remain filtered by their own unit.
 const petIds=new Set<string>();
 for(const kind of ['appointments','vaccines','admissions','consultations','weights','documents','movements','transactions'])for(const record of scoped[kind]||[])if(record.petId)petIds.add(record.petId);
 scoped.pets=source.pets.filter(record=>recordBelongsToUnit(source,'pets',record,unit)||petIds.has(record.id));
 const tutorIds=new Set(scoped.pets.map(record=>String(record.tutorId||'')).filter(Boolean));
 scoped.tutors=source.tutors.filter(record=>recordBelongsToUnit(source,'tutors',record,unit)||tutorIds.has(record.id));

 const professionalNames=new Set<string>();
 for(const kind of ['appointments','vaccines','admissions','consultations','documents','movements','transactions','blocks'])for(const record of scoped[kind]||[])if(record.professional&&record.professional!=='Todos os profissionais')professionalNames.add(String(record.professional));
 scoped.team=source.team.filter(record=>recordBelongsToUnit(source,'team',record,unit)||professionalNames.has(String(record.name)));
 return scoped;
}

export function attachSelectedUnit(data:VetData,kind:string,record:RecordData,selectedUnit:string):RecordData{
 if(!unitScopedKinds.has(kind))return record;
 const unit=selectedUnit===ALL_UNITS?String(record.unit||defaultUnit(data)):selectedUnit;
 return {...record,unit};
}
