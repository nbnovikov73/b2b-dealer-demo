import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as XLSX from 'xlsx';
import {readOrder,sampleBuffer} from '../src/buyer/excel.ts';
import {evaluate,makeQuote,payload,mergeRows,products,validQty} from '../src/buyer/order.ts';

test('XLSX import merges duplicates, identifies row numbers, blocks bad order',()=>{
 const lines=readOrder(sampleBuffer()); assert.equal(lines.length,3);
 assert.deepEqual(lines[0].sourceRows,[2,3]);assert.equal(lines[0].qty,'3');
 const checked=evaluate(lines);assert.equal(checked.issues,2);assert.equal(checked.valid,false);
 assert.match(checked.checked[1].issues[0],/в наличии 2/);
 assert.deepEqual(checked.checked[2].sourceRows,[5]);
 assert.match(checked.checked[2].issues[0],/Неизвестный/);
 assert.throws(()=>makeQuote(lines,'TEST','2026-12-23'));
});
test('after fixing rows the quote totals 3600 and has deterministic CRM key',()=>{
 const lines=readOrder(sampleBuffer()).filter(l=>l.sku==='DR-01');
 const quote=makeQuote(lines,'TEST','2026-12-23');
 assert.equal(quote.total,3600);assert.equal(quote.lines[0].quantity,3);
 assert.equal(evaluate(lines).saving,900);assert.equal(payload(quote).idempotency_key,'TEST');
 assert.equal(payload(quote).fields.OPPORTUNITY,3600);
});
test('duplicate rows remain invalid until merged; repeat prices and stock are checked',()=>{
 const lines=[{id:'a',sku:'DR-01',qty:'2',sourceRows:[2]},{id:'b',sku:' dr-01 ',qty:'1',sourceRows:[3]}];
 assert.equal(evaluate(lines).valid,false);
 const merged=mergeRows(lines);assert.equal(evaluate(merged).valid,true);
 assert.equal(evaluate(merged,products.map(p=>p.sku==='DR-01'?{...p,stock:1}:p)).valid,false);
 assert.equal(makeQuote(merged,'X','2026',products.map(p=>p.sku==='DR-01'?{...p,contractPrice:1000}:p)).total,3000);
});
test('invalid quantities and absent sheet rejected',()=>{
 for(const q of ['0','-1','1.2','1e3','', '1000001'])assert.equal(validQty(q),false);
 const book=XLSX.utils.book_new();XLSX.utils.book_append_sheet(book,XLSX.utils.aoa_to_sheet([['x']]),'Wrong');
 assert.throws(()=>readOrder(XLSX.write(book,{type:'array',bookType:'xlsx'})));
});
