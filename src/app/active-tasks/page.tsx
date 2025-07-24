import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowLeft, Activity, User, Calendar } from "lucide-react";
import { Badge } from "@/components/ui/badge";

// In a real application, this data would be fetched from a database and filtered.
const allTasks: any[] = [
    // {
    //     id: "TASK-8782",
    //     title: "You can't compress the program without quantifying the open-source SSD pixel!",
    //     status: "In Progress",
    //     owner: "Alice",
    //     deadline: "2024-08-15"
    // },
    // {
    //     id: "TASK-7839",
    //     title: "We need to bypass the neural TCP card!",
    //     status: "To Do",
    //     owner: "Bob",
    //     deadline: "2024-08-20"
    // },
    // {
    //     id: "TASK-5562",
    //     title: "The SAS interface is down, bypass the open-source pixel so we can back up the PNG bandwidth!",
    //     status: "In Progress",
    //     owner: "Charlie",
    //     deadline: "2024-08-18"
    // },
    // {
    //     id: "TASK-1280",
    //     title: "Use the neural HDD circuit, then you can parse the cross-platform hard drive!",
    //     status: "Done",
    //     owner: "David",
    //     deadline: "2024-07-30"
    // }
];

const activeTasks = allTasks.filter(task => task.status === 'In Progress');

export default function ActiveTasksPage() {
  return (
    <div className="flex-1 flex flex-col h-screen">
      <header className="p-4 border-b flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button asChild variant="outline" size="icon">
            <Link href="/"><ArrowLeft /></Link>
          </Button>
          <h1 className="text-xl font-semibold">Active Tasks</h1>
        </div>
      </header>
      <div className="flex-1 p-4 md:p-6 lg:p-8 overflow-auto">
        <div className="space-y-6">
          {activeTasks.map((task) => (
            <Card key={task.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{task.title}</CardTitle>
                     <Badge>
                        <Activity className="mr-1.5" />
                        In Progress
                    </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <div className="flex items-center gap-4">
                        <span className="flex items-center gap-1.5"><User /> {task.owner}</span>
                        <span className="flex items-center gap-1.5"><Calendar /> {new Date(task.deadline).toLocaleDateString()}</span>
                    </div>
                    <Button asChild variant="secondary" size="sm">
                        <Link href={`/tasks/${task.id}`}>View Details</Link>
                    </Button>
                </div>
              </CardContent>
            </Card>
          ))}
           {activeTasks.length === 0 && (
             <div className="text-center text-muted-foreground py-16">
                <Activity className="mx-auto h-12 w-12" />
                <h3 className="mt-4 text-lg font-semibold">No Active Tasks</h3>
                <p>Tasks currently in progress will appear here.</p>
             </div>
            )}
        </div>
      </div>
    </div>
  );
}
