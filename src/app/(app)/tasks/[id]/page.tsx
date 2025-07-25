"use client";

import { useParams } from 'next/navigation';
import { useAppContext } from '@/context/app-context';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { User, Calendar, Clock, Zap, Lightbulb, Code, Loader2, ArrowLeft, CheckCircle, Activity, ListTodo } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { generateCode } from '@/ai/flows/generate-code';
import type { Task } from '@/lib/types';

export default function TaskDetailsPage() {
  const params = useParams();
  const { tasks, teamMembers, setTasks } = useAppContext();
  const { toast } = useToast();
  const [isGeneratingCode, setIsGeneratingCode] = useState(false);

  const taskId = params.id as string;
  const task = tasks.find(t => t.id === taskId);

  async function handleGenerateCode(task: Task) {
    if (!task) return;
    setIsGeneratingCode(true);
    try {
      const teamMember = teamMembers.find(m => m.name === task.owner);
      if (!teamMember) throw new Error("Could not find the assigned team member's role.");

      const result = await generateCode({
        taskTitle: task.title,
        taskDescription: task.description,
        assigneeRole: teamMember.role,
      });

      setTasks((currentTasks) =>
        currentTasks.map(t =>
          t.id === task.id ? { ...t, generatedCode: result.code } : t
        )
      );

      toast({
        title: "Code Generated!",
        description: `Code snippet for "${task.title}" has been created.`,
      });
    } catch (error) {
      console.error("Error generating code:", error);
      toast({
        variant: "destructive",
        title: "Code Generation Failed",
        description: "There was a problem generating the code snippet.",
      });
    } finally {
      setIsGeneratingCode(false);
    }
  }

  const getStatusIcon = (status: Task['status']) => {
    switch (status) {
        case 'To Do': return <ListTodo className="mr-1.5" />;
        case 'In Progress': return <Activity className="mr-1.5" />;
        case 'Done': return <CheckCircle className="mr-1.5" />;
        default: return null;
    }
  }

  if (!task) {
    return (
      <div className="flex-1 flex flex-col h-screen items-center justify-center text-muted-foreground">
        <h2 className="text-2xl font-semibold">Task not found</h2>
        <p>This task might have been removed or the link is incorrect.</p>
        <Button asChild variant="link" className="mt-4">
          <Link href="/dashboard">Return to Dashboard</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-screen p-4 md:p-6 lg:p-8 overflow-auto">
        <div className="flex items-center gap-4 mb-6">
            <Button asChild variant="outline" size="icon">
                <Link href="/active-tasks"><ArrowLeft /></Link>
            </Button>
            <h1 className="text-2xl font-semibold">Task Details</h1>
        </div>
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
                <CardTitle className="text-xl mb-1">{task.title}</CardTitle>
                <CardDescription>{task.description}</CardDescription>
            </div>
            <Badge>
                {getStatusIcon(task.status)}
                {task.status}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground"><User className="text-primary"/> <strong>Owner:</strong> {task.owner}</div>
                <div className="flex items-center gap-2 text-muted-foreground"><Calendar className="text-primary"/> <strong>Start Date:</strong> {new Date(task.startDate).toLocaleDateString()}</div>
                <div className="flex items-center gap-2 text-muted-foreground"><Calendar className="text-primary"/> <strong>Deadline:</strong> {new Date(task.deadline).toLocaleDateString()}</div>
                <div className="flex items-center gap-2 text-muted-foreground"><Zap className="text-primary"/> <strong>Complexity:</strong> <Badge variant={ task.complexity === 'High' ? 'destructive' : task.complexity === 'Medium' ? 'secondary' : 'default' }>{task.complexity}</Badge></div>
                <div className="flex items-center gap-2 text-muted-foreground"><Clock className="text-primary"/> <strong>Est. Hours:</strong> {task.estimatedHours}h</div>
            </div>

            <div className="mt-6 space-y-4">
                 <div className="bg-muted/50 p-4 rounded-md border">
                    <h4 className="font-semibold flex items-center mb-2">
                    <Lightbulb className="h-4 w-4 mr-2 text-yellow-400" />
                    Recommendation for {task.owner}
                    </h4>
                    <p>{task.recommendations}</p>
                </div>
                
                <div>
                    <Button 
                    size="sm"
                    variant="outline" 
                    onClick={() => handleGenerateCode(task)}
                    disabled={isGeneratingCode}
                    >
                    {isGeneratingCode ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                        <Code className="mr-2 h-4 w-4" />
                    )}
                    {task.generatedCode ? 'Regenerate Code' : 'Generate Code'}
                    </Button>

                    {task.generatedCode && (
                        <div className="mt-4 rounded-md bg-background border p-4">
                            <pre className="text-xs text-wrap whitespace-pre-wrap">
                            <code>{task.generatedCode}</code>
                            </pre>
                        </div>
                    )}
                </div>
            </div>

        </CardContent>
      </Card>
    </div>
  );
}
