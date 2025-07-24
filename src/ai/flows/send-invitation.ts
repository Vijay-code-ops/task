'use server';

/**
 * @fileOverview Generates and "sends" a project invitation email.
 *
 * - sendInvitation - A function that handles generating an invitation and join link.
 * - SendInvitationInput - The input type for the sendInvitation function.
 * - SendInvitationOutput - The return type for the sendInvitation function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { v4 as uuidv4 } from 'uuid';

const SendInvitationInputSchema = z.object({
  email: z.string().email().describe('The email address of the person to invite.'),
  projectName: z.string().describe('The name of the project they are being invited to.'),
});
export type SendInvitationInput = z.infer<typeof SendInvitationInputSchema>;

const SendInvitationOutputSchema = z.object({
  success: z.boolean().describe("Whether the invitation was sent successfully."),
  message: z.string().describe("A confirmation message for the user."),
  joinLink: z.string().url().optional().describe("The unique link for the user to join the project."),
});
export type SendInvitationOutput = z.infer<typeof SendInvitationOutputSchema>;

export async function sendInvitation(input: SendInvitationInput): Promise<SendInvitationOutput> {
  return sendInvitationFlow(input);
}

const sendInvitationFlow = ai.defineFlow(
  {
    name: 'sendInvitationFlow',
    inputSchema: SendInvitationInputSchema,
    outputSchema: SendInvitationOutputSchema,
  },
  async ({ email, projectName }) => {
    // In a real application, you would integrate an email service like
    // SendGrid, Resend, or Firebase Trigger Email extension here.
    // For now, we'll simulate the action and generate a unique link.

    const joinId = uuidv4();
    // In a real app, you would use your actual domain.
    const joinLink = `https://app.orchestrai.com/join/${joinId}`;

    const invitationEmailBody = `
      Hello!

      You have been invited to join the project "${projectName}".
      Click the link below to accept your invitation:
      ${joinLink}

      Thanks,
      The OrchestrAI Team
    `;

    console.log(`Simulating sending email to: ${email}`);
    console.log(`Email body: ${invitationEmailBody}`);
    
    // Simulate a successful API call to an email service.
    await new Promise(resolve => setTimeout(resolve, 500));

    return {
      success: true,
      message: `An invitation has been sent to ${email}.`,
      joinLink: joinLink,
    };
  }
);
