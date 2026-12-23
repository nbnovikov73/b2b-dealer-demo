import * as XLSX from 'xlsx';
import {mergeRows, demoRows, type OrderLine} from './order.ts';
export function readOrder(buffer:ArrayBuffer):OrderLine[]{
 const book=XLSX.read(buffer,{type:'array',sheetRows:1002});
 const sheet=book.Sheets['Заказ'];if(!sheet)throw Error('Отсутствует лист «Заказ». Скачайте пример.');
 const range=XLSX.utils.decode_range(sheet['!ref']||'A1:A1');
 if(range.e.r>1000||sheet['!fullref']&&XLSX.utils.decode_range(sheet['!fullref']).e.r>1000)throw Error('Максимум 1000 строк.');
 const heads=XLSX.utils.sheet_to_json<unknown[]>(sheet,{header:1,range:0,defval:'',blankrows:true,raw:true});
 const labels=(heads[0]||[]).map(x=>String(x).trim().toLowerCase());
 const a=labels.indexOf('артикул'),q=labels.indexOf('количество');
 if(a<0||q<0)throw Error('Нужны столбцы «Артикул» и «Количество» в первой строке.');
 const lines=heads.slice(1).flatMap((r,i)=>{
  const sku=String(r[a]??'').trim(),qty=String(r[q]??'').trim();
  if(!sku&&!qty)return [];
  return [{id:'row-'+(i+2),sku,qty,sourceRows:[i+2]}];
 });
 if(!lines.length)throw Error('Файл не содержит позиций.');
 return mergeRows(lines);
}
export function exampleWorkbook(){
 const sheet=XLSX.utils.aoa_to_sheet([['Артикул','Количество'],...demoRows.map(x=>[x.sku,Number(x.qty)])]);
 sheet['!cols']=[{wch:22},{wch:18}];
 const book=XLSX.utils.book_new();XLSX.utils.book_append_sheet(book,sheet,'Заказ');return book;
}
export function sampleBuffer():ArrayBuffer{return XLSX.write(exampleWorkbook(),{type:"array",bookType:"xlsx"});}
export function downloadExample(){XLSX.writeFile(exampleWorkbook(),'пример-заказа.xlsx');}
