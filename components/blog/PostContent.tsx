import Link from "next/link";
import ReactMarkdown from "react-markdown";
import { formatDate } from "@/lib/formatDate";
import type { Post } from "@/lib/posts";

export default function PostContent({ post }: { post: Post }) {
  return (
    <article className="pt-10 md:pt-16 pb-20 max-w-[42rem]">
      <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight leading-[1.05] mb-4">
        {post.title}
      </h1>
      <p className="text-muted mb-10">
        {formatDate(post.date)}, {post.readingTime}
      </p>

      <div className="prose prose-lg prose-blog max-w-none">
        <ReactMarkdown>{post.content}</ReactMarkdown>
      </div>

      <p className="mt-12">
        <Link href="/blog" className="link">All posts</Link>
      </p>
    </article>
  );
}
