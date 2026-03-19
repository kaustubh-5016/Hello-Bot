import { useState } from "react";
import { useRoute, Link, useLocation } from "wouter";
import { ArrowLeft, Brain, Trash2, CheckCircle2, Circle, GraduationCap, Loader2, MapPin } from "lucide-react";
import { format } from "date-fns";
import { useRoadmapDetail, useUpdateStep, useRemoveRoadmap, useGenerateRoadmapSteps } from "@/hooks/use-roadmaps";
import { cn } from "@/lib/utils";
import { QuizModal } from "@/components/QuizModal";

export default function RoadmapDetail() {
  const [, params] = useRoute("/roadmaps/:id");
  const id = params?.id ? parseInt(params.id) : 0;
  const [, setLocation] = useLocation();

  const { data: roadmap, isLoading } = useRoadmapDetail(id);
  const { mutate: updateStep } = useUpdateStep();
  const { mutateAsync: deleteRoadmap, isPending: isDeleting } = useRemoveRoadmap();
  const { mutateAsync: generateSteps, isPending: isGenerating } = useGenerateRoadmapSteps();

  const [isQuizOpen, setIsQuizOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background p-8 flex justify-center items-start pt-32">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  if (!roadmap) {
    return <div className="p-8 text-center">Roadmap not found</div>;
  }

  const sortedSteps = [...(roadmap.steps || [])].sort((a, b) => a.stepOrder - b.stepOrder);
  const totalSteps = sortedSteps.length;
  const completedSteps = sortedSteps.filter(s => s.completed).length;
  const progress = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;

  const handleDelete = async () => {
    if (confirm("Are you sure you want to delete this roadmap?")) {
      await deleteRoadmap({ id });
      setLocation("/roadmaps");
    }
  };

  return (
    <div className="min-h-screen bg-background pb-32">
      {/* Detail Header */}
      <div className="relative w-full overflow-hidden bg-secondary/30 pt-10 pb-16">
        <div className="absolute inset-0 z-0">
          <img 
            src={`${import.meta.env.BASE_URL}images/roadmap-bg.png`} 
            alt="Learning background" 
            className="w-full h-full object-cover opacity-60 mix-blend-multiply"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/0 via-background/60 to-background z-10" />
        </div>

        <div className="relative z-20 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link href="/roadmaps" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to Paths
          </Link>
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="flex-1">
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-foreground leading-tight mb-3">
                {roadmap.skillName}
              </h1>
              {roadmap.description && (
                <p className="text-lg text-muted-foreground max-w-2xl">{roadmap.description}</p>
              )}
            </div>
            
            <button 
              onClick={handleDelete}
              disabled={isDeleting}
              className="w-10 h-10 rounded-full bg-white/50 backdrop-blur-sm border border-white/50 flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all self-start md:self-auto shrink-0"
              title="Delete roadmap"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 relative z-30">
        
        {/* Progress & Actions Card */}
        <div className="glass-panel rounded-3xl p-6 sm:p-8 mb-8 flex flex-col md:flex-row gap-8 items-center justify-between">
          <div className="flex-1 w-full">
            <div className="flex justify-between items-end mb-3">
              <div>
                <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider block mb-1">Mastery Progress</span>
                <span className="text-2xl font-bold text-foreground">{progress}%</span>
              </div>
              <span className="text-sm font-medium text-foreground bg-secondary px-3 py-1 rounded-full">
                {completedSteps} / {totalSteps} steps
              </span>
            </div>
            <div className="h-3 w-full bg-secondary/50 rounded-full overflow-hidden border border-border/50">
              <div className="h-full bg-gradient-to-r from-primary to-accent-foreground transition-all duration-1000 ease-out relative" style={{ width: `${progress}%` }}>
                <div className="absolute inset-0 bg-white/20" style={{ backgroundImage: 'linear-gradient(45deg,rgba(255,255,255,.15) 25%,transparent 25%,transparent 50%,rgba(255,255,255,.15) 50%,rgba(255,255,255,.15) 75%,transparent 75%,transparent)' , backgroundSize: '1rem 1rem' }} />
              </div>
            </div>
          </div>

          <div className="w-full md:w-auto shrink-0 flex flex-col gap-3">
            <button 
              onClick={() => setIsQuizOpen(true)}
              className="w-full md:w-auto px-8 py-3.5 bg-foreground text-background rounded-2xl font-semibold hover:bg-foreground/90 hover:shadow-lg transition-all flex items-center justify-center gap-2 group"
            >
              <Brain className="w-5 h-5 text-primary group-hover:scale-110 transition-transform" />
              Take Quick Quiz
            </button>
          </div>
        </div>

        {/* Steps List */}
        <div className="space-y-4">
          <h2 className="text-xl font-serif font-semibold text-foreground px-2 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-primary" /> Learning Journey
          </h2>
          
          {totalSteps === 0 ? (
            <div className="bg-card rounded-3xl border border-border p-12 text-center subtle-shadow mt-4">
              <GraduationCap className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
              <h3 className="text-xl font-semibold text-foreground mb-2">No steps generated yet</h3>
              <p className="text-muted-foreground mb-6">Let AI analyze this skill and create a customized learning path for you.</p>
              <button 
                onClick={() => generateSteps({ id })}
                disabled={isGenerating}
                className="bg-primary text-primary-foreground px-6 py-3 rounded-xl font-medium hover:bg-primary/90 transition-all flex items-center justify-center mx-auto gap-2 min-w-[200px]"
              >
                {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : "Generate Steps"}
              </button>
            </div>
          ) : (
            <div className="bg-card rounded-3xl border border-border p-2 sm:p-4 subtle-shadow">
              {sortedSteps.map((step, index) => (
                <div 
                  key={step.id} 
                  className={cn(
                    "group flex items-start gap-4 p-4 rounded-2xl transition-all duration-300",
                    step.completed ? "bg-secondary/30 opacity-75" : "hover:bg-secondary/40"
                  )}
                >
                  <button 
                    onClick={() => updateStep({ id, stepId: step.id, data: { completed: !step.completed } })}
                    className="mt-1 shrink-0 text-muted-foreground hover:text-primary transition-colors focus:outline-none"
                  >
                    {step.completed ? (
                      <CheckCircle2 className="w-7 h-7 text-emerald-500 fill-emerald-100" />
                    ) : (
                      <Circle className="w-7 h-7" />
                    )}
                  </button>
                  
                  <div className="flex-1 pb-2 border-b border-border/50 group-last:border-0">
                    <div className="flex items-center gap-3 mb-1">
                      <span className="text-xs font-bold text-muted-foreground bg-secondary px-2 py-0.5 rounded uppercase">Step {index + 1}</span>
                      <h3 className={cn("text-lg font-medium transition-all", step.completed ? "text-muted-foreground line-through decoration-1" : "text-foreground")}>
                        {step.title}
                      </h3>
                    </div>
                    {step.description && (
                      <p className="text-muted-foreground text-sm mt-2 leading-relaxed">
                        {step.description}
                      </p>
                    )}
                    {step.resources && (
                      <div className="mt-3 text-sm">
                        <span className="font-semibold text-foreground text-xs uppercase tracking-wide">Resources:</span>
                        <p className="text-primary mt-1">{step.resources}</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <QuizModal 
        isOpen={isQuizOpen} 
        onClose={() => setIsQuizOpen(false)} 
        roadmapId={id} 
        skillName={roadmap.skillName} 
      />
    </div>
  );
}
