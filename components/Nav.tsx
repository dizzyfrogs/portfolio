import ThemeToggle from "./ThemeToggle";

export default function Nav() {
  return (
    <header className="w-full max-w-4xl mx-auto px-5 md:px-8 py-5 flex flex-wrap items-center gap-x-6 gap-y-2">
      <a href="/" className="font-bold mr-auto">
        suleiman.dev
      </a>
      <nav className="order-last sm:order-none w-full sm:w-auto flex gap-6">
        <a href="/#experience" className="hover:underline underline-offset-4">Experience</a>
        <a href="/#projects" className="hover:underline underline-offset-4">Projects</a>
        <a href="/blog" className="hover:underline underline-offset-4">Blog</a>
        <a
          href="/resume.pdf"
          download="Suleiman Mejd Resume.pdf"
          className="hover:underline underline-offset-4"
        >
          Resume
        </a>
      </nav>
      <ThemeToggle />
    </header>
  );
}
