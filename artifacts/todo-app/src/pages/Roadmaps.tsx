import React, { useState } from "react"
import { useGetRoadmaps, useCreateRoadmap, useDeleteRoadmap } from "@workspace/api-client-react"
import { useQueryClient } from "@tanstack/react-query"
import { getGetRoadmapsQueryKey } from "@workspace/api-client-react"
import { Link } from "wouter"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Progress } from "@/components/ui/progress"
import { Map, Plus, Trash2, ChevronRight } from "lucide-react"

export default function Roadmaps() {
  const { data: roadmaps = [] } = useGetRoadmaps()
  const { mutate: create, isPending } = useCreateRoadmap()
  const { mutate: del } = useDeleteRoadmap()
  const queryClient = useQueryClient()
  
  const [formOpen, setFormOpen] = useState(false)
  const [skillName, setSkillName] = useState("")
  const [description, setDescription] = useState("")

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    if (!skillName.trim()) return
    create({ data: { skillName, description } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetRoadmapsQueryKey() })
        setFormOpen(false)
        setSkillName("")
        setDescription("")
      }
    })
  }

  const handleDelete = (id: number, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    del({ id }, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetRoadmapsQueryKey() })
    })
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-4xl font-bold flex items-center gap-3">
            <Map className="w-10 h-10 text-primary" /> Skill Roadmaps
          </h1>
          <p className="text-muted-foreground mt-2">AI-generated paths to mastery.</p>
        </div>
        <Button onClick={() => setFormOpen(true)} className="shadow-lg shadow-primary/20">
          <Plus className="w-5 h-5 mr-2" /> New Roadmap
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {roadmaps.map(rm => {
          const total = rm.steps?.length || 0;
          const completed = rm.steps?.filter(s => s.completed).length || 0;
          const pct = total === 0 ? 0 : Math.round((completed / total) * 100);

          return (
            <Link key={rm.id} href={`/roadmaps/${rm.id}`} className="block">
              <Card className="glass-panel border-0 subtle-shadow hover-lift h-full group relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-primary/20">
                  <div className="h-full bg-primary" style={{ width: `${pct}%` }} />
                </div>
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="font-serif text-xl font-bold line-clamp-1">{rm.skillName}</h3>
                    <button onClick={(e) => handleDelete(rm.id, e)} className="text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-6 h-10">
                    {rm.description || "No description provided."}
                  </p>
                  <div className="flex items-center justify-between mt-auto">
                    <div className="text-sm font-semibold">
                      {completed} / {total} steps
                    </div>
                    <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                      <ChevronRight className="w-4 h-4" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          )
        })}
      </div>

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Roadmap</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-4 mt-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold">Skill to Learn</label>
              <Input value={skillName} onChange={e => setSkillName(e.target.value)} placeholder="e.g. Next.js App Router" autoFocus />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold">Context/Goal (Optional)</label>
              <textarea 
                className="w-full rounded-xl border border-input bg-background/50 px-4 py-3 text-sm focus:ring-2 focus:ring-primary/30 outline-none h-24 resize-none"
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Why are you learning this? What's your current level?"
              />
            </div>
            <Button type="submit" className="w-full" size="lg" disabled={isPending || !skillName.trim()}>
              {isPending ? "Creating..." : "Create Roadmap"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
