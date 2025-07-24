export type Task = {
  id: string;
  title: string;
  owner: string;
  deadline: string; // ISO Date string
  status: 'To Do' | 'In Progress' | 'Done';
};

export type Dependencies = {
  dependencies: string;
  criticalPath: string;
  blockers: string;
} | null;
