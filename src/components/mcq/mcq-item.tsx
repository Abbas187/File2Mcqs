"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { Check, X } from "lucide-react";

interface McqItemProps {
  number: number;
  question: string;
  options: string[];
  answer: string;
  selectedAnswer: string | null;
  onSelect: (option: string) => void;
}

export function McqItem({ 
  number, 
  question, 
  options, 
  answer, 
  selectedAnswer,
  onSelect 
}: McqItemProps) {
  const optionLabels = ["A", "B", "C", "D"];
  const isAnswered = selectedAnswer !== null;

  return (
    <div className="mb-8 p-6 rounded-xl border border-border bg-white shadow-sm transition-all hover:shadow-md print-break-inside-avoid">
      <div className="flex gap-4 mb-4">
        <span className="flex-shrink-0 w-8 h-8 bg-primary/10 text-primary font-bold rounded-full flex items-center justify-center text-sm">
          {number}
        </span>
        <h4 className="text-base md:text-lg font-semibold text-foreground leading-relaxed pt-0.5">
          {question}
        </h4>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pl-0 md:pl-12">
        {options.map((option, idx) => {
          const isSelected = selectedAnswer === option;
          const isCorrect = option === answer;
          const showSuccess = isAnswered && isCorrect;
          const showError = isAnswered && isSelected && !isCorrect;

          return (
            <button
              key={idx}
              disabled={isAnswered}
              onClick={() => onSelect(option)}
              className={cn(
                "group relative p-4 rounded-lg border text-left text-sm transition-all duration-200 flex items-center justify-between",
                !isAnswered && "hover:border-primary hover:bg-primary/5 cursor-pointer",
                showSuccess && "bg-emerald-50 border-emerald-500 text-emerald-900 font-medium",
                showError && "bg-rose-50 border-rose-500 text-rose-900 font-medium",
                isAnswered && !showSuccess && !showError && "bg-muted/30 border-border opacity-70",
                isSelected && !isAnswered && "border-primary bg-primary/5"
              )}
            >
              <div className="flex items-center gap-3">
                <span className={cn(
                  "flex-shrink-0 w-6 h-6 rounded-md flex items-center justify-center text-xs font-bold border",
                  !isAnswered && "border-muted-foreground/30 group-hover:border-primary/50",
                  showSuccess && "bg-emerald-500 border-emerald-500 text-white",
                  showError && "bg-rose-500 border-rose-500 text-white",
                  isAnswered && !showSuccess && !showError && "bg-muted border-border"
                )}>
                  {optionLabels[idx]}
                </span>
                <span>{option}</span>
              </div>
              
              {showSuccess && <Check className="w-4 h-4 text-emerald-600" />}
              {showError && <X className="w-4 h-4 text-rose-600" />}
            </button>
          );
        })}
      </div>

      {isAnswered && (
        <div className={cn(
          "mt-4 ml-0 md:ml-12 p-3 rounded-lg text-xs font-semibold flex items-center gap-2",
          selectedAnswer === answer ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"
        )}>
          {selectedAnswer === answer ? (
            <>
              <Check className="w-4 h-4" />
              Correct! You identified the right answer.
            </>
          ) : (
            <>
              <X className="w-4 h-4" />
              Incorrect. The correct answer was: <span className="underline">{answer}</span>
            </>
          )}
        </div>
      )}
    </div>
  );
}
