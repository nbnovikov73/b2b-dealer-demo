import {useRef,useState} from 'react';
import {Package, FileSpreadsheet, History, LayoutGrid, ChevronRight, Download, UploadCloud, Plus, Trash2, AlertCircle, CheckCircle2, ArrowRight, FileText, Send, Code2, Building2, LogOut, ShieldCheck, Boxes} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Card} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {products, mergeRows, evaluate, makeQuote, payload, type OrderLine, type Quote} from './order';
import {readOrder,downloadExample, sampleBuffer} from './excel';
import './buyer.css';

const fmt=(n:number)=>new Intl.NumberFormat('ru-RU',{style:'currency',currency:'RUB',maximumFractionDigits:0}).format(n);
const initial=()=>readOrder(sampleBuffer());
function historyRead():Quote[]{try{return JSON.parse(sessionStorage.getItem('dealer-demo-history')||'[]')}catch{return []}}
export default function Buyer(){
 const [view,setView]=useState<'order'|'catalog'|'history'>('order');
 const [lines,setLines]=useState<OrderLine[]>([]);
 const [filename,setFilename]=useState('');
 const [error,setError]=useState('');
 const [quote,setQuote]=useState<Quote|null>(null);
 const [history,setHistory]=useState<Quote[]>(historyRead);
 const [logged,setLogged]=useState(true);
 const [showPayload,setShowPayload]=useState(false);
 const sentRef=useRef(new Set(history.map(h=>h.id)));
 const input=useRef<HTMLInputElement>(null);
 const result=evaluate(lines);
 const change=(next:OrderLine[])=>{setLines(next);setQuote(null);setShowPayload(false);setError('')};
 const setField=(id:string,key:'sku'|'qty',val:string)=>change(lines.map(x=>x.id===id?{...x,[key]:val}:x));
 const load=async(file?:File)=>{
  if(!file)return;setError('');
  if(file.size>5*1024*1024){setError('Файл больше 5 МБ.');return}
  try{const next=readOrder(await file.arrayBuffer());change(next);setFilename(file.name);setView('order')}catch(e){setError(e instanceof Error?e.message:'Не удалось прочитать файл')}
 };
 const make=()=>{if(!result.valid)return;const id='КП-'+Date.now().toString(36).toUpperCase();setQuote(makeQuote(lines,id,new Date().toISOString()));};
 const submit=()=>{if(!quote||sentRef.current.has(quote.id))return;sentRef.current.add(quote.id);const next=[quote,...history];setHistory(next);sessionStorage.setItem('dealer-demo-history',JSON.stringify(next));};
 const repeat=(q:Quote)=>{change(q.lines.map((x,i)=>({id:'repeat-'+i,sku:x.sku,qty:String(x.quantity),sourceRows:[]})));setFilename('Повтор '+q.id);setView('order')};
 const add=(sku='')=>{change([...lines,{id:crypto.randomUUID(),sku,qty:'1',sourceRows:[]}]);setView('order')};
 if(!logged)return <main className="dealer-login"><div className="dealer-logo"><Boxes/> ПРОМТОРГ <span>B2B</span></div><Card className="dealer-login-card"><Badge>Демонстрация</Badge><h1>Вход для дилеров</h1><p>Учебная имитация входа по приглашению. Настоящей авторизации и внешнего сервера нет.</p><Button onClick={()=>setLogged(true)}>Войти как ООО «Партнёр» <ArrowRight size={16}/></Button></Card></main>;
 return <div className="dealer">
 <aside className="dealer-side"><div className="dealer-logo"><Boxes size={27}/> ПРОМТОРГ<span>B2B</span></div><p className="side-label">КАБИНЕТ ПОКУПАТЕЛЯ</p>
 <nav>{([{id:'order',label:'Новый заказ',Icon:FileSpreadsheet},{id:'catalog',label:'Каталог товаров',Icon:LayoutGrid},{id:'history',label:'История заказов',Icon:History}] as const).map(({id,label,Icon})=><button key={id} className={view===id?'active':''} onClick={()=>setView(id)}><Icon size={19}/>{label}{id==='history'&&history.length>0&&<small>{history.length}</small>}</button>)}</nav>
 <div className="side-bottom"><div className="side-demo"><ShieldCheck size={20}/><div><strong>Демо-режим</strong><span>Все данные вымышленные</span></div></div><button onClick={()=>setLogged(false)}><LogOut size={17}/> Выйти</button></div></aside>
 <main className="dealer-main"><header className="dealer-top"><div className="crumb">Кабинет <ChevronRight size={15}/> {view==='order'?'Новый заказ':view==='catalog'?'Каталог':'История'}</div><div className="account"><div className="account-icon"><Building2 size={20}/></div><div><b>ООО «Партнёр»</b><small>Договор DEMO-001</small></div></div></header>
 <div className="dealer-content"><div className="demo-ribbon"><ShieldCheck size={16}/> Демонстрационный проект · локальные данные · без реальной передачи в CRM</div>
 {view==='order'&&<>
 <section className="dealer-heading"><div><h1>Новый заказ</h1><p>Загрузите спецификацию, проверьте остатки и сформируйте предложение.</p></div><Badge className="warehouse"><Package size={14}/> Склад: Центральный</Badge></section>
 <div className="steps"><div className="step current"><b>1</b> Загрузка</div><span/><div className={'step '+(lines.length?'current':'')}><b>2</b> Проверка</div><span/><div className={'step '+(quote?'current':'')}><b>3</b> КП и заказ</div></div>
 <Card className="upload-card"><div className="upload-area" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();void load(e.dataTransfer.files[0])}}><div className="upload-icon"><UploadCloud size={31}/></div><div><h3>{filename||'Загрузите заказ из Excel'}</h3><p>Лист «Заказ», столбцы «Артикул» и «Количество» · до 5 МБ</p></div><input aria-label="Файл Excel" ref={input} type="file" accept=".xlsx,.xls" hidden onChange={e=>{void load(e.target.files?.[0]);e.target.value=''}}/><Button onClick={()=>input.current?.click()}><UploadCloud size={17}/> Выбрать файл</Button></div><div className="upload-actions"><Button variant="ghost" onClick={downloadExample}><Download size={16}/> Скачать пример XLSX</Button><Button variant="outline" onClick={()=>{change(initial());setFilename('Демонстрационный пример.xlsx')}}><FileSpreadsheet size={16}/> Загрузить пример Excel</Button></div></Card>
 {error&&<div role="alert" className="error-banner"><AlertCircle size={18}/>{error}</div>}
 {lines.length>0&&<div className="stats"><Card><span>Позиций в заказе</span><strong>{lines.length}</strong></Card><Card><span>Готово к заказу</span><strong className="good">{lines.length-result.issues}</strong></Card><Card><span>Требуют проверки</span><strong className={result.issues?'bad':'good'}>{result.issues}</strong></Card><Card><span>Персональные цены</span><strong>{fmt(result.total)}</strong><small>{result.issues?'Предварительная сумма':'Расчётная сумма'}</small></Card></div>}
 <Card className="order-card"><div className="card-head"><div><h2>Позиции заказа</h2><p>Проверьте строки и исправьте количество перед отправкой.</p></div><div><Button variant="outline" onClick={()=>change(mergeRows(lines))}>Объединить дубли</Button> <Button variant="outline" onClick={()=>add()}><Plus size={16}/> Добавить</Button></div></div>
 {result.issues>0&&<div className="warn"><AlertCircle size={18}/><div><b>Нужно исправить {result.issues} поз.</b> КП будет доступно после устранения ошибок.</div></div>}
 {lines.length===0?<div className="empty"><FileSpreadsheet size={32}/><h3>Пока нет позиций</h3><p>Загрузите пример или выберите товары в каталоге.</p><Button variant="outline" onClick={()=>setView('catalog')}>Перейти в каталог</Button></div>:<div className="table-wrap"><table><thead><tr><th>Артикул / строка</th><th>Наименование</th><th>В наличии</th><th>Количество</th><th>Ваша цена</th><th>Сумма</th><th>Статус</th><th/></tr></thead><tbody>{result.checked.map(x=><tr key={x.id} className={x.issues.length?'row-error':''}><td><input aria-label={'Артикул '+x.id} className="sku-input" value={x.sku} onChange={e=>setField(x.id,'sku',e.target.value)} />{x.sourceRows.length>0&&<small>Стр. {x.sourceRows.join(', ')}</small>}</td><td><b>{x.product?.name||'—'}</b>{x.mergeNotice&&<small className="good">{x.mergeNotice}</small>}</td><td>{x.product?x.product.stock+' шт.':'—'}</td><td><input aria-label={'Количество '+x.sku} type="number" min="1" max="1000000" className="qty-input" value={x.qty} onChange={e=>setField(x.id,'qty',e.target.value)}/>{x.product&&x.quantity>x.product.stock&&x.product.stock>0&&<button className="text-btn" onClick={()=>setField(x.id,'qty',String(x.product!.stock))}>Взять {x.product.stock}</button>}</td><td>{x.product?<><b>{fmt(x.product.contractPrice)}</b><small className="cross">{fmt(x.product.listPrice)}</small></>:'—'}</td><td><b>{x.product?fmt(x.sum):'—'}</b></td><td>{x.issues.length?<div className="status-bad">{x.issues.map(i=><div key={i}>{i}</div>)}</div>:<div className="status-good"><CheckCircle2 size={15}/> ОК</div>}</td><td><button className="remove" aria-label={'Удалить '+x.sku} onClick={()=>change(lines.filter(l=>l.id!==x.id))}><Trash2 size={17}/></button></td></tr>)}</tbody></table></div>}
 </Card>
 <div className="summary"><div><span>Экономия по договору</span><b className="good">{fmt(result.saving)}</b></div><div><span>Итого {result.issues?'предварительно':''}</span><strong>{fmt(result.total)}</strong></div><Button disabled={!result.valid||!!quote} onClick={make}>Сформировать КП <ArrowRight size={18}/></Button></div>
 {quote&&<Card className="quote-card"><div className="card-head"><div><h2><FileText size={20}/> {quote.id}</h2><p>Коммерческое предложение готово · {fmt(quote.total)}</p></div><Badge className="status-good">{sentRef.current.has(quote.id)?'Демо-заказ принят':'Готово к отправке'}</Badge></div><div className="quote-actions"><Button variant="outline" onClick={()=>window.print()}><Download size={17}/> Печать / PDF</Button><Button variant="outline" onClick={()=>setShowPayload(!showPayload)}><Code2 size={17}/> JSON для CRM</Button><Button disabled={sentRef.current.has(quote.id)} onClick={submit}><Send size={17}/>{sentRef.current.has(quote.id)?'Отправлено в демо-CRM':'Подтвердить демо-заказ'}</Button></div>{sentRef.current.has(quote.id)&&<div className="success"><CheckCircle2 size={18}/> Создана одна запись в журнале. Реального вызова Битрикс24 не было.</div>}{showPayload&&<pre>{JSON.stringify(payload(quote),null,2)}</pre>}</Card>}
 </>}
 {view==='catalog'&&<><section className="dealer-heading"><div><h1>Каталог товаров</h1><p>Договорные цены и текущие остатки учебного склада.</p></div></section><div className="catalog-grid">{products.map(p=><Card key={p.sku} className="product-card"><div className="product-icon"><Package size={30}/></div><Badge variant="outline">{p.category}</Badge><h3>{p.name}</h3><small>Артикул: {p.sku}</small><div className="product-price"><strong>{fmt(p.contractPrice)}</strong><span className="cross">{fmt(p.listPrice)}</span></div><span className="good">В наличии {p.stock} шт.</span><Button onClick={()=>add(p.sku)}><Plus size={17}/> В заказ</Button></Card>)}</div></>}
 {view==='history'&&<><section className="dealer-heading"><div><h1>История заказов</h1><p>Демонстрационные подтверждения из этой сессии браузера.</p></div></section><Card className="order-card">{history.length===0?<div className="empty"><History size={32}/><h3>История пуста</h3><Button variant="outline" onClick={()=>setView('order')}>Новый заказ</Button></div>:<div className="table-wrap"><table><thead><tr><th>Номер</th><th>Дата</th><th>Позиций</th><th>Сумма</th><th>Статус</th><th/></tr></thead><tbody>{history.map(q=><tr key={q.id}><td><b>{q.id}</b></td><td>{new Date(q.date).toLocaleDateString('ru-RU')}</td><td>{q.lines.length}</td><td>{fmt(q.total)}</td><td className="good">Демо-заказ принят</td><td><Button variant="outline" onClick={()=>repeat(q)}>Повторить</Button></td></tr>)}</tbody></table></div>}</Card></>}
 <footer>ПРОМТОРГ · Учебный B2B-портал / 2026 <span>Данные Excel обрабатываются в браузере.</span></footer></div></main>
 {quote&&<article className="quote-print"><h1>Коммерческое предложение {quote.id}</h1><p>ПРОМТОРГ · демонстрационный проект</p><p>ООО «Партнёр» / Договор DEMO-001 / {new Date(quote.date).toLocaleDateString('ru-RU')}</p><table><thead><tr><th>Артикул</th><th>Товар</th><th>Кол-во</th><th>Цена</th><th>Итого</th></tr></thead><tbody>{quote.lines.map(l=><tr key={l.sku}><td>{l.sku}</td><td>{l.name}</td><td>{l.quantity}</td><td>{fmt(l.unitPrice)}</td><td>{fmt(l.total)}</td></tr>)}</tbody></table><h2>Итого: {fmt(quote.total)}</h2><p>Вымышленные данные. Не является офертой.</p></article>}
 </div>;
}
