import { useGetMotivation as useOrvalGetMotivation } from "@workspace/api-client-react";

export function useMotivation() {
  return useOrvalGetMotivation({
    query: {
      staleTime: 1000 * 60 * 60 * 12, // Cache for 12 hours
      retry: 2,
    }
  });
}
