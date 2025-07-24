import path from "path"
import { promises as fs } from "fs"
import { z } from "zod"

import { columns } from "@/components/admin/data/columns"
import { taskSchema } from "@/components/admin/data/schema"
import { DataTable } from "@/components/admin/task-table"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"

// Simulate a database read for tasks.
async function getTasks() {
  const data = await fs.readFile(
    path.join(process.cwd(), "src/components/admin/data/seed.ts")
  )
  
  // Note: This is a simplified simulation. In a real app, you'd fetch from a database.
  // The seed file exports a `tasks` array. We'll use a regex to extract it.
  const tasksJson = data.toString().match(/export const tasks = (\[[\s\S]*\]);/)?.[1]

  if (!tasksJson) {
      console.warn("Could not find tasks in seed.ts. Returning empty array.")
      return []
  }

  // A bit of a hack to parse the JS array as JSON.
  // In a real app, you'd have a proper data source.
  const tasksArray = JSON.parse(tasksJson
    .replace(/,\s*\]/g, ']') // Remove trailing commas in arrays
    .replace(/,\s*}/g, '}')  // Remove trailing commas in objects
    .replace(/'/g, '"')     // Replace single quotes with double quotes
    .replace(/(\w+):/g, '"$1":') // Add quotes to keys
  );

  return z.array(taskSchema).parse(tasksArray)
}

export default async function AdminPage() {
  const tasks = await getTasks()

  return (
    <div className="flex-1 flex flex-col h-screen">
       <header className="p-4 border-b flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
            <Button asChild variant="outline" size="icon">
                <Link href="/"><ArrowLeft /></Link>
            </Button>
            <h1 className="text-xl font-semibold">Admin Dashboard</h1>
        </div>
      </header>
      <div className="flex-1 p-4 md:p-6 lg:p-8 overflow-auto">
        <Card>
            <CardHeader>
                <CardTitle>All Tasks</CardTitle>
                <CardDescription>
                    A complete overview of every task in the project.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <DataTable data={tasks} columns={columns} />
            </CardContent>
        </Card>
      </div>
    </div>
  )
}
