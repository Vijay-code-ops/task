export type Task = {
  id: string;
  title: string;
  owner: string;
  deadline: string; // ISO Date string
  status: 'To Do' | 'In Progress' | 'Done';
  complexity?: 'Low' | 'Medium' | 'High';
  estimatedHours?: number;
  startDate: string; // ISO Date string
  updatedDate: string; // ISO Date string
  recommendations: string;
  description: string;
  generatedCode?: string;
};

export type Dependencies = {
  dependencies: string;
  criticalPath: string;
  blockers: string;
} | null;
