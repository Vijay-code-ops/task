"use client";

import { useState } from "react";
import type { Task, Dependencies } from "@/lib/types";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import TaskBreakdown from "@/components/task-breakdown";
import DependencyMapper from "@/components/dependency-mapper";
import GanttChart from "@/components/gantt-chart";
import NaturalLanguageUpdater from "@/components/natural-language-updater";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { ListCollapse, GanttChartSquare, MessageSquare } from "lucide-react";
import ProjectOverview from "./project-overview";
import TeamDiscussion from "./team-discussion";

const initialTasks: Task[] = [];

export default function Dashboard() {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [dependencies, setDependencies] = useState<Dependencies>(null);

  const handleTaskUpdate = (updatedTask: Task) => {
    setTasks(prevTasks => prevTasks.map(task => task.id === updatedTask.id ? updatedTask : task));
  };

  return (
    <div className="flex-1 flex flex-col p-4 md:p-6 lg:p-8">
      <Tabs defaultValue="planning" className="flex flex-col w-full h-full">
        <TabsList className="grid w-full grid-cols-3 mb-4">
          <TabsTrigger value="planning"><ListCollapse className="mr-2" /> Project Planning</TabsTrigger>
          <TabsTrigger value="timeline" disabled={tasks.length === 0}>
            <GanttChartSquare className="mr-2" /> Project Timeline
          </TabsTrigger>
          <TabsTrigger value="discussion">
            <MessageSquare className="mr-2" /> Team Discussion
          </TabsTrigger>
        </TabsList>
        <TabsContent value="planning" className="flex-grow space-y-6">
            <ProjectOverview tasks={tasks} />
            <div className="grid md:grid-cols-2 gap-6">
                <TaskBreakdown setTasks={setTasks} />
                <DependencyMapper setDependencies={setDependencies} />
            </div>
            {dependencies && (
                <Card>
                    <CardHeader>
                        <CardTitle>Inferred Dependencies</CardTitle>
                        <CardDescription>AI-generated task relationships, critical path, and blockers.</CardDescription>
                    </CardHeader>
                    <CardContent className="grid md:grid-cols-3 gap-4 text-sm">
                        <div>
                            <h3 className="font-semibold mb-2">Dependencies</h3>
                            <pre className="p-3 bg-muted rounded-md whitespace-pre-wrap font-sans">{dependencies.dependencies}</pre>
                        </div>
                        <div>
                            <h3 className="font-semibold mb-2">Critical Path</h3>
                            <p className="p-3 bg-muted rounded-md">{dependencies.criticalPath}</p>
                        </div>
                        <div>
                            <h3 className="font-semibold mb-2">Blockers</h3>
                            <p className="p-3 bg-muted rounded-md">{dependencies.blockers}</p>
                        </div>
                    </CardContent>
                </Card>
            )}
        </TabsContent>
        <TabsContent value="timeline" className="flex-grow">
          <div className="grid lg:grid-cols-3 gap-6 h-full">
            <div className="lg:col-span-2">
              <GanttChart tasks={tasks} />
            </div>
            <div>
              <NaturalLanguageUpdater tasks={tasks} onTaskUpdate={handleTaskUpdate} />
            </div>
          </div>
        </TabsContent>
         <TabsContent value="discussion" className="flex-grow">
          <TeamDiscussion />
        </TabsContent>
      </Tabs>
    </div>
  );
}
