import React, { useState } from "react"
import { useGetHabits, useToggleHabitComplete } from "@workspace/api-client-react"
import { useQueryClient } from "@tanstack/react-query"
import { getGetHabitsQueryKey } from "@workspace/api-client-react"
import { HabitForm } from "@/components/HabitForm"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Plus, Check, Flame } from "lucide-react"
import { getTodayStr } from "@/lib/utils"

export default function Habits() {
  const today = getTodayStr()
  const { data: habits = [] } = useGetHabits({ date: today })
  const { mutate: toggle } = useToggleHabitComplete()
  const queryClient = useQueryClient()
  const [formOpen, setFormOpen] = useState(false)

  const handleToggle = (id: number, current: boolean) => {
    toggle({
      id,
      data: { date: today, completed: !current }
    }, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetHabitsQueryKey() })
    })
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-4xl font-bold">Habits</h1>
          <p className="text-muted-foreground mt-2">Small disciplines, repeated with consistency.</p>
        </div>
        <Button onClick={() => setFormOpen(true)} className="shadow-lg shadow-primary/20">
          <Plus className="w-5 h-5 mr-2" /> Add Habit
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {habits.map(habit => (
          <Card key={habit.id} className="glass-panel border-0 subtle-shadow overflow-hidden group">
            <CardContent className="p-6">
              <div className="flex justify-between items-start mb-6">
                <div 
                  className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-sm"
                  style={{ backgroundColor: `${habit.color}15` }}
                >
                  {habit.icon}
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 font-semibold text-sm">
                  <Flame className="w-4 h-4" /> {habit.streak}
                </div>
              </div>
              
              <h3 className="font-bold text-lg mb-4">{habit.name}</h3>

              <button
                onClick={() => handleToggle(habit.id, habit.completedToday)}
                className={`w-full py-4 rounded-xl flex items-center justify-center gap-2 font-bold transition-all duration-300 ${
                  habit.completedToday 
                    ? 'text-white shadow-md' 
                    : 'bg-secondary hover:bg-secondary/80 text-foreground'
                }`}
                style={habit.completedToday ? { backgroundColor: habit.color, boxShadow: `0 10px 25px -5px ${habit.color}40` } : {}}
              >
                {habit.completedToday ? (
                  <><Check className="w-5 h-5" /> Completed</>
                ) : (
                  "Mark Complete"
                )}
              </button>
            </CardContent>
          </Card>
        ))}
      </div>

      {habits.length === 0 && (
        <div className="text-center py-20 bg-card rounded-3xl border border-dashed">
          <div className="text-6xl mb-4">🌱</div>
          <h3 className="font-serif text-2xl font-bold">Plant a seed</h3>
          <p className="text-muted-foreground mt-2">Create your first daily habit to start growing.</p>
          <Button onClick={() => setFormOpen(true)} variant="outline" className="mt-6">Add Habit</Button>
        </div>
      )}

      <HabitForm open={formOpen} onOpenChange={setFormOpen} />
    </div>
  )
}
