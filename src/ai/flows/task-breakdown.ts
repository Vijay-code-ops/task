'use server';

/**
 * @fileOverview AI Task Breakdown flow.
 *
 * Breaks down project requirements into tasks with titles, owners, and deadlines using an LLM.
 * - taskBreakdown - The function to call to initiate the task breakdown process.
 * - TaskBreakdownInput - The input type for the taskBreakdown function.
 * - TaskBreakdownOutput - The return type for the taskBreakdown function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TaskBreakdownInputSchema = z.object({
  projectRequirement: z
    .string()
    .describe('The overall project requirement to break down into tasks.'),
});
export type TaskBreakdownInput = z.infer<typeof TaskBreakdownInputSchema>;

const TaskBreakdownOutputSchema = z.object({
  tasks: z
    .array(
      z.object({
        title: z.string().describe('The title of the task.'),
        owner: z
          .string()
          .describe(
            'The person responsible for completing the task. Should be the name of a person.'
          ),
        deadline: z.string().describe('The deadline for the task (ISO date).'),
      })
    )
    .describe('A list of tasks generated from the project requirement.'),
});
export type TaskBreakdownOutput = z.infer<typeof TaskBreakdownOutputSchema>;

export async function taskBreakdown(input: TaskBreakdownInput): Promise<TaskBreakdownOutput> {
  return taskBreakdownFlow(input);
}

const taskBreakdownPrompt = ai.definePrompt({
  name: 'taskBreakdownPrompt',
  input: {schema: TaskBreakdownInputSchema},
  output: {schema: TaskBreakdownOutputSchema},
  prompt: `You are a project manager. Break down the following project requirement into a list of individual tasks, each with a title, owner, and deadline (in ISO date format).

Project Requirement: {{{projectRequirement}}}

Tasks (JSON format):`,
});

const taskBreakdownFlow = ai.defineFlow(
  {
    name: 'taskBreakdownFlow',
    inputSchema: TaskBreakdownInputSchema,
    outputSchema: TaskBreakdownOutputSchema,
  },
  async input => {
    const {output} = await taskBreakdownPrompt(input);
    return output!;
  }
);
