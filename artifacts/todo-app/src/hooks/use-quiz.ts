import { useQueryClient } from "@tanstack/react-query";
import {
  useGetQuizQuestions,
  useGenerateQuiz,
  useSubmitQuizAttempt,
  getGetQuizQuestionsQueryKey,
  getGetRoadmapQueryKey,
} from "@workspace/api-client-react";

export function useQuizQuestions(roadmapId: number) {
  return useGetQuizQuestions(roadmapId, { query: { queryKey: getGetQuizQuestionsQueryKey(roadmapId), enabled: !!roadmapId } });
}

export function useGenerateQuizQuestions() {
  const queryClient = useQueryClient();
  return useGenerateQuiz({
    mutation: {
      onSuccess: (data, variables) => {
        queryClient.invalidateQueries({ queryKey: getGetQuizQuestionsQueryKey(variables.id) });
      },
    },
  });
}

export function useSubmitAttempt() {
  const queryClient = useQueryClient();
  return useSubmitQuizAttempt({
    mutation: {
      onSuccess: (data, variables) => {
        // Invalidate roadmap detail to refresh the attempt history
        queryClient.invalidateQueries({ queryKey: getGetRoadmapQueryKey(variables.id) });
      },
    },
  });
}
