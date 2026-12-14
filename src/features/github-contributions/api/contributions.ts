import { queryOptions } from "@tanstack/react-query";
import { apiClient } from "@/shared/api/client";

export type GitHubContributionDay = {
  date: string;
  count: number;
  level: number;
  /** Count per username for this day. */
  breakdown?: Record<string, number>;
};

type GitHubAccountSummary = {
  username: string;
  total: number;
};

type GitHubContributionsResponse = {
  total?: number;
  accounts?: GitHubAccountSummary[];
  days?: GitHubContributionDay[];
};

/** Contributions merged across every GitHub account configured on the backend. */
export const githubContributionsQuery = queryOptions({
  queryKey: ["github", "contributions"],
  async queryFn({ signal }) {
    const { data } = await apiClient.get<GitHubContributionsResponse>(
      "/api/github/contributions",
      { signal },
    );

    if (!data) throw new Error("Missing GitHub contributions response");

    return {
      total: typeof data.total === "number" ? data.total : null,
      accounts: Array.isArray(data.accounts) ? data.accounts : [],
      days: Array.isArray(data.days) ? data.days : [],
    };
  },
});
