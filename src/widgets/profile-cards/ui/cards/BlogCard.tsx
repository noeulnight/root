import { useSuspenseQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import { InteractiveCardLink } from "@/shared/ui/profile-card";
import { QueryContentBoundary } from "@/shared/ui/query-content-boundary";
import { blogPostsQuery } from "../../api/blog";

const BLOG_URL = "https://blog.lth.so";

type BlogCardProps = {
  order: number;
};

export function BlogCard({ order }: BlogCardProps) {
  return (
    <InteractiveCardLink
      mode="none"
      className="col-span-4 block h-full min-h-[155px] w-full rounded-xl sm:col-span-8 sm:aspect-2/1"
      order={order}
    >
      <Card className="relative isolate h-full transition-shadow duration-200 hover:shadow-md">
        <a
          href={BLOG_URL}
          target="_blank"
          rel="noreferrer noopener"
          aria-label="Blog"
          className="absolute inset-0 z-10 rounded-xl focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring focus-visible:outline-none"
        />
        <CardHeader>
          <CardTitle>Blog</CardTitle>
        </CardHeader>
        <CardContent className="mt-auto">
          <QueryContentBoundary
            loading={<p role="status" className="text-sm text-muted-foreground">불러오는 중...</p>}
            renderError={(retry) => (
              <button type="button" onClick={retry} className="relative z-20 text-sm underline">
                글 다시 불러오기
              </button>
            )}
          >
            <BlogPostList />
          </QueryContentBoundary>
        </CardContent>
      </Card>
    </InteractiveCardLink>
  );
}

function BlogPostList() {
  const { data: posts } = useSuspenseQuery(blogPostsQuery);
  if (posts.length === 0) return <p className="text-sm">블로그 확인하기</p>;

  return (
    <ul className="grid grid-cols-1 gap-1 text-sm font-medium text-foreground">
      {posts.map((post) => (
        <li key={post.id}>
          <a
            href={post.url}
            target="_blank"
            rel="noreferrer noopener"
            title={post.title}
            className="relative z-20 block truncate rounded-sm hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            {post.title}
          </a>
        </li>
      ))}
    </ul>
  );
}
