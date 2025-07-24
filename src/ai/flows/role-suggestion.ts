'use server';

/**
 * @fileOverview Suggests roles for a project based on its requirements.
 *
 * - suggestRoles - A function that suggests roles for a project.
 * - SuggestRolesInput - The input type for the suggestRoles function.
 * - SuggestRolesOutput - The return type for the suggestRoles function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestRolesInputSchema = z.object({
  projectRequirement: z.string().describe('The description of the project.'),
});
export type SuggestRolesInput = z.infer<typeof SuggestRolesInputSchema>;

const SuggestRolesOutputSchema = z.object({
  roles: z.array(z.string()).describe('A list of suggested roles for the project.'),
});
export type SuggestRolesOutput = z.infer<typeof SuggestRolesOutputSchema>;

export async function suggestRoles(input: SuggestRolesInput): Promise<SuggestRolesOutput> {
  return suggestRolesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestRolesPrompt',
  input: {schema: SuggestRolesInputSchema},
  output: {schema: SuggestRolesOutputSchema},
  prompt: `Based on the following project requirement, suggest a list of team roles needed to complete the project.

Project Requirement: {{{projectRequirement}}}

Suggested Roles (as a JSON array of strings):`,
});

const suggestRolesFlow = ai.defineFlow(
  {
    name: 'suggestRolesFlow',
    inputSchema: SuggestRolesInputSchema,
    outputSchema: SuggestRolesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
