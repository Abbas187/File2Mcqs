"use client";

import React, { useState } from "react";
import { McqItem } from "./mcq-item";
import { Button } from "@/components/ui/button";
import { Download, Printer, Eye, EyeOff, RotateCcw } from "lucide-react";
import { GenerateMcqsFromPdfOutput } from "@/ai/flows/generate-mcqs-from-pdf-flow";

interface McqPaperProps {
  data: GenerateMcqsFromPdfOutput;
  fileName: string;
  onReset: () => void;
}

export function McqPaper({ data, fileName, onReset }: McqPaperProps) {
  const [showAnswers, setShowAnswers] = useState(false);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="w-full max-w-5xl mx-auto py-8">
      {/* Controls - Hidden on Print */}
      <div className="no-print flex flex-col md:flex-row items-center justify-between gap-4 mb-8 bg-white p-6 rounded-xl shadow-sm border sticky top-4 z-10">
        <div>
          <h2 className="text-xl font-bold text-primary">Generated Paper</h2>
          <p className="text-sm text-muted-foreground truncate max-w-[300px]">
            Source: {fileName}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowAnswers(!showAnswers)}
            className="gap-2 border-primary/20 hover:bg-primary/5"
          >
            {showAnswers ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            {showAnswers ? "Hide Answers" : "Show Answers"}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={handlePrint}
            className="gap-2"
          >
            <Printer className="w-4 h-4" />
            Print Paper
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={onReset}
            className="gap-2 border-destructive/20 text-destructive hover:bg-destructive/5"
          >
            <RotateCcw className="w-4 h-4" />
            Start Over
          </Button>
        </div>
      </div>

      {/* Actual Paper Content */}
      <div className="bg-white p-8 md:p-16 rounded-xl shadow-lg border min-h-[1000px] relative">
        <div className="text-center border-b-2 border-primary pb-8 mb-12">
          <h1 className="text-3xl font-black text-primary uppercase tracking-wider mb-2">
            Assessment Test Paper
          </h1>
          <div className="flex justify-center gap-8 text-sm font-semibold text-muted-foreground">
            <span>Subject: PDF Analysis</span>
            <span>Total Questions: 100</span>
            <span>Duration: 120 Minutes</span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-y-2">
          {data.questions.map((q, index) => (
            <McqItem
              key={index}
              number={index + 1}
              question={q.question}
              options={q.options}
              answer={q.answer}
              showAnswers={showAnswers}
            />
          ))}
        </div>

        <div className="mt-16 pt-8 border-t text-center text-sm text-muted-foreground italic">
          --- End of Question Paper ---
        </div>
      </div>
    </div>
  );
}
