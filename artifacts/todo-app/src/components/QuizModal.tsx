import React, { useState } from "react"
import { Dialog, DialogContent } from "./ui/dialog"
import { Button } from "./ui/button"
import { Progress } from "./ui/progress"
import type { QuizQuestion } from "@workspace/api-client-react"

interface QuizModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  questions: QuizQuestion[];
  onComplete: (score: number, total: number) => void;
}

export function QuizModal({ open, onOpenChange, questions, onComplete }: QuizModalProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [showAnswer, setShowAnswer] = useState(false)
  const [score, setScore] = useState(0)
  const [finished, setFinished] = useState(false)

  if (!questions || questions.length === 0) return null;

  const currentQ = questions[currentIndex]

  const handleSelect = (idx: number) => {
    if (showAnswer) return
    setSelected(idx)
    setShowAnswer(true)
    if (idx === currentQ.correctAnswer) {
      setScore(s => s + 1)
    }
  }

  const next = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(i => i + 1)
      setSelected(null)
      setShowAnswer(false)
    } else {
      setFinished(true)
      onComplete(score, questions.length)
    }
  }

  const reset = () => {
    setCurrentIndex(0)
    setSelected(null)
    setShowAnswer(false)
    setScore(0)
    setFinished(false)
  }

  const progress = ((currentIndex + (finished ? 1 : 0)) / questions.length) * 100

  return (
    <Dialog open={open} onOpenChange={(v) => { if(!v) reset(); onOpenChange(v) }}>
      <DialogContent className="max-w-2xl p-0 overflow-hidden bg-background">
        <div className="p-6 md:p-10">
          <Progress value={progress} className="h-2 mb-8" />

          {finished ? (
            <div className="text-center space-y-6 py-8 animate-in zoom-in-95">
              <div className="text-7xl mb-4">🏆</div>
              <h2 className="font-serif text-4xl font-bold">Quiz Complete!</h2>
              <div className="text-2xl">
                You scored <span className="font-bold text-primary">{score}</span> out of {questions.length}
              </div>
              <Button onClick={() => onOpenChange(false)} size="lg" className="mt-8">Return to Roadmap</Button>
            </div>
          ) : (
            <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-300" key={currentIndex}>
              <div>
                <div className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-2">Question {currentIndex + 1} of {questions.length}</div>
                <h3 className="text-2xl font-serif font-bold leading-snug">{currentQ.question}</h3>
              </div>

              <div className="space-y-3">
                {currentQ.options.map((opt, idx) => {
                  let btnClass = "bg-secondary/50 border-transparent hover:bg-secondary hover:border-primary/50 text-left"
                  
                  if (showAnswer) {
                    if (idx === currentQ.correctAnswer) {
                      btnClass = "bg-emerald-500 border-emerald-600 text-white shadow-md shadow-emerald-500/20"
                    } else if (idx === selected) {
                      btnClass = "bg-destructive border-destructive text-white"
                    } else {
                      btnClass = "opacity-50 bg-secondary border-transparent"
                    }
                  } else if (idx === selected) {
                    btnClass = "bg-primary text-white"
                  }

                  return (
                    <button
                      key={idx}
                      onClick={() => handleSelect(idx)}
                      disabled={showAnswer}
                      className={`w-full p-4 rounded-xl border-2 transition-all duration-300 ${btnClass}`}
                    >
                      {opt}
                    </button>
                  )
                })}
              </div>

              {showAnswer && (
                <div className="animate-in fade-in slide-in-from-bottom-2 p-6 rounded-2xl bg-primary/10 border border-primary/20 text-primary-foreground">
                  <div className="font-bold mb-1 text-foreground">Explanation</div>
                  <p className="text-foreground/80">{currentQ.explanation}</p>
                  <Button onClick={next} className="mt-6 w-full shadow-lg">
                    {currentIndex < questions.length - 1 ? "Next Question" : "Finish Quiz"}
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
