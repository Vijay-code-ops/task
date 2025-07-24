"use client";

import { useState, useEffect } from "react";
import type { Task, Dependencies } from "@/lib/types";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import TaskBreakdown from "@/components/task-breakdown";
import DependencyMapper from "@/components/dependency-mapper";
import GanttChart from "@/components/gantt-chart";
import NaturalLanguageUpdater from "@/components/natural-language-updater";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { ListCollapse, GanttChartSquare, MessageSquare, Loader2 } from "lucide-react";
import ProjectOverview from "./project-overview";
import TeamDiscussion from "./team-discussion";
import { auth } from "@/lib/firebase/client";
import { GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged, type User } from "firebase/auth";
import { Button } from "./ui/button";

const initialTasks: Task[] = [];

export default function Dashboard() {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [dependencies, setDependencies] = useState<Dependencies>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleTaskUpdate = (updatedTask: Task) => {
    setTasks(prevTasks => prevTasks.map(task => task.id === updatedTask.id ? updatedTask : task));
  };

  const signInWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error: any) {
      if (error.code !== 'auth/cancelled-popup-request') {
        console.error("Error signing in with Google", error);
      }
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="h-12 w-12 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle>Welcome to OrchestrAI</CardTitle>
            <CardDescription>Sign in to continue to your dashboard</CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center">
            <Button onClick={signInWithGoogle}>Sign in with Google</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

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
          <TeamDiscussion user={user}/>
        </TabsContent>
      </Tabs>
    </div>
  );
}
