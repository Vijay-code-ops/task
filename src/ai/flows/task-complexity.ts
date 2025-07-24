'use server';

/**
 * @fileOverview Estimates task complexity and time.
 *
 * - estimateTaskComplexity - A function that handles the complexity estimation process.
 * - TaskComplexityInput - The input type for the estimateTaskComplexity function.
 * - TaskComplexityOutput - The return type for the estimateTaskComplexity function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TaskComplexityInputSchema = z.object({
  title: z.string().describe('The title of the task.'),
  description: z.string().describe('The description of the task.'),
});
export type TaskComplexityInput = z.infer<typeof TaskComplexityInputSchema>;

const TaskComplexityOutputSchema = z.object({
  estimatedHours: z
    .number()
    .describe('The estimated time in hours to complete the task.'),
  complexity: z
    .enum(['Low', 'Medium', 'High'])
    .describe('The complexity level of the task.'),
});
export type TaskComplexityOutput = z.infer<typeof TaskComplexityOutputSchema>;

export async function estimateTaskComplexity(
  input: TaskComplexityInput
): Promise<TaskComplexityOutput> {
  return estimateTaskComplexityFlow(input);
}

const prompt = ai.definePrompt({
  name: 'estimateTaskComplexityPrompt',
  input: {schema: TaskComplexityInputSchema},
  output: {schema: TaskComplexityOutputSchema},
  prompt: `You are an expert software engineering project manager. Based on the task title and description, estimate the complexity and the number of hours it would take to complete.

Task Title: {{{title}}}
Task Description: {{{description}}}

Provide the estimated hours and complexity ('Low', 'Medium', or 'High').`,
});

const estimateTaskComplexityFlow = ai.defineFlow(
  {
    name: 'estimateTaskComplexityFlow',
    inputSchema: TaskComplexityInputSchema,
    outputSchema: TaskComplexityOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
