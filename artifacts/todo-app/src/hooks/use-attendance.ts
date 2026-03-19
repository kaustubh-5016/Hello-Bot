import { useQueryClient } from "@tanstack/react-query";
import { 
  useGetAttendance as useOrvalGetAttendance,
  useRecordAttendance as useOrvalRecordAttendance 
} from "@workspace/api-client-react";
import { getTodayFormatted } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

export function useAttendance(date?: string) {
  const queryDate = date || getTodayFormatted();
  return useOrvalGetAttendance({ date: queryDate });
}

export function useRecordAttendance() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useOrvalRecordAttendance({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['/api/attendance'] });
        toast({
          title: "Attendance recorded",
          description: "Great job checking in today!",
        });
      },
      onError: () => {
        toast({
          title: "Failed to record attendance",
          description: "Please try again.",
          variant: "destructive"
        });
      }
    }
  });
}
