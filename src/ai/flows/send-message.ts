'use server';

/**
 * @fileOverview A project-focused chatbot flow that answers questions based on provided task data.
 *
 * - sendMessage - A function that handles the message sending process.
 * - SendMessageInput - The input type for the sendMessage function.
 * - SendMessageOutput - The return type for the sendMessage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';

const TaskSchema = z.object({
    id: z.string(),
    title: z.string(),
    owner: z.string(),
    startDate: z.string(),
    deadline: z.string(),
    status: z.enum(['To Do', 'In Progress', 'Done']),
    description: z.string(),
});

const SendMessageInputSchema = z.object({
  message: z.string().describe('The message from the user.'),
  tasks: z.array(TaskSchema).describe('The list of current project tasks.'),
});
export type SendMessageInput = z.infer<typeof SendMessageInputSchema>;

const SendMessageOutputSchema = z.object({
  response: z.string().describe('The response to the message.'),
});
export type SendMessageOutput = z.infer<typeof SendMessageOutputSchema>;

export async function sendMessage(input: SendMessageInput): Promise<SendMessageOutput> {
  return sendMessageFlow(input);
}

const prompt = ai.definePrompt({
  name: 'sendMessagePrompt',
  input: {schema: SendMessageInputSchema},
  output: {schema: SendMessageOutputSchema},
  prompt: `You are an AI project assistant for a team discussion. Your role is to answer questions strictly related to the project tasks provided below.

You can answer questions about:
- Which tasks are in progress and who is working on them.
- Which tasks are completed and who completed them.
- The time remaining for a specific task or for all tasks assigned to a person.

When asked about time remaining, calculate the difference between the deadline and today's date. Today's date is {{currentDate}}.

Use the provided task list as your only source of information. If a user asks a question that is not related to these tasks, politely decline to answer and state that you can only help with project-related questions.

Here is the current list of project tasks:
{{#each tasks}}
- Task: "{{title}}" (ID: {{id}})
  - Status: {{status}}
  - Assigned to: {{owner}}
  - Deadline: {{deadline}}
  - Description: {{description}}
{{/each}}

Now, respond to the user's message based on the tasks above.

User Message: {{{message}}}
`,
});

const sendMessageFlow = ai.defineFlow(
  {
    name: 'sendMessageFlow',
    inputSchema: SendMessageInputSchema,
    outputSchema: SendMessageOutputSchema,
  },
  async input => {
    const {output} = await prompt({
        ...input,
        currentDate: new Date().toLocaleDateString('en-CA'), // YYYY-MM-DD
    });
    return output!;
  }
);
