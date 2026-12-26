import Image from "next/image";
import ContactLinks from "./ContactLinks";

export default function Hero() {
  return (
    <section className="max-w-4xl mx-auto px-5 md:px-8 pb-20 md:pb-28">
      <h1 className="h-[270px] md:h-[330px] flex items-end text-5xl md:text-8xl font-extrabold tracking-[-0.035em] leading-[0.92] mb-8 md:mb-10">
        <span className="md:w-min">Suleiman Mejd</span>
      </h1>
      <div className="grid md:grid-cols-[1fr_280px] gap-10 md:gap-14 items-start">
        <div>
          <div className="space-y-4 text-lg leading-relaxed max-w-[34rem] mb-7">
            <p>
              I&apos;m a full-stack developer in Stafford, Virginia, finishing a computer science
              degree at Old Dominion University. I build web and mobile apps, and I write software
              for a car dealership group.
            </p>
            <p>
              I also make things just because they sounded like a good idea at the time, like{" "}
              <a
                href="https://github.com/dizzyfrogs/no-gpu-just-math"
                target="_blank"
                rel="noopener noreferrer"
                className="link"
              >
                a 3D renderer that runs in a terminal
              </a>{" "}
              and never touches the GPU.
            </p>
            <p>
              If there&apos;s a guitar around, I&apos;ll end up playing &ldquo;Bloom&rdquo; by The Paper
              Kites. I play a lot of Wraith in Deadlock, and back when I was still cubing my best solve
              was 18 seconds.
            </p>
          </div>
          <ContactLinks />
        </div>

        <Image
          src="/avatar.jpg"
          alt="Suleiman holding two orange kittens"
          width={960}
          height={960}
          priority
          className="w-56 md:w-full"
        />
      </div>
    </section>
  );
}
