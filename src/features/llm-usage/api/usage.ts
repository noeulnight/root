import { queryOptions } from "@tanstack/react-query";
import { apiClient } from "@/shared/api/client";

type TokscaleUsageResponse = {
  totalTokens?: number;
};

export const tokscaleUsageQuery = queryOptions({
  queryKey: ["tokscale", "usage"],
  async queryFn({ signal }) {
    const { data } = await apiClient.get<TokscaleUsageResponse>("/api/tokscale/usage", { signal });
    const tokens = data?.totalTokens;
    return typeof tokens === "number" && Number.isFinite(tokens) && tokens >= 0 ? tokens : null;
  },
});
