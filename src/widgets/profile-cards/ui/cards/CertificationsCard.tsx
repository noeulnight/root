import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import { certifications } from "@/entities/certification";
import { InteractiveCardLink } from "@/shared/ui/profile-card";

type CertificationsCardProps = {
  order: number;
};

export function CertificationsCard({ order }: CertificationsCardProps) {
  return (
    <InteractiveCardLink
      mode="internal"
      to="/certifications"
      className="col-span-2 block h-full w-full aspect-square rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:col-span-4"
      ariaLabel="Certifications"
      order={order}
    >
      <Card className="h-full transition-shadow duration-200 hover:shadow-md">
        <CardHeader>
          <CardTitle>Certifications</CardTitle>
        </CardHeader>
        <CardContent className="mt-auto">
          <ul className="grid gap-1 text-sm font-medium text-foreground">
            {certifications.map((certification) => (
              <li key={certification.name} className="break-keep">
                {certification.name}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </InteractiveCardLink>
  );
}
