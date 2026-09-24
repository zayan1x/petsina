import assert from 'node:assert/strict';
import {seedData} from '../lib/vet-data.ts';
import {ALL_UNITS,attachSelectedUnit,recordBelongsToUnit,scopeVetData} from '../lib/unit-scope.ts';

const data=seedData();
const gardens='Unidade Jardins',center='Unidade Centro';
data.inventory=[
 {id:'stock-gardens',name:'Vacina Jardins',unit:gardens,quantity:4,min:2},
 {id:'stock-center',name:'Vacina Centro',unit:center,quantity:9,min:3},
];
data.transactions=[
 {id:'finance-gardens',description:'Consulta Jardins',unit:gardens,amount:100},
 {id:'finance-center',description:'Consulta Centro',unit:center,amount:200},
];
data.documents=[
 {id:'doc-gardens',petId:'p1',unit:gardens,type:'Receita'},
 {id:'doc-center',petId:'p1',unit:center,type:'Atestado'},
];
data.blocks=[
 {id:'block-gardens',unit:gardens,date:'2026-09-20'},
 {id:'block-center',unit:center,date:'2026-09-21'},
];
data.shopOrders=[
 {id:'order-gardens',unit:gardens,customerEmail:'garden@example.test',total:20},
 {id:'order-center',unit:center,customerEmail:'center@example.test',total:30},
];

const gardensData=scopeVetData(data,gardens),centerData=scopeVetData(data,center);
for(const [kind,gardensId,centerId] of [
 ['inventory','stock-gardens','stock-center'],
 ['transactions','finance-gardens','finance-center'],
 ['documents','doc-gardens','doc-center'],
 ['blocks','block-gardens','block-center'],
 ['shopOrders','order-gardens','order-center'],
]){
 assert.deepEqual(gardensData[kind].map(value=>value.id),[gardensId],`${kind} leaked into Jardins`);
 assert.deepEqual(centerData[kind].map(value=>value.id),[centerId],`${kind} leaked into Centro`);
}
assert.equal(scopeVetData(data,ALL_UNITS),data);
assert.equal(recordBelongsToUnit(data,'appointments',data.appointments.find(value=>value.id==='a7'),center),true);
assert.equal(attachSelectedUnit(data,'inventory',{id:'new'},center).unit,center);
assert.equal(attachSelectedUnit(data,'settings',{id:'brand'},center).unit,undefined);
assert.ok(centerData.pets.some(value=>value.id==='p1'),'related pet identity must remain available in the selected unit');
assert.ok(centerData.team.some(value=>value.name==='Dr. Rafael Lima'),'professional assigned to the unit must remain available');
console.log('PASS every operational collection is isolated by the selected unit while shared company settings remain available.');
