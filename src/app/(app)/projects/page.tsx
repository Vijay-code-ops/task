
"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { CheckCircle, FolderArchive } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useAppContext } from "@/context/app-context";

export default function ProjectsPage() {
  const { projects } = useAppContext();

  return (
    <div className="flex-1 flex flex-col h-screen">
      <div className="flex-1 p-4 md:p-6 lg:p-8 overflow-auto">
        <div className="space-y-6">
          {projects.map((project) => (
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
           {projects.length === 0 && (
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
