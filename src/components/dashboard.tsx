"use client";

import { useState, useEffect } from "react";
import type { Task, Dependencies } from "@/lib/types";
import { motion, AnimatePresence } from "framer-motion";
import TaskBreakdown from "@/components/task-breakdown";
import DependencyMapper from "@/components/dependency-mapper";
import GanttChart from "@/components/gantt-chart";
import NaturalLanguageUpdater from "@/components/natural-language-updater";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Loader2 } from "lucide-react";
import ProjectOverview from "./project-overview";
import TeamDiscussion from "./team-discussion";
import { auth } from "@/lib/firebase/client";
import { GoogleAuthProvider, signInWithPopup, onAuthStateChanged, type User } from "firebase/auth";
import { Button } from "./ui/button";

const initialTasks: Task[] = [];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      type: "spring",
      stiffness: 100,
    },
  },
};

const AnimatedCard = ({ children, className }: { children: React.ReactNode, className?: string }) => (
  <motion.div variants={itemVariants} className={className}>
    {children}
  </motion.div>
);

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
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="flex items-center justify-center h-screen"
        >
          <Card className="w-full max-w-md">
            <CardHeader className="text-center">
              <CardTitle>Welcome to OrchestrAI</CardTitle>
              <CardDescription>Sign in to continue to your dashboard</CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center">
              <Button onClick={signInWithGoogle}>Sign in with Google</Button>
            </CardContent>
          </Card>
        </motion.div>
      </AnimatePresence>
    );
  }

  return (
    <motion.div 
      className="flex-1 flex flex-col p-4 md:p-6 lg:p-8 space-y-6"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <AnimatedCard>
        <ProjectOverview tasks={tasks} />
      </AnimatedCard>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <motion.div className="lg:col-span-2 space-y-6">
          <AnimatedCard>
             <GanttChart tasks={tasks} />
          </AnimatedCard>
          <AnimatePresence>
            {dependencies && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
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
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
        
        <motion.div className="lg:col-span-1 space-y-6">
           <AnimatedCard>
             <TaskBreakdown setTasks={setTasks} />
           </AnimatedCard>
           <AnimatedCard>
             <DependencyMapper setDependencies={setDependencies} />
           </AnimatedCard>
           <AnimatedCard>
              <NaturalLanguageUpdater tasks={tasks} onTaskUpdate={handleTaskUpdate} />
           </AnimatedCard>
        </motion.div>
      </div>
      
      <AnimatedCard>
        <TeamDiscussion user={user}/>
      </AnimatedCard>

    </motion.div>
  );
}
