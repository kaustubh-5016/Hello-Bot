import React, { useState } from "react"
import { useCreateTask } from "@workspace/api-client-react"
import { useQueryClient } from "@tanstack/react-query"
import { getGetTasksQueryKey } from "@workspace/api-client-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog"
import { Button } from "./ui/button"
import { Input } from "./ui/input"
import { Calendar, Tag, Flag, Star } from "lucide-react"

interface TaskFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultDate?: string;
}

const CATEGORIES = ["General", "DSA", "Networking", "ML", "Projects", "Job Prep", "Personal"];
const PRIORITIES = ["low", "medium", "high"] as const;

export function TaskForm({ open, onOpenChange, defaultDate }: TaskFormProps) {
  const queryClient = useQueryClient()
  const { mutate, isPending } = useCreateTask()
  
  const [title, setTitle] = useState("")
  const [category, setCategory] = useState("General")
  const [priority, setPriority] = useState<"low" | "medium" | "high">("medium")
  const [isFrogTask, setIsFrogTask] = useState(false)
  const [isMIT, setIsMIT] = useState(false)
  const [deadline, setDeadline] = useState(defaultDate || new Date().toISOString().split('T')[0])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return

    mutate({
      data: {
        title,
        category,
        priority,
        isFrogTask,
        isMIT,
        date: new Date().toISOString().split('T')[0],
        deadline: deadline || undefined,
        tags: []
      }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetTasksQueryKey() })
        onOpenChange(false)
        setTitle("")
        setIsFrogTask(false)
        setIsMIT(false)
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Create New Task</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
          <div className="space-y-2">
            <label className="text-sm font-semibold">What needs to be done?</label>
            <Input 
              value={title} 
              onChange={e => setTitle(e.target.value)} 
              placeholder="e.g., Implement binary search tree"
              autoFocus
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold flex items-center gap-2"><Tag className="h-4 w-4"/> Category</label>
              <select 
                className="w-full h-12 rounded-xl border border-input bg-background/50 px-4 focus:ring-2 focus:ring-primary/30 outline-none"
                value={category}
                onChange={e => setCategory(e.target.value)}
              >
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-semibold flex items-center gap-2"><Flag className="h-4 w-4"/> Priority</label>
              <select 
                className="w-full h-12 rounded-xl border border-input bg-background/50 px-4 focus:ring-2 focus:ring-primary/30 outline-none"
                value={priority}
                onChange={e => setPriority(e.target.value as any)}
              >
                {PRIORITIES.map(p => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold flex items-center gap-2"><Calendar className="h-4 w-4"/> Deadline</label>
            <Input type="date" value={deadline} onChange={e => setDeadline(e.target.value)} />
          </div>

          <div className="flex gap-4">
            <button 
              type="button"
              onClick={() => { setIsFrogTask(!isFrogTask); setIsMIT(false) }}
              className={`flex-1 p-4 rounded-xl border-2 transition-all ${isFrogTask ? 'border-emerald-500 bg-emerald-500/10' : 'border-border bg-background hover:bg-secondary'}`}
            >
              <div className="text-2xl mb-2">🐸</div>
              <div className="font-bold text-sm">Frog Task</div>
              <div className="text-xs text-muted-foreground">Hardest task first</div>
            </button>
            <button 
              type="button"
              onClick={() => { setIsMIT(!isMIT); setIsFrogTask(false) }}
              className={`flex-1 p-4 rounded-xl border-2 transition-all ${isMIT ? 'border-amber-500 bg-amber-500/10' : 'border-border bg-background hover:bg-secondary'}`}
            >
              <div className="text-2xl mb-2"><Star className={`h-6 w-6 ${isMIT ? 'fill-amber-500 text-amber-500' : ''}`} /></div>
              <div className="font-bold text-sm">MIT</div>
              <div className="text-xs text-muted-foreground">Most Important</div>
            </button>
          </div>

          <Button type="submit" className="w-full" size="lg" disabled={isPending || !title.trim()}>
            {isPending ? "Creating..." : "Create Task"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
