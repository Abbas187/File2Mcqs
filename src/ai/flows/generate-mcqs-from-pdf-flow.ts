'use server';
/**
 * @fileOverview A flow to generate a specific number of multiple-choice questions from a PDF document.
 *
 * - generateMcqsFromPdf - A function that handles the MCQ generation process from a PDF.
 * - GenerateMcqsFromPdfInput - The input type for the generateMcqsFromPdf function.
 * - GenerateMcqsFromPdfOutput - The return type for the generateMcqsFromPdf function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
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
      pdfDataUri: z.string().describe("A PDF document, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:application/pdf;base64,<encoded_data>'."),
    }),
    outputSchema: z.string().describe('The extracted text content from the PDF.'),
  },
  async (input) => {
    try {
      const parts = input.pdfDataUri.split(',');
      if (parts.length !== 2 || !parts[0].includes('application/pdf')) {
        throw new Error('Invalid PDF data URI format.');
      }
      const base64Content = parts[1];
      const pdfBuffer = Buffer.from(base64Content, 'base64');
      const data = await pdf(pdfBuffer);
      return data.text;
    } catch (error: any) {
      throw new Error(`Failed to extract text from PDF: ${error.message}`);
    }
  }
);

// 4. Prompt for MCQ Generation
const generateMcqsPrompt = ai.definePrompt({
  name: 'generateMcqsPrompt',
  input: { schema: z.object({ extractedText: z.string(), count: z.number() }) },
  output: { schema: GenerateMcqsFromPdfOutputSchema },
  prompt: `You are an expert educator. Your task is to generate exactly {{count}} multiple-choice questions (MCQs) from the provided text.

Rules:
1. Generate exactly {{count}} questions.
2. Each question must have exactly four distinct options.
3. The 'answer' field must exactly match one of the options.
4. Focus on core concepts and important details.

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
    const { output } = await generateMcqsPrompt({ extractedText, count: input.count });

    if (!output) {
      throw new Error('Failed to generate MCQs: No output received.');
    }
    return output;
  }
);

export async function generateMcqsFromPdf(
  input: GenerateMcqsFromPdfInput
): Promise<GenerateMcqsFromPdfOutput> {
  return generateMcqsFromPdfFlow(input);
}
