import type {DeviceKind} from './ProductCard';

export function deviceKind(category?: string | null): DeviceKind {
  const value = (category ?? '').toLowerCase();
  return value.includes('laptop') || value.includes('noutbuk') || value.includes('ноутбук') ? 'laptop' : 'phone';
}

