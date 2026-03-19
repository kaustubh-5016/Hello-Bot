import React, { useState } from "react"
import { useParams } from "wouter"
import { 
  useGetRoadmap, 
  useGenerateRoadmap, 
  useUpdateRoadmapStep,
  useGetQuizQuestions,
  useGenerateQuiz,
  useSubmitQuizAttempt
} from "@workspace/api-client-react"
import { useQueryClient } from "@tanstack/react-query"
import { getGetRoadmapQueryKey, getGetQuizQuestionsQueryKey } from "@workspace/api-client-react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { QuizModal } from "@/components/QuizModal"
import { Sparkles, CheckCircle2, Circle, BrainCircuit, ExternalLink, RefreshCw } from "lucide-react"

export default function RoadmapDetail() {
  const { id } = useParams()
  const roadmapId = parseInt(id || "0", 10)
  
  const { data: roadmap, isLoading: isLoadingRoadmap } = useGetRoadmap(roadmapId)
  const { data: quizQuestions = [] } = useGetQuizQuestions(roadmapId)
  
  const { mutate: generateSteps, isPending: isGeneratingSteps } = useGenerateRoadmap()
  const { mutate: updateStep } = useUpdateRoadmapStep()
  const { mutate: generateQuiz, isPending: isGeneratingQuiz } = useGenerateQuiz()
  const { mutate: submitQuiz } = useSubmitQuizAttempt()
  
  const queryClient = useQueryClient()
  const [quizOpen, setQuizOpen] = useState(false)

  if (isLoadingRoadmap || !roadmap) return <div className="p-8 flex justify-center"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" /></div>

  const total = roadmap.steps?.length || 0
  const completed = roadmap.steps?.filter(s => s.completed).length || 0
  const progress = total === 0 ? 0 : Math.round((completed / total) * 100)

  const handleGenerateSteps = () => {
    generateSteps({ id: roadmapId }, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetRoadmapQueryKey(roadmapId) })
    })
  }

  const handleGenerateQuiz = () => {
    generateQuiz({ id: roadmapId }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetQuizQuestionsQueryKey(roadmapId) })
        setQuizOpen(true)
      }
    })
  }

  const handleToggleStep = (stepId: number, currentStatus: boolean) => {
    updateStep({
      id: roadmapId,
      stepId,
      data: { completed: !currentStatus }
    }, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetRoadmapQueryKey(roadmapId) })
    })
  }

  const handleQuizComplete = (score: number, qTotal: number) => {
    submitQuiz({
      id: roadmapId,
      data: { score, total: qTotal }
    }, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetRoadmapQueryKey(roadmapId) })
    })
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20 max-w-5xl mx-auto">
      <div className="relative overflow-hidden rounded-3xl p-8 md:p-12 glass-panel subtle-shadow border-0 bg-black text-white">
        <img 
          src={`${import.meta.env.BASE_URL}images/roadmap-bg.png`} 
          alt="" 
          className="absolute inset-0 w-full h-full object-cover opacity-60 mix-blend-screen pointer-events-none"
        />
        <div className="relative z-10">
          <h1 className="font-serif text-4xl md:text-5xl font-bold mb-4">{roadmap.skillName}</h1>
          <p className="text-white/80 text-lg max-w-2xl mb-8">{roadmap.description}</p>
          
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 max-w-xl">
            <div className="flex justify-between text-sm font-semibold mb-2 text-white">
              <span>Overall Progress</span>
              <span>{completed} / {total} Steps</span>
            </div>
            <Progress value={progress} className="h-3 bg-white/20 [&>div]:bg-white" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-bold">Learning Path</h2>
            {total === 0 ? (
              <Button onClick={handleGenerateSteps} disabled={isGeneratingSteps} className="shadow-lg">
                <Sparkles className="w-4 h-4 mr-2" /> {isGeneratingSteps ? "Generating AI Path..." : "Generate Path"}
              </Button>
            ) : (
              <Button onClick={handleGenerateSteps} disabled={isGeneratingSteps} variant="outline" size="sm">
                <RefreshCw className={`w-4 h-4 mr-2 ${isGeneratingSteps ? 'animate-spin' : ''}`} /> Regenerate
              </Button>
            )}
          </div>

          {total === 0 && !isGeneratingSteps && (
            <div className="p-12 text-center border border-dashed rounded-3xl bg-card">
              <div className="text-4xl mb-4">🗺️</div>
              <h3 className="font-serif text-xl font-bold mb-2">No path defined yet</h3>
              <p className="text-muted-foreground">Let AI generate a customized learning curriculum for you.</p>
            </div>
          )}

          <div className="space-y-4">
            {roadmap.steps?.map((step, idx) => (
              <div 
                key={step.id} 
                className={`group flex gap-4 p-5 rounded-2xl border transition-all duration-300 ${
                  step.completed ? 'bg-secondary/50 border-transparent opacity-80' : 'bg-card border-border hover:shadow-md'
                }`}
              >
                <button 
                  onClick={() => handleToggleStep(step.id, step.completed)}
                  className="mt-1 flex-shrink-0 text-muted-foreground hover:text-primary transition-colors"
                >
                  {step.completed ? <CheckCircle2 className="w-6 h-6 text-primary" /> : <Circle className="w-6 h-6" />}
                </button>
                <div className="flex-1">
                  <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">Step {idx + 1}</div>
                  <h3 className={`font-bold text-lg mb-2 ${step.completed ? 'line-through text-muted-foreground' : ''}`}>
                    {step.title}
                  </h3>
                  <p className="text-muted-foreground text-sm mb-3 leading-relaxed">{step.description}</p>
                  
                  {step.resources && (
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary bg-primary/10 px-3 py-1.5 rounded-lg">
                      <ExternalLink className="w-3 h-3" /> {step.resources}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-card rounded-3xl p-6 border shadow-sm">
            <h3 className="font-serif text-xl font-bold mb-4 flex items-center gap-2">
              <BrainCircuit className="w-5 h-5 text-primary" /> Test Knowledge
            </h3>
            <p className="text-sm text-muted-foreground mb-6">Generate an AI quiz based on your curriculum to test your understanding.</p>
            
            {quizQuestions.length > 0 ? (
              <div className="space-y-3">
                <Button onClick={() => setQuizOpen(true)} className="w-full shadow-lg" size="lg">Take Quiz Now</Button>
                <Button onClick={handleGenerateQuiz} disabled={isGeneratingQuiz} variant="outline" className="w-full">
                  <RefreshCw className={`w-4 h-4 mr-2 ${isGeneratingQuiz ? 'animate-spin' : ''}`} /> Regenerate Questions
                </Button>
              </div>
            ) : (
              <Button onClick={handleGenerateQuiz} disabled={isGeneratingQuiz} className="w-full shadow-lg" size="lg">
                <Sparkles className="w-4 h-4 mr-2" /> {isGeneratingQuiz ? "Creating Quiz..." : "Generate Quiz"}
              </Button>
            )}
          </div>

          {roadmap.quizAttempts && roadmap.quizAttempts.length > 0 && (
            <div className="bg-card rounded-3xl p-6 border shadow-sm">
              <h3 className="font-serif text-lg font-bold mb-4">Quiz History</h3>
              <div className="space-y-3">
                {roadmap.quizAttempts.map(a => {
                  const pct = Math.round((a.score / a.total) * 100)
                  return (
                    <div key={a.id} className="flex items-center justify-between p-3 rounded-xl bg-secondary/50">
                      <div>
                        <div className="font-bold">{pct}% Score</div>
                        <div className="text-xs text-muted-foreground">{new Date(a.takenAt).toLocaleDateString()}</div>
                      </div>
                      <div className="font-serif text-lg font-medium text-primary">
                        {a.score}/{a.total}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      <QuizModal 
        open={quizOpen} 
        onOpenChange={setQuizOpen} 
        questions={quizQuestions} 
        onComplete={handleQuizComplete} 
      />
    </div>
  )
}
