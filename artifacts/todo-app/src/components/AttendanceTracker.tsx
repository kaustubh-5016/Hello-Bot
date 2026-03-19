import { format } from "date-fns";
import { Sun, Moon, CheckCircle2, Clock } from "lucide-react";
import { useAttendance, useRecordAttendance } from "@/hooks/use-attendance";
import { getTodayFormatted, cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";

export function AttendanceTracker() {
  const { data: records = [], isLoading } = useAttendance();
  const { mutate: recordAttendance, isPending } = useRecordAttendance();

  const slot1 = records.find(r => r.slot === 1);
  const slot2 = records.find(r => r.slot === 2);

  const handleCheckIn = (slot: number) => {
    recordAttendance({
      data: {
        slot,
        date: getTodayFormatted(),
        note: `Checked in for slot ${slot}`
      }
    });
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="h-32 bg-card rounded-3xl border border-border animate-pulse" />
        <div className="h-32 bg-card rounded-3xl border border-border animate-pulse" />
      </div>
    );
  }

  const allCheckedIn = slot1 && slot2;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between px-2">
        <h2 className="text-xl font-serif font-semibold text-foreground">Daily Check-ins</h2>
        {allCheckedIn && (
          <span className="text-sm font-medium text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            Complete
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Morning Slot */}
        <div className={cn(
          "relative overflow-hidden rounded-3xl p-6 transition-all duration-300 border subtle-shadow",
          slot1 ? "bg-secondary/40 border-transparent" : "bg-card border-border hover:border-primary/30"
        )}>
          <div className="flex items-start justify-between relative z-10">
            <div className="space-y-1">
              <div className="flex items-center space-x-2 text-primary">
                <Sun className="w-5 h-5" />
                <span className="font-semibold">Morning</span>
              </div>
              {slot1 ? (
                <div className="flex items-center text-muted-foreground text-sm mt-2">
                  <Clock className="w-4 h-4 mr-1.5 opacity-70" />
                  {format(new Date(slot1.checkInTime), "h:mm a")}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground mt-1">Start your day right.</p>
              )}
            </div>
            
            {!slot1 ? (
              <Button 
                onClick={() => handleCheckIn(1)}
                disabled={isPending}
                size="sm"
                className="rounded-full shadow-sm"
              >
                Check In
              </Button>
            ) : (
              <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            )}
          </div>
        </div>

        {/* Evening Slot */}
        <div className={cn(
          "relative overflow-hidden rounded-3xl p-6 transition-all duration-300 border subtle-shadow",
          slot2 ? "bg-secondary/40 border-transparent" : "bg-card border-border hover:border-primary/30"
        )}>
          <div className="flex items-start justify-between relative z-10">
            <div className="space-y-1">
              <div className="flex items-center space-x-2 text-indigo-400">
                <Moon className="w-5 h-5" />
                <span className="font-semibold text-foreground">Evening</span>
              </div>
              {slot2 ? (
                <div className="flex items-center text-muted-foreground text-sm mt-2">
                  <Clock className="w-4 h-4 mr-1.5 opacity-70" />
                  {format(new Date(slot2.checkInTime), "h:mm a")}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground mt-1">Reflect and rest.</p>
              )}
            </div>
            
            {!slot2 ? (
              <Button 
                onClick={() => handleCheckIn(2)}
                disabled={isPending || !slot1}
                variant={!slot1 ? "secondary" : "default"}
                size="sm"
                className="rounded-full shadow-sm"
              >
                {isPending ? "..." : "Check In"}
              </Button>
            ) : (
              <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
