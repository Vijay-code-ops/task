
"use client";

import React, { createContext, useContext, useState, ReactNode } from 'react';
import type { Task } from '@/lib/types';

// In a real app, projects would have their own data structure
export type Project = {
    id: string;
    name: string;
    endDate: string;
    status: 'Completed' | 'Archived';
    team: string[];
    tasksCount: number;
};

export type TeamMember = {
    name: string;
    role: string;
};

interface AppContextType {
    tasks: Task[];
    setTasks: (tasks: Task[]) => void;
    projects: Project[];
    archiveProject: (projectId: string, name: string) => void;
    teamMembers: TeamMember[];
    setTeamMembers: (members: TeamMember[]) => void;
    addTeamMember: (member: TeamMember) => void;
    dependencies: any;
    setDependencies: (dependencies: any) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [projects, setProjects] = useState<Project[]>([]);
    const [teamMembers, setTeamMembers] = useState<TeamMember[]>([
        { name: 'Alice', role: 'Frontend Developer' },
        { name: 'Bob', role: 'Backend Developer' },
        { name: 'Charlie', role: 'Designer' },
    ]);
    const [dependencies, setDependencies] = useState<any>(null);

    const archiveProject = (projectId: string, name: string) => {
        const projectTasks = tasks.filter(task => task.id.startsWith(projectId));
        const team = [...new Set(projectTasks.map(t => t.owner))];

        const newProject: Project = {
            id: projectId,
            name: name,
            endDate: new Date().toISOString(),
            status: 'Completed',
            team: team,
            tasksCount: projectTasks.length,
        };

        setProjects(prev => [...prev, newProject]);
        // Optionally, clear the tasks for the next project
        setTasks([]);
        setDependencies(null);
    };

    const addTeamMember = (member: TeamMember) => {
        setTeamMembers(prev => {
            if (prev.find(m => m.name === member.name)) {
                return prev;
            }
            return [...prev, member];
        });
    }

    return (
        <AppContext.Provider value={{ 
            tasks, 
            setTasks, 
            projects, 
            archiveProject,
            teamMembers, 
            setTeamMembers,
            addTeamMember,
            dependencies,
            setDependencies 
        }}>
            {children}
        </AppContext.Provider>
    );
};

export const useAppContext = () => {
    const context = useContext(AppContext);
    if (context === undefined) {
        throw new Error('useAppContext must be used within an AppProvider');
    }
    return context;
};
