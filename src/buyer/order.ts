export interface Product {sku:string; name:string; category:string; stock:number; listPrice:number; contractPrice:number}
export const products:Product[]=[
 {sku:'DR-01',name:'Дрель ударная 750 Вт',category:'Электроинструмент',stock:5,listPrice:1500,contractPrice:1200},
 {sku:'BAT-02',name:'Аккумулятор 18 В / 2 А·ч',category:'Аккумуляторы',stock:2,listPrice:3100,contractPrice:2650},
 {sku:'SKU-0007',name:'Крепёж усиленный М8',category:'Расходные материалы',stock:125,listPrice:550,contractPrice:480},
 {sku:'DISC-03',name:'Диск отрезной 125 мм',category:'Расходные материалы',stock:83,listPrice:140,contractPrice:110},
 {sku:'SET-04',name:'Набор бит, 32 предмета',category:'Оснастка',stock:38,listPrice:950,contractPrice:790},
 {sku:'SAW-05',name:'Пила дисковая 1300 Вт',category:'Электроинструмент',stock:9,listPrice:6900,contractPrice:5600},
];
export interface OrderLine {id:string;sku:string;qty:string;sourceRows:number[];mergeNotice?:string}
export const demoRows:OrderLine[]=[
 {id:'2',sku:'DR-01',qty:'2',sourceRows:[2]},
 {id:'3',sku:'DR-01',qty:'1',sourceRows:[3]},
 {id:'4',sku:'BAT-02',qty:'3',sourceRows:[4]},
 {id:'5',sku:'UNKNOWN',qty:'1',sourceRows:[5]}
]
export const validQty=(qty:string)=>/^\d+$/.test(qty.trim())&&Number.isSafeInteger(Number(qty))&&Number(qty)>0&&Number(qty)<=1000000;
export const normalizeSku=(value:string)=>value.trim().toUpperCase();
export function mergeRows(rows:OrderLine[]):OrderLine[]{
 const result:OrderLine[]=[];
 for(const raw of rows){
  const line={...raw,sku:normalizeSku(raw.sku),sourceRows:[...raw.sourceRows]};
  const prev=result.find(x=>x.sku&&x.sku===line.sku&&validQty(x.qty)&&validQty(line.qty));
  if(prev&&Number(prev.qty)+Number(line.qty)<=1000000){
   prev.qty=String(Number(prev.qty)+Number(line.qty));
   prev.sourceRows.push(...line.sourceRows);prev.mergeNotice='Объединены строки '+prev.sourceRows.join(', ');
  }else result.push(line);
 }
 return result;
}
export function evaluate(lines:OrderLine[],catalog:Product[]=products){
 const counts=new Map<string,number>();
 for(const l of lines){const s=normalizeSku(l.sku);counts.set(s,(counts.get(s)||0)+1)}
 const checked=lines.map(line=>{
  const sku=normalizeSku(line.sku);const p=catalog.find(x=>x.sku===sku);
  const qty=Number(line.qty);const issues:string[]=[];
  if(!p)issues.push(sku?'Неизвестный артикул':'Укажите артикул');
  if(!validQty(line.qty))issues.push('Количество: целое число от 1 до 1 000 000');
  if((counts.get(sku)||0)>1&&sku)issues.push('Дубликат: объедините строки');
  if(p&&validQty(line.qty)&&qty>p.stock)issues.push('Недостаточно: в наличии '+p.stock+' шт.');
  return {...line,sku,product:p,quantity:qty,issues,sum:p&&validQty(line.qty)?p.contractPrice*qty:0};
 });
 return {checked,issues:checked.filter(x=>x.issues.length).length, total:checked.reduce((n,x)=>n+x.sum,0),saving:checked.reduce((n,x)=>n+(x.product&&validQty(x.qty)?(x.product.listPrice-x.product.contractPrice)*x.quantity:0),0),valid:checked.length>0&&checked.every(x=>!x.issues.length)};
}
export type Checked=ReturnType<typeof evaluate>['checked'][number];
export interface Quote {id:string;date:string;lines:{sku:string;name:string;quantity:number;unitPrice:number;total:number}[];total:number}
export function makeQuote(lines:OrderLine[],id:string,date:string,catalog:Product[]=products):Quote{
 const result=evaluate(lines,catalog);if(!result.valid)throw Error('Сначала исправьте ошибки');
 return {id,date,total:result.total,lines:result.checked.map(x=>({sku:x.sku,name:x.product!.name,quantity:x.quantity,unitPrice:x.product!.contractPrice,total:x.sum}))};
}
export function payload(quote:Quote){
 return {mode:'simulation',idempotency_key:quote.id,method:'crm.deal.add',fields:{TITLE:'Демо-заказ '+quote.id,COMPANY_ID:'DEMO-001',CURRENCY_ID:'RUB',OPPORTUNITY:quote.total},productRows:quote.lines.map(l=>({PRODUCT_CODE:l.sku,PRICE:l.unitPrice,QUANTITY:l.quantity}))};
}
