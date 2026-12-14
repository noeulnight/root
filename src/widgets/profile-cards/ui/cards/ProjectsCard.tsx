import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import { projectsByStartDateDesc } from "@/entities/project";
import { InteractiveCardLink } from "@/shared/ui/profile-card";

type ProjectsCardProps = {
  order: number;
};

const recentProjects = projectsByStartDateDesc.slice(0, 3);

export function ProjectsCard({ order }: ProjectsCardProps) {
  return (
    <InteractiveCardLink
      mode="internal"
      to="/projects"
      className="col-span-2 block h-full w-full aspect-square rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:col-span-4"
      ariaLabel="Projects"
      order={order}
    >
      <Card className="h-full transition-shadow duration-200 hover:shadow-md">
        <CardHeader>
          <CardTitle>Projects</CardTitle>
        </CardHeader>
        <CardContent className="mt-auto">
          <ul className="grid gap-1 text-xs/3.5 font-medium text-foreground sm:text-sm/4">
            {recentProjects.map((project) => (
              <li
                key={project.slug}
                className="truncate"
                title={project.title}
              >
                {project.title}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </InteractiveCardLink>
  );
}
