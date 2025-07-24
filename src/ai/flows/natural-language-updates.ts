'use server';

/**
 * @fileOverview Processes natural language updates for task management.
 *
 * - processNaturalLanguageUpdate - Processes natural language input to update task details.
 * - NaturalLanguageUpdateInput - The input type for the processNaturalLanguageUpdate function.
 * - NaturalLanguageUpdateOutput - The return type for the processNaturalLanguageUpdate function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const NaturalLanguageUpdateInputSchema = z.object({
  message: z.string().describe('The natural language message describing the update.'),
  taskId: z.string().describe('The ID of the task to be updated.'),
  availableAssignees: z.array(z.string()).describe('List of available assignees for tasks.'),
  currentStatus: z.string().describe('The current status of the task.'),
});
export type NaturalLanguageUpdateInput = z.infer<typeof NaturalLanguageUpdateInputSchema>;

const NaturalLanguageUpdateOutputSchema = z.object({
  updatedTaskDetails: z.string().describe('A summary of the updates to the task.'),
  newStatus: z.string().describe('The new status of the task after the update.'),
  assignedTo: z.string().optional().describe('The assignee of the task, if updated.'),
});
export type NaturalLanguageUpdateOutput = z.infer<typeof NaturalLanguageUpdateOutputSchema>;

export async function processNaturalLanguageUpdate(input: NaturalLanguageUpdateInput): Promise<NaturalLanguageUpdateOutput> {
  return processNaturalLanguageUpdateFlow(input);
}

const prompt = ai.definePrompt({
  name: 'naturalLanguageUpdatePrompt',
  input: {schema: NaturalLanguageUpdateInputSchema},
  output: {schema: NaturalLanguageUpdateOutputSchema},
  prompt: `You are a task management assistant. You will receive a natural language message, the task ID, a list of available assignees, and the current task status. Your job is to parse the message, update the task details, and return a summary of the updates.

Message: {{{message}}}
Task ID: {{{taskId}}}
Available Assignees: {{#each availableAssignees}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}
Current Status: {{{currentStatus}}}

Based on the message, determine if the task status needs to be changed. If the message indicates a change in assignee, make sure the new assignee is in the list of available assignees. If the message does not contain the new assignee, return null.

Return the updated task details, the new status (if changed), and the assigned user (if changed). If task assignee is unchanged, the value should be null.
`,
});

const processNaturalLanguageUpdateFlow = ai.defineFlow(
  {
    name: 'processNaturalLanguageUpdateFlow',
    inputSchema: NaturalLanguageUpdateInputSchema,
    outputSchema: NaturalLanguageUpdateOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
