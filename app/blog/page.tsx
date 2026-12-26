import { getAllPosts } from "@/lib/posts";
import BlogPostList from "@/components/blog/BlogPostList";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Occasional writing on things I'm building and learning. Algorithms, side projects, and software engineering.",
  alternates: {
    canonical: "https://suleiman.dev/blog",
  },
  openGraph: {
    title: "Blog | Suleiman Mejd",
    description:
      "Occasional writing on things I'm building and learning. Algorithms, side projects, and software engineering.",
    url: "https://suleiman.dev/blog",
    type: "website",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Suleiman Mejd" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Blog | Suleiman Mejd",
    description:
      "Occasional writing on things I'm building and learning. Algorithms, side projects, and software engineering.",
    images: ["/og.png"],
  },
};

const blogSchema = {
  "@context": "https://schema.org",
  "@type": "Blog",
  name: "Blog | Suleiman Mejd",
  url: "https://suleiman.dev/blog",
  author: {
    "@type": "Person",
    name: "Suleiman Mejd",
  },
};

export default function BlogPage() {
  const posts = getAllPosts();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogSchema) }}
      />
      <section className="pt-10 md:pt-16 pb-20">
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-3">
          Sully&apos;s loose threads
        </h1>
        <p className="text-lg text-muted mb-12">
          Occasional writing on things I&apos;m building and learning.
        </p>

        <BlogPostList posts={posts} />
      </section>
    </>
  );
}
