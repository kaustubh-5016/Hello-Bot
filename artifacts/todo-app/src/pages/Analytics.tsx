import React from "react"
import { useGetWeeklyAnalytics } from "@workspace/api-client-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid } from "recharts"

export default function Analytics() {
  const { data: stats, isLoading } = useGetWeeklyAnalytics()

  if (isLoading || !stats) {
    return <div className="p-8 flex justify-center"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" /></div>
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      <div>
        <h1 className="font-serif text-4xl font-bold">Weekly Analytics</h1>
        <p className="text-muted-foreground mt-2">Your progress over the last 7 days.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="glass-panel border-0 subtle-shadow">
          <CardContent className="p-6">
            <div className="text-3xl font-bold text-primary">{stats.tasksCompleted}</div>
            <div className="text-sm font-semibold text-muted-foreground mt-1">Tasks Done</div>
          </CardContent>
        </Card>
        <Card className="glass-panel border-0 subtle-shadow">
          <CardContent className="p-6">
            <div className="text-3xl font-bold text-emerald-500">{stats.frogTasksCompleted}</div>
            <div className="text-sm font-semibold text-muted-foreground mt-1">Frogs Eaten</div>
          </CardContent>
        </Card>
        <Card className="glass-panel border-0 subtle-shadow">
          <CardContent className="p-6">
            <div className="text-3xl font-bold text-amber-500">{stats.mitCompleted}</div>
            <div className="text-sm font-semibold text-muted-foreground mt-1">MITs Done</div>
          </CardContent>
        </Card>
        <Card className="glass-panel border-0 subtle-shadow">
          <CardContent className="p-6">
            <div className="text-3xl font-bold text-orange-500">{stats.leetcodeSolvedCount}</div>
            <div className="text-sm font-semibold text-muted-foreground mt-1">LeetCode Solved</div>
          </CardContent>
        </Card>
      </div>

      <Card className="glass-panel border-0 subtle-shadow">
        <CardHeader>
          <CardTitle>Tasks by Category</CardTitle>
        </CardHeader>
        <CardContent className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats.tasksByCategory} margin={{ top: 20, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
              <XAxis dataKey="category" axisLine={false} tickLine={false} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
              <Tooltip 
                cursor={{ fill: 'hsl(var(--secondary))' }}
                contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }} 
              />
              <Bar dataKey="completed" radius={[4, 4, 0, 0]}>
                {stats.tasksByCategory.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={`hsl(var(--primary))`}/>
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  )
}
