import React, { useState } from "react"
import { useCreateHabit } from "@workspace/api-client-react"
import { useQueryClient } from "@tanstack/react-query"
import { getGetHabitsQueryKey } from "@workspace/api-client-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog"
import { Button } from "./ui/button"
import { Input } from "./ui/input"

export function HabitForm({ open, onOpenChange }: { open: boolean, onOpenChange: (v: boolean) => void }) {
  const { mutate, isPending } = useCreateHabit()
  const queryClient = useQueryClient()
  
  const [name, setName] = useState("")
  const [icon, setIcon] = useState("📚")
  const [color, setColor] = useState("#6366f1")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    
    mutate({
      data: { name, icon, color }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetHabitsQueryKey() })
        onOpenChange(false)
        setName("")
      }
    })
  }

  const icons = ["📚", "💪", "💧", "🧘", "💻", "🏃", "🥗", "🎸", "🎨", "📝"]
  const colors = ["#6366f1", "#ec4899", "#14b8a6", "#f59e0b", "#8b5cf6", "#ef4444"]

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Create New Habit</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
          <div className="space-y-2">
            <label className="text-sm font-semibold">Habit Name</label>
            <Input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Read 10 pages" autoFocus />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold">Icon</label>
            <div className="flex flex-wrap gap-2">
              {icons.map(i => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setIcon(i)}
                  className={`w-10 h-10 rounded-xl text-xl flex items-center justify-center transition-all ${icon === i ? 'bg-primary/20 ring-2 ring-primary' : 'bg-secondary hover:bg-secondary/80'}`}
                >
                  {i}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold">Color</label>
            <div className="flex gap-3">
              {colors.map(c => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`w-8 h-8 rounded-full transition-transform ${color === c ? 'scale-125 ring-2 ring-offset-2 ring-offset-background ring-primary' : 'hover:scale-110'}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          <Button type="submit" className="w-full" size="lg" disabled={isPending || !name.trim()}>
            {isPending ? "Creating..." : "Save Habit"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
