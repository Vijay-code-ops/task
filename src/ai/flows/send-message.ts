'use server';

/**
 * @fileOverview A simple flow to handle sending messages in a discussion.
 *
 * - sendMessage - A function that handles the message sending process.
 * - SendMessageInput - The input type for the sendMessage function.
 * - SendMessageOutput - The return type for the sendMessage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SendMessageInputSchema = z.object({
  message: z.string().describe('The message from the user.'),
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
  prompt: `You are a helpful assistant in a team discussion. A user has sent a message.
For now, just acknowledge and repeat their message back to them.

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
    // For now, we will just echo the message back from the "AI"
    // In the future, this could be a call to a prompt.
    // const {output} = await prompt(input);
    // return output!;
    return { response: `You said: "${input.message}"` };
  }
);
