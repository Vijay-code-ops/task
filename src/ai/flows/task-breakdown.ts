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
import { estimateTaskComplexity, type TaskComplexityInput } from './task-complexity';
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
});

const TaskBreakdownOutputSchema = z.object({
  tasks: z
    .array(TaskSchema.merge(z.object({
        estimatedHours: z.number(),
        complexity: z.enum(['Low', 'Medium', 'High']),
        generatedCode: z.string().optional(),
    })))
    .describe('A list of tasks generated from the project requirement.'),
});
export type TaskBreakdownOutput = z.infer<typeof TaskBreakdownOutputSchema>;


export async function taskBreakdown(
  input: TaskBreakdownInput
): Promise<TaskBreakdownOutput> {
  const breakdownResult = await taskBreakdownFlow(input);
  const teamRoles = new Map(input.teamMembers.map(m => [m.name, m.role]));

  const tasksWithDetails = await Promise.all(breakdownResult.tasks.map(async (task) => {
    const complexityInput: TaskComplexityInput = {
      title: task.title,
      description: task.description,
    };
    const complexity = await estimateTaskComplexity(complexityInput);

    const ownerRole = teamRoles.get(task.owner);
    let generatedCode = undefined;
    if (ownerRole) {
        const codeInput: GenerateCodeInput = {
            taskTitle: task.title,
            taskDescription: task.description,
            assigneeRole: ownerRole,
        };
        const codeResult = await generateCode(codeInput);
        generatedCode = codeResult.code;
    }

    return { ...task, ...complexity, generatedCode };
  }));

  return { tasks: tasksWithDetails };
}


const taskBreakdownPrompt = ai.definePrompt({
  name: 'taskBreakdownPrompt',
  input: {schema: TaskBreakdownInputSchema},
  output: {schema: z.object({
      tasks: z.array(TaskSchema).describe("A list of tasks generated from the project requirement.")
  })},
  prompt: `You are a project manager. Break down the following project requirement into a list of individual tasks.
Assign each task to the most appropriate team member based on their designated role.
Set a realistic start and end deadline for each task, ensuring all tasks start after the project start date and are completed before the final project deadline.
For each task, provide a helpful and personalized recommendation on how to best approach it, addressed to the specific person assigned. For example: "Alice (Frontend Developer), you should start by creating the component structure..." or "Bob (Backend), focus on designing the database schema first.".

Project Requirement: {{{projectRequirement}}}
Available Team Members & Roles: 
{{#each teamMembers}}
- {{name}} ({{role}})
{{/each}}
Project Start Date: {{{projectStartDate}}}
Project Deadline: {{{projectDeadline}}}

Tasks (JSON format):`,
});

const taskBreakdownFlow = ai.defineFlow(
  {
    name: 'taskBreakdownFlow',
    inputSchema: TaskBreakdownInputSchema,
    outputSchema: z.object({
      tasks: z.array(TaskSchema).describe("A list of tasks generated from the project requirement.")
    }),
  },
  async input => {
    const {output} = await taskBreakdownPrompt(input);
    return output!;
  }
);
