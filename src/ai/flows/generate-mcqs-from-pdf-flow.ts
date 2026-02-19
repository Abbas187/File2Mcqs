'use server';
/**
 * @fileOverview A flow to generate multiple-choice questions from a PDF document.
 *
 * - generateMcqsFromPdf - A function that handles the MCQ generation process from a PDF.
 * - GenerateMcqsFromPdfInput - The input type for the generateMcqsFromPdf function.
 * - GenerateMcqsFromPdfOutput - The return type for the generateMcqsFromPdf function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import * as pdfParse from 'pdf-parse';

// 1. Input Schema for the Flow
const GenerateMcqsFromPdfInputSchema = z.object({
  pdfDataUri: z
    .string()
    .describe(
      "A PDF document, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:application/pdf;base64,<encoded_data>'."
    ),
});
export type GenerateMcqsFromPdfInput = z.infer<typeof GenerateMcqsFromPdfInputSchema>;

// 2. Output Schema for the Flow
const McqItemSchema = z.object({
  question: z.string().describe('The multiple-choice question.'),
  options: z.array(z.string()).min(4).max(4).describe('Exactly four distinct answer options.'),
  answer: z.string().describe('The correct answer option, which must be one of the values in the "options" array.'),
});

const GenerateMcqsFromPdfOutputSchema = z.object({
  questions: z.array(McqItemSchema).min(100).max(100).describe('Exactly 100 generated multiple-choice questions.'),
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
      if (parts.length !== 2 || !parts[0].startsWith('data:application/pdf;base64')) {
        throw new Error('Invalid PDF data URI format.');
      }
      const base64Content = parts[1];
      const pdfBuffer = Buffer.from(base64Content, 'base64');
      const data = await pdfParse(pdfBuffer);
      return data.text;
    } catch (error: any) {
      console.error('Error extracting text from PDF:', error);
      throw new Error(`Failed to extract text from PDF: ${error.message}`);
    }
  }
);

// 4. Prompt for MCQ Generation
const generateMcqsPrompt = ai.definePrompt({
  name: 'generateMcqsPrompt',
  input: { schema: z.object({ extractedText: z.string() }) },
  output: { schema: GenerateMcqsFromPdfOutputSchema },
  prompt: `You are an expert educator and question designer. Your task is to generate 100 multiple-choice questions (MCQs) from the provided text.

Here are the rules you must follow:
1. Generate exactly 100 multiple-choice questions.
2. Each question must have four distinct answer options.
3. Only one of the options must be the correct answer.
4. The correct answer must be explicitly stated in the 'answer' field, and it must exactly match one of the options.
5. Focus on important details, facts, and concepts from the provided text to create comprehensive and relevant questions.
6. The output must be a valid JSON object matching the following schema:
\`\`\`json
{{{jsonSchema GenerateMcqsFromPdfOutputSchema}}}
\`\`\`

Here is the text from which to generate the questions:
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
    // 1. Extract text from the PDF using the tool
    const extractedText = await extractPdfTextTool(input);

    // 2. Generate MCQs using the prompt with the extracted text
    const { output } = await generateMcqsPrompt({ extractedText });

    if (!output) {
      throw new Error('Failed to generate MCQs: No output received from the model.');
    }
    return output;
  }
);

// Wrapper function to be exported
export async function generateMcqsFromPdf(
  input: GenerateMcqsFromPdfInput
): Promise<GenerateMcqsFromPdfOutput> {
  return generateMcqsFromPdfFlow(input);
}
