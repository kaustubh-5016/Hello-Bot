import React from "react"
import { useUpdateTask, useDeleteTask } from "@workspace/api-client-react"
import { useQueryClient } from "@tanstack/react-query"
import { getGetTasksQueryKey } from "@workspace/api-client-react"
import type { Task } from "@workspace/api-client-react"
import { Check, Trash2, Calendar } from "lucide-react"
import { Badge } from "./ui/badge"

export function TaskItem({ task }: { task: Task }) {
  const queryClient = useQueryClient()
  const { mutate: update } = useUpdateTask()
  const { mutate: del } = useDeleteTask()

  const toggleComplete = () => {
    update({ id: task.id, data: { completed: !task.completed } }, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetTasksQueryKey() })
    })
  }

  const handleDelete = () => {
    del({ id: task.id }, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetTasksQueryKey() })
    })
  }

  let wrapperClass = "bg-card border-border hover:shadow-md"
  if (task.isFrogTask && !task.completed) wrapperClass = "frog-gradient border border-emerald-500/30"
  else if (task.isMIT && !task.completed) wrapperClass = "mit-gradient border border-amber-500/30"
  else if (task.completed) wrapperClass = "bg-secondary/50 border-transparent opacity-75"

  let badgeVariant: any = "outline"
  if (task.category === "DSA") badgeVariant = "dsa"
  if (task.category === "ML") badgeVariant = "ml"
  if (task.category === "Projects") badgeVariant = "projects"

  return (
    <div className={`group flex items-center gap-4 p-4 rounded-2xl transition-all duration-300 ${wrapperClass}`}>
      <button 
        onClick={toggleComplete}
        className={`flex-shrink-0 w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all
          ${task.completed ? 'bg-primary border-primary text-white' : 'border-muted-foreground/30 hover:border-primary'}
        `}
      >
        {task.completed && <Check className="w-4 h-4" />}
      </button>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className={`font-semibold truncate ${task.completed ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
            {task.title}
          </span>
          {task.isFrogTask && !task.completed && <span className="text-xl" title="Frog Task">🐸</span>}
          {task.isMIT && !task.completed && <span className="text-amber-500" title="MIT">⭐</span>}
        </div>
        
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Badge variant={badgeVariant}>{task.category}</Badge>
          
          <Badge variant="secondary" className="capitalize">
            {task.priority}
          </Badge>

          {task.deadline && (
            <span className="flex items-center gap-1 text-muted-foreground">
              <Calendar className="w-3 h-3" />
              {task.deadline}
            </span>
          )}
        </div>
      </div>

      <button 
        onClick={handleDelete}
        className="opacity-0 group-hover:opacity-100 p-2 text-muted-foreground hover:text-destructive transition-all rounded-lg hover:bg-destructive/10"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  )
}
