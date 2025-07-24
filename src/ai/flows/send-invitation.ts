'use server';

/**
 * @fileOverview Generates a project invitation email.
 *
 * - sendInvitation - A function that generates an invitation.
 * - SendInvitationInput - The input type for the sendInvitation function.
 * - SendInvitationOutput - The return type for the sendInvitation function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SendInvitationInputSchema = z.object({
  email: z.string().email().describe('The email address of the person to invite.'),
  projectName: z.string().describe('The name of the project they are being invited to.'),
});
export type SendInvitationInput = z.infer<typeof SendInvitationInputSchema>;

const SendInvitationOutputSchema = z.object({
  invitationMessage: z.string().describe('The generated invitation message body.'),
});
export type SendInvitationOutput = z.infer<typeof SendInvitationOutputSchema>;

export async function sendInvitation(input: SendInvitationInput): Promise<SendInvitationOutput> {
  return sendInvitationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'sendInvitationPrompt',
  input: {schema: SendInvitationInputSchema},
  output: {schema: SendInvitationOutputSchema},
  prompt: `You are a project manager sending an invitation to a team member.
Generate a friendly and professional invitation message for them to join the project discussion.

Project Name: {{{projectName}}}
Invitee Email: {{{email}}}

The user should be able to copy and paste this message into an email.
The message should include a placeholder for a join link, like [Your Join Link Here].
Keep it concise and welcoming.
`,
});

const sendInvitationFlow = ai.defineFlow(
  {
    name: 'sendInvitationFlow',
    inputSchema: SendInvitationInputSchema,
    outputSchema: SendInvitationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
