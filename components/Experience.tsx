import AsciiCube from "./AsciiCube";

const experience = [
  {
    role: "Software Developer",
    company: "Midwest Auto Group, St. Louis",
    period: "Jul 2026 to now",
    bullets: [
      "Built MAGIC, an internal Next.js and TypeScript app used at three dealership locations. It fills out the PDF sale documents that used to be done by hand.",
      "Wrote the Prisma and PostgreSQL backend, with role-based logins through NextAuth, and a CLI that syncs inventory, sales and inspection exports from DealerCenter so any vehicle can be looked up right away.",
      "Added a dashboard where the owner can see sales and inventory trends, and used the OpenAI API for plain-English inventory searches and for writing listings.",
    ],
  },
  {
    role: "Contract Software Engineer",
    company: "Early-stage scheduling startup, remote",
    period: "Apr to Jul 2025",
    bullets: [
      "Built a React Native and TypeScript app that replaced a scattered set of scheduling tools. Employees use it to see their shifts and request time off.",
      "Wrote the Go (Gin) and PostgreSQL backend, with Auth0 for login, for a 30-person team.",
      "Gave company admins, managers and employees separate views based on their role.",
      "Designed schedule templates that fill roles from employee availability, which cut managers' scheduling time in half.",
    ],
  },
];

const education = [
  {
    school: "Old Dominion University",
    detail: "B.S. Computer Science, 4.0 GPA, Dean's List",
    period: "2025 to 2027",
  },
  {
    school: "Germanna Community College",
    detail: "A.S. Computer Science, 3.8 GPA, Dean's List",
    period: "2023 to 2025",
  },
];

const awards = [
  {
    title: "1st place, ODU CSGS Hackathon",
    detail: "For Glean, which tracks campus food waste and sends the extra to food banks.",
    period: "2026",
  },
  {
    title: "3rd place, TechSTL Hackathon",
    detail: "For Resonance, a breathing pacer that checks you're breathing using the camera.",
    period: "2026",
  },
  {
    title: "1st place, VCU RAM CTF",
    detail: "A security competition with web, crypto and reverse-engineering challenges.",
    period: "2025",
  },
];

const skills = [
  ["Languages", "Python, TypeScript, JavaScript, Go, Java, HTML, CSS, SQL"],
  ["Frameworks", "Next.js, React, React Native, FastAPI, Gin, Expo, Tailwind CSS, Prisma"],
  ["Tools", "PostgreSQL, SQLite, Supabase, Docker, Auth0, Clerk, Git, Linux"],
];

function Row({ aside, children }: { aside: string; children: React.ReactNode }) {
  return (
    <div className="grid md:grid-cols-[10rem_1fr] gap-x-8 gap-y-1">
      <p className="text-muted">{aside}</p>
      <div>{children}</div>
    </div>
  );
}

export default function Experience() {
  return (
    <div className="space-y-16 md:space-y-20 pb-20 md:pb-28">
      <section id="experience" className="scroll-mt-8">
        <h2 className="section-heading mb-8">Experience</h2>
        <div className="space-y-10">
          {experience.map((job) => (
            <Row key={job.company} aside={job.period}>
              <h3 className="text-lg font-bold leading-snug">{job.role}</h3>
              <p className="mb-3">{job.company}</p>
              <ul className="list-disc pl-5 space-y-2 leading-relaxed marker:text-muted">
                {job.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </Row>
          ))}
        </div>
      </section>

      <section className="flow-root md:grid md:grid-cols-[1fr_240px] md:gap-8 items-center">
        <AsciiCube />
        <div>
          <h2 className="section-heading mb-8">Education</h2>
          <div className="space-y-6">
            {education.map((edu) => (
              <Row key={edu.school} aside={edu.period}>
                <h3 className="text-lg font-bold leading-snug">{edu.school}</h3>
                <p>{edu.detail}</p>
              </Row>
            ))}
          </div>
        </div>
      </section>

      <section>
        <h2 className="section-heading mb-8">Awards</h2>
        <div className="space-y-6">
          {awards.map((award) => (
            <Row key={award.title} aside={award.period}>
              <h3 className="text-lg font-bold leading-snug">{award.title}</h3>
              <p>{award.detail}</p>
            </Row>
          ))}
        </div>
      </section>

      <section>
        <h2 className="section-heading mb-8">What I work with</h2>
        <div className="space-y-3">
          {skills.map(([label, list]) => (
            <Row key={label} aside={label}>
              <p>{list}</p>
            </Row>
          ))}
        </div>
      </section>
    </div>
  );
}
