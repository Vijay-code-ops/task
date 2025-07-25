'use server';

/**
 * @fileOverview Handles sending a sign-in link via Firebase Authentication.
 *
 * - sendEmailSignInLink - A function that generates and "sends" a sign-in link.
 * - SendEmailInput - The input type for the function.
 * - SendEmailOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import * as admin from 'firebase-admin';

const SendEmailInputSchema = z.object({
  email: z.string().email().describe('The email address to send the link to.'),
});
export type SendEmailInput = z.infer<typeof SendEmailInputSchema>;

const SendEmailOutputSchema = z.object({
  success: z.boolean(),
  message: z.string(),
  joinLink: z.string().url().optional(),
});
export type SendEmailOutput = z.infer<typeof SendEmailOutputSchema>;

export async function sendEmailSignInLink(input: SendEmailInput): Promise<SendEmailOutput> {
    return sendEmailSignInLinkFlow(input);
}


const sendEmailSignInLinkFlow = ai.defineFlow(
  {
    name: 'sendEmailSignInLinkFlow',
    inputSchema: SendEmailInputSchema,
    outputSchema: SendEmailOutputSchema,
  },
  async ({ email }) => {
    try {
      if (!admin.apps.length) {
        admin.initializeApp();
      }
    } catch (error) {
      console.error("Firebase Admin SDK initialization error:", error);
      return {
        success: false,
        message: "Failed to initialize Firebase Admin SDK. Check server logs for details.",
      };
    }

    const { NEXT_PUBLIC_BASE_URL } = process.env;
    const actionCodeSettings = {
      url: `${NEXT_PUBLIC_BASE_URL || 'http://localhost:9003'}/login?email=${encodeURIComponent(email)}`,
      handleCodeInApp: true,
    };

    try {
      const joinLink = await admin.auth().generateSignInWithEmailLink(email, actionCodeSettings);
      // In a real app, an email would be sent here using a service like SendGrid or Nodemailer.
      // For this demo, we assume Firebase handles it and we just return the link.
      return {
        success: true,
        message: `Sign-in link generated for ${email}.`,
        joinLink: joinLink,
      };
    } catch (error: any) {
      console.error("Firebase Auth Error generating link:", error.message);
      return {
        success: false,
        message: `Failed to generate sign-in link: ${error.message}`,
      };
    }
  }
);
