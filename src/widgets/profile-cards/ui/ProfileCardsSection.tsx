import { GitHubCard } from "@/features/github-contributions";
import { TokscaleCard } from "@/features/llm-usage";
import { SpotifyCard } from "@/features/spotify-stats";
import { AwardsCard } from "./cards/AwardsCard";
import { BlogCard } from "./cards/BlogCard";
import { CalendarCard } from "./cards/CalendarCard";
import { CertificationsCard } from "./cards/CertificationsCard";
import { ProfileImageCard } from "./cards/ProfileImageCard";
import { ProjectsCard } from "./cards/ProjectsCard";
import { SkillsCard } from "./cards/SkillsCard";

export function ProfileCardsSection() {
  const cards = [
    ProfileImageCard,
    GitHubCard,
    AwardsCard,
    CertificationsCard,
    BlogCard,
    ProjectsCard,
    SkillsCard,
    TokscaleCard,
    SpotifyCard,
    CalendarCard,
  ];

  return (
    <div className="profile-card-grid grid auto-rows-auto grid-flow-row-dense grid-cols-2 gap-2 min-[20rem]:grid-cols-4 sm:grid-cols-12">
      {cards.map((Card, index) => (
        <Card key={index} order={index} />
      ))}
    </div>
  );
}
