import { z } from "zod"
import { columns } from "@/components/admin/data/columns"
import { taskSchema } from "@/components/admin/data/schema"
import { tasks as seedTasks } from "@/components/admin/data/seed"
import { DataTable } from "@/components/admin/task-table"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"

// In a real app, you would fetch this data from a database.
// For this demo, we're simply importing the seed data.
async function getTasks() {
  // Zod parsing ensures the data matches the expected schema.
  return z.array(taskSchema).parse(seedTasks)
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
