import assert from 'node:assert/strict';
import {seedData} from '../lib/vet-data.ts';
import {linkedPetHistory} from '../lib/pet-history.ts';

const data=seedData();
data.vaccines=[{id:'v1',petId:'clinic-pet',name:'Rabies',date:'2026-02-01',next:'2027-02-01',batch:'A',professional:'Vet',crmv:'123'},{id:'v2',petId:'other-pet',name:'Private',date:'2026-02-01'}];
data.documents=[{id:'issued',petId:'clinic-pet',status:'Emitido',type:'Certificate',date:'2026-02-01'},{id:'draft',petId:'clinic-pet',status:'Preparado para assinatura',type:'Draft',date:'2026-02-01'}];
data.consultations=[{id:'done',petId:'clinic-pet',status:'Finalizado',date:'2026-02-01'},{id:'draft-visit',petId:'clinic-pet',status:'Rascunho',date:'2026-02-01'}];
data.weights=[{id:'weight',petId:'clinic-pet',date:'2026-02-01',weight:12}];
const linked=[{clinic_pet_id:'clinic-pet',account_pet_id:'my-pet'},{clinic_pet_id:'other-pet',account_pet_id:'other-account'}];
const result=linkedPetHistory(data,'clinic-a',linked,new Set(['my-pet']));
assert.deepEqual(result.vaccines.map(v=>v.id),['clinic-a:v1']);
assert.equal(result.vaccines[0].petId,'my-pet');
assert.equal(result.vaccines[0].origin,'clinic');
assert.deepEqual(result.documents.map(d=>d.id),['clinic-a:issued']);
assert.deepEqual(result.visits.map(v=>v.id),['clinic-a:done']);
assert.deepEqual(result.weights.map(w=>w.id),['clinic-a:weight']);
assert.deepEqual(linkedPetHistory(data,'clinic-b',linked,new Set()).vaccines,[]);
console.log('PASS linked pet history includes only accessible pets and issued clinical records.');
