"use client";

import { useMemo } from 'react';
import type { Task } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { differenceInDays, subDays } from 'date-fns';

const ownerColors: { [key: string]: string } = {};
const colors = ["#8884d8", "#82ca9d", "#ffc658", "#ff8042", "#0088FE", "#00C49F", "#FFBB28"];

const getOwnerColor = (owner: string) => {
  if (!ownerColors[owner]) {
    ownerColors[owner] = colors[Object.keys(ownerColors).length % colors.length];
  }
  return ownerColors[owner];
};

type GanttChartProps = {
  tasks: Task[];
};

export default function GanttChart({ tasks }: GanttChartProps) {
  const { chartData, projectStartDate } = useMemo(() => {
    if (tasks.length === 0) {
      return { chartData: [], projectStartDate: new Date() };
    }

    const projectStartDate = tasks.reduce((earliest, task) => {
      const taskDeadline = new Date(task.deadline);
      const taskStartDate = subDays(taskDeadline, 7);
      return taskStartDate < earliest ? taskStartDate : earliest;
    }, new Date());

    const sortedTasks = [...tasks].sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime());

    const chartData = sortedTasks.map(task => {
      const endDate = new Date(task.deadline);
      const startDate = subDays(endDate, 7); // Assume 7-day duration for viz
      const startDay = differenceInDays(startDate, projectStartDate);
      const duration = differenceInDays(endDate, startDate);

      return {
        name: task.title,
        owner: task.owner,
        start: startDay,
        duration: duration > 0 ? duration : 1,
        label: `${task.title} (${task.status})`,
        color: getOwnerColor(task.owner),
      };
    });

    return { chartData, projectStartDate };
  }, [tasks]);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const startDate = new Date(projectStartDate);
      startDate.setDate(startDate.getDate() + data.start);
      const endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + data.duration);

      return (
        <div className="bg-card p-2 border rounded-md shadow-lg">
          <p className="font-bold">{data.name}</p>
          <p className="text-sm text-muted-foreground">Owner: {data.owner}</p>
          <p className="text-sm">
            {startDate.toLocaleDateString()} - {endDate.toLocaleDateString()}
          </p>
        </div>
      );
    }
    return null;
  };
  
  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle>Project Timeline</CardTitle>
        <CardDescription>An interactive Gantt chart visualizing task schedules.</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow">
        {tasks.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              layout="vertical"
              margin={{ top: 5, right: 30, left: 100, bottom: 5 }}
              barCategoryGap="30%"
            >
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <YAxis
                type="category"
                dataKey="label"
                width={200}
                tickLine={false}
                axisLine={false}
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'hsl(var(--accent) / 0.2)' }} />
              <Legend
                formatter={(value, entry) => <span className="text-foreground">{entry.payload.owner}</span>}
              />
              <Bar dataKey="start" stackId="a" fill="transparent" />
              <Bar dataKey="duration" stackId="a" radius={[4, 4, 4, 4]}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <p>Generate tasks to see the project timeline.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
