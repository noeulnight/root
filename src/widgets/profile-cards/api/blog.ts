import { queryOptions } from "@tanstack/react-query";
import { apiClient } from "@/shared/api/client";

type GhostBlogPost = {
  id: string;
  title: string;
  url: string;
};

type GhostPostsResponse = {
  posts?: GhostBlogPost[];
};

const BLOG_POST_COUNT = 3;

export const blogPostsQuery = queryOptions({
  queryKey: ["blog", "posts", BLOG_POST_COUNT],
  async queryFn({ signal }) {
    const { data } = await apiClient.get<GhostPostsResponse>("/api/ghost", {
      params: { limit: BLOG_POST_COUNT },
      signal,
    });
    return Array.isArray(data?.posts) ? data.posts.slice(0, BLOG_POST_COUNT) : [];
  },
});
