
"use client";

import GanttChart from "@/components/gantt-chart";
import { useAppContext } from "@/context/app-context";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { BarChartHorizontal } from "lucide-react";


export default function GanttPage() {
    const { tasks } = useAppContext();

    return (
        <div className="flex-1 flex flex-col h-screen">
             <div className="flex-1 p-4 md:p-6 lg:p-8 overflow-auto">
                <div className="h-[calc(100vh-12rem)]">
                    <GanttChart tasks={tasks} />
                </div>
            </div>
        </div>
    );
}
