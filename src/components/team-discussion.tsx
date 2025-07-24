"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { sendMessage } from "@/ai/flows/send-message";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Send, Loader2, User } from "lucide-react";
import { ScrollArea } from "./ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";

const formSchema = z.object({
  message: z.string().min(1, "Message cannot be empty."),
});

type Message = {
  text: string;
  sender: "user" | "ai";
  timestamp: string;
};

export default function TeamDiscussion() {
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      message: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    const userMessage: Message = {
      text: values.message,
      sender: "user",
      timestamp: new Date().toLocaleTimeString(),
    };
    setMessages((prev) => [...prev, userMessage]);
    form.reset();

    try {
      const result = await sendMessage(values);
      const aiMessage: Message = {
        text: result.response,
        sender: "ai",
        timestamp: new Date().toLocaleTimeString(),
      };
      setMessages((prev) => [...prev, aiMessage]);
    } catch (error) {
      console.error("Error sending message:", error);
      toast({
        variant: "destructive",
        title: "Uh oh! Something went wrong.",
        description: "There was a problem sending your message.",
      });
      // remove the user message if the AI fails
      setMessages(prev => prev.slice(0, -1));
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card className="h-full flex flex-col max-w-4xl mx-auto w-full">
      <CardHeader>
        <CardTitle>Team Discussion</CardTitle>
        <CardDescription>
          A shared workspace for your team to collaborate and discuss the project.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col flex-grow">
        <ScrollArea className="flex-grow h-[calc(100vh-300px)] pr-4">
            <div className="space-y-6">
            {messages.map((msg, index) => (
                <div
                key={index}
                className={`flex items-start gap-3 ${
                    msg.sender === "user" ? "justify-end" : ""
                }`}
                >
                {msg.sender === "ai" && (
                    <Avatar className="h-8 w-8">
                    <AvatarFallback>AI</AvatarFallback>
                    </Avatar>
                )}
                <div
                    className={`rounded-lg px-4 py-2 max-w-[70%] ${
                    msg.sender === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted"
                    }`}
                >
                    <p className="text-sm">{msg.text}</p>
                    <p className="text-xs mt-1 text-muted-foreground/70">{msg.timestamp}</p>
                </div>
                {msg.sender === "user" && (
                     <Avatar className="h-8 w-8">
                        <AvatarFallback><User /></AvatarFallback>
                    </Avatar>
                )}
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
            <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="flex gap-2">
                <FormField
                control={form.control}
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
