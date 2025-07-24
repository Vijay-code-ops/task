"use client";

import { useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { processNaturalLanguageUpdate } from "@/ai/flows/natural-language-updates";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import type { Task } from "@/lib/types";
import { MessageSquare, Loader2 } from "lucide-react";

const formSchema = z.object({
  taskId: z.string().nonempty("Please select a task."),
  message: z.string().min(3, "Please enter an update command."),
});

type NaturalLanguageUpdaterProps = {
  tasks: Task[];
  onTaskUpdate: (task: Task) => void;
};

export default function NaturalLanguageUpdater({ tasks, onTaskUpdate }: NaturalLanguageUpdaterProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      taskId: "",
      message: "",
    },
  });

  const availableAssignees = useMemo(() => {
    return [...new Set(tasks.map((task) => task.owner))];
  }, [tasks]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    const selectedTask = tasks.find((t) => t.id === values.taskId);
    if (!selectedTask) {
      toast({
        variant: "destructive",
        title: "Task not found",
        description: "The selected task could not be found.",
      });
      setIsLoading(false);
      return;
    }

    try {
      const result = await processNaturalLanguageUpdate({
        ...values,
        currentStatus: selectedTask.status,
        availableAssignees,
      });

      const updatedTask: Task = { ...selectedTask };
      if (result.newStatus && ["To Do", "In Progress", "Done"].includes(result.newStatus)) {
        updatedTask.status = result.newStatus as Task['status'];
      }
      if (result.assignedTo) {
        updatedTask.owner = result.assignedTo;
      }
      
      onTaskUpdate(updatedTask);

      toast({
        title: "Task Updated via AI",
        description: result.updatedTaskDetails,
      });
      form.reset({ taskId: '', message: '' });

    } catch (error) {
      console.error("Error processing natural language update:", error);
      toast({
        variant: "destructive",
        title: "Uh oh! Something went wrong.",
        description: "There was a problem processing your command.",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Natural Language Updates</CardTitle>
        <CardDescription>Update tasks using plain English commands.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="taskId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Select Task</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a task to update" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {tasks.map((task) => (
                        <SelectItem key={task.id} value={task.id}>
                          {task.title} ({task.owner})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="message"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Update Command</FormLabel>
                  <FormControl>
                    <Input placeholder='e.g., "mark this as done" or "assign to Sam"' {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={isLoading || tasks.length === 0} className="w-full">
              {isLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <MessageSquare className="mr-2 h-4 w-4" />
              )}
              Process Update
            </Button>
          </form>
        </Form>
        <div className="mt-6 text-sm text-muted-foreground space-y-2">
            <p className="font-semibold">Example Commands:</p>
            <ul className="list-disc pl-5">
                <li>"Change status to in progress."</li>
                <li>"This task is completed."</li>
                <li>"Assign this task to Jane."</li>
            </ul>
        </div>
      </CardContent>
    </Card>
  );
}
