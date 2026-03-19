import { AnimatePresence } from "framer-motion";
import { ListTodo } from "lucide-react";
import { useTasks } from "@/hooks/use-tasks";
import { TaskItem } from "./TaskItem";

export function TaskList() {
  const { data: tasks = [], isLoading } = useTasks();

  if (isLoading) {
    return (
      <div className="space-y-3 mt-8">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-16 bg-secondary/40 rounded-2xl animate-pulse" />
        ))}
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="py-16 text-center flex flex-col items-center justify-center opacity-60">
        <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center mb-4">
          <ListTodo className="w-8 h-8 text-muted-foreground" />
        </div>
        <p className="text-lg font-medium text-foreground">No tasks yet</p>
        <p className="text-sm text-muted-foreground mt-1">Add a task above to get started.</p>
      </div>
    );
  }

  // Sort: incomplete first, then by priority (high > medium > low), then by ID (newest first roughly)
  const priorityWeight = { high: 3, medium: 2, low: 1 };
  
  const sortedTasks = [...tasks].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    
    const weightA = priorityWeight[a.priority as keyof typeof priorityWeight] || 0;
    const weightB = priorityWeight[b.priority as keyof typeof priorityWeight] || 0;
    
    if (weightA !== weightB) return weightB - weightA;
    return b.id - a.id;
  });

  const incompleteCount = tasks.filter(t => !t.completed).length;

  return (
    <div className="mt-8">
      <div className="flex items-center justify-between mb-4 px-2">
        <h2 className="text-xl font-serif font-semibold text-foreground">Your Tasks</h2>
        <span className="text-sm font-medium text-muted-foreground bg-secondary/50 px-3 py-1 rounded-full">
          {incompleteCount} remaining
        </span>
      </div>
      
      <div className="space-y-3">
        <AnimatePresence mode="popLayout">
          {sortedTasks.map(task => (
            <TaskItem key={task.id} task={task} />
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
