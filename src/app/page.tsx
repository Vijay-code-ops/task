import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Bot, Code, Zap } from "lucide-react";
import Image from "next/image";
import { SiteHeader } from "@/components/site-header";
import { AnimatedBeamDemo } from "@/components/animated-beam-demo";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <SiteHeader />
      <main className="flex-1">
        <section className="relative py-20 md:py-32 lg:py-40 overflow-hidden">
           <div className="absolute top-0 left-0 -z-10 h-full w-full bg-background">
            <div className="absolute bottom-auto left-auto right-0 top-0 h-[500px] w-[500px] -translate-x-[30%] translate-y-[20%] rounded-full bg-[rgba(112,214,255,0.2)] opacity-50 blur-[80px]"></div>
          </div>
          <div className="container px-4 md:px-6">
            <div className="grid md:grid-cols-2 gap-10 items-center">
              <div className="flex flex-col items-start space-y-6">
                <Badge variant="outline" className="py-2 px-4 rounded-full">
                  <Bot className="mr-2" />
                  <span>AI-Powered Automation</span>
                </Badge>
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tighter">
                  Orchestrate Your Projects with Intelligent Automation
                </h1>
                <p className="max-w-[600px] text-lg text-muted-foreground">
                  OrchestrAI breaks down your project requirements into actionable tasks, assigns them to your team, and tracks progress autonomously. Turn your ideas into reality faster than ever.
                </p>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <Link href="/dashboard" className={buttonVariants({ size: "lg" })}>
                    Get Started
                    <ArrowRight className="ml-2" />
                  </Link>
                  <Link href="/features" className={buttonVariants({ variant: "outline", size: "lg" })}>
                    Learn More
                  </Link>
                </div>
              </div>
              <div className="relative">
                 <AnimatedBeamDemo />
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="py-16 md:py-24 bg-muted/30">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center text-center space-y-4 mb-12">
              <h2 className="text-3xl md:text-4xl font-bold tracking-tighter">
                Everything You Need to Automate Your Workflow
              </h2>
              <p className="max-w-2xl text-muted-foreground">
                From initial idea to final deployment, OrchestrAI provides the tools to streamline every step of your project lifecycle.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              <div className="bg-background p-6 rounded-lg shadow-sm border">
                <div className="flex items-center justify-center bg-primary/10 text-primary w-12 h-12 rounded-full mb-4">
                  <Bot size={24} />
                </div>
                <h3 className="text-xl font-bold mb-2">AI Task Breakdown</h3>
                <p className="text-muted-foreground">
                  Simply describe your project, and our AI will generate a comprehensive list of tasks, complete with descriptions and deadlines.
                </p>
              </div>
              <div className="bg-background p-6 rounded-lg shadow-sm border">
                <div className="flex items-center justify-center bg-primary/10 text-primary w-12 h-12 rounded-full mb-4">
                  <Zap size={24} />
                </div>
                <h3 className="text-xl font-bold mb-2">Intelligent Assignments</h3>
                <p className="text-muted-foreground">
                  Based on team member roles and availability, the AI suggests the best person for each task, optimizing your team's workload.
                </p>
              </div>
              <div className="bg-background p-6 rounded-lg shadow-sm border">
                <div className="flex items-center justify-center bg-primary/10 text-primary w-12 h-12 rounded-full mb-4">
                  <Code size={24} />
                </div>
                <h3 className="text-xl font-bold mb-2">Automated Code Generation</h3>
                <p className="text-muted-foreground">
                  Kickstart development with AI-generated code snippets tailored to each task, reducing manual effort and accelerating progress.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
      <footer className="py-6 border-t">
        <div className="container px-4 md:px-6 flex items-center justify-between">
          <p className="text-sm text-muted-foreground">&copy; 2024 OrchestrAI. All rights reserved.</p>
           <div className="flex items-center gap-4">
             <Link href="/privacy" className="text-sm text-muted-foreground hover:text-foreground">Privacy Policy</Link>
             <Link href="/terms" className="text-sm text-muted-foreground hover:text-foreground">Terms of Service</Link>
           </div>
        </div>
      </footer>
    </div>
  );
}
