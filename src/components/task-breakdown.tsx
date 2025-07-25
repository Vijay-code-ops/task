
"use client";

import { useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { taskBreakdown } from "@/ai/flows/task-breakdown";
import { suggestRoles } from "@/ai/flows/role-suggestion";
import { generateCode } from "@/ai/flows/generate-code";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import type { Task } from "@/lib/types";
import { Wand2, Loader2, Clock, Zap, Lightbulb, User, CalendarDays, Users, Trash2, PlusCircle, BrainCircuit, Code } from "lucide-react";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { CalendarIcon } from "lucide-react";
import { Calendar } from "./ui/calendar";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./ui/accordion";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { useAppContext } from "@/context/app-context";

const teamMemberSchema = z.object({
  name: z.string().min(1, "Name cannot be empty."),
  role: z.string().min(1, "Please select a role."),
});

const formSchema = z.object({
  projectRequirement: z.string().min(10, "Please provide a more detailed project requirement."),
  teamMembers: z.array(teamMemberSchema).min(1, "Please add at least one team member."),
  projectStartDate: z.date({
    required_error: "A project start date is required.",
  }),
  projectDeadline: z.date({
    required_error: "A project deadline is required.",
  }),
});

export default function TaskBreakdown() {
  const { setTasks, teamMembers, addTeamMember } = useAppContext();
  const [isLoading, setIsLoading] = useState(false);
  const [isSuggestingRoles, setIsSuggestingRoles] = useState(false);
  const [isGeneratingCode, setIsGeneratingCode] = useState<string | null>(null);
  const [suggestedRoles, setSuggestedRoles] = useState<string[]>([]);
  const [generatedTasks, setGeneratedTasks] = useState<Task[]>([]);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      projectRequirement: "",
      teamMembers: teamMembers,
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "teamMembers",
  });

  async function handleSuggestRoles() {
    const projectRequirement = form.getValues("projectRequirement");
    if (!projectRequirement) {
      form.setError("projectRequirement", {
        type: "manual",
        message: "Please enter a project requirement first to suggest roles.",
      });
      return;
    }
    setIsSuggestingRoles(true);
    try {
      const result = await suggestRoles({ projectRequirement });
      setSuggestedRoles(result.roles);
      toast({
        title: "Roles Suggested",
        description: "AI has suggested roles based on your project. Now assign them to your team.",
      });
    } catch (error) {
      console.error("Error suggesting roles:", error);
      toast({
        variant: "destructive",
        title: "Uh oh! Something went wrong.",
        description: "There was a problem with the AI role suggestion.",
      });
    } finally {
      setIsSuggestingRoles(false);
    }
  }

  async function handleGenerateCode(task: Task) {
    setIsGeneratingCode(task.id);
    try {
        const teamMember = form.getValues("teamMembers").find(m => m.name === task.owner);
        if (!teamMember) throw new Error("Could not find the assigned team member's role.");

        const result = await generateCode({
            taskTitle: task.title,
            taskDescription: task.description,
            assigneeRole: teamMember.role,
        });

        const updatedTasks = generatedTasks.map(t =>
            t.id === task.id ? { ...t, generatedCode: result.code } : t
        );
        setGeneratedTasks(updatedTasks);
        setTasks(updatedTasks);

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
        setIsGeneratingCode(null);
    }
}

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setGeneratedTasks([]);
    // Update global team members state
    values.teamMembers.forEach(member => addTeamMember(member));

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
        description: `${tasksWithStatus.length} tasks have been successfully created.`,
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
        <CardTitle>AI Task Generation</CardTitle>
        <CardDescription>Enter a requirement, get role suggestions, assign them, and generate tasks.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="projectRequirement"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>1. Project Requirement</FormLabel>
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
                
                <div>
                  <FormLabel>2. Team Members & Roles</FormLabel>
                   <FormDescription className="mb-2">
                      First, suggest roles, then add team members and assign them.
                    </FormDescription>
                  <Button type="button" variant="outline" size="sm" onClick={handleSuggestRoles} disabled={isSuggestingRoles}>
                    {isSuggestingRoles ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <BrainCircuit className="mr-2 h-4 w-4" />}
                    Suggest Roles
                  </Button>
                </div>

                {(suggestedRoles.length > 0 || fields.length > 0) && (
                  <div className="space-y-4 rounded-md border p-4">
                     <div className="flex justify-between items-center">
                        <h4 className="font-medium text-sm flex items-center"><Users className="mr-2 h-4 w-4"/> Team</h4>
                        <Button type="button" size="sm" variant="ghost" onClick={() => append({ name: '', role: '' })}>
                            <PlusCircle className="mr-2 h-4 w-4" /> Add Member
                        </Button>
                    </div>

                    <div className="space-y-2">
                      {fields.map((field, index) => (
                        <div key={field.id} className="grid grid-cols-[1fr_1fr_auto] gap-2 items-start">
                           <FormField
                              control={form.control}
                              name={`teamMembers.${index}.name`}
                              render={({ field }) => (
                                <FormItem>
                                  <FormControl>
                                    <Input placeholder="Member Name" {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          <FormField
                            control={form.control}
                            name={`teamMembers.${index}.role`}
                            render={({ field }) => (
                              <FormItem>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                  <FormControl>
                                    <SelectTrigger>
                                      <SelectValue placeholder="Select a role" />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    {[...new Set([...suggestedRoles, ...teamMembers.map(m => m.role)])].map(role => (
                                        <SelectItem key={role} value={role}>{role}</SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}>
                              <Trash2 className="h-4 w-4 text-muted-foreground" />
                          </Button>
                        </div>
                      ))}
                    </div>
                     {form.formState.errors.teamMembers && (
                        <p className="text-sm font-medium text-destructive">
                          {form.formState.errors.teamMembers.message}
                        </p>
                      )}
                  </div>
                )}
              
                <div>
                    <FormLabel>3. Project Timeline</FormLabel>
                    <FormDescription className="mb-2">Set the start and end dates for the project.</FormDescription>
                    <div className="grid md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="projectStartDate"
                        render={({ field }) => (
                          <FormItem>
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
                                        <span>Pick a start date</span>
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
                                        <span>Pick a deadline</span>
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
                </div>
            </div>
            <Button type="submit" disabled={isLoading} className="w-full">
              {isLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Wand2 className="mr-2 h-4 w-4" />
              )}
              Generate Tasks
            </Button>
          </form>
        </Form>
        {generatedTasks.length > 0 && (
           <div className="mt-6">
            <h3 className="font-semibold mb-4">Generated Tasks</h3>
            <Accordion type="single" collapsible className="w-full">
              {generatedTasks.map(task => (
                <AccordionItem value={task.id} key={task.id}>
                  <AccordionTrigger>
                    <div className="flex-1 text-left">
                      <p className="font-semibold">{task.title}</p>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground mt-1">
                          <span className="flex items-center gap-1.5"><User /> {task.owner}</span>
                          <span className="flex items-center gap-1.5"><CalendarDays /> {new Date(task.startDate).toLocaleDateString()} - {new Date(task.deadline).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 ml-4">
                        <Badge variant={
                          task.complexity === 'High' ? 'destructive' : 
                          task.complexity === 'Medium' ? 'secondary' : 'default'
                        }>
                          <Zap className="mr-1.5" /> {task.complexity}
                        </Badge>
                        <Badge variant="outline"><Clock className="mr-1.5" /> {task.estimatedHours}h</Badge>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="space-y-4">
                    <p className="text-sm text-muted-foreground">{task.description}</p>
                    <div className="bg-muted/50 p-3 rounded-md border">
                      <h4 className="font-semibold flex items-center mb-2 text-sm">
                        <Lightbulb className="h-4 w-4 mr-2 text-yellow-400" />
                        Recommendation for {task.owner}
                      </h4>
                      <p className="text-sm">{task.recommendations}</p>
                    </div>
                    <div>
                      <Button 
                        size="sm"
                        variant="outline" 
                        onClick={() => handleGenerateCode(task)}
                        disabled={isGeneratingCode !== null}
                      >
                         {isGeneratingCode === task.id ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                         ) : (
                            <Code className="mr-2 h-4 w-4" />
                         )}
                         {task.generatedCode ? 'Regenerate Code' : 'Generate Code'}
                      </Button>

                      {task.generatedCode && (
                          <div className="mt-4 rounded-md bg-background border p-4">
                              <pre className="text-xs text-wrap">
                                <code>{task.generatedCode}</code>
                              </pre>
                          </div>
                      )}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
           </div>
        )}
      </CardContent>
    </Card>
  );
}
