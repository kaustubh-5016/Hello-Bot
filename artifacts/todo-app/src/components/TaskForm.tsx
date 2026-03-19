import { useState } from "react";
import { Plus } from "lucide-react";
import { useCreateTask } from "@/hooks/use-tasks";
import { getTodayFormatted } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { CreateTaskInputPriority } from "@workspace/api-client-react";

export function TaskForm() {
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<CreateTaskInputPriority>("medium");
  const { mutate: createTask, isPending } = useCreateTask();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    createTask({
      data: {
        title: title.trim(),
        priority,
        date: getTodayFormatted(),
      }
    }, {
      onSuccess: () => {
        setTitle("");
        setPriority("medium");
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="mb-8 p-1 relative">
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What needs to be done today?"
          className="flex-1 bg-secondary/30 hover:bg-secondary/50 focus:bg-white border border-transparent focus:border-primary/30 rounded-2xl px-5 py-3.5 text-foreground placeholder:text-muted-foreground outline-none transition-all duration-200"
          disabled={isPending}
        />
        
        <div className="flex gap-3 sm:w-auto">
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as CreateTaskInputPriority)}
            className="bg-secondary/30 hover:bg-secondary/50 focus:bg-white border border-transparent focus:border-primary/30 rounded-2xl px-4 py-3.5 text-foreground outline-none transition-all duration-200 cursor-pointer appearance-none min-w-[110px]"
            disabled={isPending}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>

          <Button 
            type="submit" 
            disabled={isPending || !title.trim()} 
            className="rounded-2xl h-auto py-3.5 px-6 gap-2"
          >
            <Plus className="w-5 h-5" />
            <span className="hidden sm:inline">Add</span>
          </Button>
        </div>
      </div>
    </form>
  );
}
