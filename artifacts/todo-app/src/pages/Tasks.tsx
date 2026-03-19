import React, { useState } from "react"
import { useGetTasks } from "@workspace/api-client-react"
import { TaskItem } from "@/components/TaskItem"
import { TaskForm } from "@/components/TaskForm"
import { Button } from "@/components/ui/button"
import { Plus, Filter } from "lucide-react"
import { getTodayStr } from "@/lib/utils"

export default function Tasks() {
  const [date, setDate] = useState(getTodayStr())
  const [categoryFilter, setCategoryFilter] = useState<string>("All")
  const [formOpen, setFormOpen] = useState(false)

  const { data: tasks = [], isLoading } = useGetTasks({ date })

  const filteredTasks = categoryFilter === "All" ? tasks : tasks.filter(t => t.category === categoryFilter)
  
  const frogs = filteredTasks.filter(t => t.isFrogTask && !t.completed)
  const mits = filteredTasks.filter(t => t.isMIT && !t.isFrogTask && !t.completed)
  const pending = filteredTasks.filter(t => !t.isFrogTask && !t.isMIT && !t.completed)
  const completed = filteredTasks.filter(t => t.completed)

  const categories = ["All", "General", "DSA", "Networking", "ML", "Projects", "Job Prep", "Personal"]

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-4xl font-bold">Tasks</h1>
          <p className="text-muted-foreground mt-1">Plan your day, eat the frog.</p>
        </div>
        <div className="flex items-center gap-3">
          <input 
            type="date" 
            value={date} 
            onChange={(e) => setDate(e.target.value)}
            className="h-11 px-4 rounded-xl border border-input bg-card shadow-sm"
          />
          <Button onClick={() => setFormOpen(true)} className="shadow-lg shadow-primary/20">
            <Plus className="w-5 h-5 mr-2" /> Add Task
          </Button>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 hide-scrollbar">
        {categories.map(c => (
          <button
            key={c}
            onClick={() => setCategoryFilter(c)}
            className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all ${
              categoryFilter === c 
                ? 'bg-foreground text-background shadow-md' 
                : 'bg-card border border-border text-muted-foreground hover:bg-secondary'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1,2,3].map(i => <div key={i} className="h-20 bg-secondary/50 animate-pulse rounded-2xl" />)}
        </div>
      ) : tasks.length === 0 ? (
        <div className="text-center py-20 bg-card rounded-3xl border border-dashed">
          <div className="text-6xl mb-4">✨</div>
          <h3 className="font-serif text-2xl font-bold">A clean slate</h3>
          <p className="text-muted-foreground mt-2">What's the most important thing to do today?</p>
          <Button onClick={() => setFormOpen(true)} variant="outline" className="mt-6">Add your first task</Button>
        </div>
      ) : (
        <div className="space-y-8">
          {frogs.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-sm font-bold uppercase tracking-widest text-emerald-600 flex items-center gap-2">
                <span>🐸</span> Eat The Frog
              </h2>
              <div className="space-y-3">
                {frogs.map(t => <TaskItem key={t.id} task={t} />)}
              </div>
            </section>
          )}

          {mits.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-sm font-bold uppercase tracking-widest text-amber-600 flex items-center gap-2">
                <span>⭐</span> Most Important Tasks
              </h2>
              <div className="space-y-3">
                {mits.map(t => <TaskItem key={t.id} task={t} />)}
              </div>
            </section>
          )}

          {pending.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Up Next</h2>
              <div className="space-y-3">
                {pending.map(t => <TaskItem key={t.id} task={t} />)}
              </div>
            </section>
          )}

          {completed.length > 0 && (
            <section className="space-y-4 opacity-70">
              <h2 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Completed</h2>
              <div className="space-y-3">
                {completed.map(t => <TaskItem key={t.id} task={t} />)}
              </div>
            </section>
          )}
        </div>
      )}

      <TaskForm open={formOpen} onOpenChange={setFormOpen} defaultDate={date} />
    </div>
  )
}
