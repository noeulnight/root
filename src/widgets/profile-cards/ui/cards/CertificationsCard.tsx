import { certifications } from "@/entities/certification";
import { InteractiveCardLink, ProfileCard, profileCardLayout } from "@/shared/ui/profile-card";

type CertificationsCardProps = {
  order: number;
};

export function CertificationsCard({ order }: CertificationsCardProps) {
  return (
    <InteractiveCardLink
      mode="internal"
      to="/certifications"
      className={profileCardLayout.compact}
      ariaLabel="Certifications"
      order={order}
    >
      <ProfileCard title="Certifications">
        <ul className="grid gap-1 text-xs/4 font-medium text-foreground sm:text-sm/5">
          {certifications.map((certification) => (
            <li key={certification.name}>{certification.name}</li>
          ))}
        </ul>
      </ProfileCard>
    </InteractiveCardLink>
  );
}
