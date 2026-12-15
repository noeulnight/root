import { projectsByStartDateDesc } from "@/entities/project";
import { InteractiveCardLink, ProfileCard, profileCardLayout } from "@/shared/ui/profile-card";

type ProjectsCardProps = {
  order: number;
};

const recentProjects = projectsByStartDateDesc.slice(0, 3);

export function ProjectsCard({ order }: ProjectsCardProps) {
  return (
    <InteractiveCardLink
      mode="internal"
      to="/projects"
      className={profileCardLayout.compact}
      ariaLabel="Projects"
      order={order}
    >
      <ProfileCard title="Projects">
        <ul className="grid gap-1 text-xs/3.5 font-medium text-foreground sm:text-sm/4">
          {recentProjects.map((project) => (
            <li key={project.slug} className="truncate" title={project.title}>
              {project.title}
            </li>
          ))}
        </ul>
      </ProfileCard>
    </InteractiveCardLink>
  );
}
