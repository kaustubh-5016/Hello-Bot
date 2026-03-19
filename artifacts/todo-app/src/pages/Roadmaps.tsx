import { useState } from "react";
import { Link } from "wouter";
import { Plus, Map, Trophy, ArrowRight, Loader2, BookOpen } from "lucide-react";
import { format } from "date-fns";
import { useRoadmapsList } from "@/hooks/use-roadmaps";
import { MotivationalHeader } from "@/components/MotivationalHeader";
import { Navigation } from "@/components/Navigation";
import { CreateRoadmapDialog } from "@/components/CreateRoadmapDialog";

export default function Roadmaps() {
  const { data: roadmaps = [], isLoading } = useRoadmapsList();
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background pb-24 selection:bg-primary/20">
      <MotivationalHeader />
      <Navigation />
      
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        <div className="flex items-end justify-between mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-150">
          <div>
            <h1 className="text-3xl font-serif font-bold text-foreground">Learning Paths</h1>
            <p className="text-muted-foreground mt-1">Master new skills with AI-guided roadmaps.</p>
          </div>
          <button 
            onClick={() => setIsCreateOpen(true)}
            className="hidden sm:flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2.5 rounded-full font-medium hover:bg-primary/90 hover:shadow-lg hover:-translate-y-0.5 transition-all"
          >
            <Plus className="w-4 h-4" />
            New Skill
          </button>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1,2,3].map(i => <div key={i} className="h-64 bg-card rounded-[2rem] border border-border animate-pulse" />)}
          </div>
        ) : roadmaps.length === 0 ? (
          <div className="bg-card rounded-[2rem] border border-border p-12 text-center subtle-shadow flex flex-col items-center animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200">
            <div className="w-20 h-20 bg-secondary rounded-full flex items-center justify-center mb-6">
              <Map className="w-10 h-10 text-primary/60" />
            </div>
            <h2 className="text-2xl font-serif font-semibold text-foreground mb-2">No learning paths yet</h2>
            <p className="text-muted-foreground max-w-sm mx-auto mb-8">
              Pick a skill you've always wanted to learn. AI will break it down into an achievable step-by-step roadmap.
            </p>
            <button 
              onClick={() => setIsCreateOpen(true)}
              className="bg-foreground text-background px-8 py-4 rounded-2xl font-semibold hover:bg-foreground/90 hover:shadow-xl transition-all flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Start Learning Something New
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {roadmaps.map((roadmap, idx) => {
              const totalSteps = roadmap.steps?.length || 0;
              const completedSteps = roadmap.steps?.filter(s => s.completed).length || 0;
              const progress = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;
              const lastAttempt = roadmap.quizAttempts?.[roadmap.quizAttempts.length - 1];

              return (
                <Link 
                  key={roadmap.id} 
                  href={`/roadmaps/${roadmap.id}`}
                  className="group block bg-card rounded-[2rem] border border-border p-6 sm:p-8 subtle-shadow hover-lift animate-in fade-in slide-in-from-bottom-8 duration-700 fill-mode-both relative overflow-hidden"
                  style={{ animationDelay: `${200 + (idx * 100)}ms` }}
                >
                  <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
                    <BookOpen className="w-24 h-24 rotate-12" />
                  </div>

                  <div className="relative z-10 h-full flex flex-col">
                    <h3 className="text-xl font-serif font-bold text-foreground mb-2 line-clamp-2">{roadmap.skillName}</h3>
                    {roadmap.targetDate && (
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-6">
                        Target: {format(new Date(roadmap.targetDate), "MMM d, yyyy")}
                      </p>
                    )}

                    <div className="mt-auto pt-6 space-y-4">
                      {totalSteps > 0 ? (
                        <div>
                          <div className="flex justify-between text-sm font-medium mb-2">
                            <span className="text-foreground">{completedSteps} / {totalSteps} steps</span>
                            <span className="text-primary">{progress}%</span>
                          </div>
                          <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                            <div className="h-full bg-primary transition-all duration-1000 ease-out" style={{ width: `${progress}%` }} />
                          </div>
                        </div>
                      ) : (
                        <div className="py-2 px-3 bg-secondary/50 rounded-xl text-sm font-medium text-muted-foreground flex items-center justify-center">
                          Needs generating
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-4 border-t border-border/50">
                        {lastAttempt ? (
                          <div className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                            <Trophy className="w-4 h-4 text-yellow-500" />
                            Score: {Math.round((lastAttempt.score / lastAttempt.total) * 100)}%
                          </div>
                        ) : (
                          <div className="text-sm font-medium text-muted-foreground">No quizzes yet</div>
                        )}
                        <div className="w-8 h-8 rounded-full bg-secondary group-hover:bg-primary/10 flex items-center justify-center text-muted-foreground group-hover:text-primary transition-colors">
                          <ArrowRight className="w-4 h-4" />
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>

      {/* Mobile FAB */}
      <button 
        onClick={() => setIsCreateOpen(true)}
        className="sm:hidden fixed bottom-6 right-6 w-14 h-14 bg-primary text-primary-foreground rounded-full shadow-lg shadow-primary/30 flex items-center justify-center z-40 active:scale-95 transition-transform"
      >
        <Plus className="w-6 h-6" />
      </button>

      <CreateRoadmapDialog isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} />
    </div>
  );
}
