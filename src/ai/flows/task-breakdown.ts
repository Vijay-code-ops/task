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
import { generateCode, type GenerateCodeInput } from './generate-code';

const TeamMemberSchema = z.object({
    name: z.string(),
    role: z.string(),
});

const TaskBreakdownInputSchema = z.object({
  projectRequirement: z
    .string()
    .describe('The overall project requirement to break down into tasks.'),
  teamMembers: z.array(TeamMemberSchema).describe('A list of team members and their roles.'),
  projectStartDate: z.string().describe('The start date for the entire project (ISO date string).'),
  projectDeadline: z.string().describe('The final deadline for the entire project (ISO date string).'),
});
export type TaskBreakdownInput = z.infer<typeof TaskBreakdownInputSchema>;

const TaskSchema = z.object({
  title: z.string().describe('The title of the task.'),
  owner: z
    .string()
    .describe(
      'The person responsible for completing the task. Must be one of the provided team members.'
    ),
  startDate: z.string().describe('The start date for the task (ISO date), must be after the project start date and before the project deadline.'),
  deadline: z.string().describe('The deadline for the task (ISO date), must be after the start date and before the project deadline.'),
  description: z.string().describe('A short description of the task.'),
  recommendations: z.string().describe('Actionable recommendations on how to approach and complete the task, personalized for the assigned owner.'),
  estimatedHours: z
    .number()
    .describe('The estimated time in hours to complete the task.'),
  complexity: z
    .enum(['Low', 'Medium', 'High'])
    .describe('The complexity level of the task.'),
  generatedCode: z.string().optional().describe(
      'The generated code snippet for the task, in the appropriate language for the role. The code should be complete and ready to use.'
    ),
});

const TaskBreakdownOutputSchema = z.object({
  tasks: z.array(TaskSchema).describe('A list of tasks generated from the project requirement.'),
});
export type TaskBreakdownOutput = z.infer<typeof TaskBreakdownOutputSchema>;


export async function taskBreakdown(
  input: TaskBreakdownInput
): Promise<TaskBreakdownOutput> {
  const breakdownResult = await taskBreakdownFlow(input);
  return breakdownResult;
}


const taskBreakdownPrompt = ai.definePrompt({
  name: 'taskBreakdownPrompt',
  input: {schema: TaskBreakdownInputSchema},
  output: {schema: TaskBreakdownOutputSchema},
  prompt: `You are an expert project manager and software architect. Break down the following project requirement into a list of individual tasks.
For each task, you must perform the following actions:
1.  **Assign Owner**: Assign the task to the most appropriate team member based on their designated role.
2.  **Set Deadlines**: Set a realistic start and end deadline for each task, ensuring all tasks start after the project start date and are completed before the final project deadline.
3.  **Write Description & Recommendations**: Provide a clear description of the task and a helpful, personalized recommendation on how to best approach it, addressed to the specific person assigned. For example: "Alice (Frontend Developer), you should start by creating the component structure..." or "Bob (Backend), focus on designing the database schema first.".
4.  **Estimate Complexity**: Estimate the complexity of the task ('Low', 'Medium', or 'High') and the number of hours it would take to complete.
5.  **Generate Code**: Generate a functional, production-quality code snippet for the task. The language and framework should be appropriate for the assignee's role (e.g., TypeScript/React for Frontend, Node.js for Backend). The code should be a complete starting point.

Project Requirement: {{{projectRequirement}}}
Available Team Members & Roles: 
{{#each teamMembers}}
- {{name}} ({{role}})
{{/each}}
Project Start Date: {{{projectStartDate}}}
Project Deadline: {{{projectDeadline}}}

Return a complete JSON object containing the list of tasks.`,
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
