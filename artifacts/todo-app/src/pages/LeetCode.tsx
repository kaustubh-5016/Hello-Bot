import React, { useState } from "react"
import { useGetLeetcode, useSaveLeetcode } from "@workspace/api-client-react"
import { useQueryClient } from "@tanstack/react-query"
import { getGetLeetcodeQueryKey, getGetLeetcodeStreakQueryKey } from "@workspace/api-client-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Code2, ExternalLink, Check, Flame } from "lucide-react"
import { getTodayStr } from "@/lib/utils"

export default function LeetCode() {
  const queryClient = useQueryClient()
  const today = getTodayStr()
  const { data: dayData, isLoading } = useGetLeetcode({ date: today })
  const { mutate: save } = useSaveLeetcode()

  const [name, setName] = useState("")
  const [link, setLink] = useState("")
  const [difficulty, setDifficulty] = useState<"easy"|"medium"|"hard">("medium")

  // Update local state when data loads
  React.useEffect(() => {
    if (dayData?.entry && !name) {
      setName(dayData.entry.questionName || "")
      setLink(dayData.entry.questionLink || "")
      setDifficulty(dayData.entry.difficulty as any)
    }
  }, [dayData])

  const handleSave = (solved: boolean) => {
    save({
      data: {
        date: today,
        questionName: name,
        questionLink: link,
        difficulty,
        solved
      }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetLeetcodeQueryKey({ date: today }) })
        queryClient.invalidateQueries({ queryKey: getGetLeetcodeStreakQueryKey() })
      }
    })
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl mx-auto">
      <div>
        <h1 className="font-serif text-4xl font-bold flex items-center gap-3">
          <Code2 className="w-10 h-10 text-primary" /> LeetCode Daily
        </h1>
        <p className="text-muted-foreground mt-2">Maintain your streak, stay sharp.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-2 glass-panel border-0 subtle-shadow">
          <CardContent className="p-8 space-y-6">
            <h3 className="font-serif text-2xl font-bold">Today's Challenge</h3>
            
            {dayData?.entry?.solved ? (
              <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-3xl p-8 text-center space-y-4">
                <div className="w-20 h-20 bg-emerald-500 text-white rounded-full flex items-center justify-center mx-auto shadow-xl shadow-emerald-500/20">
                  <Check className="w-10 h-10" />
                </div>
                <div>
                  <h4 className="font-bold text-xl">{dayData.entry.questionName || "Unknown Question"}</h4>
                  <p className="text-emerald-600 dark:text-emerald-400 font-medium mt-1">Solved!</p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-semibold">Question Name</label>
                  <Input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Two Sum" />
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-semibold">Link (Optional)</label>
                  <Input value={link} onChange={e => setLink(e.target.value)} placeholder="https://leetcode.com/problems/..." />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold">Difficulty</label>
                  <div className="flex gap-2">
                    {(["easy", "medium", "hard"] as const).map(d => (
                      <button
                        key={d}
                        onClick={() => setDifficulty(d)}
                        className={`flex-1 py-2 rounded-xl border text-sm font-semibold capitalize transition-all ${
                          difficulty === d 
                            ? d === 'easy' ? 'bg-emerald-500 text-white border-emerald-500' 
                            : d === 'medium' ? 'bg-amber-500 text-white border-amber-500'
                            : 'bg-red-500 text-white border-red-500'
                            : 'bg-background hover:bg-secondary'
                        }`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-4 flex gap-4">
                  <Button onClick={() => handleSave(false)} variant="outline" className="flex-1">Save Details</Button>
                  <Button onClick={() => handleSave(true)} className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white">Mark Solved</Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="bg-gradient-to-br from-orange-500 to-red-600 text-white border-0 shadow-xl shadow-orange-500/20">
            <CardContent className="p-8 text-center relative overflow-hidden">
              <Flame className="absolute -bottom-4 -right-4 w-32 h-32 text-white/10" />
              <div className="relative z-10">
                <h4 className="text-orange-100 font-medium mb-2">Current Streak</h4>
                <div className="text-6xl font-bold font-serif mb-2">{dayData?.streak.currentStreak || 0}</div>
                <div className="text-sm bg-black/20 rounded-full py-1 px-3 inline-block">
                  Longest: {dayData?.streak.longestStreak || 0}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
