'use server';

/**
 * @fileOverview Generates a code snippet for a given task and assignee role.
 *
 * - generateCode - A function that handles the code generation process.
 * - GenerateCodeInput - The input type for the generateCode function.
 * - GenerateCodeOutput - The return type for the generateCode function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateCodeInputSchema = z.object({
  taskTitle: z.string().describe('The title of the task.'),
  taskDescription: z.string().describe('The description of the task.'),
  assigneeRole: z
    .string()
    .describe('The role of the person assigned to the task (e.g., "Frontend Developer", "Backend Developer").'),
});
export type GenerateCodeInput = z.infer<typeof GenerateCodeInputSchema>;

const GenerateCodeOutputSchema = z.object({
  code: z
    .string()
    .describe(
      'The generated code snippet for the task, in the appropriate language for the role. The code should be complete and ready to use.'
    ),
});
export type GenerateCodeOutput = z.infer<typeof GenerateCodeOutputSchema>;

export async function generateCode(
  input: GenerateCodeInput
): Promise<GenerateCodeOutput> {
  return generateCodeFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateCodePrompt',
  input: {schema: GenerateCodeInputSchema},
  output: {schema: GenerateCodeOutputSchema},
  prompt: `You are an expert software architect. Your task is to generate a functional code snippet based on a task's title, description, and the role of the assignee.

Determine the most appropriate programming language and framework based on the assignee's role. For example:
- A "Frontend Developer" should get TypeScript with React components.
- A "Backend Developer" should get Node.js/Express or Python/FastAPI code.
- A "Data Scientist" should get Python with Pandas or Scikit-learn.
- A "DevOps Engineer" should get a Dockerfile or a GitHub Actions workflow YAML file.

The generated code should be a complete, well-structured, and production-quality starting point for the developer to build upon. Include comments only where necessary to explain complex logic.

Task Title: {{{taskTitle}}}
Task Description: {{{taskDescription}}}
Assignee Role: {{{assigneeRole}}}

Generate the code snippet now.
`,
});

const generateCodeFlow = ai.defineFlow(
  {
    name: 'generateCodeFlow',
    inputSchema: GenerateCodeInputSchema,
    outputSchema: GenerateCodeOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
