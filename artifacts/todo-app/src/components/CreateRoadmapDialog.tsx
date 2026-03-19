import { useState } from "react";
import { Plus, X, Sparkles, Loader2 } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useCreateNewRoadmap, useGenerateRoadmapSteps } from "@/hooks/use-roadmaps";
import { cn } from "@/lib/utils";

export function CreateRoadmapDialog({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [skillName, setSkillName] = useState("");
  const [description, setDescription] = useState("");
  const [targetDate, setTargetDate] = useState("");

  const { mutateAsync: createRoadmap, isPending: isCreating } = useCreateNewRoadmap();
  const { mutateAsync: generateSteps, isPending: isGenerating } = useGenerateRoadmapSteps();

  const isPending = isCreating || isGenerating;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!skillName.trim()) return;

    try {
      // 1. Create the base roadmap
      const roadmap = await createRoadmap({
        data: {
          skillName,
          description: description || undefined,
          targetDate: targetDate || undefined,
        }
      });

      // 2. Immediately ask AI to generate steps
      await generateSteps({ id: roadmap.id });
      
      // Close and reset
      onClose();
      setSkillName("");
      setDescription("");
      setTargetDate("");
    } catch (error) {
      console.error("Failed to create roadmap:", error);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            onClick={!isPending ? onClose : undefined}
            className="absolute inset-0 bg-foreground/20 backdrop-blur-sm"
          />
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            className="bg-card w-full max-w-lg rounded-3xl shadow-2xl border border-border p-6 relative z-10 overflow-hidden"
          >
            {isPending && (
              <div className="absolute inset-0 bg-card/80 backdrop-blur-sm z-20 flex flex-col items-center justify-center">
                <div className="w-16 h-16 relative">
                  <div className="absolute inset-0 rounded-full border-4 border-primary/20" />
                  <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin" />
                </div>
                <p className="mt-6 text-lg font-serif font-medium text-foreground">
                  {isGenerating ? "AI is crafting your journey..." : "Creating roadmap..."}
                </p>
                <p className="text-sm text-muted-foreground mt-2">This usually takes a few seconds.</p>
              </div>
            )}

            <button 
              onClick={onClose}
              disabled={isPending}
              className="absolute top-4 right-4 p-2 text-muted-foreground hover:bg-secondary rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-2xl font-serif font-semibold text-foreground mb-1">New Skill Roadmap</h2>
            <p className="text-muted-foreground text-sm mb-6">Let AI create a step-by-step path for whatever you want to learn.</p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5 pl-1">What do you want to learn?</label>
                <input 
                  autoFocus
                  type="text"
                  placeholder="e.g. Conversational French, React Native, Pottery..."
                  value={skillName}
                  onChange={e => setSkillName(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl bg-secondary/30 border border-border focus:bg-card focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5 pl-1">Why? (Optional context for AI)</label>
                <textarea 
                  placeholder="e.g. I have a trip to Paris in 3 months..."
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-3 rounded-2xl bg-secondary/30 border border-border focus:bg-card focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5 pl-1">Target Date (Optional)</label>
                <input 
                  type="date"
                  value={targetDate}
                  onChange={e => setTargetDate(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl bg-secondary/30 border border-border focus:bg-card focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                />
              </div>

              <div className="pt-4">
                <button 
                  type="submit"
                  disabled={!skillName.trim() || isPending}
                  className="w-full py-4 rounded-2xl bg-foreground text-background font-semibold flex items-center justify-center gap-2 hover:bg-foreground/90 hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed group"
                >
                  <Sparkles className="w-5 h-5 text-primary group-hover:animate-pulse" />
                  Generate My Path
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
