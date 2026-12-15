import { awards } from "@/entities/award";
import { InteractiveCardLink, ProfileCard, profileCardLayout } from "@/shared/ui/profile-card";

type AwardsCardProps = {
  order: number;
};

const featuredAward = awards.find((award) => award.highlight) ?? awards[0];

export function AwardsCard({ order }: AwardsCardProps) {
  return (
    <InteractiveCardLink
      mode="internal"
      to="/awards"
      className={profileCardLayout.compact}
      ariaLabel="Awards"
      order={order}
    >
      <ProfileCard title="Awards">
        <p className="text-[13px]/[1.35] font-medium tracking-wide text-muted-foreground">
          {awards.length}개 수상
        </p>
        <p className="line-clamp-2 text-[13px]/[1.35] font-semibold tracking-tight text-foreground">
          {featuredAward?.title}
        </p>
      </ProfileCard>
    </InteractiveCardLink>
  );
}
