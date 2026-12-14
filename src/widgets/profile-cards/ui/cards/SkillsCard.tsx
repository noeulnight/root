import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import { skillCategories } from "@/entities/skill";
import { InteractiveCardLink } from "@/shared/ui/profile-card";

type SkillsCardProps = {
  order: number;
};

function orderSkills(skills: string[], leadingSkills: string[]) {
  return [
    ...leadingSkills.filter((skill) => skills.includes(skill)),
    ...skills.filter((skill) => !leadingSkills.includes(skill)),
  ];
}

const infrastructureSkills = orderSkills(
  skillCategories.slice(0, 2).flatMap((category) => category.skills),
  ["K3s", "Argo CD", "AWS VPC"],
);
const applicationSkills = orderSkills(
  skillCategories.slice(2).flatMap((category) => category.skills),
  ["TypeScript", "Go", "React"],
);
const skillsPerRow = Math.ceil((infrastructureSkills.length + applicationSkills.length) / 3);
const remainingSkills = orderSkills(
  [...applicationSkills.slice(skillsPerRow), ...infrastructureSkills.slice(skillsPerRow)],
  ["FFmpeg", "HLS", "GraphQL"],
);

function SkillMarquee({ skills, reverse = false }: { skills: string[]; reverse?: boolean }) {
  const animation = reverse
    ? "motion-safe:animate-[skills-marquee_48s_linear_infinite_reverse]"
    : "motion-safe:animate-[skills-marquee_48s_linear_infinite]";

  return (
    <div className="min-w-0 overflow-hidden motion-safe:[mask-image:linear-gradient(to_right,transparent,#000_7px,#000_calc(100%_-_10px),transparent)]">
      <div
        className={`flex w-max group-hover/skills:[animation-play-state:paused] group-focus-visible/skills:[animation-play-state:paused] ${animation}`}
      >
        {[false, true].map((duplicate) => (
          <ul
            key={duplicate ? "repeat" : "skills"}
            aria-hidden={duplicate || undefined}
            className="flex shrink-0 gap-1.5 pr-1.5"
          >
            {skills.map((skill) => (
              <li
                key={skill}
                className="shrink-0 whitespace-nowrap rounded-full border border-border bg-muted/50 px-2 py-0.5 text-xs font-medium text-foreground max-[360px]:py-0"
              >
                {skill}
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

export function SkillsCard({ order }: SkillsCardProps) {
  return (
    <InteractiveCardLink
      mode="internal"
      to="/skills"
      className="group/skills col-span-2 block h-full w-full aspect-square rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:col-span-4"
      ariaLabel="Skills"
      order={order}
    >
      <Card className="h-full transition-shadow duration-200 hover:shadow-md max-[360px]:gap-1 max-[360px]:py-2.5!">
        <CardHeader>
          <CardTitle>Skills</CardTitle>
        </CardHeader>
        <CardContent className="mt-auto grid min-w-0 gap-1.5 max-[360px]:gap-1 sm:gap-2">
          <SkillMarquee skills={infrastructureSkills.slice(0, skillsPerRow)} />
          <SkillMarquee skills={applicationSkills.slice(0, skillsPerRow)} reverse />
          <SkillMarquee skills={remainingSkills} />
        </CardContent>
      </Card>
    </InteractiveCardLink>
  );
}
