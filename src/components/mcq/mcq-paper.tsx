"use client";

import React, { useState, useMemo } from "react";
import { McqItem } from "./mcq-item";
import { Button } from "@/components/ui/button";
import { Printer, RotateCcw, Trophy, CheckCircle2, AlertCircle } from "lucide-react";
import { GenerateMcqsFromPdfOutput } from "@/ai/flows/generate-mcqs-from-pdf-flow";
import { Progress } from "@/components/ui/progress";

interface McqPaperProps {
  data: GenerateMcqsFromPdfOutput;
  fileName: string;
  onReset: () => void;
}

export function McqPaper({ data, fileName, onReset }: McqPaperProps) {
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});

  const handleSelect = (index: number, option: string) => {
    setUserAnswers(prev => ({ ...prev, [index]: option }));
  };

  const stats = useMemo(() => {
    const total = data.questions.length;
    const answered = Object.keys(userAnswers).length;
    const correct = data.questions.filter((q, i) => userAnswers[i] === q.answer).length;
    const score = total > 0 ? Math.round((correct / total) * 100) : 0;
    
    return { total, answered, correct, score };
  }, [data.questions, userAnswers]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="w-full max-w-5xl mx-auto py-8 px-4">
      {/* Test Stats Header - Sticky */}
      <div className="no-print mb-8 bg-white/80 backdrop-blur-md p-6 rounded-2xl shadow-lg border border-primary/10 sticky top-20 z-40">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-center">
          <div className="col-span-1 md:col-span-2 space-y-2">
            <div className="flex items-center justify-between text-sm mb-1">
              <span className="font-bold flex items-center gap-2">
                <Trophy className="w-4 h-4 text-yellow-500" />
                Score: {stats.score}%
              </span>
              <span className="text-muted-foreground font-medium">
                {stats.answered} of {stats.total} answered
              </span>
            </div>
            <Progress value={(stats.answered / stats.total) * 100} className="h-2" />
          </div>
          
          <div className="flex items-center gap-4 justify-end col-span-1 md:col-span-2">
            <div className="hidden sm:flex flex-col items-end mr-4">
              <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> {stats.correct} Correct
              </span>
              <span className="text-xs font-bold text-rose-600 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> {stats.answered - stats.correct} Incorrect
              </span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handlePrint}
              className="gap-2"
            >
              <Printer className="w-4 h-4" />
              Print Result
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={onReset}
              className="gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </Button>
          </div>
        </div>
      </div>

      {/* Actual Paper Content */}
      <div className="bg-white p-6 md:p-12 rounded-2xl shadow-xl border border-border min-h-[1000px] relative">
        <div className="text-center border-b-2 border-primary/20 pb-8 mb-12">
          <h1 className="text-2xl md:text-3xl font-black text-primary uppercase tracking-tight mb-2">
            Assessment: {fileName.replace('.pdf', '')}
          </h1>
          <div className="flex flex-wrap justify-center gap-4 md:gap-8 text-xs md:text-sm font-bold text-muted-foreground">
            <span className="bg-muted px-3 py-1 rounded-full">Total Questions: {stats.total}</span>
            <span className="bg-muted px-3 py-1 rounded-full">Subject: AI PDF Analysis</span>
            <span className="bg-muted px-3 py-1 rounded-full text-primary">Score: {stats.score}/100</span>
          </div>
        </div>

        <div className="space-y-6">
          {data.questions.map((q, index) => (
            <McqItem
              key={index}
              number={index + 1}
              question={q.question}
              options={q.options}
              answer={q.answer}
              selectedAnswer={userAnswers[index] || null}
              onSelect={(option) => handleSelect(index, option)}
            />
          ))}
        </div>

        <div className="mt-16 pt-8 border-t text-center text-sm text-muted-foreground italic flex flex-col items-center gap-4">
          <p>--- End of Assessment ---</p>
          {stats.answered === stats.total && (
            <div className="bg-primary/5 p-8 rounded-2xl border border-primary/20 max-w-md w-full">
              <Trophy className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
              <h3 className="text-2xl font-black text-primary mb-2">Test Complete!</h3>
              <p className="text-lg font-bold mb-4">Final Score: {stats.score}/100</p>
              <Button onClick={onReset} className="w-full">
                Try Another Document
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
