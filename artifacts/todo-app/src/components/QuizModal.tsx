import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, Brain, CheckCircle2, XCircle, ArrowRight, RotateCcw, Trophy } from "lucide-react";
import confetti from "canvas-confetti";
import { useQuizQuestions, useGenerateQuizQuestions, useSubmitAttempt } from "@/hooks/use-quiz";
import { cn } from "@/lib/utils";

interface QuizModalProps {
  isOpen: boolean;
  onClose: () => void;
  roadmapId: number;
  skillName: string;
}

export function QuizModal({ isOpen, onClose, roadmapId, skillName }: QuizModalProps) {
  const { data: questions = [], isLoading: isLoadingQuestions } = useQuizQuestions(roadmapId);
  const { mutateAsync: generateQuiz, isPending: isGenerating } = useGenerateQuizQuestions();
  const { mutateAsync: submitAttempt } = useSubmitAttempt();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  // Reset state when modal opens
  useEffect(() => {
    if (isOpen) {
      setCurrentIndex(0);
      setSelectedAnswer(null);
      setScore(0);
      setIsFinished(false);
    }
  }, [isOpen]);

  const handleGenerate = async () => {
    await generateQuiz({ id: roadmapId });
    setCurrentIndex(0);
    setSelectedAnswer(null);
    setScore(0);
    setIsFinished(false);
  };

  const handleAnswer = (optionIndex: number) => {
    if (selectedAnswer !== null) return; // Prevent double clicking
    
    setSelectedAnswer(optionIndex);
    
    const isCorrect = optionIndex === questions[currentIndex].correctAnswer;
    if (isCorrect) {
      setScore(s => s + 1);
    }
  };

  const handleNext = async () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(curr => curr + 1);
      setSelectedAnswer(null);
    } else {
      // Finish quiz
      const finalScore = score + (selectedAnswer === questions[currentIndex].correctAnswer ? 1 : 0);
      setIsFinished(true);
      
      // Celebration if score is good
      if (finalScore / questions.length >= 0.7) {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#d98a6c', '#f0e5d8', '#4a3c31']
        });
      }

      await submitAttempt({
        id: roadmapId,
        data: { score: finalScore, total: questions.length }
      });
    }
  };

  if (!isOpen) return null;

  const currentQ = questions[currentIndex];
  const hasQuestions = questions.length > 0;
  const isAnswered = selectedAnswer !== null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      <motion.div 
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="absolute inset-0 bg-foreground/30 backdrop-blur-sm"
        onClick={onClose}
      />

      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="bg-card w-full max-w-2xl rounded-3xl shadow-2xl border border-border overflow-hidden relative z-10 flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-6 border-b border-border bg-secondary/20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Brain className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-foreground leading-tight">{skillName}</h3>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Quick Quiz</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-secondary rounded-full transition-colors text-muted-foreground">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-8 overflow-y-auto flex-1 hide-scrollbar">
          {isLoadingQuestions ? (
             <div className="py-20 flex flex-col items-center justify-center">
               <Loader2 className="w-8 h-8 animate-spin text-primary mb-4" />
               <p className="text-muted-foreground font-medium">Loading quiz...</p>
             </div>
          ) : !hasQuestions ? (
            <div className="py-16 flex flex-col items-center text-center">
              <div className="w-20 h-20 bg-secondary rounded-full flex items-center justify-center mb-6">
                <Sparkles className="w-10 h-10 text-primary" />
              </div>
              <h2 className="text-2xl font-serif font-bold text-foreground mb-2">Ready to test your knowledge?</h2>
              <p className="text-muted-foreground max-w-md mx-auto mb-8">
                AI will generate a quick, personalized multiple-choice quiz based on this roadmap to test your retention.
              </p>
              <button
                onClick={handleGenerate}
                disabled={isGenerating}
                className="px-8 py-4 rounded-2xl bg-foreground text-background font-semibold hover:bg-foreground/90 hover:shadow-lg transition-all flex items-center gap-2 disabled:opacity-50"
              >
                {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Brain className="w-5 h-5" />}
                {isGenerating ? "Generating questions..." : "Generate Quiz Now"}
              </button>
            </div>
          ) : isFinished ? (
            <div className="py-12 flex flex-col items-center text-center animate-in fade-in zoom-in duration-500">
              <div className="w-24 h-24 bg-secondary rounded-full flex items-center justify-center mb-6">
                <Trophy className="w-12 h-12 text-primary" />
              </div>
              <h2 className="text-3xl font-serif font-bold text-foreground mb-2">Quiz Complete!</h2>
              <p className="text-muted-foreground mb-8">You scored</p>
              
              <div className="text-6xl font-bold text-foreground mb-10 flex items-baseline gap-2">
                {score} <span className="text-2xl text-muted-foreground font-medium">/ {questions.length}</span>
              </div>

              <div className="flex gap-4 w-full max-w-sm">
                <button onClick={handleGenerate} className="flex-1 py-3.5 rounded-xl border-2 border-border font-medium hover:bg-secondary transition-colors flex items-center justify-center gap-2">
                  <RotateCcw className="w-4 h-4" /> Retake
                </button>
                <button onClick={onClose} className="flex-1 py-3.5 rounded-xl bg-primary text-primary-foreground font-medium hover:bg-primary/90 hover:shadow-md transition-all">
                  Done
                </button>
              </div>
            </div>
          ) : (
            <div className="animate-in slide-in-from-right-8 fade-in duration-300">
              {/* Progress */}
              <div className="mb-8">
                <div className="flex justify-between text-sm font-medium mb-2">
                  <span className="text-muted-foreground">Question {currentIndex + 1} of {questions.length}</span>
                  <span className="text-primary">{Math.round((currentIndex / questions.length) * 100)}%</span>
                </div>
                <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-primary transition-all duration-500 ease-out"
                    style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
                  />
                </div>
              </div>

              <h2 className="text-xl sm:text-2xl font-serif font-bold text-foreground mb-8 leading-relaxed">
                {currentQ.question}
              </h2>

              <div className="space-y-3">
                {currentQ.options.map((opt, idx) => {
                  const isSelected = selectedAnswer === idx;
                  const isCorrectAnswer = idx === currentQ.correctAnswer;
                  
                  let stateClass = "bg-card hover:bg-secondary/50 border-border hover:border-primary/40";
                  if (isAnswered) {
                    if (isCorrectAnswer) stateClass = "bg-emerald-50 border-emerald-200 text-emerald-900";
                    else if (isSelected && !isCorrectAnswer) stateClass = "bg-destructive/10 border-destructive/20 text-destructive";
                    else stateClass = "bg-card border-border opacity-50";
                  }

                  return (
                    <button
                      key={idx}
                      onClick={() => handleAnswer(idx)}
                      disabled={isAnswered}
                      className={cn(
                        "w-full text-left p-4 sm:p-5 rounded-2xl border-2 transition-all duration-200 flex items-center justify-between group",
                        stateClass
                      )}
                    >
                      <span className="font-medium pr-4">{opt}</span>
                      {isAnswered && isCorrectAnswer && <CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0" />}
                      {isAnswered && isSelected && !isCorrectAnswer && <XCircle className="w-6 h-6 text-destructive shrink-0" />}
                    </button>
                  );
                })}
              </div>

              <AnimatePresence>
                {isAnswered && currentQ.explanation && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0, marginTop: 0 }}
                    animate={{ opacity: 1, height: "auto", marginTop: 24 }}
                    className="overflow-hidden"
                  >
                    <div className="p-5 bg-primary/5 border border-primary/10 rounded-2xl text-foreground text-sm leading-relaxed">
                      <strong className="font-semibold block mb-1">Explanation:</strong>
                      {currentQ.explanation}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Footer actions */}
        {hasQuestions && !isFinished && (
          <div className="p-4 sm:p-6 border-t border-border bg-card flex justify-end">
             <button
                onClick={handleNext}
                disabled={!isAnswered}
                className="px-8 py-3 rounded-xl bg-foreground text-background font-semibold hover:bg-foreground/90 transition-all disabled:opacity-30 flex items-center gap-2"
              >
                {currentIndex === questions.length - 1 ? "Finish Quiz" : "Next Question"}
                <ArrowRight className="w-4 h-4" />
              </button>
          </div>
        )}
      </motion.div>
    </div>
  );
}
