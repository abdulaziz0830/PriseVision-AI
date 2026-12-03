import { useEffect, useId, useMemo, useState, type ReactElement } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownRight, ArrowUpRight, Heart } from 'lucide-react';
import './ProductCard.scss';

const localPhotos = import.meta.glob<string>('../../assets/models/*.webp',{eager:true,import:'default'});
const photos = import.meta.glob('/public/products/*.{jpg,png,webp}');
export type DeviceKind = 'phone' | 'laptop';

// Frame the complete device in each licensed catalog photograph.
const cardFrames: Record<string, { w: number; h: number; box: string; outline: string }> = {
  'apple-iphone-14-plus': { w: 270, h: 480, box: '73 33 102 200', outline: 'M75 48 Q75 39 86 39 L160 38 Q173 38 171 52 L163 210 Q161 226 152 226 L91 227 Q85 227 84 215 Z' },
  'apple-iphone-15-128gb': { w: 375, h: 500, box: '214 104 147 300', outline: 'M220 138 Q221 114 239 114 L337 113 Q356 113 356 137 L356 365 Q356 390 337 390 L240 390 Q220 390 220 366 Z' },
  'google-pixel-8': { w: 377, h: 500, box: '60 38 173 329', outline: 'M64 62 Q63 46 79 46 L202 47 Q217 47 218 65 L227 317 Q227 335 214 338 L122 359 Q106 362 103 345 Z' },
  'samsung-galaxy-a55': { w: 374, h: 500, box: '56 40 231 423', outline: 'M62 71 Q61 49 80 49 L262 50 Q282 50 280 75 L262 431 Q261 452 244 452 L100 452 Q82 451 80 428 Z' },
  'samsung-galaxy-s24-256gb': { w: 269, h: 500, box: '25 23 220 455', outline: 'M29 54 Q29 31 51 31 L217 31 Q240 32 240 55 L240 446 Q240 468 218 468 L53 468 Q29 468 29 446 Z' },
  'macbook-air-m2': { w: 480, h: 480, box: '0 9 475 468', outline: 'M129 17 L464 36 L433 283 L406 463 Q404 473 392 471 L7 393 Q1 391 6 379 L119 238 Z' },
};

/** Generic device illustration, shown while a product has no photo. */
function DeviceArt({ kind }: { kind: DeviceKind }): ReactElement {
  if (kind === 'laptop') {
    return (
      <svg className="nr-art nr-art--laptop" viewBox="0 0 160 110" aria-hidden="true">
        <defs>
          <linearGradient id="nrArtScreenL" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#d5f0df" />
            <stop offset="100%" stopColor="#7fc99d" />
          </linearGradient>
        </defs>
        <rect x="22" y="8" width="116" height="74" rx="7" fill="#1f3a2d" />
        <rect x="27" y="13" width="106" height="64" rx="3" fill="url(#nrArtScreenL)" />
        <path d="M27 60 C50 48 66 66 90 54 S120 50 133 44 L133 77 L27 77Z" fill="#ffffff" opacity=".35" />
        <path d="M8 88 H152 L144 98 Q143 101 139 101 H21 Q17 101 16 98Z" fill="#cfe0d5" />
        <rect x="64" y="88" width="32" height="4" rx="2" fill="#a9c2b2" />
      </svg>
    );
  }
  return (
    <svg className="nr-art nr-art--phone" viewBox="0 0 100 130" aria-hidden="true">
      <defs>
        <linearGradient id="nrArtScreenP" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#d5f0df" />
          <stop offset="100%" stopColor="#7fc99d" />
        </linearGradient>
      </defs>
      <rect x="22" y="6" width="56" height="118" rx="11" fill="#1f3a2d" />
      <rect x="26" y="11" width="48" height="108" rx="8" fill="url(#nrArtScreenP)" />
      <path d="M26 88 C40 76 52 94 74 82 L74 111 Q74 119 66 119 H34 Q26 119 26 111Z" fill="#ffffff" opacity=".35" />
      <rect x="40" y="14" width="20" height="5" rx="2.5" fill="#1f3a2d" />
    </svg>
  );
}

