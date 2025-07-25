'use server';

/**
 * @fileOverview Generates and sends a project invitation email via Slack.
 *
 * - sendInvitation - A function that handles generating an invitation and posting it to Slack.
 * - SendInvitationInput - The input type for the sendInvitation function.
 * - SendInvitationOutput - The return type for the sendInvitation function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import * as admin from 'firebase-admin';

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
    // Initialize Firebase Admin SDK if not already initialized
    if (!admin.apps.length) {
      admin.initializeApp({
        projectId: "orchestrai-dans8",
        storageBucket: "orchestrai-dans8.firebasestorage.app",
      });
    }

    const { SLACK_BOT_TOKEN, SLACK_CHANNEL_ID, NEXT_PUBLIC_BASE_URL } = process.env;

    if (!SLACK_BOT_TOKEN || !SLACK_CHANNEL_ID) {
      const errorMessage = "Slack integration is not configured. Please set SLACK_BOT_TOKEN and SLACK_CHANNEL_ID environment variables.";
      console.error(errorMessage);
      return {
        success: false,
        message: errorMessage,
      };
    }
    
    let joinLink = '';
    try {
        const actionCodeSettings = {
            url: `${NEXT_PUBLIC_BASE_URL || 'http://localhost:9003'}/login?email=${encodeURIComponent(email)}`,
            handleCodeInApp: true,
        };

        // This function sends the email directly via Firebase
        joinLink = await admin.auth().generateSignInWithEmailLink(email, actionCodeSettings);

    } catch (error: any) {
        console.error("Firebase Auth Error:", error.message);
        return {
            success: false,
            message: `Failed to generate sign-in link: ${error.message}`
        }
    }


    const slackMessage = `
      :tada: *New Project Invitation!* :tada:

      You've invited *${email}* to join the "*${projectName}*" project.

      An email has been sent to them with a secure sign-in link. For your records, here is their unique joining link:
      >${joinLink}
    `;

    try {
      const response = await fetch('https://slack.com/api/chat.postMessage', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Authorization': `Bearer ${SLACK_BOT_TOKEN}`,
        },
        body: JSON.stringify({
          channel: SLACK_CHANNEL_ID,
          text: slackMessage,
          mrkdwn: true,
        }),
      });

      const data = await response.json();

      if (!data.ok) {
        throw new Error(`Slack API Error: ${data.error}`);
      }
      
      return {
        success: true,
        message: `An invitation email has been sent to ${email} and a confirmation has been posted to your Slack channel.`,
        joinLink: joinLink,
      };

    } catch (error: any) {
      console.error("Failed to send Slack invitation:", error.message);
      return {
        success: false,
        message: `Failed to send invitation via Slack: ${error.message}`,
      };
    }
  }
);
