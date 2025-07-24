import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowLeft, CheckCircle, Clock, FolderArchive } from "lucide-react";
import { Badge } from "@/components/ui/badge";

// In a real application, this data would be fetched from a database.
const completedProjects = [
  {
    id: "PROJ-001",
    name: "E-commerce Platform Launch",
    endDate: "2023-11-15",
    status: "Completed",
    team: ["Alice", "Bob", "Charlie"],
    tasksCount: 25,
  },
  {
    id: "PROJ-002",
    name: "Mobile App V2 Release",
    endDate: "2024-01-20",
    status: "Completed",
    team: ["David", "Eve", "Frank"],
    tasksCount: 18,
  },
  {
    id: "PROJ-003",
    name: "Internal Analytics Dashboard",
    endDate: "2024-03-10",
    status: "Archived",
    team: ["Grace", "Heidi"],
    tasksCount: 12,
  },
];

export default function ProjectsPage() {
  return (
    <div className="flex-1 flex flex-col h-screen">
      <header className="p-4 border-b flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button asChild variant="outline" size="icon">
            <Link href="/"><ArrowLeft /></Link>
          </Button>
          <h1 className="text-xl font-semibold">Project History</h1>
        </div>
      </header>
      <div className="flex-1 p-4 md:p-6 lg:p-8 overflow-auto">
        <div className="space-y-6">
          {completedProjects.map((project) => (
            <Card key={project.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{project.name}</CardTitle>
                    <Badge variant={project.status === 'Completed' ? 'default' : 'secondary'}>
                        {project.status === 'Completed' ? <CheckCircle className="mr-1.5" /> : <FolderArchive className="mr-1.5" />}
                        {project.status}
                    </Badge>
                </div>
                <CardDescription>Ended on {new Date(project.endDate).toLocaleDateString()}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <div>
                        <p className="font-semibold text-foreground mb-1">Team</p>
                        <div className="flex flex-wrap gap-2">
                            {project.team.map(member => <Badge key={member} variant="outline">{member}</Badge>)}
                        </div>
                    </div>
                    <div className="text-right">
                        <p className="font-semibold text-foreground">{project.tasksCount}</p>
                        <p>Tasks</p>
                    </div>
                </div>
              </CardContent>
            </Card>
          ))}
           {completedProjects.length === 0 && (
             <div className="text-center text-muted-foreground py-16">
                <FolderArchive className="mx-auto h-12 w-12" />
                <h3 className="mt-4 text-lg font-semibold">No Projects Yet</h3>
                <p>Completed projects will appear here.</p>
             </div>
            )}
        </div>
      </div>
    </div>
  );
}
