"use client";

import { motion } from "framer-motion";
import { SiteHeader } from "@/components/site-header";
import { Bot, Zap, Code, Share2, MessageSquare, BarChartHorizontal } from "lucide-react";
import Link from "next/link";

const features = [
  {
    icon: Bot,
    title: "AI Task Breakdown",
    description: "Describe your project in plain English, and our AI will generate a complete task list with descriptions, owners, and deadlines.",
  },
  {
    icon: Zap,
    title: "Intelligent Assignments",
    description: "Our system analyzes team member roles and availability to suggest the optimal person for each task, ensuring balanced workloads.",
  },
  {
    icon: Code,
    title: "Automated Code Generation",
    description: "Get a head start on development with AI-generated boilerplate code and function stubs tailored to each specific task.",
  },
  {
    icon: Share2,
    title: "Dependency Mapping",
    description: "The AI automatically identifies task dependencies, visualizes the critical path, and highlights potential blockers before they happen.",
  },
  {
    icon: MessageSquare,
    title: "Natural Language Updates",
    description: "Update task statuses or reassign work by simply talking to our AI assistant. No more clicking through menus.",
  },
  {
    icon: BarChartHorizontal,
    title: "Interactive Gantt Charts",
    description: "Visualize your entire project timeline with a dynamic Gantt chart that updates in real-time as tasks are completed.",
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 100 } },
};

export default function FeaturesPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <SiteHeader />
      <main className="flex-1">
        <section className="py-24 md:py-32">
          <motion.div
            className="container px-4 md:px-6 text-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-4xl md:text-5xl font-bold tracking-tighter mb-4">
              Powerful Features to Automate Your Success
            </h1>
            <p className="max-w-2xl mx-auto text-lg text-muted-foreground">
              OrchestrAI is packed with intelligent tools designed to eliminate manual work and keep your projects on track.
            </p>
          </motion.div>
        </section>

        <motion.section
          className="pb-24 md:pb-32"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <div className="container px-4 md:px-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {features.map((feature, index) => (
                <motion.div
                  key={index}
                  className="bg-background dark:bg-muted/20 p-6 rounded-lg shadow-sm border transform hover:scale-105 transition-transform duration-300"
                  variants={itemVariants}
                >
                  <div className="flex items-center justify-center bg-primary/10 text-primary w-12 h-12 rounded-full mb-4">
                    <feature.icon size={24} />
                  </div>
                  <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground">{feature.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.section>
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
