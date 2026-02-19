"use client";

import React, { useState } from "react";
import { UploadZone } from "@/components/mcq/upload-zone";
import { McqPaper } from "@/components/mcq/mcq-paper";
import { generateMcqsFromPdf } from "@/ai/flows/generate-mcqs-from-pdf-flow";
import { fileToBase64 } from "@/lib/file-utils";
import { useToast } from "@/hooks/use-toast";
import { BrainCircuit, Loader2, Sparkles, FileType } from "lucide-react";
import { Progress } from "@/components/ui/progress";

export default function McqGeneratorPage() {
  const [status, setStatus] = useState<"idle" | "uploading" | "generating" | "complete">("idle");
  const [result, setResult] = useState<any>(null);
  const [fileName, setFileName] = useState("");
  const [progress, setProgress] = useState(0);
  const { toast } = useToast();

  const handleFileSelect = async (file: File) => {
    setFileName(file.name);
    try {
      setStatus("generating");
      setProgress(10);
      
      const interval = setInterval(() => {
        setProgress(prev => (prev < 90 ? prev + 1 : prev));
      }, 500);

      const base64 = await fileToBase64(file);
      const output = await generateMcqsFromPdf({ pdfDataUri: base64 });
      
      clearInterval(interval);
      setProgress(100);
      setResult(output);
      setStatus("complete");
      
      toast({
        title: "Success!",
        description: "100 MCQs have been generated from your document.",
      });
    } catch (error: any) {
      setStatus("idle");
      setProgress(0);
      toast({
        variant: "destructive",
        title: "Error generating questions",
        description: error.message || "Failed to process the PDF. Please try again.",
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
    <main className="min-h-screen pb-20 bg-background">
      {/* Header */}
      <header className="no-print bg-white border-b py-4 px-6 md:px-12 flex items-center justify-between sticky top-0 z-50 shadow-sm">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
            <BrainCircuit className="text-white w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
            MCQ Generator Pro
          </h1>
        </div>
        <div className="hidden md:flex items-center gap-6 text-sm font-medium text-muted-foreground">
          <span className="hover:text-primary cursor-pointer transition-colors">How it works</span>
          <span className="hover:text-primary cursor-pointer transition-colors">Features</span>
          <div className="h-4 w-px bg-border" />
          <span className="text-primary font-semibold">AI Powered</span>
        </div>
      </header>

      <div className="container mx-auto px-4 mt-12">
        {status === "idle" && (
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider mb-6">
              <Sparkles className="w-3 h-3" />
              Advanced Question Generation
            </div>
            <h2 className="text-4xl md:text-6xl font-black mb-6 tracking-tight">
              Turn any PDF into <span className="text-primary">100 MCQs</span> Instantly
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-12">
              Our AI analyzes your document and generates comprehensive multiple-choice questions perfect for quizzes, assessments, and study materials.
            </p>
            
            <UploadZone onFileSelect={handleFileSelect} isLoading={false} />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-20">
              {[
                { icon: <FileType className="w-6 h-6" />, title: "PDF Support", desc: "Upload any document format" },
                { icon: <BrainCircuit className="w-6 h-6" />, title: "Reasoning AI", desc: "Complex question synthesis" },
                { icon: <Sparkles className="w-6 h-6" />, title: "100 Questions", desc: "Bulk generation in seconds" },
              ].map((feature, i) => (
                <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-border/50 text-left hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 rounded-xl bg-primary/5 flex items-center justify-center text-primary mb-4">
                    {feature.icon}
                  </div>
                  <h3 className="font-bold mb-1">{feature.title}</h3>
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
              <div className="relative bg-white p-8 rounded-full border shadow-xl">
                <Loader2 className="w-16 h-16 text-primary animate-spin" />
              </div>
            </div>
            <h2 className="text-3xl font-bold mb-4">Crafting Your Paper...</h2>
            <p className="text-muted-foreground mb-12 max-w-md">
              Our AI is reading through <span className="text-foreground font-semibold">{fileName}</span> to identify key concepts and generate 100 high-quality questions.
            </p>
            
            <div className="w-full space-y-4">
              <div className="flex justify-between text-sm font-semibold">
                <span>Generating MCQs</span>
                <span>{progress}%</span>
              </div>
              <Progress value={progress} className="h-3 rounded-full" />
              <div className="grid grid-cols-2 gap-4 pt-4">
                <div className="bg-white p-3 rounded-lg border text-left flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
                  <span className="text-xs font-medium truncate">Extracting text content...</span>
                </div>
                <div className="bg-white p-3 rounded-lg border text-left flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                  <span className="text-xs font-medium truncate">Synthesizing questions...</span>
                </div>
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
