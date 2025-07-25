
"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Activity, User, Calendar } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useAppContext } from "@/context/app-context";

export default function ActiveTasksPage() {
  const { tasks } = useAppContext();
  const activeTasks = tasks.filter(task => task.status === 'In Progress');

  return (
    <div className="flex-1 flex flex-col h-screen">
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
