
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { sendInvitation } from "@/ai/flows/send-invitation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Loader2, UserPlus, Users, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const invitationFormSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
  projectName: z.string().min(1, "Project name cannot be empty.")
});

// In a real application, this data would be fetched from a database.
const teamMembers = [
    { name: 'Alice', role: 'Frontend Developer' },
    { name: 'Bob', role: 'Backend Developer' },
    { name: 'Charlie', role: 'Designer' },
    { name: 'David', role: 'Project Manager' },
];

export default function TeamPage() {
  const [isSendingInvite, setIsSendingInvite] = useState(false);
  const { toast } = useToast();

  const invitationForm = useForm<z.infer<typeof invitationFormSchema>>({
    resolver: zodResolver(invitationFormSchema),
    defaultValues: {
      email: "",
      projectName: "OrchestrAI Project"
    },
  });

  async function onInviteSubmit(values: z.infer<typeof invitationFormSchema>) {
    setIsSendingInvite(true);
    try {
      const result = await sendInvitation(values);
      if (result.success) {
        toast({
          title: "Invitation Sent!",
          description: result.message,
        });
        invitationForm.reset({ email: '', projectName: 'OrchestrAI Project' });
      } else {
        throw new Error(result.message || "Could not send invitation.");
      }
    } catch (error: any) {
       console.error("Error sending invitation:", error);
       toast({
        variant: "destructive",
        title: "Invitation Failed",
        description: error.message || "There was a problem sending the invitation.",
      });
    } finally {
      setIsSendingInvite(false);
    }
  }

  return (
    <div className="flex-1 flex flex-col h-screen">
      <header className="p-4 border-b flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button asChild variant="outline" size="icon">
            <Link href="/dashboard"><ArrowLeft /></Link>
          </Button>
          <h1 className="text-xl font-semibold">Team Management</h1>
        </div>
      </header>
      <div className="flex-1 p-4 md:p-6 lg:p-8 overflow-auto">
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Users /> Current Team</CardTitle>
                    <CardDescription>An overview of your project team members.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {teamMembers.map(member => (
                        <div key={member.name} className="flex items-center gap-4 p-2 rounded-md hover:bg-muted/50">
                            <Avatar>
                                <AvatarFallback>{member.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div>
                                <p className="font-semibold">{member.name}</p>
                                <p className="text-sm text-muted-foreground">{member.role}</p>
                            </div>
                        </div>
                    ))}
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><UserPlus /> Invite New Members</CardTitle>
                    <CardDescription>Send an invitation to join the project via Slack.</CardDescription>
                </CardHeader>
                <CardContent>
                     <Form {...invitationForm}>
                      <form onSubmit={invitationForm.handleSubmit(onInviteSubmit)} className="space-y-4">
                         <FormField
                          control={invitationForm.control}
                          name="projectName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Project Name</FormLabel>
                              <FormControl>
                                <Input placeholder="Your Project Name" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={invitationForm.control}
                          name="email"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Email</FormLabel>
                              <FormControl>
                                <Input placeholder="name@example.com" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <Button type="submit" disabled={isSendingInvite} className="w-full">
                            {isSendingInvite ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <UserPlus className="mr-2 h-4 w-4" />}
                            Send Invitation
                        </Button>
                      </form>
                    </Form>
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}

