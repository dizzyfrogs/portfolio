import Nav from "@/components/Nav";
import Footer from "@/components/Footer";

export default function BlogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col">
      <Nav />
      <main className="flex-1 w-full max-w-4xl mx-auto px-5 md:px-8">{children}</main>
      <Footer />
    </div>
  );
}
