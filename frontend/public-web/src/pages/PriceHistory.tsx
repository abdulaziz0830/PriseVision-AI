import { useId, useState } from 'react';
import { useLocaleTag, useMoney } from '@/i18n/useT';
import type {Product} from '@/services/api';
import './PriceHistory.scss';

const words = {
  uz: ['Kunlik eng past narx', 'Joriy narx', 'Minimum', 'Mediana', 'kun', 'Tarix hali mavjud emas', 'Davr boşidan'],
  ru: ['Минимальная цена за день','Текущая цена','Минимум','Медиана','дн.','История пока недоступна','С начала периода'],
  en: ['Daily lowest price','Current price','Minimum','Median','days','No history yet','Since period start'],
};

export function PriceHistory({product}:{product:Product}) {
  const [days,setDays]=useState(30);
  const [focus,setFocus]=useState<number|null>(null);
  const money=useMoney(), tag=useLocaleTag(), id=useId();
  const t=words[tag.startsWith('ru')?'ru':tag.startsWith('en')?'en':'uz'];
  const history=product.price_history ?? [];
  const end=Date.parse(history.at(-1)?.recorded_at ?? '');
  const rows=history.filter(r=>Date.parse(r.recorded_at)>end-days*86400000);
  if(!rows.length)return <p>{t[5]}</p>;
  const prices=rows.map(r=>r.price).sort((a,b)=>a-b);
  const low=prices[0]!, high=prices.at(-1)!, median=(prices[Math.floor((prices.length-1)/2)]!+prices[Math.floor(prices.length/2)]!)/2;
  const pad=Math.max((high-low)*.16,high*.002,1);
  const start=Date.parse(rows[0]!.recorded_at);
  const x=(i:number)=>100+((Date.parse(rows[i]!.recorded_at)-start)/(end-start||1))*660;
  const y=(v:number)=>185-(v-low+pad)/(high-low+2*pad)*160;
  const selected=Math.min(focus??rows.length-1,rows.length-1);
  const row=rows[selected]!;
  const date=(i:number)=>new Date(rows[i]!.recorded_at).toLocaleDateString(tag,{month:'short',day:'numeric',timeZone:'UTC'});
  const points=rows.map((r,i)=>[x(i),y(r.price)].join(',')).join(' ');
  const change=rows.at(-1)!.price-rows[0]!.price;
  return <section className="price-history"><header><strong>{t[0]}</strong><div>{[7,14,30].map(n=><button key={n} aria-pressed={days===n} onClick={()=>{setDays(n);setFocus(null);}}>{n} {t[4]}</button>)}</div></header>
  <div className="history-metrics">{[[t[1],money(product.best_price)],[t[2],money(low)],[t[3],money(median)]].map(([label,value])=><div key={label}><small>{label}</small><b>{value}</b></div>)}</div>
  <div className="history-plot"><svg viewBox="0 0 790 219" role="img" aria-label={t[0]} onPointerMove={e=>{const box=e.currentTarget.getBoundingClientRect();const pos=(e.clientX-box.left)/box.width*790;setFocus(rows.reduce((best,_,i)=>Math.abs(x(i)-pos)<Math.abs(x(best)-pos)?i:best,0));}}>
  <defs><linearGradient id={id} x2="0" y2="1"><stop stopColor="#25ad82" stopOpacity=".25"/><stop offset="1" stopColor="#25ad82" stopOpacity=".02"/></linearGradient></defs>
  {[0,.25,.5,.75,1].map(f=>{const val=low-pad+f*(high-low+pad*2);return <g key={f}><line x1="100" x2="760" y1={y(val)} y2={y(val)} stroke="#dce6e1" strokeDasharray="3 5"/><text x="89" y={y(val)+4} textAnchor="end">{Math.round(val).toLocaleString(tag)}</text></g>;})}
  <polygon points={x(0)+',185 '+points+' '+x(rows.length-1)+',185'} fill={'url(#'+id+')'}/><polyline points={points} fill="none" stroke="#08794f" strokeWidth="3"/><line x1={x(selected)} x2={x(selected)} y1="20" y2="185" stroke="#6c9f89" strokeDasharray="3 3"/><circle cx={x(selected)} cy={y(row.price)} r="5" fill="#08794f" stroke="white" strokeWidth="2"/>
  {[...new Set([0,Math.floor(rows.length/2),rows.length-1])].map(i=><text key={i} x={x(i)} y="211" textAnchor="middle">{date(i)}</text>)}</svg></div>
  <footer><output>{date(selected)} · <b>{money(row.price)}</b></output><span>{t[6]} · {change>0?'+':''}{money(change)}</span></footer>
  <input type="range" aria-label={t[0]} min="0" max={rows.length-1} value={selected} onChange={e=>setFocus(Number(e.target.value))}/></section>;
}
