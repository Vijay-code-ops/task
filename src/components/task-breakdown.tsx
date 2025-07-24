"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { taskBreakdown } from "@/ai/flows/task-breakdown";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import type { Task } from "@/lib/types";
import { Wand2, Loader2, Clock, Zap, Lightbulb } from "lucide-react";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { CalendarIcon } from "lucide-react";
import { Calendar } from "./ui/calendar";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./ui/tooltip";

const formSchema = z.object({
  projectRequirement: z.string().min(10, "Please provide a more detailed project requirement."),
  teamMembers: z.string().min(1, "Please enter at least one team member."),
  projectStartDate: z.date({
    required_error: "A project start date is required.",
  }),
  projectDeadline: z.date({
    required_error: "A project deadline is required.",
  }),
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
      teamMembers: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setGeneratedTasks([]);
    try {
      const result = await taskBreakdown({
          ...values,
          projectStartDate: values.projectStartDate.toISOString(),
          projectDeadline: values.projectDeadline.toISOString(),
      });
      const tasksWithStatus: Task[] = result.tasks.map((task, index) => ({
        ...task,
        id: `task-${Date.now()}-${index}`,
        status: "To Do",
        updatedDate: new Date().toISOString(),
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
        <CardDescription>Enter a project requirement, team, and deadline to generate and assign tasks.</CardDescription>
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
                      placeholder="e.g., 'Build a web app for tracking personal expenses...'"
                      className="min-h-[100px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
                control={form.control}
                name="teamMembers"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Team Members</FormLabel>
                    <FormControl>
                      <Input placeholder="Alice, Bob, Charlie" {...field} />
                    </FormControl>
                     <FormDescription>
                      Comma-separated names.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            <div className="grid md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="projectStartDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Project Start Date</FormLabel>
                     <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant={"outline"}
                              className={cn(
                                "w-full pl-3 text-left font-normal",
                                !field.value && "text-muted-foreground"
                              )}
                            >
                              {field.value ? (
                                format(field.value, "PPP")
                              ) : (
                                <span>Pick a date</span>
                              )}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="projectDeadline"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Project Deadline</FormLabel>
                     <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant={"outline"}
                              className={cn(
                                "w-full pl-3 text-left font-normal",
                                !field.value && "text-muted-foreground"
                              )}
                            >
                              {field.value ? (
                                format(field.value, "PPP")
                              ) : (
                                <span>Pick a date</span>
                              )}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            disabled={(date) =>
                              date < (form.getValues("projectStartDate") || new Date())
                            }
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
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
                    <TableHead>Start Date</TableHead>
                    <TableHead>Deadline</TableHead>
                    <TableHead className="text-center"><Zap className="inline h-4 w-4" /></TableHead>
                    <TableHead className="text-center"><Clock className="inline h-4 w-4" /></TableHead>
                    <TableHead className="text-center">Reco</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {generatedTasks.map((task) => (
                    <TableRow key={task.id}>
                      <TableCell>{task.title}</TableCell>
                      <TableCell>{task.owner}</TableCell>
                      <TableCell>{new Date(task.startDate).toLocaleDateString()}</TableCell>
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
                      <TableCell className="text-center">
                        <TooltipProvider>
                            <Tooltip>
                                <TooltipTrigger>
                                    <Lightbulb className="h-4 w-4 text-yellow-400" />
                                </TooltipTrigger>
                                <TooltipContent className="max-w-xs">
                                    <p className="font-semibold">Recommendation for {task.owner}:</p>
                                    <p>{task.recommendations}</p>
                                </TooltipContent>
                            </Tooltip>
                        </TooltipProvider>
                      </TableCell>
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
