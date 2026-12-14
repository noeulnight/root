import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import { awards } from "@/entities/award";
import { InteractiveCardLink } from "@/shared/ui/profile-card";

type AwardsCardProps = {
  order: number;
};

const featuredAward = awards.find((award) => award.highlight) ?? awards[0];

export function AwardsCard({ order }: AwardsCardProps) {
  return (
    <InteractiveCardLink
      mode="internal"
      to="/awards"
      className="col-span-2 block h-full w-full aspect-square rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:col-span-4"
      ariaLabel="Awards"
      order={order}
    >
      <Card className="h-full transition-shadow duration-200 hover:shadow-md">
        <CardHeader>
          <CardTitle>Awards</CardTitle>
        </CardHeader>
        <CardContent className="mt-auto">
          <p className="text-xs font-medium tracking-wide text-muted-foreground">
            {awards.length}개 수상
          </p>
          <p className="line-clamp-2 text-base font-semibold tracking-tight text-foreground sm:text-lg">
            {featuredAward?.title}
          </p>
        </CardContent>
      </Card>
    </InteractiveCardLink>
  );
}
