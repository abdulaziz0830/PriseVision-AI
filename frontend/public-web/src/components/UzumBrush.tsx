import { useQuery } from '@tanstack/react-query';
import { ArrowUpRight } from 'lucide-react';
import { useLocaleTag, useMoney } from '@/i18n/useT';
import { browserDemo } from '@/services/api';

const publicHost = 'https://narxradar-uzum-narxlari.realdune1024.chatgpt.site';
const base = !browserDemo || location.origin === publicHost ? '' : publicHost;
const labels = {
  uz: ['Elektr tiş çötkasi', 'Şaxsiy parvariş', 'Narx tasdiqlanmagan', 'Oq va qora', 'Tavsiya etilgan'],
  ru: ['Электрическая зубная щётка', 'Личная гигиена', 'Цена не подтверждена', 'Белая и чёрная', 'Рекомендуемые'],
  en: ['Electric toothbrush', 'Personal care', 'Price unconfirmed', 'White and black', 'Featured'],
} as const;
export function useBrush() {
  const tag = useLocaleTag();
  const text = labels[tag.startsWith('ru') ? 'ru' : tag.startsWith('en') ? 'en' : 'uz'];
  const { data } = useQuery({
    queryKey: ['uzum-brush-price', base],
    queryFn: async () => {
      const res = await fetch(base + '/api/uzum/TISHOTKA2026');
      if (!res.ok) return null;
      const report = await res.json();
      if (report.error || !report.checked) return null;
      const values = [report.variants?.oq?.[0]?.price, report.variants?.qora?.[0]?.price];
      return values.every(v => Number.isSafeInteger(v) && v > 0) ? Math.min(...values) : null;
    },
    retry: false, refetchInterval: 60000,
  });
  return { text, price: data ?? null };
}
export function UzumBrush({text,price}: ReturnType<typeof useBrush>) {
  const money = useMoney();
  const href=base+'/uzum';
  return <article className="nr-product-card">
    <a href={href} className="nr-product-card__visual" aria-label={text[0]} style={{background:'#e8f5ef'}}>
      <svg viewBox="0 0 160 132" width="144" height="115" aria-hidden="true">
        {[{x:49,y:0,body:'#fcfffe',edge:'#849a91'},{x:89,y:6,body:'#34443e',edge:'#24312b'}].map(c=><g key={c.x} transform={`translate(${c.x} ${c.y}) rotate(8 10 65)`} stroke={c.edge} strokeWidth="2">
          <rect x="5" y="43" width="17" height="79" rx="8" fill={c.body}/><path d="M11 43V21h6v22" fill={c.body}/>
          <rect x="8" y="4" width="11" height="22" rx="5" fill={c.body}/><path d="M8 8h10m-10 5h10m-10 5h10" stroke="#6eaa99"/><circle cx="13.5" cy="62" r="2.5" fill="#76b39c"/>
        </g>)}
      </svg>
    </a>
    <div className="nr-product-card__body"><span className="nr-product-category">{text[1]} · Uzum Market</span>
    <h3><a href={href}>{text[0]}</a></h3><div className="nr-price-line"><strong>{price === null ? text[2] : money(price)}</strong></div>
    <div className="nr-product-card__foot"><span>{text[3]} · TISHOTKA2026</span><a href={href} aria-label={text[0]}><ArrowUpRight size={17}/></a></div></div>
  </article>;
}
