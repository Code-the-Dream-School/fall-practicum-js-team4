import { useQuery } from '@tanstack/react-query';
import { getAnalytics } from '../../../services/analyticsApi';

export function useAnalytics() {
  return useQuery({
    queryKey: ['analytics'],
    queryFn: getAnalytics,
    staleTime: 60 * 1000,
  });
}
