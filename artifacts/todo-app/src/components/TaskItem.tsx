import { motion } from "framer-motion";
import { Check, Trash2, Circle } from "lucide-react";
import { Task, UpdateTaskInputPriority } from "@workspace/api-client-react";
import { useUpdateTask, useDeleteTask } from "@/hooks/use-tasks";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";

interface TaskItemProps {
  task: Task;
}

export function TaskItem({ task }: TaskItemProps) {
  const { mutate: updateTask, isPending: isUpdating } = useUpdateTask();
  const { mutate: deleteTask, isPending: isDeleting } = useDeleteTask();

  const toggleCompletion = () => {
    updateTask({
      id: task.id,
      data: {
        completed: !task.completed,
      }
    });
  };

  const priorityColors = {
    low: "bg-stone-100 text-stone-600 border-stone-200",
    medium: "bg-orange-50 text-orange-600 border-orange-200",
    high: "bg-red-50 text-red-600 border-red-200"
  };

  const isPending = isUpdating || isDeleting;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ scale: 1.01 }}
      className={cn(
        "group flex items-center justify-between p-4 rounded-2xl border transition-all duration-200",
        task.completed 
          ? "bg-secondary/20 border-transparent opacity-60" 
          : "bg-white border-border shadow-sm hover:shadow-md hover:border-primary/20"
      )}
    >
      <div className="flex items-center gap-4 flex-1 overflow-hidden">
        <button
          onClick={toggleCompletion}
          disabled={isPending}
          className={cn(
            "flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center transition-all duration-200 outline-none focus-visible:ring-2 ring-primary ring-offset-2",
            task.completed 
              ? "bg-primary text-white" 
              : "border-2 border-muted-foreground/30 text-transparent hover:border-primary/50"
          )}
        >
          <Check className="w-3.5 h-3.5" />
        </button>
        
        <div className="flex flex-col overflow-hidden">
          <span className={cn(
            "font-medium text-[15px] truncate transition-all duration-200",
            task.completed ? "line-through text-muted-foreground" : "text-foreground"
          )}>
            {task.title}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3 ml-4 flex-shrink-0">
        <span className={cn(
          "text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border",
          priorityColors[task.priority as keyof typeof priorityColors],
          task.completed && "opacity-50"
        )}>
          {task.priority}
        </span>
        
        <Button
          variant="ghost-destructive"
          size="icon"
          onClick={() => deleteTask({ id: task.id })}
          disabled={isPending}
          className="opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8 rounded-full"
          aria-label="Delete task"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
    </motion.div>
  );
}
