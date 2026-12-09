import { z } from 'zod';

export const taskStates = ['planned', 'working', 'waiting', 'done'] as const;
export const chatOfficeInput = z.object({
  title: z.string().trim().min(1).max(100).describe('Short title for the project or plan'),
  tasks: z.array(z.object({
    title: z.string().trim().min(1).max(120),
    owner: z.string().trim().min(1).max(48).optional().describe('Named role or owner, when known'),
    status: z.enum(taskStates),
    detail: z.string().trim().max(240).optional().describe('Brief context or next step'),
  })).max(12).describe('Complete snapshot of the selected tasks, in display order'),
});
export type ChatOfficePlan = z.infer<typeof chatOfficeInput>;
