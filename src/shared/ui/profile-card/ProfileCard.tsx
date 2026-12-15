import type { ReactNode } from "react";
import { cn } from "@/shared/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "../card";

type ProfileCardProps = {
  title?: string;
  children: ReactNode;
  contentClassName?: string;
};

export function ProfileCard({ title, children, contentClassName }: ProfileCardProps) {
  return (
    <Card
      className={cn(
        "relative isolate h-full overflow-hidden break-keep wrap-break-word transition-shadow duration-200 hover:shadow-md",
        title === undefined ? "gap-0 py-0" : "py-4 sm:py-6",
      )}
    >
      {title === undefined ? children : (
        <>
          <CardHeader className="grid-rows-1 px-3.5 sm:px-6">
            <CardTitle className="text-base/[1.15] sm:text-lg/[1.25]">{title}</CardTitle>
          </CardHeader>
          <CardContent className={cn("mt-auto min-w-0 px-3.5 sm:px-6", contentClassName)}>
            {children}
          </CardContent>
        </>
      )}
    </Card>
  );
}
