import type { Metadata } from "next";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import ChessPuzzle from "@/components/LazyChessPuzzle";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col">
      <Nav />
      <main className="flex-1 w-full max-w-4xl mx-auto px-5 md:px-8 pt-8 md:pt-16 pb-20 grid md:grid-cols-[1fr_26rem] gap-10 items-start">
        <div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight leading-[1.05] mb-5">
            This page doesn&apos;t exist
          </h1>
          <p className="text-lg leading-relaxed mb-5">
            The link is broken or I moved something. Since you&apos;re here, though, there&apos;s a
            chess puzzle.
          </p>
          <a href="/" className="link">Go to the homepage</a>
        </div>
        <ChessPuzzle />
      </main>
      <Footer />
    </div>
  );
}
