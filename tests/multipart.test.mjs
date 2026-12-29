import {test} from 'node:test';
import assert from 'node:assert/strict';
import {calculate, calculateMultipart, defaultState} from '../src/core.js';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8, `${a} != ${b}`);
const part=(name,gramsInput,printTimeInput,quantity=2)=>({name,gramsInput,printTimeInput,quantity,batchInputMode:'perPart',wastePct:8,postMinutes:0});
test('mixed order matches aggregate pricing and reconciles allocated cents',()=>{
 const {job,settings}=defaultState();
 const order={...job,designMinutes:30,postMinutes:0};
 const s={...settings,materialCostPerKg:25,kwhRate:.34,machineRatePerHr:2};
 const q=calculateMultipart([part('Base',166.84,'3:01'),part('Body',334.96,'7:25'),part('Wings',170.73,'5:26')],order,s);
 near(q.totalGrams,1345.06*1.08); near(q.totalHours,31+44/60);
 const baseline=calculate({...order,gramsInput:1345.06,printTimeInput:'31:44'},s);
 near(q.totalCost,baseline.totalCost); near(q.customerPays,baseline.customerPays);
 near(q.components.reduce((n,c)=>n+c.allocatedSellingPrice,0),q.customerPays);
 near(q.components.reduce((n,c)=>n+c.allocatedSharedCost,0),q.sharedCost);
});
test('whole batch is not multiplied; rates override defaults',()=>{
 const {job,settings}=defaultState();
 const q=calculateMultipart([{...part('Plate',100,'2:00',3),batchInputMode:'wholeBatch',rates:{machineRatePerHr:4}}],job,settings);
 near(q.totalHours,2); near(q.totalGrams,108); near(q.components[0].machine,8);
});
test('zero direct costs allocate by quantity; invalid components reject',()=>{
 const {job,settings}=defaultState();
 const q=calculateMultipart([part('A',0,'0',1),part('B',0,'0',2)],job,settings);
 near(q.components.reduce((n,c)=>n+c.allocatedSellingPrice,0),q.customerPays);
 assert.throws(()=>calculateMultipart([],job,settings));
 assert.throws(()=>calculateMultipart([part('A',0,'1:60')],job,settings));
});
