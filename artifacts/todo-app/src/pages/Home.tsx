import React, { useState } from "react"
import { useGetTasks, useGetWeeklyAnalytics, useGetLeetcodeStreak, useGetAttendance, useRecordAttendance } from "@workspace/api-client-react"
import { useQueryClient } from "@tanstack/react-query"
import { getGetAttendanceQueryKey } from "@workspace/api-client-react"
import { MotivationalHeader } from "@/components/MotivationalHeader"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Flame, CheckCircle2, Target, Code2, Sunrise, Moon } from "lucide-react"
import { getTodayStr } from "@/lib/utils"

export default function Home() {
  const today = getTodayStr()
  const { data: tasks = [] } = useGetTasks({ date: today })
  const { data: analytics } = useGetWeeklyAnalytics()
  const { data: streak } = useGetLeetcodeStreak()
  const { data: attendance = [] } = useGetAttendance({ date: today })
  const { mutate: recordCheckIn } = useRecordAttendance()
  const queryClient = useQueryClient()

  const completedTasks = tasks.filter(t => t.completed).length
  const totalTasks = tasks.length
  const progress = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100)

  const frogTasks = tasks.filter(t => t.isFrogTask)
  const mits = tasks.filter(t => t.isMIT)

  const handleCheckIn = (slot: number) => {
    recordCheckIn({ data: { slot, date: today } }, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetAttendanceQueryKey({ date: today }) })
    })
  }

  const slot1 = attendance.find(a => a.slot === 1)
  const slot2 = attendance.find(a => a.slot === 2)

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <MotivationalHeader />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Today's Progress */}
        <Card className="col-span-1 md:col-span-2 glass-panel border-0 subtle-shadow overflow-hidden relative">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4 pointer-events-none" />
          <CardContent className="p-8">
            <h3 className="font-serif text-2xl font-bold mb-6">Today's Focus</h3>
            
            <div className="space-y-6">
              <div>
                <div className="flex justify-between text-sm font-semibold mb-2">
                  <span>Task Progress</span>
                  <span className="text-primary">{completedTasks} / {totalTasks} ({progress}%)</span>
                </div>
                <Progress value={progress} className="h-4" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-emerald-500/10 dark:bg-emerald-500/20 border border-emerald-500/20 rounded-2xl p-4">
                  <div className="text-emerald-600 dark:text-emerald-400 font-semibold mb-1 flex items-center gap-2">
                    <span>🐸</span> Frogs Eaten
                  </div>
                  <div className="text-2xl font-bold">
                    {frogTasks.filter(t => t.completed).length} <span className="text-base font-normal opacity-50">/ {frogTasks.length}</span>
                  </div>
                </div>
                <div className="bg-amber-500/10 dark:bg-amber-500/20 border border-amber-500/20 rounded-2xl p-4">
                  <div className="text-amber-600 dark:text-amber-400 font-semibold mb-1 flex items-center gap-2">
                    <Target className="w-4 h-4" /> MITs Done
                  </div>
                  <div className="text-2xl font-bold">
                    {mits.filter(t => t.completed).length} <span className="text-base font-normal opacity-50">/ {mits.length}</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* LeetCode & Streaks */}
        <div className="space-y-6">
          <Card className="glass-panel border-0 subtle-shadow bg-gradient-to-br from-card to-secondary/50">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center text-orange-500">
                <Flame className="w-7 h-7" />
              </div>
              <div>
                <div className="text-sm font-semibold text-muted-foreground">LeetCode Streak</div>
                <div className="text-3xl font-bold font-serif">{streak?.currentStreak || 0} <span className="text-lg opacity-50">days</span></div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-panel border-0 subtle-shadow">
            <CardContent className="p-6">
              <h4 className="font-semibold mb-4 text-sm flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary" /> Daily Check-ins
              </h4>
              <div className="space-y-3">
                <button 
                  onClick={() => !slot1 && handleCheckIn(1)}
                  disabled={!!slot1}
                  className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all ${slot1 ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-900/20 dark:border-emerald-800/50 dark:text-emerald-400' : 'bg-background hover:bg-secondary border-border'}`}
                >
                  <span className="flex items-center gap-2"><Sunrise className="w-4 h-4"/> Morning</span>
                  {slot1 ? <CheckCircle2 className="w-4 h-4" /> : <span className="text-xs font-semibold px-2 py-1 bg-secondary rounded-md">Check In</span>}
                </button>
                <button 
                  onClick={() => !slot2 && handleCheckIn(2)}
                  disabled={!!slot2}
                  className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all ${slot2 ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-900/20 dark:border-emerald-800/50 dark:text-emerald-400' : 'bg-background hover:bg-secondary border-border'}`}
                >
                  <span className="flex items-center gap-2"><Moon className="w-4 h-4"/> Evening</span>
                  {slot2 ? <CheckCircle2 className="w-4 h-4" /> : <span className="text-xs font-semibold px-2 py-1 bg-secondary rounded-md">Check In</span>}
                </button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
