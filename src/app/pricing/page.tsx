"use client";

import { motion } from "framer-motion";
import { SiteHeader } from "@/components/site-header";
import { Button, buttonVariants } from "@/components/ui/button";
import { Check } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

const plans = {
  monthly: [
    {
      name: "Starter",
      price: "$19",
      period: "/month",
      description: "For small teams and startups getting started with project automation.",
      features: ["Up to 5 Projects", "AI Task Breakdown", "Dependency Mapping", "Basic Reporting"],
      cta: "Choose Starter",
    },
    {
      name: "Pro",
      price: "$49",
      period: "/month",
      description: "For growing teams that need more power and collaboration features.",
      features: ["Up to 25 Projects", "All Starter Features", "Automated Code Generation", "Natural Language Updates", "Advanced Reporting"],
      isPopular: true,
      cta: "Choose Pro",
    },
    {
      name: "Enterprise",
      price: "Contact Us",
      period: "",
      description: "For large organizations requiring custom solutions and dedicated support.",
      features: ["Unlimited Projects", "All Pro Features", "Dedicated Support", "Custom Integrations", "On-premise Deployment"],
      cta: "Contact Sales",
    },
  ],
  yearly: [
     {
      name: "Starter",
      price: "$190",
      period: "/year",
      description: "For small teams and startups getting started with project automation.",
      features: ["Up to 5 Projects", "AI Task Breakdown", "Dependency Mapping", "Basic Reporting"],
      cta: "Choose Starter",
    },
    {
      name: "Pro",
      price: "$490",
      period: "/year",
      description: "For growing teams that need more power and collaboration features.",
      features: ["Up to 25 Projects", "All Starter Features", "Automated Code Generation", "Natural Language Updates", "Advanced Reporting"],
      isPopular: true,
      cta: "Choose Pro",
    },
    {
      name: "Enterprise",
      price: "Contact Us",
      period: "",
      description: "For large organizations requiring custom solutions and dedicated support.",
      features: ["Unlimited Projects", "All Pro Features", "Dedicated Support", "Custom Integrations", "On-premise Deployment"],
      cta: "Contact Sales",
    },
  ]
};

const cardVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: (i: number) => ({
    y: 0,
    opacity: 1,
    transition: {
      delay: i * 0.1,
      type: "spring",
      stiffness: 100
    },
  }),
};

export default function PricingPage() {
    const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');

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
              Find the Perfect Plan
            </h1>
            <p className="max-w-xl mx-auto text-lg text-muted-foreground">
              Choose the plan that fits your needs and start automating your projects today.
            </p>
             <div className="flex items-center justify-center gap-4 mt-8">
                <Label htmlFor="billing-cycle" className={cn(billingCycle === 'monthly' ? 'text-foreground' : 'text-muted-foreground')}>Monthly</Label>
                <Switch 
                    id="billing-cycle"
                    checked={billingCycle === 'yearly'}
                    onCheckedChange={(checked) => setBillingCycle(checked ? 'yearly' : 'monthly')}
                />
                <Label htmlFor="billing-cycle" className={cn(billingCycle === 'yearly' ? 'text-foreground' : 'text-muted-foreground')}>Yearly</Label>
                <span className="text-xs font-semibold text-primary">(Save 15%)</span>
            </div>
          </motion.div>
        </section>

        <section className="pb-24 md:pb-32">
          <div className="container px-4 md:px-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-start">
              {plans[billingCycle].map((plan, i) => (
                <motion.div
                  key={plan.name}
                  className={cn(
                    "relative bg-background dark:bg-muted/20 p-8 rounded-2xl shadow-sm border flex flex-col h-full",
                    plan.isPopular ? "border-primary shadow-primary/20" : ""
                  )}
                  variants={cardVariants}
                  initial="hidden"
                  animate="visible"
                  custom={i}
                  whileHover={{ scale: 1.05, transition: { duration: 0.2 } }}
                >
                  {plan.isPopular && (
                    <div className="absolute top-0 -translate-y-1/2 left-1/2 -translate-x-1/2">
                        <span className="bg-primary text-primary-foreground px-4 py-1 text-sm font-semibold rounded-full">POPULAR</span>
                    </div>
                  )}
                  <div className="space-y-4 mb-8">
                    <h3 className="text-2xl font-bold">{plan.name}</h3>
                    <p className="text-4xl font-extrabold tracking-tight">
                        {plan.price} 
                        <span className="text-lg font-normal text-muted-foreground">{plan.period}</span>
                    </p>
                    <p className="text-muted-foreground">{plan.description}</p>
                  </div>
                  <ul className="space-y-4 mb-10 flex-grow">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-center gap-3">
                        <Check className="text-primary w-5 h-5" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button size="lg" variant={plan.isPopular ? 'default' : 'outline'} className="w-full">
                    {plan.cta}
                  </Button>
                </motion.div>
              ))}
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
