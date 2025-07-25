"use client";

import { motion } from "framer-motion";
import { SiteHeader } from "@/components/site-header";
import Image from "next/image";
import Link from "next/link";
import { Github, Linkedin, Twitter } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const teamMembers = [
  {
    name: "Alex Johnson",
    role: "Founder & CEO",
    avatar: "https://i.pravatar.cc/150?u=a042581f4e29026024d",
    social: {
      twitter: "#",
      linkedin: "#",
      github: "#",
    },
  },
  {
    name: "Samantha Lee",
    role: "Lead AI Engineer",
    avatar: "https://i.pravatar.cc/150?u=a042581f4e29026704d",
     social: {
      twitter: "#",
      linkedin: "#",
      github: "#",
    },
  },
  {
    name: "Shankar",
    role: "Lead Engineer",
    avatar: "https://storage.googleapis.com/res-block-builder/user_124/1753448839841.png",
     social: {
      twitter: "#",
      linkedin: "#",
      github: "#",
    },
  },
  {
    name: "David Chen",
    role: "Head of Product",
    avatar: "https://i.pravatar.cc/150?u=a04258114e29026702d",
     social: {
      twitter: "#",
      linkedin: "#",
      github: "#",
    },
  },
    {
    name: "Maria Garcia",
    role: "Lead Designer",
    avatar: "https://i.pravatar.cc/150?u=a042581f4e29026705d",
     social: {
      twitter: "#",
      linkedin: "#",
      github: "#",
    },
  },
];

const cardVariants = {
  offscreen: {
    y: 50,
    opacity: 0,
  },
  onscreen: (i: number) => ({
    y: 0,
    opacity: 1,
    transition: {
      type: "spring",
      bounce: 0.4,
      duration: 0.8,
      delay: i * 0.1,
    },
  }),
};

export default function AboutPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <SiteHeader />
      <main className="flex-1">
        <section className="py-24 md:py-32">
          <motion.div
            className="container px-4 md:px-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <div className="grid md:grid-cols-2 gap-10 items-center">
              <div>
                <h1 className="text-4xl md:text-5xl font-bold tracking-tighter mb-4">
                  Our Mission
                </h1>
                <p className="text-lg text-muted-foreground">
                  We believe that the best ideas deserve to be brought to life without the friction of traditional project management. OrchestrAI was born from a desire to empower creators, developers, and teams to focus on what they do best—building great things—while intelligent automation handles the rest.
                </p>
              </div>
              <div>
                <Image
                  src="https://placehold.co/600x400.png"
                  alt="Team working"
                  width={600}
                  height={400}
                  className="rounded-lg shadow-lg"
                  data-ai-hint="team collaboration"
                />
              </div>
            </div>
          </motion.div>
        </section>

        <section className="py-24 md:py-32 bg-muted/30">
          <div className="container px-4 md:px-6 text-center">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tighter mb-12">
              Meet the Team
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
              {teamMembers.map((member, i) => (
                <motion.div
                  key={member.name}
                  className="flex flex-col items-center"
                  custom={i}
                  initial="offscreen"
                  whileInView="onscreen"
                  viewport={{ once: true, amount: 0.5 }}
                  variants={cardVariants}
                >
                  <Avatar className="w-32 h-32 mb-4 border-4 border-background shadow-lg">
                    <AvatarImage src={member.avatar} />
                    <AvatarFallback>{member.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <h3 className="text-xl font-bold">{member.name}</h3>
                  <p className="text-primary">{member.role}</p>
                  <div className="flex gap-4 mt-4">
                    <Link href={member.social.twitter} className="text-muted-foreground hover:text-foreground"><Twitter/></Link>
                    <Link href={member.social.linkedin} className="text-muted-foreground hover:text-foreground"><Linkedin/></Link>
                    <Link href={member.social.github} className="text-muted-foreground hover:text-foreground"><Github/></Link>
                  </div>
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
