import { MotivationalHeader } from "@/components/MotivationalHeader";
import { AttendanceTracker } from "@/components/AttendanceTracker";
import { TaskForm } from "@/components/TaskForm";
import { TaskList } from "@/components/TaskList";
import { Navigation } from "@/components/Navigation";

export default function Home() {
  return (
    <div className="min-h-screen bg-background pb-24 selection:bg-primary/20">
      <MotivationalHeader />
      <Navigation />
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-10">
        <div className="animate-in fade-in slide-in-from-bottom-8 duration-700 delay-150 fill-mode-both">
          <AttendanceTracker />
        </div>

        <div className="bg-card rounded-[2rem] border border-border p-6 sm:p-8 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-300 fill-mode-both subtle-shadow">
          <TaskForm />
          <div className="h-px w-full bg-gradient-to-r from-transparent via-border to-transparent my-8" />
          <TaskList />
        </div>
      </main>
    </div>
  );
}
