"use client";

import React, { useState } from "react";
import { UploadZone } from "@/components/mcq/upload-zone";
import { McqPaper } from "@/components/mcq/mcq-paper";
import { generateMcqsFromPdf } from "@/ai/flows/generate-mcqs-from-pdf-flow";
import { fileToBase64 } from "@/lib/file-utils";
import { useToast } from "@/hooks/use-toast";
import { BrainCircuit, Loader2, Sparkles, FileType, Settings2, Trophy } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export default function McqGeneratorPage() {
  const [status, setStatus] = useState<"idle" | "uploading" | "generating" | "complete">("idle");
  const [result, setResult] = useState<any>(null);
  const [fileName, setFileName] = useState("");
  const [progress, setProgress] = useState(0);
  const [questionCount, setQuestionCount] = useState(20);
  const { toast } = useToast();

  const handleFileSelect = async (file: File) => {
    setFileName(file.name);
    try {
      setStatus("generating");
      setProgress(10);
      
      const interval = setInterval(() => {
        setProgress(prev => (prev < 90 ? prev + 1 : prev));
      }, 800);

      const base64 = await fileToBase64(file);
      const output = await generateMcqsFromPdf({ 
        pdfDataUri: base64,
        count: questionCount 
      });
      
      clearInterval(interval);
      setProgress(100);
      setResult(output);
      setStatus("complete");
      
      toast({
        title: "Paper Ready!",
        description: `Generated ${output.questions.length} questions successfully.`,
      });
    } catch (error: any) {
      setStatus("idle");
      setProgress(0);
      toast({
        variant: "destructive",
        title: "Generation Failed",
        description: error.message || "Could not process the PDF. Please try again.",
      });
    }
  };

  const handleReset = () => {
    setStatus("idle");
    setResult(null);
    setFileName("");
    setProgress(0);
  };

  return (
    <main className="min-h-screen pb-20 bg-background selection:bg-primary/10">
      {/* Header */}
      <header className="no-print bg-white/80 backdrop-blur-md border-b py-4 px-6 md:px-12 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
            <BrainCircuit className="text-white w-6 h-6" />
          </div>
          <h1 className="text-xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
            MCQ PRO
          </h1>
        </div>
        <div className="hidden md:flex items-center gap-6">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground/60">
            <Sparkles className="w-4 h-4 text-primary" />
            AI Assessment Engine
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 mt-12">
        {status === "idle" && (
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-black uppercase tracking-widest mb-6">
                <Sparkles className="w-3 h-3" />
                Next-Gen Learning
              </div>
              <h2 className="text-4xl md:text-6xl font-black mb-6 tracking-tight leading-[1.1]">
                <span className="text-secondary">Turn your PDF into</span> <br />
                <span className="text-primary italic">Interactive Tests</span>
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Select your desired question count, upload your study material, and get a professional assessment paper in seconds.
              </p>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
              {/* Settings Card */}
              <div className="lg:col-span-1 bg-white p-8 rounded-2xl shadow-xl border border-border space-y-8">
                <div className="flex items-center gap-2 mb-2">
                  <Settings2 className="w-5 h-5 text-primary" />
                  <h3 className="font-black text-lg">Test Settings</h3>
                </div>
                
                <div className="space-y-6">
                  <div className="space-y-4">
                    <div className="flex justify-between items-end">
                      <Label className="text-sm font-bold text-muted-foreground uppercase tracking-wider">
                        Question Count
                      </Label>
                      <span className="text-3xl font-black text-primary">{questionCount}</span>
                    </div>
                    <Slider
                      value={[questionCount]}
                      onValueChange={(vals) => setQuestionCount(vals[0])}
                      min={10}
                      max={100}
                      step={5}
                      className="py-4"
                    />
                    <div className="flex justify-between text-[10px] font-bold text-muted-foreground/50 uppercase">
                      <span>10 Min</span>
                      <span>100 Max</span>
                    </div>
                  </div>
                  
                  <div className="p-4 rounded-xl bg-muted/50 border border-dashed text-xs text-muted-foreground leading-relaxed">
                    <p>Higher counts may take longer to generate as our AI carefully synthesizes each unique question from your material.</p>
                  </div>
                </div>
              </div>

              {/* Upload Zone */}
              <div className="lg:col-span-2">
                <UploadZone onFileSelect={handleFileSelect} isLoading={false} />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-20">
              {[
                { icon: <FileType className="w-6 h-6" />, title: "Precision Parsing", desc: "Extracts deep knowledge from complex academic PDFs." },
                { icon: <BrainCircuit className="w-6 h-6" />, title: "Logical Reasoning", desc: "Generates distractors that challenge your understanding." },
                { icon: <Trophy className="w-6 h-6" />, title: "Instant Feedback", desc: "Learn as you go with real-time scoring and corrections." },
              ].map((feature, i) => (
                <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-border/50 text-left hover:shadow-md transition-all hover:-translate-y-1">
                  <div className="w-12 h-12 rounded-xl bg-primary/5 flex items-center justify-center text-primary mb-4">
                    {feature.icon}
                  </div>
                  <h3 className="font-black mb-1">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {status === "generating" && (
          <div className="max-w-2xl mx-auto flex flex-col items-center justify-center py-20 text-center">
            <div className="relative mb-12">
              <div className="absolute inset-0 bg-primary/20 rounded-full blur-3xl animate-pulse" />
              <div className="relative bg-white p-8 rounded-full border border-primary/20 shadow-2xl">
                <Loader2 className="w-16 h-16 text-primary animate-spin" />
              </div>
            </div>
            <h2 className="text-3xl font-black mb-4">Synthesizing {questionCount} Questions</h2>
            <p className="text-muted-foreground mb-12 max-w-md">
              AI is analyzing <span className="text-foreground font-bold">{fileName}</span> to build your custom assessment.
            </p>
            
            <div className="w-full space-y-6">
              <div className="flex justify-between text-sm font-black text-primary uppercase tracking-widest">
                <span>Engaging AI Core</span>
                <span>{progress}%</span>
              </div>
              <Progress value={progress} className="h-4 rounded-full" />
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  "Deep Scanning Text...",
                  "Validating Answer Key...",
                  "Structuring Logic...",
                  "Finalizing Exam..."
                ].map((task, i) => (
                  <div key={i} className="bg-white p-4 rounded-xl border border-border flex items-center gap-3">
                    <div className={cn(
                      "w-2 h-2 rounded-full",
                      progress > (i + 1) * 25 ? "bg-emerald-500" : "bg-primary animate-pulse"
                    )} />
                    <span className="text-xs font-bold text-muted-foreground">{task}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {status === "complete" && result && (
          <McqPaper 
            data={result} 
            fileName={fileName} 
            onReset={handleReset} 
          />
        )}
      </div>
    </main>
  );
}
