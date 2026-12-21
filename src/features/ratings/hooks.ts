import { useQuery } from '@tanstack/react-query';
import { getRatings } from './api';

export const RATINGS_QUERY_KEY = ['ratings'] as const;

export function useRatingsQuery() {
  return useQuery({
    queryKey: RATINGS_QUERY_KEY,
    queryFn: () => getRatings(),
  });
}
