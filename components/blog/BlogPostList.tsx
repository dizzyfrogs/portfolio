import Link from "next/link";
import { formatDate } from "@/lib/formatDate";
import type { PostMeta } from "@/lib/posts";

export default function BlogPostList({ posts }: { posts: PostMeta[] }) {
  return (
    <div className="space-y-10">
      {posts.map((post) => (
        <article key={post.slug} className="grid md:grid-cols-[10rem_1fr] gap-x-8 gap-y-1">
          <p className="text-muted md:pt-1">{formatDate(post.date)}</p>
          <div>
            <h2 className="text-2xl font-bold tracking-tight leading-snug mb-1">
              <Link href={`/blog/${post.slug}`} className="hover:text-accent hover:underline decoration-2 underline-offset-4">
                {post.title}
              </Link>
            </h2>
            <p className="leading-relaxed">{post.excerpt}</p>
          </div>
        </article>
      ))}
    </div>
  );
}
