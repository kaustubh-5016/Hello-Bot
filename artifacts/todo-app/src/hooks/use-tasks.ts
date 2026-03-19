import { useQueryClient } from "@tanstack/react-query";
import { 
  useGetTasks as useOrvalGetTasks,
  useCreateTask as useOrvalCreateTask,
  useUpdateTask as useOrvalUpdateTask,
  useDeleteTask as useOrvalDeleteTask,
} from "@workspace/api-client-react";
import { getTodayFormatted } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

export function useTasks(date?: string) {
  const queryDate = date || getTodayFormatted();
  return useOrvalGetTasks({ date: queryDate });
}

export function useCreateTask() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useOrvalCreateTask({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });
      },
      onError: (err) => {
        toast({
          title: "Failed to create task",
          description: "Please try again later.",
          variant: "destructive"
        });
      }
    }
  });
}

export function useUpdateTask() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useOrvalUpdateTask({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });
      },
      onError: () => {
        toast({
          title: "Failed to update task",
          variant: "destructive"
        });
      }
    }
  });
}

export function useDeleteTask() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useOrvalDeleteTask({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });
      },
      onError: () => {
        toast({
          title: "Failed to delete task",
          variant: "destructive"
        });
      }
    }
  });
}
