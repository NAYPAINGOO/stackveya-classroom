import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpenCheck, ClipboardList, Compass, Database, FlaskConical, Hammer, Layout, Rocket, Wrench } from "lucide-react";
import { SiteShell, SectionHeading } from "@/components/site/site-shell";
import { HeroVisual, WorkspaceVisual } from "@/components/site/hero-visual";
import { learningCategories, stages } from "@/content/stages";
import { tools } from "@/content/tools";
import { pblProjects } from "@/content/pbl-projects";

const categoryIcons = { planning: ClipboardList, frontend: Layout, backend: Database, testing: Rocket } as const;
const toneClasses = {
  sage: "bg-sage text-ink",
  peach: "bg-peach text-navy",
  navy: "bg-navy text-white",
  terracotta: "bg-terracotta-dark text-white",
} as const;

const benefits = [
  { icon: Wrench, title: "Understand the Tools", text: "Learn what each development tool does and when to use it, with a primary choice and clear alternatives." },
  { icon: Compass, title: "Learn Step by Step", text: "Follow a structured website development journey through ten stages, from requirements to production." },
  { icon: FlaskConical, title: "Practise with Real Tools", text: "Explore actual development software through tutorials, guided activities and knowledge checks." },
  { icon: Hammer, title: "Build with Confidence", text: "Apply software engineering practices to complete a real PBL project you can explain line by line." },
];

export default function Home() {
  const activityCount = stages.reduce((sum, stage) => sum + stage.activities.length, 0);
  const statistics = [
    { value: String(stages.length), label: "Development Stages", note: "From planning to professional practice" },
    { value: String(tools.length), label: "Tools Explained", note: "Guided tool exploration with alternatives" },
    { value: String(activityCount), label: "Practical Activities", note: "Each with a clear expected result" },
    { value: String(pblProjects.length), label: "PBL Project Briefs", note: "Real-world project inspiration" },
  ];

  return (
    <SiteShell>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="sv-container grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[1.05fr_1fr] lg:py-24">
          <div>
            <span className="sv-badge"><span className="h-2 w-2 rounded-full bg-terracotta" />Your Journey to Full-Stack Development</span>
            <h1 className="mt-6 text-[2.6rem] font-extrabold leading-[1.05] tracking-tight text-navy sm:text-6xl lg:text-[4.1rem]">
              Don&apos;t Just Generate a Website. <span className="text-terracotta-dark">Learn How to Build One.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-muted">
              Discover the tools, technologies and software engineering practices behind modern websites. Learn step by step, practise with real development tools and complete your own full-stack project with confidence.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/sign-up" className="btn-primary">Start Learning <ArrowRight size={18} /></Link>
              <Link href="/learning-path" className="btn-tertiary">Explore Learning Path</Link>
            </div>
            <p className="mt-8 text-sm font-semibold text-muted">Learn the Tools. Understand the Code. Build with Confidence.</p>
          </div>
          <HeroVisual />
        </div>
      </section>

      {/* Learning categories */}
      <section className="pb-20" aria-labelledby="categories-heading">
        <div className="sv-container">
          <h2 id="categories-heading" className="sr-only">Learning categories</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {learningCategories.map(category => {
              const Icon = categoryIcons[category.key];
              return (
                <Link key={category.key} href={`/learning-path#${category.anchor}`} className="sv-card sv-card-hover group flex flex-col p-6">
                  <span className={`grid h-14 w-14 place-items-center rounded-2xl ${toneClasses[category.tone]}`}><Icon size={24} /></span>
                  <h3 className="mt-6 text-lg font-bold text-navy">{category.title}</h3>
                  <p className="mt-2 flex-1 text-sm leading-6 text-muted">{category.description}</p>
                  <span className="mt-5 flex items-center justify-between text-sm font-bold text-terracotta-dark">
                    Stages {category.stages.join(", ")}
                    <span className="grid h-9 w-9 place-items-center rounded-full border border-sand transition group-hover:border-terracotta group-hover:bg-terracotta-dark group-hover:text-white"><ArrowUpRight size={16} /></span>
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* About */}
      <section className="bg-surface py-20 sm:py-24">
        <div className="sv-container grid items-center gap-14 lg:grid-cols-2">
          <WorkspaceVisual />
          <div>
            <p className="sv-eyebrow">About StackVeya</p>
            <h2 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-navy sm:text-[2.6rem]">From Your First Idea to a Complete Website.</h2>
            <p className="mt-5 text-base leading-8 text-muted">
              StackVeya provides a guided learning experience that helps students understand website development from the fundamentals to professional software engineering practices. Learn the purpose of each tool, explore alternatives, practise your skills and develop a complete website through structured learning.
            </p>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {["Ten-stage roadmap with activities", "Primary tools and alternatives", "PBL Workspace with evidence", "AI used as a learning assistant"].map(point => (
                <li key={point} className="flex items-center gap-2.5 text-sm font-semibold text-navy"><span className="grid h-6 w-6 place-items-center rounded-full bg-sage text-xs text-ink">✓</span>{point}</li>
              ))}
            </ul>
            <Link href="/about" className="btn-primary mt-8">Discover Our Learning Journey <ArrowRight size={18} /></Link>
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section className="py-16" aria-labelledby="stats-heading">
        <div className="sv-container">
          <div className="rounded-[2rem] bg-navy px-6 py-10 sm:px-10">
            <h2 id="stats-heading" className="sr-only">What StackVeya includes</h2>
            <dl className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {statistics.map((stat, i) => (
                <div key={stat.label} className={`lg:px-6 ${i > 0 ? "lg:border-l lg:border-white/15" : ""}`}>
                  <dt className="text-sm font-semibold text-peach">{stat.label}</dt>
                  <dd className="mt-1 text-4xl font-extrabold text-white">{stat.value}</dd>
                  <dd className="mt-2 text-sm leading-6 text-white/70">{stat.note}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* Why choose StackVeya */}
      <section className="py-16 sm:py-20">
        <div className="sv-container">
          <SectionHeading eyebrow="Why StackVeya" title="Why Choose StackVeya?" intro="AI can write code in seconds. StackVeya helps you understand it, test it and own it." align="center" />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map(({ icon: Icon, title, text }) => (
              <article key={title} className="sv-card p-7">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-pale text-terracotta-dark"><Icon size={22} /></span>
                <h3 className="mt-5 text-lg font-bold">{title}</h3>
                <p className="mt-2 text-sm leading-7 text-muted">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="pb-20">
        <div className="sv-container">
          <div className="relative overflow-hidden rounded-[2.5rem] bg-navy px-6 py-16 text-center sm:px-12">
            <div className="absolute -left-16 -top-16 h-56 w-56 rounded-full bg-terracotta/25" aria-hidden="true" />
            <div className="absolute -bottom-20 -right-10 h-64 w-64 rounded-full bg-sage-soft/20" aria-hidden="true" />
            <BookOpenCheck className="relative mx-auto text-peach" size={36} aria-hidden="true" />
            <h2 className="relative mx-auto mt-5 max-w-2xl text-3xl font-extrabold leading-tight !text-white sm:text-[2.6rem]">Your Website Development Journey Starts Here.</h2>
            <p className="relative mx-auto mt-4 max-w-xl text-base leading-8 text-white/75">Stop guessing your way through development. Learn the process, explore the tools and build something meaningful.</p>
            <Link href="/sign-up" className="btn-primary relative mt-8">Start Your Journey <ArrowRight size={18} /></Link>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
