"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { inferDependencies } from "@/ai/flows/dependency-mapping";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import type { Dependencies } from "@/lib/types";
import { Share2, Loader2 } from "lucide-react";

const formSchema = z.object({
  projectDescription: z.string().min(10, "Please provide a more detailed project description."),
});

type DependencyMapperProps = {
  setDependencies: (dependencies: Dependencies) => void;
};

export default function DependencyMapper({ setDependencies }: DependencyMapperProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      projectDescription: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setDependencies(null);
    try {
      const result = await inferDependencies(values);
      setDependencies(result);
      toast({
        title: "Dependencies Inferred",
        description: "AI has successfully mapped task dependencies.",
      });
    } catch (error) {
      console.error("Error inferring dependencies:", error);
      toast({
        variant: "destructive",
        title: "Uh oh! Something went wrong.",
        description: "There was a problem with the AI dependency mapping.",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>AI Dependency Mapper</CardTitle>
        <CardDescription>
          Paste the same project requirement to infer dependencies, critical path, and blockers.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="projectDescription"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Project Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Provide a description of all tasks to map their dependencies..."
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
                <Share2 className="mr-2 h-4 w-4" />
              )}
              Infer Dependencies
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