interface ProductImageProps {
  slug?: string;
  imageUrl?: string;
  alt: string;
  kind: DeviceKind;
  size?: 'card' | 'large';
}

/**
 * Tries, in order: the product's image_url, then /products/<slug>.jpg|png|webp
 * (files placed in frontend/public-web/public/products), then a generic illustration.
 */
export function ProductImage({ slug, imageUrl, alt, kind, size = 'card' }: ProductImageProps): ReactElement {
  const clipId = useId();
  const local = slug ? localPhotos[`../../assets/models/${slug}.webp`] : undefined;
  const frame = slug ? cardFrames[slug] : undefined;
  const candidates = useMemo(() => {
    const list: string[] = [];
    if (size === 'card' && frame && local) list.push(local);
    if (imageUrl && !list.includes(imageUrl)) list.push(imageUrl);
    if (size === 'large' && local && !list.includes(local)) list.push(local);
    if (slug) for (const ext of ['jpg', 'png', 'webp']) {
      const path = `/products/${slug}.${ext}`;
      if ('/public' + path in photos) list.push(path);
    }
    return list;
  }, [imageUrl, slug, size, frame, local]);
  const [index, setIndex] = useState(0);
  useEffect(() => {
    setIndex(0);
  }, [candidates]);
  const current = candidates[index];
  if (current && current === local && frame && size === 'card') {
    return (
      <svg className="nr-card-cutout" viewBox={frame.box} role="img" aria-label={alt}>
        <defs><clipPath id={clipId}><path d={frame.outline} /></clipPath></defs>
        <image href={current} width={frame.w} height={frame.h} clipPath={`url(#${clipId})`}
          onError={() => setIndex(value => value + 1)} />
      </svg>
    );
  }
  if (!current) {
    return (
      <div className={`nr-product-illustration${size === 'large' ? ' nr-product-illustration--large' : ''}`}>
        <DeviceArt kind={kind} />
      </div>
    );
  }
  return (
    <img
      className="nr-product-img"
      src={current}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => { setIndex((value) => value + 1); }}
    />
  );
}

export interface ProductCardProps {
  to: string;
  name: string;
  slug?: string;
  imageUrl?: string;
  kind: DeviceKind;
  category: string;
  badge?: string;
  price: string;
  discount?: number;
  foot: string;
  saved: boolean;
  onToggleSave: () => void;
  saveLabel: string;
  viewLabel: string;
}

export function ProductCard(props: ProductCardProps): ReactElement {
  const { to, name, slug, imageUrl, kind, category, badge, price, discount, foot, saved, onToggleSave, saveLabel, viewLabel } = props;
  return (
    <article className="nr-product-card">
      <div className={'nr-product-card__visual '+kind}>
        {badge && <span className="nr-product-tag">{badge}</span>}
        <button type="button" className={`nr-favorite ${saved ? 'is-saved' : ''}`} aria-pressed={saved} aria-label={saveLabel} onClick={onToggleSave}>
          <Heart size={18} fill={saved ? 'currentColor' : 'none'} />
        </button>
        <ProductImage slug={slug} imageUrl={imageUrl} alt={name} kind={kind} />
      </div>
      <div className="nr-product-card__body">
        <span className="nr-product-category">{category}</span>
        <h3>
          <Link to={to}>{name}</Link>
        </h3>
        <div className="nr-price-line">
          <strong>{price}</strong>
          {discount !== undefined && discount > 0 && (
            <span>
              <ArrowDownRight size={14} /> {discount}%
            </span>
          )}
        </div>
        <div className="nr-product-card__foot">
          <span>{foot}</span>
          <Link to={to} aria-label={viewLabel}>
            <ArrowUpRight size={17} />
          </Link>
        </div>
      </div>
    </article>
  );
}
