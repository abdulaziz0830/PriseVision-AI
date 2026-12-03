import { useQuery } from '@tanstack/react-query';
import { currentProfile, api, type Product } from '@/services/api';

export function useProducts() {
  const result = useQuery({
    queryKey: ['products'],
    queryFn: async () => (await api.get<Product[]>('/products')).data,
  });
  return { items: result.data ?? [], loading: result.isLoading, failed: result.isError };
}

export function useFavorites() {
  const token = currentProfile();
  const key = ['favorites', token];
  const result = useQuery({
    queryKey: key,
    enabled: Boolean(token),
    retry: false,
    queryFn: async () => (await api.get<Product[]>('/favorites')).data,
  });
  return { key, items: result.data ?? [], loading: result.isLoading, failed: result.isError };
}
