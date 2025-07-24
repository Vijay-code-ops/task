import { z } from "zod"

// We're keeping a simple schema here.
// You can add more properties and Zod validations as needed.
export const taskSchema = z.object({
  id: z.string(),
  title: z.string(),
  status: z.string(),
  label: z.string(),
  priority: z.string(),
})

export type Task = z.infer<typeof taskSchema>
