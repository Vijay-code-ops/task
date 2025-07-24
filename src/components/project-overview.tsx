"use client";

import type { Task } from "@/lib/types";
import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { ListTodo, Loader, CheckCircle, User, Users } from 'lucide-react';

const STATUS_COLORS = {
  'To Do': 'hsl(var(--chart-1))',
  'In Progress': 'hsl(var(--chart-3))',
  'Done': 'hsl(var(--chart-2))',
};

const OWNER_COLORS = [
    "hsl(var(--chart-1))",
    "hsl(var(--chart-2))",
    "hsl(var(--chart-3))",
    "hsl(var(--chart-4))",
    "hsl(var(--chart-5))",
];

const getOwnerColor = (index: number) => {
    return OWNER_COLORS[index % OWNER_COLORS.length];
};

type ProjectOverviewProps = {
  tasks: Task[];
};

export default function ProjectOverview({ tasks }: ProjectOverviewProps) {
  const stats = useMemo(() => {
    const totalTasks = tasks.length;
    const todo = tasks.filter(t => t.status === 'To Do').length;
    const inProgress = tasks.filter(t => t.status === 'In Progress').length;
    const done = tasks.filter(t => t.status === 'Done').length;
    
    const ownerCounts = tasks.reduce((acc, task) => {
        acc[task.owner] = (acc[task.owner] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    const ownerData = Object.entries(ownerCounts).map(([name, value]) => ({ name, value }));

    return { totalTasks, todo, inProgress, done, ownerData };
  }, [tasks]);

  if (tasks.length === 0) {
    return null; // Don't show the overview if there are no tasks
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Project Overview</CardTitle>
      </CardHeader>
      <CardContent className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="grid gap-4">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">To Do</CardTitle>
                    <ListTodo className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{stats.todo}</div>
                    <p className="text-xs text-muted-foreground">Tasks waiting to be started</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">In Progress</CardTitle>
                    <Loader className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{stats.inProgress}</div>
                     <p className="text-xs text-muted-foreground">Tasks currently being worked on</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Done</CardTitle>
                    <CheckCircle className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{stats.done}</div>
                     <p className="text-xs text-muted-foreground">Tasks that have been completed</p>
                </CardContent>
            </Card>
        </div>
        <Card className="lg:col-span-3">
             <CardHeader>
                <CardTitle className="text-base font-medium flex items-center">
                    <Users className="mr-2 h-5 w-5" />
                    Task Distribution by Owner
                </CardTitle>
            </CardHeader>
            <CardContent className="h-[244px] -ml-6">
                <ResponsiveContainer width="100%" height="100%">
                     <BarChart data={stats.ownerData} layout="vertical" margin={{ top: 5, right: 30, left: 100, bottom: 5 }}>
                        <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={12} tickFormatter={(value) => Math.floor(value) === value ? `${value}`: ''} />
                        <YAxis type="category" dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} width={80} />
                        <Tooltip
                            cursor={{ fill: 'hsl(var(--accent) / 0.2)' }}
                            contentStyle={{ 
                                background: 'hsl(var(--background))', 
                                border: '1px solid hsl(var(--border))',
                                borderRadius: 'var(--radius)'
                            }}
                        />
                        <Bar dataKey="value" name="Tasks" barSize={20} radius={[0, 4, 4, 0]}>
                            {stats.ownerData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={getOwnerColor(index)} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>

      </CardContent>
    </Card>
  );
}
