
"use client";

import type { Task } from "@/lib/types";
import { motion, AnimatePresence } from "framer-motion";
import TaskBreakdown from "@/components/task-breakdown";
import DependencyMapper from "@/components/dependency-mapper";
import GanttChart from "@/components/gantt-chart";
import NaturalLanguageUpdater from "@/components/natural-language-updater";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import ProjectOverview from "./project-overview";
import TeamDiscussion from "./team-discussion";
import { useAppContext } from "@/context/app-context";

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
  const { tasks, setTasks, dependencies, setDependencies } = useAppContext();

  const handleTaskUpdate = (updatedTask: Task) => {
    setTasks(tasks.map(task => task.id === updatedTask.id ? updatedTask : task));
  };

  return (
    <motion.div 
      className="flex-1 flex flex-col items-center py-4 md:py-6 lg:py-8 space-y-6 bg-muted/20"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
        {tasks.length === 0 ? (
             <div className="w-full">
                <AnimatedCard>
                    <TaskBreakdown />
                </AnimatedCard>
             </div>
        ) : (
            <div className="w-full space-y-6 px-4 md:px-6 lg:px-8">
                <AnimatedCard>
                    <ProjectOverview tasks={tasks} />
                </AnimatedCard>

                 <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                    <div className="lg:col-span-2 space-y-6">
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
                    </div>
                    
                    <div className="lg:col-span-1 space-y-6">
                        <AnimatedCard>
                            <DependencyMapper />
                        </AnimatedCard>
                        <AnimatedCard>
                            <NaturalLanguageUpdater tasks={tasks} onTaskUpdate={handleTaskUpdate} />
                        </AnimatedCard>
                    </div>
                </div>
                 <AnimatedCard>
                    <TeamDiscussion tasks={tasks} />
                </AnimatedCard>
            </div>
        )}

    </motion.div>
  );
}
