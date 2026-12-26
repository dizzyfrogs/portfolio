import Image from "next/image";

interface Project {
  name: string;
  description: string;
  tech: string;
  code?: string;
  live?: string;
}

interface FeaturedProject extends Project {
  image: { src: string; width: number; height: number };
}

const featured: FeaturedProject[] = [
  {
    name: "AlgoJournal",
    description:
      "Spaced repetition for LeetCode. Log the problems you solve and it schedules each one for review before you forget it.",
    tech: "Next.js, TypeScript, Tailwind, Prisma, Supabase, Clerk",
    live: "https://algojournal.dev/",
    image: { src: "/projects/algojournal.png", width: 1200, height: 630 },
  },
  {
    name: "Clockwork",
    description:
      "An employee scheduling app that keeps shifts up to date in real time and sorts out conflicts between them.",
    tech: "React Native, Expo, TypeScript, Go, Gin, PostgreSQL, Auth0",
    image: { src: "/projects/clockwork.png", width: 459, height: 544 },
  },
  {
    name: "ChunkLog",
    description:
      "A calorie and weight tracker I host myself. I made it because I didn't want a company knowing things about my body, then gave my friends access.",
    tech: "FastAPI, React, SQLite, Docker",
    code: "https://github.com/dizzyfrogs/chunklog",
    image: { src: "/projects/chunklog.png", width: 1290, height: 1361 },
  },
  {
    name: "Glean",
    description:
      "Tracks food waste in campus kitchens and connects staff and managers with local food banks. Won first place at ODU's 2026 hackathon.",
    tech: "Next.js, TypeScript, Tailwind, Zustand, OpenAI",
    code: "https://github.com/dizzyfrogs/glean",
    image: { src: "/projects/glean.png", width: 900, height: 413 },
  },
];

const others: Project[] = [
  {
    name: "Resonance",
    description:
      "An iOS breathing pacer that uses the camera to check you're actually breathing. Took third at TechSTL's Code 'Til Dawn hackathon in 2026.",
    tech: "Swift, SwiftUI",
    code: "https://github.com/dizzyfrogs/resonance",
  },
  {
    name: "Stagstation",
    description: "A desktop app for editing, converting and backing up Hollow Knight and Silksong saves.",
    tech: "Electron, React, JavaScript",
    code: "https://github.com/dizzyfrogs/stagstation",
  },
  {
    name: "Nova",
    description: "An AI assistant for the terminal that runs on local models, with a profile for each kind of task.",
    tech: "Python, Ollama",
    code: "https://github.com/dizzyfrogs/nova",
  },
  {
    name: "No GPU, Just Math",
    description: "A 3D renderer that runs in the terminal, entirely on the CPU.",
    tech: "Python",
    code: "https://github.com/dizzyfrogs/no-gpu-just-math",
  },
  {
    name: "Forgotten Rifts",
    description: "Minecraft plugin that adds portals you pair by color and open with a Spectral Arrow.",
    tech: "Java, PaperMC",
    code: "https://github.com/dizzyfrogs/forgottenrifts",
  },
  {
    name: "CoordBoard",
    description: "Minecraft plugin for sharing coordinates with other players in-game.",
    tech: "Java, PaperMC",
    code: "https://github.com/dizzyfrogs/CoordBoard",
  },
  {
    name: "Hevy Engagement Bot",
    description: "Command-line bot for the Hevy fitness API.",
    tech: "Python",
    code: "https://github.com/dizzyfrogs/hevy-engagement-bot",
  },
  {
    name: "BrainPy",
    description: "A BF interpreter.",
    tech: "Python",
    code: "https://github.com/dizzyfrogs/brainpy",
  },
  {
    name: "Encrypted Tic-Tac-Toe",
    description: "Tic-tac-toe in the terminal, with moves sent as encrypted strings.",
    tech: "Python",
    code: "https://github.com/dizzyfrogs/encrypted-tic-tac-toe",
  },
  {
    name: "MineZora",
    description: "Landing page for a Hytale community server.",
    tech: "HTML, CSS, JS",
    code: "https://github.com/1stDestroyer/minezora-website",
    live: "https://minezora.com",
  },
  {
    name: "MCAT Mentor",
    description: "Landing page for an MCAT tutoring service.",
    tech: "HTML, CSS, JS",
    code: "https://github.com/mcatmentor/website",
    live: "https://mcatmentor.org",
  },
];

function ProjectLinks({ project }: { project: Project }) {
  const links = [
    ["Site", project.live],
    ["Code", project.code],
  ].filter(([, href]) => href);
  if (!links.length) return null;

  return (
    <p className="flex gap-4">
      {links.map(([label, href]) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${project.name} ${label?.toLowerCase()}`}
          className="link"
        >
          {label}
        </a>
      ))}
    </p>
  );
}

export default function Projects() {
  return (
    <section id="projects" className="scroll-mt-8 pb-20 md:pb-28">
      <h2 className="section-heading mb-8">Projects</h2>

      <div className="space-y-14 mb-20">
        {featured.map((project) => (
          <article key={project.name} className="grid md:grid-cols-[1.35fr_1fr] gap-x-10 gap-y-5 items-start">
            <div className="border border-line bg-line/30 flex justify-center">
              <Image
                {...project.image}
                alt={`Screenshot of ${project.name}`}
                className={project.image.height > project.image.width ? "h-80 w-auto" : "w-full h-auto"}
              />
            </div>
            <div className="space-y-3">
              <h3 className="text-2xl font-bold tracking-tight">{project.name}</h3>
              <p className="leading-relaxed">{project.description}</p>
              <p className="text-muted">{project.tech}</p>
              <ProjectLinks project={project} />
            </div>
          </article>
        ))}
      </div>

      <h3 className="text-xl font-bold mb-2">Smaller things and older work</h3>
      <ul>
        {others.map((project) => (
          <li
            key={project.name}
            className="py-4 border-b border-line last:border-b-0 grid md:grid-cols-[12rem_1fr_6rem] gap-x-8 gap-y-1"
          >
            <h4 className="font-bold">{project.name}</h4>
            <div>
              <p>{project.description}</p>
              <p className="text-muted">{project.tech}</p>
            </div>
            <ProjectLinks project={project} />
          </li>
        ))}
      </ul>
    </section>
  );
}
