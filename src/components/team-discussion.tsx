"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { sendMessage } from "@/ai/flows/send-message";
import { sendInvitation } from "@/ai/flows/send-invitation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Send, Loader2, Bot, UserPlus, User } from "lucide-react";
import { ScrollArea } from "./ui/scroll-area";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from "./ui/dialog";
import type { Task } from "@/lib/types";

const messageFormSchema = z.object({
  message: z.string().min(1, "Message cannot be empty."),
});

const invitationFormSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
  projectName: z.string().min(1, "Project name cannot be empty.")
});

type Message = {
  text: string;
  sender: "user" | "ai";
  timestamp: string;
};

type TeamDiscussionProps = {
    tasks: Task[];
};

export default function TeamDiscussion({ tasks }: TeamDiscussionProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [isSendingInvite, setIsSendingInvite] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const { toast } = useToast();

  const messageForm = useForm<z.infer<typeof messageFormSchema>>({
    resolver: zodResolver(messageFormSchema),
    defaultValues: {
      message: "",
    },
  });

  const invitationForm = useForm<z.infer<typeof invitationFormSchema>>({
    resolver: zodResolver(invitationFormSchema),
    defaultValues: {
      email: "",
      projectName: "OrchestrAI Project"
    },
  });

  async function onMessageSubmit(values: z.infer<typeof messageFormSchema>) {
    setIsLoading(true);
    const userMessage: Message = {
      text: values.message,
      sender: "user",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages((prev) => [...prev, userMessage]);
    messageForm.reset();

    try {
      // Create a payload that only includes the fields defined in the Zod schema for the flow
      const taskPayload = tasks.map(task => ({
          id: task.id,
          title: task.title,
          owner: task.owner,
          startDate: task.startDate,
          deadline: task.deadline,
          status: task.status,
          description: task.recommendations, // or task.description if that exists and is more suitable
      }));

      const result = await sendMessage({ message: values.message, tasks: taskPayload });
      const aiMessage: Message = {
        text: result.response,
        sender: "ai",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, aiMessage]);
    } catch (error) {
      console.error("Error sending message:", error);
      toast({
        variant: "destructive",
        title: "Uh oh! Something went wrong.",
        description: "There was a problem sending your message.",
      });
      setMessages(prev => prev.slice(0, -1));
    } finally {
      setIsLoading(false);
    }
  }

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
        // Close the dialog by finding its close button
        document.getElementById('close-invite-dialog')?.click();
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
    <Card className="h-full flex flex-col max-w-4xl mx-auto w-full">
      <CardHeader className="flex flex-row items-start justify-between">
        <div>
            <CardTitle>Team Discussion</CardTitle>
            <CardDescription>
            A shared workspace for your team to collaborate and discuss the project.
            </CardDescription>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline"><UserPlus className="mr-2" /> Invite Members</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Invite Team Members</DialogTitle>
              <DialogDescription>
                Enter an email to send a project invitation via Slack.
              </DialogDescription>
            </DialogHeader>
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
                <DialogClose asChild>
                    <Button id="close-invite-dialog" type="button" variant="ghost">Cancel</Button>
                </DialogClose>
                <Button type="submit" disabled={isSendingInvite} className="w-full">
                    {isSendingInvite ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Send Invitation"}
                </Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent className="flex flex-col flex-grow">
        <ScrollArea className="flex-grow h-[calc(100vh-350px)] pr-4">
            <div className="space-y-6">
            {messages.map((msg, index) => (
                <div
                key={index}
                className={`flex items-start gap-3 ${
                    msg.sender === "user" ? "justify-end flex-row-reverse" : "justify-start"
                }`}
                >
                <Avatar className="h-8 w-8">
                   {msg.sender === "user" ? (
                       <AvatarFallback><User /></AvatarFallback>
                   ) : (
                    <AvatarFallback><Bot /></AvatarFallback>
                   )}
                </Avatar>
                
                <div className={`flex flex-col gap-1 ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                     <div className="flex items-center gap-2">
                         <span className="text-xs font-semibold">{msg.sender === 'user' ? 'You' : 'OrchestrAI'}</span>
                         <span className="text-xs text-muted-foreground">{msg.timestamp}</span>
                    </div>
                     <div className={`p-3 rounded-lg max-w-xs md:max-w-md ${
                    msg.sender === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted"
                    }`}>
                        <p className="text-sm">{msg.text}</p>
                    </div>
                </div>
               
                </div>
            ))}
             {messages.length === 0 && (
                <div className="text-center text-muted-foreground pt-16">
                    <p>No messages yet. Start the conversation!</p>
                </div>
            )}
            </div>
        </ScrollArea>
        <div className="mt-4">
            <Form {...messageForm}>
            <form onSubmit={messageForm.handleSubmit(onMessageSubmit)} className="flex gap-2">
                <FormField
                control={messageForm.control}
                name="message"
                render={({ field }) => (
                    <FormItem className="flex-grow">
                    <FormControl>
                        <Input
                        placeholder="Ask about project tasks..."
                        autoComplete="off"
                        {...field}
                        />
                    </FormControl>
                    </FormItem>
                )}
                />
                <Button type="submit" disabled={isLoading} size="icon">
                {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                    <Send className="h-4 w-4" />
                )}
                </Button>
            </form>
            </Form>
        </div>
      </CardContent>
    </Card>
  );
}
