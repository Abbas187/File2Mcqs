"use client";

import React from "react";
import { Card } from "@/components/ui/card";

interface McqItemProps {
  number: number;
  question: string;
  options: string[];
  answer: string;
  showAnswers?: boolean;
}

export function McqItem({ number, question, options, answer, showAnswers }: McqItemProps) {
  const optionLabels = ["A", "B", "C", "D"];

  return (
    <div className="mb-8 print-break-inside-avoid">
      <div className="flex gap-4 mb-3">
        <span className="flex-shrink-0 w-8 h-8 bg-primary/10 text-primary font-bold rounded-full flex items-center justify-center text-sm">
          {number}
        </span>
        <h4 className="text-base font-semibold text-foreground leading-relaxed pt-1">
          {question}
        </h4>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pl-12">
        {options.map((option, idx) => (
          <div
            key={idx}
            className={`p-3 rounded-lg border text-sm transition-colors ${
              showAnswers && option === answer
                ? "bg-secondary/10 border-secondary text-secondary font-medium"
                : "bg-white border-border"
            }`}
          >
            <span className="font-bold mr-2">{optionLabels[idx]}.</span>
            {option}
          </div>
        ))}
      </div>
      {showAnswers && (
        <div className="mt-2 pl-12 text-xs font-semibold text-secondary flex items-center gap-2">
          <span>Correct Answer:</span>
          <span className="px-2 py-0.5 bg-secondary text-white rounded">
            {answer}
          </span>
        </div>
      )}
    </div>
  );
}
