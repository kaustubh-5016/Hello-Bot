import { useQueryClient } from "@tanstack/react-query";
import {
  useGetRoadmaps,
  useGetRoadmap,
  useCreateRoadmap,
  useDeleteRoadmap,
  useGenerateRoadmap,
  useUpdateRoadmapStep,
  getGetRoadmapsQueryKey,
  getGetRoadmapQueryKey,
} from "@workspace/api-client-react";

// Wrapper hooks to automatically handle cache invalidation

export function useRoadmapsList() {
  return useGetRoadmaps();
}

export function useRoadmapDetail(id: number) {
  return useGetRoadmap(id, { query: { queryKey: getGetRoadmapQueryKey(id), enabled: !!id } });
}

export function useCreateNewRoadmap() {
  const queryClient = useQueryClient();
  return useCreateRoadmap({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetRoadmapsQueryKey() });
      },
    },
  });
}

export function useRemoveRoadmap() {
  const queryClient = useQueryClient();
  return useDeleteRoadmap({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetRoadmapsQueryKey() });
      },
    },
  });
}

export function useGenerateRoadmapSteps() {
  const queryClient = useQueryClient();
  return useGenerateRoadmap({
    mutation: {
      onSuccess: (data, variables) => {
        queryClient.invalidateQueries({ queryKey: getGetRoadmapQueryKey(variables.id) });
        queryClient.invalidateQueries({ queryKey: getGetRoadmapsQueryKey() });
      },
    },
  });
}

export function useUpdateStep() {
  const queryClient = useQueryClient();
  return useUpdateRoadmapStep({
    mutation: {
      onSuccess: (data, variables) => {
        queryClient.invalidateQueries({ queryKey: getGetRoadmapQueryKey(variables.id) });
      },
    },
  });
}
