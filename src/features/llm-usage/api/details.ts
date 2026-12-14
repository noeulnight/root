import { queryOptions } from "@tanstack/react-query";
import { apiClient } from "@/shared/api/client";

type ApiPeriod = "week" | "month" | "all";

export type TokscaleDetails = {
  stats: { totalTokens: number };
  dateRange?: { start: string | null; end: string | null };
  chartRange?: { start: string | null; end: string | null };
  contributions?: {
    date: string;
    intensity: number;
    totals: { tokens: number };
    clients?: { models?: Record<string, { tokens: number }> }[];
  }[];
  modelUsage?: { model: string; tokens: number }[];
};

export function tokscaleDetailsQuery(period: ApiPeriod) {
  return queryOptions({
    queryKey: ["tokscale", "details", period],
    async queryFn({ signal }) {
      const { data } = await apiClient.get<TokscaleDetails>("/api/tokscale/details", {
        params: { period },
        signal,
      });

      if (!data?.stats) throw new Error("Missing Tokscale usage report");
      return data;
    },
  });
}
