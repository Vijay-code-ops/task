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
import { Send, Loader2, Bot, UserPlus } from "lucide-react";
import { ScrollArea } from "./ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import type { User } from "firebase/auth";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from "./ui/dialog";

const messageFormSchema = z.object({
  message: z.string().min(1, "Message cannot be empty."),
});

const invitationFormSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
});

type Message = {
  text: string;
  sender: "user" | "ai";
  timestamp: string;
  user?: {
    displayName: string | null;
    photoURL: string | null;
  }
};

type TeamDiscussionProps = {
    user: User | null;
}

export default function TeamDiscussion({ user }: TeamDiscussionProps) {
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
    },
  });

  async function onMessageSubmit(values: z.infer<typeof messageFormSchema>) {
    if (!user) {
        toast({
            variant: "destructive",
            title: "Not Logged In",
            description: "You must be logged in to send a message."
        });
        return;
    }
    setIsLoading(true);
    const userMessage: Message = {
      text: values.message,
      sender: "user",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      user: {
          displayName: user.displayName,
          photoURL: user.photoURL
      }
    };
    setMessages((prev) => [...prev, userMessage]);
    messageForm.reset();

    try {
      const result = await sendMessage(values);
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
      const result = await sendInvitation({ email: values.email, projectName: "OrchestrAI Project" });

      if (result.success && result.joinLink) {
        const subject = `Invitation to join ${"OrchestrAI Project"}`;
        const body = `Hello!\n\nYou have been invited to collaborate on the "${"OrchestrAI Project"}".\n\nClick the link below to join:\n${result.joinLink}\n\nThanks,\nThe OrchestrAI Team`;
        
        // Create a mailto link
        const mailtoLink = `mailto:${values.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        
        // Open the user's default email client
        window.location.href = mailtoLink;
        
        toast({
          title: "Email Client Opened",
          description: `Your email client has been opened with a pre-filled invitation for ${values.email}.`,
        });
        invitationForm.reset();
        
      } else {
        throw new Error(result.message || "Could not generate an invitation link.");
      }
    } catch (error: any) {
       console.error("Error preparing invitation:", error);
       toast({
        variant: "destructive",
        title: "Invitation Failed",
        description: error.message || "There was a problem preparing the invitation.",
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
                Enter an email to send a project invitation.
              </DialogDescription>
            </DialogHeader>
             <Form {...invitationForm}>
              <form onSubmit={invitationForm.handleSubmit(onInviteSubmit)} className="space-y-4">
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
                    <Button type="submit" disabled={isSendingInvite} className="w-full">
                      {isSendingInvite ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Send Invitation"}
                    </Button>
                </DialogClose>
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
                   {msg.sender === "user" && msg.user ? (
                       <>
                        <AvatarImage src={msg.user.photoURL ?? ""} alt={msg.user.displayName ?? ""} />
                        <AvatarFallback>{msg.user.displayName?.charAt(0)}</AvatarFallback>
                       </>
                   ) : (
                    <AvatarFallback><Bot /></AvatarFallback>
                   )}
                </Avatar>
                
                <div className={`flex flex-col gap-1 ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                     <div className="flex items-center gap-2">
                         <span className="text-xs font-semibold">{msg.sender === 'user' && msg.user ? msg.user.displayName : 'OrchestrAI'}</span>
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
                        placeholder="Type your message here..."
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
