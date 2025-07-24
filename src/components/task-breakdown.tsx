"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { taskBreakdown } from "@/ai/flows/task-breakdown";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import type { Task } from "@/lib/types";
import { Wand2, Loader2, Clock, Zap } from "lucide-react";
import { Badge } from "./ui/badge";

const formSchema = z.object({
  projectRequirement: z.string().min(10, "Please provide a more detailed project requirement."),
});

type TaskBreakdownProps = {
  setTasks: (tasks: Task[]) => void;
};

export default function TaskBreakdown({ setTasks }: TaskBreakdownProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [generatedTasks, setGeneratedTasks] = useState<Task[]>([]);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      projectRequirement: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setGeneratedTasks([]);
    try {
      const result = await taskBreakdown(values);
      const tasksWithStatus: Task[] = result.tasks.map((task, index) => ({
        ...task,
        id: `task-${Date.now()}-${index}`,
        status: "To Do",
      }));
      setGeneratedTasks(tasksWithStatus);
      setTasks(tasksWithStatus);
      toast({
        title: "Tasks Generated",
        description: `${tasksWithStatus.length} tasks have been successfully created with complexity estimates.`,
      });
    } catch (error) {
      console.error("Error breaking down task:", error);
      toast({
        variant: "destructive",
        title: "Uh oh! Something went wrong.",
        description: "There was a problem with the AI task breakdown.",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>AI Task Breakdown &amp; Estimation</CardTitle>
        <CardDescription>Enter a project requirement and let AI break it down and estimate each task.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="projectRequirement"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Project Requirement</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="e.g., 'Build a web app for tracking personal expenses with user authentication, data visualization, and budget alerts.'"
                      className="min-h-[100px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={isLoading} className="w-full">
              {isLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Wand2 className="mr-2 h-4 w-4" />
              )}
              Generate & Estimate Tasks
            </Button>
          </form>
        </Form>
        {generatedTasks.length > 0 && (
          <div className="mt-6">
            <h3 className="font-semibold mb-2">Generated Tasks</h3>
            <div className="border rounded-md">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Owner</TableHead>
                    <TableHead>Deadline</TableHead>
                    <TableHead className="text-center"><Zap className="inline h-4 w-4" /></TableHead>
                    <TableHead className="text-center"><Clock className="inline h-4 w-4" /></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {generatedTasks.map((task) => (
                    <TableRow key={task.id}>
                      <TableCell>{task.title}</TableCell>
                      <TableCell>{task.owner}</TableCell>
                      <TableCell>{new Date(task.deadline).toLocaleDateString()}</TableCell>
                      <TableCell className="text-center">
                        <Badge variant={
                          task.complexity === 'High' ? 'destructive' : 
                          task.complexity === 'Medium' ? 'secondary' : 'default'
                        }>
                          {task.complexity}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center">{task.estimatedHours}h</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
