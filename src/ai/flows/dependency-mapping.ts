'use server';

/**
 * @fileOverview Infers task dependencies and visualizes them, identifying critical paths and blockers.
 *
 * - inferDependencies - A function that handles the dependency inference process.
 * - InferDependenciesInput - The input type for the inferDependencies function.
 * - InferDependenciesOutput - The return type for the inferDependencies function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const InferDependenciesInputSchema = z.object({
  projectDescription: z
    .string()
    .describe('The description of the project including all tasks.'),
});
export type InferDependenciesInput = z.infer<typeof InferDependenciesInputSchema>;

const InferDependenciesOutputSchema = z.object({
  dependencies: z
    .string()
    .describe(
      'A list of task dependencies in the format: Task A -> Task B, where Task A must be completed before Task B.  Each dependency must be on a separate line.'
    ),
  criticalPath: z
    .string()
    .describe('A list of tasks that are on the critical path, separated by commas.'),
  blockers: z.string().describe('A list of tasks that are blocking other tasks, separated by commas.'),
});
export type InferDependenciesOutput = z.infer<typeof InferDependenciesOutputSchema>;

export async function inferDependencies(input: InferDependenciesInput): Promise<InferDependenciesOutput> {
  return inferDependenciesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'inferDependenciesPrompt',
  input: {schema: InferDependenciesInputSchema},
  output: {schema: InferDependenciesOutputSchema},
  prompt: `You are an expert project manager.  Given the following project description, you will infer the task dependencies, identify the critical path, and identify any blockers.

Project Description: {{{projectDescription}}}

Task Dependencies: (List each dependency on a new line in the format: Task A -> Task B)
Critical Path: (List the tasks, separated by commas)
Blockers: (List the tasks, separated by commas)`,
});

const inferDependenciesFlow = ai.defineFlow(
  {
    name: 'inferDependenciesFlow',
    inputSchema: InferDependenciesInputSchema,
    outputSchema: InferDependenciesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input, {model: 'googleai/gemini-1.5-pro-latest'});
    return output!;
  }
);
