'use server';
/**
 * @fileOverview A flow to generate a specific number of multiple-choice questions from a PDF document.
 *
 * - generateMcqsFromPdf - A function that handles the MCQ generation process from a PDF.
 * - GenerateMcqsFromPdfInput - The input type for the generateMcqsFromPdf function.
 * - GenerateMcqsFromPdfOutput - The return type for the generateMcqsFromPdf function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import pdf from 'pdf-parse';

// 1. Input Schema for the Flow
const GenerateMcqsFromPdfInputSchema = z.object({
  pdfDataUri: z
    .string()
    .describe(
      "A PDF document, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:application/pdf;base64,<encoded_data>'."
    ),
  count: z.number().min(10).max(100).default(20).describe('The number of questions to generate.'),
});
export type GenerateMcqsFromPdfInput = z.infer<typeof GenerateMcqsFromPdfInputSchema>;

// 2. Output Schema for the Flow
const McqItemSchema = z.object({
  question: z.string().describe('The multiple-choice question.'),
  options: z.array(z.string()).min(4).max(4).describe('Exactly four distinct answer options.'),
  answer: z.string().describe('The correct answer option, which must be one of the values in the "options" array.'),
});

const GenerateMcqsFromPdfOutputSchema = z.object({
  questions: z.array(McqItemSchema).describe('A collection of generated multiple-choice questions.'),
});
export type GenerateMcqsFromPdfOutput = z.infer<typeof GenerateMcqsFromPdfOutputSchema>;

// 3. Tool for PDF Text Extraction
const extractPdfTextTool = ai.defineTool(
  {
    name: 'extractPdfText',
    description: 'Extracts text content from a base64-encoded PDF data URI.',
    inputSchema: z.object({
      pdfDataUri: z.string().describe("A PDF document, as a data URI that must include a MIME type and use Base64 encoding."),
    }),
    outputSchema: z.string().describe('The extracted text content from the PDF.'),
  },
  async (input) => {
    try {
      const parts = input.pdfDataUri.split(',');
      if (parts.length !== 2 || !parts[0].includes('application/pdf')) {
        throw new Error('Invalid PDF format. Please upload a valid PDF file.');
      }
      const base64Content = parts[1];
      const pdfBuffer = Buffer.from(base64Content, 'base64');
      const data = await pdf(pdfBuffer);
      
      if (!data.text || data.text.trim().length === 0) {
        throw new Error('The PDF appears to be empty or contains no readable text.');
      }
      
      // Increased limit to 200,000 characters to support significantly larger documents
      // Gemini 1.5 Flash has a massive context window that can easily handle this.
      return data.text.substring(0, 200000); 
    } catch (error: any) {
      throw new Error(`PDF Extraction Error: ${error.message}`);
    }
  }
);

// 4. Prompt for MCQ Generation
const generateMcqsPrompt = ai.definePrompt({
  name: 'generateMcqsPrompt',
  input: { schema: z.object({ extractedText: z.string(), count: z.number() }) },
  output: { schema: GenerateMcqsFromPdfOutputSchema },
  config: {
    temperature: 0.7,
  },
  prompt: `You are an expert academic examiner. Your task is to generate exactly {{count}} high-quality multiple-choice questions (MCQs) based on the provided text.

Rules:
1. Generate exactly {{count}} questions.
2. Each question must have exactly four distinct, plausible options.
3. The 'answer' field must be an exact string match for one of the items in the 'options' array.
4. Ensure the questions cover the entire span of the text provided, from beginning to end, focusing on core concepts and complex relationships.
5. If the text is long, synthesize questions that require connecting information from different sections.

TEXT:
{{{extractedText}}}`,
});

// 5. Genkit Flow
const generateMcqsFromPdfFlow = ai.defineFlow(
  {
    name: 'generateMcqsFromPdfFlow',
    inputSchema: GenerateMcqsFromPdfInputSchema,
    outputSchema: GenerateMcqsFromPdfOutputSchema,
  },
  async (input) => {
    const extractedText = await extractPdfTextTool({ pdfDataUri: input.pdfDataUri });
    
    const { output } = await generateMcqsPrompt({ 
      extractedText, 
      count: input.count 
    });

    if (!output || !output.questions || output.questions.length === 0) {
      throw new Error('The AI was unable to generate questions from this content. Try a different document.');
    }

    return output;
  }
);

export async function generateMcqsFromPdf(
  input: GenerateMcqsFromPdfInput
): Promise<GenerateMcqsFromPdfOutput> {
  return generateMcqsFromPdfFlow(input);
}
