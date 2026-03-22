import { useGetMotivation as useOrvalGetMotivation, getGetMotivationQueryKey } from "@workspace/api-client-react";

export function useMotivation() {
  return useOrvalGetMotivation({
    query: {
      queryKey: getGetMotivationQueryKey(),
      staleTime: 1000 * 60 * 60 * 12,
      retry: 2,
    }
  });
}
